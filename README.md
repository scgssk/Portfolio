# Soorya Kumar Portfolio

Personal site, live at https://scgssk.github.io. React, Vite and three.js.

```
npm install
npm run dev
npm run build   # output in dist/, which is what scgssk.github.io serves
```

- Text, links, projects and experience: `src/data/content.js`
- Hero lattice: `src/lib/lattice.js`
- Bead pictures for each project: `src/lib/beads.js`
- Camera, scrolling and layout of the 3D: `src/lib/stage.js`
- Resume: replace `public/resume.pdf`
- Logo: `public/ssklogo.png` is the tab icon, `public/ssklogo-small.png` (80 x 80) is the one in the menu

The contact form needs `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID` and `VITE_EMAILJS_PUBLIC_KEY` in `.env`.
