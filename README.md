# CreateHub — AI integration starter

## What changed
- Preserves the original CreateHub dark/purple design and pricing disclosure.
- Logo Studio now calls a Netlify Function that uses OpenAI image generation and returns downloadable PNG artwork.
- Letter Studio now calls a Netlify Function that uses the OpenAI Responses API to draft a letter.
- The OpenAI key stays on the server in a Netlify environment variable; it is never placed in browser JavaScript.
- Payment buttons remain demo-only. No payment is collected.

## Important: this ZIP needs a Netlify Functions deployment
A simple drag-and-drop upload of only `index.html` will NOT deploy the server functions. Deploy this whole project using a Git-connected Netlify site or Netlify CLI, keeping `netlify.toml` and the `netlify/functions` folder in the project root.

## Configure AI (adult/guardian should manage account and billing)
1. An adult/guardian should create and manage the API account and billing where required, review the provider's terms, and set a strict usage budget/spending limit.
2. In Netlify, open the site's **Environment variables** settings.
3. Add `OPENAI_API_KEY` with the secret API key as its value. Never paste the key into this website, a public repository, or a chat.
4. Redeploy the site after adding the variable.
5. Test the logo and letter tools. AI requests can incur API charges; test sparingly and monitor usage.

## Technical details
- Logo endpoint: `/.netlify/functions/logo` (OpenAI Images API; model `gpt-image-2.6-flare`).
- Letter endpoint: `/.netlify/functions/letter` (OpenAI Responses API; model `gpt-5.5`).
- Requests have input size limits and secrets are server-side. Before public launch, add durable rate limiting, user authentication, abuse monitoring, privacy/data-retention rules, and usage quotas. The starter does not include those production controls.
- Model access and organization verification may be required by the API provider.

## Payments are not implemented
The ₹29 introductory offer and ₹499 recurring plan are displayed as proposed pricing only. There is no checkout, subscription, mandate, or bank settlement code in this project. Do not accept payments until recurring billing is approved, customer consent and cancellation are clear, payment status is verified server-side, and policies/support details are published.
