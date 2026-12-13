// Painted night-forest backdrop on canvas: moon, layered pines, lantern
// glow, drifting fireflies and ground mist. Redrawn per animation frame.
export function drawBackground(canvas, t, mode) {
  const g = canvas.getContext("2d");
  const W = 1280, H = 720;
  const sky = g.createLinearGradient(0, 0, 0, H);
  if (mode === "boss") { sky.addColorStop(0, "#1c0f26"); sky.addColorStop(0.55, "#33162e"); sky.addColorStop(1, "#170d1c"); }
  else { sky.addColorStop(0, "#0a1830"); sky.addColorStop(0.55, "#123524"); sky.addColorStop(1, "#0a2018"); }
  g.fillStyle = sky; g.fillRect(0, 0, W, H);

  // stars
  g.fillStyle = "#ffe9b0";
  let s = 1234567;
  for (let i = 0; i < 130; i++) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const x = s % W, y = (s >> 9) % 330, r = 0.7 + ((s >> 17) % 10) / 8;
    g.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(t / 900 + i));
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  g.globalAlpha = 1;

  // moon
  const moon = g.createRadialGradient(1085, 108, 8, 1085, 108, 130);
  moon.addColorStop(0, "rgba(255,244,200,.95)");
  moon.addColorStop(0.32, "rgba(255,233,176,.85)");
  moon.addColorStop(1, "rgba(255,233,176,0)");
  g.fillStyle = moon; g.fillRect(930, 0, 330, 270);
  g.fillStyle = "#fdf3d8";
  g.beginPath(); g.arc(1085, 108, 44, 0, 7); g.fill();
  g.fillStyle = "rgba(210,190,150,.5)";
  g.beginPath(); g.arc(1070, 94, 9, 0, 7); g.fill();
  g.beginPath(); g.arc(1102, 122, 6, 0, 7); g.fill();

  pineLayer(g, 430, 150, "#0e2c22", 7, 0.5);
  pineLayer(g, 500, 200, "#0a2119", 11, 1.7);
  pineLayer(g, 585, 260, "#06150f", 5, 3.1);

  // ground
  const ground = g.createLinearGradient(0, 540, 0, H);
  ground.addColorStop(0, mode === "boss" ? "#241226" : "#0d2c1e");
  ground.addColorStop(1, "#05130c");
  g.fillStyle = ground;
  g.beginPath(); g.ellipse(640, 790, 900, 260, 0, 0, 7); g.fill();

  // lantern glow pool where the hero stands
  const glow = g.createRadialGradient(215, 470, 10, 215, 470, 330);
  glow.addColorStop(0, "rgba(255,190,80,.34)");
  glow.addColorStop(1, "rgba(255,190,80,0)");
  g.fillStyle = glow; g.fillRect(0, 120, 620, 600);

  // fireflies
  for (let i = 0; i < 46; i++) {
    const fx = (i * 173 + Math.sin(t / 1400 + i * 2.3) * 46 + W) % W;
    const fy = 300 + ((i * 97) % 330) + Math.cos(t / 1100 + i * 1.7) * 22;
    const a = 0.25 + 0.65 * Math.abs(Math.sin(t / 700 + i * 3.1));
    g.fillStyle = `rgba(255,214,110,${a.toFixed(2)})`;
    g.beginPath(); g.arc(fx, fy, 2.4, 0, 7); g.fill();
    g.fillStyle = `rgba(255,190,80,${(a * 0.25).toFixed(2)})`;
    g.beginPath(); g.arc(fx, fy, 7, 0, 7); g.fill();
  }

  // mist bands
  g.fillStyle = "rgba(190,220,230,.055)";
  for (let i = 0; i < 3; i++) {
    const y = 520 + i * 58 + Math.sin(t / 2600 + i * 2) * 8;
    g.beginPath(); g.ellipse(640 + Math.sin(t / 3400 + i) * 60, y, 760, 30, 0, 0, 7); g.fill();
  }
}

function pineLayer(g, baseY, height, color, seed, phase) {
  g.fillStyle = color;
  let s = seed * 7919;
  for (let x = -40; x < 1340; x += 54) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const h = height * (0.72 + ((s >> 8) % 50) / 90);
    const w = 30 + ((s >> 15) % 22);
    const sway = Math.sin(phase + x / 300) * 2;
    g.beginPath();
    g.moveTo(x + sway, baseY - h);
    g.lineTo(x - w, baseY);
    g.lineTo(x + w, baseY);
    g.closePath(); g.fill();
    g.beginPath();
    g.moveTo(x + sway, baseY - h * 0.72);
    g.lineTo(x - w * 1.25, baseY - h * 0.28);
    g.lineTo(x + w * 1.25, baseY - h * 0.28);
    g.closePath(); g.fill();
  }
}
