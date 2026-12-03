# Octopusbot Grower Guide

The one link to send growers: every Octopusbot how-to video with captions, transcripts and plain-English notes, plus a worked example, glossary, FAQ and help page.

- Built with **Astro** and **Tailwind CSS** as a fully static site (no server, no database, no login).
- Search: **Pagefind** (built into the site at build time).
- Hosting: **Cloudflare Pages** free plan, auto-deploys when you push to `main`.

---

## Quick start

You need Node.js 20 or newer.

```
npm install
npm run dev        # local preview with live reload at http://localhost:4321
npm run build      # production build into dist/ (also builds the search index)
npm run preview    # serve the production build at http://localhost:4321
```

---

## Where everything lives

| What | File |
| --- | --- |
| Contact details, sign-off, trial link, planning note | `src/data/site.ts` |
| Product pages: title, three `highlights`, the platform menu path (`where`), the video the main button opens (`start`, `startLabel`) and a cropped, readable `hero` screenshot (its own `hero-<product>.jpg` in `src/assets/posters/`, at least 1120 px wide) | `src/content/products/<product>.md` |
| One file per video | `src/content/videos/<product>/<number>-<slug>.md` |
| Glossary terms | `src/content/glossary.json` |
| FAQ | `src/content/faq.json` |
| Worked example figures (invented Demo Farm data) | `src/data/demo-yield-review.json` |
| Video files | `public/videos/<file>.mp4` |
| Poster images | `src/assets/posters/<file>.jpg` |
| Captions (generated) | `public/captions/<file>.vtt` and `<file>.chapters.vtt` |
| Caption text (edit this to fix a caption) | `tools/captions/reference/<file>.txt` |
| Link preview images (generated) | `public/og/...` |

House rules for all copy: Australian spelling, no em-dashes, forecasts are always planning tools based on probabilities, never tell growers to check other weather or water sources, and grower contact is customers@octopusbot.com.au only (no support@, no phone number). `npm run check:content` checks the built site for these.

---

## Edit some text

Open the file from the table above, change the words, save, then commit and push (see "Publish a change"). For example, to change the "On farm" tip for the weather video, edit `onFarm:` in `src/content/videos/farm-report/04-weather-dashboard.md`.

When you change a video page's words, set its `updated:` date to today (YYYY-MM-DD). When you change `faq.json`, set `faqUpdated` in `src/data/site.ts`. These dates show on the page as "Updated ..." and go into the search data.

Inside video and FAQ text you can write a link like `[the worked example](/worked-example/)`. Glossary terms are linked and get a tooltip automatically the first time they appear on a page.

## Add a new video

1. **Prepare the video**: H.264 MP4, under 25 MiB (aim for under 15), with "fast start" turned on. Name it simply, e.g. `farm-12-new-topic.mp4`, and put it in `public/videos/`.
2. **Add a poster**: a 960 x 540 JPG screenshot with the same name in `src/assets/posters/` (e.g. `farm-12-new-topic.jpg`).
3. **Create the content file**: copy an existing file in `src/content/videos/<product>/`, rename it (e.g. `12-new-topic.md`) and change:
   - `title`, `slug` (the web address), `order` and `number` (position in the playlist)
   - `group`: the task heading it sits under on the product page (copy the exact wording of the neighbouring video, e.g. `Yield forecasts`; videos next to each other with the same group share one heading)
   - `file` and `poster` (the names from steps 1 and 2)
   - `description`, `whatItShows`, `howToRead`, `onFarm`
   - `questions`: the three section headings, written as the question a grower would ask (what it shows, how to read it, on farm)
   - `updated`: today's date, YYYY-MM-DD
   - `burnedInCaptions: true` only if the subtitles are already part of the video picture
4. **Captions** (optional but recommended): see the next section. Without them the page still works and says the transcript is on its way.
5. **Link preview image** (optional): `python tools/og/make_og.py`. If you skip this, the default image is used.
6. Run `npm run build` to check, then publish.

The video then shows up automatically on its product page, the all-videos page, search, the sitemap, `/llms.txt` and the previous/next links.

## Search and AI data

Every page carries schema.org data (JSON-LD) for search engines and AI assistants, built from the content files, so there is nothing to edit by hand: Organization and WebSite on every page (`src/lib/schema.ts`), BreadcrumbList from the breadcrumbs, VideoObject on video pages (with the transcript, unless it uses wording on the `OFF_RULE` list in `src/lib/schema.ts`), HowTo on videos that have `howToSteps`, FAQPage on the FAQ and DefinedTermSet on the glossary. `/llms.txt` (`src/pages/llms.txt.ts`) is a plain-text map of the guide for AI assistants; its "Key facts" quote the FAQ answers listed in `KEY_FAQS`. All URLs follow `SITE_URL`, so a domain move updates them.

## Captions and transcripts

Captions come from two steps. They need Python 3 with `faster-whisper` and `pillow` (`pip install faster-whisper pillow`).

1. `python tools/captions/transcribe.py <file>` transcribes the video locally (nothing leaves your computer) and saves word timings to `tools/captions/raw/<file>.json`.
2. Write the correct words in `tools/captions/reference/<file>.txt`. Start from the script, or from the whisper text in the raw file. Fix product names and spellings (Octopusbot, paddock, decile and so on).
   - Add a line `## Chapter name` before a section to create a chapter ("Jump to a part" on the page).
   - Lines starting with `# ` are notes for editors and are never shown.
3. `python tools/captions/build_vtt.py <file>` lines your words up with the timings and writes the `.vtt` files. It also updates the video's `duration`.

To fix a typo in a caption, just edit the reference file and run step 3 again. The on-page transcript uses the same file, so both update together.

## Publish a change

```
git add -A
git commit -m "Describe the change"
git push
```

Cloudflare Pages builds and publishes automatically about a minute after the push. You can watch it under Workers & Pages, then the project, then Deployments.

## Checks to run before publishing

```
npm run build
npm run check:content   # no em-dashes, BOM, Bureau, WaterNSW, support@ or tel: links; every file under 25 MiB
npm run check:links     # every internal link, image and anchor, plus external links
npm run preview         # in a second terminal, then:
npm run check:media     # every video answers range requests, is H.264 fast start, and its captions load
```

---

## Hosting on Cloudflare Pages

Free plan, commercial use allowed. Limits checked on 1 Dec 2026: 25 MiB per file, 20,000 files and 500 builds a month.

**Project settings** (Workers & Pages, then Create, then Pages, then Connect to Git):

- Project name: **`octopusbot-grower-guide`** (so the address is `https://octopusbot-grower-guide.pages.dev`). If you pick a different name, or it is taken, add the environment variable `SITE_URL` = `https://<your-name>.pages.dev` so canonical links, the sitemap and link previews point at the right address.

- Repository: `LachlanSedgwick/Octopusbot-platform-run-through`, production branch `main`
- Framework preset: Astro
- Build command: `npm run build`
- Build output directory: `dist`
- Environment variable: `NODE_VERSION` = `22`

**Live site:** https://octopusbot-grower-guide.pages.dev (project `octopusbot-grower-guide`, already set up and connected to this repo).

**Video playback:** Cloudflare Pages static hosting ignores byte-range requests, which iPhone Safari needs to play and seek video. `functions/videos/[[path]].js` is a small Pages Function that serves `/videos/*` with proper range support. It runs on the free plan (100,000 requests a day). Leave it in place.

**Analytics**: in the Pages project, go to Metrics, then Web Analytics, and turn it on. Cloudflare adds its cookieless script automatically, so no consent banner is needed. (Alternatively, set `PUBLIC_CF_BEACON_TOKEN` to a Web Analytics site token and the site adds the script itself.)

### Point guide.octopusbot.com.au at the site (later)

1. In the Pages project, open Custom domains, click Set up a custom domain and enter `guide.octopusbot.com.au`.
2. **If octopusbot.com.au's DNS is on Cloudflare**, Cloudflare adds the record for you. Click Activate domain.
3. **If the DNS is somewhere else** (e.g. your domain registrar or Microsoft 365), add this record there:
   - Type `CNAME`, name `guide`, target `<your-project>.pages.dev`, TTL automatic
   - Then go back to Cloudflare and wait for the domain to show Active (usually minutes, up to 24 hours). HTTPS is set up automatically.
4. In Pages, go to Settings, then Environment variables, add `SITE_URL` = `https://guide.octopusbot.com.au` and redeploy. This makes the sitemap, canonical links and share previews use the new address.
5. Optional: under Custom domains, redirect the `pages.dev` address to the new domain.

---

## Project layout

```
src/
  components/   Header, footer, mobile tab bar, search, video player, playlist rows ...
  content/      Everything you edit day to day (see table above)
  data/         Site settings and demo data
  layouts/      Page shell (SEO tags, fonts, scripts)
  lib/          Helpers: content queries, caption parsing, glossary linking
  pages/        One file per page or page template
  styles/       Design tokens and global styles
public/         Files served as-is: videos, captions, icons, link previews, _headers
tools/          Caption, icon, link-preview and check scripts
```
