import { mount } from "@vue/test-utils"
import { DateTime } from "luxon"
import { createSSRApp, h, nextTick } from "vue"
import { renderToString } from "vue/server-renderer"
import { describe, expect, it } from "vitest"
import {
  AnimateLayout,
  AnimateLayoutGroup,
  createMarkdownDirective,
  DatePicker,
  DateRangePicker,
  Markdown,
  Slider,
  type Tag,
  TagInput,
} from "../index"

describe("Markdown", () => {
  it("renders GFM, code blocks and links, and never interprets raw HTML", () => {
    const source = "# Titre\n\n| a | b |\n| - | - |\n| 1 | 2 |\n\n```ts\nconst a = 1\n```\n\n[site](https://gammacloud.ai) [x](javascript:alert(1))\n\n<script>alert(1)</script>"
    const html = mount(Markdown, { props: { source } }).html()
    expect(html).toContain("<h1>Titre</h1>")
    expect(html).toContain("<table>")
    expect(html).toContain('class="token keyword"')
    expect(html).toContain('href="https://gammacloud.ai"')
    expect(html).not.toContain("javascript:")
    expect(html).not.toContain("<script>")
    expect(html).toContain("&lt;script&gt;")
  })

  it("renders directives", () => {
    const badge = createMarkdownDirective<{ label: string }>({
      name: "badge",
      mode: "inline",
      render: ({ label }) => h("mark", label),
    })
    const html = mount(Markdown, { props: { source: `Statut${badge({ label: "OK" })}`, directives: [badge] } }).html()
    expect(html).toContain("<mark>OK</mark>")
  })
})

describe("Slider", () => {
  it("steps with the arrow keys and clamps", async () => {
    let value = 5
    const wrapper = mount(Slider, {
      props: { "min": 0, "max": 10, "step": 1, "modelValue": value, "onUpdate:modelValue": (next: number) => (value = next) },
    })
    await wrapper.get("input").trigger("keydown", { key: "ArrowUp", shiftKey: true })
    expect(value).toBe(10)
    await wrapper.get("input").trigger("keydown", { key: "Home" })
    expect(value).toBe(0)
  })
})

describe("TagInput", () => {
  it("creates tags on delimiters, validates them and ignores duplicates", async () => {
    let tags: Tag[] = []
    const wrapper = mount(TagInput, {
      props: {
        "modelValue": tags,
        "validator": (value: string) => value.includes("@"),
        "onUpdate:modelValue": async (next: Tag[]) => {
          tags = next
          await wrapper.setProps({ modelValue: next })
        },
      },
    })
    const input = wrapper.get("input")
    await input.setValue("a@b.fr")
    await input.trigger("keydown", { key: "," })
    await input.setValue("nope")
    await input.trigger("keydown", { key: "Enter" })
    await input.setValue("a@b.fr")
    await input.trigger("keydown", { key: "Enter" })
    expect(tags).toEqual([
      { value: "a@b.fr", valid: true },
      { value: "nope", valid: false },
    ])
  })
})

describe("Date pickers", () => {
  it("shows the formatted date or the placeholder", () => {
    const date = DateTime.fromISO("2026-03-14")
    expect(mount(DatePicker, { props: { modelValue: date } }).text()).toContain("03/14/26")
    expect(mount(DatePicker).text()).toContain("Select date...")
  })

  it("shows a range, or the shortcut it matches", () => {
    const range: [DateTime, DateTime] = [DateTime.fromISO("2026-03-01"), DateTime.fromISO("2026-03-14")]
    expect(mount(DateRangePicker, { props: { modelValue: range } }).text()).toContain("03/01/26-03/14/26")
    const shortcuts = [{ label: "Début mars", getDateRange: () => range }]
    expect(mount(DateRangePicker, { props: { modelValue: range, shortcuts } }).text()).toContain("Début mars")
  })

  it("opens the calendar and selects a day", async () => {
    let value: DateTime | null = DateTime.fromISO("2026-03-14")
    const wrapper = mount(DatePicker, {
      attachTo: document.body,
      props: { "modelValue": value, "onUpdate:modelValue": (next: DateTime | null) => (value = next) },
    })
    await wrapper.get("[role=button]").trigger("click")
    await new Promise((resolve) => setTimeout(resolve, 20))
    await nextTick()
    const days = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-calendar] button"))
    expect(days).toHaveLength(31)
    days[19]!.click()
    expect(value?.toISODate()).toBe("2026-03-20")
    wrapper.unmount()
  })
})

describe("Layout animations", () => {
  it("render their children on the server", async () => {
    const app = createSSRApp({
      render: () => [
        h(AnimateLayout, null, () => h("p", { key: "a" }, "un")),
        h(AnimateLayoutGroup, null, () => [h("p", { key: "b" }, "deux"), h("p", { key: "c" }, "trois")]),
      ],
    })
    const html = await renderToString(app)
    expect(html).toContain("un")
    expect(html).toContain("deux")
    expect(html).toContain("trois")
  })
})
