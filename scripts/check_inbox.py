"""Check IMAP folders and recent messages for the Voicely outreach mailbox."""
from __future__ import annotations

import email
from email.header import decode_header
import imaplib
import pathlib

from send_outreach_email import load_env


def dec(val: str | None) -> str:
    if not val:
        return ""
    out: list[str] = []
    for part, enc in decode_header(val):
        if isinstance(part, bytes):
            out.append(part.decode(enc or "utf-8", errors="replace"))
        else:
            out.append(part)
    return "".join(out)


def main() -> None:
    env = load_env(pathlib.Path(__file__).resolve().parent.parent / ".env")
    m = imaplib.IMAP4_SSL(env["SMTP_HOST"], 993)
    m.login(env["SMTP_USER"], env["SMTP_PASS"])
    _, folders = m.list()
    print("FOLDERS:")
    folder_names: list[str] = []
    for f in folders or []:
        line = f.decode(errors="replace")
        print(" ", line)
        parts = line.split(' "." ')
        if len(parts) == 2:
            folder_names.append(parts[1].strip('"'))

    if not folder_names:
        folder_names = ["INBOX", "INBOX.Junk", "INBOX.Spam", "INBOX.Sent"]

    for folder in folder_names:
        typ, _ = m.select(f'"{folder}"', readonly=True)
        if typ != "OK":
            continue
        _, data = m.search(None, "ALL")
        ids = data[0].split() if data and data[0] else []
        print(f"\n=== {folder}: {len(ids)} messages ===")
        for mid in ids[-15:]:
            _, msg_data = m.fetch(mid, "(BODY.PEEK[HEADER.FIELDS (FROM TO SUBJECT DATE)])")
            raw = msg_data[0][1] if msg_data and msg_data[0] else b""
            msg = email.message_from_bytes(raw)
            print(
                f"  [{mid.decode()}] {dec(msg.get('Date'))} | "
                f"From: {dec(msg.get('From'))} | To: {dec(msg.get('To'))} | "
                f"Subj: {dec(msg.get('Subject'))}"
            )
    m.logout()


if __name__ == "__main__":
    main()
