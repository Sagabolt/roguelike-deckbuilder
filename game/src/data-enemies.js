// Enemy definitions: art key, HP range, and an intent pattern the engine cycles.
// Intent kinds: atk n (n damage, hits times), block n, buff (strength), debuff, summon-less specials.
export const ENEMIES = {
  moth: {
    name: "Gloom Moth", art: "moth", hp: [26, 32], tier: 1,
    pattern: [
      { kind: "atk", n: 6, label: "Wing Buffet" },
      { kind: "debuff", weak: 1, label: "Dust Cloud" },
      { kind: "atk", n: 8, label: "Dive" },
    ],
  },
  sprout: {
    name: "Thorn Sprout", art: "sprout", hp: [30, 38], tier: 1,
    pattern: [
      { kind: "atk", n: 5, hits: 2, label: "Twin Thorns" },
      { kind: "block", n: 9, label: "Curl Up" },
      { kind: "atk", n: 7, label: "Lunge" },
    ],
  },
  beetle: {
    name: "Bark Beetle", art: "beetle", hp: [38, 46], tier: 1,
    pattern: [
      { kind: "block", n: 12, label: "Shell Up" },
      { kind: "atk", n: 9, label: "Mandibles" },
      { kind: "atk", n: 6, label: "Skitter" },
    ],
  },
  wisp: {
    name: "Marsh Wisp", art: "wisp", hp: [24, 30], tier: 2,
    pattern: [
      { kind: "atk", n: 6, label: "Cold Flame" },
      { kind: "buff", str: 2, label: "Gather Gloom" },
      { kind: "atk", n: 5, hits: 2, label: "Flicker" },
    ],
  },
  fox: {
    name: "Ember Fox", art: "fox", hp: [42, 50], tier: 2,
    pattern: [
      { kind: "atk", n: 10, label: "Pounce" },
      { kind: "debuff", vuln: 1, label: "Snarl" },
      { kind: "atk", n: 6, hits: 2, label: "Ember Bites" },
    ],
  },
  owl: {
    name: "Hollow Owl", art: "owl", hp: [46, 54], tier: 2,
    pattern: [
      { kind: "debuff", weak: 2, label: "Hypnotic Stare" },
      { kind: "atk", n: 11, label: "Talon Rake" },
      { kind: "block", n: 14, label: "Wing Shroud" },
    ],
  },
  stag: {
    name: "Rootbound Stag", art: "stag", hp: [68, 78], tier: 3, elite: true,
    pattern: [
      { kind: "atk", n: 13, label: "Antler Charge" },
      { kind: "buff", str: 3, label: "Root Deep" },
      { kind: "atk", n: 7, hits: 3, label: "Trample" },
      { kind: "block", n: 18, label: "Bark Hide" },
    ],
  },
  widow: {
    name: "Silk Widow", art: "spider", hp: [62, 72], tier: 3, elite: true,
    pattern: [
      { kind: "debuff", weak: 2, vuln: 1, label: "Silk Snare" },
      { kind: "atk", n: 10, hits: 2, label: "Fangs" },
      { kind: "atk", n: 14, label: "Venom Strike" },
    ],
  },
  boss: {
    name: "The Gloamheart", art: "boss", hp: [128, 128], tier: 4, boss: true,
    pattern: [
      { kind: "atk", n: 12, label: "Heart Lash" },
      { kind: "debuff", weak: 2, vuln: 2, label: "Swallow Light" },
      { kind: "atk", n: 8, hits: 3, label: "Root Barrage" },
      { kind: "buff", str: 4, label: "Darkness Deepens" },
      { kind: "atk", n: 21, label: "Extinguish" },
      { kind: "block", n: 24, label: "Heartwood Shell" },
    ],
  },
};

export const ENCOUNTERS = {
  early: [["moth"], ["sprout"], ["beetle"], ["moth", "sprout"], ["sprout", "moth"]],
  mid: [["fox"], ["owl"], ["wisp", "beetle"], ["fox", "moth"], ["owl", "wisp"], ["beetle", "beetle"]],
  late: [["owl", "fox"], ["fox", "wisp"], ["owl", "beetle"], ["fox", "fox"]],
  elite: [["stag"], ["widow"]],
  boss: [["boss"]],
};
