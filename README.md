<div align="center">

<a href="https://shri-hari-kappa.vercel.app">
  <img src=".github/assets/banner.svg" alt="Shri Hari Jewellers — gold and silver jewellery from Mogar, Anand, since 2001" width="100%" />
</a>

<br />

<a href="https://shri-hari-kappa.vercel.app"><img alt="Live site" src="https://img.shields.io/badge/Live_site-shri--hari--kappa.vercel.app-C9A74D?style=for-the-badge&labelColor=1C1410" /></a>

<img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-111?style=flat-square&logo=nextdotjs" />
<img alt="React 19" src="https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white" />
<img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" />
<img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white" />
<img alt="Sanity" src="https://img.shields.io/badge/Sanity-Studio_5-F03E2F?style=flat-square&logo=sanity&logoColor=white" />
<img alt="Framer Motion" src="https://img.shields.io/badge/Framer_Motion-12-0055FF?style=flat-square&logo=framer&logoColor=white" />
<img alt="Vercel" src="https://img.shields.io/badge/Deployed_on-Vercel-000?style=flat-square&logo=vercel" />

<br /><br />

**The website of Shri Hari Jewellers (Padrawala), a family gold and silver workshop in Mogar, Anand, Gujarat.**
<br />
Visitors browse the whole collection, save the pieces they like, and ask for today's price on WhatsApp.
<br />
The shop runs everything (products, photos, today's rate) from its own Sanity Studio at `/studio`.

<br />

[**Features**](#-what-the-site-does) · [**Screenshots**](#-a-look-around) · [**Quick start**](#-quick-start) · [**Running the shop**](#-running-the-shop-from-sanity-studio) · [**How it's built**](#-how-its-built) · [**Deploy**](#-deploying)

<img src=".github/assets/divider.svg" width="70%" alt="" />

</div>

## ✦ A look around

<table>
  <tr>
    <td width="74%"><img src=".github/assets/home.jpg" alt="Home page: a full-width jewellery photograph melting into a dark panel with the heading 'Jewellery made to be handed down.'" /></td>
    <td width="26%" rowspan="2" valign="top"><img src=".github/assets/mobile.jpg" alt="The home page on a phone: the photo on top, the piece's name and slide controls under it, then the heading." /></td>
  </tr>
  <tr>
    <td>
      <img src=".github/assets/catalogue.jpg" alt="Catalogue page with type tabs, For / Metal filters and a sort menu above the product grid." width="49.5%" />
      <img src=".github/assets/product.jpg" alt="Product page with a large photo, hover-to-zoom hint, and an 'Ask for today's price' button." width="49.5%" />
    </td>
  </tr>
</table>

<div align="center"><img src=".github/assets/divider.svg" width="70%" alt="" /></div>

## ✦ What the site does

<table>
<tr>
<td width="50%" valign="top">

### 🪔 A home page that feels like the shop
- **Full-screen photo hero.** Six wide product photos on dark backgrounds are **picked automatically from Sanity**. Each one rises into view like a shutter and slowly settles, and the panel beside it takes its colour from the photo.
- A **welcome gate** with swinging doors and diya flames on the first visit to each session.
- Each section reveals itself as you scroll. Everything respects *reduce motion*.

</td>
<td width="50%" valign="top">

### 💍 A catalogue you can actually shop
- Every piece in one place, with **type tabs** (rings, mala, sets…), **For** (women / men), **Metal** (gold / silver) and **sort**.
- **Type pages** such as `/jewellery/rings` with their own intro text and questions & answers.
- **Product pages** with a hover magnifier on desktop and **pinch / double-tap zoom** on phones.

</td>
</tr>
<tr>
<td valign="top">

### 💬 WhatsApp-first enquiries
- "Ask for today's price" opens WhatsApp with the piece's name and link already written.
- A **wishlist** saved in the browser, with no account needed.
- A floating WhatsApp button, and a contact form that opens WhatsApp with the message already written.

</td>
<td valign="top">

### 📈 Today's rate, the honest way
- The shop posts its **own Indian rate** (24KT / 22KT / 18KT / silver, ₹ per gram) in the Studio.
- The site shows it with the time it was set. If nothing has been posted in **36 hours**, it says **"ask us"** instead of guessing.
- **No international prices**, and no rates copied from IBJA.

</td>
</tr>
<tr>
<td valign="top">

### 📄 A printable catalogue
- `/catalog-download` builds a branded **PDF catalogue** on the fly with `@react-pdf/renderer`, including Gujarati text (Noto Sans Gujarati).

</td>
<td valign="top">

### 🔎 Found on Google and by AI search
- **JSON-LD** for the store (`JewelryStore`), products, item lists, breadcrumbs and pages.
- A `sitemap.xml`, a `robots.txt` that welcomes the main AI search bots, and an **`/llms.txt`** summary of the shop.
- A **questions & answers** page (`/faq`), Gujarati keywords, and a generated Open Graph image.

</td>
</tr>
</table>

<div align="center"><img src=".github/assets/divider.svg" width="70%" alt="" /></div>

## ✦ Quick start

> **You need:** Node.js 20 or later and npm. Access to the Sanity project is only needed to edit content; the site reads it publicly.

```bash
git clone https://github.com/Hetsoni28/shri-hari-jewelry.git
cd shri-hari-jewelry
npm install
```

Create **`.env.local`** in the project root:

```env
# Sanity (required)
NEXT_PUBLIC_SANITY_PROJECT_ID=k4h1rv66
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=2024-06-08

# Optional
NEXT_PUBLIC_SITE_URL=https://shri-hari-kappa.vercel.app   # used for canonical links, sitemap and JSON-LD
GOOGLE_SITE_VERIFICATION=                                # Search Console verification code
```

Then run it:

```bash
npm run dev          # http://localhost:3001   (Studio: http://localhost:3001/studio)
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the dev server on **port 3001** with Turbopack |
| `npm run build` | Builds for production (type-checks as part of the build) |
| `npm run start` | Serves the production build |
| `npm run lint` | Runs ESLint |

> [!NOTE]
> This project uses **Next.js 16**, whose APIs and conventions differ from older versions. Before changing framework code, read the guides in `node_modules/next/dist/docs/` (see [`AGENTS.md`](AGENTS.md)).

<div align="center"><img src=".github/assets/divider.svg" width="70%" alt="" /></div>

## ✦ Running the shop from Sanity Studio

The Studio is built into the site at **`/studio`**. Sign in with the shop's Sanity account.

<details open>
<summary><b>Post today's rate</b></summary>

<br />

1. Open **Today's rate** → **Create**.
2. Fill in 24KT, 22KT, 18KT and silver in **₹ per gram**. *Rate set at* defaults to now.
3. **Publish.** The site shows it straight away.

If no rate has been posted for 36 hours, the site stops showing a number and invites visitors to ask on WhatsApp.

</details>

<details>
<summary><b>Add a product</b></summary>

<br />

1. **Product** → **Create**. Give it a name, and the slug fills itself in.
2. Upload **photos** (the first one is the cover). Add **alt text** describing the photo, e.g. *"22KT gold Cuban link chain on cream silk"*. Left empty, the product name is used.
3. Choose **category**, **metal**, who it's for, and tick **New arrival** if it is.
4. Optional: the **SEO** tab has a custom title and description, or *hide from Google*.
5. **Publish.** The product appears in the catalogue, its type page, the sitemap and the PDF.

</details>

<details>
<summary><b>Get a photo into the home page hero</b></summary>

<br />

There is nothing to tick. The hero picks its six photos by itself from the newest products whose **first photo** is:

- **wide**: at least 1.2× wider than it is tall (for example 1600 × 1200), and
- **on a dark background**: velvet, wood or dark clay, not cream silk.

It takes at most two per category, so the mix stays varied. A new wide, dark cover photo gets into the hero once it's among the newest.

</details>

<div align="center"><img src=".github/assets/divider.svg" width="70%" alt="" /></div>

## ✦ How it's built

```mermaid
flowchart LR
    subgraph Studio["Sanity Studio  /studio"]
        P[Products and photos]
        R[Today's rate]
    end
    subgraph Site["Next.js 16 on Vercel"]
        H[Home and hero]
        C[Catalogue and type pages]
        D[Product pages]
        F[PDF catalogue]
        A["/api/metal-rates"]
        S[sitemap, robots, llms.txt, JSON-LD]
    end
    P -- GROQ --> H & C & D & F & S
    R --> A -- "fresh within 36 h? the rate : 'ask us'" --> H & D
    H & C & D -- "Ask for today's price" --> W((WhatsApp))
```

| Layer | Choice |
| --- | --- |
| Framework | **Next.js 16** App Router with Turbopack, React 19 Server Components |
| Language | TypeScript 5 |
| Styling | **Tailwind CSS 4**, plus a few hand-written keyframes and a registered `@property` for colour transitions |
| Motion | **Framer Motion 12**. Only `transform` and `opacity` are animated, so it stays smooth on budget phones |
| Content | **Sanity 5** (Studio embedded at `/studio`), images through a custom `next/image` loader on Sanity's CDN |
| PDF | `@react-pdf/renderer` with bundled Gujarati fonts |
| Hosting | Vercel, with GitHub Actions CI building every push to `main` |

<details>
<summary><b>Project structure</b></summary>

<br />

```text
src/
├── app/
│   ├── (site)/                 # the public site
│   │   ├── page.tsx            # home: picks hero photos, sections
│   │   ├── catalog/            # catalogue + catalog/[slug] product pages
│   │   ├── jewellery/          # /jewellery and /jewellery/[category] type pages
│   │   ├── collections/  contact/  faq/  wishlist/  catalog-download/
│   ├── api/metal-rates/        # today's rate (shop's own, 36 h freshness)
│   ├── api/pdf-image/          # image proxy for the PDF
│   ├── studio/                 # embedded Sanity Studio
│   ├── llms.txt/  sitemap.ts  robots.ts  opengraph-image.tsx  manifest.ts
├── components/
│   ├── atoms/                  # FramedImage, Reveal, MaskReveal…
│   ├── organisms/              # HeroSection, Navbar, Footer, catalog/, product/, home/
│   ├── loading/LuxuryLoader    # the welcome gate
│   └── pdf/CatalogDocument     # the PDF layout
├── data/                       # shop info, jewellery types, FAQ copy
├── hooks/useMetalRates.ts
├── lib/                        # SEO helpers, JSON-LD, image framing, Sanity image loader
└── sanity/                     # client, GROQ queries, schema (product, dailyRate)
```

</details>

<details>
<summary><b>Details worth knowing</b></summary>

<br />

- **Hero photo choice** happens on the server in `src/app/(site)/page.tsx`. It reads each cover photo's size and dominant colour from Sanity's image metadata, keeps the wide and dark ones, and deepens that colour for the panel.
- **Hero layers stay mounted** once shown, so a slide change never re-creates an image mid-load. The next photo is mounted early, so it is already loaded before its turn.
- **Product zoom** (`ZoomStage.tsx`) writes transforms straight to the element, with no React render per finger move, and clamps panning to the photo itself.
- **Images** go through `src/lib/sanityImageLoader.ts`, so Sanity's CDN does the resizing, `auto=format` serves AVIF/WebP, and Vercel's optimiser isn't used.
- **Accessibility:** reduce-motion is honoured everywhere, the slide caption is announced politely, and the controls work by keyboard.

</details>

<div align="center"><img src=".github/assets/divider.svg" width="70%" alt="" /></div>

## ✦ Deploying

The site deploys to **Vercel** on every push to `main`.

1. Import the repository in Vercel. The framework is detected automatically.
2. Add the environment variables from [Quick start](#-quick-start) under **Settings → Environment Variables**.
3. In Sanity's **API → CORS origins**, add the production URL (with credentials allowed) so `/studio` can sign in there.
4. After the first deploy, submit `/sitemap.xml` in Google Search Console.

<div align="center">

<img src=".github/assets/divider.svg" width="70%" alt="" />

<br />

**Shri Hari Jewellers (Padrawala)** · Near Mahadev Temple, Opposite Water Tank, Mogar, Anand, Gujarat
<br />
<a href="https://shri-hari-kappa.vercel.app">shri-hari-kappa.vercel.app</a>

<sub>Gold and silver jewellery, made to be handed down.</sub>

</div>
