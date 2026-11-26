# Cantica — Dare to Defy

A concept womenswear store for a Nigerian brand, rebuilt in React with Framer Motion.

## What's inside

- **Entrance animation**: CANTICA letters rise in, then "Dare to defy", before the hero opens.
- **Editorial hero**: giant wordmark, model on a coloured shape, cycling word list, mouse parallax.
- **Clothes rail**: product photos hang on clip hangers. Hover one and it swings, tilts in 3D, shows a second shot and its price.
- **Ideas from EasyUI, beUI and Cue**, rebuilt in this project's own CSS rather than installed: the pill nav with a sliding highlight, 3D tilt cards, a curved page-wipe transition and swipe-to-confirm at checkout.
- **Three themes**: Black (Unbounded + Space Grotesk), Pink (Fraunces + Sora) and White (Sora + Inter). Each switch reveals as a circle.
- **Currency switch**: USD or NGN, using the live rate from open.er-api.com, with a saved fallback.
- **Studio**: set height, bust, waist, hips and skin tone. Dress the figure in any piece and colour, get a suggested size, and add the whole look to the bag.
- **Product pages**: gallery with hover zoom, colours, sizes (sold out ones offer a notify), size guide and "Pair it with".
- **Bag and checkout**: a three-step checkout with validation and a demo confirmation.
- **Other details**: custom cursor, magnetic buttons, rolling text links, a header that hides as you scroll down, Lenis smooth scrolling, page transitions and an interactive Christmas tree.

## Honest demo

This is a concept store. Forms validate in the browser but nothing is sent, saved or charged, and every screen says so. Photos are free Unsplash images used as stand-ins.

## Run

```bash
npm install
npm run dev     # http://localhost:5183
npm run build
```

`vercel.json` adds the SPA rewrite, security headers and asset caching.
