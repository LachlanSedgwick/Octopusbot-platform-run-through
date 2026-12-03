# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, weighted equally (confirmed by Lachie, 2026-12-03):

- **Existing Octopusbot customers**, including growers moving across from the old platform interface. Their job: learn to read their own dashboard (weather, yield estimates, water, feed) and get set up (pin, yield upload) without booking a call.
- **Prospects** who have not signed up yet. Their job: see what the platform does in plain terms and decide whether to start the free week.

Mostly Australian broadacre grain growers, plus irrigators and graziers for the Water Dashboard and Pasture & Livestock products. Agronomists and advisers who plan with growers also use it. Growers range from family farms cropping a few hundred hectares to large and corporate operations, across NSW, WA, QLD, VIC and SA.

## Product Purpose

The Octopusbot Grower Guide is the one link to send growers: every Octopusbot how-to video, with captions, a full transcript and plain-English notes, plus a worked example, glossary, FAQ and help page.

Success means (confirmed 2026-12-03):

- **Fewer support emails:** growers answer their own "how do I read this" questions.
- **More free trials:** visitors who are not customers start the free week at https://www.octopusbotai.com/farm/try.
- **Smoother onboarding:** new and migrating growers get set up without hand-holding from the team.

Being cited by AI search was not chosen as a success measure, although the site keeps its structured data and llms.txt.

## Positioning

The guide explains the real platform with its real screens: short videos recorded in the product, each with an on-farm tip, written for growers rather than for the people who built it. The platform it explains leans on the weather model with the best track record for the grower's pin and trains yield forecasts on the grower's own yield history. Full positioning lives in `.agents/product-marketing.md` in the Claude code workspace.

## Operating Context

- Used from the ute, the shed or the office: phone with patchy rural internet in the paddock, computer at a desk when opened from an email or the platform. Phone layout and slow connections matter as much as desktop.
- Videos are often watched with the sound off, so captions and transcripts carry the content.
- Growers arrive from the platform's How To menu, from links the team sends, or from search.
- Help routing order is fixed: the matching How To video first, then the "How to request technical support" video, then customers@octopusbot.com.au.

## Capabilities and Constraints

- Static Astro and Tailwind site, Pagefind search, hosted on Cloudflare Pages (auto-deploys on push to `main`). No server, database or login.
- Three products: **Farm Dashboard** (grain: weather, yield estimates, satellite), **Water Dashboard** (irrigation: dams, allocations, water prices) and **Pasture & Livestock** (feed, pasture growth, saleyard prices). Pasture & Livestock is still in pilot internally, but the site carries no pilot label; its page and Water Dashboard's invite growers to ask the team to add it.
- The platform has been renamed: it is **Farm Dashboard** and **Water Dashboard** everywhere now (confirmed 2026-12-03). Never write "Farm Report" or "Farm Water Data" in guide copy. The only place the old names remain is the spoken transcript of older videos (for example video 03), which has to match the audio. Water Dashboard and Pasture & Livestock are added to an account by the team, so their pages say "Ask the team to add it to your account."
- Facts come from `farm-faq-builder/CLAUDE.md` in the Claude code workspace, which wins on any conflict. Yield forecasts may be described as "6 months ahead of harvest" and no other months-ahead figure. Never quote accuracy as a percentage or a guarantee (describe it as track record on the grower's own past harvests), or crops beyond the supported list.
- Grower contact is customers@octopusbot.com.au only: no support@ address and no phone number.
- `npm run build` then `check_site.py` (in the workspace's `grower-guide/` folder) must print ALL PASS before a change ships.
- Open: the move to `guide.octopusbotai.com` needs DNS access to octopusbotai.com.

## Brand Commitments

- Plain Australian English, sentence-case headings, a grower's voice ("from the ute, the shed or the office"). Australian spelling.
- No em or en dashes anywhere.
- Every page carries the planning note: forecasts and yield estimates are planning tools based on probabilities, not guarantees.
- Never: "our AI", "our forecast", accuracy promises, customer names or counts, nearby growers, Market pricing or features, staff contact details.
- Frost is described with the labels (Safe, Frost watch, Frost risk, ground frost), never colour names.
- Octopusbot logo and brand images live in the company SharePoint branding folder (Carolina holds the link).

## Evidence on Hand

- 30 how-to videos recorded in the product (`public/videos/`), posters (`src/assets/posters/`), captions and transcripts.
- A worked example on invented Demo Farm data (`src/data/demo-yield-review.json`). Real grower yields must never be used as demo data.
- 27 FAQ answers drawn from real grower questions (`src/content/faq.json`) and a glossary (`src/content/glossary.json`).
- Absent, and must not be invented: testimonials, customer names or counts, accuracy or savings figures, case studies.

## Product Principles

1. **Skimmable first.** Growers skim; lead with three short points or a picture, and cut anything that does not help them act. Cards and sections that only restate the page go.
2. **Match what they see.** Words and labels follow the platform so a grower can find the same thing on their screen.
3. **Help before contact.** Every page routes to the right video before the email address.
4. **One guide for customers and prospects.** Teach the product honestly and offer the free week without turning help pages into sales pages.
5. **Honest about limits.** Planning tools, not guarantees; facts only from the source of truth.

## Accessibility & Inclusion

- Captions on every video and a full transcript, for sound-off viewing.
- Works on phone, tablet and computer over slow rural connections: small pages, lazy images, minimal script.
- Target Lighthouse Accessibility 100 on home, a video page and the glossary; all text contrast pairs pass (lowest 5.1:1).
- `lang="en-AU"`, skip link, visible focus rings, one h1 per page.
