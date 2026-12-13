## Summary
Pixel inspector, three original demo images, tests, integration checklist and report draft.
Prepared with AI assistance.

## Related issue
Part of #10 (release verification is still blocked, so do not auto-close it).

## Test evidence
- [x] `npm run check` and `npm test` pass (14 tests)
- [x] New behaviour is covered by tests
- [x] Browser check of the inspector in headless Chromium (see docs/integration-checklist.md)
- [x] Original image preservation verified in unit tests

## Screenshots / limitations
See docs/evidence/. The inspector is not wired into `app.js` yet (docs/inspector-integration.md).
