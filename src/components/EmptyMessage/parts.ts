import { type FunctionalComponent, h } from "vue"
import type { SemanticColors, Sizes } from "../../types"
import s from "./EmptyMessage.module.css"

type Color = SemanticColors<"secondary" | "danger" | "warning">

export const EmptyMessageIcon: FunctionalComponent<{ size?: Sizes<"sm" | "md">; color?: Color }> = (props, { slots }) =>
  h("div", { "class": s.IconBadge, "data-size": props.size ?? "md", "data-color": props.color ?? "secondary" }, slots.default?.())
EmptyMessageIcon.props = ["size", "color"]

export const EmptyMessageTitle: FunctionalComponent<{ color?: Color }> = (props, { slots }) =>
  h("div", { "class": s.Title, "data-color": props.color ?? "secondary" }, slots.default?.())
EmptyMessageTitle.props = ["color"]

export const EmptyMessageDescription: FunctionalComponent = (_props, { slots }) => h("div", { class: s.Description }, slots.default?.())

export const EmptyMessageActionRow: FunctionalComponent = (_props, { slots }) => h("div", { class: s.ActionRow }, slots.default?.())
