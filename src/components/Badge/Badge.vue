<script setup lang="ts">
import type { SemanticColors, Sizes, Variants } from "../../types"
import { ButtonInner as Content } from "../Button/ButtonInner"
import s from "./Badge.module.css"

/** Port of Apps SDK UI's `<Badge>`: emphasizes a detail with a status colour. */
withDefaults(
  defineProps<{
    variant?: Variants<"solid" | "soft" | "outline">
    size?: Sizes<"sm" | "md" | "lg">
    pill?: boolean
    color?: SemanticColors<"secondary" | "success" | "danger" | "warning" | "info" | "discovery">
  }>(),
  { variant: "soft", size: "sm", pill: false, color: "secondary" },
)
</script>

<template>
  <Content as="div" :class="s.Badge" :data-color="color" :data-size="size" :data-pill="pill ? '' : undefined" :data-variant="variant">
    <slot />
  </Content>
</template>
