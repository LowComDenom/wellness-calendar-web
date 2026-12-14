import { Outlet } from "react-router"

import { TopBar, Footer } from "./Navigation"

export default function Layout() {
  return (
    <div className="glass-canvas relative flex h-dvh flex-col overflow-hidden">
      <TopBar />

      <main className="glass-scroll relative z-10 flex-1 min-h-0 overflow-y-auto px-4 py-3 sm:px-6">
        <Outlet />
      </main>

      <Footer />
    </div>
  )
}
