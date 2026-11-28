import { useEffect, useState } from 'react'

type ConsentChoice = { necessary: true; analytics: boolean }
type Gtag = (...args: unknown[]) => void

declare global {
  interface Window {
    dataLayer: unknown[]
    gtag: Gtag
    __gamePodGtmLoaded?: boolean
  }
}

const CONSENT_KEY = 'gamePodCookieConsent'
const GTM_ID = 'GTM-KCHT9HLT'

function readConsent(): ConsentChoice | null {
  try {
    const saved = localStorage.getItem(CONSENT_KEY)
    if (!saved) return null
    const parsed = JSON.parse(saved) as Partial<ConsentChoice>
    return { necessary: true, analytics: parsed.analytics === true }
  } catch {
    return null
  }
}

function applyConsent(analytics: boolean) {
  window.dataLayer = window.dataLayer || []
  window.gtag = window.gtag || function gtag(...args: unknown[]) {
    window.dataLayer.push(args)
  }
  window.gtag('consent', 'update', {
    analytics_storage: analytics ? 'granted' : 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    functionality_storage: 'granted',
    security_storage: 'granted',
  })

  if (analytics && !window.__gamePodGtmLoaded) {
    window.__gamePodGtmLoaded = true
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
    const script = document.createElement('script')
    script.async = true
    script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`
    document.head.appendChild(script)
  }
}

export default function CookieConsent() {
  const [choice, setChoice] = useState<ConsentChoice | null>(() => readConsent())
  const [showSettings, setShowSettings] = useState(false)
  const [analytics, setAnalytics] = useState(false)

  useEffect(() => {
    if (choice) applyConsent(choice.analytics)
  }, [choice])

  useEffect(() => {
    const openSettings = () => {
      setAnalytics(readConsent()?.analytics ?? false)
      setShowSettings(true)
    }

    window.addEventListener('gamepod:open-cookie-settings', openSettings)

    return () => {
      window.removeEventListener('gamepod:open-cookie-settings', openSettings)
    }
  }, [])

  const saveChoice = (allowAnalytics: boolean) => {
    const next = { necessary: true as const, analytics: allowAnalytics }
    localStorage.setItem(CONSENT_KEY, JSON.stringify(next))
    setChoice(next)
    setShowSettings(false)
    applyConsent(allowAnalytics)
  }

  if (choice && !showSettings) {
    return <button className="cookie-settings-trigger" type="button" onClick={() => { setAnalytics(choice.analytics); setShowSettings(true) }}>Cookie settings</button>
  }

  return (
    <div className="cookie-consent" role="region" aria-label="Cookie preferences">
      <div className="cookie-consent__content">
        <p className="eyebrow">YOUR PRIVACY</p>
        <h2>{showSettings ? 'Cookie preferences' : 'Your privacy matters'}</h2>
        <p>We use essential storage to make this website work. With your permission, we also use Google Analytics to understand how visitors use the site and improve the experience. You can change your choice at any time in Cookie settings.</p>
        {showSettings && <label className="cookie-consent__toggle"><input type="checkbox" checked={analytics} onChange={(event) => setAnalytics(event.target.checked)} /><span><strong>Analytics cookies</strong><small>Allow Google Analytics to collect usage information.</small></span></label>}
        <div className="cookie-consent__actions">
          {showSettings ? <>
            <button type="button" className="button button--ghost" onClick={() => saveChoice(false)}>Reject analytics</button>
            <button type="button" className="button button--primary" onClick={() => saveChoice(analytics)}>Save preferences</button>
          </> : <>
            <button type="button" className="button button--ghost" onClick={() => saveChoice(false)}>Reject optional</button>
            <button type="button" className="button button--ghost" onClick={() => { setAnalytics(false); setShowSettings(true) }}>Customise</button>
            <button type="button" className="button button--primary" onClick={() => saveChoice(true)}>Accept analytics</button>
          </>}
        </div>
      </div>
    </div>
  )
}
