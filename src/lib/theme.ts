import { onBeforeUnmount, onMounted, readonly, ref, type Ref } from "vue"

export type DocumentTheme = "light" | "dark"

/** Current theme of the document (`data-theme` or the `dark` class), updated when it changes. */
export function useDocumentTheme(): Readonly<Ref<DocumentTheme>> {
  const theme = ref<DocumentTheme>("light")
  let observer: MutationObserver | undefined
  onMounted(() => {
    theme.value = getDocumentTheme()
    observer = new MutationObserver(() => {
      theme.value = getDocumentTheme()
    })
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] })
  })
  onBeforeUnmount(() => observer?.disconnect())
  return readonly(theme)
}

export function getDocumentTheme() {
  const theme = document.documentElement.getAttribute("data-theme")

  if (theme === "dark" || theme === "light") {
    return theme
  }

  const darkMode = document.documentElement.classList.contains("dark")

  return darkMode ? "dark" : "light"
}

export function applyDocumentTheme(theme: "light" | "dark") {
  const htmlTag = document.documentElement
  htmlTag.setAttribute("data-theme", theme)
  htmlTag.style.colorScheme = theme
}
