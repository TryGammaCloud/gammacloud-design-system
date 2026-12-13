import { type InjectionKey, type Ref, inject } from "vue"

export type PopoverContext = {
  open: Ref<boolean>
  setOpen: (next: boolean) => void
  showOnHover: Ref<boolean>
  onTriggerEnter: () => void
  onTriggerLeave: () => void
  onContentEnter: () => void
  onContentLeave: () => void
}

export const popoverKey: InjectionKey<PopoverContext> = Symbol("popover")

export const usePopoverContext = (): PopoverContext => {
  const context = inject(popoverKey, null)
  if (!context) throw new Error("Popover parts must be used inside <Popover>")
  return context
}
