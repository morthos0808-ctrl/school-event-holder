# School Event Holder

A white-label, bilingual (English / 中文) static website for school assemblies and upcoming events. It ships with no real school name and no product branding, so each school can make it their own by editing two small files.

- **Assemblies page** — weekly assemblies in sequence: when, who, location, and ordered topics. The next assembly is highlighted.
- **Events page** — a chronological list of upcoming events; open any event for its own detail page (for example, Christmas).
- **Per-section event uploads** — the When, Where, What, and How sections each have their own file uploads.
- **Bilingual** — English / 中文 toggle, remembered in `localStorage`.
- **No build step** — plain HTML, CSS, and JavaScript. No dependencies, no server required.
- **Themeable** — school name, logo, and colors come from one config file.
- **Responsive and accessible** — mobile-first layout, keyboard-friendly controls, readable contrast.

## Quick start

1. Open `index.html` in a browser.
2. Edit `js/config.js` for the school name, logo, and colors.
3. Edit `js/data.js` to add assemblies and events.
4. Deploy the folder to any static host.

To preview with a local server (optional):

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000/`.

## 1. Branding (`js/config.js`)

All school identity lives in one file. Text values accept a plain string or `{ en: "...", zh: "..." }`.

```js
const SCHOOL_CONFIG = {
  name: { en: "Your School", zh: "你的学校" },
  shortName: { en: "Your School", zh: "你的学校" },
  tagline: {
    en: "Assemblies and events in one place.",
    zh: "集会与活动，一处查看。"
  },
  logo: "",
  theme: {
    primary: "#2563eb",
    accent: "#f59e0b",
    background: "#f8fafc",
    surface: "#ffffff",
    text: "#0f172a",
    muted: "#64748b",
    border: "#e2e8f0"
  },
  defaultLang: "en"
};
```

| Field | Purpose |
| --- | --- |
| `name` / `shortName` | Shown in the header, footer, and page titles. |
| `tagline` | Optional line under the school name. Leave empty to hide it. |
| `logo` | Optional relative path, e.g. `"assets/logo.png"`. Empty uses the built-in neutral mark. |
| `theme` | Any valid CSS color. A readable primary button text color is chosen automatically. |
| `defaultLang` | `"en"` or `"zh"`. Visitors can still switch with the header toggle. |

If you add a logo, place it inside this folder and use a relative path so the site keeps working when deployed under a subpath.

## 2. Content (`js/data.js`)

Both lists start empty. The file contains commented examples; remove the leading `// ` to turn one on.

### Assembly example

```js
{
  date: "2026-12-08",              // YYYY-MM-DD, local date
  time: "08:00",                   // optional, 24-hour
  location: { en: "Main Hall", zh: "礼堂" },
  speaker: { en: "Sample Speaker", zh: "示例讲者" },
  topics: [
    { order: 1, en: "Welcome and notices", zh: "欢迎与通知" },
    { order: 2, en: "This week's theme", zh: "本周主题" }
  ],
  attachments: [                    // optional files
    { title: { en: "Poster", zh: "海报" }, src: "assets/assemblies/poster.png" },
    { title: { en: "Slides", zh: "幻灯片" }, src: "assets/assemblies/slides.pptx" },
    { title: { en: "Handout", zh: "讲义" }, src: "assets/assemblies/handout.pdf" }
  ]
}
```

Assemblies are sorted by date and time and numbered in sequence. Topics are sorted by their `order` value. The next assembly is highlighted, and past assemblies are shown separately.

Attachments accept PPT/PPTX, PDF, Word (DOC/DOCX), and other files as document links, plus PNG/JPEG/WebP/SVG images as posters. Put the files in a folder (for example `assets/assemblies/`) and reference them with a relative path.

Visitors can also upload their own posters/documents from each assembly card. The assemblies page also shows a standalone **Materials** upload area at the end, even when no assemblies exist yet. Because the site is static, those uploads are saved in the browser with IndexedDB and are private to that browser/device — they are not sent to a server or shared with other visitors. Uploaded items can be removed again from the same area.

### Event example

```js
{
  id: "christmas-2026",            // optional stable key, used for uploaded files
  title: { en: "Christmas", zh: "圣诞节" },
  start: "2026-12-25",
  end: "2026-12-25",               // same as start for a one-day event
  allDay: true,
  location: { en: "School", zh: "学校" },
  description: {
    en: "Winter holiday celebration.",
    zh: "冬季假期庆祝活动。"
  },
  participation: {                 // how to take part
    en: "Open to all students and families.",
    zh: "欢迎所有学生和家长参加。"
  },
  audience: { en: "Students and families", zh: "学生与家长" },
  contact: { en: "School office", zh: "校务处" },
  contactEmail: "office@example.com",
  contactPhone: "+1 555 0100",
  attachments: [
    { title: { en: "Poster", zh: "海报" }, src: "assets/events/poster.jpg" },
    { title: { en: "Programme", zh: "活动流程" }, src: "assets/events/programme.pdf" }
  ],
  category: "holiday"              // holiday, exam, sports, assembly, other
}
```

For a timed event, set `allDay: false` and add optional `startTime` / `endTime` values such as `"09:00"` and `"11:00"`. Events can span multiple days by using different `start` and `end` dates.

Give each event a stable `id` if visitors will upload files to it. The files are stored against that key, so they stay attached even if you reorder the event list. Without an `id`, a slug based on the English title and start date is used.

The event detail page is split into clear sections: **When**, **Where**, **What is it**, and **How to participate**, each with its own upload area, followed by **Who it's for**, **Contact**, and any static **Materials** from the data file. Event list cards show the same When / Where / What / How information. Sections without text still show their upload area so files can be attached.

**Notes**

- Dates use `YYYY-MM-DD` and are parsed as local dates, avoiding timezone shifts.
- Invalid or missing dates are ignored.
- A text field may be a single string if it is the same in both languages.

## 3. Language

- The header toggle switches between English and Simplified Chinese.
- The choice is stored in `localStorage` under `school-event-holder-lang`.
- Interface strings live in `js/i18n.js`; content lives in `js/config.js` and `js/data.js`.
- To add another language, add a dictionary in `js/i18n.js` and add its code to `SUPPORTED_LANGS` (plus update the toggle logic if you want more than two languages).

## 4. Event section uploads

Each event's **When**, **Where**, **What is it**, and **How to participate** section has its own upload area. The events list page also shows these four sections below the event cards — even when there are no events yet — so files can always be uploaded. Visitors can attach posters or documents (images, PDF, Word, PowerPoint) to any section with the upload button; this works on phones and computers, and files can also be dragged onto the upload box on desktop.

Because the site is static, these uploads are stored in the browser with IndexedDB and are private to that browser/device — they are not sent to a server or shared with other visitors. Uploaded items can be removed again from the same section.

Uploads are keyed by the event's `id` (or the generated slug) plus the section name, so they stay with the right event even if the list is reordered. The always-visible sections on the events list use their own separate key. To share files with everyone instead, put them in `assets/` and list them in the event's `attachments` field.

## 5. Deployment

This is a static site, so any static host works: GitHub Pages, Netlify, Cloudflare Pages, an internal web server, or a shared drive.

**GitHub Pages**

1. Push this folder to a repository.
2. Open the repository's **Settings → Pages**.
3. Set the source to the `main` branch and `/ (root)`.
4. Open the published URL.

All asset paths are relative, so the site also works when hosted under a subpath such as `https://example.com/school-a/`.

## 6. Using it for multiple schools

The current structure is intentionally one copy per school:

1. Copy the folder (for example `school-a/`, `school-b/`).
2. Edit `js/config.js` and `js/data.js` in each copy.
3. Deploy each copy, either as its own site or under its own subpath.

Every page reads school-specific values only from `config.js` and `data.js`, and all paths are relative. A future multi-school deployment can replace those two files with a loader keyed by subdomain or path without changing the page logic.

## File structure

```
SchoolEventHolder/
  index.html            Home
  assemblies.html       Weekly assembly schedule
  events.html           Event list
  event.html            Single event detail
  favicon.svg           Neutral calendar icon
  assets/               Optional posters and documents
  css/styles.css        Layout, responsive rules, theming
  js/config.js          School branding
  js/data.js            Assemblies and events
  js/utils.js           Date, formatting, and attachment helpers
  js/i18n.js            English / 中文 strings and toggle storage
  js/main.js            Header, footer, branding, page title
  js/uploads.js         Browser uploads (IndexedDB)
  js/assemblies.js      Assembly rendering
  js/events.js          Event list rendering
  js/event-detail.js    Event detail rendering and section uploads
```

## Browser support

Modern evergreen browsers (Chrome, Edge, Firefox, Safari). The layout uses CSS custom properties and `color-mix()`; older browsers may lose some subtle colors but remain usable.

## License

This repository does not include a license file. Add your own license before selling, distributing, or publishing the template.
