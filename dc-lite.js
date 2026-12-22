/* Tiny runtime for the exported pages: {{holes}}, <sc-if>, <sc-for>, on* handlers, ref, setState. */
(function () {
  function get(scope, path) {
    path = path.trim();
    if (path === 'true') return true;
    if (path === 'false') return false;
    return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, scope);
  }
  var HOLE = /\{\{([^}]+)\}\}/g;
  function interp(str, scope) {
    return str.replace(HOLE, function (_, p) { var v = get(scope, p); return v == null ? '' : String(v); });
  }
  function soleHole(str) { var m = /^\s*\{\{([^}]+)\}\}\s*$/.exec(str); return m ? m[1] : null; }

  function render(node, scope, out) {
    if (node.nodeType === 3) { out.push(document.createTextNode(interp(node.nodeValue, scope))); return; }
    if (node.nodeType !== 1) return;
    var tag = node.tagName.toLowerCase();
    var kids = node.content ? node.content.childNodes : node.childNodes;
    if (tag === 'sc-if' || tag === 'sc-for') {
      var box = document.createElement(tag); box.style.display = 'contents'; box.__on = {};
      var inner = [];
      if (tag === 'sc-if') {
        if (get(scope, soleHole(node.getAttribute('value')) || 'false')) for (var i = 0; i < kids.length; i++) render(kids[i], scope, inner);
      } else {
        var list = get(scope, soleHole(node.getAttribute('list')) || '') || [];
        var as = node.getAttribute('as') || 'item';
        list.forEach(function (item, idx) {
          var s = Object.create(scope); s[as] = item; s.index = idx;
          for (var i = 0; i < kids.length; i++) render(kids[i], s, inner);
        });
      }
      inner.forEach(function (c) { box.appendChild(c); });
      out.push(box);
      return;
    }
    var el = node.namespaceURI === 'http://www.w3.org/1999/xhtml' ? document.createElement(node.localName) : document.createElementNS(node.namespaceURI, node.localName);
    el.__on = {};
    for (var a = 0; a < node.attributes.length; a++) {
      var at = node.attributes[a], name = at.name, val = at.value;
      if (name.indexOf('hint-') === 0) continue;
      var hole = soleHole(val);
      if (name.length > 2 && name.indexOf('on') === 0 && hole) { el.__on[name.slice(2).toLowerCase()] = get(scope, hole); continue; }
      if (name === 'ref' && hole) { el.__ref = get(scope, hole); continue; }
      el.setAttribute(name, interp(val, scope));
    }
    var childOut = [];
    for (var j = 0; j < kids.length; j++) render(kids[j], scope, childOut);
    childOut.forEach(function (c) { el.appendChild(c); });
    out.push(el);
  }

  function bind(live, fresh) {
    live.__on = fresh.__on || {};
    live.__ref = fresh.__ref;
    live.__bound = live.__bound || {};
    Object.keys(live.__on).forEach(function (evt) {
      if (live.__bound[evt]) return;
      live.__bound[evt] = true;
      live.addEventListener(evt, function (e) { var f = live.__on[evt]; if (typeof f === 'function') f(e); });
    });
  }
  function morphChildren(parent, freshList) {
    var live = Array.prototype.slice.call(parent.childNodes);
    for (var i = 0; i < freshList.length; i++) {
      var f = freshList[i], l = live[i];
      if (!l) { parent.appendChild(f); bindTree(f); continue; }
      if (l.nodeType !== f.nodeType || (l.nodeType === 1 && l.tagName !== f.tagName)) { parent.replaceChild(f, l); bindTree(f); continue; }
      if (l.nodeType === 3) { if (l.nodeValue !== f.nodeValue) l.nodeValue = f.nodeValue; continue; }
      if (l.nodeType === 1 && l.hasAttribute('data-dc-keep')) continue;
      var la = l.attributes, fa = f.attributes, k;
      for (k = la.length - 1; k >= 0; k--) if (!f.hasAttribute(la[k].name)) l.removeAttribute(la[k].name);
      for (k = 0; k < fa.length; k++) if (l.getAttribute(fa[k].name) !== fa[k].value) l.setAttribute(fa[k].name, fa[k].value);
      bind(l, f);
      morphChildren(l, Array.prototype.slice.call(f.childNodes));
    }
    for (var r = live.length - 1; r >= freshList.length; r--) parent.removeChild(live[r]);
  }
  function bindTree(el) {
    if (el.nodeType !== 1) return;
    bind(el, el);
    for (var i = 0; i < el.childNodes.length; i++) bindTree(el.childNodes[i]);
  }
  function refs(el) {
    if (el.nodeType !== 1) return;
    if (typeof el.__ref === 'function') el.__ref(el);
    for (var i = 0; i < el.childNodes.length; i++) refs(el.childNodes[i]);
  }

  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (p) {
    var self = this;
    Object.assign(this.state, typeof p === 'function' ? p(this.state) : p);
    if (this.__queued) return;
    this.__queued = true;
    Promise.resolve().then(function () { self.__queued = false; self.__render(); });
  };
  DCLogic.prototype.renderVals = function () { return {}; };
  DCLogic.prototype.__render = function () {
    if (!this.__tpl) return;
    var scope = this.renderVals() || {};
    var out = [];
    var kids = this.__tpl.content.childNodes;
    for (var i = 0; i < kids.length; i++) render(kids[i], scope, out);
    morphChildren(this.__root, out);
    refs(this.__root);
  };
  window.DCLogic = DCLogic;

  window.dcBoot = function (Component, props) {
    var inst = new Component(props);
    var tpl = document.getElementById('dc-tpl');
    if (tpl) { inst.__tpl = tpl; inst.__root = document.getElementById('dc-root'); inst.__render(); }
    if (inst.componentDidMount) inst.componentDidMount();
    window.addEventListener('pagehide', function () { if (inst.componentWillUnmount) inst.componentWillUnmount(); });
  };
})();
