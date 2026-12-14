import { Link } from 'react-router'

import useAccount from '../context/useAccount'

const HIGHLIGHTS = [
  {
    title: 'Nutrition',
    tag: 'glass-tag-nutrition',
    description: 'Log meal timing, ingredients, and post-meal reflections with structured prompts.',
  },
  {
    title: 'Fitness',
    tag: 'glass-tag-fitness',
    description: 'Track movement duration, sessions, and how your body felt afterward.',
  },
  {
    title: 'Hydration',
    tag: 'glass-tag-hydration',
    description: 'Record daily fluid intake and keep simple, repeatable wellness habits in view.',
  },
]

export default function Landing() {
  const { token } = useAccount()

  return (
    <div className="mx-auto flex min-h-full max-w-5xl flex-col items-center justify-center gap-6 py-6 sm:py-10">
      <section className="glass-elevated w-full rounded-[2rem] p-8 text-center sm:p-12">
        <span className="glass-subtle inline-flex items-center rounded-full px-4 py-1 text-xs font-semibold uppercase tracking-widest text-indigo-700">
          Interactive Lifestyle Notebook
        </span>

        <h1 className="mt-5 bg-gradient-to-r from-slate-900 via-indigo-900 to-teal-800 bg-clip-text text-4xl font-semibold tracking-tight text-transparent sm:text-6xl">
          Wellness Calendar
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-700 sm:text-lg">
          A cross-platform (status pending), interactive lifestyle notebook to help you stay accountable.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {token ? (
            <Link to="/calendar" className="glass-btn-primary rounded-full px-7 py-3 text-sm sm:text-base">
              Open Calendar
            </Link>
          ) : (
            <>
              <Link to="/register" className="glass-btn-primary rounded-full px-7 py-3 text-sm sm:text-base">
                Get Started
              </Link>
              <Link to="/login" className="glass-btn rounded-full px-7 py-3 text-sm font-medium sm:text-base">
                Sign In
              </Link>
            </>
          )}
        </div>
      </section>

      <section className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
        {HIGHLIGHTS.map((item) => (
          <div key={item.title} className="glass-surface rounded-3xl p-6">
            <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${item.tag}`}>
              {item.title}
            </span>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">{item.description}</p>
          </div>
        ))}
      </section>
    </div>
  )
}
