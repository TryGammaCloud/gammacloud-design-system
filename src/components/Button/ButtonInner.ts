import { type FunctionalComponent, h } from "vue"
import { wrapTextNodeSiblings } from "../../lib/renderHelpers"

/** Wraps the text nodes next to icons in spans, for the sibling selectors of the styles. */
export const ButtonInner: FunctionalComponent<{ as?: string }> = (props, { slots }) =>
  h(props.as ?? "span", wrapTextNodeSiblings(slots.default?.()))
ButtonInner.props = ["as"]
