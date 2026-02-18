export class DependencyGraph {
  constructor() {
    this.g = new Map();
  }

  add_component(name) {
    const n = String(name || "").trim();
    if (!n) return;
    if (!this.g.has(n)) this.g.set(n, new Map());
  }

  add_dependency(from, to, weight = 1) {
    const a = String(from || "").trim();
    const b = String(to || "").trim();
    if (!a || !b) return;

    this.add_component(a);
    this.add_component(b);

    const w = Number(weight);
    this.g.get(a).set(b, Number.isFinite(w) ? w : 1);
  }

  _nodes() {
    return Array.from(this.g.keys());
  }

  _deps(name) {
    const m = this.g.get(name);
    return m ? Array.from(m.entries()) : [];
  }

  get_topological_order() {
    const nodes = this._nodes();
    const indeg = new Map();
    const rev = new Map();

    for (const n of nodes) {
      indeg.set(n, 0);
      rev.set(n, []);
    }

    for (const from of nodes) {
      for (const [to] of this._deps(from)) {
        indeg.set(from, (indeg.get(from) || 0) + 1);
        rev.get(to).push(from);
      }
    }

    const pushSorted = (arr, v) => {
      let i = 0;
      while (i < arr.length && arr[i].localeCompare(v) < 0) i++;
      arr.splice(i, 0, v);
    };

    const q = [];
    for (const n of nodes) {
      if ((indeg.get(n) || 0) === 0) pushSorted(q, n);
    }

    const order = [];
    while (q.length) {
      const x = q.shift();
      order.push(x);

      for (const dep of rev.get(x)) {
        indeg.set(dep, indeg.get(dep) - 1);
        if (indeg.get(dep) === 0) pushSorted(q, dep);
      }
    }

    return order.length === nodes.length ? order : null;
  }

  is_acyclic() {
    return this.get_topological_order() !== null;
  }

  to_dot() {
    const lines = ["digraph G {"];

    for (const from of this._nodes()) {
      const deps = this._deps(from);
      if (!deps.length) lines.push(`  "${from}";`);
      for (const [to, w] of deps) {
        if (w !== 1) lines.push(`  "${from}" -> "${to}" [label="${w}"];`);
        else lines.push(`  "${from}" -> "${to}";`);
      }
    }

    lines.push("}");
    return lines.join("\n");
  }

  critical_path() {
    const order = this.get_topological_order();
    if (!order) return null;

    const adj = new Map();
    for (const n of this._nodes()) adj.set(n, []);

    for (const from of this._nodes()) {
      for (const [to, w] of this._deps(from)) {
        adj.get(to).push([from, w]);
      }
    }

    const dist = new Map();
    const parent = new Map();
    for (const n of this._nodes()) dist.set(n, 0);

    for (const u of order) {
      for (const [v, w] of adj.get(u)) {
        const cand = dist.get(u) + (Number(w) || 1);
        if (cand > dist.get(v)) {
          dist.set(v, cand);
          parent.set(v, u);
        }
      }
    }

    let bestNode = order[0];
    for (const n of order) {
      if (dist.get(n) > dist.get(bestNode)) bestNode = n;
    }

    const path = [];
    let cur = bestNode;
    while (cur) {
      path.push(cur);
      cur = parent.get(cur);
    }
    path.reverse();

    return { time: dist.get(bestNode), path };
  }
}
