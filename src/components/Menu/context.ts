import { type InjectionKey, type Ref, inject } from "vue"

export const menuKey: InjectionKey<{ open: Ref<boolean>; setOpen: (next: boolean) => void }> = Symbol("menu")

export const useMenuContext = () => {
  const context = inject(menuKey, null)
  if (!context) throw new Error("Menu parts must be used inside <Menu>")
  return context
}

export const submenuKey: InjectionKey<{ open: Ref<boolean>; setOpen: (next: boolean) => void }> = Symbol("submenu")

export const useSubmenuContext = () => {
  const context = inject(submenuKey, null)
  if (!context) throw new Error("Submenu parts must be used inside <MenuSub>")
  return context
}
