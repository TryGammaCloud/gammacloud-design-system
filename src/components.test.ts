import { mount } from "@vue/test-utils"
import { createSSRApp, h } from "vue"
import { renderToString } from "vue/server-renderer"
import { describe, expect, it } from "vitest"
import { ArrowRight } from "./icons"
import {
  Alert,
  Avatar,
  Badge,
  Button,
  ButtonLink,
  Checkbox,
  CodeBlock,
  Input,
  SegmentedControl,
  SegmentedControlOption,
  Switch,
  TextLink,
} from "./index"

describe("components", () => {
  it("renders a button with its data attributes and wraps text next to an icon", () => {
    const wrapper = mount(Button, { props: { color: "secondary", variant: "outline", size: "lg" }, slots: { default: () => [h(ArrowRight), "Next"] } })
    const button = wrapper.get("button")
    expect(button.attributes("data-color")).toBe("secondary")
    expect(button.attributes("data-variant")).toBe("outline")
    expect(button.attributes("data-pill")).toBe("")
    expect(button.html()).toContain("<span>Next</span>")
  })

  it("does not emit click when disabled", async () => {
    const wrapper = mount(Button, { props: { disabled: true }, slots: { default: "Go" } })
    await wrapper.get("button").trigger("click")
    expect(wrapper.emitted("click")).toBeUndefined()
  })

  it("opens external links in a new tab", () => {
    const link = mount(ButtonLink, { props: { href: "https://example.com" }, slots: { default: "Docs" } }).get("a")
    expect(link.attributes("target")).toBe("_blank")
    expect(link.attributes("rel")).toBe("noopener noreferrer")
    expect(mount(TextLink, { props: { href: "/pricing" }, slots: { default: "Pricing" } }).get("a").attributes("target")).toBeUndefined()
  })

  it("renders badges, alerts and avatars", () => {
    expect(mount(Badge, { props: { color: "success" }, slots: { default: "Live" } }).attributes("data-color")).toBe("success")
    const alert = mount(Alert, { props: { color: "danger", title: "Failed", description: "Try again" } })
    expect(alert.attributes("role")).toBe("alert")
    expect(alert.text()).toContain("Try again")
    expect(mount(Avatar, { props: { name: "loïc" } }).text()).toBe("L")
  })

  it("binds v-model on inputs", async () => {
    let value: string | number | undefined = "a"
    const wrapper = mount(Input, { props: { "modelValue": value, "onUpdate:modelValue": (next?: string | number) => (value = next) } })
    await wrapper.get("input").setValue("hello")
    expect(value).toBe("hello")
  })

  it("highlights code", () => {
    const html = mount(CodeBlock, { props: { code: "const a = 1", language: "ts" } }).html()
    expect(html).toContain('class="token keyword"')
  })

  it("renders on the server", async () => {
    const app = createSSRApp({
      render: () => [
        h(Button, null, () => "Go"),
        h(Checkbox, { label: "Accept" }),
        h(Switch, { label: "Dark" }),
        h(SegmentedControl, { "ariaLabel": "Period", "modelValue": "m" }, () => [
          h(SegmentedControlOption, { value: "m" }, () => "Month"),
          h(SegmentedControlOption, { value: "y" }, () => "Year"),
        ]),
        h(CodeBlock, { code: "print(1)", language: "python" }),
      ],
    })
    const html = await renderToString(app)
    expect(html).toContain("Month")
    expect(html).toContain("token")
  })
})
