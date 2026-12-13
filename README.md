# GammaCloud design system

Vue 3 port of OpenAI's [Apps SDK UI](https://github.com/openai/apps-sdk-ui) (MIT, see `LICENSE`), the design
system of the GammaCloud web applications. The design tokens, the Tailwind 4 foundations and the component
styles are those of Apps SDK UI, unchanged; the components are rewritten in Vue, on
[Reka UI](https://reka-ui.com) where Apps SDK UI uses Radix.

Upstream source: `openai/apps-sdk-ui` at commit `0f00143` (v0.2.2).

## Installation

Each release attaches the built package to its [GitHub release](https://github.com/TryGammaCloud/gammacloud-design-system/releases):

```sh
pnpm add https://github.com/TryGammaCloud/gammacloud-design-system/releases/download/v2026.12.0/gammacloud-design-system-2026.12.0.tgz
```

The URL names the version, so the lockfile stays reproducible; to upgrade, install the URL of the new
release. Once an `NPM_TOKEN` secret exists, releases are also published to npm (`pnpm add @gammacloud/design-system`).

In the global stylesheet of the application:

```css
@import "tailwindcss";
@import "@gammacloud/design-system/css";
@import "@gammacloud/design-system/components.css";
/* Tailwind must see the class names used by the components. */
@source "../node_modules/@gammacloud/design-system/dist";
```

```vue
<script setup lang="ts">
import { Badge, Button, ButtonLink } from "@gammacloud/design-system"
import { ArrowRight } from "@gammacloud/design-system/icons"
</script>

<template>
  <Button color="primary" @click="start">Start <ArrowRight /></Button>
  <ButtonLink to="/pricing" variant="outline" color="secondary">Pricing</ButtonLink>
  <Badge color="success">Live</Badge>
</template>
```

Internal links (`to`) go through the router: wrap the application in
`<DesignSystemProvider :link-component="RouterLink">` (or `NuxtLink`). Dark mode follows
`<html data-theme="dark">`, as in Apps SDK UI (`applyDocumentTheme` from `@gammacloud/design-system/theme`).

## Differences with Apps SDK UI

- **Vue API**: `v-model` instead of `value`/`onChange`, slots instead of `children` and node props
  (`<Alert>` has `title`, `description`, `actions` and `indicator` slots, `<Input>` has `start` and `end`
  slots), events instead of callbacks (`@click`, `@select`). Compound components are flat:
  `Menu.Content` becomes `MenuContent`, `EmptyMessage.Title` becomes `EmptyMessageTitle`.
- **Primitives**: Reka UI instead of Radix; the `--radix-*` CSS variables of the styles are `--reka-*`.
- **Code highlighting**: `refractor` (the Prism engine behind `react-syntax-highlighter`), same token classes.
- **Icons**: the 755 icons of Apps SDK UI, as functional components (`@gammacloud/design-system/icons`),
  generated from `src/icons/svg` by `pnpm icons`.

## Components

All the components of Apps SDK UI are ported: Alert, Animate, AnimateLayout, AnimateLayoutGroup, Avatar,
AvatarGroup, Badge, Button, ButtonLink, Checkbox, CircularProgress, CodeBlock, CopyButton, DatePicker,
DateRangePicker, EmptyMessage, Image, Input, LoadingDots, LoadingIndicator, Markdown, Menu (items, links,
checkbox and radio items, submenus), Popover, RadioGroup, SegmentedControl, Select, SelectControl,
ShimmerText, Slider, Switch, TagInput, Textarea, TextLink, Tooltip, TransitionGroup.

Notes on the Vue versions:

- `<Select>`: `v-model` is a string, or a string array with `multiple`; `change` gives the option(s);
  `trigger`, `option` and `empty` slots replace `TriggerView`, `OptionView` and `searchEmptyMessage` nodes.
- `<DatePicker>` and `<DateRangePicker>` use [Luxon](https://moment.github.io/luxon/) `DateTime` values, as upstream.
- `<Markdown :source>` renders with unified (remark, rehype) into Vue nodes: raw HTML is shown as text,
  URLs go through `urlTransform`. `includeMath` needs the optional `remark-math` and `rehype-katex`, given once with `registerMathPlugins({ remarkMath, rehypeKatex })`: the package never imports them itself.

## Development

```sh
pnpm install
pnpm build       # dist/: components (ESM), components.css, styles/, types/
pnpm typecheck
pnpm test        # Vitest (happy-dom) and server rendering
pnpm check       # typecheck, tests and build, as the CI
pnpm icons       # regenerate src/icons/index.ts
```

## Continuous integration and releases

- **CI** (`.github/workflows/ci.yml`), on every push to `main` and pull request: typecheck, tests, build,
  and the packed `.tgz` as a workflow artifact.
- **Release** (`.github/workflows/release.yml`), when the version of `package.json` changes on `main` (or
  by hand from the Actions tab): the same checks, then the tag `v<version>`, a GitHub release with the
  package attached, and an npm publication when the `NPM_TOKEN` secret is set. A version already released
  is skipped.

Versions follow the date (CalVer `YEAR.MONTH.N`: `2026.12.0`, then `2026.12.1` in the same month, `2027.1.0` the
next month). To release: `pnpm release` (sets the next version of the month and commits it), then push to `main`.

Styles follow Apps SDK UI: one CSS module per component (`*.module.css`), processed by the PostCSS plugins
of `postcss/` (mixins, `light-dark()`, breakpoints, `@layer components`). Change tokens in
`src/styles/variables-*.css`, never in `dist/`.
