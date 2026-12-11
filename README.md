# عقلك حكاية — site v1

Static site, Arabic RTL, mobile-first. Four files: `index.html`, `styles.css`, `app.js`, `data.js`.

## Content
`data.js` was generated from the channel's public pages (youtube.com/channel/UC-XEjZEgsLcBb9FkV7rftYQ, /videos and /shorts) on 11 Dec 2026:
- 10 long videos: 9 episodes (عالم المشاعر 5, أسرار العقل البشري 4) + 1 series trailer
- 29 Shorts

Fields: id, title, episode number, duration, view count, relative publish date. Thumbnails come from i.ytimg.com (`maxresdefault.jpg` for episodes, `oar2.jpg` for Shorts, with a JS fallback to `mqdefault`/`hqdefault`).

To refresh content: re-scrape the two channel tabs, rebuild `data.js` in the same shape, reload.

## Gate
The subscribe button writes `aqlak.unlocked.v1=1` to localStorage and reveals the library. No email, no backend. This is a UX gate, not access control: devtools or view-source defeats it, and the YouTube embeds are downloadable. Real protection needs a server-side session plus signed URLs or token-auth video hosting.

## Deploy
- surge.sh: `npx surge . <name>.surge.sh`
- GitHub Pages: push these files to a repo, enable Pages on the branch root.
- Any static host works; no build step, no dependencies.

## Known drift
Hero shows 2,939 subscribers and "10 / 29" counts, hardcoded from 11 Dec 2026.
