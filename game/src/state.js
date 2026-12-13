// Run state: hero, deck, relics, gold, and the branching map of rooms.
import { STARTER_DECK } from "./data-cards.js";
import { makeRng, shuffle, pick } from "./rng.js";

export const MAP_ROWS = 8;

export function newRun(seed) {
  const rng = makeRng(seed);
  const run = {
    seed, rng,
    hp: 80, maxHp: 80, gold: 99,
    deck: STARTER_DECK.slice(),
    relics: ["fireflyJar"],
    map: buildMap(rng),
    nodeId: null, // current node id, null before entering the map
    visited: new Set(),
    combatsWon: 0, cardsPlayed: 0, turnsTaken: 0,
    over: null, // "win" | "lose"
  };
  return run;
}

// Rows 0..7 of nodes plus a boss node. Edges connect each node to 1-2 nodes
// in the next row; the boss connects from every node in the last row.
export function buildMap(rng) {
  const rows = [];
  let id = 0;
  for (let r = 0; r < MAP_ROWS; r++) {
    const count = r === 0 ? 3 : 3 + Math.floor(rng() * 2); // 3-4 per row
    const row = [];
    for (let i = 0; i < count; i++) {
      row.push({ id: id++, row: r, col: i, cols: count, type: nodeType(rng, r), next: [] });
    }
    rows.push(row);
  }
  const boss = { id: id++, row: MAP_ROWS, col: 0, cols: 1, type: "boss", next: [] };
  for (let r = 0; r < MAP_ROWS - 1; r++) {
    for (const node of rows[r]) {
      const targets = rows[r + 1].filter(
        (n) => Math.abs(n.col / Math.max(1, n.cols - 1) - node.col / Math.max(1, node.cols - 1)) < 0.62,
      );
      const chosen = shuffle(rng, targets).slice(0, rng() < 0.55 ? 2 : 1);
      node.next = chosen.map((n) => n.id);
    }
    // guarantee every next-row node is reachable
    for (const n of rows[r + 1]) {
      if (!rows[r].some((p) => p.next.includes(n.id))) {
        const parent = pick(rng, rows[r]);
        parent.next.push(n.id);
      }
    }
  }
  for (const node of rows[MAP_ROWS - 1]) node.next = [boss.id];
  const nodes = [...rows.flat(), boss];
  return { rows, boss, nodes, byId: new Map(nodes.map((n) => [n.id, n])) };
}

function nodeType(rng, row) {
  if (row === 0) return "combat";
  if (row === MAP_ROWS - 1) return "rest";
  const roll = rng();
  if (row >= 3 && roll < 0.16) return "elite";
  if (roll < 0.30) return "event";
  if (roll < 0.42) return "rest";
  if (roll < 0.52) return "shop";
  return "combat";
}

export function availableNodes(run) {
  if (run.nodeId === null) return run.map.rows[0];
  const cur = run.map.byId.get(run.nodeId);
  return cur.next.map((id) => run.map.byId.get(id));
}

export function encounterTier(row) {
  if (row <= 2) return "early";
  if (row <= 5) return "mid";
  return "late";
}
