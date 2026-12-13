import { Comment, Fragment, Text, type VNode, h, isVNode } from "vue"

/** Flattens fragments and merges adjacent text nodes, dropping comments. */
const flatten = (nodes: VNode[]): (VNode | string)[] => {
  const result: (VNode | string)[] = []
  let buffer = ""
  const flush = () => {
    if (buffer !== "") {
      result.push(buffer)
      buffer = ""
    }
  }
  const visit = (list: VNode[]) => {
    for (const node of list) {
      if (node.type === Comment) continue
      if (node.type === Fragment && Array.isArray(node.children)) {
        visit(node.children as VNode[])
        continue
      }
      if (node.type === Text) {
        buffer += String(node.children ?? "")
        continue
      }
      flush()
      result.push(node)
    }
  }
  visit(nodes)
  flush()
  return result
}

/**
 * Wraps the text nodes that have element siblings in a `<span>`, so the sibling selectors of the
 * component styles (`> svg + span`…) apply, like `wrapTextNodeSiblings` of Apps SDK UI.
 */
export const wrapTextNodeSiblings = (children: VNode[] | undefined): (VNode | string)[] => {
  if (!children) return []
  const flat = flatten(children)
  return flat.map((child) => {
    if (typeof child === "string") {
      if (!child.trim() || flat.length <= 1) return child
      return h("span", child)
    }
    if (isVNode(child) && typeof child.type === "string" && Array.isArray(child.children)) {
      return h(child.type, child.props, wrapTextNodeSiblings(child.children as VNode[]))
    }
    return child
  })
}
