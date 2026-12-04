import { useCallback, useEffect, useMemo, useState } from 'react'
import ProfileContext from './profileContext'
import defaultProfile from '../data/defaultProfile'
import { getProfile } from '../services/profileService'
import { getResume, initialResume } from '../services/resumeService'

export function ProfileProvider({ children }) {
  const [profile, setProfile] = useState(defaultProfile)
  const [resume, setResume] = useState(initialResume)
  const [profileError, setProfileError] = useState('')
  const [resumeError, setResumeError] = useState('')

  const refreshProfile = useCallback(async () => {
    const data = await getProfile()
    setProfile(data)
    setProfileError('')
    return data
  }, [])

  const refreshResume = useCallback(async () => {
    const data = await getResume()
    setResume(data ?? initialResume)
    setResumeError('')
    return data
  }, [])

  useEffect(() => {
    let active = true
    getProfile().then((data) => {
      if (active) setProfile(data)
    }).catch((error) => {
      if (active) setProfileError(error instanceof Error ? error.message : 'Profile details could not be loaded.')
    })
    getResume().then((data) => {
      if (active) setResume(data ?? initialResume)
    }).catch((error) => {
      if (active) setResumeError(error instanceof Error ? error.message : 'Resume status could not be loaded.')
    })
    return () => {
      active = false
    }
  }, [])

  const value = useMemo(() => ({
    profile,
    setProfile,
    resume,
    refreshProfile,
    refreshResume,
    profileError,
    resumeError
  }), [profile, profileError, refreshProfile, refreshResume, resume, resumeError])

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
}
