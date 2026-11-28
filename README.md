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
