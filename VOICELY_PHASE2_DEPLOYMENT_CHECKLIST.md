# Voicely Phase 2 Deployment Checklist

## Strict rules (do not violate)
- Do not deploy automatically.  
- Do not restart production services.  
- Do not perform destructive database migrations.  
- Do not change production provider defaults.  
- Do not overwrite the existing `.env`.  
- Do not purchase or activate paid services.  
- Request explicit approval before production changes.

## Pre-deployment checks
- [ ] All existing tests pass (`python -m pytest tests -q --tb=short`).  
- [ ] Admin providers routes tested locally (`python -m pytest tests/ -q`).  
- [ ] No secret values in git or deployment config.  
- [ ] `.env` is listed in `.gitignore`.  
- [ ] INTEGRATION_ENCRYPTION_KEY or JWT_SECRET set.  
- [ ] LiveKit voice pipeline operational.  
- [ ] All existing STT/TTS providers still functional.  
- [ ] Provider management endpoints return expected responses.  
- [ ] Provider keys encrypted with Fernet; no plaintext in logs.  
- [ ] Rollback procedure documented and tested.

## Deployment steps
1. Create a feature branch.  
2. Implement provider integrations (code + tests).  
3. Run full test suite.  
4. Commit with descriptive message.  
5. Create pull request.  
6. Obtain explicit approval before merging to `main`.  
7. Deploy to staging first; verify `/api/admin/providers` works.  
8. After staging validation, deploy to production with monitoring.  
9. Monitor for errors for at least 1 hour.  
10. If issues, rollback using recorded procedure.

## Post-deployment
- Monitor provider health events.  
- Verify cross-tenant isolation with test calls.  
- Confirm no secret leakage in logs.  
- Update documentation if config changed.

## Rollback
- Restore previous release tag.  
- Re-deploy previous release.  
- Verify all services operational.
