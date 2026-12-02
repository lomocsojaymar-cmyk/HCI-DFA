# Passport Appointment — Research Prototype

A working academic redesign based on the supplied Recommendation IV and informed-consent response CSV. This is not an official DFA website and makes no real bookings or payments.

## Run locally

Requires Node.js 20 or newer. No runtime dependencies or build step.

```powershell
cd 'D:\Hci Prototype\passport-prototype'
npm.cmd start
```

Open http://127.0.0.1:4173. The `dist/` folder is the deployable static website. Serve it over HTTP; opening `index.html` directly as a file will not load JavaScript modules reliably.

## Included

- Responsive homepage, requirements and Help pages.
- Individual appointment flow: Site → Date & time → Personal → Family → Application → Contact → Review.
- Back navigation and editable completed steps, preserving valid entries.
- Site changes clear only the dependent date/time; date changes clear the dependent time.
- Keyboard calendar with arrow keys, Home/End, Enter/Space, descriptive names, text availability and live status announcements.
- Field validation on blur, linked error summaries and examples. Impossible dates, mismatched emails and invalid mobile/postal formats are checked.
- Review, practice confirmation, reference/email lookup, rescheduling and cancellation confirmation.
- 20-minute session, two-minute warning, repeatable extensions and retained entries after a pause.
- Voluntary evaluation consent, explore-without-participating option and withdrawal that clears local data.
- Optional local task timer, success and satisfaction recording, anonymous JSON export, blank CSV evaluation template.
- Annotated screenshot evidence at `/redesign-review.html`, plus WCAG verification planning under Research notes.

Use `DEMO-2026` and `juan@example.com` in Manage appointment to try the supplied sample booking.

## Privacy and limits

Use fictional information only. Entries, appointments, consent and evaluation results live in memory in the current tab. They are not sent to the DFA or a research server and disappear on reload. No original respondent rows, emails, names, photos or disability information are bundled in this project. The app has no analytics, cookies, external fonts or third-party scripts. Hosting may maintain its ordinary access logs.

This is a frontend prototype, not a production passport service. It has no backend, real availability, authentication, email, document uploads, fees, payment processing, group booking or official DFA integration. Reloading clears created sample bookings; the built-in demo remains available. Official requirements and contact links are provided separately. Location addresses are illustrative site summaries, not operational directions.

The supplied CSV included the consent response statement, not the complete approved information sheet. The prototype disclosure is not an ethics-approved consent form. Researcher identities, contact information, approved risks, duration, retention policy and any institutional approval must be supplied for a real follow-up study.

## Evidence and sources

The Recommendation IV values are reproduced as reported, not recalculated. The CSV was reviewed only for headers, consent and aggregate group counts: 30 consenting adult respondents, 10 per group, plus three rows without a consent response. Those three rows were excluded from the aggregate.

The official homepage was read on December 2, 2026 and confirms the label “Manage Existing Appointment” and help telephone numbers. Browser screenshot capture returned HTTP 403, so the documentation explicitly labels original-state text observations instead of fabricating original screenshots. Appendix C was not supplied. Its reported error/accessibility findings still need independent verification.

- [Official appointment homepage](https://www.passport.gov.ph/)
- [Official appointment start](https://www.passport.gov.ph/appointment)
- [DFA requirements](https://consular.dfa.gov.ph/services/passport/requirements)
- [DFA adult new application checklist](https://www.aganapcg.dfa.gov.ph/images/2024/2024Forms/ANNEX_A_REQUIREMENTS_FOR_ADULT_NEW_APPLICATIONS.pdf)
- [WCAG 2.1](https://www.w3.org/TR/WCAG21/)

## Verification

```powershell
npm.cmd test
```

Six Node unit tests cover validation and preserved data. `tests/browser-check.mjs` exercises complete booking and management journeys, keyboard dates, error recovery, session timing, consent and withdrawal, local evaluation, responsive reflow and accessible control labels. To run browser checks, install Playwright as a development dependency (`npm.cmd install --save-dev playwright`) and ensure Microsoft Edge is available. With the local server running:

```powershell
node tests/browser-check.mjs
```

Alternatively set `PLAYWRIGHT_MODULE` to an existing Playwright module URL. The delivered browser tests ran using the environment’s bundled Playwright 1.62.1 and installed Microsoft Edge. See `browser-results.json`. Screenshots in `dist/evidence/` contain only fictional test data.

Passing these checks is not a WCAG certification. Full assistive-technology testing, contrast review across all interaction states, and a complete page/state-based A/AA audit remain study work. The existing booking step order beyond publicly accessible pages could not be independently inspected; the prototype uses the familiar seven-stage sequence listed above.
