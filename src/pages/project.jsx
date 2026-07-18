import { useState } from 'react'
import siteContent from '../data/site-content.json'
import { assetUrl } from '../utils/imageAsset'
import '../style/content-pages.css'

function SmartImage({ src, alt, className, fallback }) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return fallback
  }

  return <img className={className} src={src} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(true)} />
}

function ProjectCard({ project }) {
  const hasGithub = Boolean(project.github)
  const hasDemo = Boolean(project.demo)

  return (
    <article className="section-card project-card">
      <div className="project-thumb">
        <SmartImage
          src={assetUrl(project.thumbnail)}
          alt={project.name}
          className="project-thumb__image"
          fallback={
            <div className="project-thumb__fallback">
              <span>{project.name}</span>
            </div>
          }
        />
      </div>
      <div className="project-body">
        <div className="project-meta">
          <span className="badge">{project.category}</span>
          <span className="badge">{project.type}</span>
          <span className="badge">{project.year}</span>
          <span className="badge">{project.status}</span>
        </div>
        <div>
          <p className="section-eyebrow">{project.featured ? 'Featured' : 'Project'}</p>
          <h2 className="section-title">{project.name}</h2>
        </div>
        <p className="section-copy">{project.description}</p>
        <div className="badge-list">
          {project.technologies.map((technology) => (
            <span key={technology} className="badge">
              {technology}
            </span>
          ))}
        </div>
        <div className="project-links">
          {hasGithub && (
            <a className="button-link" href={project.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
          )}
          {hasDemo && (
            <a className="button-link button-link--ghost" href={project.demo} target="_blank" rel="noreferrer">
              Demo
            </a>
          )}
        </div>
      </div>
    </article>
  )
}

function Project() {
  const { projects, internship } = siteContent

  return (
    <div className="content-page">
      <section className="section-card">
        <div className="section-card__inner">
          <p className="section-eyebrow">Projects</p>
          <h1 className="section-title">Portfolio and internship work</h1>
          <p className="section-copy">
            Data ini ditarik langsung dari sumber tunggal yang sama dengan halaman profile dan result.
          </p>
          <div className="project-actions">
            <span className="badge">{projects.length} total projects</span>
            <span className="badge">{projects.filter((project) => project.featured).length} featured</span>
            <span className="badge">{internship.position}</span>
          </div>
        </div>
      </section>

      <section className="project-grid">
        {projects.map((project) => (
          <ProjectCard key={project.name} project={project} />
        ))}
      </section>

      <section className="section-card">
        <div className="section-card__inner">
          <p className="section-eyebrow">Internship</p>
          <h2 className="section-title">{internship.company}</h2>
          <p className="section-copy">
            {internship.position} | {internship.location}
          </p>
          <div className="badge-list">
            {internship.focus.map((item) => (
              <span key={item} className="badge">
                {item}
              </span>
            ))}
          </div>
          <ul className="timeline-list">
            {internship.timeline.training_schedule.map((item) => (
              <li key={item.day} className="timeline-item">
                <h3 className="timeline-item__title">Day {item.day}</h3>
                <p className="timeline-item__desc">{item.topic}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}

export default Project
