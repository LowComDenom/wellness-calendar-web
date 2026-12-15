import { Outlet, useLocation } from "react-router"

import { TopBar, Footer } from "./Navigation"

const FOOTER_HIDDEN_ROUTES = new Set(["/calendar", "/timeline", "/search"])

/**
 * Shared full-viewport page shell with persistent top navigation, scrollable main content,
 * and a footer hidden on the `/calendar`, `/timeline`, and `/search` routes.
 *
 * @returns {import('react').JSX.Element} Page layout wrapper.
 */
export default function Layout() {
  const { pathname } = useLocation()
  const hideFooter = FOOTER_HIDDEN_ROUTES.has(pathname.replace(/\/+$/, ""))

  return (
    <div className="glass-canvas relative flex h-dvh flex-col overflow-hidden">
      <TopBar />

      <main className="glass-scroll relative z-10 flex-1 min-h-0 overflow-y-auto px-4 py-3 sm:px-6">
        <Outlet />
      </main>

      {!hideFooter && <Footer />}
    </div>
  )
}
