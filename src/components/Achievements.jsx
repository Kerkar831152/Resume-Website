import { useCallback, useEffect, useState } from 'react'
import { getAchievements } from '../services/achievementService'

function Achievements() {
  const [achievements, setAchievements] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  const loadAchievements = useCallback(async () => {
    setStatus('loading')
    setError('')
    try {
      setAchievements(await getAchievements())
      setStatus('ready')
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : ''
      setError(
        message === 'Failed to fetch'
          ? 'The achievements service could not be reached. Try again when the API is available.'
          : message || 'Achievements are unavailable right now.'
      )
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    queueMicrotask(() => {
      if (!cancelled) loadAchievements()
    })
    return () => {
      cancelled = true
    }
  }, [loadAchievements])

  return (
    <section id="achievements" className="section section-alt">
      <div className="section-inner">
        <div className="section-heading-row">
          <div>
            <div className="eyebrow">Verified milestones</div>
            <h2 className="section-title">Achievements &amp; <em>growth.</em></h2>
          </div>
          <p className="section-side-note">
            Certifications, competition results, and other accomplishments—only when they’re ready to share.
          </p>
        </div>

        {status === 'loading' && <p className="achievement-state">Loading achievements…</p>}
        {status === 'error' && (
          <div className="achievement-state" role="status">
            <p>{error}</p>
            <button type="button" className="text-button" onClick={loadAchievements}>Try again</button>
          </div>
        )}
        {status === 'ready' && achievements.length === 0 && (
          <p className="achievement-state">No achievements have been published yet.</p>
        )}

        {status === 'ready' && achievements.length > 0 && (
          <div className="achievement-grid">
            {achievements.map((achievement) => (
              <article className="achievement-card" key={achievement._id || achievement.id || achievement.title}>
                {achievement.image && (
                  <img className="achievement-image" src={achievement.image} alt="" loading="lazy" />
                )}
                <div className="achievement-card-content">
                  <span className="achievement-badge">{achievement.type || 'Achievement'}</span>
                  <h3>{achievement.title}</h3>
                  {achievement.issuer && <p className="achievement-issuer">{achievement.issuer}</p>}
                  {achievement.date && (
                    <time className="achievement-date" dateTime={achievement.date}>
                      {achievement.date}
                    </time>
                  )}
                  {achievement.description && <p>{achievement.description}</p>}
                  {achievement.proofUrl && (
                    <a className="achievement-proof" href={achievement.proofUrl} target="_blank" rel="noreferrer">
                      View credential <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default Achievements
