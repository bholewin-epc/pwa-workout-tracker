# Back Routine: personal workout tracker (PWA)

An offline-first iPhone web app for the low back routine from r/backpain
("My guide to completely eliminate low back pain"). Logs each step per day in
IndexedDB on the phone, tracks a 5-days-a-week target (Mon–Sun), and shows a
crash-test-dummy animation for every exercise. Design: `../DESIGN.md`.

## Install on your iPhone
1. Push to `main`. The GitHub Action builds, tests and deploys to GitHub Pages.
2. One-time setup: repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. On the iPhone, open `https://<your-github-user>.github.io/pwa-workout-tracker/` in **Safari**,
   tap **Share → Add to Home Screen**. Launch it from the home screen icon.

All workout data stays on the phone. Use **Settings → Export backup** now and then.

## Develop
```sh
npm install
npm run dev        # http://localhost:5173/pwa-workout-tracker/
npm test           # unit tests (dates, weekly target, streaks, DB, backup)
npm run build      # type-check + production build into dist/
```
`#/dev-clips` shows every animation at four points in time, for tuning poses.

## Where things live
- `src/data/routine.ts`: exercises, prescriptions, cues, reference videos, workouts
- `src/logic/`: dates (Mon–Sun weeks), weekly target and streak logic
- `src/db/`: Dexie schema, backup export/import
- `src/anim/rig.ts`: 2D skeleton; `src/anim/clips.ts`: keyframed poses per exercise
- `src/components/Dummy.tsx`: SVG crash-test-dummy renderer
- `src/screens/`: Today, Week, History, Library, Settings
