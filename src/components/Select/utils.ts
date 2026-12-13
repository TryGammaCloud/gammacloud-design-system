import type { Component } from "vue"

export type Option<T extends string = string> = {
  value: T
  label: string
  /** Disable the option */
  disabled?: boolean
  /** Displayed as secondary text below the option `label` */
  description?: string
  tooltip?: { content: string; maxWidth?: number }
}

export type OptionGroup<T extends Option> = {
  label: string
  options: T[]
  optionsLimit?: { label: string; limit: number }
}

export type Options<T extends Option> = T[] | OptionGroup<T>[]

export type SelectAction = {
  /** Unique ID to identify the action with */
  id: string
  /** Label displayed for the action */
  label: string
  /** Icon displayed to the left of the action */
  icon?: Component
  /** Custom class applied to the action container */
  class?: string
  /** Callback invoked when the action is pressed */
  onSelect: (actionId: string) => void
}

export type SearchPredicate<T extends Option> = (option: T, searchTerm: string) => boolean

export type PopoverSide = "top" | "bottom"
export type PopoverAlign = "start" | "center" | "end"

export const HARD_OPTIONS_LIMIT = 300
export const DEFAULT_OPTIONS_LIMIT = { limit: 100, label: "Show all" }

export const isOptionGroup = <T extends Option>(option: T | OptionGroup<T>): option is OptionGroup<T> =>
  "options" in option

export const isOptionGroupArray = <T extends Option>(options: Options<T>): options is OptionGroup<T>[] =>
  !!options[0] && isOptionGroup(options[0])

export const flattenOptions = <T extends Option>(options: Options<T>): T[] =>
  isOptionGroupArray(options) ? options.flatMap((group) => group.options) : options

export const defaultSearchPredicate = (option: Option, searchTerm: string) =>
  option.label.toLowerCase().includes(searchTerm)

export const filterOptions = <T extends Option>(
  options: Options<T>,
  searchTerm: string,
  predicate: SearchPredicate<T>,
): Options<T> => {
  const searchValue = searchTerm.trim().toLocaleLowerCase()
  if (!searchValue) return options
  const matches = (option: T) => predicate(option, searchValue)
  if (isOptionGroupArray(options)) {
    return options.reduce<OptionGroup<T>[]>((acc, group) => {
      const filtered = group.options.filter(matches)
      if (filtered.length) acc.push({ ...group, options: filtered })
      return acc
    }, [])
  }
  return options.filter(matches)
}

export const getFirstValidOption = <T extends Option>(options: Options<T>): T | undefined =>
  flattenOptions(options).find((option) => !option.disabled)

export const getOptionByValue = <T extends Option>(options: Options<T>, value: string): T | undefined =>
  flattenOptions(options).find((option) => option.value === value)

export const getOptionsByValues = <T extends Option>(options: Options<T>, values: string[]): T[] => {
  const lookup = new Set(values)
  return flattenOptions(options).filter((option) => lookup.has(option.value))
}

const MAX_DOM_CRAWLS = 40

export const findOptionByValue = (value: string, container: HTMLElement) =>
  container.querySelector(`[data-option-id="${CSS.escape(value)}"]`)

const isValidOptionNode = (node: Element) => node.matches("[data-option-id]:not([data-disabled])")

const crawl = (value: string, container: HTMLElement, direction: "nextElementSibling" | "previousElementSibling") => {
  let node = findOptionByValue(value, container)?.[direction]
  for (let steps = 0; node && steps < MAX_DOM_CRAWLS; steps += 1) {
    if (isValidOptionNode(node)) return node
    node = node[direction]
  }
  return undefined
}
export const findNextOption = (value: string, container: HTMLElement) => crawl(value, container, "nextElementSibling")
export const findPreviousOption = (value: string, container: HTMLElement) =>
  crawl(value, container, "previousElementSibling")

/** Accumulates typed characters for 500 ms; repeating one character cycles through the options it starts. */
export const createTypeahead = () => {
  let current = ""
  let timeoutId: ReturnType<typeof setTimeout> | undefined
  return (input: string) => {
    const char = input.toLowerCase()
    current += char
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => {
      current = ""
    }, 500)
    return char.repeat(current.length) === current ? char : current
  }
}

export const isValidTypeaheadChar = (char: string): boolean => /^[a-zA-Z0-9]$/.test(char)

export const getTypeaheadOption = <T extends Option>(
  options: Options<T>,
  typeahead: string,
  currentHighlightValue?: string,
): T | undefined => {
  let before: T | undefined
  let foundHighlighted = !currentHighlightValue
  for (const option of flattenOptions(options)) {
    if (option.value === currentHighlightValue) {
      foundHighlighted = true
      continue
    }
    if (option.disabled || !option.label.toLowerCase().startsWith(typeahead)) continue
    if (foundHighlighted) return option
    before ??= option
  }
  return before
}
