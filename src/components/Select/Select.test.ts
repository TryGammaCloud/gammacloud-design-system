import { mount } from "@vue/test-utils"
import { nextTick } from "vue"
import { describe, expect, it } from "vitest"
import { Select } from "."
import { getTypeaheadOption } from "./utils"

const options = [
  { value: "fr", label: "Français" },
  { value: "en", label: "English" },
  { value: "de", label: "Deutsch", disabled: true },
]
const flush = async () => {
  for (let i = 0; i < 4; i += 1) await nextTick()
  await new Promise((resolve) => setTimeout(resolve, 0))
}

describe("Select", () => {
  it("shows the placeholder, then the selected label", async () => {
    const wrapper = mount(Select, { props: { options, modelValue: "" } })
    expect(wrapper.text()).toContain("Select...")
    await wrapper.setProps({ modelValue: "en" })
    expect(wrapper.text()).toContain("English")
  })

  it("opens on pointer down and selects an option", async () => {
    let value: string | string[] = ""
    const wrapper = mount(Select, {
      attachTo: document.body,
      props: { options, "modelValue": value, "onUpdate:modelValue": (next: string | string[]) => (value = next) },
    })
    await wrapper.get("[role=button]").trigger("pointerdown", { button: 0 })
    await flush()
    const rendered = Array.from(document.querySelectorAll<HTMLElement>("[data-option-id]"))
    expect(rendered.map((node) => node.textContent?.trim())).toEqual(["Français", "English", "Deutsch"])
    rendered[1]!.dispatchEvent(new Event("pointerup", { bubbles: true }))
    await flush()
    expect(value).toBe("en")
    wrapper.unmount()
  })

  it("summarizes multiple values", () => {
    const wrapper = mount(Select, { props: { options, multiple: true, modelValue: ["fr", "en"] } })
    expect(wrapper.text()).toContain("2 selected")
  })

  it("finds typeahead matches after the highlighted option", () => {
    expect(getTypeaheadOption(options, "e", "fr")?.value).toBe("en")
    expect(getTypeaheadOption(options, "d")).toBeUndefined()
  })
})
describe("Select attributes", () => {
  it("names the trigger with aria-label", () => {
    const wrapper = mount(Select, { props: { options: [{ value: "a", label: "A" }], modelValue: "a", "aria-label": "Size" } as never })
    expect(wrapper.get('[aria-haspopup="listbox"]').attributes("aria-label")).toBe("Size")
  })
})
