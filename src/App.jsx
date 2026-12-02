import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import C from './constants.json'

const Scene3D = lazy(() => import('./Scene3D.jsx'))

const get = (url) => fetch(url, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(url); return r.json() })
const fmtDate = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const catOf = (c) => C.categories[c] || C.categories.economy
const iconOf = (s) => (C.scenes[s] || C.scenes.idea).icon

function SceneBox({ scene, labels, category, island, sky }) {
  return (
    <div className="scene">
      <Suspense fallback={<div className="scene-loading">Building the 3D scene…</div>}>
        <Scene3D scene={scene} category={category} island={island} sky={sky} />
      </Suspense>
      {labels?.length > 0 && <div className="tags">{labels.slice(0, 3).map((t, i) => <span key={i} className={'tag3d t' + i}>{t}</span>)}</div>}
      <div className="scene-hint">Drag to turn the scene</div>
    </div>
  )
}

/* ---------------- full-screen readers ---------------- */
function Sources({ list }) {
  if (!list?.length) return null
  return <p className="sources">Sources: {list.map((s, i) => <span key={i}>{i > 0 && ', '}<a href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a></span>)}</p>
}

function Reader({ title, counter, onClose, onPrev, onNext, scrollKey, children }) {
  const body = useRef(null)
  useEffect(() => { body.current?.scrollTo({ top: 0, behavior: 'smooth' }) }, [counter, scrollKey])
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); if (e.key === 'ArrowRight' && onNext) onNext(); if (e.key === 'ArrowLeft' && onPrev) onPrev() }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [onClose, onNext, onPrev])
  return (
    <div className="reader" role="dialog" aria-label={title}>
      <header className="reader-top">
        <button className="ghost" onClick={onClose}>‹ Back</button>
        <span>{counter}</span>
      </header>
      <div className="reader-body" ref={body}>{children}</div>
      {(onPrev || onNext) && (
        <footer className="reader-nav">
          <button onClick={onPrev} disabled={!onPrev}>‹ Previous</button>
          <button className="primary" onClick={onNext} disabled={!onNext}>Next ›</button>
        </footer>
      )}
    </div>
  )
}

function StoryReader({ stories, index, setIndex, onClose }) {
  const s = stories[index]
  const cat = catOf(s.category)
  return (
    <Reader title={s.title} counter={`Story ${index + 1} of ${stories.length}`} onClose={onClose}
      onPrev={index > 0 ? () => setIndex(index - 1) : null} onNext={index < stories.length - 1 ? () => setIndex(index + 1) : null}>
      <SceneBox key={s.id} scene={s.scene} labels={s.labels} category={s.category} />
      <article className="content">
        <span className="chip" style={{ background: cat.chip }}>{cat.label}</span>
        <h2>{s.title}</h2>
        <section><h3>In simple words</h3><p className="big">{s.simple}</p></section>
        {s.remember && <div className="remember"><b>Remember it like this</b><p>{s.remember}</p></div>}
        {s.why && <section><h3>Why it matters</h3><p>{s.why}</p></section>}
        {s.details?.length > 0 && <section><h3>More to know</h3><ul>{s.details.map((d, i) => <li key={i}>{d}</li>)}</ul></section>}
        <Sources list={s.sources} />
      </article>
    </Reader>
  )
}

function LegendReader({ legends, index, setIndex, onClose }) {
  const l = legends[index]
  const [act, setAct] = useState(0)
  useEffect(() => setAct(0), [index])
  const a = l.acts[act]
  return (
    <Reader title={l.name} counter={`Legend ${index + 1} of ${legends.length}`} onClose={onClose} scrollKey={act}
      onPrev={index > 0 ? () => setIndex(index - 1) : null} onNext={index < legends.length - 1 ? () => setIndex(index + 1) : null}>
      <SceneBox key={l.id + act} scene={a.scene} labels={a.labels} category="founders" island="#f2b705" sky="#fff6d1" />
      <article className="content">
        <span className="chip" style={{ background: '#8a6a00' }}>Brand legend · {l.era}</span>
        <h2>{l.name}</h2>
        <p className="tagline">{l.tagline}</p>
        <div className="acts" role="tablist">
          {l.acts.map((x, i) => <button key={i} role="tab" aria-selected={i === act} className={i === act ? 'on' : ''} onClick={() => setAct(i)}>{i + 1}. {x.title}</button>)}
        </div>
        <p className="big">{a.text}</p>
        <div className="act-nav">
          <button onClick={() => setAct(act - 1)} disabled={act === 0}>‹ Before</button>
          <button className="primary" onClick={() => setAct(act + 1)} disabled={act === l.acts.length - 1}>What happened next ›</button>
        </div>
        {act === l.acts.length - 1 && <>
          <div className="remember"><b>The lesson</b><p>{l.lesson}</p></div>
          <section><h3>Steal this idea</h3><p>{l.steal}</p></section>
        </>}
        <Sources list={l.sources} />
      </article>
    </Reader>
  )
}

function WordReader({ words, index, setIndex, onClose }) {
  const w = words[index]
  return (
    <Reader title={w.word} counter={`Word ${index + 1} of ${words.length}`} onClose={onClose}
      onPrev={index > 0 ? () => setIndex(index - 1) : null} onNext={index < words.length - 1 ? () => setIndex(index + 1) : null}>
      <SceneBox key={w.id} scene={w.scene} labels={w.labels} category="founders" />
      <article className="content">
        <span className="chip" style={{ background: '#5a3fc0' }}>Business word</span>
        <h2>{w.word}</h2>
        <p className="big">{w.simple}</p>
        <div className="remember"><b>Everyday example</b><p>{w.example}</p></div>
        {w.whyNow && <section><h3>Why it's in the news</h3><p>{w.whyNow}</p></section>}
      </article>
    </Reader>
  )
}

/* ---------------- tabs ---------------- */
function Today({ day, days, setDate, legends, words, openStory, openLegend, openWord }) {
  const [filter, setFilter] = useState('all')
  const cats = useMemo(() => [...new Set(day.stories.map((s) => s.category))], [day])
  const shown = day.stories.map((s, i) => ({ s, i })).filter(({ s }) => filter === 'all' || s.category === filter)
  const legend = legends.find((l) => l.id === day.featuredLegend)
  const word = words.find((w) => w.id === day.featuredWord)
  return (
    <div className="tab">
      <div className="day-row">
        <h1>{fmtDate(day.date)}</h1>
        {days.length > 1 && (
          <select aria-label="Choose a day" value={day.date} onChange={(e) => setDate(e.target.value)}>
            {days.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        )}
      </div>
      <div className="hero">
        <p className="eyebrow">Today in 3 lines</p>
        <ol>{day.summary.map((l, i) => <li key={i}>{l}</li>)}</ol>
        {day.marketMood && <p className={'mood ' + day.marketMood.mood}>{day.marketMood.mood === 'up' ? '▲' : day.marketMood.mood === 'down' ? '▼' : '•'} {day.marketMood.text}</p>}
      </div>
      <div className="featured">
        {legend && <button className="feat legend" onClick={() => openLegend(legend.id)}><span>Brand legend of the day</span><b>{legend.name}</b><small>{legend.tagline}</small></button>}
        {word && <button className="feat word" onClick={() => openWord(word.id)}><span>Word of the day</span><b>{word.word}</b><small>{word.simple.slice(0, 80)}…</small></button>}
      </div>
      <div className="filters" role="toolbar" aria-label="Filter stories">
        <button className={filter === 'all' ? 'on' : ''} onClick={() => setFilter('all')}>All {day.stories.length}</button>
        {cats.map((c) => <button key={c} className={filter === c ? 'on' : ''} onClick={() => setFilter(c)}>{catOf(c).label}</button>)}
      </div>
      <ul className="cards">
        {shown.map(({ s, i }) => (
          <li key={s.id}>
            <button className="card" onClick={() => openStory(i)}>
              <span className="thumb" style={{ background: catOf(s.category).island }}>{iconOf(s.scene)}</span>
              <span className="card-text">
                <small style={{ color: catOf(s.category).chip }}>{catOf(s.category).label}</small>
                <b>{s.title}</b>
                <span>{s.simple.length > 110 ? s.simple.slice(0, 110) + '…' : s.simple}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Library({ title, intro, items, render, onOpen }) {
  const [q, setQ] = useState('')
  const list = items.map((x, i) => ({ x, i })).filter(({ x }) => JSON.stringify(x).toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="tab">
      <h1>{title}</h1>
      <p className="intro">{intro}</p>
      <input className="search" type="search" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} aria-label={'Search ' + title} />
      <ul className="cards">{list.map(({ x, i }) => <li key={x.id}><button className="card" onClick={() => onOpen(i)}>{render(x)}</button></li>)}</ul>
      {list.length === 0 && <p className="intro">Nothing matches “{q}”.</p>}
    </div>
  )
}

function Quiz({ day }) {
  const [picked, setPicked] = useState({})
  useEffect(() => setPicked({}), [day.date])
  const qs = day.quiz || []
  const score = qs.filter((q, i) => picked[i] === q.answer).length
  const done = Object.keys(picked).length === qs.length && qs.length > 0
  return (
    <div className="tab">
      <h1>Today's quiz</h1>
      <p className="intro">{qs.length} quick questions on {fmtDate(day.date)}'s news. Tap an answer to see if you're right.</p>
      {qs.map((q, i) => (
        <div className="quiz" key={i}>
          <p className="q">{i + 1}. {q.q}</p>
          <div className="opts">
            {q.options.map((o, k) => {
              const state = picked[i] === undefined ? '' : k === q.answer ? 'right' : picked[i] === k ? 'wrong' : 'dim'
              return <button key={k} className={state} disabled={picked[i] !== undefined} onClick={() => setPicked({ ...picked, [i]: k })}>{o}</button>
            })}
          </div>
          {picked[i] !== undefined && <p className="explain">{picked[i] === q.answer ? 'Correct! ' : 'Not quite. '}{q.explain}</p>}
        </div>
      ))}
      {done && <div className="score">You got {score} out of {qs.length}! {score === qs.length ? 'Perfect score!' : 'Come back tomorrow for more.'}</div>}
    </div>
  )
}

/* ---------------- app shell ---------------- */
export default function App() {
  const [index, setIndexData] = useState(null)
  const [date, setDate] = useState(null)
  const [day, setDay] = useState(null)
  const [legends, setLegends] = useState([])
  const [words, setWords] = useState([])
  const [tab, setTab] = useState('today')
  const [open, setOpen] = useState(null) // {kind, i}
  const [error, setError] = useState(null)

  useEffect(() => {
    Promise.all([get('/data/index.json'), get('/data/legends.json'), get('/data/words.json')])
      .then(([idx, l, w]) => { setIndexData(idx); setDate(idx.latest); setLegends(l); setWords(w) })
      .catch(() => setError('Could not load the news. Check your internet and refresh.'))
  }, [])
  useEffect(() => {
    if (!date) return
    setDay(null)
    get(`/data/days/${date}.json`).then(setDay).catch(() => setError('Could not load this day.'))
  }, [date])

  // phone back button closes an open story
  useEffect(() => {
    const pop = () => setOpen(null)
    window.addEventListener('popstate', pop); return () => window.removeEventListener('popstate', pop)
  }, [])
  const show = (kind, i) => { if (!open) history.pushState({ reader: true }, ''); setOpen({ kind, i }) }
  const close = () => { if (history.state?.reader) history.back(); else setOpen(null) }

  const sortedLegends = useMemo(() => [...legends].sort((a, b) => (b.added || '').localeCompare(a.added || '')), [legends])
  const sortedWords = useMemo(() => [...words].sort((a, b) => a.word.localeCompare(b.word)), [words])

  if (error) return <div className="splash"><p>{error}</p></div>
  if (!day) return <div className="splash"><div className="logo">India Brief</div><p>Loading today's stories…</p></div>

  return (
    <div className="app">
      <header className="top"><span className="logo">India Brief</span><span className="sub">Business news, told as stories</span></header>
      <main>
        {tab === 'today' && <Today day={day} days={index.days} setDate={setDate} legends={legends} words={words}
          openStory={(i) => show('story', i)}
          openLegend={(id) => { setTab('legends'); show('legend', sortedLegends.findIndex((l) => l.id === id)) }}
          openWord={(id) => { setTab('words'); show('word', sortedWords.findIndex((w) => w.id === id)) }} />}
        {tab === 'legends' && <Library title="Brand legends" intro={`${legends.length} great brand stories. A new one is added every day.`} items={sortedLegends} onOpen={(i) => show('legend', i)}
          render={(l) => <><span className="thumb" style={{ background: '#f2b705' }}>{iconOf(l.acts[0].scene)}</span><span className="card-text"><small style={{ color: '#8a6a00' }}>{l.era}</small><b>{l.name}</b><span>{l.tagline}</span></span></>} />}
        {tab === 'words' && <Library title="Business words" intro={`${words.length} business words explained simply. A new one is added every day.`} items={sortedWords} onOpen={(i) => show('word', i)}
          render={(w) => <><span className="thumb" style={{ background: '#b49cff' }}>{iconOf(w.scene)}</span><span className="card-text"><b>{w.word}</b><span>{w.simple.length > 100 ? w.simple.slice(0, 100) + '…' : w.simple}</span></span></>} />}
        {tab === 'quiz' && <Quiz day={day} />}
      </main>
      <nav className="tabs" aria-label="Sections">
        {[['today', 'Today', '📰'], ['legends', 'Legends', '⭐'], ['words', 'Words', '📖'], ['quiz', 'Quiz', '🎯']].map(([k, label, ic]) => (
          <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)} aria-current={tab === k ? 'page' : undefined}><span>{ic}</span>{label}</button>
        ))}
      </nav>
      {open?.kind === 'story' && <StoryReader stories={day.stories} index={open.i} setIndex={(i) => setOpen({ kind: 'story', i })} onClose={close} />}
      {open?.kind === 'legend' && open.i >= 0 && <LegendReader legends={sortedLegends} index={open.i} setIndex={(i) => setOpen({ kind: 'legend', i })} onClose={close} />}
      {open?.kind === 'word' && open.i >= 0 && <WordReader words={sortedWords} index={open.i} setIndex={(i) => setOpen({ kind: 'word', i })} onClose={close} />}
    </div>
  )
}
