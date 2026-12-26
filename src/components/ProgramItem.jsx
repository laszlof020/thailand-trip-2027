import { PLACES } from '../plannerData.js'

// "nem kell" has no entry, so it gets no label
const STATUS_CLASS = {
  'foglalni kell': 'tag-urgent',
  ajánlott: 'tag-check',
  ellenőrizni: 'tag-check',
  helyszínen: 'tag-neutral',
  'Grab / Bolt app': 'tag-neutral',
}

export function MapLinks({ place }) {
  return (
    <>
      <a
        className="plan-link"
        href={place.google}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${place.name} – Google térkép`}
      >
        📍 Google
      </a>
      <a
        className="plan-link"
        href={place.apple}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${place.name} – Apple térkép`}
      >
        📍 Apple
      </a>
    </>
  )
}

export default function ProgramItem({ item }) {
  const places = (item.places ?? []).map((id) => PLACES[id])
  const statusClass = STATUS_CLASS[item.bookingStatus]

  return (
    <li className={`plan-item${item.optional ? ' plan-optional' : ''}`}>
      <span className="day-time">{item.time}</span>
      <div className="plan-body">
        <div className="plan-main">
          <div className="plan-title">
            <strong>{item.title}</strong>
            {item.optional && <span className="tag tag-neutral">választható</span>}
            {statusClass && <span className={`tag ${statusClass}`}>{item.bookingStatus}</span>}
          </div>
          {item.price && (
            <div className="plan-price">
              {item.price}
              {item.priceEstimated && <span className="plan-estimate">becslés</span>}
            </div>
          )}
          {item.desc && <p className="plan-desc">{item.desc}</p>}
        </div>

        {places.map((place) => (
          <div className="plan-links" key={place.name}>
            {places.length > 1 && <span className="plan-place">{place.name}</span>}
            <MapLinks place={place} />
          </div>
        ))}

        {(item.bookingLinks || item.phone) && (
          <div className="plan-links">
            {item.bookingLinks?.map(({ label, url }) => (
              <a
                className="plan-link plan-book"
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                key={url}
              >
                {label} ↗
              </a>
            ))}
            {item.phone && (
              <a className="plan-link" href={`tel:${item.phone.replaceAll(' ', '')}`}>
                📞 {item.phone}
              </a>
            )}
          </div>
        )}

        {item.note && <p className="plan-note">ℹ️ {item.note}</p>}
      </div>
    </li>
  )
}
