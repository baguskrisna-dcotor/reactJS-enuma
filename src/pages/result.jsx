import { useEffect, useMemo, useState } from 'react'
import siteContent from '../data/site-content.json'
import { assetUrl } from '../utils/imageAsset'
import '../style/content-pages.css'


function SmartImage({ src, alt, className, fallback }) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return fallback
  }

  return (
    <img
      className={className}
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  )
}

function formatLabel(key) {
  return key.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())
}

function isPlainObject(value) {
  return Object.prototype.toString.call(value) === '[object Object]'
}

function isUrlLike(value) {
  return typeof value === 'string' && /^(https?:\/\/|mailto:|tel:)/i.test(value)
}

function isImageKey(key) {
  return /(image|thumbnail|cover|photo|banner|poster|attachment)/i.test(key)
}

function isCodeKey(key) {
  return /(source_code|code|snippet|script)/i.test(key)
}

function isCompactList(items) {
  return items.every(
    (item) => typeof item === 'string' && item.length <= 28 && !/[.,:;(){}[\]/\\]/.test(item),
  )
}

const codeKeywords = new Set([
  'const',
  'void',
  'if',
  'else',
  'for',
  'while',
  'return',
  'int',
  'float',
  'double',
  'String',
  'bool',
  'char',
  'auto',
  'true',
  'false',
  'include',
  'setup',
  'loop',
  'Serial',
  'WiFi',
  'HTTPClient',
  'LiquidCrystal_I2C',
  'DHTesp',
  'TempAndHumidity',
  'delay',
  'begin',
  'print',
  'println',
  'beginHeader',
  'init',
  'backlight',
  'clear',
  'setCursor',
  'getStatus',
  'getTempAndHumidity',
  'kirimKeFirebase',
])

function highlightLine(line) {
  const trimmed = line.trimStart()

  if (trimmed.startsWith('#')) {
    return [<span className="code-preprocessor">{line}</span>]
  }

  const tokenRegex =
    /\/\/.*$|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b[A-Za-z_][A-Za-z0-9_]*\b|\b\d+(?:\.\d+)?\b/g
  const parts = []
  let lastIndex = 0
  let match

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index))
    }

    const token = match[0]
    let className = null

    if (token.startsWith('//')) {
      className = 'code-comment'
    } else if (token.startsWith('"') || token.startsWith("'")) {
      className = 'code-string'
    } else if (/^\d/.test(token)) {
      className = 'code-number'
    } else if (codeKeywords.has(token)) {
      className = 'code-keyword'
    }

    if (className) {
      parts.push(
        <span key={`${match.index}-${token}`} className={className}>
          {token}
        </span>,
      )
    } else {
      parts.push(token)
    }

    lastIndex = match.index + token.length
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex))
  }

  return parts
}

function CodeBlock({ code, title }) {
  const lines = code.split('\n')
  const language = /\b(setup|loop|Serial|include)\b/.test(code) ? 'C++ / Arduino' : 'Code'
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(code)
      } else {
        const ta = document.createElement('textarea')
        ta.value = code
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        document.body.removeChild(ta)
      }
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      /* no-op */
    }
  }

  return (
    <section className="result-code-shell">
      <div className="result-code-header">
        <div className="result-code-header__left">
          <span className="result-code-dots" aria-hidden="true">
            <span /><span /><span />
          </span>
          <span className="result-code-title">{title}</span>
          <span className="result-code-lang">{language}</span>
        </div>
        <button
          type="button"
          className={`result-code-copy${copied ? ' is-copied' : ''}`}
          onClick={handleCopy}
          aria-label="Copy source code"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="result-code-block">
        {lines.map((line, index) => (
          <div className="code-line" key={`${index}-${line.length}`}>
            <span className="code-gutter">{index + 1}</span>
            <span className="code-content">{highlightLine(line)}</span>
          </div>
        ))}
      </pre>
    </section>
  )
}


function renderScalarField(key, value, path) {
  if (value == null || value === '') return null

  if (isImageKey(key) && typeof value === 'string') {
    return (
      <SmartImage
        key={path}
        src={assetUrl(value)}
        alt={formatLabel(key)}
        className="result-media"
        fallback={<div className="result-media result-media--fallback">{formatLabel(key)}</div>}
      />
    )
  }

  if (isCodeKey(key) && typeof value === 'string') {
    return <CodeBlock key={path} code={value} title={formatLabel(key)} />
  }

  if (isUrlLike(value)) {
    return (
      <a key={path} className="result-link-card" href={value} target="_blank" rel="noreferrer">
        <span>{formatLabel(key)}</span>
        <span>{value}</span>
      </a>
    )
  }

  if (typeof value === 'boolean') {
    return (
      <span key={path} className="result-chip">
        {formatLabel(key)}: {value ? 'Yes' : 'No'}
      </span>
    )
  }

  if (typeof value === 'number') {
    return (
      <span key={path} className="result-chip">
        {formatLabel(key)}: {value}
      </span>
    )
  }

  return (
    <div key={path} className="result-text-block">
      {value}
    </div>
  )
}

function renderObjectField(label, value, path) {
  if (!isPlainObject(value)) return null

  const entries = Object.entries(value)
  if (!entries.length) return null

  return (
    <div className="result-field-group" key={path}>
      <div className="result-field-group__label">{formatLabel(label)}</div>
      <div className="result-object-grid">
        {entries.map(([childKey, childValue]) => {
          const childPath = `${path}.${childKey}`

          if (isPlainObject(childValue) || Array.isArray(childValue)) {
            return (
              <div className="result-keycard" key={childPath}>
                <div className="result-keycard__title">{formatLabel(childKey)}</div>
                <div className="result-keycard__body">{renderNode(childKey, childValue, childPath)}</div>
              </div>
            )
          }

          return (
            <div className="result-keycard" key={childPath}>
              <div className="result-keycard__title">{formatLabel(childKey)}</div>
              <div className="result-keycard__text">{renderScalarField(childKey, childValue, childPath)}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function renderArrayField(label, items, path) {
  if (!items.length) return null

  if (items.every((item) => typeof item === 'string')) {
    return isCompactList(items) ? (
      <div className="result-chip-list" key={path}>
        {items.map((item, index) => (
          <span className="result-chip" key={`${path}.${index}`}>
            {item}
          </span>
        ))}
      </div>
    ) : (
      <ul className="result-list" key={path}>
        {items.map((item, index) => (
          <li key={`${path}.${index}`}>{item}</li>
        ))}
      </ul>
    )
  }

  if (items.every((item) => isPlainObject(item) && 'name' in item && 'definition' in item)) {
    return (
      <div className="result-object-grid" key={path}>
        {items.map((item, index) => (
          <article className="result-keycard" key={`${path}.${index}`}>
            <div className="result-keycard__title">{item.name}</div>
            <div className="result-keycard__text">{item.definition}</div>
          </article>
        ))}
      </div>
    )
  }

  if (items.every((item) => isPlainObject(item) && 'issue' in item && 'solution' in item)) {
    return (
      <div className="result-object-grid" key={path}>
        {items.map((item, index) => (
          <article className="result-keycard" key={`${path}.${index}`}>
            <div className="result-keycard__title">{item.issue}</div>
            <div className="result-keycard__text">{item.solution}</div>
          </article>
        ))}
      </div>
    )
  }

  if (items.every((item) => isPlainObject(item) && 'from' in item && 'to' in item)) {
    return (
      <div className="result-table-wrap" key={path}>
        <table className="result-table result-table--connections">
          <thead>
            <tr>
              <th scope="col">From</th>
              <th scope="col">To</th>
              <th scope="col">Wire</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={`${path}.${index}`}>
                <td>{item.from}</td>
                <td>{item.to}</td>
                <td>{item.wire ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }


  return (
    <div className="result-object-grid" key={path}>
      {items.map((item, index) => (
        <article className="result-keycard" key={`${path}.${index}`}>
          {isPlainObject(item) ? (
            <>
              {item.title && <div className="result-keycard__title">{item.title}</div>}
              {item.type && <div className="result-chip-list">{renderScalarField('type', item.type, `${path}.${index}.type`)}</div>}
              <div className="result-keycard__body">
                {Object.entries(item)
                  .filter(([childKey]) => childKey !== 'title' && childKey !== 'type')
                  .map(([childKey, childValue]) => (
                    <div className="result-field-group" key={`${path}.${index}.${childKey}`}>
                      <div className="result-field-group__label">{formatLabel(childKey)}</div>
                      <div className="result-field-group__value">{renderNode(childKey, childValue, `${path}.${index}.${childKey}`)}</div>
                    </div>
                  ))}
              </div>
            </>
          ) : (
            <div className="result-keycard__text">{String(item)}</div>
          )}
        </article>
      ))}
    </div>
  )
}

function renderNode(label, value, path) {
  if (value == null || value === '' || value === false) return null
  if (Array.isArray(value)) return renderArrayField(label, value, path)
  if (isPlainObject(value)) return renderObjectField(label, value, path)
  return renderScalarField(label, value, path)
}

function FieldGroup({ label, value, path }) {
  const content = renderNode(label, value, path)
  if (!content) return null

  return (
    <section className="result-field-group">
      <div className="result-field-group__label">{formatLabel(label)}</div>
      <div className="result-field-group__value">{content}</div>
    </section>
  )
}

function HeroBanner() {
  return (
    <div className="result-hero__banner" aria-hidden="true">
      <div className="result-hero__banner-icon">
      
      </div>
      <div className="result-hero__banner-copy">
        <span className="result-hero__banner-label">Enuma Technology</span>
        <strong>PKL Dashboard</strong>
        <span>GitHub, deployment, IoT, and simulation work</span>
      </div>
    </div>
  )
}

function TrainingFolder({ item }) {
  const folderTitleMap = {
    1: 'GitHub Collaboration & React Vite',
    2: 'Supabase & Vercel Deployment',
    3: 'Antigravity, 9Router & Tinkercad',
    4: 'Wokwi & Firebase Integration',
  }

  const folderTitle = folderTitleMap[item.day] ?? item.topic
  const extraEntries = Object.entries(item).filter(([key]) => key !== 'day' && key !== 'topic')

  return (
    <details className="training-folder">
      <summary className="training-folder__summary">
        <span className="training-folder__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" focusable="false">
            <path
              d="M3 6a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6Z"
              fill="currentColor"
            />
          </svg>
        </span>
        <span className="training-folder__text">
          <span className="training-folder__day">Hari {item.day}</span>
          <span className="training-folder__title">{folderTitle}</span>
        </span>
        <span className="training-folder__chevron" aria-hidden="true">
          <svg viewBox="0 0 24 24" focusable="false">
            <path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </summary>
      <div className="training-folder__content">
        <div className="training-folder__content-inner">
          <div className="result-field-grid result-field-grid--snapshot">
            <article className="result-keycard">
              <div className="result-keycard__title">Day</div>
              <div className="result-keycard__text">Hari {item.day}</div>
            </article>
            <article className="result-keycard">
              <div className="result-keycard__title">Topic</div>
              <div className="result-keycard__text">{item.topic}</div>
            </article>
          </div>

          {extraEntries.map(([key, value]) => (
            <FieldGroup key={`day-${item.day}-${key}`} label={key} value={value} path={`day-${item.day}.${key}`} />
          ))}
        </div>
      </div>
    </details>
  )
}

function TrainingOverview({ internship }) {
  const {
    company,
    position,
    location,
    timeline = {},
    focus = [],
  } = internship ?? {}

  const overviewCards = [
    { label: 'Company', value: company },
    { label: 'Position', value: position },
    { label: 'Location', value: location },
    { label: 'Working Hours', value: timeline.working_hours },
    { label: 'Start Date', value: timeline.start_date },
    { label: 'Dress Code', value: timeline.dress_code },
  ].filter((card) => card.value)

  const trainingDays = timeline.training_schedule ?? []

  return (
    <section className="section-card training-overview">
      <div className="section-card__inner">
        <div className="result-section-header">
          <p className="section-eyebrow">PKL Training Overview</p>
          <h2 className="section-title">PKL Training Overview</h2>
          <p className="section-copy">
            Ringkasan kegiatan Praktik Kerja Lapangan (PKL) di Enuma Technology.
          </p>
        </div>

        <div className="training-overview__cards">
          {overviewCards.map((card) => (
            <article className="training-overview__card" key={card.label}>
              <div className="training-overview__card-label">{card.label}</div>
              <div className="training-overview__card-value">{card.value}</div>
            </article>
          ))}
        </div>

        {focus.length > 0 && (
          <div className="training-overview__block">
            <div className="training-overview__block-title">Focus Areas</div>
            <div className="badge-list">
              {focus.map((item) => (
                <span key={item} className="badge">
                  {item}
                </span>
              ))}
            </div>
          </div>
        )}

        {trainingDays.length > 0 && (
          <div className="training-overview__block">
            <div className="training-overview__block-title">Training Timeline</div>
            <ol className="training-timeline">
              {trainingDays.map((day, index) => (
                <li className="training-timeline__item" key={day.day ?? index}>
                  <div className="training-timeline__node">
                    <span className="training-timeline__day">Day {day.day ?? index + 1}</span>
                    <span className="training-timeline__topic">{day.topic}</span>
                  </div>
                  {index < trainingDays.length - 1 && (
                    <span className="training-timeline__connector" aria-hidden="true">
                      <svg viewBox="0 0 24 24" focusable="false">
                        <path
                          d="M5 12h12m0 0-4-4m4 4-4 4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  )
}

function Lightbox({ image, title, onClose }) {
  useEffect(() => {
    if (!image) return undefined
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = previousOverflow
    }
  }, [image, onClose])

  if (!image) return null

  return (
    <div
      className="result-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Certificate preview'}
      onClick={onClose}
    >
      <button
        type="button"
        className="result-lightbox__close"
        onClick={onClose}
        aria-label="Close preview"
      >
        ×
      </button>
      <figure className="result-lightbox__frame" onClick={(event) => event.stopPropagation()}>
        <img src={image} alt={title || ''} />
        {title && <figcaption className="result-lightbox__caption">{title}</figcaption>}
      </figure>
    </div>
  )
}

function Result() {
  const { stats, achievements, certificates, typewriter, tools_and_learning: toolsAndLearning, education, internship, experience } = siteContent
  const summary = experience.find((item) => item.title.toLowerCase().includes('intern'))?.description ?? ''
  const trainingDays = internship?.timeline?.training_schedule ?? []
  const internshipMeta = [
    internship.company,
    internship.location,
    internship.position,
    internship.timeline?.start_date,
    internship.timeline?.working_hours,
  ].filter(Boolean)

  const [activeCertificate, setActiveCertificate] = useState(null)

  const heroStats = useMemo(() => {
    const techSet = new Set()
    Object.values(toolsAndLearning ?? {}).forEach((group) => {
      if (Array.isArray(group)) group.forEach((item) => techSet.add(typeof item === 'string' ? item : item?.name ?? ''))
    })
    techSet.delete('')

    let projectsCount = 0
    trainingDays.forEach((day) => {
      Object.entries(day).forEach(([key, value]) => {
        if (/project|deliverable|build/i.test(key)) {
          if (Array.isArray(value)) projectsCount += value.length
          else if (value) projectsCount += 1
        }
      })
    })
    if (projectsCount === 0) projectsCount = trainingDays.length

    return [
      { label: 'Training Days', value: trainingDays.length, icon: 'calendar' },
      { label: 'Technologies', value: techSet.size, icon: 'stack' },
      { label: 'Projects', value: projectsCount, icon: 'grid' },
      { label: 'Certificates', value: certificates?.length ?? 0, icon: 'award' },
    ]
  }, [toolsAndLearning, trainingDays, certificates])

  const heroIcon = (name) => {
    switch (name) {
      case 'calendar':
        return <path d="M7 3v2m10-2v2M4 8h16M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      case 'stack':
        return <path d="M12 3 2 8l10 5 10-5-10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
      case 'grid':
        return <path d="M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      case 'award':
      default:
        return <path d="M12 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm-3 10-1 8 4-2 4 2-1-8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    }
  }


  return (
    <div className="content-page result-page">
      <TrainingOverview internship={internship} />

      <section className="section-card result-hero">
        <div className="result-hero__inner">
          <div className="result-hero__content">
            <p className="section-eyebrow">PKL Result</p>
            <h1>Hasil Pelatihan PKL Enuma Technology</h1>
            <p className="section-copy">
              Ringkasan pelatihan, deployment, dan eksperimen IoT yang dijalankan selama masa PKL di Enuma Technology.
              Seluruh isi halaman ini ditarik langsung dari data proyek yang sama.
            </p>
            <div className="result-hero__meta">
              {internshipMeta.map((item) => (
                <span key={item} className="badge">
                  {item}
                </span>
              ))}
            </div>
            <div className="result-hero__stats" role="list">
              {heroStats.map((stat) => (
                <div className="result-hero__stat" role="listitem" key={stat.label}>
                  <span className="result-hero__stat-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" focusable="false">{heroIcon(stat.icon)}</svg>
                  </span>
                  <span className="result-hero__stat-body">
                    <span className="result-hero__stat-value">{stat.value}</span>
                    <span className="result-hero__stat-label">{stat.label}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
          <HeroBanner />
        </div>
      </section>


      <section className="section-card result-explorer">
        <div className="section-card__inner">
          <div className="result-section-header">
            <p className="section-eyebrow">Explorer</p>
            <h2>Hasil Pelatihan Enuma</h2>
          </div>
          <div className="training-explorer">
            {trainingDays.map((item) => (
              <TrainingFolder key={item.day} item={item} />
            ))}
          </div>
        </div>
      </section>

      <section className="section-card">
        <div className="section-card__inner">
          <div className="result-section-header">
            <p className="section-eyebrow">Internship Summary</p>
            <h2>Ringkasan Pelatihan PKL</h2>
          </div>
          <div className="result-summary-grid">
            <div className="result-summary-main">
              <p className="section-copy">{summary}</p>
              <div className="badge-list">
                {internship.focus.map((item) => (
                  <span key={item} className="badge">
                    {item}
                  </span>
                ))}
              </div>
            </div>
            <div className="result-summary-aside">
              <div className="result-summary-stat">
                <div className="result-summary-stat__label">Venue</div>
                <div className="result-summary-stat__value">{internship.timeline.venue}</div>
              </div>
              <div className="result-summary-stat">
                <div className="result-summary-stat__label">Dress Code</div>
                <div className="result-summary-stat__value">{internship.timeline.dress_code}</div>
              </div>
              <div className="result-summary-stat">
                <div className="result-summary-stat__label">Working Hours</div>
                <div className="result-summary-stat__value">{internship.timeline.working_hours}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-card">
        <div className="section-card__inner">
          <div className="result-section-header">
            <p className="section-eyebrow">Statistics</p>
            <h2>Statistik Pembelajaran</h2>
          </div>
          <div className="stat-grid">
            {stats.map((stat) => (
              <article key={stat.label} className="stat-card">
                <span className="stat-card__icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" focusable="false">
                    <path d="M4 20V10m6 10V4m6 16v-7m4 7H4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <div className="stat-value">
                  {stat.value}
                  {stat.suffix}
                </div>
                <p className="section-copy stat-card__label">{stat.label}</p>
              </article>
            ))}
          </div>

        </div>
      </section>

      <section className="section-card">
        <div className="section-card__inner">
          <div className="result-section-header">
            <p className="section-eyebrow">Achievements</p>
            <h2>Penghargaan</h2>
          </div>
          <div className="result-object-grid result-achievement-grid">
            {achievements.map((item) => (
              <article className="result-keycard result-achievement-card" key={`${item.title}-${item.year}`}>
                <span className="result-achievement-year">{item.year}</span>
                <div className="result-keycard__title result-achievement-title">{item.title}</div>
              </article>
            ))}
          </div>

        </div>
      </section>

      <section className="section-card">
        <div className="section-card__inner">
          <div className="result-section-header">
            <p className="section-eyebrow">Certificates</p>
            <h2>Sertifikat</h2>
          </div>
          <div className="result-certificate-grid">
            {certificates.map((item) => {
              const src = assetUrl(item.image)
              return (
                <button
                  type="button"
                  className="result-keycard result-certificate-card result-certificate-card--interactive"
                  key={`${item.title}-${item.year}`}
                  onClick={() => src && setActiveCertificate({ image: src, title: item.title })}
                  aria-label={`Open ${item.title} preview`}
                >
                  <div className="result-certificate-thumb">
                    <SmartImage
                      src={src}
                      alt={item.title}
                      className="result-media"
                      fallback={<div className="result-media result-media--fallback">{item.title}</div>}
                    />
                  </div>
                  <div className="result-keycard__title">{item.title}</div>
                  <div className="result-keycard__text">{item.issuer}</div>
                  <div className="result-chip-list">
                    <span className="result-chip">{item.year}</span>
                  </div>
                </button>
              )
            })}
          </div>

        </div>
      </section>

      <section className="section-card">
        <div className="section-card__inner">
          <div className="result-section-header">
            <p className="section-eyebrow">Learning Stack</p>
            <h2>Stack Pembelajaran</h2>
          </div>
          <div className="result-object-grid">
            {Object.entries(toolsAndLearning).map(([group, items]) => (
              <article className="result-keycard" key={group}>
                <div className="result-keycard__title">{formatLabel(group)}</div>
                <div className="result-keycard__body">
                  {renderArrayField(group, items, group)}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Lightbox
        image={activeCertificate?.image}
        title={activeCertificate?.title}
        onClose={() => setActiveCertificate(null)}
      />
    </div>
  )
}


export default Result
