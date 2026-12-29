# Sunday Coffee Smart QR Menu

Sunday Coffee is a fictional café and an independent copy of the Safhatech Smart QR Menu master. It uses React JavaScript, Vite, Tailwind CSS, CSS and Lucide React. The approved reference lives outside the app in `../Design-References/`.

```sh
npm ci
npm run dev
npm test
npm run test:demo
npm run lint
npm run build
npm run preview
```

The demo has 20 bilingual menu items, USD and LBP prices, Beirut hours, Smart ordering and a copyable order preview. Its WhatsApp, phone, Instagram and Maps destinations are blank. The browser stores language, currency and cart locally under the café’s unique ID.

Edit business settings in `src/config/`, products and copy in `src/data/`, logo and photos in `src/assets/images/`, and static metadata in `index.html` and `public/`. The [customization guide](CUSTOMIZATION_GUIDE.md) explains the fields and customer duplication steps.

When approved to deploy, use this `Source-Code` directory as the Vite project root. Install with `npm ci`, build with `npm run build`, and serve `dist`. No environment variables, backend or route rewrites are required.

## Design and motion

The tagline rises one sentence at a time and the orange slice rolls into the hero. Products sit on a mint stage: `mix-blend-mode: multiply` turns the white photo backgrounds into the brand mint. Section titles get a hand-drawn orange squiggle, cards lift on hover with a spinning add button, popular items turn on hover, and the cart count bumps when it changes. Cards reveal in a stagger as you scroll (`src/hooks/useScrollReveal.js`). The styles are at the end of `src/sunday.css`. Everything is static when the visitor prefers reduced motion.
