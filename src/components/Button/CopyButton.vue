<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue"
import { Check, Copy } from "../../icons"
import { type ClipboardContent, copyToClipboard } from "../../lib/copyToClipboard"
import { Animate } from "../Transition"
import Button from "./Button.vue"
import type { ButtonCommonProps } from "./shared"

/** Button that copies `copyValue` to the clipboard and shows a check for a moment. Slot prop: `copied`. */
const props = defineProps<
  ButtonCommonProps & {
    copyValue: string | ClipboardContent | (() => string) | (() => ClipboardContent)
    uniform?: boolean
    loading?: boolean
  }
>()
const emit = defineEmits<{ (event: "click", value: MouseEvent): void }>()
const copied = ref(false)
let timeout: ReturnType<typeof setTimeout> | undefined

const onClick = (event: MouseEvent) => {
  if (copied.value) return
  copied.value = true
  emit("click", event)
  void copyToClipboard(typeof props.copyValue === "function" ? props.copyValue() : props.copyValue)
  timeout = setTimeout(() => (copied.value = false), 1300)
}
onBeforeUnmount(() => timeout && clearTimeout(timeout))
</script>

<template>
  <Button v-bind="{ ...props, copyValue: undefined }" :aria-label="copied ? 'Copied' : 'Copy'" @click="onClick">
    <Animate
      class="h-[var(--button-icon-size)] w-[var(--button-icon-size)]"
      :initial="{ scale: 0.6 }"
      :enter="{ scale: 1, delay: 150, duration: 300 }"
      :exit="{ scale: 0.6, duration: 150 }"
      force-composite-layer
    >
      <Check v-if="copied" key="copied-icon" />
      <Copy v-else key="copy-icon" />
    </Animate>
    <slot :copied="copied" />
  </Button>
</template>
