import { onBeforeUnmount, onMounted, type Ref, ref } from "vue"

export type Breakpoint = "xs" | "sm" | "md" | "lg" | "xl" | "2xl"

// Mirrors the defaults of postcss.config.mjs, used when --breakpoint-* is not defined on :root.
const FALLBACK_BREAKPOINTS: Record<Breakpoint, number> = { "xs": 380, "sm": 576, "md": 768, "lg": 1024, "xl": 1280, "2xl": 1536 }

const resolveBreakpoint = (breakpoint: Breakpoint) => {
  const value = parseInt(
    getComputedStyle(document.documentElement).getPropertyValue(`--breakpoint-${breakpoint}`).trim(),
    10,
  )
  return value || FALLBACK_BREAKPOINTS[breakpoint]
}

/** `true` while the viewport is at least as wide as `breakpoint` (always `true` on the server). */
export const useBreakpoint = (breakpoint: Breakpoint): Ref<boolean> => {
  const matches = ref(typeof window === "undefined" || !window.matchMedia ? true : window.matchMedia(`(min-width: ${resolveBreakpoint(breakpoint)}px)`).matches)
  let media: MediaQueryList | undefined
  const update = () => (matches.value = !!media?.matches)
  onMounted(() => {
    if (!window.matchMedia) return
    media = window.matchMedia(`(min-width: ${resolveBreakpoint(breakpoint)}px)`)
    update()
    media.addEventListener("change", update)
  })
  onBeforeUnmount(() => media?.removeEventListener("change", update))
  return matches
}
