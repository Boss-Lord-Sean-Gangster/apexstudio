import Experience from "@/components/Experience";
import { Tire, Gloves, Wheel, Visor } from "@/components/Art";

/* Page markup. Styles: app/globals.css · Behaviour: lib/apex.js (started by components/Experience.jsx) */

const PRODUCTS = [
  { id: "gp1", name: "GP-1 Carbon Helmet", cat: "helmets", label: "Helmet", price: 1290, img: "/products/helmet.jpg", swatches: ["#0E0E0E", "#D7261E", "#EFEAE2"], tag: "New" },
  { id: "bal", name: "Nomex Balaclava", cat: "suits", label: "Fireproof layer", price: 89, img: "/products/balaclava.jpg", swatches: ["#0E0E0E", "#6B6760"] },
  { id: "suit", name: "Stint Race Suit", cat: "suits", label: "Race suit", price: 1450, img: "/products/suit.jpg", swatches: ["#0E0E0E", "#244636", "#D7261E"], tag: "Best seller" },
  { id: "glv", name: "Grip Pro Gloves", cat: "gloves", label: "Gloves", price: 240, art: "gloves", swatches: ["#0E0E0E", "#D7261E"] },
  { id: "whl", name: "Sim Wheel S1", cat: "accessories", label: "Accessory", price: 690, art: "wheel", swatches: ["#0E0E0E"] },
  { id: "vsr", name: "Dark Tint Visor", cat: "accessories", label: "Visor", price: 160, art: "visor", swatches: ["#0E0E0E", "#5b1a14"] },
];

const art = { gloves: <Gloves />, wheel: <Wheel />, visor: <Visor /> };

export default function Page() {
  return (
    <>
      {/* Loader: five start lights fill while the photos download, then "lights out" */}
      <div className="loader" id="loader" aria-hidden="true">
        <div className="lights" id="lights">
          {Array.from({ length: 5 }, (_, i) => (
            <span className="light" key={i}><i /><i /></span>
          ))}
        </div>
        <div className="loader__row">
          <span className="loader__brand">Apex <em>Racing</em></span>
          <span className="loader__count"><span id="loader-num">0</span></span>
        </div>
        <div className="loader__bar"><i id="loader-bar"></i></div>
      </div>

      {/* Custom cursor (hidden on touch) */}
      <div className="cursor" aria-hidden="true"><i className="cursor__dot"></i><i className="cursor__ring"></i></div>

      {/* Top bar */}
      <header className="nav" id="nav">
        <a className="nav__brand" href="#top" aria-label="Apex Racing, back to top">Apex<em>Racing</em></a>
        <button className="pill nav__overview" id="menu-open" type="button" aria-expanded="false" aria-controls="menu">
          Overview <span className="burger" aria-hidden="true"><i></i><i></i></span>
        </button>
        <nav className="nav__links" aria-label="Main">
          <a href="#categories">Categories</a>
          <a href="#shop">Shop</a>
          <a href="#inside">Tech</a>
        </nav>
        <a className="pill nav__cart" href="#shop" id="cart" aria-label="Cart, 0 items">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14l-1.4 11.2a2 2 0 0 1-2 1.8H8.4a2 2 0 0 1-2-1.8z" /><path d="M9 7a3 3 0 0 1 6 0" /></svg>
          <b id="cart-count">0</b>
        </a>
        <a className="pill pill--dark nav__cta" href="#shop">Shop now</a>
      </header>

      {/* Full-screen menu */}
      <div className="menu" id="menu" role="dialog" aria-modal="true" aria-label="Site menu" hidden>
        <button className="pill menu__close" id="menu-close" type="button">Close <span aria-hidden="true">×</span></button>
        <ul className="menu__list">
          <li><a href="#top"><span>01</span>Home</a></li>
          <li><a href="#categories"><span>02</span>Categories</a></li>
          <li><a href="#shop"><span>03</span>Shop</a></li>
          <li><a href="#inside"><span>04</span>Inside the GP-1</a></li>
          <li><a href="#contact"><span>05</span>Team orders</a></li>
        </ul>
        <p className="menu__foot">support@apexracing.example</p>
      </div>

      <main id="top">

        {/* ============ HERO ============ */}
        <section className="hero" id="hero" aria-label="Apex Racing">
          <div className="hero__media" id="hero-media">
            <div className="hero__blob" aria-hidden="true"></div>
            <canvas className="hero__canvas" id="hero-canvas" aria-hidden="true"></canvas>

            {/* Fallback (no WebGL / reduced motion): two stacked images that crossfade */}
            <div className="hero__fallback" id="hero-fallback">
              <img className="fb-base" src="/driver-base.jpg" alt="A racing driver in a black fireproof balaclava and dark sunglasses" width={2752} height={1536} />
              <img className="fb-helmet" src="/driver-helmet.jpg" alt="The same driver wearing the GP-1 carbon racing helmet" width={2752} height={1536} />
            </div>

            <h1 className="hero__title" id="hero-title">Apex <em>Racing</em></h1>
          </div>

          <p className="hero__hint">Move over the driver · Scroll to shop</p>
          <a className="hero__tag" href="#shop">
            <span className="hero__tag-dot" aria-hidden="true"></span>
            <span><b>GP-1 Carbon</b> 1.25 kg · from $1,290</span>
          </a>
        </section>

        {/* ============ 1. INTRO ============ */}
        <section className="intro wrap" aria-label="About Apex Racing">
          <p className="intro__eyebrow">(Apex Racing)</p>
          <p className="intro__text" id="intro-text">Gear built for the <em>last tenth</em> — helmets, suits and accessories tested at race pace and made for drivers who <em>never lift.</em></p>
        </section>

        {/* ============ 2. CATEGORIES ============ */}
        <section className="services wrap" id="categories" aria-labelledby="cat-h">
          <div className="sec-head">
            <p className="eyebrow">(Categories)</p>
            <h2 id="cat-h" className="reveal-words">Shop by <em>discipline</em></h2>
          </div>
          <ul className="svc">
            {[
              ["01", <>Racing <em>helmets</em></>, "Carbon and composite shells, FIA-rated, fitted in 30 minutes.", "12 models"],
              ["02", <>Suits &amp; <em>layers</em></>, "Fire-resistant suits, balaclavas and underwear that breathe in the cockpit.", "18 pieces"],
              ["03", <>Gloves &amp; <em>boots</em></>, "Feel for the wheel and the pedals, with grip that lasts the season.", "14 pieces"],
              ["04", <>Accessories</>, "Visors, sim wheels, bags and the small things that save a race weekend.", "40+ items"],
            ].map(([n, t, d, c], i) => (
              <li className="svc__row" data-preview={i + 1} key={n}>
                <span className="svc__n">{n}</span>
                <h3 className="svc__t">{t}</h3>
                <p className="svc__d">{d} <span className="svc__c">{c}</span></p>
                <a className="svc__a" href="#shop" aria-label="Shop this category">→</a>
              </li>
            ))}
          </ul>
          <div className="svc-preview" id="svc-preview" aria-hidden="true">
            <div className="svc-preview__in">
              <div className="pv"><img src="/products/helmet.jpg" alt="" /></div>
              <div className="pv"><img src="/products/suit.jpg" alt="" /></div>
              <div className="pv pv--art"><Gloves /></div>
              <div className="pv pv--art"><Visor /></div>
            </div>
          </div>
        </section>

        {/* ============ 3. TIRE REVEAL (new season drop) ============ */}
        <section className="drop" id="drop" aria-labelledby="drop-h">
          <div className="drop__pin">
            <div className="drop__content">
              <div className="drop__text">
                <p className="eyebrow eyebrow--light">(New season drop)</p>
                <h2 id="drop-h">GP-1 <em>Carbon</em></h2>
                <p>1.25 kg pre-preg carbon shell, anti-fog dark visor and a Nomex lining that stays cool past lap 40.</p>
                <div className="drop__specs">
                  <span><b>1.25</b> kg</span><span><b>FIA</b> rated</span><span><b>5</b> sizes</span>
                </div>
                <a className="pill pill--red pill--big" href="#shop">Shop the GP-1 <span aria-hidden="true">→</span></a>
              </div>
              <div className="drop__img"><img src="/products/helmet.jpg" alt="GP-1 Carbon helmet" /></div>
              <div className="drop__tracks" aria-hidden="true"></div>
            </div>
            <div className="drop__cover" id="drop-cover" aria-hidden="true">
              <p className="drop__cover-t">Something new is <em>rolling in.</em></p>
            </div>
            <div className="drop__tire" id="drop-tire" aria-hidden="true">
              <div className="drop__smoke"><i /><i /><i /><i /></div>
              <Tire className="drop__wheel" />
            </div>
          </div>
        </section>

        {/* ============ 4. SHOP ============ */}
        <section className="work wrap" id="shop" aria-labelledby="shop-h">
          <div className="sec-head sec-head--row">
            <div>
              <p className="eyebrow">(Shop)</p>
              <h2 id="shop-h" className="reveal-words">Ready for <em>race day</em></h2>
            </div>
            <div className="chips" role="group" aria-label="Filter products">
              {[["all", "All"], ["helmets", "Helmets"], ["suits", "Suits"], ["gloves", "Gloves"], ["accessories", "Accessories"]].map(([k, l], i) => (
                <button key={k} type="button" className={"chip" + (i === 0 ? " is-on" : "")} data-filter={k} aria-pressed={i === 0 ? "true" : "false"}>{l}</button>
              ))}
            </div>
          </div>
          <div className="shop" id="shop-grid">
            {PRODUCTS.map((p) => (
              <article className="product" data-cat={p.cat} key={p.id}>
                <div className="product__img">
                  {p.img ? <img src={p.img} alt={p.name} loading="lazy" /> : <div className="product__art">{art[p.art]}</div>}
                  {p.tag && <span className="product__tag">{p.tag}</span>}
                </div>
                <div className="product__meta">
                  <div>
                    <h3>{p.name}</h3>
                    <span>{p.label}</span>
                  </div>
                  <b>${p.price.toLocaleString("en-US")}</b>
                </div>
                <div className="product__foot">
                  <span className="swatches" aria-label="Colours">
                    {p.swatches.map((c) => <i key={c} style={{ background: c }} />)}
                  </span>
                  <button className="pill pill--dark product__add" type="button" data-name={p.name}>Add to cart <span aria-hidden="true">+</span></button>
                </div>
              </article>
            ))}
          </div>
          <div className="view-pill" id="view-pill" aria-hidden="true">Quick view</div>
        </section>

        {/* ============ 5. SPEED BAND ============ */}
        <section className="speed wrap" aria-label="GP-1 in numbers">
          <div className="gauge" aria-hidden="true">
            <svg viewBox="0 0 240 140">
              <path className="gauge__track" d="M20 130 A100 100 0 0 1 220 130" />
              <path className="gauge__fill" id="gauge-fill" d="M20 130 A100 100 0 0 1 220 130" pathLength="1" />
              {Array.from({ length: 9 }, (_, i) => (
                <line key={i} x1="120" y1="38" x2="120" y2="48" transform={`rotate(${-90 + i * 22.5} 120 130)`} />
              ))}
              <line className="gauge__needle" id="gauge-needle" x1="120" y1="130" x2="120" y2="52" />
              <circle cx="120" cy="130" r="7" />
            </svg>
            <p className="gauge__val"><b id="gauge-num">0</b> km/h</p>
          </div>
          <div className="stats">
            <div className="stat"><b><span className="count" data-to="1.25" data-dec="2">0</span> kg</b><span>GP-1 shell weight</span></div>
            <div className="stat"><b><span className="count" data-to="48">0</span>h</b><span>Dispatch, worldwide</span></div>
            <div className="stat"><b><span className="count" data-to="30">0</span></b><span>Day free returns</span></div>
            <div className="stat"><b><span className="count" data-to="4.9" data-dec="1">0</span>/5</b><span>Driver rating</span></div>
          </div>
        </section>

        {/* ============ 6. INSIDE THE GP-1 (horizontal) ============ */}
        <section className="process" id="inside" aria-labelledby="inside-h">
          <div className="process__pin">
            <div className="process__head wrap">
              <p className="eyebrow">(Inside the GP-1)</p>
              <h2 id="inside-h" className="reveal-words">Engineered for <em>the apex</em></h2>
              <div className="lap" aria-hidden="true"><span>Lap progress</span><div className="lap__bar"><i id="lap-bar"></i></div><b id="lap-sector">S1</b></div>
            </div>
            <div className="process__track" id="process-track">
              <article className="step"><span className="step__n">S1</span><h3>Carbon shell</h3><p>Pre-preg carbon, autoclave cured.<br />Stiff where it matters, light everywhere else.</p></article>
              <article className="step"><span className="step__n">S2</span><h3>Anti-fog visor</h3><p>Double-layer polycarbonate with tear-off posts.<br />Clear vision from formation lap to flag.</p></article>
              <article className="step"><span className="step__n">S3</span><h3>Nomex lining</h3><p>Removable, washable and fire resistant.<br />Cool airflow through six vents.</p></article>
              <article className="step"><span className="step__n">S4</span><h3>Radio ready</h3><p>Pre-routed channels for earpieces and mic.<br />Talk to the pit wall without a fight.</p></article>
            </div>
          </div>
        </section>

        {/* ============ 7. TESTIMONIAL ============ */}
        <section className="quote wrap" aria-label="Driver review">
          <blockquote>
            <p className="reveal-words">“Lightest helmet I’ve raced in. After two hours in the car my neck still felt fresh for the last stint.”</p>
            <footer><b>Mara Lindqvist</b><span>Endurance driver, GT4</span></footer>
          </blockquote>
          <div className="marquee" aria-hidden="true">
            <div className="marquee__track">
              {Array.from({ length: 2 }, (_, k) => (
                <span className="marquee__set" key={k}>
                  <span>Free shipping over $500</span><span>30-day returns</span><span>Crash replacement</span><span>Team pricing</span><span>Expert fitting</span><span>48h dispatch</span>
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* ============ 8. TEAM ORDERS ============ */}
        <section className="contact wrap" id="contact" aria-labelledby="contact-h">
          <div className="contact__l">
            <h2 id="contact-h" className="contact__h reveal-words">Kitting out a <em>team?</em></h2>
            <p className="contact__p">Matching helmets, suits and gloves for the whole garage, with team pricing and custom liveries.</p>
            <a className="pill pill--red pill--big" href="#form">Get a team quote <span aria-hidden="true">→</span></a>
          </div>
          <form className="form" id="form" noValidate>
            <div className="fld"><input id="f-name" name="name" type="text" placeholder=" " autoComplete="name" required /><label htmlFor="f-name">Your name</label><small className="err">Please tell us your name.</small></div>
            <div className="fld"><input id="f-email" name="email" type="email" placeholder=" " autoComplete="email" required /><label htmlFor="f-email">Email</label><small className="err">Please enter a valid email.</small></div>
            <div className="fld fld--select">
              <select id="f-budget" name="budget" required defaultValue="">
                <option value="" disabled></option>
                <option>1 – 2 drivers</option><option>3 – 6 drivers</option><option>7 – 15 drivers</option><option>Full team (15+)</option>
              </select>
              <label htmlFor="f-budget">Team size</label><small className="err">Please pick a team size.</small>
            </div>
            <div className="fld"><textarea id="f-msg" name="message" rows={4} placeholder=" " required></textarea><label htmlFor="f-msg">What do you need?</label><small className="err">A few words help us prepare.</small></div>
            <button className="pill pill--dark form__send" type="submit">Send request <span aria-hidden="true">→</span></button>
            <div className="form__ok" id="form-ok" role="status" aria-live="polite" hidden>
              <b>Request received.</b><span>Our team-sales desk will reply within one working day.</span>
            </div>
          </form>
        </section>
      </main>

      {/* ============ FOOTER ============ */}
      <footer className="foot" id="foot">
        <div className="checker" aria-hidden="true"><div className="checker__track"></div></div>
        <div className="foot__track" aria-hidden="true">
          <svg viewBox="0 0 1200 260" preserveAspectRatio="xMidYMid meet">
            <path id="circuit" className="circuit" d="M80 170 C80 90 180 60 300 80 L520 120 C600 134 640 70 720 60 L980 40 C1090 30 1140 90 1110 150 C1080 210 980 200 900 210 L560 230 C460 240 420 200 330 210 L170 228 C110 234 80 214 80 170 Z" />
            <path className="circuit circuit--dash" d="M80 170 C80 90 180 60 300 80 L520 120 C600 134 640 70 720 60 L980 40 C1090 30 1140 90 1110 150 C1080 210 980 200 900 210 L560 230 C460 240 420 200 330 210 L170 228 C110 234 80 214 80 170 Z" />
            <line className="finish" x1="80" y1="150" x2="80" y2="190" />
            <g className="car">
              <circle r="9" fill="#D7261E" />
              <circle r="18" fill="#D7261E" opacity=".25" />
              <animateMotion dur="9s" repeatCount="indefinite" rotate="auto">
                <mpath href="#circuit" />
              </animateMotion>
            </g>
            <g className="car car--2">
              <circle r="6" fill="#EFEAE2" />
              <animateMotion dur="9.6s" begin="-1.4s" repeatCount="indefinite" rotate="auto">
                <mpath href="#circuit" />
              </animateMotion>
            </g>
          </svg>
          <p className="foot__lap">Live lap <b id="foot-lap">1:24.000</b></p>
        </div>
        <div className="foot__in wrap">
          <div className="foot__news">
            <h3>First to the <em>grid.</em></h3>
            <form className="news" id="news" noValidate>
              <input type="email" placeholder="Your email" aria-label="Email for drop alerts" required />
              <button className="pill pill--red" type="submit">Notify me</button>
            </form>
            <p className="news__ok" id="news-ok" role="status" aria-live="polite"></p>
          </div>
          <div className="foot__cols">
            <div><h4>Shop</h4><a href="#shop">Helmets</a><a href="#shop">Suits</a><a href="#shop">Gloves &amp; boots</a><a href="#shop">Accessories</a></div>
            <div><h4>Support</h4><a href="#contact">Team orders</a><a href="#contact">Sizing &amp; fitting</a><a href="#contact">Shipping</a><a href="#contact">Returns</a></div>
            <div><h4>Social</h4><a href="#" rel="noopener">Instagram</a><a href="#" rel="noopener">YouTube</a><a href="#" rel="noopener">TikTok</a><a href="#" rel="noopener">Strava</a></div>
            <div className="foot__contact"><h4>Pit wall</h4><a href="mailto:support@apexracing.example">support@apexracing.example</a><p className="clock">Workshop time <b id="clock" suppressHydrationWarning>--:--:--</b></p></div>
          </div>
          <p className="foot__word" id="foot-word" aria-hidden="true">Apex Racing</p>
          <div className="foot__base"><span>© <span id="year" suppressHydrationWarning>2026</span> Apex Racing. All rights reserved.</span><a href="#top" className="totop">Back to the grid ↑</a></div>
        </div>
      </footer>
      <Experience />
    </>
  );
}
