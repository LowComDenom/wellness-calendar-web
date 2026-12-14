import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import useAccount from '../../context/useAccount'
import useUserData from '../../context/useUserData'

import Month from './Month'
import SideBar from '../side-bar/SideBar'

const TODAY_ISO = (() => {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
})()

const VANISH_MARGIN = 10

function getLatestNoteDate(notes) {
  let latest = null
  for (const note of notes ?? []) {
    if (typeof note?.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(note.date)) {
      if (!latest || note.date > latest) latest = note.date
    }
  }
  return latest
}

/**
 * @returns The entire calendar view
 */
export default function Calendar() {
  const { token } = useAccount()
  const { notes, fetchAllNotes, fetchDateNotes, setDateNotes, setNote } = useUserData()

  const currentYear = new Date().getFullYear()

  // controls the selected year
  const [year, setYear] = useState(currentYear)
  // controls note creation
  const [isCreating, setCreating] = useState(false)
  const [noteStatus, setNoteStatus] = useState(false)
  // controls visibility of SideBar
  const [selectedDate, selectDate] = useState(null)
  const [isClosingSidebar, setClosingSidebar] = useState(false)

  const scrollContainerRef = useRef(null)
  const monthSlotRefs = useRef([])
  const yearRef = useRef(year)
  const hasAutoScrolledRef = useRef(false)
  const pendingScrollRef = useRef(null)
  const closeSidebarTimerRef = useRef(null)

  useEffect(() => {
    yearRef.current = year
  }, [year])

  const scrollToMonth = useCallback((monthIndex) => {
    const align = () => {
      const container = scrollContainerRef.current
      const slot = monthSlotRefs.current[monthIndex]
      if (!container || !slot) return

      const containerRect = container.getBoundingClientRect()
      const slotRect = slot.getBoundingClientRect()
      const topOffset = 56
      const visibleCenter =
        containerRect.top + topOffset + (containerRect.height - topOffset) / 2
      const slotCenter = slotRect.top + slotRect.height / 2

      container.scrollTop += slotCenter - visibleCenter
    }

    // First pass jumps to the target month; second pass corrects after content-visibility settles
    window.requestAnimationFrame(() => {
      align()
      window.requestAnimationFrame(align)
    })
  }, [])

  useEffect(() => {
    if (!token) return
    let cancelled = false
    hasAutoScrolledRef.current = false

    fetchAllNotes(token).then((fetchedNotes) => {
      if (cancelled || hasAutoScrolledRef.current) return
      hasAutoScrolledRef.current = true

      const latestDate = getLatestNoteDate(fetchedNotes)
      if (!latestDate) return

      const targetYear = Number(latestDate.slice(0, 4))
      const targetMonthIndex = Number(latestDate.slice(5, 7)) - 1
      if (targetMonthIndex < 0 || targetMonthIndex > 11) return

      if (targetYear !== yearRef.current) {
        pendingScrollRef.current = { year: targetYear, monthIndex: targetMonthIndex }
        setYear(targetYear)
      } else {
        scrollToMonth(targetMonthIndex)
      }
    })

    return () => {
      cancelled = true
    }
  }, [token, fetchAllNotes, scrollToMonth])

  useEffect(() => {
    const pending = pendingScrollRef.current
    if (!pending || pending.year !== year) return

    pendingScrollRef.current = null
    scrollToMonth(pending.monthIndex)
  }, [year, scrollToMonth])

  // gets the amount of notes on each date
  const noteCounts = useMemo(
    () =>
      notes.reduce((counts, note) => {
        counts[note.date] = (counts[note.date] ?? 0) + 1
        return counts
      }, {}),
    [notes]
  )

  // Generated date information for each month in the selected year
  const months = useMemo(() => {
    return Array.from({ length: 12 }, (_, monthIndex) => {
      const firstDay = new Date(year, monthIndex, 1)

      return {
        year,
        monthIndex,
        name: new Intl.DateTimeFormat(undefined, {
          month: 'long',
          year: 'numeric',
        }).format(firstDay),
        dayCount: new Date(year, monthIndex + 1, 0).getDate(),
        startWeekday: firstDay.getDay(),
      }
    })
  }, [year])

  // Vanishing-point perspective animation at top/bottom viewport edges; centered month stays flat
  useEffect(() => {
    const container = scrollContainerRef.current
    if (!container) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frameId = null

    const applyTransforms = () => {
      frameId = null

      if (reducedMotion.matches) {
        for (const slot of monthSlotRefs.current) {
          const card = slot?.firstElementChild
          if (!card) continue
          card.style.transform = ''
          card.style.opacity = ''
          card.style.willChange = ''
          card.style.pointerEvents = ''
        }
        return
      }

      // Batch DOM reads first to avoid forced reflows
      const containerRect = container.getBoundingClientRect()
      const topEdge = containerRect.top + 56 + VANISH_MARGIN
      const bottomEdge = containerRect.bottom - VANISH_MARGIN

      const measurements = monthSlotRefs.current.map((slot) => {
        if (!slot || !slot.firstElementChild) return null
        const rect = slot.getBoundingClientRect()
        const overTop = Math.max(0, topEdge - rect.top)
        const overBottom = Math.max(0, rect.bottom - bottomEdge)
        return {
          card: slot.firstElementChild,
          netOver: overTop - overBottom,
          height: Math.max(1, rect.height),
        }
      })

      // Batch GPU-only style writes
      for (const item of measurements) {
        if (!item) continue
        const { card, netOver, height } = item

        if (Math.abs(netOver) < 0.5) {
          card.style.transform = ''
          card.style.opacity = ''
          card.style.willChange = ''
          card.style.pointerEvents = ''
          continue
        }

        const dir = netOver > 0 ? 1 : -1
        const t = Math.min(1, Math.abs(netOver) / height)
        const eased = Math.pow(t, 1.55)

        const rotateX = dir * eased * 44
        const scale = 1 - eased * 0.58
        const translateZ = -eased * 160
        const translateY = -dir * eased * 28
        const opacity = Math.max(0, 1 - Math.pow(t, 1.35))

        card.style.willChange = 'transform, opacity'
        card.style.transform =
          `perspective(900px) translate3d(0, ${translateY.toFixed(2)}px, ${translateZ.toFixed(2)}px) rotateX(${rotateX.toFixed(2)}deg) scale(${scale.toFixed(4)})`
        card.style.opacity = opacity.toFixed(3)
        card.style.pointerEvents = opacity < 0.08 ? 'none' : ''
      }
    }

    const scheduleUpdate = () => {
      if (frameId === null) {
        frameId = window.requestAnimationFrame(applyTransforms)
      }
    }

    applyTransforms()
    container.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate, { passive: true })
    reducedMotion.addEventListener('change', scheduleUpdate)

    return () => {
      if (frameId !== null) window.cancelAnimationFrame(frameId)
      container.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      reducedMotion.removeEventListener('change', scheduleUpdate)
    }
  }, [year, token, selectedDate])

  useEffect(() => {
    return () => {
      if (closeSidebarTimerRef.current !== null) {
        window.clearTimeout(closeSidebarTimerRef.current)
      }
    }
  }, [])

  const finishCloseSidebar = useCallback(() => {
    if (closeSidebarTimerRef.current !== null) {
      window.clearTimeout(closeSidebarTimerRef.current)
      closeSidebarTimerRef.current = null
    }
    setClosingSidebar(false)
    selectDate(null)
    setNote(null)
    setDateNotes(null)
    setNoteStatus(false)
    setCreating(false)
  }, [setDateNotes, setNote])

  const handleCloseSidebar = useCallback(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishCloseSidebar()
      return
    }
    setClosingSidebar(true)
    if (closeSidebarTimerRef.current !== null) {
      window.clearTimeout(closeSidebarTimerRef.current)
    }
    closeSidebarTimerRef.current = window.setTimeout(finishCloseSidebar, 180)
  }, [finishCloseSidebar])

  const handleOpenDay = useCallback(
    (date) => {
      if (closeSidebarTimerRef.current !== null) {
        window.clearTimeout(closeSidebarTimerRef.current)
        closeSidebarTimerRef.current = null
      }
      setClosingSidebar(false)
      selectDate(date)
      fetchDateNotes(token, date)
      setCreating(false)
      setNoteStatus(false)
      setNote(null)
    },
    [token, fetchDateNotes, setNote]
  )

  const handleAddNote = useCallback(
    (date, hasNotes) => {
      if (closeSidebarTimerRef.current !== null) {
        window.clearTimeout(closeSidebarTimerRef.current)
        closeSidebarTimerRef.current = null
      }
      setClosingSidebar(false)
      selectDate(date)
      setNote(null)
      setCreating(true)
      setNoteStatus(true)
      if (!hasNotes) setDateNotes([])
      if (hasNotes) fetchDateNotes(token, date)
    },
    [token, fetchDateNotes, setDateNotes, setNote]
  )

  if (!token) return null

  return (
    <div className="relative mx-auto flex h-full w-full max-w-[74rem] items-start justify-center">
      <div
        ref={scrollContainerRef}
        className="glass-scroll flex h-full min-h-0 w-full max-w-3xl flex-1 flex-col items-center gap-5 overflow-y-auto px-2 pb-28 pt-1"
      >
        <div className="glass-elevated sticky top-0 z-20 flex shrink-0 items-center gap-5 rounded-full px-3 py-2">
          <button
            type="button"
            onClick={() => setYear((y) => y - 1)}
            className="glass-btn rounded-full px-4 py-1.5 text-sm font-medium"
          >
            ← Prev
          </button>

          <span className="min-w-[5rem] text-center text-xl font-semibold tracking-tight text-slate-900">
            {year}
          </span>

          <button
            type="button"
            onClick={() => setYear((y) => y + 1)}
            className="glass-btn rounded-full px-4 py-1.5 text-sm font-medium"
          >
            Next →
          </button>

          {year !== currentYear && (
            <button
              type="button"
              onClick={() => setYear(currentYear)}
              className="glass-btn rounded-full px-3 py-1.5 text-xs font-semibold text-indigo-700"
            >
              Today
            </button>
          )}
        </div>

        <div className="flex w-full flex-col gap-5">
          {months.map((month, index) => (
            <div
              key={`${month.year}-${month.monthIndex}`}
              ref={(el) => {
                monthSlotRefs.current[index] = el
              }}
              className="calendar-month-slot w-full"
            >
              <Month
                {...month}
                todayIso={TODAY_ISO}
                noteCounts={noteCounts}
                selectedDate={selectedDate}
                onOpenDay={handleOpenDay}
                onAddNote={handleAddNote}
              />
            </div>
          ))}
        </div>
      </div>

      <div className={`sidebar-slot ${selectedDate && !isClosingSidebar ? 'sidebar-slot-open' : ''}`}>
        {selectedDate && (
          <SideBar
            date={selectedDate}
            isClosing={isClosingSidebar}
            onClose={handleCloseSidebar}
            onCloseComplete={finishCloseSidebar}
            isCreating={isCreating}
            setCreating={setCreating}
            setNoteStatus={setNoteStatus}
            noteStatus={noteStatus}
          />
        )}
      </div>
    </div>
  )
}
