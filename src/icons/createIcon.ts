import { type FunctionalComponent, type SVGAttributes, h } from "vue"

export type IconComponent = FunctionalComponent<SVGAttributes>

/**
 * Builds an icon component: an inline SVG sized `1em` that inherits the text colour, like the icons
 * of Apps SDK UI. Every attribute given to the component (class, aria-label, width…) goes to the `<svg>`.
 */
export function createIcon(name: string, attrs: Record<string, string>, body: string): IconComponent {
  const Icon: IconComponent = (_props, { attrs: passed }) =>
    h("svg", {
      "width": "1em",
      "height": "1em",
      "aria-hidden": passed["aria-label"] || passed["aria-labelledby"] ? undefined : "true",
      ...attrs,
      ...passed,
      "innerHTML": body,
    })
  Icon.displayName = name
  return Icon
}
