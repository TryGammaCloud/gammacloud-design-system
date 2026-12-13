import type { InjectionKey } from "vue"

export const radioGroupKey: InjectionKey<{ readonly disabled: boolean }> = Symbol("radio-group")
