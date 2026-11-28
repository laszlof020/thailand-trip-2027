import { APP_GROUPS } from '../tripData.js'

export default function Apps() {
  return (
    <div className="app-groups">
      {APP_GROUPS.map((group) => (
        <div key={group.title}>
          <h3 className="app-group-title">{group.title}</h3>
          <div className="apps">
            {group.apps.map((app) => (
              <article className="app" key={app.name}>
                <div className="app-head">
                  <img
                    className="app-icon"
                    src={app.icon}
                    alt=""
                    width="56"
                    height="56"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                  <h4>{app.name}</h4>
                </div>
                <p className="app-desc">{app.description}</p>
                {app.note && <p className="app-note">ℹ️ {app.note}</p>}
                <div className="app-links">
                  <a
                    className="store-button"
                    href={`https://apps.apple.com/hu/app/id${app.iosId}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    App Store · iOS
                  </a>
                  {app.android ? (
                    <a
                      className="store-button"
                      href={`https://play.google.com/store/apps/details?id=${app.android}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Google Play · Android
                    </a>
                  ) : (
                    <span className="store-missing">Androidra nem elérhető</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
