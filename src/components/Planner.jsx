import { useEffect, useState } from 'react'
import { BOOKING_TODOS, PLACES, PROGRAM_DAYS } from '../plannerData.js'
import { TRIP_DAYS } from '../tripData.js'
import ProgramItem, { MapLinks } from './ProgramItem.jsx'

const CITIES = {
  travel: { icon: '✈️', label: 'Utazás' },
  phuket: { icon: '🏝️', label: 'Phuket' },
  bangkok: { icon: '🏙️', label: 'Bangkok' },
}

const dayFormatter = new Intl.DateTimeFormat('hu-HU', {
  month: 'short',
  day: 'numeric',
  weekday: 'long',
  timeZone: 'UTC',
})

// Today's date in Thailand, to highlight the current day during the trip
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok' }).format(new Date())

// "09:15" → 555; words like "Délelőtt" go before every timed entry
function minutes(time) {
  const match = time.match(/^(\d{2}):(\d{2})$/)
  return match ? Number(match[1]) * 60 + Number(match[2]) : -1
}

// Bookings come first in the array, so the stable sort keeps them ahead on equal times
const DAYS = TRIP_DAYS.map((day) => {
  const plan = PROGRAM_DAYS.find((p) => p.date === day.date)
  const entries = [
    ...day.events.map((event) => ({ time: event.time, event })),
    ...(plan?.items ?? []).map((item) => ({ time: item.time, item })),
  ].sort((a, b) => minutes(a.time) - minutes(b.time))
  return { ...day, plan, entries }
})

const PLANNED_DATES = PROGRAM_DAYS.map((day) => day.date)

// First day of each city, in trip order
const JUMPS = [...new Set(PROGRAM_DAYS.map((day) => day.city))].map((city) => ({
  city,
  date: PROGRAM_DAYS.find((day) => day.city === city).date,
}))

const TODO_GROUPS = [...new Set(BOOKING_TODOS.map((todo) => todo.when))].map((when) => ({
  when,
  todos: BOOKING_TODOS.filter((todo) => todo.when === when),
}))

function Entries({ entries }) {
  return (
    <ul className="plan-list">
      {entries.map(({ event, item }) =>
        event ? (
          <li className="plan-item plan-event" key={event.time + event.text}>
            <span className="day-time">{event.time}</span>
            <span>{event.text}</span>
          </li>
        ) : (
          <ProgramItem item={item} key={item.time + item.title} />
        ),
      )}
    </ul>
  )
}

function DayHead({ day, index }) {
  const city = CITIES[day.place]
  return (
    <span className="day-head">
      <span className="day-number">{index + 1}. nap</span>
      <span className="day-date">{dayFormatter.format(new Date(`${day.date}T00:00:00Z`))}</span>
      {day.date === today && <span className="day-badge">Ma</span>}
      <span className="day-place">
        {city.icon} {day.route ?? city.label}
      </span>
    </span>
  )
}

function DayCard({ day, index, open, onToggle }) {
  const { plan } = day
  const className = `day day-${day.place}${day.date === today ? ' day-today' : ''}`

  if (!plan) {
    return (
      <li className={className}>
        <h3>
          <DayHead day={day} index={index} />
        </h3>
        {day.entries.length > 0 ? (
          <Entries entries={day.entries} />
        ) : (
          <p className="day-empty">Szabad nap, még nincs program.</p>
        )}
      </li>
    )
  }

  return (
    <li className={className} id={`day-${day.date}`}>
      <h3>
        <button
          type="button"
          className="day-toggle"
          aria-expanded={open}
          aria-controls={`panel-${day.date}`}
          onClick={onToggle}
        >
          <DayHead day={day} index={index} />
          <span className="day-summary">
            <span className="day-title">{plan.title}</span>
            <span className="chevron" aria-hidden="true" />
          </span>
          <span className="day-cost">{plan.dayCost}</span>
        </button>
      </h3>

      <div id={`panel-${day.date}`} hidden={!open}>
        {plan.important && <p className="plan-important">⚠️ {plan.important}</p>}
        <Entries entries={day.entries} />
        {plan.tips && (
          <div className="plan-extra">
            <h4>Tippek</h4>
            <ul>
              {plan.tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>
        )}
        {plan.alternatives && (
          <div className="plan-extra">
            <h4>{plan.alternatives.title}</h4>
            <ul>
              {plan.alternatives.items.map(({ place, text }) => (
                <li key={place}>
                  <strong>{PLACES[place].name}:</strong> {text}
                  <div className="plan-links">
                    <MapLinks place={PLACES[place]} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </li>
  )
}

function BookingTodos({ onSelect }) {
  const [open, setOpen] = useState(false)
  return (
    <section className="todos">
      <h2>
        <button
          type="button"
          className="todos-toggle"
          aria-expanded={open}
          aria-controls="booking-todos"
          onClick={() => setOpen(!open)}
        >
          Foglalási teendők
          <span className="todos-count">{BOOKING_TODOS.length}</span>
          <span className="chevron" aria-hidden="true" />
        </button>
      </h2>
      <div id="booking-todos" hidden={!open}>
        {TODO_GROUPS.map(({ when, todos }) => (
          <div key={when}>
            <h3>{when}</h3>
            <ul>
              {todos.map((todo) => (
                <li key={todo.text}>
                  <button type="button" className="todo" onClick={() => onSelect(todo.date)}>
                    {todo.text}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

export default function Planner() {
  const [openDates, setOpenDates] = useState(() => new Set([today]))
  // A new object on every jump, so jumping to the same day twice scrolls again
  const [target, setTarget] = useState(null)
  const allOpen = PLANNED_DATES.every((date) => openDates.has(date))

  // Runs after the card has opened, so the scroll position is final
  useEffect(() => {
    if (!target) return
    const card = document.getElementById(`day-${target.date}`)
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    card.querySelector('.day-toggle').focus({ preventScroll: true })
    card.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
  }, [target])

  const jumpTo = (date) => {
    setOpenDates((dates) => new Set(dates).add(date))
    setTarget({ date })
  }

  const toggle = (date) =>
    setOpenDates((dates) => {
      const next = new Set(dates)
      if (!next.delete(date)) next.add(date)
      return next
    })

  return (
    <>
      <div className="planner-bar">
        {JUMPS.map(({ city, date }) => (
          <button type="button" className="planner-button" key={city} onClick={() => jumpTo(date)}>
            {city}
          </button>
        ))}
        <button
          type="button"
          className="planner-button planner-all"
          onClick={() => setOpenDates(new Set(allOpen ? [] : PLANNED_DATES))}
        >
          {allOpen ? 'Összes becsukása' : 'Összes kinyitása'}
        </button>
      </div>

      <BookingTodos onSelect={jumpTo} />

      <p className="planner-note">
        Árak fejenként, 2026. december 26-i adatok. 1 THB ≈ 10 Ft, 1 CNY ≈ 51 Ft. Foglalás előtt
        ellenőrizd az aktuális árat.
      </p>

      <ol className="days">
        {DAYS.map((day, i) => (
          <DayCard
            day={day}
            index={i}
            key={day.date}
            open={openDates.has(day.date)}
            onToggle={() => toggle(day.date)}
          />
        ))}
      </ol>
    </>
  )
}
