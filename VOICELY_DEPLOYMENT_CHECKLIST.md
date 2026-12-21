# Voicely Deployment Checklist

## Strict rules (do not violate)
- Do not deploy automatically.  
- Do not change production DNS.  
- Do not restart production services without approval.  
- Do not run destructive database migrations.  
- Do not overwrite production `.env`.  
- Do not remove existing providers.  
- Do not expose secrets.  
- Preserve rollback compatibility.

## Pre-deployment checks
- [ ] All existing tests pass (`python -m pytest tests -q --tb=short`).  
- [ ] Provider registry returns expected providers for set keys.  
- [ ] No secret values in git or deployment config.  
- [ ] `.env` is listed in `.gitignore`.  
- [ ] RLS policies verified for new tables (if any).  
- [ ] Admin/customer isolation verified.  
- [ ] LiveKit voice pipeline operational.  
- [ ] Backup of current database and `.env` taken.  
- [ ] Rollback procedure documented and tested.

## Deployment steps
1. Create a feature branch.  
2. Implement changes (code + docs).  
3. Run full test suite.  
4. Commit with descriptive message.  
5. Create pull request.  
6. Obtain explicit approval before merging to `main`.  
7. Deploy to staging first; verify.  
8. After staging validation, deploy to production with monitoring.  
9. Monitor for errors for at least 1 hour.  
10. If issues, rollback using recorded procedure.

## Post-deployment
- Monitor provider health events.  
- Verify cross-tenant isolation with test calls.  
- Confirm no secret leakage in logs.  
- Update documentation if config changed.

## Rollback
- Restore previous `.env` and database snapshot.  
- Re-deploy previous release tag.  
- Verify all services operational.
