# GammaCloud design system

Vue 3 port of OpenAI's Apps SDK UI. Read `README.md` first. Use pnpm, Node 24, UTF-8 without BOM.

- Keep the styles of Apps SDK UI: a component's look lives in its `*.module.css` (data attributes such as
  `data-color`, `data-variant`, `data-size`), never in inline styles or new Tailwind classes.
- One folder per component in `src/components/<Name>/`: `<Name>.vue`, its parts, `<Name>.module.css`,
  `index.ts`; export it from `src/index.ts`.
- Primitives come from Reka UI; `--radix-*` variables become `--reka-*`.
- Before pushing: `pnpm check` (typecheck, tests, build), as the CI does.
- Releases are versioned by date (CalVer `YEAR.MONTH.N`): `pnpm release` then push to `main`; the Release workflow tags and attaches the package.
