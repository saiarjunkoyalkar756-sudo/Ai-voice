"""Prepare and send Voicely outreach to verified unsent emails with SMTP session reuse."""
from __future__ import annotations

import argparse
import csv
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.utils import formatdate, make_msgid
import pathlib
import re
import smtplib
import ssl
import time

from send_outreach_email import load_env

BAD_DOMAINS = {
    "yourwebsite.com",
    "example.com",
    "website.com",
    "xyz.com",
    "pangolin.net",
    "latinotype.com",
    "hzwanwuyoudao.cn",
    "goglobalized.com",
}
BAD_LOCAL_PREFIXES = ("noreply", "no-reply", "donotreply", "mailer-daemon", "postmaster")


def is_valid_email(email: str) -> tuple[bool, str]:
    e = (email or "").strip().lower()
    if not re.match(r"^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$", e):
        return False, "syntax"
    local, dom = e.split("@", 1)
    if dom.startswith("www."):
        return False, "www-domain"
    if dom in BAD_DOMAINS:
        return False, "bad-domain"
    if any(local.startswith(p) for p in BAD_LOCAL_PREFIXES):
        return False, "noreply"
    return True, "ok"


def clean_business_name(name: str, site: str) -> str:
    n = (name or "").strip()
    if n:
        # Trim overly long SEO titles after " - " or " | " if > 50 chars
        if len(n) > 50:
            for sep in (" | ", " - "):
                if sep in n:
                    n = n.split(sep, 1)[0].strip()
                    break
        return n
    host = site.replace("https://", "").replace("http://", "").split("/")[0]
    if host.startswith("www."):
        host = host[4:]
    return host.split(".")[0].capitalize() if host else "there"


def build_message(
    to_email: str,
    business_name: str,
    smtp_user: str,
    city: str = "",
    category: str = "",
) -> MIMEMultipart:
    clean_city = "" if city.strip().lower() in {"", "unclear", "unknown", "n/a", "none"} else city.strip()
    location_note = f" in {clean_city}" if clean_city else ""
    cat_lower = category.lower()
    if "diagnostic" in cat_lower or "dental" in cat_lower or "imaging" in cat_lower or "clinic" in cat_lower:
        caller_type = "patients"
        booking_type = "test & appointment bookings"
    elif "coaching" in cat_lower or "education" in cat_lower or "academy" in cat_lower:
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
    return msg


def load_targets(
    gathered_path: pathlib.Path,
    mail_ready_path: pathlib.Path,
    local_call_path: pathlib.Path,
    sent_log_path: pathlib.Path,
) -> tuple[list[dict[str, str]], list[tuple[str, str]], int]:
    sent: set[str] = set()
    if sent_log_path.exists():
        with sent_log_path.open(encoding="utf-8-sig") as f:
            for r in csv.DictReader(f):
                sent.add(r["email"].strip().lower())

    meta_by_email: dict[str, dict[str, str]] = {}
    meta_by_site: dict[str, dict[str, str]] = {}

    if mail_ready_path.exists():
        with mail_ready_path.open(encoding="utf-8-sig") as f:
            for r in csv.DictReader(f):
                em = r["contact_email"].strip().lower()
                site = r["usable_website"].strip().lower().rstrip("/")
                info = {
                    "business": clean_business_name(r["name"], site),
                    "city": r["city"].strip(),
                    "category": r["category"].strip(),
                    "site": site,
                }
                if em and em not in meta_by_email:
                    meta_by_email[em] = info
                if site and site not in meta_by_site:
                    meta_by_site[site] = info

    if local_call_path.exists():
        with local_call_path.open(encoding="utf-8-sig") as f:
            for r in csv.DictReader(f):
                site = r["usable_website"].strip().lower().rstrip("/")
                if site and site not in meta_by_site:
                    meta_by_site[site] = {
                        "business": clean_business_name(r["name"], site),
                        "city": r["city"].strip(),
                        "category": r["category"].strip(),
                        "site": site,
                    }

    targets: dict[str, dict[str, str]] = {}
    skipped_bad: list[tuple[str, str]] = []
    overlap_sent: set[str] = set()

    with gathered_path.open(encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            em = r["contact_email"].strip().lower()
            site = r["website"].strip().lower().rstrip("/")
            ok, reason = is_valid_email(em)
            if not ok:
                skipped_bad.append((em, reason))
                continue
            if em in sent:
                overlap_sent.add(em)
                continue
            if em not in targets:
                m = meta_by_email.get(em) or meta_by_site.get(site) or {}
                bname = m.get("business") or clean_business_name("", site)
                targets[em] = {
                    "email": em,
                    "business": bname,
                    "city": m.get("city", ""),
                    "category": m.get("category", ""),
                    "site": site,
                }

    for em, m in meta_by_email.items():
        ok, _ = is_valid_email(em)
        if not ok:
            continue
        if em in sent:
            overlap_sent.add(em)
            continue
        if em not in targets:
            targets[em] = {
                "email": em,
                "business": m["business"],
                "city": m["city"],
                "category": m["category"],
                "site": m["site"],
            }

    return list(targets.values()), skipped_bad, len(overlap_sent)


def connect_smtp(smtp_host: str, smtp_port: int, smtp_user: str, smtp_pass: str) -> smtplib.SMTP_SSL:
    ctx = ssl.create_default_context()
    srv = smtplib.SMTP_SSL(smtp_host, smtp_port, context=ctx, timeout=25)
    srv.login(smtp_user, smtp_pass)
    return srv


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--gathered", required=True)
    parser.add_argument("--mail-ready", required=True)
    parser.add_argument("--local-call", required=True)
    parser.add_argument("--send", action="store_true")
    parser.add_argument("--delay", type=float, default=4.5)
    parser.add_argument("--limit", type=int, default=0)
    args = parser.parse_args()

    base_dir = pathlib.Path(__file__).resolve().parent.parent
    sent_log_path = base_dir / "data" / "outreach_sent_log.csv"
    out_unsent_path = base_dir / "data" / "prospects_verified_unsent.csv"

    targets, skipped_bad, overlap_count = load_targets(
        pathlib.Path(args.gathered),
        pathlib.Path(args.mail_ready),
        pathlib.Path(args.local_call),
        sent_log_path,
    )

    with out_unsent_path.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=["email", "business", "city", "category", "site"])
        w.writeheader()
        w.writerows(targets)

    print(f"ALREADY_SENT_OVERLAP={overlap_count}")
    print(f"SKIPPED_INVALID={len(skipped_bad)}")
    for em, reason in skipped_bad:
        print(f"  SKIP {em} ({reason})")
    print(f"NEW_VALID_UNSENT={len(targets)}")

    if not args.send:
        for i, t in enumerate(targets[:15], 1):
            print(f"  {i}. {t['email']} | {t['business']} | {t['city']} | {t['category']}")
        return

    env = load_env(base_dir / ".env")
    smtp_host = env["SMTP_HOST"]
    smtp_port = int(env.get("SMTP_PORT", "465"))
    smtp_user = env["SMTP_USER"]
    smtp_pass = env["SMTP_PASS"]

    batch = targets[: args.limit] if args.limit > 0 else targets
    sent_count = 0
    failed: list[tuple[str, str]] = []

    srv = connect_smtp(smtp_host, smtp_port, smtp_user, smtp_pass)
    try:
        for idx, t in enumerate(batch, 1):
            msg = build_message(
                to_email=t["email"],
                business_name=t["business"],
                smtp_user=smtp_user,
                city=t["city"],
                category=t["category"],
            )
            ok = False
            last_err = ""
            for attempt in range(2):
                try:
                    srv.sendmail(smtp_user, [t["email"]], msg.as_string())
                    ok = True
                    break
                except (smtplib.SMTPException, OSError) as exc:
                    last_err = str(exc)
                    try:
                        srv.quit()
                    except Exception:
                        pass
                    time.sleep(5.0)
                    try:
                        srv = connect_smtp(smtp_host, smtp_port, smtp_user, smtp_pass)
                    except Exception as reconn_exc:
                        last_err = f"{last_err}; reconnect: {reconn_exc}"
            if ok:
                sent_count += 1
                with sent_log_path.open("a", newline="", encoding="utf-8") as lf:
                    csv.writer(lf).writerow([t["business"], t["email"]])
                print(f"[{idx}/{len(batch)}] SENT {t['email']} ({t['business']})")
            else:
                failed.append((t["email"], last_err))
                print(f"[{idx}/{len(batch)}] FAIL {t['email']}: {last_err}")

            if idx < len(batch):
                time.sleep(args.delay)
    finally:
        try:
            srv.quit()
        except Exception:
            pass

    print(f"BATCH_DONE sent={sent_count} failed={len(failed)}")


if __name__ == "__main__":
    main()
