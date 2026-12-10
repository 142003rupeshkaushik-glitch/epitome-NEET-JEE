# EPITOME IIT NEET — Website concept

A static, multi-page website concept for **EPITOME IIT NEET** (JEE & NEET coaching,
Najafgarh, Delhi), prepared as a pitch for the institute's management.

Built with **HTML5, CSS3 and vanilla JavaScript**. No frameworks, no build step,
no dependencies. It works on any static host, including Vercel, Netlify and GitHub Pages.

---

## Project structure

```
epitome-iit-neet/
├── index.html              Homepage (all sections A–Q)
├── about.html              About the institute
├── courses.html            JEE & NEET courses + subject comparison
├── faculty.html            Faculty profiles
├── contact.html            Location, hours, map, enquiry form, FAQ
├── 404.html                Not-found page
├── articles/
│   ├── index.html          Knowledge Hub listing
│   ├── jee-physics.html
│   ├── neet-biology.html
│   ├── chemistry-preparation.html
│   ├── study-timetable.html
│   ├── jee-maths-mistakes.html
│   └── revision-mock-analysis.html
├── css/style.css           Design tokens (CSS custom properties) and all styles
├── js/main.js              All interactions
├── images/                 Optimised local photos (+ CREDITS.md)
├── favicon.svg
├── robots.txt
└── sitemap.xml
```

## Local preview

Any static server works. From the project folder:

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080. Opening `index.html` directly from disk also works,
but the Google Map and a few browser features behave best over `http://`.

## Design system

All brand colours and major tokens are CSS custom properties at the top of `css/style.css`:

| Token | Value | Use |
|---|---|---|
| `--violet` | `#1F06AC` | Primary brand: headings, nav highlights, dark sections |
| `--blue` | `#5882E8` | Secondary: subject labels, interactive accents |
| `--lime` | `#E3EF4F` | Signature accent: main CTAs, highlights (always with dark text) |
| `--dark` | `#171344` | Dark sections, footer |
| `--bg-soft` / `--violet-light` | `#F7F8FC` / `#F0EDFF` | Light backgrounds |
| `--ink` / `--muted` / `--border` | `#17172A` / `#67697A` / `#E8E9F1` | Text and borders |

Typography is Manrope for headings (600–800) and Inter for body text (400–500), loaded from
Google Fonts. The site uses no italic, script or decorative fonts.

## Enquiry form: how it works

* Client-side validation covers the required name, a 10-digit Indian mobile number (`+91`
  and leading `0` are accepted), optional email format, course and class. Errors appear
  per field, and there is a honeypot field for bots.
* On submit, the form opens **WhatsApp** (`https://wa.me/919599423443`) with a prefilled
  message containing the entered details. The visitor must press **Send** in WhatsApp.
  The site states clearly that nothing is stored.
* Course CTAs prefill the course. On the homepage and contact page they do this in place;
  on other pages they link to `contact.html?course=jee|neet#enquiry`.
  "Book a Free Demo" CTAs add a demo-class request to the message (`?intent=demo`).

### Future integration (Supabase / email service)

In `js/main.js`, set `ENQUIRY_ENDPOINT` and adapt `sendToEndpoint(payload)`. The payload
is already structured (`student, parent, mobile, email, course, currentClass, message,
source, createdAt`). For Supabase, post to a table through the REST API with the
project's anon key and Row Level Security set to insert-only. For an email service
(Formspree, EmailJS, Resend through a serverless function), post the same JSON.
**Do not put secret keys in client-side JavaScript.**

## Before publishing: client verification checklist

The site deliberately avoids inventing facts. The following need the institute's input:

**Assets to supply**
- [ ] Real faculty photographs (the faculty cards currently show subject artwork and
      a "Faculty photograph to be added" label)
- [ ] Real classroom and centre photographs to replace the illustrative Pexels images
      (hero, intro, courses, learning experience, gallery, final CTA). Get consent from
      anyone pictured.
- [ ] Official logo, if one exists (the site uses a typographic wordmark)

**Information to confirm**
- [ ] Google rating (4.8) and review count (99): re-check on the live Google Business Profile
- [ ] Offline classes and online revision content (currently stated as "based on available information")
- [ ] Course structure and availability (the subject topics shown are general syllabus areas)
- [ ] Whether free demo classes are offered (CTAs currently *ask about* a demo)
- [ ] Faculty qualifications and experience, if they should be published
- [ ] Fees, batch timings, batch size, eligibility: currently directed to "contact the institute"
- [ ] Permission to quote specific Google reviews with reviewer names. Reviews are shown as
      **labelled summaries of feedback themes**, not quotations.
- [ ] Official email address, domain and social profiles (none are invented)

## Integrations and credentials

| Integration | Status | Credentials needed |
|---|---|---|
| WhatsApp enquiries (`wa.me`) | Working | None |
| Phone links (`tel:+919599423443`) | Working | None |
| Google Maps embed and directions | Working (keyless embed by address) | None. Optional Maps Embed API key for the `place` mode |
| Google Fonts | Working | None |
| Database / email for enquiries | Prepared, not connected | Supabase project URL + anon key, or an email-service key behind a serverless function |
| Analytics (GA4 / Plausible) | Not added | Measurement ID |
| Google Search Console | Not added | Domain verification |
| "View all reviews on Google" | Not added | Verified Google Business Profile review URL. The site links to a Maps search for the business name and address instead |

## SEO

- Unique `<title>`, meta description, canonical, Open Graph and Twitter tags on every page
- One `<h1>` per page with a logical H2/H3 hierarchy
- `LocalBusiness` + `EducationalOrganization` JSON-LD (name, address, phone, hours only;
  no rating markup, because the rating is unverified and Google ignores self-served review markup),
  `BreadcrumbList` on inner pages, `Article` on articles
- `sitemap.xml` and `robots.txt`
- **Replace `https://www.example.com`** with the real domain in all HTML files,
  `sitemap.xml` and `robots.txt` before launch:

```bash
grep -rl "https://www.example.com" . | xargs sed -i 's#https://www.example.com#https://YOUR-DOMAIN#g'
```

(On macOS use `sed -i ''`.)

## Deploy to GitHub

```bash
cd epitome-iit-neet
```

```bash
git init && git add . && git commit -m "EPITOME IIT NEET website concept"
```

Create an empty repository on GitHub, then:

```bash
git branch -M main
```

```bash
git remote add origin https://github.com/<your-account>/epitome-iit-neet.git
```

```bash
git push -u origin main
```

GitHub Pages (optional): open the repository's **Settings → Pages**, choose *Deploy from
a branch*, then **main / (root)**.

## Deploy to Vercel

1. Push the project to GitHub (above).
2. In Vercel, choose **Add New → Project** and import the repository.
3. Set **Framework Preset** to **Other**. Leave the build command empty and set the
   output directory to the project root.
4. Click **Deploy**. `404.html` is picked up automatically.
5. Add the custom domain under **Settings → Domains**, then update the canonical URLs (see SEO).

With the Vercel CLI instead:

```bash
npx vercel --prod
```

## Browser support

The site works in current versions of Chrome, Edge, Safari and Firefox, and on iOS and
Android browsers. Animations respect `prefers-reduced-motion`.
