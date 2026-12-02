# Daily content guide (for the India Brief cloud agent)

Every morning you add one new day of content to this app. The app is a static Vite site on Vercel; pushing to `main` redeploys it automatically. You only ever edit files in `public/data/`. Never change code.

The reader is an MBA student in India who wants broad business knowledge, explained very simply, like a smart friend telling a story. India focus only (global news only when it directly hits India, explained with the India angle).

## Steps

1. `date -u +%F` → today's date `D` (YYYY-MM-DD). If `public/data/days/D.json` already exists, overwrite it (re-run of the same day).
2. Read `public/data/legends.json` and `public/data/words.json` so you know which legends and words already exist. Never add a duplicate.
3. Research with 20-30 WebSearch queries (mode "extended"), always including the month and year. Cover: RBI/economy/inflation/GDP, Sensex/Nifty, rupee/oil, government policy and big national topics, brand campaigns and launches (afaqs, exchange4media, Campaign India, Storyboard18, Social Samosa), rebrands and ad controversies, celebrity and founder brands, FMCG, retail, D2C, quick commerce, e-commerce, auto, telecom, aviation, startup funding/IPOs/M&A/layoffs (Inc42, YourStory, Entrackr, Moneycontrol, ET, Mint, Business Standard), tech and AI in India. WebFetch is often blocked: use search titles/snippets/URLs.
4. Write `public/data/days/D.json` with about **20 stories** (minimum 15). Spread them across categories. Prefer news from the last 48 hours.
5. Append exactly **one new legend** to `legends.json` and **one new word** to `words.json` (with `"added": "D"`). Set `featuredLegend` / `featuredWord` in the day file to those ids.
6. Update `public/data/index.json`: put `D` first in `days` (newest first, no duplicates) and set `"latest": "D"`.
7. Run `node scripts/validate.mjs`. If it fails, fix the JSON and run it again until it prints `✓ Content OK`. Never push content that fails.
8. `git add public/data && git commit -m "Daily brief D" && git push origin HEAD:main`.

## Rules

- **Never invent facts, numbers, dates, names or quotes.** If unsure, leave it out. Every story must have at least one real source URL you actually saw in search results.
- Say clearly when something is an allegation, an estimate or a figure from during the trading day (not the close).
- Simple English. Explain every term the first time (e.g. "repo rate, the interest rate at which banks borrow from the RBI").
- `remember` is a funny, memorable analogy or memory hook. `why` says what it means for brands, jobs, prices or careers.
- `details` are 2-4 extra facts so the reader learns more than the headline.
- `labels` are up to 3 very short tags (max 26 characters each) shown over the 3D scene, such as `"RBI"`, `"₹895 cr loss"` or `"−340 jobs"`.

## Allowed values

**category**: `economy`, `markets`, `brands`, `startups`, `founders`, `policy`, `tech`, `global`

**scene** (pick the one that best acts out the story):
| scene | use for |
|---|---|
| bank | RBI, interest rates, inflation, banking |
| market-down | Sensex/Nifty falls, a stock crashes, sales drop |
| market-up | markets rise, growth, GDP beats, sales jump |
| delivery-race | quick commerce, delivery, logistics, competition race |
| money-in | funding rounds, investments, big profits |
| money-out | losses, layoffs, cost cutting, shutdowns |
| launch | product launches, new brands, new stores |
| campaign | ad campaigns, brand ambassadors, award wins |
| shop | sales, retail, e-commerce, shoppers |
| factory | manufacturing, FMCG production, supply, auto |
| handshake | mergers, acquisitions, partnerships, deals |
| regulator | raids, penalties, court cases, government action, rules |
| ipo | IPOs, listings, share sales |
| oil-global | oil prices, rupee/dollar, global events hitting India |
| people-map | elections, delimitation, states, population, jobs data |
| idea | big ideas, strategy, explainers, innovation |
| bicycle | humble beginnings, door-to-door selling, founder hustle |
| tv | TV ads, jingles, media, streaming, entertainment |
| phone | apps, telecom, digital payments, social media, AI |

## File shapes

`days/D.json`
```json
{
  "date": "D",
  "summary": ["line 1", "line 2", "line 3"],
  "marketMood": { "mood": "up | down | flat", "text": "Sensex ... Nifty ... (as of ...)" },
  "featuredLegend": "<new legend id>",
  "featuredWord": "<new word id>",
  "stories": [
    {
      "id": "short-kebab-id",
      "category": "brands",
      "title": "Catchy, clear headline",
      "scene": "launch",
      "labels": ["Brand", "₹1,199"],
      "simple": "2-3 simple sentences.",
      "remember": "Funny memory hook.",
      "why": "Why it matters.",
      "details": ["extra fact", "extra fact"],
      "sources": [{ "name": "afaqs", "url": "https://..." }]
    }
  ],
  "quiz": [
    { "q": "Question?", "options": ["A", "B", "C", "D"], "answer": 1, "explain": "Why B is right." }
  ]
}
```
Write 5 quiz questions, at least 3 about today's stories and 1 about the new legend.

New legend (append to `legends.json`). Use mostly Indian classics and modern legends (Fevicol ads, Paper Boat, Lijjat Papad, Cadbury, Maggi's comeback, Royal Enfield revival, Titan, Tanishq, boAt, Zomato notifications, Dabbawalas, Mysore Sandal Soap, Bisleri, Parle-G, Haldiram's, Asian Paints, Red Bus, Flipkart Big Billion Days...) and sometimes a global one with an India lesson. Use only well-documented facts.
```json
{
  "id": "kebab-id", "name": "Name", "era": "1980s – today", "tagline": "One-line hook.", "added": "D",
  "acts": [
    { "title": "The situation", "scene": "factory", "labels": ["1983"], "text": "..." },
    { "title": "The big idea", "scene": "idea", "labels": ["..."], "text": "..." },
    { "title": "What happened", "scene": "market-up", "labels": ["..."], "text": "..." },
    { "title": "The lesson", "scene": "campaign", "labels": ["..."], "text": "..." }
  ],
  "lesson": "The marketing or business lesson.",
  "steal": "How the student could use this idea herself.",
  "sources": [{ "name": "Wikipedia: ...", "url": "https://..." }]
}
```

New word (append to `words.json`), a business or economy term connected to today's news:
```json
{ "id": "kebab-id", "word": "Term", "scene": "bank", "labels": ["..."], "added": "D",
  "simple": "Plain meaning.", "example": "Funny everyday example.", "whyNow": "Why it's in today's news." }
```
