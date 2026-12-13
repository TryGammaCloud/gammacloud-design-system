<script setup lang="ts">
import { provide } from "vue"
import { designSystemKey, type LinkComponent } from "./context"

/**
 * Shared settings of the components (port of `AppsSDKUIProvider`): the component that renders internal
 * links, such as `RouterLink` or `NuxtLink`, used by `ButtonLink` and `TextLink` for `to`.
 */
const props = defineProps<{ linkComponent: LinkComponent }>()
provide(designSystemKey, {
  get linkComponent() {
    return props.linkComponent
  },
})
</script>

<template>
  <slot />
</template>
