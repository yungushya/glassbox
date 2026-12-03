export function getDocumentRect(element: HTMLElement, root: HTMLElement) {
  let top = 0;
  let left = 0;
  let node: HTMLElement | null = element;

  while (node && node !== root) {
    top += node.offsetTop;
    left += node.offsetLeft;
    node = node.offsetParent instanceof HTMLElement ? node.offsetParent : null;
  }

  return {
    top,
    left,
    width: element.offsetWidth,
    height: element.offsetHeight
  };
}
