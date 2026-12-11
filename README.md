# Apex Racing — helmets, racewear and accessories (Next.js)

    npm install
    npm run dev            # http://localhost:3000
    npm run build && npm start   # production

Next.js 15 (App Router), React 19, GSAP 3.12.5 + ScrollTrigger and Lenis 1.1.13 from npm (versions pinned).

## Where things are
- app/layout.jsx — fonts (Inter Tight + Instrument Serif via next/font), page title and description
- app/page.jsx — all page markup and the product list (`PRODUCTS` at the top: names, prices, images, colours)
- components/Art.jsx — the rolling tire and the glove, sim wheel and visor illustrations
- app/globals.css — all styles (colours and spacing are variables at the top)
- components/Experience.jsx — client component that starts the animations and cleans up on unmount
- lib/apex.js — the WebGL liquid reveal (shader included), smooth scroll and every scroll animation.
  All feel settings are in `CONFIG` at the top: blob size, lag, edge wobble, refraction, rim,
  idle timings, headline position, colours, speedometer values, footer lap time and clock time zone.
- public/driver-base.jpg, driver-helmet.jpg — the two photos; driver-matte.png — backdrop cut-out for both
- public/products/ — product shots cropped from the two photos (swap in real product photos)

## To replace before going live
- Brand name, product names, prices, specs and the review (placeholders)
- The cart and forms are front-end only: connect a store (e.g. Shopify, Stripe) to sell for real
- support@apexracing.example and the social links
- The helmet photo shows real sponsor logos (Pirelli, Shell, DHL…); use a plain livery for a public site
# apexstudio
