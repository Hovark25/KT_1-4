import fs from "fs/promises";

function parseDepToken(tok) {
  const t = tok.trim();
  if (!t) return null;

  const m1 = t.match(/^(.+?)\((\d+(?:\.\d+)?)\)$/);
  if (m1) return { name: m1[1].trim(), w: Number(m1[2]) };

  const m2 = t.match(/^(.+?):(\d+(?:\.\d+)?)$/);
  if (m2) return { name: m2[1].trim(), w: Number(m2[2]) };

  return { name: t, w: 1 };
}

export async function loadDepsFile(path) {
  const raw = await fs.readFile(path, "utf8");
  const lines = raw.split(/\r?\n/);

  const rows = [];

  for (let line of lines) {
    line = line.trim();
    if (!line || line.startsWith("#")) continue;

    let left = "";
    let right = "";

    const low = line.toLowerCase();

    if (line.includes("->")) {
      [left, right] = line.split("->");
    } else if (line.includes(":")) {
      const idx = line.indexOf(":");
      left = line.slice(0, idx);
      right = line.slice(idx + 1);
    } else if (low.includes("зависит от")) {
      const idx = low.indexOf("зависит от");
      left = line.slice(0, idx);
      right = line.slice(idx + "зависит от".length);
    } else if (low.includes("depends on")) {
      const idx = low.indexOf("depends on");
      left = line.slice(0, idx);
      right = line.slice(idx + "depends on".length);
    } else {
      left = line;
      right = "";
    }

    const from = left.trim();
    if (!from) continue;

    const deps = right
      .split(",")
      .map(parseDepToken)
      .filter(Boolean)
      .filter(x => x.name);

    rows.push({ from, deps });
  }

  return rows;
}