<script setup lang="ts">
import { computed } from "vue"
import { type LinkComponent, useLinkComponent } from "../DesignSystemProvider"
import s from "./TextLink.module.css"

/**
 * Port of Apps SDK UI's `<TextLink>`. `to` goes through the link component of `DesignSystemProvider`;
 * external URLs open in a new tab. Without `href` or `to`, renders a span with the role of a button.
 */
const props = withDefaults(
  defineProps<{ href?: string; to?: string | object; primary?: boolean; underline?: boolean; forceExternal?: boolean; as?: LinkComponent }>(),
  { href: undefined, to: undefined, primary: false, underline: undefined, forceExternal: undefined, as: undefined },
)
const defaultLink = useLinkComponent()
const target = computed(() => props.href ?? (typeof props.to === "string" ? props.to : ""))
const isExternal = computed(() => props.forceExternal ?? /^https?:\/\//.test(target.value))
const component = computed(() => props.as ?? (isExternal.value || props.to === undefined ? "a" : defaultLink))
const linkProps = computed(() =>
  isExternal.value
    ? { target: "_blank", rel: "noopener noreferrer", href: props.href ?? props.to }
    : component.value === "a"
      ? { href: props.href ?? props.to }
      : { to: props.to ?? props.href },
)
const data = computed(() => ({
  "data-primary": props.primary ? "" : undefined,
  "data-underline": (props.underline ?? !props.primary) ? "" : undefined,
}))
</script>

<template>
  <span v-if="!href && !to" :class="s.TextLink" v-bind="data" role="button"><slot /></span>
  <component :is="component" v-else :class="s.TextLink" v-bind="{ ...linkProps, ...data }"><slot /></component>
</template>
