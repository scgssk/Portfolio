# Soorya Kumar Portfolio

Personal site, live at https://scgssk.github.io. React and Vite, with the lattice drawn in plain WebGL.

```
npm install
npm run dev
npm run build   # output in dist/, which is what scgssk.github.io serves
```

- Text, links, projects and experience: `src/data/content.js`
- Contour colours: `src/lib/palette.js`
- Lattice shape and motion: `src/lib/lattice.js`, `src/lib/specimen.js` (a visual, not a simulation)
- Design map equations (Qiao and Chen, 2015): `src/lib/cell.js`
- Resume: replace `public/resume.pdf`

The contact form needs `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID` and `VITE_EMAILJS_PUBLIC_KEY` in `.env`.
