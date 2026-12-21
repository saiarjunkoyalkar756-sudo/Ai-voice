# VOICELY PRODUCTION READINESS REPORT

**Date:** 2026-12-19  
**Branch:** `fix/audit-remediation`

## Remaining Manual Configuration & Human Actions
1. **Exotel**: Set `EXOTEL_ACCOUNT_SID` and `EXOTEL_CALLER_ID` (and optional `EXOTEL_WEBHOOK_SECRET`) in `.env` / EC2.
2. **Razorpay**: Set `RAZORPAY_WEBHOOK_SECRET` on EC2 `~/voicely/.env` and switch to `rzp_live_*` keys after KYC approval.
3. **Resend**: Add & verify `voicelyai.in` DNS records in Resend Dashboard and set `RESEND_FROM_EMAIL`.
4. **Meta WhatsApp Cloud**: Set `META_WHATSAPP_ACCESS_TOKEN`, `META_WHATSAPP_PHONE_NUMBER_ID`, `META_WHATSAPP_BUSINESS_ACCOUNT_ID`, `META_WHATSAPP_APP_SECRET`, and `META_WHATSAPP_VERIFY_TOKEN` when ready.
5. **Optional LLM / CRM / Calendar**: Set `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `DEEPSEEK_API_KEY`, `TWENTY_API_KEY`, and per-org Google Calendar OAuth credentials if needed; upgrade Cal.com integration from v1 (`410`) to v2.
6. **Database Migrations**: Review and apply `012_voice_platform_tables.up.sql` (and run Supabase Security Advisor SQL fixes) manually when ready.
7. **Deployment**: Nothing was deployed to Vercel or EC2 in this phase; commit & deploy only after your explicit approval.
