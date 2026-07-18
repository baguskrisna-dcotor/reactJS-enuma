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

function ProfileSection({ title, eyebrow, children, span = 'span-12' }) {
  return (
    <section className={`section-card ${span}`}>
      <div className="section-card__inner">
        {eyebrow && <p className="section-eyebrow">{eyebrow}</p>}
        <h2 className="section-title">{title}</h2>
        {children}
      </div>
    </section>
  )
}

function Profil() {
  const {
    profile,
    contact,
    socials,
    education,
    skills,
    tech_stack: techStack,
    tools_and_learning: toolsAndLearning,
    experience,
    achievements,
    certificates,
    services,
    interests,
    typewriter,
  } = siteContent

  return (
    <div className="content-page profile-page">
      <section className="section-card profile-hero span-12">
        <div className="profile-cover">
          <SmartImage
            src={assetUrl(profile.cover_image)}
            alt={`${profile.name} cover`}
            className="profile-cover__image"
            fallback={<div className="profile-cover__fallback" />}
          />
          <div className="profile-hero__overlay">
            <SmartImage
              src={assetUrl(profile.profile_image)}
              alt={profile.name}
              className="profile-avatar"
              fallback={
                <div className="profile-avatar profile-avatar--fallback">
                  {profile.name
                    .split(' ')
                    .map((part) => part[0])
                    .slice(0, 2)
                    .join('')}
                </div>
              }
            />
            <div className="profile-copy">
              <p className="section-eyebrow">Profile</p>
              <h1>{profile.name}</h1>
              <p className="profile-title">{profile.title}</p>
              <div className="badge-list">
                {typewriter.map((item) => (
                  <span key={item} className="badge">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="content-grid">
        <ProfileSection title="About" eyebrow="Summary" span="span-8">
          <p className="section-copy">{profile.about}</p>
          <div className="profile-actions">
            <a className="button-link" href={assetUrl(profile.resume)} download>
              Download CV
            </a>
            <a className="button-link button-link--ghost" href={`mailto:${contact.email}`}>
              Contact Me
            </a>
          </div>
        </ProfileSection>

        <ProfileSection title="Basic Info" eyebrow="Identity" span="span-4">
          <div className="kv-list">
            <div className="kv-row">
              <span className="kv-label">Birth</span>
              <span className="kv-value">{profile.birth_info}</span>
            </div>
            <div className="kv-row">
              <span className="kv-label">Location</span>
              <span className="kv-value">{profile.location}</span>
            </div>
            <div className="kv-row">
              <span className="kv-label">Address</span>
              <span className="kv-value">{contact.address}</span>
            </div>
          </div>
        </ProfileSection>

        <ProfileSection title="Contact & Socials" eyebrow="Reachability" span="span-6">
          <div className="detail-list">
            <div className="detail-item">
              <h3 className="detail-item__title">Contact</h3>
              <p className="detail-item__meta">
                {contact.phone} | <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </p>
            </div>
            <div className="detail-item">
              <h3 className="detail-item__title">Social Presence</h3>
              <div className="social-list">
                {Object.entries(socials)
                  .filter(([, url]) => url)
                  .map(([name, url]) => (
                    <a key={name} className="button-link button-link--ghost" href={url} target="_blank" rel="noreferrer">
                      {name}
                    </a>
                  ))}
              </div>
            </div>
          </div>
        </ProfileSection>

        <ProfileSection title="Education" eyebrow="Academic Path" span="span-6">
          <ul className="timeline-list">
            {education.map((item) => (
              <li key={`${item.school}-${item.period}`} className="timeline-item">
                <h3 className="timeline-item__title">{item.school}</h3>
                <p className="timeline-item__meta">
                  {item.degree} | {item.period}
                </p>
                <p className="timeline-item__desc">{item.major}</p>
              </li>
            ))}
          </ul>
        </ProfileSection>

        <ProfileSection title="Skills" eyebrow="Capability" span="span-6">
          <ul className="detail-list">
            {skills.map((skill) => (
              <li key={skill.name} className="detail-item">
                <div className="kv-row" style={{ paddingBottom: 0, borderBottom: 0 }}>
                  <span className="kv-label">{skill.name}</span>
                  <span className="kv-value">{skill.level}%</span>
                </div>
                <div
                  style={{
                    height: 8,
                    borderRadius: 999,
                    background: 'var(--border)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${skill.level}%`,
                      height: '100%',
                      borderRadius: 999,
                      background: 'var(--accent)',
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </ProfileSection>

        <ProfileSection title="Tech Stack" eyebrow="Tools" span="span-6">
          <div className="detail-list">
            {Object.entries(techStack).map(([group, items]) => (
              <div className="detail-item" key={group}>
                <h3 className="detail-item__title">{group.replaceAll('_', ' ')}</h3>
                <div className="badge-list">
                  {items.map((item) => (
                    <span key={item} className="badge">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </ProfileSection>

        <ProfileSection title="Tools & Learning" eyebrow="Workflow" span="span-6">
          <div className="detail-list">
            {Object.entries(toolsAndLearning).map(([group, items]) => (
              <div className="detail-item" key={group}>
                <h3 className="detail-item__title">{group.replaceAll('_', ' ')}</h3>
                <div className="badge-list">
                  {items.map((item) => (
                    <span key={item} className="badge">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </ProfileSection>

        <ProfileSection title="Experience" eyebrow="Work" span="span-8">
          <ul className="timeline-list">
            {experience.map((item) => (
              <li key={`${item.title}-${item.period}`} className="timeline-item">
                <h3 className="timeline-item__title">{item.title}</h3>
                <p className="timeline-item__meta">
                  {item.company} | {item.period}
                </p>
                <p className="timeline-item__desc">{item.description}</p>
              </li>
            ))}
          </ul>
        </ProfileSection>

        <ProfileSection title="Services" eyebrow="Offers" span="span-4">
          <ul className="timeline-list">
            {services.map((item) => (
              <li key={item.name} className="timeline-item">
                <h3 className="timeline-item__title">
                  {item.icon ? `${item.icon} ` : ''}
                  {item.name}
                </h3>
                <p className="timeline-item__desc">{item.desc}</p>
              </li>
            ))}
          </ul>
        </ProfileSection>

        <ProfileSection title="Interests" eyebrow="Focus" span="span-6">
          <div className="badge-list">
            {interests.map((item) => (
              <span key={item} className="badge">
                {item}
              </span>
            ))}
          </div>
        </ProfileSection>

        <ProfileSection title="Achievements" eyebrow="Milestones" span="span-6">
          <ul className="timeline-list">
            {achievements.map((item) => (
              <li key={`${item.title}-${item.year}`} className="timeline-item">
                <h3 className="timeline-item__title">{item.title}</h3>
                <p className="timeline-item__meta">{item.year}</p>
              </li>
            ))}
          </ul>
        </ProfileSection>

        <ProfileSection title="Certificates" eyebrow="Proof" span="span-12">
          <div className="project-grid">
            {certificates.map((item) => (
              <article key={`${item.title}-${item.year}`} className="section-card">
                <div className="section-card__inner">
                  <p className="section-eyebrow">{item.year}</p>
                  <div className="certificate-card">
                    <SmartImage
                      src={assetUrl(item.image)}
                      alt={item.title}
                      className="certificate-thumb"
                      fallback={<div className="certificate-thumb certificate-thumb--fallback">{item.title}</div>}
                    />
                    <div className="detail-list">
                      <h3 className="detail-item__title">{item.title}</h3>
                      <p className="section-copy">{item.issuer}</p>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </ProfileSection>
      </div>
    </div>
  )
}

export default Profil
