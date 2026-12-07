# Website integration draft — not for production
Keep website WhatsApp 08162847976 and advertising WhatsApp 07044499362 unchanged.
Example campaign destination: https://whiterock-wellness.com/?utm_source=facebook&utm_medium=paid_social&utm_campaign=wrw_lagos_202612#booking
The isolated helper accepts only allowlisted campaign labels. It must not be wired into production until reviewed. Never send booking events, patient details or health information to Meta.
## Security prerequisites
- Back up source and flow definitions securely; verify rollback and branch deployment settings.
- Existing browser code references booking, lookup and feedback endpoints. Treat any embedded authorization credentials as potentially exposed; rotate after a coordinated migration. Do not copy URLs into this document.
- Move booking writes behind a server-side function with validated schema, rate limits, bot protection, request idempotency and secrets stored server-side. Authenticate upstream using supported Microsoft identity or an appropriately protected server-only credential. No secrets in browser code or logs.
- Patient lookup must require verified identity and return only minimum necessary data. Do not expose record existence or names to unauthenticated callers. Review feedback endpoint separately.
- Existing booking submission ignores HTTP failure and opens confirmation immediately. Require successful upstream acknowledgement before showing success; preserve form on error. Consolidate duplicate writes with a server-generated request ID.
## Attribution and reporting
After security review, attach the helper's fixed Source label to the existing booking payload, confirm Microsoft Lists accepts it and retain it on returning-patient updates. Do not store arbitrary query strings, click IDs or patient data in marketing analytics.
Use a restricted internal aggregation flow to count unique requests, confirmed appointments, paying attended new clients and collected revenue by approved campaign and date cohort. Suppress small sensitive breakdowns; share aggregate totals only with the agent. No direct patient-list access by the agent.
## Tests before approval
Synthetic staging only: allowed campaign, unknown campaign, malicious query, upstream failure, duplicate submission, unauthenticated lookup rejection, and successful booking acknowledgement. Verify both WhatsApp numbers unchanged, no patient data in analytics, and no production deployment. Verify aggregate report using synthetic counts.
Do not open a PR or merge until Azure and Netlify deployment triggers are reviewed and explicit approval is given.
