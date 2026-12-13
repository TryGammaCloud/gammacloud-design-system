<script setup lang="ts">
import { computed } from "vue"
import { type LinkComponent, useLinkComponent } from "../DesignSystemProvider"
import { handlePressableMouseEnter } from "../../lib/helpers"
import s from "./Button.module.css"
import { ButtonInner } from "./ButtonInner"
import { type ButtonCommonProps, buttonDataAttributes } from "./shared"

/**
 * Port of Apps SDK UI's `<ButtonLink>`: a `<Button>` rendered as a link. `to` goes through the link component
 * of `DesignSystemProvider` (RouterLink, NuxtLink); external URLs open in a new tab.
 */
const props = withDefaults(
  defineProps<ButtonCommonProps & { href?: string; to?: string | object; external?: boolean; as?: LinkComponent }>(),
  { href: undefined, to: undefined, external: undefined, as: undefined, pill: true, disabled: false, block: false },
)
const defaultLink = useLinkComponent()
const target = computed(() => props.href ?? (typeof props.to === "string" ? props.to : ""))
const isExternal = computed(() => props.external ?? /^https?:\/\//.test(target.value))
const component = computed(() => props.as ?? (isExternal.value || props.to === undefined ? "a" : defaultLink))
const linkProps = computed(() =>
  isExternal.value
    ? { target: "_blank", rel: "noopener noreferrer", href: props.href ?? props.to }
    : component.value === "a"
      ? { href: props.href ?? props.to }
      : { to: props.to ?? props.href },
)
</script>

<template>
  <span
    v-if="disabled"
    role="link"
    :class="s.Button"
    v-bind="buttonDataAttributes(props)"
    aria-disabled="true"
    tabindex="-1"
  >
    <ButtonInner :class="s.ButtonInner"><slot /></ButtonInner>
  </span>
  <component :is="component" v-else v-bind="{ ...linkProps, ...buttonDataAttributes(props) }" :class="s.Button" @pointerenter="handlePressableMouseEnter">
    <ButtonInner :class="s.ButtonInner"><slot /></ButtonInner>
  </component>
</template>
