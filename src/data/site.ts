/* Site-wide settings. Edit here to change contact details or the planning note everywhere. */
export const SITE = {
  name: "Octopusbot Grower Guide",
  shortName: "Grower Guide",
  description:
    "How-to videos and plain-English explainers for Octopusbot Farm Dashboard, Water Dashboard and Pasture & Livestock. Watch any topic, any time.",
  email: "customers@octopusbot.com.au",
  signOffName: "Lachie Sedgwick",
  signOffTitle: "Onboarding & Grower Success Manager",
  trialUrl: "https://www.octopusbotai.com/sign-up", // OctoFarm pin-drop sign-up (never the OctoMarket form)
  // Main Octopusbot site (v2 staging) for the header and footer links. The /farm/ build sets MAIN_SITE_URL so these stay on its own domain.
  mainSiteUrl: process.env.MAIN_SITE_URL ?? "https://staging-v2.octopusbot-site.pages.dev",
  trialLabel: "Start your free week",
  trialTerms: "One week free on the weather dashboard with 1 pin. Upload your yields and you get a second week.",
  supportVideoUrl: "/farm-report/technical-support/",
  platformUrl: "https://www.octopusbotai.com",
  faqUpdated: "2026-12-03", // YYYY-MM-DD: change this whenever src/content/faq.json changes
  planningNote:
    "Forecasts and yield estimates are planning tools based on probabilities, not guarantees. Use them alongside your own records, what you see in the paddock and your adviser's input.",
};
