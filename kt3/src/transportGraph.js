import { Heap } from "./heap.js";

export class TransportGraph {
  constructor() {
    this.idx = new Map();
    this.names = [];
    this.adj = [];
    this.routes = [];
  }

  add_station(name) {
    const n = String(name || "").trim();
    if (!n) return;
    if (this.idx.has(n)) return;
    const id = this.names.length;
    this.idx.set(n, id);
    this.names.push(n);
    this.adj.push([]);
  }

  add_route(from, to, weight) {
    const a = String(from || "").trim();
    const b = String(to || "").trim();
    const w = Number(weight);

    if (!a || !b || !Number.isFinite(w)) return;

    this.add_station(a);
    this.add_station(b);

    const u = this.idx.get(a);
    const v = this.idx.get(b);

    this.adj[u].push({ to: v, w });
    this.routes.push({ u, v, w });
    this.adj[v].push({ to: u, w });
    this.routes.push({ u: v, v: u, w });
  }

  shortest_path_Dijkstra(start) {
    const s = String(start || "").trim();
    if (!this.idx.has(s)) return {};

    const n = this.names.length;
    const dist = Array(n).fill(Infinity);
    const src = this.idx.get(s);
    dist[src] = 0;

    const pq = new Heap((x, y) => x.d - y.d);
    pq.push({ d: 0, v: src });

    while (pq.size()) {
      const cur = pq.pop();
      if (!cur) break;
      const { d, v } = cur;
      if (d !== dist[v]) continue;

      for (const e of this.adj[v]) {
        const nd = d + e.w;
        if (nd < dist[e.to]) {
          dist[e.to] = nd;
          pq.push({ d: nd, v: e.to });
        }
      }
    }

    const out = {};
    for (let i = 0; i < n; i++) out[this.names[i]] = dist[i];
    return out;
  }

  shortest_path_BellmanFord(start) {
    const s = String(start || "").trim();
    if (!this.idx.has(s)) return { dist: {}, hasNegativeCycle: false };

    const n = this.names.length;
    const dist = Array(n).fill(Infinity);
    const src = this.idx.get(s);
    dist[src] = 0;

    for (let i = 0; i < n - 1; i++) {
      let changed = false;
      for (const e of this.routes) {
        if (dist[e.u] === Infinity) continue;
        const nd = dist[e.u] + e.w;
        if (nd < dist[e.v]) {
          dist[e.v] = nd;
          changed = true;
        }
      }
      if (!changed) break;
    }

    let hasNegativeCycle = false;
    for (const e of this.routes) {
      if (dist[e.u] === Infinity) continue;
      if (dist[e.u] + e.w < dist[e.v]) {
        hasNegativeCycle = true;
        break;
      }
    }

    const out = {};
    for (let i = 0; i < n; i++) out[this.names[i]] = dist[i];

    return { dist: out, hasNegativeCycle };
  }

  all_pairs_shortest_paths_FloydWarshall() {
    const n = this.names.length;
    const INF = Number.POSITIVE_INFINITY;

    const d = Array.from({ length: n }, () => Array(n).fill(INF));
    for (let i = 0; i < n; i++) d[i][i] = 0;

    for (const e of this.routes) {
      if (e.w < d[e.u][e.v]) d[e.u][e.v] = e.w;
    }

    for (let k = 0; k < n; k++) {
      for (let i = 0; i < n; i++) {
        if (d[i][k] === INF) continue;
        for (let j = 0; j < n; j++) {
          if (d[k][j] === INF) continue;
          const nd = d[i][k] + d[k][j];
          if (nd < d[i][j]) d[i][j] = nd;
        }
      }
    }

    return d;
  }

  edgesUndirected() {
    const best = new Map();
    for (const e of this.routes) {
      const u = e.u;
      const v = e.v;
      const a = Math.min(u, v);
      const b = Math.max(u, v);
      const key = a + "|" + b;
      const cur = best.get(key);
      if (cur === undefined || e.w < cur.w) best.set(key, { u: a, v: b, w: e.w });
    }
    return Array.from(best.values());
  }
}
