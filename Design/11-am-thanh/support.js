// Runtime tối thiểu để mở bảng .dc.html trực tiếp trong trình duyệt (file:// hoặc server tĩnh).
// Chỉ chạy khi KHÔNG có runtime Claude Design (window.DCLogic chưa tồn tại).
// Hỗ trợ: <script type="text/x-dc"> định nghĩa `class Component extends DCLogic { renderVals() }`,
// {{ a.b }} trong chữ và thuộc tính, onXxx="{{ fn }}", <sc-for list="{{ arr }}" as="x">.
(function () {
  if (window.DCLogic) return;

  class DCLogic {
    constructor() { this.state = {}; }
    setState(patch) {
      this.state = Object.assign({}, this.state, patch);
      if (this.__render) this.__render();
    }
    renderVals() { return {}; }
  }
  window.DCLogic = DCLogic;

  const ONE = /^\s*\{\{\s*([\w$.]+)\s*\}\}\s*$/;
  const ANY = /\{\{\s*([\w$.]+)\s*\}\}/g;

  function lookup(scope, path) {
    return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), scope);
  }
  function interp(str, scope) {
    return str.replace(ANY, (_, p) => {
      const v = lookup(scope, p);
      return v == null ? '' : String(v);
    });
  }

  function processChildren(parent, scope) {
    Array.from(parent.childNodes).forEach((n) => processNode(n, scope));
  }

  function processNode(node, scope) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.nodeValue.includes('{{')) node.nodeValue = interp(node.nodeValue, scope);
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;

    if (node.tagName === 'SC-FOR') {
      const m = (node.getAttribute('list') || '').match(ONE);
      const list = (m && lookup(scope, m[1])) || [];
      const as = node.getAttribute('as') || 'item';
      const frag = document.createDocumentFragment();
      list.forEach((item, index) => {
        const inner = document.createElement('div');
        inner.innerHTML = node.innerHTML;
        const sub = Object.assign(Object.create(scope), { [as]: item, index });
        processChildren(inner, sub);
        while (inner.firstChild) frag.appendChild(inner.firstChild);
      });
      node.replaceWith(frag);
      return;
    }

    Array.from(node.attributes).forEach((attr) => {
      if (!attr.value.includes('{{')) return;
      const name = attr.name;
      const single = attr.value.match(ONE);
      if (name.startsWith('on') && single) {
        const fn = lookup(scope, single[1]);
        node.removeAttribute(name);
        if (typeof fn === 'function') node.addEventListener(name.slice(2).toLowerCase(), fn);
      } else {
        node.setAttribute(name, interp(attr.value, scope));
      }
    });
    processChildren(node, scope);
  }

  function boot() {
    const host = document.querySelector('x-dc');
    const script = document.querySelector('script[type="text/x-dc"]');
    if (!host || !script) return;
    const helmet = host.querySelector('helmet');
    // Mẫu = mọi thứ trong <x-dc> trừ <helmet> (font/style giữ nguyên tại chỗ).
    const template = Array.from(host.childNodes).filter((n) => n !== helmet).map((n) => n.cloneNode(true));
    let Component;
    try {
      Component = new Function(script.textContent + '\n;return typeof Component !== "undefined" ? Component : null;')();
    } catch (e) {
      console.error('[support.js] Lỗi script bảng:', e);
      return;
    }
    if (!Component) return;
    const inst = new Component();
    let rendered = Array.from(host.childNodes).filter((n) => n !== helmet);
    inst.__render = () => {
      const vals = inst.renderVals() || {};
      const box = document.createElement('div');
      template.forEach((n) => box.appendChild(n.cloneNode(true)));
      processChildren(box, vals);
      const next = Array.from(box.childNodes);
      const anchor = rendered[0] || null;
      next.forEach((n) => host.insertBefore(n, anchor));
      rendered.forEach((n) => n.remove());
      rendered = next;
    };
    inst.__render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
