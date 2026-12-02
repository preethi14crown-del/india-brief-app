# India Brief

Indian business news, brand legends and business words, explained simply with animated 3D scenes. Built with Vite, React and React Three Fiber, and hosted on Vercel.

- **Today**: about 20 stories a day, each with a 3D scene, a simple explanation, a memory hook and sources.
- **Legends**: a growing library of great brand stories, told in 4 acts.
- **Words**: a growing dictionary of business terms.
- **Quiz**: 5 questions on each day's news.

New content arrives every morning from a Claude cloud agent that follows [AGENT_GUIDE.md](AGENT_GUIDE.md) and pushes to `main`. Vercel then redeploys automatically.

## Run locally
```
npm install
npm run dev
```
`npm run build` checks all content with `scripts/validate.mjs` before building.
