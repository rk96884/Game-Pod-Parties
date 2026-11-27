const packageHighlights = [
  ['Big-screen gaming', 'A proper party setup with console gaming on large displays.'],
  ['Hosted by a Games Master', 'Someone on hand to set up, organise games and keep the fun moving.'],
  ['Made for celebrations', 'A memorable birthday party at home or a venue you choose.'],
]

function App() {
  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Game Pod Parties home">
          <img src="/brand/game-pod-parties-logo-v2.png" alt="Game Pod Parties" />
        </a>
        <nav aria-label="Primary navigation">
          <a href="#experience">The experience</a>
          <a href="#how-it-works">How it works</a>
          <a className="nav-button" href="#enquire">Check availability</a>
        </nav>
      </header>

      <section id="top" className="hero">
        <p className="eyebrow">WEST LONDON & BEYOND</p>
        <h1>Your party.<br /><span>Your game. Your pod.</span></h1>
        <p className="hero-copy">Big screens, brilliant games and a dedicated Games Master for a birthday they will keep talking about.</p>
        <div className="hero-actions">
          <a className="button button-primary" href="#enquire">Plan a party</a>
          <a className="button button-secondary" href="#experience">Explore the pod</a>
        </div>
        <div className="hero-orb" aria-hidden="true"><span>PLAY</span></div>
        <div className="arcade-status" aria-hidden="true"><i></i><span>PLAYER ONE READY</span></div>
      </section>

      <section id="experience" className="section experience">
        <p className="eyebrow">THE GAME POD EXPERIENCE</p>
        <h2>The fun comes to your door.</h2>
        <p className="section-intro">We bring the kit, set it up and run the games. You bring the birthday guests and the excitement.</p>
        <div className="feature-grid">
          {packageHighlights.map(([title, description], index) => (
            <article className="feature-card" key={title}>
              <span className="feature-number">0{index + 1}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
        <div className="brand-showcase">
          <img src="/brand/game-pod-branding-set.png" alt="Game Pod Parties gaming controller brand artwork" />
          <div>
            <p className="eyebrow">BUILT FOR BIG MOMENTS</p>
            <h3>The birthday party levels up.</h3>
            <p>Our bold, hosted gaming experience turns a living room or venue into a high-energy play zone — without the setup stress for you.</p>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="section how-it-works">
        <p className="eyebrow">SIMPLE FROM START TO FINISH</p>
        <h2>Ready, set, game.</h2>
        <ol>
          <li><b>Choose a date</b><span>Tell us your party date, location and guest numbers.</span></li>
          <li><b>We bring the party</b><span>Your Games Master arrives, sets up and gets everyone playing.</span></li>
          <li><b>Make birthday memories</b><span>Enjoy a high-energy gaming party without the setup stress.</span></li>
        </ol>
      </section>

      <section id="enquire" className="enquire">
        <p className="eyebrow">LET'S GET PLAYING</p>
        <h2>Planning a party?</h2>
        <p>Share your preferred date, location and number of players and we’ll come back to you with availability and options.</p>
        <a className="button button-primary" href="mailto:hello@gamepodparties.co.uk?subject=Party%20enquiry">Email your enquiry</a>
        <small>Contact details and online booking will be added before launch.</small>
      </section>

      <footer>© {new Date().getFullYear()} Game Pod Parties · West London & beyond</footer>
    </main>
  )
}

export default App
