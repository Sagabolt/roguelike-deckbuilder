// Lantern of the Deepwood — game controller: screens, combat UI, map,
// rewards, rest/shop/event rooms, keyboard + mouse, screenshot staging.
import { CARDS, RELICS, REWARD_POOL, cardNeedsTarget } from "./data-cards.js";
import { newRun, availableNodes, MAP_ROWS } from "./state.js";
import { startCombat, beginPlayerTurn, playCard, endPlayerTurn, canPlay, combatRewards } from "./combat.js";
import { icon, cardArt, heroArt, enemyArt, NODE_ICON, NODE_LABEL } from "./art.js";
import { drawBackground } from "./background.js";
import { sfx, startPad, setMuted, isMuted } from "./audio.js";
import { pick, shuffle, randInt } from "./rng.js";

const ui = document.getElementById("ui");
const stage = document.getElementById("stage");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || (Date.now() % 2147483647));
const shot = params.get("shot");

let run = null;
let combat = null;
let screen = "title";
let selected = -1; // hand index awaiting a target
let busy = false;
let bgMode = "forest";

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
}
addEventListener("resize", fitStage);
fitStage();

const bg = document.getElementById("bg");
(function animate(t) {
  drawBackground(bg, t || 0, bgMode);
  requestAnimationFrame(animate);
})(0);

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function topbar() {
  const relics = run.relics.map((id) =>
    `<div class="relic" data-tip="<b>${esc(RELICS[id].name)}</b><br>${RELICS[id].text}">${icon(RELICS[id].icon)}</div>`).join("");
  const floor = run.nodeId === null ? 0 : run.map.byId.get(run.nodeId).row + 1;
  return `<div id="topbar">
    <div class="pill">${icon("heart")} ${run.hp}/${run.maxHp}</div>
    <div class="pill">${icon("coin")} ${run.gold}</div>
    <div class="pill" id="deckbtn" style="cursor:pointer" data-tip="View your deck">${icon("deck")} ${run.deck.length} cards</div>
    <div id="relicbar">${relics}</div>
    <div class="spacer"></div>
    <div class="pill">Floor ${floor} / ${MAP_ROWS + 1}</div>
    <button class="iconbtn" id="mutebtn" data-tip="Sound on/off">${isMuted() ? "🔇" : "🔊"}</button>
  </div><div id="toast"></div><div id="tooltip"></div>`;
}

function bindChrome() {
  const mute = document.getElementById("mutebtn");
  if (mute) mute.onclick = () => { setMuted(!isMuted()); if (!isMuted()) startPad(); render(); };
  const deck = document.getElementById("deckbtn");
  if (deck) deck.onclick = showDeck;
  for (const el of ui.querySelectorAll("[data-tip]")) {
    el.onmouseenter = () => showTip(el);
    el.onmouseleave = hideTip;
  }
}

function showTip(el) {
  const tip = document.getElementById("tooltip");
  if (!tip) return;
  tip.innerHTML = el.dataset.tip;
  const r = el.getBoundingClientRect();
  const sr = stage.getBoundingClientRect();
  const scale = sr.width / 1280;
  tip.style.left = `${Math.min(950, (r.left - sr.left) / scale)}px`;
  tip.style.top = `${(r.bottom - sr.top) / scale + 8}px`;
  tip.style.opacity = 1;
}
function hideTip() {
  const tip = document.getElementById("tooltip");
  if (tip) tip.style.opacity = 0;
}

let toastTimer = null;
function toast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.style.opacity = 1;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.style.opacity = 0; }, 2200);
}

function showDeck() {
  const counts = {};
  for (const id of run.deck) counts[id] = (counts[id] || 0) + 1;
  const minis = Object.entries(counts).map(([id, n]) => {
    const c = CARDS[id];
    return `<div class="mini ${c.type}">${esc(c.name)}<br>⚡${c.cost} ×${n}</div>`;
  }).join("");
  const ov = document.createElement("div");
  ov.className = "overlay";
  ov.innerHTML = `<div class="box"><h2>Your Deck (${run.deck.length})</h2>
    <div class="deckgrid">${minis}</div>
    <button class="skipbtn" id="closedeck">Close</button></div>`;
  stage.appendChild(ov);
  ov.querySelector("#closedeck").onclick = () => ov.remove();
  ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
}

function cardHtml(id, extra = "") {
  const c = CARDS[id];
  return `<div class="card ${c.type} ${extra}" data-card="${id}">
    <div class="cost">${c.cost}</div>
    <div class="cname">${esc(c.name)}</div>
    <div class="art">${cardArt(c)}</div>
    <div class="ctype">${c.type} · ${c.rarity}</div>
    <div class="ctext">${c.text}</div>
  </div>`;
}

// ---------------- title ----------------
function renderTitle() {
  screen = "title"; bgMode = "forest";
  ui.innerHTML = `<div class="screen">
    <div class="title-big">Lantern of<br>the Deepwood</div>
    <div class="title-sub">A roguelike deckbuilder — carry the last light through the night forest<br>
      and face <b>The Gloamheart</b> before your flame goes out.</div>
    <button class="bigbtn" id="startbtn">▶ &nbsp;Begin the Run</button>
    <div class="howto">
      <div class="box"><b>🃏 Build your deck.</b> Draw 5 cards a turn, spend ⚡ Energy,
        and draft a new card after every victory. Relics bend the rules.</div>
      <div class="box"><b>👁 Read intents.</b> Every enemy shows its next move above its head.
        Block the big hits, burn the rest, exploit Vulnerable.</div>
      <div class="box"><b>🗺 Choose your road.</b> Branching map of fights, elites, campfires,
        shops and mysteries — every path ends at the boss.</div>
    </div>
    <div class="title-sub" style="font-size:15px;margin-top:22px">Mouse or keys 1–9 to play cards · E ends turn · Esc cancels</div>
  </div>`;
  document.getElementById("startbtn").onclick = () => {
    startPad(); sfx.win();
    run = newRun(seed);
    renderMap();
  };
}

// ---------------- map ----------------
function nodePos(node) {
  const x = node.type === "boss" ? 640 : 320 + (node.col / Math.max(1, node.cols - 1)) * 640;
  const y = node.type === "boss" ? 158 : 606 - node.row * 56;
  return { x, y };
}

function renderMap() {
  screen = "map"; bgMode = "forest"; combat = null; selected = -1;
  const avail = new Set(availableNodes(run).map((n) => n.id));
  let paths = "";
  for (const node of run.map.nodes) {
    const a = nodePos(node);
    for (const nextId of node.next) {
      const b = nodePos(run.map.byId.get(nextId));
      const lit = run.visited.has(node.id) && (run.nodeId === nextId || run.visited.has(nextId));
      const next = avail.has(nextId) && (run.nodeId === node.id || run.nodeId === null);
      paths += `<line x1="${a.x}" y1="${a.y - 52}" x2="${b.x}" y2="${b.y - 52}"
        stroke="${lit ? "#ffd75e" : next ? "#e8c96a" : "#4a648f"}" stroke-width="${lit || next ? 4 : 3}"
        stroke-dasharray="${lit ? "0" : "7 8"}" opacity="${lit || next ? 0.95 : 0.55}" stroke-linecap="round"/>`;
    }
  }
  const nodes = run.map.nodes.map((node) => {
    const p = nodePos(node);
    const cls = ["node", node.type === "boss" ? "boss" : "",
      run.visited.has(node.id) ? "done" : "", avail.has(node.id) ? "avail" : ""].join(" ");
    return `<div class="${cls}" data-node="${node.id}" style="left:${p.x}px;top:${p.y - 52}px"
      data-tip="<b>${NODE_LABEL[node.type]}</b>${node.type === "elite" ? "<br>Hard fight, relic reward" : ""}">${icon(NODE_ICON[node.type])}</div>`;
  }).join("");
  const legend = ["combat", "elite", "rest", "shop", "event", "boss"]
    .map((t) => `${icon(NODE_ICON[t])}${NODE_LABEL[t]}`).join("<br>");
  ui.innerHTML = `${topbar()}
    <div id="maphead"><div class="t">The Deepwood Path</div>
    <div class="s">Choose your next room — every road leads to The Gloamheart</div></div>
    <div id="mapwrap"><svg id="mapsvg">${paths}</svg>${nodes}
    <div id="maplegend">${legend}</div></div>`;
  bindChrome();
  for (const el of ui.querySelectorAll(".node.avail")) {
    el.onclick = () => { sfx.click(); enterNode(run.map.byId.get(Number(el.dataset.node))); };
  }
}

function enterNode(node) {
  run.nodeId = node.id;
  run.visited.add(node.id);
  if (node.type === "combat" || node.type === "elite" || node.type === "boss") {
    combat = startCombat(run, node);
    bgMode = node.type === "boss" ? "boss" : "forest";
    renderCombat();
    playEvents(beginPlayerTurn(combat));
    if (node.type === "boss") toast("👁 The Gloamheart stirs…");
    else if (node.type === "elite") toast("⚔ Elite encounter!");
  } else if (node.type === "rest") renderRest();
  else if (node.type === "shop") renderShop();
  else renderEvent();
}

// ---------------- combat screen ----------------
const STATUS_META = {
  burn: ["flame", "Burn: takes this much damage at the start of its turn, then -1"],
  vuln: ["eye", "Vulnerable: takes 50% more attack damage"],
  weak: ["moon", "Weak: deals 25% less attack damage"],
  str: ["up", "Strength: attacks deal this much more damage"],
  regen: ["leaf", "Regen: heals this much each turn"],
  thorns: ["thorn", "Thorns: attackers take this much damage"],
};

function statusRow(obj) {
  return Object.entries(STATUS_META)
    .filter(([k]) => obj[k] > 0)
    .map(([k, [ic, tip]]) => `<div class="status" data-tip="<b>${k}</b> — ${tip}">${icon(ic)}${obj[k]}</div>`)
    .join("");
}

function intentHtml(e) {
  const it = e.intent;
  if (!it || e.hp <= 0) return "";
  let cls = "atk", ic = "sword", main = "", sub = it.label;
  if (it.kind === "atk") {
    let n = it.n + e.str;
    if (e.weak > 0) n = Math.floor(n * 0.75);
    main = it.hits > 1 ? `${n}×${it.hits}` : `${n}`;
  } else if (it.kind === "block") { cls = "def"; ic = "shield"; main = `${it.n}`; }
  else if (it.kind === "buff") { cls = "buff"; ic = "up"; main = `+${it.str} STR`; }
  else { cls = "buff"; ic = "moon"; main = it.weak && it.vuln ? "Weak+Vuln" : it.weak ? "Weak" : "Vulnerable"; }
  return `<div class="intent ${cls}" data-tip="Intent: <b>${esc(sub)}</b>">${icon(ic)}${main}<small>${esc(sub)}</small></div>`;
}

function plate(name, hp, maxHp, statuses) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="plate"><div class="name">${esc(name)}</div>
    <div class="hpbar"><div class="fill" style="width:${pct}%"></div>
    <div class="txt">❤ ${Math.max(0, hp)} / ${maxHp}</div></div>
    <div class="statusrow">${statuses}</div></div>`;
}

function renderCombat() {
  screen = "combat";
  const c = combat;
  const needsTarget = selected >= 0;
  const enemies = c.enemies.map((e) => `
    <div class="enemy ${needsTarget && e.hp > 0 ? "targetable" : ""}" data-enemy="${e.uid}"
      style="${e.hp <= 0 ? "opacity:.25;filter:grayscale(1)" : ""}">
      ${intentHtml(e)}${enemyArt(e.art)}
      ${e.block > 0 ? `<div class="blockbadge">${icon("shield")}<span>${e.block}</span></div>` : ""}
      ${plate(e.name, e.hp, e.maxHp, statusRow(e))}
    </div>`).join("");
  const n = c.hand.length;
  const hand = c.hand.map((id, i) => {
    const card = CARDS[id];
    const mid = (n - 1) / 2;
    const rot = (i - mid) * 4.2;
    const lift = Math.abs(i - mid) * 9;
    const left = 640 - 84 + (i - mid) * 118;
    const playable = canPlay(c, i);
    const sel = i === selected;
    const transform = sel
      ? `translateY(-64px) scale(1.14)`
      : `rotate(${rot}deg) translateY(${lift}px)`;
    return `<div class="card ${card.type} ${playable ? "" : "unplayable"} ${sel ? "selected" : ""}"
      data-hand="${i}" style="left:${left}px;z-index:${20 + i};transform:${transform}">
      <div class="cost">${card.cost}</div>
      <div class="cname">${esc(card.name)}</div>
      <div class="art">${cardArt(card)}</div>
      <div class="ctype">${card.type} · ${card.rarity}</div>
      <div class="ctext">${card.text}</div>
      <div style="position:absolute;bottom:5px;right:9px;font-size:11px;font-weight:900;color:#8a6a34">${i + 1}</div>
    </div>`;
  }).join("");
  ui.innerHTML = `${topbar()}
    <div id="hero">${heroArt()}
      ${c.hero.block > 0 ? `<div class="blockbadge">${icon("shield")}<span>${c.hero.block}</span></div>` : ""}
      ${plate("Wren, Lantern Keeper", run.hp, run.maxHp, statusRow(c.hero))}
    </div>
    <div id="enemies">${enemies}</div>
    ${needsTarget ? `<div id="hint">Choose a target — or press Esc to cancel</div>` : ""}
    <div id="energy"><div class="n">${c.energy}/${c.maxEnergy}</div><div class="l">ENERGY</div></div>
    <div class="pile" id="drawpile" data-tip="Draw pile"><div class="n">${c.draw.length}</div><div class="l">DRAW</div></div>
    <div class="pile" id="discardpile" data-tip="Discard pile"><div class="n">${c.discard.length}</div><div class="l">DISCARD</div></div>
    <button id="endturn">End Turn ⏎</button>
    <div id="hand">${hand}</div>`;
  bindChrome();
  for (const el of ui.querySelectorAll("[data-hand]")) {
    const i = Number(el.dataset.hand);
    el.onmouseenter = () => {
      if (busy || i === selected) return;
      el.style.transform = "translateY(-52px) scale(1.12) rotate(0deg)";
      el.style.zIndex = 45;
    };
    el.onmouseleave = () => { if (!busy) renderCombat(); };
    el.onclick = () => clickCard(i, el);
  }
  for (const el of ui.querySelectorAll("[data-enemy]")) {
    el.onclick = () => {
      if (selected >= 0 && !busy) doPlay(selected, Number(el.dataset.enemy));
    };
  }
  document.getElementById("endturn").onclick = doEndTurn;
}

function clickCard(i, el) {
  if (busy || combat.over) return;
  const card = CARDS[combat.hand[i]];
  if (!canPlay(combat, i)) { toast(card.unplayable ? "Gloam cannot be played" : "Not enough Energy"); return; }
  if (cardNeedsTarget(card) && combat.enemies.filter((e) => e.hp > 0).length > 1) {
    selected = selected === i ? -1 : i;
    sfx.click();
    renderCombat();
    return;
  }
  const target = combat.enemies.find((e) => e.hp > 0);
  doPlay(i, target ? target.uid : null, el);
}

async function doPlay(i, targetUid, el) {
  if (busy) return;
  busy = true;
  const cardEl = el || ui.querySelector(`[data-hand="${i}"]`);
  if (cardEl) {
    const r = cardEl.getBoundingClientRect();
    const sr = stage.getBoundingClientRect();
    const scale = sr.width / 1280;
    const fly = cardEl.cloneNode(true);
    fly.className += " flycard";
    fly.style.left = `${(r.left - sr.left) / scale}px`;
    fly.style.top = `${(r.top - sr.top) / scale}px`;
    fly.style.transform = "scale(1.1)";
    stage.appendChild(fly);
    requestAnimationFrame(() => {
      fly.style.left = "556px"; fly.style.top = "170px";
      fly.style.transform = "scale(.55) rotate(6deg)"; fly.style.opacity = "0";
    });
    setTimeout(() => fly.remove(), 420);
  }
  selected = -1;
  sfx.play();
  const events = playCard(combat, i, targetUid);
  renderCombat();
  await playEvents(events || []);
  busy = false;
  afterCombatAction();
}

async function doEndTurn() {
  if (busy || !combat || combat.over) return;
  busy = true;
  selected = -1;
  sfx.turn();
  const events = endPlayerTurn(combat);
  renderCombat();
  await playEvents(events);
  busy = false;
  afterCombatAction();
}

function afterCombatAction() {
  if (!combat || !combat.over) { if (screen === "combat") renderCombat(); return; }
  if (combat.over === "lose") { run.over = "lose"; sfx.lose(); setTimeout(renderEnd, 700); return; }
  run.combatsWon++;
  if (run.relics.includes("dawnBell")) run.hp = Math.min(run.maxHp, run.hp + 4);
  sfx.win();
  if (combat.node.type === "boss") { run.over = "win"; setTimeout(renderEnd, 800); return; }
  setTimeout(renderReward, 650);
}

// Play animation events sequentially over the freshly rendered combat.
async function playEvents(events) {
  for (const ev of events) {
    if (screen !== "combat") return;
    if (ev.kind === "dmg" || ev.kind === "burnTick") {
      if (ev.who === "hero") { sfx.hurt(); shakeEl("#hero"); dmgNum(215, 330, ev.n, "#ff7a5e"); }
      else {
        sfx.hit(); shakeEl(`[data-enemy="${ev.who}"]`);
        const el = ui.querySelector(`[data-enemy="${ev.who}"]`);
        if (el) { const p = elCenter(el); dmgNum(p.x, p.y - 60, ev.n, ev.kind === "burnTick" ? "#ffb03d" : "#ffe9b0"); }
      }
      if (ev.blocked > 0) toast(`🛡 Blocked ${ev.blocked}`);
      await sleep(300);
    } else if (ev.kind === "enemyAct") {
      const el = ui.querySelector(`[data-enemy="${ev.who}"]`);
      if (el) { el.classList.add("lungeL"); setTimeout(() => el.classList.remove("lungeL"), 360); }
      await sleep(240);
    } else if (ev.kind === "heal" && ev.n > 0) {
      sfx.heal(); dmgNum(215, 330, `+${ev.n}`, "#7ee787"); await sleep(260);
    } else if (ev.kind === "block") {
      sfx.block(); await sleep(140);
    } else if (ev.kind === "die") {
      sfx.die(); renderCombat(); await sleep(320);
    } else if (ev.kind === "draw") {
      sfx.draw(); await sleep(45);
    }
  }
  if (screen === "combat" && combat) renderCombat();
}

function elCenter(el) {
  const r = el.getBoundingClientRect();
  const sr = stage.getBoundingClientRect();
  const scale = sr.width / 1280;
  return { x: (r.left + r.width / 2 - sr.left) / scale, y: (r.top + r.height / 2 - sr.top) / scale };
}

function shakeEl(sel) {
  const el = ui.querySelector(sel);
  if (!el) return;
  el.classList.remove("shake");
  void el.offsetWidth;
  el.classList.add("shake");
}

function dmgNum(x, y, n, color) {
  const el = document.createElement("div");
  el.className = "dmgnum";
  el.textContent = n;
  el.style.left = `${x + (Math.random() * 36 - 18)}px`;
  el.style.top = `${y}px`;
  el.style.color = color;
  stage.appendChild(el);
  el.animate([
    { transform: "translate(-50%,-50%) scale(1.35)", opacity: 1 },
    { transform: "translate(-50%,-190%) scale(1)", opacity: 0 },
  ], { duration: 850, easing: "ease-out" }).onfinish = () => el.remove();
}

// ---------------- reward / rest / shop / event / end ----------------
function draftChoices(count) {
  const pool = shuffle(run.rng, REWARD_POOL.filter((id) => {
    const r = CARDS[id].rarity;
    const roll = run.rng();
    return r === "common" || (r === "uncommon" && roll < 0.75) || (r === "rare" && roll < 0.4);
  }));
  return pool.slice(0, count);
}

function grantRelic() {
  const owned = new Set(run.relics);
  const options = Object.keys(RELICS).filter((id) => !owned.has(id));
  if (!options.length) return null;
  const id = pick(run.rng, options);
  run.relics.push(id);
  if (id === "ironRoot") { run.maxHp += 12; run.hp += 12; }
  return id;
}

function renderReward() {
  screen = "reward";
  const { gold } = combatRewards(combat);
  run.gold += gold;
  const relicId = combat.node.type === "elite" ? grantRelic() : null;
  const count = run.relics.includes("starMap") ? 4 : 3;
  const choices = draftChoices(count);
  ui.innerHTML = `${topbar()}<div class="screen">
    <div class="panel" style="margin-top:64px;padding:22px 44px">
      <h2>✨ Victory!</h2>
      <p>+${gold} gold${relicId ? ` · Relic found: <b>${esc(RELICS[relicId].name)}</b> — ${RELICS[relicId].text}` : ""}
      <br>Choose a card to add to your deck:</p>
    </div>
    <div class="rewardcards">${choices.map((id) => cardHtml(id)).join("")}</div>
    <button class="skipbtn" id="skipreward">Skip — keep the deck lean</button>
  </div>`;
  bindChrome();
  sfx.coin();
  ui.querySelectorAll(".rewardcards .card").forEach((el, i) => {
    el.onclick = () => {
      run.deck.push(choices[i]);
      sfx.win();
      renderMap();
      toast(`Added ${CARDS[choices[i]].name} to your deck`);
    };
  });
  document.getElementById("skipreward").onclick = () => { sfx.click(); renderMap(); };
}

function renderRest() {
  screen = "rest";
  const heal = Math.floor(run.maxHp * 0.3);
  const removable = run.deck.filter((id) => CARDS[id].rarity === "starter" || id === "doom");
  ui.innerHTML = `${topbar()}<div class="screen">
    <div class="panel"><h2>🔥 Campfire</h2>
      <p>The lantern steadies. Fireflies circle the clearing, and for a moment<br>the Deepwood feels almost kind.</p>
      <div class="choices">
        <div class="choice" id="restheal"><div class="ic">${icon("heart")}</div>
          <h3>Rest</h3><p>Heal <b>${heal}</b> HP<br>(${run.hp} → ${Math.min(run.maxHp, run.hp + heal)})</p></div>
        <div class="choice" id="restthin"><div class="ic">${icon("flame")}</div>
          <h3>Burn a Card</h3><p>Remove a starter card<br>from your deck forever</p></div>
        <div class="choice" id="restleave"><div class="ic">${icon("map")}</div>
          <h3>Press On</h3><p>Save the firelight<br>for later</p></div>
      </div>
    </div></div>`;
  bindChrome();
  document.getElementById("restheal").onclick = () => {
    run.hp = Math.min(run.maxHp, run.hp + heal); sfx.heal(); renderMap();
  };
  document.getElementById("restleave").onclick = () => { sfx.click(); renderMap(); };
  document.getElementById("restthin").onclick = () => {
    if (!removable.length) { toast("No starter cards left to burn"); return; }
    const id = removable.includes("doom") ? "doom" : removable[0];
    run.deck.splice(run.deck.indexOf(id), 1);
    sfx.burn(); renderMap();
    toast(`Burned ${CARDS[id].name} — deck is leaner`);
  };
}

function renderShop() {
  screen = "shop";
  const cards = draftChoices(3).map((id) => ({
    id, price: CARDS[id].rarity === "rare" ? 95 : CARDS[id].rarity === "uncommon" ? 65 : 45,
  }));
  const relicOptions = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  const relicId = relicOptions.length ? pick(run.rng, relicOptions) : null;
  const relicPrice = 130;
  ui.innerHTML = `${topbar()}<div class="screen">
    <div class="panel" style="margin-top:58px;padding:20px 44px"><h2>🦉 The Owl Merchant</h2>
      <p>"Shiny things for the lantern-bearer. Gold first, questions never."</p></div>
    <div class="rewardcards">${cards.map(({ id, price }) =>
      `<div style="text-align:center">${cardHtml(id)}
       <button class="skipbtn buy" data-id="${id}" data-price="${price}" style="margin-top:12px">Buy · ${price} gold</button></div>`).join("")}
      ${relicId ? `<div style="text-align:center"><div class="choice" style="width:196px;height:272px">
        <div class="ic" style="height:104px">${icon(RELICS[relicId].icon)}</div>
        <h3>${esc(RELICS[relicId].name)}</h3><p>${RELICS[relicId].text}</p></div>
        <button class="skipbtn" id="buyrelic" style="margin-top:12px">Buy relic · ${relicPrice} gold</button></div>` : ""}
    </div>
    <button class="skipbtn" id="leaveshop">Leave shop</button>
  </div>`;
  bindChrome();
  ui.querySelectorAll(".buy").forEach((btn) => {
    btn.onclick = () => {
      const price = Number(btn.dataset.price);
      if (run.gold < price) { toast("Not enough gold"); return; }
      run.gold -= price;
      run.deck.push(btn.dataset.id);
      btn.disabled = true; btn.textContent = "Sold!";
      sfx.coin(); renderShopKeep();
    };
  });
  const rb = document.getElementById("buyrelic");
  if (rb) rb.onclick = () => {
    if (run.gold < relicPrice) { toast("Not enough gold"); return; }
    run.gold -= relicPrice;
    run.relics.push(relicId);
    if (relicId === "ironRoot") { run.maxHp += 12; run.hp += 12; }
    sfx.win(); renderMap();
    toast(`Relic gained: ${RELICS[relicId].name}`);
  };
  document.getElementById("leaveshop").onclick = () => { sfx.click(); renderMap(); };
  function renderShopKeep() {
    const bar = ui.querySelector("#topbar .pill:nth-child(2)");
    if (bar) bar.innerHTML = `${icon("coin")} ${run.gold}`;
  }
}

const EVENTS = [
  {
    title: "🌙 The Moonlit Shrine",
    body: "A stone shrine drinks the moonlight. An offering bowl waits, empty and patient.",
    choices: [
      { label: "Offer 30 gold", desc: "Gain a random relic", can: (r) => r.gold >= 30,
        apply: (r) => { r.gold -= 30; const id = grantRelic(); return id ? `Relic gained: ${RELICS[id].name}` : "The shrine hums, content."; } },
      { label: "Pray", desc: "Heal 12 HP", can: () => true,
        apply: (r) => { r.hp = Math.min(r.maxHp, r.hp + 12); return "Warmth returns to your hands."; } },
      { label: "Take the bowl", desc: "+60 gold, gain Gloam curse", can: () => true,
        apply: (r) => { r.gold += 60; r.deck.push("doom"); return "The dark follows you now."; } },
    ],
  },
  {
    title: "🍄 The Singing Mushrooms",
    body: "A ring of mushrooms hums a tune your grandmother knew. The spores glitter like tiny stars.",
    choices: [
      { label: "Eat one", desc: "Heal 16 HP", can: () => true,
        apply: (r) => { r.hp = Math.min(r.maxHp, r.hp + 16); return "It tastes like rain and honey."; } },
      { label: "Bottle the spores", desc: "Add Wildfire to your deck", can: () => true,
        apply: (r) => { r.deck.push("wildfire"); return "The bottle glows, eager."; } },
      { label: "Hum along", desc: "Remove a starter card", can: (r) => r.deck.some((id) => CARDS[id].rarity === "starter"),
        apply: (r) => { const id = r.deck.find((x) => CARDS[x].rarity === "starter"); r.deck.splice(r.deck.indexOf(id), 1); return `You forget ${CARDS[id].name}. Lighter already.`; } },
    ],
  },
  {
    title: "🦊 The Wounded Fox",
    body: "An ember fox limps from the ferns, one paw raised, eyes fixed on your lantern.",
    choices: [
      { label: "Bandage it", desc: "Lose 6 HP, gain a relic", can: (r) => r.hp > 8,
        apply: (r) => { r.hp -= 6; const id = grantRelic(); return id ? `It leaves you the ${RELICS[id].name}.` : "It bows and vanishes."; } },
      { label: "Share your light", desc: "Add Twin Flames to your deck", can: () => true,
        apply: (r) => { r.deck.push("twin"); return "Two flames burn brighter."; } },
      { label: "Walk on", desc: "Nothing happens", can: () => true,
        apply: () => "The forest keeps its secrets." },
    ],
  },
];

function renderEvent() {
  screen = "event";
  const ev = pick(run.rng, EVENTS);
  ui.innerHTML = `${topbar()}<div class="screen">
    <div class="panel"><h2>${ev.title}</h2><p>${ev.body}</p>
      <div class="choices">${ev.choices.map((ch, i) => `
        <div class="choice" data-choice="${i}" style="${ch.can(run) ? "" : "opacity:.45"}">
          <h3>${ch.label}</h3><p>${ch.desc}</p></div>`).join("")}
      </div>
    </div></div>`;
  bindChrome();
  ui.querySelectorAll("[data-choice]").forEach((el) => {
    el.onclick = () => {
      const ch = ev.choices[Number(el.dataset.choice)];
      if (!ch.can(run)) { toast("You cannot do that"); return; }
      const msg = ch.apply(run);
      sfx.heal();
      renderMap();
      toast(msg);
    };
  });
}

function renderEnd() {
  screen = "end";
  const won = run.over === "win";
  bgMode = won ? "forest" : "boss";
  ui.innerHTML = `<div class="screen">
    <div class="title-big" style="margin-top:120px">${won ? "🌅 First Light" : "🕯 The Light Fades"}</div>
    <div class="title-sub" style="max-width:760px">${won
      ? "The Gloamheart cracks, and dawn pours through the Deepwood for the first time in a hundred years. Wren hangs the lantern on the oldest pine — the forest will keep it lit now."
      : "The lantern gutters and goes out between the pines. But somewhere behind you, a firefly is already carrying the spark home. The Deepwood remembers every attempt."}</div>
    <div class="howto">
      <div class="box"><b>⚔ Combats won</b><br>${run.combatsWon}</div>
      <div class="box"><b>🃏 Cards played</b><br>${run.cardsPlayed} in ${run.turnsTaken} turns</div>
      <div class="box"><b>📚 Final deck</b><br>${run.deck.length} cards · ${run.relics.length} relics</div>
    </div>
    <button class="bigbtn" id="againbtn">↻ &nbsp;New Run</button>
  </div>`;
  document.getElementById("againbtn").onclick = () => {
    run = newRun((seed + randInt(Math.random, 1, 99999)) >>> 0);
    renderMap();
  };
}

// ---------------- keyboard ----------------
addEventListener("keydown", (e) => {
  if (screen === "title" && (e.key === "Enter" || e.key === " ")) {
    document.getElementById("startbtn")?.click(); return;
  }
  if (screen !== "combat" || busy) return;
  if (e.key === "Escape") { selected = -1; renderCombat(); return; }
  if (e.key.toLowerCase() === "e" || e.key === "Enter") { doEndTurn(); return; }
  const i = Number(e.key) - 1;
  if (i >= 0 && i < combat.hand.length) {
    const el = ui.querySelector(`[data-hand="${i}"]`);
    clickCard(i, el);
  }
});

// ---------------- screenshot staging (?shot=...) ----------------
// Deterministic rich states so the cover shows a complete deckbuilder at a glance.
function stageShot(name) {
  run = newRun(20261213);
  if (name === "title") { renderTitle(); return; }
  if (name === "map") {
    // walk a plausible path so the map shows visited + available nodes
    let node = run.map.rows[0][1];
    for (let r = 0; r < 3; r++) {
      run.visited.add(node.id);
      node = run.map.byId.get(node.next[0]);
    }
    run.nodeId = run.map.rows[2][0].id;
    run.visited.add(run.nodeId);
    run.hp = 54; run.gold = 137;
    run.deck.push("sweep", "stoke", "wildfire", "aegis");
    run.relics.push("emberHeart", "mothWing");
    renderMap();
    return;
  }
  // combat-family shots: mid-run fight against two enemies
  run.hp = 54; run.gold = 137;
  run.deck.push("sweep", "stoke", "wildfire", "aegis", "twin", "expose");
  run.relics.push("emberHeart", "mothWing");
  const node = { id: 99, row: 4, type: name === "boss" ? "boss" : "combat", next: [] };
  combat = startCombat(run, node);
  if (name !== "boss") {
    // force a photogenic pair regardless of the seeded encounter roll
    for (let tries = 0; tries < 30 && combat.enemies.length < 2; tries++) {
      combat = startCombat(run, { id: 98, row: 4, type: "combat", next: [] });
    }
  }
  bgMode = name === "boss" ? "boss" : "forest";
  beginPlayerTurn(combat);
  // enrich the staged state: statuses, block, a strong hand
  combat.hero.block = 9; combat.hero.str = 2; combat.hero.thorns = 3;
  combat.energy = 3;
  combat.hand = ["ember", "twin", "expose", "sweep", "kindle", "aegis"];
  combat.draw = combat.draw.slice(0, 7);
  combat.discard = ["spark", "guard", "spark"];
  const [e0, e1] = combat.enemies;
  if (e0) { e0.burn = 3; e0.vuln = 2; e0.hp = Math.floor(e0.maxHp * 0.72); }
  if (e1) { e1.weak = 1; e1.block = 6; }
  renderCombat();
  if (name === "reward") {
    combat.over = "win";
    renderReward();
  }
}

if (shot) stageShot(shot);
else renderTitle();
