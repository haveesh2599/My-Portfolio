# HAVEESH. — Personal Portfolio

A dark, monochrome editorial portfolio built with React, Vite, Firebase and Framer Motion.

## Included in this starter
- Responsive portfolio sections based on the supplied resume
- Oversized editorial hero and cursor spotlight foundation
- Compact LinkedIn / GitHub statistics
- Contact enquiry form with Firestore integration
- Protected `/admin` sign-in and enquiry inbox
- Firestore security rules starter
- Firebase Cloud Function starter for Rider AI
- Resume PDF included at the public root

## Before running
1. Install Node.js LTS.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and fill in Firebase Web App configuration.
4. Follow `FIREBASE_SETUP.md`.
5. Run `npm run dev`.

## Important asset placeholders
The hero currently has a portrait placeholder. Add your approved transparent portrait as `public/images/hero-portrait.png` and replace the placeholder in `src/App.jsx` with an image element. Add your approved favicon as `public/favicon.png` and reference it in `index.html`.

The Ink Spotlight currently has the cursor-following circular spotlight foundation. The final layered text/portrait reveal and your approved portrait assets should be tuned after adding the original image files.

## Production checklist
- Replace the admin email placeholder in `firestore.rules`.
- Test contact form and access rules before deployment.
- Set up Firebase App Check / spam protection and rate limiting before public launch.
- Configure Firebase custom claims or an explicit admin allowlist.
- Store Gemini API key using `firebase functions:secrets:set GEMINI_API_KEY`.
- Deploy Cloud Functions and connect Rider AI UI to `askRiderAI`.
- Add the approved hero and favicon image assets.
- Test on mobile, keyboard navigation, and reduced-motion settings.
- Deploy the frontend to Vercel after configuration.

## Portrait assets
- `public/favicon.png` — approved black-and-gold portrait favicon.
- `public/images/hero-portrait.png` — black-and-white hero cutout with transparent background.
- `public/images/about-portrait.png` — editorial black-and-white About portrait.

## Latest visual/content refinements
- Compact About section copy.
- Education includes REVA University (B.Tech AIML, 2025–2029) and New Horizon Pre University College (PCMC, Karnataka State Board, 2023–2025).
- AiFi and Indian Data Club are listed as separate communities.
- Skills are presented as compact technology tiles with logos.
- LinkedIn (800+) and GitHub (20+) figures animate when the social stats enter view.
- Header navigation is split into left and right groups; Resume and Let's talk are highlighted actions.
- Cards and social links use restrained hover lift/scale interactions.
- Rider AI panel has a more polished interface; live AI replies still require Firebase/Gemini backend configuration.
- Favicon refreshed as a simple black-and-gold monogram for better legibility at small sizes.
