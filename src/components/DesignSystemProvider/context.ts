import { type Component, type InjectionKey, inject } from "vue"

export type LinkComponent = Component | "a"

export const designSystemKey: InjectionKey<{ linkComponent: LinkComponent }> = Symbol("gammacloud-design-system")

/** Link component of the application (RouterLink, NuxtLink…), `a` without a provider. */
export const useLinkComponent = (): LinkComponent => inject(designSystemKey, null)?.linkComponent ?? "a"
