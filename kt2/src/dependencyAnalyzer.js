export class DependencyAnalyzer {
  constructor(graph) {
    this.graph = graph;
    this._memo = new Map();
  }

  find_dependencies_bfs(start) {
    const s = String(start || "").trim();
    if (!s || !this.graph.g.has(s)) return [];

    const visited = new Set([s]);
    let layer = [s];
    const out = [];

    while (layer.length) {
      const next = [];
      const level = new Set();

      for (const v of layer) {
        const deps = this.graph._deps(v);
        for (const [to] of deps) {
          level.add(to);
          if (!visited.has(to)) {
            visited.add(to);
            next.push(to);
          }
        }
      }

      if (!level.size) break;

      const arr = Array.from(level);
      arr.sort((a, b) => a.localeCompare(b));
      out.push(arr);

      layer = next;
    }

    return out;
  }

  
  find_dependencies_dfs(start) {
    const s = String(start || "").trim();
    if (!s || !this.graph.g.has(s)) return new Set();

    const res = new Set();
    const seen = new Set([s]);

    const dfs = (v) => {
      for (const [to] of this.graph._deps(v)) {
        if (!seen.has(to)) {
          seen.add(to);
          res.add(to);
          dfs(to);
        } else {
          res.add(to);
        }
      }
    };

    dfs(s);

    res.delete(s);
    return res;
  }

  find_dependencies_dfs_cached(start) {
    const s = String(start || "").trim();
    if (!s || !this.graph.g.has(s)) return new Set();

    const go = (v, stack) => {
      if (this._memo.has(v)) return this._memo.get(v);

      const out = new Set();
      stack.add(v);

      for (const [to] of this.graph._deps(v)) {
        out.add(to);
        if (!stack.has(to)) {
          for (const x of go(to, stack)) out.add(x);
        }
      }

      stack.delete(v);
      this._memo.set(v, out);
      return out;
    };

    const ans = new Set(go(s, new Set()));
    ans.delete(s);
    return ans;
  }
}

