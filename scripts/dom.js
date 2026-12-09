export const findElement = (selector) => document.querySelector(selector);

export function add(parent, tag, value) {
  const node = document.createElement(tag);
  node.textContent = value;
  parent.append(node);
  return node;
}
