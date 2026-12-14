"""Send Voicely outreach / preview emails via cPanel-backed SMTP."""
from __future__ import annotations

import argparse
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.utils import formatdate, make_msgid
import json
import os
import pathlib
import secrets
import smtplib
import ssl
import urllib.parse
import urllib.request


def load_env(env_path: pathlib.Path) -> dict[str, str]:
    vals: dict[str, str] = {}
    if not env_path.exists():
        return vals
    for line in env_path.read_text(encoding="utf-8", errors="ignore").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        vals[k.strip()] = v.strip()
    return vals


def save_env_updates(env_path: pathlib.Path, updates: dict[str, str]) -> None:
    lines = env_path.read_text(encoding="utf-8", errors="ignore").splitlines() if env_path.exists() else []
    for k, v in updates.items():
        replaced = False
        for i, line in enumerate(lines):
            if line.startswith(f"{k}="):
                lines[i] = f"{k}={v}"
                replaced = True
                break
        if not replaced:
            lines.append(f"{k}={v}")
    env_path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def ensure_cpanel_mailbox(host: str, user: str, token: str, domain: str, local_part: str) -> str:
    ctx = ssl._create_unverified_context()
    headers = {"Authorization": f"cpanel {user}:{token}"}
    pw = secrets.token_urlsafe(16) + "!A9"
    q = urllib.parse.urlencode({"email": local_part, "domain": domain, "password": pw, "quota": 250})
    req = urllib.request.Request(f"https://{host}:2083/execute/Email/add_pop?{q}", headers=headers)
    with urllib.request.urlopen(req, timeout=15, context=ctx) as resp:
        res = json.loads(resp.read().decode())
    if res.get("errors"):
        q2 = urllib.parse.urlencode({"email": local_part, "domain": domain, "password": pw})
        req2 = urllib.request.Request(f"https://{host}:2083/execute/Email/passwd_pop?{q2}", headers=headers)
        with urllib.request.urlopen(req2, timeout=15, context=ctx) as resp2:
            res = json.loads(resp2.read().decode())
    if not res.get("status"):
        raise RuntimeError(f"cPanel mailbox error: {res.get('errors')}")
    return pw


def send_outreach(
    to_email: str,
    business_name: str,
    smtp_host: str,
    smtp_port: int,
    smtp_user: str,
    smtp_pass: str,
    city: str = "",
    category: str = "",
) -> None:
    location_note = f" in {city}" if city else ""
    cat_lower = category.lower()
    if "diagnostic" in cat_lower or "dental" in cat_lower or "imaging" in cat_lower:
        caller_type = "patients"
        booking_type = "test & appointment bookings"
    elif "coaching" in cat_lower or "education" in cat_lower:
        caller_type = "students & parents"
        booking_type = "counseling & batch enquiries"
    elif "real estate" in cat_lower or "property" in cat_lower:
        caller_type = "property buyers"
        booking_type = "site-visit scheduling"
    else:
        caller_type = "customers"
        booking_type = "appointment bookings"

    msg = MIMEMultipart("alternative")
    msg["Subject"] = f"{business_name} — try our live AI voice receptionist demo"
    msg["From"] = f"Arjun | Voicely <{smtp_user}>"
    msg["Reply-To"] = smtp_user
    msg["To"] = to_email
    msg["Date"] = formatdate(localtime=True)
    msg["Message-ID"] = make_msgid(domain=smtp_user.split("@")[-1])

    text_body = (
        f"Hi {business_name} team,\n\n"
        f"Built a quick live AI voice receptionist demo for {business_name}{location_note} — "
        f"it handles {caller_type} calls in English, Hindi, and Telugu and manages {booking_type}.\n\n"
        "Try the live demo here: https://voicely-in.vercel.app/demo\n\n"
        "Best,\n"
        "Arjun\n"
        "Voicely — https://voicely-in.vercel.app\n"
    )

    html_body = f"""<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; font-size: 14px; line-height: 1.65; color: #1f2937; max-width: 560px;">
  <div style="margin-bottom: 18px;">
    <img src="https://voicely-in.vercel.app/brand/logo-nav.png" alt="Voicely" height="28" style="display: block; border: 0;" />
  </div>
  <p>Hi <strong>{business_name}</strong> team,</p>
  <p>Here is a live AI voice receptionist demo built for <strong>{business_name}</strong>{location_note} &mdash; it handles {caller_type} calls in English, Hindi, and Telugu and manages {booking_type}.</p>
  <p style="margin: 18px 0;">
    <a href="https://voicely-in.vercel.app/demo" style="color: #2563eb; font-weight: 600;">Try the live voice demo &rarr; voicely-in.vercel.app/demo</a>
  </p>
  <p style="margin-top: 20px;">Best,<br/>
  <strong>Arjun</strong><br/>
  <span style="color: #6b7280;">Voicely &bull; <a href="https://voicely-in.vercel.app" style="color: #6b7280; text-decoration: none;">voicely-in.vercel.app</a></span></p>
</div>"""

    msg.attach(MIMEText(text_body, "plain", "utf-8"))
    msg.attach(MIMEText(html_body, "html", "utf-8"))

    ctx = ssl.create_default_context()
    with smtplib.SMTP_SSL(smtp_host, smtp_port, context=ctx, timeout=20) as srv:
        srv.login(smtp_user, smtp_pass)
        srv.sendmail(smtp_user, [to_email], msg.as_string())


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--to", required=True)
    parser.add_argument("--business", default="HOD Green Park")
    parser.add_argument("--city", default="Delhi")
    parser.add_argument("--category", default="Diagnostic center")
    parser.add_argument("--setup-cpanel-token", default="")
    args = parser.parse_args()

    env_path = pathlib.Path(__file__).resolve().parent.parent / ".env"
    env = load_env(env_path)
    smtp_host = env.get("SMTP_HOST", "mail.api-maruthi.pikachuhosting.online")
    smtp_port = int(env.get("SMTP_PORT", "465"))
    smtp_user = env.get("SMTP_USER", "outreach@api-maruthi.pikachuhosting.online")
    smtp_pass = env.get("SMTP_PASS", "")

    if args.setup_cpanel_token and not smtp_pass:
        pw = ensure_cpanel_mailbox(
            host="pikachuhosting.online",
            user="apima263",
            token=args.setup_cpanel_token,
            domain="api-maruthi.pikachuhosting.online",
            local_part="outreach",
        )
        smtp_pass = pw
        save_env_updates(
            env_path,
            {
                "SMTP_HOST": smtp_host,
                "SMTP_PORT": str(smtp_port),
                "SMTP_USER": smtp_user,
                "SMTP_PASS": smtp_pass,
                "SMTP_FROM_EMAIL": smtp_user,
                "SMTP_FROM_NAME": "Voicely AI",
            },
        )
        print("CPANEL_MAILBOX_READY=true")

    send_outreach(
        args.to,
        args.business,
        smtp_host,
        smtp_port,
        smtp_user,
        smtp_pass,
        city=args.city,
        category=args.category,
    )
    print(f"EMAIL_SENT_TO={args.to}")


if __name__ == "__main__":
    main()
