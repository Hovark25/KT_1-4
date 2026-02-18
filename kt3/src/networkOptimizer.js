import { Heap } from "./heap.js";

class DSU {
  constructor(n) {
    this.p = Array.from({ length: n }, (_, i) => i);
    this.r = Array(n).fill(0);
  }
  find(x) {
    while (this.p[x] !== x) {
      this.p[x] = this.p[this.p[x]];
      x = this.p[x];
    }
    return x;
  }
  union(a, b) {
    a = this.find(a);
    b = this.find(b);
    if (a === b) return false;
    if (this.r[a] < this.r[b]) [a, b] = [b, a];
    this.p[b] = a;
    if (this.r[a] === this.r[b]) this.r[a]++;
    return true;
  }
}

export class NetworkOptimizer {
  constructor(graph) {
    this.g = graph;
  }

  minimum_spanning_tree_Kruskal() {
    const n = this.g.names.length;
    const edges = this.g.edgesUndirected().slice().sort((a, b) => a.w - b.w);

    const dsu = new DSU(n);
    const mst = [];
    let total = 0;

    for (const e of edges) {
      if (dsu.union(e.u, e.v)) {
        mst.push([this.g.names[e.u], this.g.names[e.v], e.w]);
        total += e.w;
        if (mst.length === n - 1) break;
      }
    }

    return { edges: mst, total };
  }

  minimum_spanning_tree_Prim(start = null) {
    const n = this.g.names.length;
    if (!n) return { edges: [], total: 0 };

    const startIdx = start && this.g.idx.has(start) ? this.g.idx.get(start) : 0;

    const und = Array.from({ length: n }, () => []);
    for (const e of this.g.edgesUndirected()) {
      und[e.u].push({ to: e.v, w: e.w });
      und[e.v].push({ to: e.u, w: e.w });
    }

    const used = Array(n).fill(false);
    used[startIdx] = true;

    const pq = new Heap((a, b) => a.w - b.w);
    for (const e of und[startIdx]) pq.push({ from: startIdx, to: e.to, w: e.w });

    const mst = [];
    let total = 0;

    while (pq.size() && mst.length < n - 1) {
      const e = pq.pop();
      if (!e) break;
      if (used[e.to]) continue;

      used[e.to] = true;
      mst.push([this.g.names[e.from], this.g.names[e.to], e.w]);
      total += e.w;

      for (const nx of und[e.to]) {
        if (!used[nx.to]) pq.push({ from: e.to, to: nx.to, w: nx.w });
      }
    }

    return { edges: mst, total };
  }
}
