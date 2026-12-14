/* Hustle Tracker — configuration.
 * Edit ONLY this file when you set up Gumroad. Everything else reads from here.
 *
 * The Gumroad URL and product ID below are the real "Hustle Tracker"
 * membership (created 13 Dec 2026). It was published on Gumroad on 13 Dec 2026.
 */
window.HT_CONFIG = {
  // Your Gumroad membership page (Hustle Tracker membership).
  GUMROAD_URL: "https://furnasfire.gumroad.com/l/jpmipmz",

  // Optional: separate links per tier. Leave as null to use GUMROAD_URL for both.
  UPGRADE_URLS: { plus: null, pro: null },

  // The membership's product ID (used to check license keys with Gumroad).
  GUMROAD_PRODUCT_ID: "5wGZE0Lk6klNF95FTkFcdQ==",

  // How the app recognises which tier a key belongs to. Gumroad returns the
  // tier name in purchase.variants (e.g. "Pro" or "(Plus)"). These words are
  // matched case-insensitively. Name your Gumroad tiers "Plus" and "Pro".
  TIER_MATCH: { pro: "pro", plus: "plus" },

  // Re-check a saved license this often when online (days).
  RECHECK_DAYS: 3,
  // Keep paid features working offline this long after the last good check (days).
  OFFLINE_GRACE_DAYS: 30,

  PRICES: {
    plus: { monthly: 4.99, yearly: 34.99 },
    pro: { monthly: 8.99, yearly: 59.99 }
  },
  TRIAL_TEXT: "1 month free",

  // Free tier limits
  FREE_LIMITS: { hustles: 1, products: 2, notes: 3 },

  // Pro "Bring your own AI" coach. Each user pastes THEIR OWN key; it is kept
  // on their device and sent only to the provider they pick. Costs you $0.
  // Model names change often — users can edit the model in the app, and you
  // can change the defaults here.
  AI_PROVIDERS: {
    gemini: {
      label: "Google Gemini", note: "Free tier available — recommended",
      defaultModel: "gemini-3.5-flash-lite",
      keyUrl: "https://aistudio.google.com/apikey"
    },
    openai: {
      label: "OpenAI", note: "Paid — needs billing on your OpenAI account",
      defaultModel: "gpt-6-luna",
      keyUrl: "https://platform.openai.com/api-keys"
    },
    anthropic: {
      label: "Anthropic Claude", note: "Paid — needs credits on your Anthropic account",
      defaultModel: "claude-haiku-5-5",
      keyUrl: "https://console.anthropic.com/settings/keys"
    }
  },

  // Where customers email complaints, questions and feedback.
  SUPPORT_EMAIL: "hustletracker.help@gmail.com",

  // Sync server (Supabase, free plan). Stores only encrypted data. The
  // publishable key is meant to be public; the database only allows the
  // ht_* functions, never direct table reads.
  SUPABASE_URL: "https://oxkyqnitreavokbuwurd.supabase.co",
  SUPABASE_KEY: "sb_publishable_laz37MCtQXsap1FARaHfLw_zsJVpaa1",

  APP_VERSION: "1.3.0"
};
