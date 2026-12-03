import { defineCollection } from "astro:content";
import { glob, file } from "astro/loaders";
import { z } from "astro/zod";

/* One Markdown file per product. The three highlights are the "what it does" list under the
   title on the product page: short, skimmable, one line each. */
const products = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/products" }),
  schema: z.object({
    title: z.string(),
    order: z.number(),
    kicker: z.string(),            // audience line on the home page product cards, e.g. "For grain growers"
    tagline: z.string(),           // one sentence used on cards
    highlights: z.tuple([z.string(), z.string(), z.string()]), // exactly three, shown as a checklist in the hero
    where: z.array(z.string()),    // the menu path growers click inside the platform, using the platform's own labels
    access: z.boolean().default(false), // true when growers ask the team to add it to their account
    start: z.string(),             // slug of the video the hero's main button opens
    startLabel: z.string(),        // that button's words, naming where it goes
    hero: z.string(),              // cropped screenshot (in src/assets/posters) shown beside the hero, readable at its size
    icon: z.enum(["chart", "water", "pasture"]),
    poster: z.string(),            // poster file name (in src/assets/posters) used as the card image
  }),
});

/* One Markdown file per video. Folder = product. File name starts with the play order. */
const videos = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/videos" }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),              // the last part of the URL, e.g. weather-dashboard
    product: z.enum(["farm-report", "farm-water-data", "pasture-livestock"]),
    order: z.number(),
    group: z.string(),             // task heading the video sits under on the product page; consecutive videos share one
    number: z.string(),            // shown on the page, e.g. "04"
    file: z.string(),              // video and caption name: public/videos/<file>.mp4 and public/captions/<file>.vtt
    poster: z.string(),            // file in src/assets/posters
    duration: z.string(),          // m:ss
    description: z.string(),       // one sentence for search results and link previews
    // The three section headings on the video page, written as the question a grower would ask
    // (what it shows, how to read it, on farm). Question headings help search and AI answers.
    questions: z.tuple([z.string(), z.string(), z.string()]),
    updated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), // YYYY-MM-DD: change this whenever the page text changes
    howToSteps: z.array(z.string()).optional(), // step-by-step videos only: the steps, in order, for HowTo search data
    whatItShows: z.string(),
    howToRead: z.array(z.string()),
    onFarm: z.string(),
    startHere: z.boolean().default(false),
    burnedInCaptions: z.boolean().default(false), // true if the subtitles are already part of the video picture
  }),
});

const glossary = defineCollection({
  loader: file("src/content/glossary.json"),
  schema: z.object({
    term: z.string(),
    definition: z.string(),
    // Other spellings that should link to this term inside explainer text.
    matches: z.array(z.string()).default([]),
  }),
});

const faq = defineCollection({
  loader: file("src/content/faq.json"),
  schema: z.object({
    group: z.string(),
    question: z.string(),
    answer: z.string(),
    order: z.number(),
  }),
});

export const collections = { products, videos, glossary, faq };
