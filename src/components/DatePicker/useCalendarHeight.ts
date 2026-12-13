import { type Ref, watch, type WatchSource } from "vue"
import { waitForAnimationFrame } from "../../lib/helpers"

/** Sizes the calendar container to its tallest entering month, animating after the first measure. */
export const useCalendarHeight = (container: Ref<HTMLElement | undefined>, source: WatchSource) => {
  watch(
    source,
    () =>
      waitForAnimationFrame(() => {
        const element = container.value
        if (!element) return
        let maxHeight = -Infinity
        element.querySelectorAll<HTMLElement>("[data-calendar]").forEach((calendar) => {
          if (calendar.closest("[data-exiting]")) return
          maxHeight = Math.max(maxHeight, calendar.clientHeight)
        })
        if (maxHeight > -Infinity) element.style.height = `${maxHeight}px`
        if (!element.style.transition)
          waitForAnimationFrame(() => (element.style.transition = "height 0.25s var(--cubic-move)"))
      }),
    { immediate: true, flush: "post" },
  )
}
