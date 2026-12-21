"""
Voicely Production Email Service.
Handles transactional email delivery (OTPs, password resets, welcome messages).
"""
import os
import smtplib
import ssl
import logging
import httpx
from datetime import datetime, timezone
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.utils import formatdate, make_msgid

logger = logging.getLogger("email_service")
_EMAIL_LOGS: list[dict] = []


def _record_email_log(provider: str, to_email: str, subject: str, status: str, message_id: str = "", error: str = "") -> None:
    _EMAIL_LOGS.append(
        {
            "provider": provider,
            "to": to_email,
            "subject": subject[:120],
            "status": status,
            "message_id": message_id,
            "error": error[:200],
            "ts": datetime.now(timezone.utc).isoformat(),
        }
    )
    if len(_EMAIL_LOGS) > 500:
        del _EMAIL_LOGS[:-500]


def get_email_logs(limit: int = 50) -> list[dict]:
    return list(reversed(_EMAIL_LOGS[-limit:]))

# SMTP Configuration defaults (reads from environment variables)
DEFAULT_SMTP_HOST = os.environ.get("SMTP_HOST", "mail.api-maruthi.pikachuhosting.online")
DEFAULT_SMTP_PORT = int(os.environ.get("SMTP_PORT", "465"))
DEFAULT_SMTP_USER = os.environ.get("SMTP_USER", "contact@api-maruthi.pikachuhosting.online")
DEFAULT_SMTP_PASS = os.environ.get("SMTP_PASS", "")
DEFAULT_FROM_NAME = os.environ.get("SMTP_FROM_NAME", "Voicely AI")


def get_smtp_config() -> dict:
    return {
        "host": os.environ.get("SMTP_HOST", DEFAULT_SMTP_HOST).strip(),
        "port": int(os.environ.get("SMTP_PORT", str(DEFAULT_SMTP_PORT))),
        "user": os.environ.get("SMTP_USER", DEFAULT_SMTP_USER).strip(),
        "password": os.environ.get("SMTP_PASS", DEFAULT_SMTP_PASS).strip(),
        "from_email": os.environ.get("SMTP_FROM_EMAIL", os.environ.get("SMTP_USER", DEFAULT_SMTP_USER)).strip(),
        "from_name": os.environ.get("SMTP_FROM_NAME", DEFAULT_FROM_NAME).strip(),
    }


def send_email(to_email: str, subject: str, text_content: str, html_content: str | None = None) -> bool:
    """Send an email using Resend (if EMAIL_PROVIDER=resend) or SMTP SSL/STARTTLS with Resend fallback."""
    cfg = get_smtp_config()
    to_email = to_email.strip().lower()
    resend_key = os.environ.get("RESEND_API_KEY", "").strip()
    resend_from = os.environ.get("RESEND_FROM_EMAIL", "").strip()
    email_provider = os.environ.get("EMAIL_PROVIDER", "smtp").strip().lower()

    def _send_via_resend() -> bool:
        if not resend_key:
            return False
        import httpx
        from_addr = resend_from or f"{cfg['from_name']} <onboarding@resend.dev>"
        payload = {"from": from_addr, "to": [to_email], "subject": subject, "text": text_content}
        if html_content:
            payload["html"] = html_content
        try:
            r = httpx.post(
                "https://api.resend.com/emails",
                headers={"Authorization": f"Bearer {resend_key}"},
                json=payload,
                timeout=10.0,
            )
            if 200 <= r.status_code < 300:
                msg_id = str((r.json() or {}).get("id") or "") if r.content else ""
                _record_email_log("resend", to_email, subject, "sent", message_id=msg_id)
                logger.info("Sent email via Resend to %s (id=%s)", to_email, msg_id)
                return True
            _record_email_log("resend", to_email, subject, "failed", error=f"HTTP {r.status_code}: {r.text[:160]}")
            logger.warning("Resend send failed (%s): %s", r.status_code, r.text[:200])
        except Exception as exc:
            _record_email_log("resend", to_email, subject, "error", error=str(exc))
            logger.warning("Resend send error: %s", exc)
        return False

    if email_provider == "resend" and _send_via_resend():
        return True

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = f"{cfg['from_name']} <{cfg['from_email']}>"
    msg["To"] = to_email
    msg["Date"] = formatdate(localtime=True)
    msg["Message-ID"] = make_msgid(domain=cfg["from_email"].split("@")[-1])

    msg.attach(MIMEText(text_content, "plain"))
    if html_content:
        msg.attach(MIMEText(html_content, "html"))

    context = ssl.create_default_context()

    try:
        if cfg["port"] == 465:
            with smtplib.SMTP_SSL(cfg["host"], cfg["port"], context=context, timeout=15) as server:
                server.login(cfg["user"], cfg["password"])
                server.sendmail(cfg["from_email"], [to_email], msg.as_string())
        else:
            with smtplib.SMTP(cfg["host"], cfg["port"], timeout=15) as server:
                server.starttls(context=context)
                server.login(cfg["user"], cfg["password"])
                server.sendmail(cfg["from_email"], [to_email], msg.as_string())

        _record_email_log("smtp", to_email, subject, "sent")
        logger.info("Successfully sent email to %s with subject: %s", to_email, subject)
        return True
    except Exception as exc:
        _record_email_log("smtp", to_email, subject, "failed", error=str(exc))
        logger.error("Failed to send email to %s: %s", to_email, exc, exc_info=True)
        if resend_key and _send_via_resend():
            return True
        return False


def is_email_configured() -> bool:
    """Return True when Resend API key or SMTP credentials are configured."""
    if os.environ.get("RESEND_API_KEY", "").strip():
        return True
    cfg = get_smtp_config()
    return bool(cfg.get("host") and cfg.get("user") and cfg.get("password"))


def send_welcome_email(to_email: str, display_name: str = "") -> bool:
    name = display_name.strip() or "there"
    subject = "Welcome to Voicely AI"
    text = f"Hi {name},\n\nWelcome to Voicely AI! Your workspace is ready at https://app.voicelyai.in.\n"
    return send_email(to_email, subject, text)


def send_billing_notification_email(to_email: str, event_title: str, amount_str: str, details: str = "") -> bool:
    subject = f"Voicely Billing Notice: {event_title}"
    text = f"{event_title}\nAmount: {amount_str}\n{details}\n\nManage billing at https://app.voicelyai.in\n"
    return send_email(to_email, subject, text)


def send_appointment_reminder_email(to_email: str, caller_name: str, scheduled_at: str) -> bool:
    subject = f"Appointment Reminder — {scheduled_at}"
    text = f"Hi {caller_name or 'Customer'},\n\nThis is a reminder for your appointment scheduled at {scheduled_at}.\n"
    return send_email(to_email, subject, text)


def send_usage_limit_email(to_email: str, org_name: str, detail: str) -> bool:
    subject = f"Voicely Usage Alert — {org_name}"
    text = f"Workspace: {org_name}\nAlert: {detail}\n\nReview usage at https://app.voicelyai.in\n"
    return send_email(to_email, subject, text)


def send_admin_notification_email(subject: str, detail: str) -> bool:
    admin_to = os.environ.get("NOTIFY_EMAIL", "").strip()
    if not admin_to:
        return False
    return send_email(admin_to, f"[Voicely Admin] {subject}", detail)


def send_verification_email(to_email: str, verify_url: str) -> bool:
    """Send an account email-verification link."""
    subject = "Verify your email address — Voicely AI"
    text_content = (
        "Welcome to Voicely AI!\n\n"
        "Please verify your email address by opening the link below:\n\n"
        f"{verify_url}\n\n"
        "This link expires in 24 hours. If you did not create an account, you can ignore this email.\n"
    )
    html_content = f"""
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 500px; margin: 0 auto; padding: 32px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;">
      <div style="font-size: 20px; font-weight: 800; color: #080D1B; margin-bottom: 12px;">Voicely AI</div>
      <h2 style="font-size: 18px; color: #0f172a; margin: 0 0 12px;">Verify your email address</h2>
      <p style="font-size: 14px; color: #475569; line-height: 1.6; margin: 0 0 24px;">Click the button below to verify your email and activate your Voicely workspace:</p>
      <div style="text-align: center; margin-bottom: 24px;">
        <a href="{verify_url}" style="display: inline-block; background: #0F172A; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 12px 24px; border-radius: 8px;">Verify Email &amp; Sign In</a>
      </div>
      <p style="font-size: 12px; color: #64748b; word-break: break-all;">Or copy this link: {verify_url}</p>
      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="font-size: 12px; color: #94a3b8; margin: 0;">This link expires in 24 hours.</p>
    </div>
    """
    return send_email(to_email, subject, text_content, html_content)


def send_otp_email(to_email: str, otp_code: str, purpose: str = "Password Reset") -> bool:
    """Send a stylized transactional OTP email."""
    subject = f"{otp_code} is your {purpose} code — Voicely"

    text_content = f"""Hello,

Your verification code for {purpose} is:

    {otp_code}

This code is valid for 10 minutes. If you did not make this request, please ignore this email or update your password.

Best regards,
The Voicely Team
api-maruthi.pikachuhosting.online
"""

    html_content = f"""<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body {{ font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f7fafc; margin: 0; padding: 24px; color: #2d3748; }}
    .container {{ max-width: 520px; margin: 0 auto; background: #ffffff; border-radius: 16px; padding: 36px; box-shadow: 0 10px 25px rgba(0,0,0,0.05); border: 1px solid #e2e8f0; }}
    .logo-badge {{ display: inline-block; background: #ebf8ff; color: #3182ce; font-size: 13px; font-weight: 700; letter-spacing: 0.5px; padding: 6px 14px; border-radius: 9999px; margin-bottom: 24px; text-transform: uppercase; }}
    h1 {{ font-size: 24px; font-weight: 800; color: #1a202c; margin: 0 0 12px; letter-spacing: -0.5px; }}
    p {{ font-size: 15px; line-height: 1.6; color: #4a5568; margin: 0 0 20px; }}
    .otp-wrapper {{ background: #f8fafc; border: 2px dashed #cbd5e0; border-radius: 12px; padding: 24px; text-align: center; margin: 28px 0; }}
    .otp-code {{ font-family: 'Courier New', Courier, monospace; font-size: 38px; font-weight: 800; letter-spacing: 8px; color: #2b6cb0; margin: 0; }}
    .otp-expiry {{ font-size: 13px; color: #718096; margin-top: 8px; }}
    .notice {{ background: #fffaf0; border-left: 4px solid #dd6b20; padding: 12px 16px; border-radius: 6px; font-size: 13px; color: #7b341e; margin: 24px 0 0; }}
    .footer {{ margin-top: 32px; padding-top: 20px; border-top: 1px solid #edf2f7; font-size: 12px; color: #a0aec0; text-align: center; }}
  </style>
</head>
<body>
  <div class="container">
    <div class="logo-badge">VOICELY SECURITY</div>
    <h1>{purpose} Verification</h1>
    <p>We received a request for <strong>{purpose}</strong> on your Voicely AI account. Use the one-time code below to proceed:</p>
    
    <div class="otp-wrapper">
      <div class="otp-code">{otp_code}</div>
      <div class="otp-expiry">⏱️ Expires in 10 minutes &bull; Single-use only</div>
    </div>

    <p>Do not share this code with anyone. Voicely staff will never ask for your verification code.</p>

    <div class="notice">
      If you did not request this code, you can safely disregard this email. Your account remains secure.
    </div>

    <div class="footer">
      Sent securely by Voicely AI Platform &bull; api-maruthi.pikachuhosting.online
    </div>
  </div>
</body>
</html>
"""
    return send_email(to_email, subject, text_content, html_content)
