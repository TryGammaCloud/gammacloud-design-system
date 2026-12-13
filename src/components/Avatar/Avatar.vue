<script setup lang="ts">
import { type Component, computed, ref, watch } from "vue"
import { toCssVariables } from "../../lib/helpers"
import type { SemanticColors, Variants } from "../../types"
import s from "./Avatar.module.css"

/**
 * Port of Apps SDK UI's `<Avatar>`: image, icon, overflow count or initial of `name`, in that order.
 * Renders a button when `interactive` (listen to `click`), a presentational span otherwise.
 */
const props = withDefaults(
  defineProps<{
    size?: number
    overflowCount?: number
    name?: string
    color?: SemanticColors<"primary" | "secondary" | "success" | "info" | "discovery" | "danger">
    variant?: Variants<"soft" | "solid">
    imageUrl?: string
    icon?: Component
    interactive?: boolean
  }>(),
  { size: undefined, overflowCount: undefined, name: "", color: "secondary", variant: "soft", imageUrl: undefined, icon: undefined, interactive: false },
)
// Gravatar images served through Auth0 show two initials instead of one: use our initial instead.
const url = computed(() =>
  props.imageUrl && !(props.imageUrl.includes("gravatar.com") && props.imageUrl.includes("cdn.auth0.com")) ? props.imageUrl : undefined,
)
const status = ref<"error" | "loaded">()
watch(url, () => (status.value = undefined))
const count = computed(() =>
  props.overflowCount
    ? new Intl.NumberFormat("en", { notation: "compact", compactDisplay: "short", maximumFractionDigits: 0 })
        .format(props.overflowCount)
        .toLocaleLowerCase()
    : "",
)
</script>

<template>
  <component
    :is="interactive ? 'button' : 'span'"
    :class="s.Avatar"
    :style="toCssVariables({ 'avatar-size': size })"
    :role="interactive ? undefined : 'presentation'"
    :data-color="color"
    :data-variant="variant"
    :type="interactive ? 'button' : undefined"
  >
    <span v-if="url && status !== 'error'" :class="s.AvatarImageContainer">
      <img
        :src="url"
        :class="s.AvatarImage"
        :data-loaded="status === 'loaded' ? '' : undefined"
        alt=""
        role="presentation"
        @load="status = 'loaded'"
        @error="status = 'error'"
      />
    </span>
    <component :is="icon" v-else-if="icon" :class="s.AvatarIcon" />
    <span v-else-if="overflowCount" :class="s.AvatarOverflowCount" :data-letter-count="count.length">
      <span :class="s.AvatarOverflowCountSymbol">+</span>{{ count }}
    </span>
    <span v-else :class="s.AvatarInitial">{{ name.charAt(0).toUpperCase() }}</span>
  </component>
</template>
