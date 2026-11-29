import { FormEvent, ReactNode, useEffect, useState } from 'react'
import { calculatePartyPricing, formatPrice, PARTY_DURATION_MINUTES, PARTY_PACKAGES, WEEKDAY_LAUNCH_PROMOTION } from './pricing'
import CookieConsent from './CookieConsent'

type Page = 'home' | 'parties' | 'packages' | 'builder' | 'experience' | 'how' | 'faqs' | 'contact' | 'terms' | 'privacy' | 'missing'
type Metadata = { title: string; description: string }

const links = [['Home', '/'], ['Gaming Parties', '/gaming-parties'], ['Packages', '/packages'], ['Build Your Party', '/build-your-party'], ['The Experience', '/experience'], ['How It Works', '/how-it-works'], ['FAQs', '/faqs'], ['Contact', '/contact']] as const
const pageForPath: Record<string, Page> = { '/': 'home', '/gaming-parties': 'parties', '/packages': 'packages', '/build-your-party': 'builder', '/experience': 'experience', '/how-it-works': 'how', '/faqs': 'faqs', '/contact': 'contact', '/terms-of-use': 'terms', '/privacy-notice': 'privacy' }
const metadata: Record<Page, Metadata> = {
  home: { title: 'Game Pod Parties | Gaming birthday parties in West London', description: 'Gaming birthday parties in West London with PlayStation, Xbox, Nintendo Switch, big screens and a dedicated Games Master.' },
  parties: { title: 'Gaming Parties | Game Pod Parties', description: 'Hosted mobile gaming parties for birthdays and celebrations.' },
  packages: { title: 'Packages & Pricing | Game Pod Parties', description: 'Explore Game Pod Parties concepts and enquire for pricing.' },
  builder: { title: 'Build Your Own Gaming Party | Game Pod Parties', description: 'Build your Game Pod party, see the applicable package price and send your selections as an enquiry.' },
  experience: { title: 'The Game Pod Experience | Game Pod Parties', description: 'Explore PlayStation 5, Xbox Series S and Nintendo Switch gaming, four displays, a projector and screen, and our hosted party experience.' },
  how: { title: 'How It Works | Game Pod Parties', description: 'From enquiry to game time with Game Pod Parties.' },
  faqs: { title: 'FAQs | Game Pod Parties', description: 'Common questions about Game Pod Parties.' },
  contact: { title: 'Contact | Game Pod Parties', description: 'Enquire about a gaming party in West London.' },
  terms: { title: 'Terms of Use | Game Pod Parties', description: 'Terms governing use of the Game Pod Parties website and party enquiries.' },
  privacy: { title: 'Privacy Notice | Game Pod Parties', description: 'How CYPH1 LTD trading as Game Pod Parties handles personal information.' },
  missing: { title: 'Page not found | Game Pod Parties', description: 'The requested page could not be found.' },
}

const benefits = [['01', 'Big-screen gaming', 'A colourful social gaming setup that brings the excitement to your chosen space.'], ['02', 'Your Games Master', 'A friendly host to organise games, challenges and a smooth-running party.'], ['03', 'Your place, our party', 'At home or in a suitable venue, we arrive with the kit and get everyone playing.']]
const packages = [['Player One', 'Smaller celebration', 'A focused birthday celebration with a hosted gaming centrepiece.'], ['Multiplayer', 'Classic party', 'A lively group experience built around shared games, challenges and tournament moments.'], ['Ultimate Game Pod', 'Larger celebration', 'A bigger party concept with the full Game Pod atmosphere.']]
const faqItems = [['What age groups are suitable?', 'We will help you choose games and a party format that feels right for your group. Please contact us with approximate ages so we can discuss the best approach.'], ['How many children can play?', 'Our initial planning model is a 90-minute party for up to 10 children. Final capacity depends on the confirmed equipment, venue and safety setup, so please enquire with your group size.'], ['How much space do we need?', 'We usually need around 4m by 7m of space for the gaming tent. We can also work with smaller spaces if needed, so please tell us about your room, garden or hall.'], ['Do we need an electrical socket?', 'Yes, the gaming equipment needs suitable power. We have long extension leads and can set up up to 50m from the house. We will confirm practical requirements while discussing your party.'], ['Can you set up indoors or outdoors?', 'Indoor spaces and suitable venues are part of the concept. Outdoor arrangements and weather planning will be discussed for your specific party.'], ['What happens if it rains?', 'Please contact us to discuss your venue and preferred setup. Weather arrangements are confirmed before a party is booked.'], ['Will the gaming tent be warm enough during winter?', 'Absolutely! We keep an eye on the weather forecast and, when colder conditions are expected, we will provide a portable heater to help keep the tent warm and comfortable. You can enjoy the gaming whatever the season.'], ['How long does setup take?', 'Setup time depends on the venue and chosen party format. We will confirm the plan with you before the day.'], ['Does a Games Master stay throughout?', 'A Games Master is at the heart of the hosted experience, helping organise games, challenges and tournament-style fun. The final hosting plan will be confirmed with your package.'], ['Which games are available?', 'Game choices will be tailored to the group and suitable age ratings. Let us know any favourites in your enquiry.'], ['Can parents request particular games?', 'Yes — share your requests and we will discuss what is suitable and available for the party.'], ['Do parents need to supervise?', 'Parent or guardian arrangements will be confirmed before booking. Please contact us to discuss your group and venue.'], ['Which areas do you cover?', 'We can accept enquiries for venues within 60 driving miles of our base postcode, TW7 4QY, subject to availability and venue suitability. Enter your venue postcode in Build Your Party and we will check the driving distance automatically. Venues beyond 60 driving miles cannot proceed through the online enquiry builder.'], ['Is there a fuel surcharge?', 'A flat £15 fuel surcharge applies to eligible venues within 60 driving miles of TW7 4QY that are outside Greater London and Slough. There is no fuel surcharge within any of the 32 Greater London boroughs, the City of London or Slough. Enter your venue postcode in Build Your Party to see the distance check and any surcharge in your estimated total before you send an enquiry.'], ['How do I enquire?', 'Use the contact form or email info@gamepodparties.co.uk with your preferred date, postcode and party details.'], ['What happens if I need to cancel?', 'If you cancel more than 7 days before the party, we will refund payments made, including the £99 booking fee. Cancellations within 7 days may incur a charge of 50% to 100% of the total booking price, depending on the notice given and circumstances. Please see our Terms of Use for the full policy.']]

function getPage(pathname: string): Page { return pageForPath[pathname.replace(/\/$/, '') || '/'] ?? 'missing' }
function go(pathname: string) { window.history.pushState({}, '', pathname); window.dispatchEvent(new PopStateEvent('popstate')); const hash = pathname.split('#')[1]; requestAnimationFrame(() => { if (hash) { document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) } else { window.scrollTo({ top: 0, behavior: 'smooth' }) } }) }
function Link({ href, children, className, close }: { href: string; children: ReactNode; className?: string; close?: () => void }) { return <a href={href} className={className} onClick={(event) => { if (href.startsWith('/')) { event.preventDefault(); go(href); close?.() } }}>{children}</a> }

function Artwork() {
  const page = getPage(window.location.pathname)

  const motifs: Partial<Record<Page, string>> = {
    parties: '/images/motif-gaming-parties.webp',
    packages: '/images/motif-packages-pricing.webp',
    experience: '/images/motif-experience.webp',
    how: '/images/motif-how-it-works.webp',
    faqs: '/images/motif-faqs.webp',
    contact: '/images/motif-contact.webp',
  }

  const src = motifs[page]

  return (
    <div className={src ? 'artwork artwork--motif' : 'artwork'} aria-hidden="true">
      {src ? (
        <img src={src} alt="" />
      ) : (
        <>
          <span className="artwork__ring" />
          <span className="artwork__icon">🎮</span>
          <i />
          <b />
        </>
      )}
    </div>
  )
}
function Header({ page }: { page: Page }) { const [open, setOpen] = useState(false); return <header className="site-header"><div className="site-header__inner"><Link href="/" className="brand" close={() => setOpen(false)}><img src="/brand/game-pod-parties-logo-v2.png" alt="Game Pod Parties" /></Link><button className="menu-toggle" onClick={() => setOpen(!open)} aria-controls="main-navigation" aria-expanded={open}><span className="sr-only">Toggle menu</span><i /><i /><i /></button><nav id="main-navigation" className={open ? 'primary-nav primary-nav--open' : 'primary-nav'} aria-label="Primary navigation">{links.map(([name, href]) => <Link href={href} key={href} close={() => setOpen(false)} className={getPage(href) === page ? 'active' : ''}>{name}</Link>)}<Link href="/contact#enquiry-form" className="button button--small" close={() => setOpen(false)}>Check availability</Link></nav></div></header> }
function Footer({ openCookieSettings }: { openCookieSettings: () => void }) { return <footer className="site-footer"><div className="site-footer__inner"><div><img className="footer-logo" src="/brand/game-pod-parties-logo-v2.png" alt="Game Pod Parties" /><p>Gaming parties delivered to homes and venues across West London and surrounding areas.</p></div><div><h2>Explore</h2>{links.slice(1).map(([name, href]) => <Link href={href} key={href}>{name}</Link>)}</div><div><h2>Get in touch</h2><a href="mailto:info@gamepodparties.co.uk">info@gamepodparties.co.uk</a><p>West London & surrounding areas</p><Link href="/contact" className="text-link">Plan your party →</Link></div></div><div className="legal"><span>© {new Date().getFullYear()} Game Pod Parties · Your Party. Your Game. Your Pod.</span><nav className="footer-legal-links" aria-label="Legal and cookie settings"><Link href="/terms-of-use">Terms of Use</Link><Link href="/privacy-notice">Privacy Notice</Link><button type="button" className="cookie-settings-link" onClick={openCookieSettings}>Cookie settings</button></nav></div></footer> } function Hero({ eyebrow, title, copy, children, className }: {
  eyebrow: string;
  title: string;
  copy: string;
  children?: ReactNode;
  className?: string;
}) {
  return <section className={`page-hero ${className ?? ''}`}>
    <div>
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p>{copy}</p>
      {children}
    </div>
    <Artwork />
  </section>
}
function Cta() { return <section className="conversion-panel"><p className="eyebrow">READY WHEN YOU ARE</p><h2>Let’s plan a party they’ll remember.</h2><p>Tell us your ideal date, postcode and number of players. We’ll come back to you with the next steps.</p><Link href="/contact#enquiry-form" className="button button--dark">Check availability</Link></section> }
function Cards({ items }: { items: string[][] }) { return <div className="card-grid">{items.map(([number, title, copy]) => <article className="info-card" key={title}><span>{number}</span><h3>{title}</h3><p>{copy}</p></article>)}</div> }

function Home() { return <><section className="home-hero"><div><p className="eyebrow">WEST LONDON & BEYOND</p><h1>Gaming parties<br /><span>delivered to you!</span></h1><p>Big screens. Epic games. Unforgettable birthdays. We bring the setup and a dedicated Games Master to your home or chosen venue.</p><div className="button-row"><Link href="/contact" className="button button--primary">Plan your party</Link><Link href="/experience" className="button button--ghost">Explore the experience</Link></div><small className="status-line"><i /> PLAYER ONE READY</small></div><figure className="hero-image"><img src="/images/game-pod-garden-tent.webp" alt="Illustration of a Game Pod gaming tent with neon-lit screens in a garden" /></figure></section><section className="section"><div className="section-heading"><p className="eyebrow">THE GAME POD DIFFERENCE</p><h2>All the excitement. Less for you to organise.</h2><p>We create a social gaming experience with everything focused on the birthday group — from the setup to the final high-five.</p></div><Cards items={benefits} /></section><section className="section section--surface"><div className="split-layout"><div><p className="eyebrow">PARTY CONCEPTS</p><h2>Choose your level of play.</h2><p>Every Game Pod party is shaped around your group, venue and celebration. Start with a concept and we’ll help tailor the details.</p><Link href="/packages" className="text-link">Explore package ideas →</Link></div><div className="concept-stack">{packages.map(([name, label, copy]) => <article key={name}><p>{label}</p><h3>{name}</h3><span>{copy}</span></article>)}</div></div></section><section className="section"><div className="section-heading"><p className="eyebrow">FROM ENQUIRY TO GAME TIME</p><h2>Simple to arrange. Brilliant to experience.</h2></div><ol className="steps"><li><b>Tell us about your party</b><span>Share your date, postcode and birthday group.</span></li><li><b>Confirm the plan</b><span>We discuss the venue, setup and party format.</span></li><li><b>We bring the fun</b><span>Your Games Master gets everyone playing.</span></li></ol></section><section className="section section--surface"><div className="brand-showcase"><img src="/brand/game-pod-branding-set.png" alt="Game Pod Parties controller artwork" loading="lazy" /><div><p className="eyebrow">BIG MOMENTS, BUILT IN</p><h2>Your living room can level up.</h2><p>Whether it’s at home or in a suitable venue, the Game Pod atmosphere is designed to make the birthday group feel like they have entered their own gaming world.</p><Link href="/gaming-parties" className="text-link">Discover gaming parties →</Link></div></div></section><section className="section section--faq-preview"><div className="section-heading"><p className="eyebrow">QUICK QUESTIONS</p><h2>Need to know before you enquire?</h2></div><Faqs items={faqItems.slice(0, 3)} /><Link href="/faqs" className="text-link">Read all FAQs →</Link></section><Cta /></> }
function Parties() { return <><Hero eyebrow="BIRTHDAYS & CELEBRATIONS" title="Gaming parties that bring everyone into the game." copy="A memorable, hosted gaming experience for birthday groups — created around your space, your players and the way they love to play."><Link href="/contact" className="button button--primary">Start an enquiry</Link></Hero><section className="section"><div className="split-layout"><div><p className="eyebrow">THE GAME POD SETUP</p><h2>A real party experience, not just screens in a room.</h2><p>The Game Pod setup brings together PlayStation 5, Xbox Series S and Nintendo Switch, big-screen gaming, multiplayer challenges, comfortable floor seating and a host who keeps the energy moving.</p></div><ul className="check-list"><li>PlayStation 5, Xbox Series S and Nintendo Switch for a choice of major gaming platforms.</li><li>Four displays using duplicated console outputs, plus a projector and screen.</li><li>Multiplayer controllers, beanbags and seat cushions for a comfortable play zone.</li><li>Games, challenges and tournament-style moments led by a Games Master.</li><li>One VR headset may be included, subject to final package confirmation.</li></ul></div></section><section className="section section--surface"><Cards items={[["01", "Designed for shared play", "We focus on sociable multiplayer moments, friendly competition and keeping the group involved."], ["02", "Hosted with care", "Your Games Master helps organise the flow, adapt games and keep the celebration feeling special."], ["03", "A space that works", "The gaming tent usually needs around 4m by 7m. Smaller spaces may work too, and our extension leads reach up to 50m from the house."]]} /></section><Cta /></> }
function Packages() { return <><Hero eyebrow="PACKAGES & PRICING" title="Choose your player count. Build your party." copy="Standard package prices are shown below. From 1 December 2026 to 28 February 2027, weekday parties receive a 20% launch promotion automatically." /><section className="section"><div className="package-grid">{PARTY_PACKAGES.map((partyPackage) => <article className={partyPackage.availableAtLaunch ? 'package-card' : 'package-card package-card--soon'} key={partyPackage.id}><p>{partyPackage.availableAtLaunch ? 'Available at launch' : 'Coming soon'}</p><h2>{partyPackage.label}</h2><div className="package-price"><strong>{formatPrice(partyPackage.standardPrice)}</strong><span>Standard price · {PARTY_DURATION_MINUTES}-minute party</span></div><p>{partyPackage.availableAtLaunch ? 'Available to enquire about now, subject to date, venue and setup confirmation.' : 'We are planning for larger groups. You can send an enquiry to register your interest.'}</p><ul><li>PlayStation 5, Xbox Series S and Nintendo Switch</li><li>Four gaming displays plus projector and screen</li><li>Controllers for multiplayer gaming</li><li>Beanbags and seat cushions</li><li>Games Master support</li><li>Indoor or outdoor setup preference</li><li>VR headset available by arrangement</li></ul><Link href="/build-your-party" className="button button--ghost">{partyPackage.availableAtLaunch ? 'Build this party' : 'Register interest'}</Link></article>)}</div><p className="fine-print">Every package includes the gaming equipment and comfort setup listed above. Equipment quantities and the final layout are arranged to suit the selected player count and venue. Weekday launch promotion: 20% off standard prices for eligible Monday–Friday parties from 1 December 2026 to 28 February 2027 inclusive. Saturday and Sunday use the standard price.</p></section><Cta /></> }
function Experience() {
  const consoles = [
    ["PS5", "PlayStation 5", "Big-screen favourites, competitive play and the latest PlayStation experiences."],
    ["XBOX", "Xbox Series S", "Fast, responsive gaming with a great range of multiplayer titles."],
    ["SWITCH", "Nintendo Switch", "Nintendo favourites and accessible games that bring everyone together."],
  ]
  const extras = [
    ["01", "Four gaming displays", "Four screens help keep the action visible and give players more ways to get involved."],
    ["02", "Projector and screen", "A dedicated projector and screen add another big-screen focal point to the party setup."],
    ["03", "VR gaming", "A VR headset adds an immersive option to the experience, with suitability confirmed for each party."],
    ["04", "Games Master", "A friendly host helps organise games, challenges and tournament-style moments."],
    ["05", "Controllers and comfort", "Controllers, beanbags and seat cushions help create a relaxed, sociable gaming zone."],
    ["06", "Comfort in colder weather", "If colder weather is forecast, we will provide a portable heater to help keep the gaming tent warm and comfortable."],
  ]

  return <>
    <Hero
      eyebrow="INSIDE THE POD"
      title="A gaming setup made for birthday energy."
      copy="From the latest consoles to big-screen play, we bring the kit, the atmosphere and a friendly Games Master to make game day memorable."
      className="page-hero--experience"
    />
    <section className="section experience-equipment">
      <div className="section-heading">
        <p className="eyebrow">PICK YOUR PLATFORM</p>
        <h2>Three major consoles. Loads of ways to play.</h2>
        <p>Our setup brings together PlayStation, Xbox and Nintendo, so players can enjoy a mix of familiar favourites and new challenges.</p>
      </div>
      <div className="console-grid">
        {consoles.map(([mark, name, copy]) => <article className="console-card" key={name}>
          <span className="console-card__mark">{mark}</span>
          <div><h3>{name}</h3><p>{copy}</p></div>
        </article>)}
      </div>
      <figure className="experience-image"><img src="/images/game-pod-interior.png" alt="Game Pod gaming lounge with screens, controllers and floor seating" /></figure>
    </section>
    <section className="section section--surface experience-display">
      <div className="section-heading">
        <p className="eyebrow">MORE WAYS TO SEE THE ACTION</p>
        <h2>Big-screen gaming, with room for everyone.</h2>
        <p>Alongside our four-display setup, we also bring a projector and screen for an additional big-screen experience.</p>
      </div>
      <div className="experience-feature-grid">
        {extras.map(([number, title, copy]) => <article className="experience-feature" key={title}>
          <span>{number}</span><h3>{title}</h3><p>{copy}</p>
        </article>)}
      </div>
    </section>
    <section className="section">
      <div className="split-layout">
        <div><p className="eyebrow">A PARTY THAT FITS YOUR GROUP</p><h2>We’ll help choose the right games and setup.</h2></div>
        <p>Tell us the ages, player numbers and favourite games when you enquire. We’ll discuss the best way to use the consoles, displays and projector for your venue and party format.</p>
      </div>
    </section>
    <Cta />
  </>
}

function How() { const steps = [["Tell us about your party", "Share your preferred date, postcode, player count and approximate age range."], ["Confirm your date and location", "We discuss your venue, practical setup requirements and the party format."], ["We arrive and set up", "On the day, we create the gaming zone and get everything ready to play."], ["Your Games Master gets everyone playing", "Games, challenges and tournament moments keep the group involved."], ["Enjoy the celebration", "You get to be part of the party while the games keep flowing."]]; return <><Hero eyebrow="HOW IT WORKS" title="From first message to game time." copy="The aim is a simple journey for parents and a big, memorable day for players." /><section className="section"><ol className="timeline">{steps.map(([title, copy], index) => <li key={title}><span>{String(index + 1).padStart(2, '0')}</span><div><h2>{title}</h2><p>{copy}</p></div></li>)}</ol></section><Cta /></> }
function Faqs({ items = faqItems }: { items?: string[][] }) { return <div className="faq-list">{items.map(([question, answer]) => <details key={question}><summary>{question}<b>+</b></summary><p>{answer}</p></details>)}</div> }
function FaqPage() { return <><Hero eyebrow="QUESTIONS, ANSWERED" title="The helpful details before game day." copy="We are building the party service carefully, so where a policy or setup detail is still being confirmed, we will say so honestly." /><section className="section"><Faqs /></section><Cta /></> }
type SavedPartyConfig = { date: string; guests: number; setup: 'Outdoor Game Pod' | 'Indoor Gaming Setup'; vr: boolean; packageLabel: string; standardPrice: number; finalPrice: number; saving: number; promotionApplies: boolean; availableAtLaunch: boolean; postcode?: string; drivingMiles?: number; fuelSurcharge?: number; estimatedTotal?: number }
type PostcodeCheckStatus = 'empty' | 'checking' | 'exempt' | 'surcharge' | 'outside-range' | 'error'
const FUEL_SURCHARGE = 15

// Postcodes.io returns the official local-authority district for each postcode.
// Greater London boroughs and the City of London are surcharge-exempt.
// Slough is also exempt as a nearby West London service-area exception.
const SURCHARGE_EXEMPT_DISTRICTS = new Set([
  'Barking and Dagenham',
  'Barnet',
  'Bexley',
  'Brent',
  'Bromley',
  'Camden',
  'City of London',
  'Croydon',
  'Ealing',
  'Enfield',
  'Greenwich',
  'Hackney',
  'Hammersmith and Fulham',
  'Haringey',
  'Harrow',
  'Havering',
  'Hillingdon',
  'Hounslow',
  'Islington',
  'Kensington and Chelsea',
  'Kingston upon Thames',
  'Lambeth',
  'Lewisham',
  'Merton',
  'Newham',
  'Redbridge',
  'Richmond upon Thames',
  'Southwark',
  'Sutton',
  'Tower Hamlets',
  'Waltham Forest',
  'Wandsworth',
  'Westminster',
  'Slough',
])

async function checkPostcodeForTravelSurcharge(postcode: string): Promise<{ surchargeApplies: boolean; drivingMiles: number; withinServiceArea: boolean }> {
  const response = await fetch('https://api.postcodes.io/postcodes/' + encodeURIComponent(postcode.trim()))
  if (!response.ok) throw new Error('Please enter a valid UK postcode')
  const payload = await response.json()
  const result = payload.result as { admin_district?: string | null } | null
  if (payload.status !== 200 || !result || typeof result.admin_district !== 'string' || !result.admin_district.trim()) {
    throw new Error("The postcode local authority could not be identified")
  }

  const distanceResponse = await fetch('/api/check-travel-distance', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ postcode: postcode.trim().toUpperCase() }),
  })
  const distancePayload = await distanceResponse.json() as { drivingMiles?: number; withinServiceArea?: boolean; error?: string }
  if (!distanceResponse.ok || typeof distancePayload.drivingMiles !== 'number' || typeof distancePayload.withinServiceArea !== 'boolean') {
    throw new Error(distancePayload.error || 'We could not calculate the driving distance. Please try again.')
  }

  return {
    surchargeApplies: !SURCHARGE_EXEMPT_DISTRICTS.has(result.admin_district),
    drivingMiles: distancePayload.drivingMiles,
    withinServiceArea: distancePayload.withinServiceArea,
  }
}
function readSavedPartyConfig(): SavedPartyConfig | null { try { const saved = sessionStorage.getItem('gamePodPartyConfig'); return saved ? JSON.parse(saved) as SavedPartyConfig : null } catch { return null } }
function Builder() {
  const [date, setDate] = useState('')
  const [guests, setGuests] = useState(5)
  const [setup, setSetup] = useState<'Outdoor Game Pod' | 'Indoor Gaming Setup'>('Outdoor Game Pod')
  const [vr, setVr] = useState(false)
  const [postcode, setPostcode] = useState('')
  const [postcodeStatus, setPostcodeStatus] = useState<PostcodeCheckStatus>('empty')
  const [postcodeError, setPostcodeError] = useState('')
  const pricing = calculatePartyPricing(date, guests)
  const postcodeReady = postcodeStatus === 'exempt' || postcodeStatus === 'surcharge'
  const [drivingMiles, setDrivingMiles] = useState<number | null>(null)
  const fuelSurcharge = postcodeStatus === 'surcharge' ? FUEL_SURCHARGE : 0
  const estimatedTotal = pricing ? pricing.finalPrice + fuelSurcharge : 0

  useEffect(() => {
    const trimmedPostcode = postcode.trim()
    if (!trimmedPostcode) { setPostcodeStatus('empty'); setPostcodeError(''); setDrivingMiles(null); return }
    setPostcodeStatus('checking')
    setDrivingMiles(null)
    let active = true
    const timer = window.setTimeout(async () => {
      setPostcodeError('')
      try {
        const result = await checkPostcodeForTravelSurcharge(trimmedPostcode)
        if (active) {
          setDrivingMiles(result.drivingMiles)
          setPostcodeStatus(!result.withinServiceArea ? 'outside-range' : result.surchargeApplies ? 'surcharge' : 'exempt')
        }
      } catch (error) {
        if (active) {
          setPostcodeStatus('error')
          setPostcodeError(error instanceof Error ? error.message : 'We could not check that postcode. Please try again.')
        }
      }
    }, 500)
    return () => { active = false; window.clearTimeout(timer) }
  }, [postcode])

  const continueToEnquiry = () => {
    if (!pricing || !postcodeReady) return
    const config: SavedPartyConfig = {
      date, guests, setup, vr, postcode: postcode.trim().toUpperCase(), drivingMiles: drivingMiles ?? undefined,
      packageLabel: pricing.partyPackage.label, standardPrice: pricing.standardPrice,
      finalPrice: pricing.finalPrice, saving: pricing.saving, promotionApplies: pricing.promotionApplies,
      availableAtLaunch: pricing.partyPackage.availableAtLaunch, fuelSurcharge, estimatedTotal,
    }
    sessionStorage.setItem('gamePodPartyConfig', JSON.stringify(config))
    sessionStorage.setItem('gamePodEnquirySource', 'party_builder')
    go('/contact#enquiry-form')
  }

  return <>
    <section className="builder-hero"><p className="eyebrow">BUILD YOUR OWN PARTY</p><h1>Build Your Own <span>Game Pod Party</span></h1><p>Choose your party setup, tell us how many guests are playing and we’ll put together your Game Pod experience.</p><p className="promotion-banner">20% weekday launch promotion: eligible Monday–Friday parties from 1 December 2026 to {WEEKDAY_LAUNCH_PROMOTION.endDateLabel}.</p></section>
    <section className="builder-layout">
      <div className="builder-controls">
        <p className="builder-intro">Your party, your setup. Choose how you want us to bring the gaming experience to you.</p>
        <fieldset><legend>1. Preferred party date</legend><label className="builder-date">Party date<input type="date" value={date} min="2026-12-01" onChange={(event) => setDate(event.target.value)} /></label></fieldset>
        <fieldset><legend>2. Number of children</legend><div className="guest-grid">{Array.from({ length: 20 }, (_, index) => index + 1).map((number) => <button type="button" key={number} className={number === guests ? 'selected' : ''} onClick={() => setGuests(number)} aria-pressed={number === guests}>{number}</button>)}</div><p className="selection-help">{pricing?.partyPackage.label ?? 'Choose up to 20 players'}. Packages for 15 and 20 players are coming soon.</p></fieldset>
        <fieldset><legend>3. Choose your setup</legend><div className="setup-grid"><button type="button" className={setup === 'Outdoor Game Pod' ? 'setup-card selected' : 'setup-card'} onClick={() => setSetup('Outdoor Game Pod')} aria-pressed={setup === 'Outdoor Game Pod'}><img src="/images/game-pod-garden-tent.webp" alt="Neon Game Pod tent in a garden" /><strong>Outdoor Game Pod</strong><span>Our branded gaming tent creates a dedicated gaming space in a suitable garden or outdoor area.</span></button><button type="button" className={setup === 'Indoor Gaming Setup' ? 'setup-card selected' : 'setup-card'} onClick={() => setSetup('Indoor Gaming Setup')} aria-pressed={setup === 'Indoor Gaming Setup'}><img src="/images/game-pod-gaming-lounge.webp" alt="Portable indoor Game Pod gaming setup" /><strong>Indoor Gaming Setup</strong><span>A portable event setup for suitable homes, halls and hired venues.</span></button></div></fieldset>
        <fieldset><legend>4. Interested in adding a VR experience?</legend><div className="choice-row"><button type="button" className={vr ? 'selected' : ''} onClick={() => setVr(true)} aria-pressed={vr}>Yes, I’m interested in VR</button><button type="button" className={!vr ? 'selected' : ''} onClick={() => setVr(false)} aria-pressed={!vr}>No, standard gaming is fine</button></div><p className="selection-help">VR availability and suitability are subject to confirmation.</p></fieldset>
        <fieldset><legend>5. Party venue postcode</legend><label className="builder-date">Venue postcode<input type="text" value={postcode} onChange={(event) => setPostcode(event.target.value)} autoComplete="postal-code" placeholder="For example, TW3 1AA" aria-describedby="postcode-status" /></label><p className="postcode-status" id="postcode-status" aria-live="polite">{postcodeStatus === 'empty' && 'Enter the venue postcode to check whether it is within our 60-mile driving service area.'}{postcodeStatus === 'checking' && 'Checking the postcode and calculating the driving distance from TW7 4QY…'}{postcodeStatus === 'exempt' && `Within our 60-mile service area (approximately ${drivingMiles} driving miles). No fuel surcharge applies.`}{postcodeStatus === 'surcharge' && `Within our 60-mile service area (approximately ${drivingMiles} driving miles). A flat £15 fuel surcharge applies.`}{postcodeStatus === 'outside-range' && `Sorry, this venue is approximately ${drivingMiles} driving miles from TW7 4QY. Our maximum service distance is 60 driving miles, so this postcode cannot proceed to enquiry.`}{postcodeStatus === 'error' && postcodeError}</p><small className="postcode-data-note">Postcodes are checked using postcodes.io. Driving distance is calculated using Google Maps Routes API from TW7 4QY. The maximum service distance is 60 driving miles.</small></fieldset>
        <div className="included-list"><h2>Equipment included with your party</h2><ul className="equipment-included-list"><li><strong>Gaming consoles</strong><span>PlayStation 5, Xbox Series S and Nintendo Switch</span></li><li><strong>Screens</strong><span>Four gaming displays, plus a projector and screen</span></li><li><strong>Controllers</strong><span>Multiplayer controllers for the group</span></li><li><strong>Comfort</strong><span>Beanbags and seat cushions</span></li><li><strong>Hosted experience</strong><span>A dedicated Games Master to run games and challenges</span></li><li><strong>VR</strong><span>One VR headset, available by arrangement and subject to suitability</span></li><li><strong>Cold-weather comfort</strong><span>If colder weather is forecast, we will provide a portable heater to help keep the gaming tent warm and comfortable.</span></li></ul><p>The outdoor arrangement includes the gaming tent; the indoor arrangement is a portable event setup. Equipment quantities and layout are tailored to the selected player count and venue.</p></div>
      </div>
      <aside className="party-summary"><p className="eyebrow">YOUR GAME POD PARTY</p><dl><div><dt>Date</dt><dd>{date ? new Date(date + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : 'Choose a date'}</dd></div><div><dt>Guests</dt><dd>{guests} children · {pricing?.partyPackage.label}</dd></div><div><dt>Setup</dt><dd>{setup}</dd></div><div><dt>VR</dt><dd>{vr ? 'Interested' : 'Standard gaming'}</dd></div><div><dt>Venue postcode</dt><dd>{postcode.trim() ? postcode.trim().toUpperCase() : 'Enter postcode'}</dd></div><div><dt>Duration</dt><dd>{PARTY_DURATION_MINUTES} minutes</dd></div></dl>
        {pricing && <div className="price-summary"><span>{pricing.partyPackage.availableAtLaunch ? 'Estimated party price' : 'Coming soon — register interest'}</span>{pricing.promotionApplies && <><s>{formatPrice(pricing.standardPrice)}</s><em>Save {formatPrice(pricing.saving)} · weekday launch promotion</em></>}{postcodeStatus === 'surcharge' && <div className="price-summary__surcharge"><span>Fuel surcharge</span><strong>{formatPrice(FUEL_SURCHARGE)}</strong></div>}{postcodeStatus === 'exempt' && <div className="price-summary__surcharge"><span>Fuel surcharge</span><strong>{formatPrice(0)}</strong></div>}<strong>{postcodeReady ? formatPrice(estimatedTotal) : formatPrice(pricing.finalPrice)}</strong><small>{pricing.promotionApplies ? 'Promotion applied' : date ? 'Standard price' : ''}{postcodeReady ? ' · ' + (fuelSurcharge ? 'includes fuel surcharge' : 'no fuel surcharge') : ''}</small></div>}
        {!date && <p className="price-prompt">Choose your party date to see your price.</p>}{postcodeStatus === 'outside-range' && <p className="price-prompt">This venue is outside our 60-mile service area, so the online enquiry cannot continue.</p>}{!postcodeReady && postcodeStatus !== 'outside-range' && <p className="price-prompt">Enter a valid venue postcode to confirm your estimated total.</p>}<button type="button" className="button button--primary" onClick={continueToEnquiry} disabled={!date || !postcodeReady}>{pricing?.partyPackage.availableAtLaunch ? 'Continue to Enquiry' : 'Register interest'}</button><p className="enquiry-note">Your selections are an enquiry only. Once we agree the details and total price, a £99 booking fee is payable by bank transfer. This is deducted from your total party price. Your booking is confirmed when we receive the fee and send written confirmation.</p>
      </aside>
    </section>
  </>
}
function Contact() {
  const [config] = useState<SavedPartyConfig | null>(() => readSavedPartyConfig())
  const [enquirySource] = useState<'contact_form' | 'party_builder'>(() => {
    const source = sessionStorage.getItem('gamePodEnquirySource')
    if (source === 'party_builder') {
      sessionStorage.removeItem('gamePodEnquirySource')
      return 'party_builder'
    }
    return 'contact_form'
  })
  const [postcodeMessage, setPostcodeMessage] = useState('')
  const [checkingPostcode, setCheckingPostcode] = useState(false)

  const createMail = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const postcode = String(data.get('postcode') ?? '').trim()

    setCheckingPostcode(true)
    setPostcodeMessage('Checking that your venue is within our 60-mile driving service area…')

    let postcodeResult: Awaited<ReturnType<typeof checkPostcodeForTravelSurcharge>>
    try {
      postcodeResult = await checkPostcodeForTravelSurcharge(postcode)
    } catch (error) {
      setPostcodeMessage(error instanceof Error ? error.message : 'We could not check that postcode. Please try again.')
      setCheckingPostcode(false)
      return
    }

    if (!postcodeResult.withinServiceArea) {
      setPostcodeMessage(`Sorry, this venue is approximately ${postcodeResult.drivingMiles} driving miles from TW7 4QY. Our maximum service distance is 60 driving miles, so we cannot accept an online enquiry for this postcode.`)
      setCheckingPostcode(false)
      return
    }

    const fuelSurcharge = postcodeResult.surchargeApplies ? FUEL_SURCHARGE : 0
    const customerFields = [
      ['Parent/guardian name', 'parentName'],
      ['Email', 'email'],
      ['Telephone', 'telephone'],
      ['Preferred party date', 'partyDate'],
      ['Postcode', 'postcode'],
      ['Number of children', 'childrenCount'],
      ['Approximate age range', 'ageRange'],
      ['Additional information', 'details'],
    ]
    const customerDetails = customerFields
      .map(([label, name]) => label + ': ' + (data.get(name) || 'Not provided'))
      .join('\n')

    const configuration = config
      ? 'GAME POD PARTIES – PARTY CONFIGURATION\nParty date: ' + config.date +
        '\nNumber of guests: ' + config.guests +
        '\nSelected package: ' + config.packageLabel +
        (config.availableAtLaunch ? '' : ' (Coming Soon — interest enquiry)') +
        '\nSetup preference: ' + config.setup +
        '\nVR interest: ' + (config.vr ? 'Interested' : 'Standard gaming') +
        '\nParty duration: ' + PARTY_DURATION_MINUTES + ' minutes' +
        '\nStandard package price: ' + formatPrice(config.standardPrice) +
        '\nPromotion: ' + (config.promotionApplies ? '20% weekday launch promotion (saving ' + formatPrice(config.saving) + ')' : 'Not applicable') +
        '\n\n' : ''

    const serviceAreaDetails =
      'SERVICE AREA CHECK\nVenue postcode: ' + postcode.toUpperCase() +
      '\nDriving distance from TW7 4QY: approximately ' + postcodeResult.drivingMiles + ' miles' +
      '\nFuel surcharge: ' + formatPrice(fuelSurcharge) +
      (config ? '\nUpdated estimated total: ' + formatPrice(config.finalPrice + fuelSurcharge) : '') +
      '\n\n'

    setPostcodeMessage('Postcode confirmed: approximately ' + postcodeResult.drivingMiles + ' driving miles from TW7 4QY. ' +
      (fuelSurcharge ? 'A £15 fuel surcharge applies.' : 'No fuel surcharge applies.') +
      ' Opening your email app…')

    // Record enquiry intent only when the visitor has consented to analytics.
    try {
      const consent = JSON.parse(localStorage.getItem('gamePodCookieConsent') || 'null') as { analytics?: boolean } | null
      if (consent?.analytics === true) {
        window.dataLayer = window.dataLayer || []
        window.dataLayer.push({
          event: 'email_enquiry_opened',
          enquiry_source: enquirySource,
        })
      }
    } catch {
      // Analytics must never prevent the enquiry email from opening.
    }

    window.location.href =
      'mailto:hello@gamepodparties.co.uk?subject=' +
      encodeURIComponent('Game Pod Parties availability enquiry') +
      '&body=' +
      encodeURIComponent(configuration + serviceAreaDetails + 'CUSTOMER DETAILS\n' + customerDetails + '\n\nThis is an enquiry only. Availability and final details require confirmation.')

    setCheckingPostcode(false)
  }

  return <><Hero eyebrow="CONTACT & ENQUIRIES" title="Tell us about the party you have in mind." copy="An enquiry is the best first step. Share a few details and we will discuss availability, setup and a party format that works for your group." /><section className="section"><div className="contact-layout"><div><p className="eyebrow">GAME POD PARTIES</p><h2>West London & surrounding areas.</h2><p>We are currently taking enquiries for mobile gaming parties at homes and suitable venues within 60 driving miles of TW7 4QY, subject to availability and venue suitability.</p><a className="contact-email" href="mailto:info@gamepodparties.co.uk">info@gamepodparties.co.uk</a>{config && <div className="config-transfer"><strong>Your party selections are ready</strong><span>{config.packageLabel} · {formatPrice(config.estimatedTotal ?? config.finalPrice + (config.fuelSurcharge ?? 0))}{config.promotionApplies ? ' after weekday promotion' : ''}{config.fuelSurcharge ? ' including travel surcharge' : ''}</span></div>}<p className="fine-print">Submitting this form opens your email app with the details added. It is an enquiry, not a confirmed booking.</p></div><form id="enquiry-form" className="enquiry-form" onSubmit={createMail}><label>Parent/guardian name<input required name="parentName" autoComplete="name" /></label><label>Email address<input required type="email" name="email" autoComplete="email" /></label><label>Telephone<input required type="tel" name="telephone" autoComplete="tel" /></label><label>Preferred party date<input type="date" name="partyDate" required defaultValue={config?.date} /></label><label>Postcode<input required name="postcode" autoComplete="postal-code" defaultValue={config?.postcode} onChange={() => setPostcodeMessage('')} /></label><label>Number of children<input required type="number" min="1" max="20" name="childrenCount" defaultValue={config?.guests} /></label><label>Approximate age range<input required name="ageRange" placeholder="For example, ages 8–10" /></label><label className="form-full">Additional information<textarea name="details" rows={5} defaultValue={config ? 'Party setup: ' + config.setup + '\nVR interest: ' + (config.vr ? 'Yes' : 'No') + '\nSelected package: ' + config.packageLabel : ''} placeholder="Tell us about your venue, games or anything else we should know." /></label>{config?.postcode && <p className="fine-print form-full">The fuel surcharge estimate is recalculated using the postcode entered above before the email is prepared.</p>}{postcodeMessage && <p className="postcode-status form-full" role="status" aria-live="polite">{postcodeMessage}</p>}<button className="button button--primary" type="submit" disabled={checkingPostcode}>{checkingPostcode ? 'Checking postcode…' : 'Create email enquiry'}</button></form></div></section></>
}
function LegalPageLayout({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro: string; children: ReactNode }) {
  return <><Hero eyebrow={eyebrow} title={title} copy={intro} /><article className="section legal-content">{children}</article></>
}
function TermsOfUse() {
  return <LegalPageLayout eyebrow="THE IMPORTANT DETAILS" title="Terms of Use" intro="These terms explain the rules for using the Game Pod Parties website and making an enquiry about a party. Please read them before using the site.">
    <p><strong>Last updated: 29 November 2026</strong></p>
    <h2>1. About us</h2>
    <p>Game Pod Parties is a trading name of CYPH1 LTD, a company registered in England and Wales (company number 17455968). Our registered office is Unit 171614, PO Box 7169, Poole, BH15 9EL, United Kingdom. References to “we”, “us” and “our” mean CYPH1 LTD trading as Game Pod Parties.</p>
    <h2>2. Using this website</h2>
    <p>You may use this website for lawful purposes and to find out about our mobile gaming party services. You must not misuse the site, attempt unauthorised access, interfere with its operation or use its content in a way that infringes another person's rights.</p>
    <h2>3. Website information and availability</h2>
    <p>We aim to keep descriptions, package information and prices accurate and up to date. Website content is provided for general information and may change. Equipment, games, party formats, dates and service areas are subject to availability and suitability for the specific venue and group. Images and descriptions are illustrative and the final setup may vary.</p>
    <h2>4. Enquiries, booking fee and confirmation</h2>
    <p>Submitting the party builder or contact form, or emailing us, is an enquiry only. It does not reserve a date or create a booking. We will first check availability and agree the party details, venue arrangements and total price with you.</p>
    <p>Once those details have been agreed, we will request a £99 booking fee, payable by bank transfer using the payment details we provide directly to you. The £99 booking fee is deducted from the total party price; it is not an additional charge. Please do not send payment until we have provided the payment instructions.</p>
    <p>Your booking is confirmed only after we have received the £99 booking fee and sent you written booking confirmation. The confirmation will state the agreed party details, total price, booking fee received and remaining balance, together with the date by which the balance must be paid. An enquiry or payment made without our written confirmation does not itself constitute confirmation of a booking.</p>
    <h2>5. Prices and travel charges</h2>
    <p>Any price shown by the party builder is an estimate based on the information entered. We currently accept enquiries for venues within 60 driving miles of our base postcode, TW7 4QY, subject to availability and venue suitability. Venues beyond 60 driving miles are outside our service area and cannot proceed through the online party enquiry builder. A £15 travel surcharge applies to eligible venues within the 60-mile service area that are outside the 32 Greater London boroughs, the City of London and Slough. We will confirm the final price, venue arrangements and any applicable charges before requesting the booking fee. No payment is taken through this website.</p>
    <h2>6. Party arrangements and responsibilities</h2>
    <p>Before accepting a booking, we will discuss the venue, access, space, power, equipment, group size and party format. The customer arranging the event must provide accurate information and ensure that the venue is suitable and that we can safely access and use the agreed area.</p>
    <p>A parent or guardian remains responsible for the children attending, including their welfare, behaviour and any supervision required. Our Games Master supports and hosts the gaming activities; this does not transfer parental or guardian responsibility to us. Parents or guardians should tell us in advance about relevant age ranges, accessibility needs and any other considerations that may affect the suitability of games or equipment.</p>
    <h2>7. Games, equipment and suitability</h2>
    <p>Games and equipment are subject to availability, age ratings, manufacturer guidance and suitability for the group. We may suggest an alternative game or equipment arrangement where necessary. Any VR use is subject to separate suitability and safety checks and may not be appropriate for every participant.</p>
    <h2>8. Customer cancellations and rescheduling</h2>
    <p>If you need to cancel, please notify Game Pod Parties in writing as soon as possible. The following cancellation charges are calculated against the total agreed party price:</p>
    <ul>
      <li><strong>More than 7 days before the event:</strong> a full refund of payments made, including the £99 booking fee.</li>
      <li><strong>Between 48 hours and 7 days before the event:</strong> a cancellation charge of 50% of the total booking price.</li>
      <li><strong>Between 12 and 48 hours before the event:</strong> a cancellation charge of between 50% and 100% of the total booking price, depending on the circumstances.</li>
      <li><strong>Less than 12 hours before the event:</strong> a cancellation charge of up to 100% of the total booking price.</li>
    </ul>
    <p>The £99 booking fee forms part of the total party price and will be taken into account when calculating any cancellation charge; it is not charged in addition. If payments already made exceed the applicable cancellation charge, we will refund the difference. If the applicable charge exceeds the amount paid, the outstanding amount may remain payable.</p>
    <p>In exceptional circumstances, or where a cancellation does not fall clearly within the timeframes above, we may consider the circumstances individually and apply a reasonable charge reflecting costs already incurred and losses directly resulting from the cancellation. We will take account of costs saved and whether the date can be rebooked, and explain any charge to you.</p>
    <p>Requests to reschedule are subject to availability and must be agreed with us in writing. We will make reasonable efforts to accommodate a change of date. Any revised date and any effect on the price or booking arrangements will be confirmed in writing.</p>
    <p>Weather-related arrangements will be discussed with you before the booking is accepted. If weather conditions make the agreed setup unsafe or impractical, please contact us promptly so that we can discuss available alternatives.</p>
    <h2>9. Intellectual property</h2>
    <p>Unless stated otherwise, the website's text, branding, graphics and other content belong to us or are used with permission. You may view and print pages for personal, non-commercial use. You must not reproduce, adapt or commercially exploit website content without our prior written permission.</p>
    <h2>10. Liability</h2>
    <p>Nothing in these terms excludes or limits liability where it would be unlawful to do so, including liability for death or personal injury caused by negligence, fraud or fraudulent misrepresentation, or any rights you have as a consumer that cannot legally be excluded. Any further terms relating to a confirmed event will be provided and agreed separately where applicable.</p>
    <h2>11. External services and links</h2>
    <p>This website may link to third-party websites or use third-party services. We do not control third-party sites and are not responsible for their content, availability or privacy practices. Their own terms and notices apply.</p>
    <h2>12. Changes to these terms</h2>
    <p>We may update these terms from time to time. The version published on this page applies to use of the website from its stated update date. Material booking terms will be confirmed separately before a booking is accepted.</p>
    <h2>13. Contact and governing law</h2>
    <p>For questions about these terms, email <a href="mailto:info@gamepodparties.co.uk">info@gamepodparties.co.uk</a>. These terms and any non-contractual disputes arising from them are governed by the law of England and Wales, and the courts of England and Wales will have jurisdiction, subject to any mandatory consumer rights.</p>
  </LegalPageLayout>
}
function PrivacyNotice() {
  return <LegalPageLayout eyebrow="YOUR INFORMATION" title="Privacy Notice" intro="This notice explains how CYPH1 LTD trading as Game Pod Parties collects and uses personal information when you visit our website or contact us about a party.">
    <p><strong>Last updated: 28 November 2026</strong></p>
    <h2>1. Who is responsible for your information?</h2>
    <p>The data controller is CYPH1 LTD, company number 17455968, registered in England and Wales, trading as Game Pod Parties. Registered office: Unit 171614, PO Box 7169, Poole, BH15 9EL, United Kingdom. You can contact us at <a href="mailto:info@gamepodparties.co.uk">info@gamepodparties.co.uk</a>.</p>
    <h2>2. Information we may collect</h2>
    <p>When you make an enquiry, we may collect the parent or guardian's name, email address, telephone number, preferred party date, venue postcode, number and approximate age range of children, party preferences and any additional information you choose to provide. Please do not include unnecessary sensitive or medical information in a website enquiry.</p>
    <p>When you browse the site, technical information such as device and browser details, pages viewed and cookie or consent choices may be processed. Our hosting and security services may also process technical logs needed to operate and protect the website.</p>
    <h2>3. How we use information and our lawful bases</h2>
    <ul>
      <li><strong>Responding to enquiries and taking steps at your request:</strong> to discuss availability, prepare an indicative party configuration and respond to your questions. Our lawful basis is taking steps at your request before entering into a contract and, where appropriate, our legitimate interests in managing enquiries.</li>
      <li><strong>Operating and protecting the website:</strong> to maintain security, troubleshoot errors and prevent misuse. Our lawful basis is our legitimate interests in running a secure service.</li>
      <li><strong>Website analytics:</strong> if you accept analytics cookies, we use Google Analytics 4 through Google Tag Manager to understand how visitors use the site and improve it. The lawful basis for optional analytics storage is your consent.</li>
      <li><strong>Legal obligations:</strong> where necessary to comply with applicable legal or regulatory requirements.</li>
    </ul>
    <h2>4. Enquiry form and email</h2>
    <p>The enquiry form currently prepares an email in your device's default email application; it does not submit information to a database on this website. You can review and send the email yourself. The message is addressed to hello@gamepodparties.co.uk. Once sent, your email provider and our email service provider will process the message under their own terms and privacy notices.</p>
    <h2>5. Postcode and driving-distance lookup</h2>
    <p>If you enter a venue postcode in the party builder, the website sends it to postcodes.io to identify the local authority, and to our server-side Google Maps Routes API integration to calculate the driving distance from our base postcode, TW7 4QY. We use these results to check whether the venue is within our 60-driving-mile service area and whether the £15 travel surcharge applies. The Google Maps API key is held securely on the server and is not sent to your browser. Please consult the privacy information provided by postcodes.io and Google for details of their own processing.</p>
    <h2>6. Cookies and analytics</h2>
    <p>Strictly necessary website functions may use browser storage to remember your cookie choice or your party-builder selections during your visit. Optional analytics are disabled by default. Google Analytics 4 is loaded through Google Tag Manager only after you choose to accept analytics. You can reject analytics or change your choice at any time using the Cookie settings control on the website.</p>
    <p>We do not use the website's analytics controls to enable advertising personalisation. Google may process analytics data in accordance with its own terms and privacy documentation.</p>
    <h2>7. Who we share information with</h2>
    <p>We may share information with service providers that help us host, secure and operate the website, provide postcode and driving-distance lookups, deliver analytics where you have consented, or provide email services. We do not sell personal information. We may also disclose information where required by law or to establish, exercise or defend legal claims.</p>
    <h2>8. International transfers</h2>
    <p>Some service providers may process information outside the United Kingdom. Where a restricted international transfer applies, we will rely on an appropriate lawful transfer mechanism and safeguards required by UK data protection law. Please refer to the relevant provider's privacy information for details of its processing locations and safeguards.</p>
    <h2>9. How long we keep information</h2>
    <p>We keep enquiry correspondence for only as long as reasonably necessary to respond, manage any resulting booking and deal with related queries or legal requirements. Technical logs and analytics information are retained according to the relevant service configuration and provider retention settings. We review information and delete or anonymise it when it is no longer needed.</p>
    <h2>10. Your data protection rights</h2>
    <p>Depending on the circumstances, you may have the right to request access to your personal information, correction, erasure, restriction or portability, or to object to processing. Where we rely on consent, you can withdraw it at any time; this does not affect processing already carried out. You also have the right to complain to the Information Commissioner's Office (ICO) at <a href="https://ico.org.uk/make-a-complaint/" target="_blank" rel="noreferrer">ico.org.uk</a>.</p>
    <h2>11. Children's information</h2>
    <p>Our enquiries are intended to be made by a parent or guardian, not by children. We ask the adult arranging the party to provide only the information about children that is reasonably needed to plan a suitable event.</p>
    <h2>12. Updates and contact</h2>
    <p>We may update this notice when our website or data practices change. For privacy questions or to exercise your rights, email <a href="mailto:info@gamepodparties.co.uk">info@gamepodparties.co.uk</a>.</p>
  </LegalPageLayout>
}
function Missing() { return <Hero eyebrow="404" title="That page has left the lobby." copy="The page you were looking for is not available. Let’s get you back to the Game Pod."><Link href="/" className="button button--primary">Return home</Link></Hero> }


export default function Site() {
  const [page, setPage] = useState<Page>(() =>
    getPage(window.location.pathname)
  );

  const [showBackToTop, setShowBackToTop] = useState(false);

  // Handle browser back and forward navigation
  useEffect(() => {
    const update = () => setPage(getPage(window.location.pathname));

    window.addEventListener('popstate', update);

    return () => window.removeEventListener('popstate', update);
  }, []);

  // Show the Back to Top button after scrolling
  useEffect(() => {
    const updateVisibility = () =>
      setShowBackToTop(window.scrollY > 420);

    updateVisibility();

    window.addEventListener('scroll', updateVisibility, {
      passive: true,
    });

    return () => window.removeEventListener('scroll', updateVisibility);
  }, []);

  // Scroll smoothly to the top, respecting reduced-motion preferences
  const backToTop = () => {
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  };

  // Update page SEO metadata and canonical URL
  useEffect(() => {
    const current = metadata[page];

    document.title = current.title;

    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', current.description);

    document
      .querySelector('meta[property="og:title"]')
      ?.setAttribute('content', current.title);

    document
      .querySelector('meta[property="og:description"]')
      ?.setAttribute('content', current.description);

    let canonical = document.querySelector(
      'link[rel="canonical"]'
    ) as HTMLLinkElement | null;

    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.append(canonical);
    }

    canonical.href = `https://gamepodparties.co.uk${window.location.pathname}`;
  }, [page]);

  // Map routes to their corresponding page components
  const pages: Record<Page, ReactNode> = {
    home: <Home />,
    parties: <Parties />,
    packages: <Packages />,
    builder: <Builder />,
    experience: <Experience />,
    how: <How />,
    faqs: <FaqPage />,
    contact: <Contact />,
    terms: <TermsOfUse />,
    privacy: <PrivacyNotice />,
    missing: <Missing />,
  };

  return (
    <>
      <Header page={page} />

      <main>{pages[page]}</main>

      <Footer
        openCookieSettings={() =>
          window.dispatchEvent(
            new Event('gamepod:open-cookie-settings')
          )
        }
      />

      <CookieConsent />

      {showBackToTop && (
        <button
          type="button"
          className="back-to-top"
          onClick={backToTop}
          aria-label="Back to top"
          title="Back to top"
        >
          <span
            className="back-to-top__arrow"
            aria-hidden="true"
          >
            ↑
          </span>

          <span
            className="back-to-top__label"
            aria-hidden="true"
          >
            TOP
          </span>
        </button>
      )}
    </>
  );
}
