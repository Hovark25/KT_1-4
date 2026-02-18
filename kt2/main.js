
import fs from "fs/promises";
import { DependencyGraph } from "./src/dependencyGraph.js";
import { DependencyAnalyzer } from "./src/dependencyAnalyzer.js";
import { loadDepsFile } from "./src/parseDepsFile.js";

function fmtLevels(levels) {
  return "[" + levels.map(l => "[" + l.join(", ") + "]").join(", ") + "]";
}

function fmtSet(set) {
  const arr = Array.from(set);
  arr.sort((a, b) => a.localeCompare(b));
  return "{" + arr.join(", ") + "}";
}

function argValue(key, def = null) {
  const i = process.argv.indexOf(key);
  if (i >= 0 && i + 1 < process.argv.length) return process.argv[i + 1];
  return def;
}

async function main() {
  const file = argValue("--file", "./data/deps.txt");
  const start = argValue("--start", "A");
  const wantDot = process.argv.includes("--dot");
  const wantCritical = process.argv.includes("--critical");

  const rows = await loadDepsFile(file);

  const g = new DependencyGraph();
  for (const r of rows) {
    g.add_component(r.from);
    for (const d of r.deps) g.add_dependency(r.from, d.name, d.w);
  }

  const order = g.get_topological_order();
  if (!order) {
    console.log('Обнаружен цикл. Сборка невозможна.');
  } else {
    console.log("Топологический порядок:", JSON.stringify(order));
  }

  const a = new DependencyAnalyzer(g);

  const bfs = a.find_dependencies_bfs(start);
  const dfs = a.find_dependencies_dfs(start);

  console.log(`BFS для "${start}":`, fmtLevels(bfs));
  console.log(`DFS для "${start}":`, fmtSet(dfs));

  if (wantDot) {
    const dot = g.to_dot();
    await fs.writeFile("./graph.dot", dot, "utf8");
    console.log('DOT сохранён в "graph.dot"');
  }

  if (wantCritical) {
    const cp = g.critical_path();
    if (!cp) console.log("Критический путь: нет (есть цикл)");
    else console.log(`Критический путь: ${cp.path.join(" -> ")} (вес=${cp.time})`);
  }
}

main().catch(e => {
  console.error(e?.message || e);
  process.exit(1);
});