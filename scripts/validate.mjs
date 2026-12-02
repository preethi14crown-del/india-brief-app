// Checks every content file so a bad daily update can never break the app.
// Run: node scripts/validate.mjs   (also runs automatically before every build)
import { readFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const C = JSON.parse(readFileSync(join(root, 'src/constants.json'), 'utf8'))
const data = (p) => join(root, 'public/data', p)
const errors = []
const fail = (where, msg) => errors.push(`${where}: ${msg}`)
const load = (p) => { try { return JSON.parse(readFileSync(data(p), 'utf8')) } catch (e) { fail(p, 'is not valid JSON (' + e.message + ')'); return null } }
const str = (v) => typeof v === 'string' && v.trim().length > 0
const SCENES = Object.keys(C.scenes), CATS = Object.keys(C.categories)
const isDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d)
const isUrl = (u) => /^https?:\/\//.test(u || '')

function checkSources(where, list, required) {
  if (!Array.isArray(list) || (required && list.length === 0)) return fail(where, 'needs at least one source')
  list.forEach((s, i) => { if (!str(s.name) || !isUrl(s.url)) fail(where, `source ${i + 1} needs a name and an http(s) url`) })
}
function checkLabels(where, labels) {
  if (labels !== undefined && (!Array.isArray(labels) || labels.length > 3 || labels.some((l) => !str(l) || l.length > 26))) fail(where, 'labels must be up to 3 short strings (max 26 chars)')
}

const legends = load('legends.json') || []
const words = load('words.json') || []
const legendIds = new Set(), wordIds = new Set()
legends.forEach((l, i) => {
  const w = `legends.json[${i}] (${l.id})`
  if (!str(l.id) || legendIds.has(l.id)) fail(w, 'id missing or duplicated'); legendIds.add(l.id)
  ;['name', 'era', 'tagline', 'lesson', 'steal'].forEach((k) => { if (!str(l[k])) fail(w, `missing ${k}`) })
  if (!isDate(l.added)) fail(w, 'added must be YYYY-MM-DD')
  if (!Array.isArray(l.acts) || l.acts.length !== 4) fail(w, 'needs exactly 4 acts')
  else l.acts.forEach((a, k) => { if (!str(a.title) || !str(a.text)) fail(w, `act ${k + 1} needs title and text`); if (!SCENES.includes(a.scene)) fail(w, `act ${k + 1} scene "${a.scene}" is not one of: ${SCENES.join(', ')}`); checkLabels(`${w} act ${k + 1}`, a.labels) })
  checkSources(w, l.sources, true)
})
words.forEach((x, i) => {
  const w = `words.json[${i}] (${x.id})`
  if (!str(x.id) || wordIds.has(x.id)) fail(w, 'id missing or duplicated'); wordIds.add(x.id)
  ;['word', 'simple', 'example'].forEach((k) => { if (!str(x[k])) fail(w, `missing ${k}`) })
  if (!SCENES.includes(x.scene)) fail(w, `scene "${x.scene}" is not valid`)
  if (!isDate(x.added)) fail(w, 'added must be YYYY-MM-DD')
  checkLabels(w, x.labels)
})

const index = load('index.json')
if (index) {
  if (!Array.isArray(index.days) || index.days.length === 0) fail('index.json', 'days must be a non-empty list')
  if (!index.days?.includes(index.latest)) fail('index.json', 'latest must be one of days')
  const sorted = [...(index.days || [])].sort().reverse()
  if (JSON.stringify(sorted) !== JSON.stringify(index.days)) fail('index.json', 'days must be sorted newest first')
  for (const d of index.days || []) {
    const p = `days/${d}.json`
    if (!isDate(d)) { fail('index.json', `bad date ${d}`); continue }
    if (!existsSync(data(p))) { fail(p, 'file is missing'); continue }
    const day = load(p); if (!day) continue
    if (day.date !== d) fail(p, 'date inside the file does not match its name')
    if (!Array.isArray(day.summary) || day.summary.length !== 3 || !day.summary.every(str)) fail(p, 'summary must be exactly 3 lines')
    if (day.marketMood && (!str(day.marketMood.text) || !['up', 'down', 'flat'].includes(day.marketMood.mood))) fail(p, 'marketMood needs text and mood up/down/flat')
    if (!legendIds.has(day.featuredLegend)) fail(p, `featuredLegend "${day.featuredLegend}" not found in legends.json`)
    if (!wordIds.has(day.featuredWord)) fail(p, `featuredWord "${day.featuredWord}" not found in words.json`)
    const ids = new Set()
    if (!Array.isArray(day.stories) || day.stories.length < 5) fail(p, 'needs at least 5 stories')
    ;(day.stories || []).forEach((s, i) => {
      const w = `${p} story ${i + 1} (${s.id})`
      if (!str(s.id) || ids.has(s.id)) fail(w, 'id missing or duplicated'); ids.add(s.id)
      if (!CATS.includes(s.category)) fail(w, `category "${s.category}" is not one of: ${CATS.join(', ')}`)
      if (!SCENES.includes(s.scene)) fail(w, `scene "${s.scene}" is not one of: ${SCENES.join(', ')}`)
      ;['title', 'simple', 'remember', 'why'].forEach((k) => { if (!str(s[k])) fail(w, `missing ${k}`) })
      if (s.details !== undefined && (!Array.isArray(s.details) || !s.details.every(str))) fail(w, 'details must be a list of strings')
      checkLabels(w, s.labels)
      checkSources(w, s.sources, true)
    })
    ;(day.quiz || []).forEach((q, i) => {
      const w = `${p} quiz ${i + 1}`
      if (!str(q.q) || !str(q.explain)) fail(w, 'needs q and explain')
      if (!Array.isArray(q.options) || q.options.length < 2 || !q.options.every(str)) fail(w, 'needs 2+ options')
      else if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) fail(w, 'answer must be the index of the right option')
    })
  }
}

if (errors.length) {
  console.error(`\n✗ Content check failed (${errors.length} problem${errors.length > 1 ? 's' : ''}):\n  - ` + errors.join('\n  - ') + '\n')
  process.exit(1)
}
console.log(`✓ Content OK: ${index?.days?.length || 0} day(s), ${legends.length} legends, ${words.length} words`)
