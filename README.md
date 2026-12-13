# GammaCloud design system

Vue 3 port of OpenAI's [Apps SDK UI](https://github.com/openai/apps-sdk-ui) (MIT, see `LICENSE`), the design
system of the GammaCloud web applications. The design tokens, the Tailwind 4 foundations and the component
styles are those of Apps SDK UI, unchanged; the components are rewritten in Vue, on
[Reka UI](https://reka-ui.com) where Apps SDK UI uses Radix.

Upstream source: `openai/apps-sdk-ui` at commit `0f00143` (v0.2.2).

## Installation

```sh
pnpm add github:TryGammaCloud/gammacloud-design-system
```

The package builds itself on install (`prepare`). In the global stylesheet of the application:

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

| Ported | To port |
| --- | --- |
| Alert, Animate, Avatar, AvatarGroup, Badge, Button, ButtonLink, Checkbox, CircularProgress, CodeBlock, CopyButton, EmptyMessage, Image, Input, LoadingDots, LoadingIndicator, Menu (items, links, checkbox and radio items), Popover, RadioGroup, SegmentedControl, ShimmerText, Switch, Textarea, TextLink, Tooltip, TransitionGroup | AnimateLayout, AnimateLayoutGroup, DatePicker, DateRangePicker, Markdown, Menu submenus, Select, SelectControl, Slider, TagInput |

## Development

```sh
pnpm install
pnpm build       # dist/: components (ESM), components.css, styles/, types/
pnpm typecheck
pnpm test        # Vitest (happy-dom) and server rendering
pnpm icons       # regenerate src/icons/index.ts
```

Styles follow Apps SDK UI: one CSS module per component (`*.module.css`), processed by the PostCSS plugins
of `postcss/` (mixins, `light-dark()`, breakpoints, `@layer components`). Change tokens in
`src/styles/variables-*.css`, never in `dist/`.
