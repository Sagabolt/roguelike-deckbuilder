// Combat engine: pure turn logic. Every action returns animation events
// ({kind, ...}) so the renderer can play damage numbers, lunges and shakes.
import { CARDS } from "./data-cards.js";
import { ENEMIES, ENCOUNTERS } from "./data-enemies.js";
import { shuffle, pick, randInt } from "./rng.js";
import { encounterTier } from "./state.js";

export function startCombat(run, node) {
  const rng = run.rng;
  const tier = node.type === "boss" ? "boss" : node.type === "elite" ? "elite" : encounterTier(node.row);
  const group = pick(rng, ENCOUNTERS[tier]);
  const enemies = group.map((key, i) => {
    const def = ENEMIES[key];
    const hp = randInt(rng, def.hp[0], def.hp[1]);
    return {
      uid: i, key, name: def.name, art: def.art, hp, maxHp: hp, block: 0,
      burn: 0, vuln: 0, weak: 0, str: 0, pattern: def.pattern,
      step: Math.floor(rng() * def.pattern.length), intent: null,
      elite: !!def.elite, boss: !!def.boss,
    };
  });
  const c = {
    run, node, enemies,
    draw: shuffle(rng, run.deck), hand: [], discard: [], exhaust: [],
    energy: 3, maxEnergy: 3, turn: 0, over: null,
    hero: { block: 0, str: 0, regen: 0, thorns: 0, vuln: 0, weak: 0 },
  };
  if (run.relics.includes("barkCharm")) c.hero.block += 8;
  if (run.relics.includes("thornCrown")) c.hero.thorns += 3;
  return c;
}

export function currentIntent(enemy) {
  return enemy.pattern[enemy.step % enemy.pattern.length];
}

export function beginPlayerTurn(c) {
  const events = [];
  c.turn++;
  c.run.turnsTaken++;
  c.hero.block = 0;
  c.energy = c.maxEnergy + (c.turn === 1 && c.run.relics.includes("fireflyJar") ? 1 : 0);
  if (c.hero.regen > 0) {
    const healed = healHero(c, c.hero.regen);
    if (healed > 0) events.push({ kind: "heal", who: "hero", n: healed });
  }
  if (c.run.relics.includes("wisp")) {
    const alive = c.enemies.filter((e) => e.hp > 0);
    if (alive.length) events.push(...damageEnemy(c, pick(c.run.rng, alive), 3, "wisp"));
  }
  const drawN = 5 + (c.run.relics.includes("mothWing") ? 1 : 0);
  events.push(...drawCards(c, drawN));
  for (const e of c.enemies) e.intent = e.hp > 0 ? currentIntent(e) : null;
  checkOver(c);
  return events;
}

export function drawCards(c, n) {
  const events = [];
  for (let i = 0; i < n; i++) {
    if (c.draw.length === 0) {
      if (c.discard.length === 0) break;
      c.draw = shuffle(c.run.rng, c.discard);
      c.discard = [];
      events.push({ kind: "reshuffle" });
    }
    if (c.hand.length >= 10) break;
    c.hand.push(c.draw.pop());
    events.push({ kind: "draw" });
  }
  return events;
}

function healHero(c, n) {
  const before = c.run.hp;
  c.run.hp = Math.min(c.run.maxHp, c.run.hp + n);
  return c.run.hp - before;
}

export function damageEnemy(c, enemy, base, source = "card") {
  if (enemy.hp <= 0) return [];
  let n = base;
  if (source === "card") n += c.hero.str;
  if (enemy.vuln > 0) n = Math.floor(n * 1.5);
  const blocked = Math.min(enemy.block, n);
  enemy.block -= blocked;
  const dealt = n - blocked;
  enemy.hp -= dealt;
  const events = [{ kind: "dmg", who: enemy.uid, n: dealt, blocked }];
  if (enemy.hp <= 0) events.push({ kind: "die", who: enemy.uid });
  return events;
}

function damageHero(c, base, attacker) {
  let n = base + (attacker ? attacker.str : 0);
  if (attacker && attacker.weak > 0) n = Math.floor(n * 0.75);
  if (c.hero.vuln > 0) n = Math.floor(n * 1.5);
  const blocked = Math.min(c.hero.block, n);
  c.hero.block -= blocked;
  const dealt = n - blocked;
  c.run.hp -= dealt;
  const events = [{ kind: "dmg", who: "hero", n: dealt, blocked, from: attacker ? attacker.uid : null }];
  if (attacker && c.hero.thorns > 0 && dealt + blocked > 0) {
    events.push(...damageEnemy(c, attacker, c.hero.thorns, "thorns"));
  }
  return events;
}

export function canPlay(c, handIndex) {
  const id = c.hand[handIndex];
  if (!id) return false;
  const card = CARDS[id];
  return !card.unplayable && card.cost <= c.energy && !c.over;
}

// Play hand[handIndex] at target enemy uid (or null). Returns events, or null if illegal.
export function playCard(c, handIndex, targetUid) {
  if (!canPlay(c, handIndex)) return null;
  const id = c.hand[handIndex];
  const card = CARDS[id];
  const alive = c.enemies.filter((e) => e.hp > 0);
  let target = alive.find((e) => e.uid === targetUid) || alive[0];
  c.hand.splice(handIndex, 1);
  c.energy -= card.cost;
  c.run.cardsPlayed++;
  const events = [{ kind: "play", card: id }];
  let exhausted = false;
  for (const [op, n] of card.ops) {
    switch (op) {
      case "dmg": if (target) events.push(...damageEnemy(c, target, n)); break;
      case "dmgAll": for (const e of alive) events.push(...damageEnemy(c, e, n)); break;
      case "block": c.hero.block += n; events.push({ kind: "block", who: "hero", n }); break;
      case "draw": events.push(...drawCards(c, n)); break;
      case "energy": c.energy += n; events.push({ kind: "energy", n }); break;
      case "heal": events.push({ kind: "heal", who: "hero", n: healHero(c, n) }); break;
      case "loseHp": c.run.hp -= n; events.push({ kind: "dmg", who: "hero", n, blocked: 0 }); break;
      case "burn": if (target) { target.burn += n; events.push({ kind: "status", who: target.uid, s: "burn", n }); } break;
      case "burnAll": for (const e of alive) { e.burn += n; events.push({ kind: "status", who: e.uid, s: "burn", n }); } break;
      case "vuln": if (target) { target.vuln += n; events.push({ kind: "status", who: target.uid, s: "vuln", n }); } break;
      case "vulnAll": for (const e of alive) { e.vuln += n; events.push({ kind: "status", who: e.uid, s: "vuln", n }); } break;
      case "weak": if (target) { target.weak += n; events.push({ kind: "status", who: target.uid, s: "weak", n }); } break;
      case "str": c.hero.str += n; events.push({ kind: "status", who: "hero", s: "str", n }); break;
      case "regen": c.hero.regen += n; events.push({ kind: "status", who: "hero", s: "regen", n }); break;
      case "thorns": c.hero.thorns += n; events.push({ kind: "status", who: "hero", s: "thorns", n }); break;
      case "copyHand":
        if (c.hand.length && c.hand.length < 10) c.hand.push(pick(c.run.rng, c.hand));
        events.push({ kind: "draw" });
        break;
      case "exhaustSelf": exhausted = true; break;
      default: throw new Error(`unknown card op ${op}`);
    }
    if (target && target.hp <= 0) target = c.enemies.find((e) => e.hp > 0);
  }
  (exhausted ? c.exhaust : c.discard).push(id);
  checkOver(c);
  return events;
}

export function endPlayerTurn(c) {
  const events = [];
  for (const id of c.hand) {
    if (id === "doom") { c.run.hp -= 1; events.push({ kind: "dmg", who: "hero", n: 1, blocked: 0 }); }
    c.discard.push(id);
  }
  c.hand = [];
  if (c.hero.vuln > 0) c.hero.vuln--;
  if (c.hero.weak > 0) c.hero.weak--;
  checkOver(c);
  if (c.over) return events;
  // enemy phase
  for (const e of c.enemies) {
    if (e.hp <= 0) continue;
    e.block = 0;
    if (e.burn > 0) {
      const tick = e.burn + (c.run.relics.includes("emberHeart") ? 1 : 0);
      e.hp -= tick;
      events.push({ kind: "burnTick", who: e.uid, n: tick });
      e.burn = Math.max(0, e.burn - 1);
      if (e.hp <= 0) { events.push({ kind: "die", who: e.uid }); continue; }
    }
    const intent = currentIntent(e);
    events.push({ kind: "enemyAct", who: e.uid, intent });
    if (intent.kind === "atk") {
      for (let h = 0; h < (intent.hits || 1); h++) {
        events.push(...damageHero(c, intent.n, e));
        if (c.run.hp <= 0) break;
      }
    } else if (intent.kind === "block") {
      e.block += intent.n;
      events.push({ kind: "block", who: e.uid, n: intent.n });
    } else if (intent.kind === "buff") {
      e.str += intent.str || 0;
      events.push({ kind: "status", who: e.uid, s: "str", n: intent.str || 0 });
    } else if (intent.kind === "debuff") {
      if (intent.weak) { c.hero.weak += intent.weak; events.push({ kind: "status", who: "hero", s: "weak", n: intent.weak }); }
      if (intent.vuln) { c.hero.vuln += intent.vuln; events.push({ kind: "status", who: "hero", s: "vuln", n: intent.vuln }); }
    }
    e.step++;
    if (e.vuln > 0) e.vuln--;
    if (e.weak > 0) e.weak--;
    checkOver(c);
    if (c.over) return events;
  }
  events.push(...beginPlayerTurn(c));
  return events;
}

function checkOver(c) {
  if (c.run.hp <= 0) { c.run.hp = 0; c.over = "lose"; }
  else if (c.enemies.every((e) => e.hp <= 0)) c.over = "win";
}

export function combatRewards(c) {
  const rng = c.run.rng;
  let gold = c.node.type === "boss" ? 0 : randInt(rng, 12, 22) + (c.node.type === "elite" ? 25 : 0);
  if (c.run.relics.includes("goldAcorn")) gold = Math.floor(gold * 1.5);
  return { gold };
}
