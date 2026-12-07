export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  if (props && typeof props === 'object') {
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'text') {
        node.textContent = String(v);
      } else if (k === 'html') {
        node.innerHTML = String(v);
      } else if (k === 'class' || k === 'className') {
        node.className = String(v);
      } else if (k === 'style') {
        if (typeof v === 'string') node.style.cssText = v;
        else Object.assign(node.style, v);
      } else if (k === 'dataset' && typeof v === 'object') {
        for (const [dk, dv] of Object.entries(v)) {
          if (dv !== undefined && dv !== null) node.dataset[dk] = String(dv);
        }
      } else if (k.startsWith('on') && typeof v === 'function') {
        node.addEventListener(k.slice(2).toLowerCase(), v);
      } else if (k in node && k !== 'list' && k !== 'type' && k !== 'role') {
        try { node[k] = v; } catch { node.setAttribute(k, String(v)); }
      } else if (v === true) {
        node.setAttribute(k, '');
      } else {
        node.setAttribute(k, String(v));
      }
    }
  }
  const addChild = c => {
    if (c === undefined || c === null || c === false) return;
    if (Array.isArray(c)) { c.forEach(addChild); return; }
    if (typeof c === 'string' || typeof c === 'number') {
      node.appendChild(document.createTextNode(String(c)));
    } else {
      node.appendChild(c);
    }
  };
  children.forEach(addChild);
  return node;
}
