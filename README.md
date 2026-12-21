# SAT plan

A daily study app for the digital SAT. It runs in the browser, installs on a phone's home screen, and works offline.

**What it does**

- **Today**: what's due, minute by minute, built fresh each day from your weakest skills.
- **Learn blocks**: the rule first, then practice. If you miss the same rule twice, it stops and reteaches it.
- **600+ original questions** across all 16 skills (grammar, reading, math), plus 20 new ones every week from your own Claude.
- **Real study clock**: counts only while you're actually working. Pauses after 90 seconds idle.
- **Tests**: five full Bluebook practice tests on the calendar, with score entry and a projection.
- **Log** and **Progress**: every miss, skill mastery, minutes by section, score history.

**Privacy**

No accounts, no server, no tracking. Everything is saved on the device in browser storage. Scores come in once, through a private setup code, and never go into this repository. Use **Progress, Backup and restore** to move to a new phone.

**Files**

| File | What it is |
|---|---|
| `index.html` | Page and styles |
| `app.js` | The app: planning, practice, timer, tracking |
| `lessons.js` | 50 rules across 16 skills |
| `questions*.js` | The question bank, all original |
| `sw.js`, `manifest.webmanifest`, `icons/`, `fonts/` | Phone install and offline support |
| `claude-kit/` | Instructions for the weekly Claude check-in |
| `SETUP.md` | First-time setup on a phone |

**Updating**

Edit the files and push to `main`. GitHub Pages republishes in about a minute. The phone picks up the new version the next time the app is opened (sometimes the time after). If you add or rename a file, add it to the list in `sw.js` and bump `VERSION`.

Questions are original practice items written for this app. They are not College Board questions. SAT and Bluebook are trademarks of College Board, which is not affiliated with this app.
