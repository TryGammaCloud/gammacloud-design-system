<script setup lang="ts">
import { DropdownMenuItem } from "reka-ui"
import { computed } from "vue"
import { type LinkComponent, useLinkComponent } from "../DesignSystemProvider"
import s from "./Menu.module.css"

/** Link item of a `<Menu>`; `to` goes through the link component of `DesignSystemProvider`. */
const props = defineProps<{ href?: string; to?: string | object; disabled?: boolean; as?: LinkComponent }>()
const defaultLink = useLinkComponent()
const path = computed(() => props.href ?? (typeof props.to === "string" ? props.to : ""))
const isExternal = computed(() => /^https?:\/\//.test(path.value))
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
  <DropdownMenuItem as-child :class="s.MenuItem" :disabled="disabled">
    <component :is="component" v-bind="linkProps"><span :class="s.PressableInner"><slot /></span></component>
  </DropdownMenuItem>
</template>
