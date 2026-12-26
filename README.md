# Shreya Deshpande portfolio

Next.js (static export) + TypeScript. No animation libraries.

## Run it
    npm install
    npm run dev        # http://localhost:3000
    npm run build      # writes the finished site to out/

## Put it online (Vercel, free)
1. Create a GitHub repository and upload this folder.
2. At vercel.com, choose "Add New > Project", import the repository and press Deploy.
3. Optional: add your own domain under Project > Settings > Domains.

Netlify also works: build command `npm run build`, publish directory `out`.
Cargo can't host this code, so your address changes unless you use your own domain.
Host it at the root of a domain (not a sub-folder).

## Edit content
- Projects and playground: lib/projects.ts
- Home, About, Résumé, Contact text: components/Pages.tsx
- Menu, shortcuts, email, "last updated": lib/site.ts
- Images: public/img (if you add one, add its width and height to lib/images.json)
- Résumé PDF: public/Shreya_Deshpande_Resume.pdf
- Colors and layout: app/globals.css

## Keyboard shortcuts
H Home, W UX Design, P Playground, A About, R Resume, C Contact, ? shortcut panel, Esc close, G layout grid.

## Layout and type
- Three columns (profile, projects, page list) in components/Frame.tsx.
- Font: Chivo Mono. Four text sizes, set as variables at the top of app/globals.css (the large name on the opening screen is the one exception).
- The red and olive match the current site but fail contrast for small text. To pass, set --red-text: #c22f2d, --olive-text: #66701f and --muted: #66665f.
Ignored while typing or with Ctrl, Cmd or Alt. They can be switched off in the panel.
