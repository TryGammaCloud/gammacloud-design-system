import type { ControlSize, SemanticColors, Sizes, Variants } from "../../types"

/** Props shared by `Button` and `ButtonLink`. */
export type ButtonCommonProps = {
  /** Color for the button. @default "primary" */
  color?: SemanticColors<"primary" | "secondary" | "danger" | "success" | "info" | "discovery" | "caution" | "warning">
  /** Style variant. @default "solid" */
  variant?: Variants<"solid" | "soft" | "outline" | "ghost">
  /** Fully rounded pill shape. @default true */
  pill?: boolean
  /** Disables the button visually and from interactions. */
  disabled?: boolean
  /** "relaxed" uses a default cursor instead of not-allowed when disabled. */
  disabledTone?: "relaxed"
  /** Takes 100% of the available width. */
  block?: boolean
  /** Negative margin to optically align the button with the surrounding content. */
  opticallyAlign?: "start" | "end"
  /** Height: 3xs 22px, 2xs 24px, xs 26px, sm 28px, md 32px, lg 36px, xl 40px, 2xl 44px, 3xl 48px. @default "md" */
  size?: ControlSize
  /** Size of the icons, defaults to the value from `size`. */
  iconSize?: Sizes<"sm" | "md" | "lg" | "xl" | "2xl">
  /** Gutter on the edges, defaults to the value from `size`. */
  gutterSize?: Sizes<"3xs" | "2xs" | "xs" | "sm" | "md" | "lg" | "xl">
}

export const buttonDataAttributes = (props: ButtonCommonProps) => ({
  "data-color": props.color ?? "primary",
  "data-variant": props.variant ?? "solid",
  "data-pill": props.pill === false ? undefined : "",
  "data-block": props.block ? "" : undefined,
  "data-optically-align": props.opticallyAlign,
  "data-size": props.size ?? "md",
  "data-gutter-size": props.gutterSize,
  "data-icon-size": props.iconSize,
  "data-disabled": props.disabled ? "" : undefined,
  "data-disabled-tone": props.disabled ? props.disabledTone : undefined,
})
