<script lang="ts">
const loadedSources = new Set<string>()
</script>

<script setup lang="ts">
import { ref, watch } from "vue"
import s from "./Image.module.css"

/** Port of Apps SDK UI's `<Image>`: fades in once loaded, renders nothing when the image fails. */
const props = withDefaults(defineProps<{ src?: string; draggable?: boolean; forceRenderAfterLoadFail?: boolean }>(), {
  src: undefined,
  draggable: false,
  forceRenderAfterLoadFail: false,
})
const emit = defineEmits<{ (event: "load" | "error", value: Event): void }>()
const loaded = ref(!!props.src && loadedSources.has(props.src))
const failed = ref(false)
watch(
  () => props.src,
  (src) => {
    loaded.value = !!src && loadedSources.has(src)
    failed.value = false
  },
)
const onLoad = (event: Event) => {
  loaded.value = true
  if (props.src) loadedSources.add(props.src)
  emit("load", event)
}
const onError = (event: Event) => {
  failed.value = true
  emit("error", event)
}
</script>

<template>
  <img
    v-if="src && (forceRenderAfterLoadFail || !failed)"
    :src="src"
    :class="s.Image"
    :draggable="draggable"
    :data-loaded="loaded || (failed && forceRenderAfterLoadFail) ? '' : undefined"
    @load="onLoad"
    @error="onError"
  />
</template>
