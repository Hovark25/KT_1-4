import { readFile } from "node:fs/promises";
import { TransportGraph } from "./src/transportGraph.js";
import { NetworkOptimizer } from "./src/networkOptimizer.js";

function argValue(key, def = null) {
  const i = process.argv.indexOf(key);
  if (i >= 0 && i + 1 < process.argv.length) return process.argv[i + 1];
  return def;
}

function fmtDist(obj) {
  const out = {};
  for (const k of Object.keys(obj).sort((a, b) => a.localeCompare(b))) {
    const v = obj[k];
    out[k] = Number.isFinite(v) ? v : "INF";
  }
  return out;
}

async function main() {
  const file = argValue("--file", "./data/graph.json");
  const raw = await readFile(file, "utf8");
  const data = JSON.parse(raw);

  const g = new TransportGraph();

  if (Array.isArray(data.stations)) {
    for (const s of data.stations) g.add_station(s);
  }

  if (Array.isArray(data.routes)) {
    for (const r of data.routes) {
      if (Array.isArray(r) && r.length >= 3) g.add_route(r[0], r[1], r[2]);
    }
  }

  const start = String(data.start || data.stations?.[0] || "").trim();

  const d1 = g.shortest_path_Dijkstra(start);
  console.log(`Кратчайшие пути от "${start}" (Дейкстра):`, fmtDist(d1));

  const bf = g.shortest_path_BellmanFord(start);
  if (bf.hasNegativeCycle) {
    console.log(`Беллман–Форд от "${start}": обнаружен отрицательный цикл`);
  } else {
    console.log(`Кратчайшие пути от "${start}" (Беллман–Форд):`, fmtDist(bf.dist));
  }

  const fw = g.all_pairs_shortest_paths_FloydWarshall();
  console.log("Матрица Флойда–Уоршелла (dist):");
  for (let i = 0; i < fw.length; i++) {
    const row = fw[i].map(x => (Number.isFinite(x) ? x : "INF"));
    console.log(g.names[i] + ":", row);
  }

  const opt = new NetworkOptimizer(g);

  const k = opt.minimum_spanning_tree_Kruskal();
  console.log("Минимальное остовное дерево (Крускал):", k.edges, `(суммарный вес = ${k.total})`);

  const p = opt.minimum_spanning_tree_Prim(start);
  console.log("Минимальное остовное дерево (Прим):", p.edges, `(суммарный вес = ${p.total})`);
}

main().catch(e => {
  console.error(e?.message || e);
  process.exit(1);
});
