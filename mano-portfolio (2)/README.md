# Mano — Portfolio

A personal portfolio built with plain HTML, CSS and vanilla JavaScript. No frameworks, no build step. Hosts free on GitHub Pages.

## Files

```
index.html        Home: hero, about snippet, featured projects, services, tech marquee, CTA
projects.html     All projects with filter buttons (All / Web / Backend / Automation / Data)
experience.html   Timeline of education and learning milestones (line draws as you scroll)
services.html     What I can build, as animated cards
toolbox.html      Grouped skills
contact.html      Contact form (Formspree), email, GitHub, LinkedIn, resume
blog.html         Placeholder posts
404.html          Page not found
style.css         All styles. Colours and fonts are CSS variables at the top.
main.js           All behaviour (navbar, transitions, reveals, typing, cursor, cards)
projects.js       Single source for projects and skills. Edit this to change content.
assets/           profile.webp (photo), resume.pdf, screenshots/ (project screenshots)
favicon.svg       Browser tab icon
```

## Run locally

No install needed. Either:

- Open `index.html` directly in a browser, or
- Run a small local server from this folder, for example:
  ```bash
  python3 -m http.server 8000
  ```
  then open http://localhost:8000

## Customise

1. **Projects and skills:** edit `projects.js`. Add a project by copying one object in `PROJECTS`. Set `featured: true` to show it on the home page, and set `category` to `web`, `backend`, `automation` or `data` for the filters.
2. **Project links:** replace each `github` placeholder with the repository URL. Set `live` to your live site URL, or leave it empty to hide the button.
3. **Screenshots:** put image files in `assets/screenshots/` and set `screenshot` to the path, for example `"assets/screenshots/campusprint.png"`. Until then, a dashed placeholder box shows.
4. **Profile photo:** replace `assets/profile.webp` with your own image. Keep the same file name, or update the `src` in `index.html`.
5. **Contact form:** in `contact.html`, replace `your-form-id` in the form action with your Formspree form ID.
6. **Email, LinkedIn, GitHub:** search the HTML files for `manojakm149@gmail.com`, `manojcse123` and `buildwithbugs` and update them as needed.
7. **Colours and fonts:** change the variables at the top of `style.css` (`--accent` is the single accent colour).
8. **Blog:** replace the placeholder posts in `blog.html`.
9. **Site URL:** the Open Graph tags in each HTML file point to `https://YOUR-USERNAME.github.io/YOUR-REPO/`. Search and replace that with your real GitHub Pages address.
10. **Resume:** replace `assets/resume.pdf` with your latest PDF.

## Deploy on GitHub Pages

1. Create a new public repository on GitHub, for example `portfolio`.
2. Upload every file in this folder to the root of the repository (the `index.html` must be at the top level, not inside a subfolder).
3. On GitHub, open **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**, choose the `main` branch and the `/ (root)` folder, then save.
5. After a minute or two, the site is live at `https://YOUR-USERNAME.github.io/YOUR-REPO/`.

Each time you push a change to `main`, GitHub Pages updates the site automatically.

## Accessibility and performance

- Semantic landmarks, a skip link, labelled form fields and visible focus outlines.
- Motion respects `prefers-reduced-motion`. The custom cursor is off on touch devices.
- No build step, one stylesheet, one script and one projects file. Images are lazy-loaded.

## Timeline, background and theme

- **Timeline (experience.html):** edit the `timeline_items` list in `build/build.py`, or edit the markup directly. Each entry has a period (the big grey heading), a tag, a title, a paragraph and two image cards. The gradient line fills as you scroll, and each dot lights up as the line reaches it. Image cards are placeholders until you add photos (see the TODO comments).
- **Marble background:** four blurred blobs and an SVG grain in `style.css` (the `.marble`, `.blob` and `.grain` rules). Colours come from the `--blob-*` variables.
- **Navbar:** a floating pill at the top. The highlight slides between links, and the theme toggle sits at its right end.
- **Dark mode:** click the sun or moon button. The choice is saved in `localStorage`. Until you choose, the site follows your system setting.
- **Reduced motion:** the background drift, the timeline animation and the reveals are switched off for visitors who prefer reduced motion.
