// Card and relic definitions for Lantern of the Deepwood.
// A card effect is a list of ops the combat engine interprets:
//   dmg n (to target), dmgAll n, block n, draw n, energy n, heal n,
//   burn n (damage over time), vuln n, weak n, str n, regen n, gold n,
//   exhaustSelf, loseHp n, copyHand (duplicate a random hand card), thorns n.
export const CARDS = {
  spark:      { name: "Spark Strike", cost: 1, type: "attack", rarity: "starter", art: "spark",
                text: "Deal <b>6</b> damage.", ops: [["dmg", 6]] },
  guard:      { name: "Bark Guard", cost: 1, type: "skill", rarity: "starter", art: "bark",
                text: "Gain <b>5</b> Block.", ops: [["block", 5]] },
  ember:      { name: "Ember Lash", cost: 1, type: "attack", rarity: "common", art: "ember",
                text: "Deal <b>4</b> damage. Apply <b>2</b> Burn.", ops: [["dmg", 4], ["burn", 2]] },
  flare:      { name: "Flare Burst", cost: 2, type: "attack", rarity: "common", art: "flare",
                text: "Deal <b>11</b> damage.", ops: [["dmg", 11]] },
  kindle:     { name: "Kindle", cost: 0, type: "skill", rarity: "common", art: "kindle",
                text: "Gain <b>1</b> Energy. Draw <b>1</b> card. Exhaust.", ops: [["energy", 1], ["draw", 1], ["exhaustSelf"]] },
  rootwall:   { name: "Rootwall", cost: 2, type: "skill", rarity: "common", art: "roots",
                text: "Gain <b>12</b> Block.", ops: [["block", 12]] },
  sap:        { name: "Sap Draught", cost: 1, type: "skill", rarity: "common", art: "sap",
                text: "Heal <b>5</b> HP. Exhaust.", ops: [["heal", 5], ["exhaustSelf"]] },
  thorncoat:  { name: "Thorncoat", cost: 1, type: "skill", rarity: "common", art: "thorn",
                text: "Gain <b>6</b> Block and <b>3</b> Thorns.", ops: [["block", 6], ["thorns", 3]] },
  expose:     { name: "Expose the Dark", cost: 1, type: "skill", rarity: "common", art: "eye",
                text: "Apply <b>2</b> Vulnerable to ALL enemies.", ops: [["vulnAll", 2]] },
  drowse:     { name: "Drowse Pollen", cost: 1, type: "skill", rarity: "common", art: "pollen",
                text: "Apply <b>2</b> Weak.", ops: [["weak", 2]] },
  twin:       { name: "Twin Flames", cost: 1, type: "attack", rarity: "common", art: "twin",
                text: "Deal <b>4</b> damage twice.", ops: [["dmg", 4], ["dmg", 4]] },
  sweep:      { name: "Lantern Sweep", cost: 2, type: "attack", rarity: "uncommon", art: "sweep",
                text: "Deal <b>8</b> damage to ALL enemies.", ops: [["dmgAll", 8]] },
  pyre:       { name: "Pyre Offering", cost: 1, type: "attack", rarity: "uncommon", art: "pyre",
                text: "Lose <b>3</b> HP. Deal <b>16</b> damage.", ops: [["loseHp", 3], ["dmg", 16]] },
  wildfire:   { name: "Wildfire", cost: 2, type: "skill", rarity: "uncommon", art: "wildfire",
                text: "Apply <b>4</b> Burn to ALL enemies.", ops: [["burnAll", 4]] },
  stoke:      { name: "Stoke the Flame", cost: 1, type: "power", rarity: "uncommon", art: "stoke",
                text: "Gain <b>2</b> Strength.", ops: [["str", 2]] },
  fireflies:  { name: "Firefly Swarm", cost: 1, type: "skill", rarity: "uncommon", art: "flies",
                text: "Draw <b>3</b> cards.", ops: [["draw", 3]] },
  mirror:     { name: "Mirror Moth", cost: 1, type: "skill", rarity: "uncommon", art: "moth",
                text: "Add a copy of a random card in your hand. Exhaust.", ops: [["copyHand"], ["exhaustSelf"]] },
  regrowth:   { name: "Regrowth", cost: 2, type: "power", rarity: "uncommon", art: "sprout",
                text: "Gain <b>3</b> Regen.", ops: [["regen", 3]] },
  aegis:      { name: "Aegis of Dawn", cost: 2, type: "skill", rarity: "uncommon", art: "dawn",
                text: "Gain <b>9</b> Block. Draw <b>1</b> card.", ops: [["block", 9], ["draw", 1]] },
  heartwood:  { name: "Heartwood Slam", cost: 3, type: "attack", rarity: "rare", art: "heartwood",
                text: "Deal <b>24</b> damage.", ops: [["dmg", 24]] },
  supernova:  { name: "First Light", cost: 3, type: "attack", rarity: "rare", art: "sun",
                text: "Deal <b>14</b> damage to ALL enemies. Apply <b>2</b> Burn to ALL.",
                ops: [["dmgAll", 14], ["burnAll", 2]] },
  phoenix:    { name: "Phoenix Heart", cost: 2, type: "power", rarity: "rare", art: "phoenix",
                text: "Gain <b>3</b> Strength and <b>2</b> Regen.", ops: [["str", 3], ["regen", 2]] },
  overcharge: { name: "Overcharge", cost: 0, type: "skill", rarity: "rare", art: "bolt",
                text: "Gain <b>2</b> Energy. Exhaust.", ops: [["energy", 2], ["exhaustSelf"]] },
  doom:       { name: "Gloam", cost: 0, type: "curse", rarity: "curse", art: "gloam",
                text: "Unplayable. At end of turn, lose <b>1</b> HP.", ops: [], unplayable: true },
};

export const STARTER_DECK = [
  "spark", "spark", "spark", "spark", "spark",
  "guard", "guard", "guard", "guard",
  "ember", "kindle",
];

export const REWARD_POOL = Object.keys(CARDS).filter(
  (id) => !["starter", "curse"].includes(CARDS[id].rarity),
);

export const RELICS = {
  fireflyJar: { name: "Firefly Jar", icon: "jar",
    text: "Start each combat with <b>1</b> extra Energy on turn 1." },
  emberHeart: { name: "Ember Heart", icon: "heart",
    text: "Your Burn deals <b>+1</b> damage each tick." },
  barkCharm:  { name: "Bark Charm", icon: "bark",
    text: "Start each combat with <b>8</b> Block." },
  mothWing:   { name: "Moth Wing", icon: "moth",
    text: "Draw <b>1</b> extra card each turn." },
  goldAcorn:  { name: "Golden Acorn", icon: "acorn",
    text: "Gain <b>50%</b> more gold from combat." },
  thornCrown: { name: "Thorn Crown", icon: "crown",
    text: "Start each combat with <b>3</b> Thorns." },
  dawnBell:   { name: "Dawn Bell", icon: "bell",
    text: "Heal <b>4</b> HP after each combat." },
  starMap:    { name: "Star Map", icon: "map",
    text: "Card rewards offer <b>4</b> choices instead of 3." },
  ironRoot:   { name: "Iron Root", icon: "roots",
    text: "Gain <b>12</b> max HP and heal 12." },
  wisp:       { name: "Wisp Companion", icon: "wisp",
    text: "At the start of your turn, deal <b>3</b> damage to a random enemy." },
};

export function cardNeedsTarget(card) {
  return card.ops.some(([op]) => ["dmg", "burn", "vuln", "weak"].includes(op));
}
