import { Link } from "react-router"

/**
 * Fallback 404 screen rendered for unmatched client-side routes.
 *
 * @returns {import('react').JSX.Element} Not-found card with a link back to Home.
 */
export default function Err404() {
  return (
    <div className="mx-auto flex min-h-full max-w-lg items-center justify-center py-12">
      <div className="glass-elevated w-full rounded-3xl p-8 text-center sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">404</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-900">Page not found</h1>
        <p className="mt-3 text-sm text-slate-600">
          The page you&apos;re looking for doesn&apos;t exist or was moved.
        </p>
        <Link to="/" className="glass-btn-primary mt-6 rounded-full px-6 py-2.5 text-sm">
          Back to Home
        </Link>
      </div>
    </div>
  )
}
