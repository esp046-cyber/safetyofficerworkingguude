# 2026 Dubai Safety Officer Working Guide (PWA)

Offline-first field guide for Safety Officers and HSE Engineers working on Dubai sites.

Live URL: https://esp046-cyber.github.io/safetyofficerworkingguude/

## What is inside

- Dashboard: emergency numbers, daily readiness, search, bookmarks
- Regulatory framework: DM, DCD, Trakhees/PCFC, RTA/DEWA, UAE Labour Law, Midday Break + heat flags
- Checklists: daily, weekly and monthly, saved on the device, with copy and print
- Permit-to-Work guides: hot work, height, confined space, excavation, lifting, LOTO
- Tools: 5x5 risk matrix, heat advisory, ladder 4:1, crane wind reference
- Toolbox talks with attendance log
- Incident workflow, near-miss log and 5-Whys
- PPE and signage reference

All data you enter stays in the browser's localStorage on your device.

## Deploy to GitHub Pages

1. Unzip `2026-dubai-safety-officer-working-guide-pwa.zip`.
2. Upload **the contents** (not the outer folder) to the root of the repository `esp046-cyber/safetyofficerworkingguude`. Include the hidden files `.nojekyll` and `.well-known/`.
3. In the repository go to **Settings > Pages**, choose **Deploy from a branch**, select branch `main` and folder `/ (root)`, then save.
4. Wait about a minute and open https://esp046-cyber.github.io/safetyofficerworkingguude/.
5. Open it once online so the service worker caches everything, then test offline.

Command line alternative:

```bash
cd 2026-dubai-safety-officer-working-guide-pwa
git init && git add -A && git commit -m "Initial PWA"
git branch -M main
git remote add origin https://github.com/esp046-cyber/safetyofficerworkingguude.git
git push -u origin main
```

## Updating the app

Edit files, then change `VERSION` in `sw.js` so installed copies fetch the new files. Users see an "Update now" banner.

## Android TWA

`.well-known/assetlinks.json` is a template. Replace the package name and the SHA-256 certificate fingerprint with your real values before publishing a Trusted Web Activity. Note that Digital Asset Links are read from the domain root (`https://esp046-cyber.github.io/.well-known/assetlinks.json`), which a project repository cannot serve; a custom domain or a user-site repo is needed for a real TWA.

## Content disclaimer

This is a field aid and does not replace official codes, authority approvals, your project HSE plan or competent-person judgement. Confirmed from official sources in November 2026: the Midday Break runs 15 June to 15 September, 12:30 PM to 3:00 PM; emergency numbers 999, 998, 997; MOHRE 600590000. Timelines for notifying MOHRE of injuries are reported as 24 or 48 hours across official pages, so confirm the current rule with MOHRE. Verify all other items against current Dubai Municipality, Dubai Civil Defense, Trakhees and MOHRE documents.


## Version 2 additions (v2026.2.0)

**Role switch (Settings or Home):** *New officer* shows a Learn tab; *Senior officer* shows a Manage tab. Everything stays reachable under More.

**New officer:** first-90-days plan, guided inspection (what good looks like / if it fails), glossary, authority and escalation guide, six practice quizzes, report templates, photo evidence and defect flags on checklists.

**Senior officer:** KPI calculators (LTIFR, TRIR, severity rate, near-miss ratio, YTD and 6-month trends), multi-site switching and comparison, contractor scorecards, document and expiry tracker, corrective-action register, fishbone, fault tree, incident cost estimate, audit-readiness / method statement / lift plan review checklists, HSE plan / ERP / monthly report / investigation report templates, CSV export, print-to-PDF summary, JSON backup and restore.

**Both:** Dubai site-induction pack and toolbox-talk cards in Arabic, Hindi and Urdu (have a fluent speaker check wording before formal use).

### Data notes
- Everything is stored on the device. Photos live in IndexedDB (`hse-photos`), compressed to about 1280 px.
- The JSON backup covers all `hse.*` localStorage data **but not photos**.
- Document reminders are `.ics` calendar events (alerts 14 and 7 days before expiry). The app sends no push notifications.
- Rate definitions and the 200,000 / 1,000,000 hour basis vary by client and authority; confirm yours.
- Service worker cache `v2026.2.0` precaches `assets/data-extra.js`, `js/extras.js` and `js/manage.js`.


## Version 3 (v2026.3.0): field usability and design polish

**Field usability**
- **RTL:** Arabic and Urdu cards (induction pack, toolbox talks) use `dir="rtl"` with logical CSS (`padding-inline`, `margin-inline`, `text-align: start`).
- **1-tap Share:** defect logs, action register, observations, NCRs, stop-work notices, incident notices and daily reports use `navigator.share()`, with a `https://wa.me/?text=` WhatsApp fallback (offline, it copies the text instead).
- **Photos:** compressed on the device to 1200 px / JPEG 0.78. Settings shows device storage (`navigator.storage.estimate()`). Photo thumbnails print with the action register, checklists and report templates.
- **TPI & Lifting / Equipment** is the first document category, with presets and a TPI counter in the Expiry Tracker.
- **Midday break banner:** automatic 15 Jun to 15 Sep, 12:30 to 15:00 GST (Asia/Dubai time, whatever the device time zone), with a preview toggle in Settings.
- **Signature pad:** canvas sign-in (touch, pen or mouse) in Toolbox Talks and the Induction pack. Saved offline as small PNGs with the record.

**Design**
- **Themes:** Auto, Light, Dark and **Sunlight** (high-contrast, no faint grey text, larger touch targets).
- **Bento dashboard** on Home and Manage using `@container` queries; tabular numerals throughout.
- **Thumb zone:** header pills for Site and Role open bottom sheets; the floating **+** opens Quick Log (defect, near miss, stop-work notice, emergency numbers); sticky `X/Y checked - N defects` bar on checklists and guided inspections.
- **Native feel:** View Transitions between tabs (skipped when the browser lacks support or reduced motion is on) and a 10 ms vibration on checklist ticks where supported.
- Service worker cache is `v2026.3.0`.

Notes: the signature pad is a convenience record, not a legally verified e-signature. Vibration is not available on iOS Safari. The WhatsApp fallback needs a connection.
