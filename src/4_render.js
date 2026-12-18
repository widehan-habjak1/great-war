/* ===================== 렌더링 ===================== */
const cv = document.getElementById('cv');
const cx = cv.getContext('2d');
let SCALE = 1, DPR = 1;
const MINIMAP_H = 26;

function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  const r = cv.getBoundingClientRect();
  cv.width = Math.max(1, r.width * DPR); cv.height = Math.max(1, r.height * DPR);
  SCALE = (r.height - MINIMAP_H) / WORLD_H;
}
function viewW() { return cv.width / DPR / SCALE; }

const LOOKS = {
  uk:     { coat: '#7d7448', dark: '#5b5432', helm: '#6a6a45', helmType: 'brodie', skin: '#d8b090' },
  fr:     { coat: '#7f93ad', dark: '#5e6f86', helm: '#6f8299', helmType: 'adrian', skin: '#d8b090' },
  de:     { coat: '#7b7f6c', dark: '#585b4b', helm: '#5c6153', helmType: 'stahl', skin: '#d8b090' },
  de1914: { coat: '#7b7f6c', dark: '#585b4b', helm: '#3a3a32', helmType: 'pickel', skin: '#d8b090' }
};

function drawBackground(c, W, H) {
  const t = G.time;
  // 하늘
  const sky = c.createLinearGradient(0, 0, 0, BAND_TOP);
  if (G.mi === 4) { sky.addColorStop(0, '#5c6069'); sky.addColorStop(1, '#a59f8c'); }
  else if (G.mi === 5) { sky.addColorStop(0, '#6b4a3a'); sky.addColorStop(1, '#c79a6a'); }
  else { sky.addColorStop(0, '#6f705f'); sky.addColorStop(1, '#b3aa8a'); }
  c.fillStyle = sky; c.fillRect(0, 0, W, BAND_TOP);
  // 먼 섬광
  for (const f of G.fx) if (f.k === 'farflash') {
    const a = 1 - f.t / f.life;
    const sx = (f.x - G.cam) * 0.25 % W;
    const g = c.createRadialGradient(sx, BAND_TOP - 70, 0, sx, BAND_TOP - 70, 160);
    g.addColorStop(0, `rgba(255,200,120,${0.35 * a})`); g.addColorStop(1, 'rgba(255,200,120,0)');
    c.fillStyle = g; c.fillRect(sx - 160, 0, 320, BAND_TOP);
  }
  // 구름(패럴랙스)
  c.fillStyle = 'rgba(70,68,58,0.35)';
  for (let i = 0; i < 9; i++) {
    const px = ((i * 523 - G.cam * 0.1 + t * 4) % (W + 400) + W + 400) % (W + 400) - 200;
    const py = 30 + (i * 37) % 90;
    c.beginPath(); c.ellipse(px, py, 120 + (i * 31) % 80, 22, 0, 0, Math.PI * 2); c.fill();
  }
  // 먼 언덕 + 폐허
  c.fillStyle = '#6e6650';
  c.beginPath(); c.moveTo(0, BAND_TOP);
  for (let x = 0; x <= W + 20; x += 20) {
    const wx = x + G.cam * 0.3;
    c.lineTo(x, BAND_TOP - 40 - Math.sin(wx * 0.004) * 18 - Math.sin(wx * 0.013) * 8);
  }
  c.lineTo(W, BAND_TOP); c.fill();
  c.fillStyle = '#5a533f';
  for (let i = 0; i < 14; i++) {
    const px = ((i * 397 - G.cam * 0.45) % (W + 300) + W + 300) % (W + 300) - 150;
    const h = 20 + (i * 53) % 40;
    if (i % 3 === 0) { // 폐허 건물
      c.fillRect(px, BAND_TOP - 30 - h, 36, h + 20);
      c.clearRect; c.fillStyle = '#6e6650'; c.fillRect(px + 8, BAND_TOP - 22 - h, 8, 10); c.fillRect(px + 22, BAND_TOP - 30 - h, 14, 12); c.fillStyle = '#5a533f';
    } else { // 부러진 나무
      c.fillRect(px, BAND_TOP - 25 - h, 4, h + 10);
      c.fillRect(px - 6, BAND_TOP - 15 - h, 10, 2);
    }
  }
}

function drawGround(c, W) {
  // 지면
  const gr = c.createLinearGradient(0, BAND_TOP - 30, 0, WORLD_H);
  gr.addColorStop(0, '#5f5440'); gr.addColorStop(1, '#4a3f2e');
  c.fillStyle = gr; c.fillRect(0, BAND_TOP - 30, W, WORLD_H - BAND_TOP + 30);
  c.fillStyle = '#665a43'; c.fillRect(0, BAND_TOP - 32, W, 4);
}

function drawCraters(c) {
  const x0 = G.cam - 40, x1 = G.cam + viewW() + 40;
  for (const k of G.craters) {
    if (k.x < x0 || k.x > x1) continue;
    const sx = k.x - G.cam;
    c.fillStyle = k.fresh ? `rgba(40,30,20,${0.55 + k.fresh * 0.3})` : 'rgba(45,36,25,0.55)';
    c.beginPath(); c.ellipse(sx, k.y, k.r, k.r * 0.38, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(120,105,78,0.35)'; c.lineWidth = 1.5;
    c.beginPath(); c.ellipse(sx, k.y - 1, k.r, k.r * 0.38, 0, Math.PI, Math.PI * 2); c.stroke();
    if (G.rain && k.r > 14) { c.fillStyle = 'rgba(110,120,115,0.35)'; c.beginPath(); c.ellipse(sx, k.y + 1, k.r * 0.6, k.r * 0.18, 0, 0, Math.PI * 2); c.fill(); }
  }
  for (const s of G.stumps) {
    const sx = s.x - G.cam; if (sx < -40 || sx > viewW() + 40) continue;
    c.save(); c.translate(sx, s.y); c.rotate(s.lean);
    c.fillStyle = '#3a3226'; c.fillRect(-3, -s.h, 6, s.h);
    c.fillRect(-1, -s.h * 0.7, 12, 2.5);
    c.restore();
  }
}

function drawTrench(c, t) {
  const sx = t.x - G.cam;
  if (sx < -100 || sx > viewW() + 100) return;
  // 흙 둔덕(흉벽)
  const ownCol = t.owner === 1 ? FACTIONS[G.faction].color : t.owner === -1 ? FACTIONS[G.enemy].color : '#888';
  c.fillStyle = '#2b2319';
  c.beginPath();
  t.pts.forEach((p, i) => { const x = sx - TRENCH_HALF + 6 + p.o; i ? c.lineTo(x, p.y) : c.moveTo(x, p.y); });
  for (let i = t.pts.length - 1; i >= 0; i--) { const p = t.pts[i]; c.lineTo(sx + TRENCH_HALF - 6 + p.o, p.y); }
  c.closePath(); c.fill();
  // 참호 바닥 판자
  c.strokeStyle = '#5b4a30'; c.lineWidth = 2;
  for (let i = 0; i < t.pts.length; i++) {
    const p = t.pts[i];
    c.beginPath(); c.moveTo(sx - 10 + p.o, p.y); c.lineTo(sx + 10 + p.o, p.y); c.stroke();
  }
  // 모래주머니 (흉벽: 적 방향)
  const pdir = t.owner === -1 ? -1 : 1;
  c.fillStyle = '#8f7f5c';
  for (let i = 0; i < t.pts.length; i++) {
    const p = t.pts[i];
    const bx = sx + (TRENCH_HALF - 2) * pdir + p.o;
    c.beginPath(); c.ellipse(bx, p.y - 4, 7, 4.5, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(bx + 3 * pdir, p.y + 6, 7, 4.5, 0, 0, Math.PI * 2); c.fill();
  }
  // 깃발
  const fy = BAND_TOP - 40;
  c.strokeStyle = '#2a2116'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(sx, fy + 25); c.lineTo(sx, fy - 55); c.stroke();
  const wave = Math.sin(G.time * 4 + t.i) * 3;
  const fk = t.owner === 1 ? G.faction : t.owner === -1 ? G.enemy : null;
  if (fk) drawFlag(c, sx + 1, fy - 55, fk, wave);
  else { c.fillStyle = '#ddd'; c.fillRect(sx + 1, fy - 55, 30, 18); }
  // 점령 게이지
  const gw = 60;
  c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(sx - gw / 2, fy + 32, gw, 7);
  const v = t.ctrl;
  c.fillStyle = v >= 0 ? FACTIONS[G.faction].color : FACTIONS[G.enemy].color;
  if (v >= 0) c.fillRect(sx, fy + 33, v * gw / 2, 5); else c.fillRect(sx + v * gw / 2, fy + 33, -v * gw / 2, 5);
  c.fillStyle = '#fff'; c.fillRect(sx - 0.5, fy + 32, 1, 7);
  // 이름
  c.font = 'bold 13px "Noto Sans KR"'; c.textAlign = 'center';
  c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillText(trenchName(t.i), sx + 1, fy + 55);
  c.fillStyle = t.owner === 1 ? '#cfe2ff' : t.owner === -1 ? '#ffcfc4' : '#eee'; c.fillText(trenchName(t.i), sx, fy + 54);
  if (t.i === 0 || t.i === G.n - 1) { // 사령부 엄폐호
    const bx = sx + (t.i === 0 ? -70 : 70);
    c.fillStyle = '#3d3424'; c.fillRect(bx - 26, BAND_TOP - 26, 52, 22);
    c.fillStyle = '#8f7f5c'; for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(bx - 22 + k * 9, BAND_TOP - 27, 6, 4, 0, 0, 7); c.fill(); }
    c.fillStyle = '#1b160f'; c.fillRect(bx - 8, BAND_TOP - 18, 16, 14);
  }
}

function drawFlag(c, x, y, fk, wave) {
  const cols = FACTIONS[fk].flag;
  const w = 34, h = 20;
  for (let i = 0; i < 3; i++) {
    c.fillStyle = cols[i];
    c.beginPath();
    if (fk === 'entente') { // 프랑스식 세로 삼색
      const x0 = x + i * w / 3, x1 = x + (i + 1) * w / 3;
      c.moveTo(x0, y + wave * (i / 3)); c.lineTo(x1, y + wave * ((i + 1) / 3)); c.lineTo(x1, y + h + wave * ((i + 1) / 3)); c.lineTo(x0, y + h + wave * (i / 3));
    } else { // 독일 제국 가로 흑백적
      const y0 = y + i * h / 3, y1 = y + (i + 1) * h / 3;
      c.moveTo(x, y0); c.quadraticCurveTo(x + w / 2, y0 + wave, x + w, y0 + wave * 0.5); c.lineTo(x + w, y1 + wave * 0.5); c.quadraticCurveTo(x + w / 2, y1 + wave, x, y1);
    }
    c.closePath(); c.fill();
  }
}

function drawWire(c, w) {
  const sx = w.x - G.cam;
  if (sx < -60 || sx > viewW() + 60) return;
  const intact = clamp(w.hp / 100, 0, 1);
  c.strokeStyle = `rgba(40,35,28,${0.35 + intact * 0.6})`; c.lineWidth = 1;
  // 말뚝
  for (let y = BAND_TOP - 10; y < WORLD_H; y += 34) {
    c.fillStyle = '#3a2f20'; c.fillRect(sx + 4, y - 12, 2.5, 14); c.fillRect(sx + w.w - 6, y - 12, 2.5, 14);
  }
  if (intact <= 0) return;
  c.beginPath();
  const loops = Math.floor(14 * intact) + 2;
  for (let k = 0; k < loops; k++) {
    const y = BAND_TOP - 10 + k * (WORLD_H - BAND_TOP + 10) / loops;
    for (let j = 0; j < 4; j++) {
      const cxp = sx + 6 + j * (w.w - 12) / 3;
      c.moveTo(cxp + 6, y); c.ellipse(cxp, y, 6, 8, 0, 0, Math.PI * 2);
    }
  }
  c.stroke();
}

function drawSoldier(c, u, sx, sy, isCorpse) {
  const L = LOOKS[u.look] || LOOKS.uk;
  const f = u.side;
  const s = 1.45;
  const moving = u.moving;
  const ph = u.anim * 2;
  const crouch = u.inTrench && !moving ? 6 : 0;
  c.save();
  c.translate(sx, sy);
  if (isCorpse) c.rotate(u.rot);
  c.scale(f * s, s);
  if (u.flash > 0) c.filter = 'brightness(2.2)';
  // 다리
  c.strokeStyle = L.dark; c.lineWidth = 3.2; c.lineCap = 'round';
  const leg = moving ? Math.sin(ph) * 5 : 0;
  if (u.type === 'mg' && !moving) {
    c.beginPath(); c.moveTo(0, -8); c.lineTo(-7, 0); c.moveTo(0, -8); c.lineTo(-10, -2); c.stroke();
  } else {
    c.beginPath(); c.moveTo(0, -10 + crouch * 0.5); c.lineTo(leg, 0); c.moveTo(0, -10 + crouch * 0.5); c.lineTo(-leg + (crouch ? 3 : 0), 0); c.stroke();
  }
  // 몸통 (외투)
  const by = -10 + crouch * 0.7 - (u.type === 'mg' && !moving ? -2 : 0);
  c.fillStyle = L.coat;
  c.beginPath(); c.moveTo(-3.5, by + 2); c.lineTo(3.5, by + 2); c.lineTo(3, by - 11); c.lineTo(-3, by - 11); c.closePath(); c.fill();
  // 배낭
  c.fillStyle = L.dark; c.fillRect(-6, by - 10, 3, 7);
  // 머리
  const hy = by - 14;
  c.fillStyle = L.skin; c.beginPath(); c.arc(0.5, hy, 2.6, 0, Math.PI * 2); c.fill();
  // 방독면
  if (u.gasT) { c.fillStyle = '#4a4a3a'; c.beginPath(); c.arc(2, hy + 0.5, 2.4, 0, Math.PI * 2); c.fill(); }
  // 철모
  c.fillStyle = L.helm;
  if (L.helmType === 'brodie') { c.beginPath(); c.ellipse(0.5, hy - 1.8, 5.2, 1.4, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(0.5, hy - 1.8, 2.8, Math.PI, 0); c.fill(); }
  else if (L.helmType === 'adrian') { c.beginPath(); c.ellipse(0.5, hy - 1.2, 3.8, 1.2, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(0.5, hy - 1.6, 2.9, Math.PI, 0); c.fill(); c.fillRect(0, hy - 5.6, 1, 1.5); }
  else if (L.helmType === 'stahl') { c.beginPath(); c.arc(0.3, hy - 1, 3.2, Math.PI * 0.95, Math.PI * 2.05); c.lineTo(-3.8, hy + 1.6); c.closePath(); c.fill(); }
  else { c.beginPath(); c.arc(0.5, hy - 1.2, 2.9, Math.PI, 0); c.fill(); c.fillRect(0, hy - 7, 1.2, 3.5); c.fillStyle = '#8a7a3a'; c.fillRect(-0.2, hy - 7.5, 2, 1); }
  // 무기
  c.strokeStyle = '#2a2016'; c.lineWidth = 1.6;
  if (isCorpse) { c.restore(); return; }
  if (u.type === 'rifle' || u.type === 'storm') {
    const aim = u.target && !moving ? 0 : -0.5;
    c.save(); c.translate(1, by - 7); c.rotate(aim);
    c.beginPath(); c.moveTo(-3, 0); c.lineTo(11, 0); c.stroke();
    if (u.type === 'rifle') { c.strokeStyle = '#bbb'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(11, 0); c.lineTo(15, 0); c.stroke(); }
    c.restore();
    c.strokeStyle = L.coat; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, by - 9); c.lineTo(5, by - 6); c.stroke();
    if (u.type === 'storm') { c.fillStyle = '#3a3a30'; c.fillRect(-2, by - 2, 2, 4); c.fillRect(1, by - 2, 2, 4); }
  } else if (u.type === 'mg') {
    if (!moving) {
      c.fillStyle = '#2a2a24'; c.fillRect(2, by - 6, 13, 3.5); c.fillRect(13, by - 5.5, 6, 1.6);
      c.strokeStyle = '#2a2a24'; c.beginPath(); c.moveTo(8, by - 3); c.lineTo(5, 0); c.moveTo(8, by - 3); c.lineTo(12, 0); c.stroke();
    } else { c.fillStyle = '#2a2a24'; c.fillRect(-5, by - 13, 12, 3); }
  } else if (u.type === 'mortar') {
    c.save(); c.translate(7, -1); c.rotate(-0.9);
    c.fillStyle = '#2f3029'; c.fillRect(0, -2, 13, 4); c.restore();
    c.strokeStyle = '#2f3029'; c.beginPath(); c.moveTo(10, -6); c.lineTo(13, 0); c.stroke();
  } else if (u.type === 'medic') {
    c.fillStyle = '#eee'; c.fillRect(-3, by - 9, 6, 2.6);
    c.fillStyle = '#c8202f'; c.fillRect(-1, by - 9.3, 2, 3.2); c.fillRect(-2.3, by - 8.2, 4.6, 1);
    if (u.healing) { c.strokeStyle = 'rgba(120,255,140,0.6)'; c.lineWidth = 1; c.beginPath(); c.arc(0, by - 5, 9, 0, 7); c.stroke(); }
  }
  c.restore();
}

function drawTank(c, u, sx, sy, wreck) {
  const f = u.side;
  const fk = wreck ? u.fk : sideFaction(u.side);
  c.save(); c.translate(sx, sy); c.scale(f * 1.25, 1.25);
  if (u.flash > 0) c.filter = 'brightness(1.8)';
  if (fk === 'entente') {
    // Mk.IV 마름모형
    c.fillStyle = wreck ? '#2e2b24' : '#6d6643';
    c.beginPath(); c.moveTo(-42, -4); c.lineTo(-34, -30); c.lineTo(30, -30); c.lineTo(46, -8); c.lineTo(38, 0); c.lineTo(-36, 0); c.closePath(); c.fill();
    c.strokeStyle = wreck ? '#1f1d18' : '#4a4530'; c.lineWidth = 3; c.stroke();
    c.fillStyle = wreck ? '#25231d' : '#5a5438'; c.fillRect(-14, -24, 20, 16);
    c.fillStyle = '#2a2a22'; c.fillRect(4, -19, 18, 3);
    c.fillStyle = wreck ? '#1f1d18' : '#3d3a2a';
    c.fillRect(-20, -38, 24, 8);
  } else {
    // A7V 상자형
    c.fillStyle = wreck ? '#2e2b24' : '#6e7262';
    c.beginPath(); c.moveTo(-40, -4); c.lineTo(-36, -34); c.lineTo(34, -34); c.lineTo(40, -4); c.closePath(); c.fill();
    c.fillStyle = wreck ? '#25231d' : '#585b4d'; c.fillRect(-14, -42, 26, 9);
    c.fillStyle = '#2a2a22'; c.fillRect(38, -22, 12, 4);
    if (!wreck) { c.fillStyle = '#111'; c.fillRect(-6, -28, 12, 10); c.fillStyle = '#eee'; c.fillRect(-1.5, -28, 3, 10); c.fillRect(-6, -24.5, 12, 3); c.fillStyle = '#111'; c.fillRect(-0.7, -27, 1.4, 8); c.fillRect(-5, -23.7, 10, 1.4); }
  }
  // 궤도
  c.fillStyle = '#2a271f'; c.fillRect(-40, -6, 82, 7);
  c.fillStyle = '#4a4535';
  const off = wreck ? 0 : (u.anim * 3) % 8;
  for (let x = -38 + off; x < 40; x += 8) c.fillRect(x, -5, 3, 5);
  c.restore();
  if (wreck) { c.fillStyle = 'rgba(30,30,30,0.4)'; c.beginPath(); c.arc(sx + Math.sin(G.time + sx) * 4, sy - 45 - (G.time * 20 % 30), 10, 0, 7); c.fill(); }
}

function drawHPBar(c, u, sx, sy) {
  if (u.hp >= u.maxHp) return;
  const w = u.type === 'tank' ? 50 : 18, y = sy - (u.type === 'tank' ? 52 : 40);
  c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(sx - w / 2, y, w, 3);
  const r = u.hp / u.maxHp;
  c.fillStyle = r > 0.5 ? '#7ccf6a' : r > 0.25 ? '#e0c050' : '#e05040';
  c.fillRect(sx - w / 2, y, w * r, 3);
}

function render() {
  if (!G) return;
  const c = cx;
  const W = viewW();
  c.setTransform(DPR, 0, 0, DPR, 0, 0);
  c.clearRect(0, 0, cv.width, cv.height);
  // 미니맵
  drawMinimap(c);
  c.save();
  c.translate(0, MINIMAP_H);
  c.scale(SCALE, SCALE);
  if (G.shake > 0) c.translate(rand(-G.shake, G.shake), rand(-G.shake, G.shake) * 0.6);
  drawBackground(c, W, WORLD_H);
  drawGround(c, W);
  drawCraters(c);
  for (const t of G.trenches) drawTrench(c, t);
  for (const w of G.wires) drawWire(c, w);

  // 집결 지점 표시
  const rx = G.trenches[G.rally].x - G.cam;
  c.strokeStyle = 'rgba(140,190,255,0.75)'; c.setLineDash([8, 6]); c.lineWidth = 2;
  c.beginPath(); c.moveTo(rx, BAND_TOP - 4); c.lineTo(rx, WORLD_H); c.stroke(); c.setLineDash([]);
  c.fillStyle = 'rgba(140,190,255,0.9)'; c.font = 'bold 12px "Noto Sans KR"'; c.textAlign = 'center';
  c.fillText('집결지', rx, BAND_TOP - 118); c.beginPath(); c.moveTo(rx - 6, BAND_TOP - 112); c.lineTo(rx + 6, BAND_TOP - 112); c.lineTo(rx, BAND_TOP - 104); c.fill();

  // 깊이 정렬 그리기
  const x0 = G.cam - 80, x1 = G.cam + W + 80;
  const draws = [];
  for (const k of G.corpses) if (k.x > x0 && k.x < x1) draws.push({ y: k.y - 0.5, f: () => drawSoldier(c, k, k.x - G.cam, k.y + (k.inT ? 2 : 0), true) });
  for (const k of G.wrecks) if (k.x > x0 && k.x < x1) draws.push({ y: k.y, f: () => drawTank(c, k, k.x - G.cam, k.y, true) });
  for (const u of G.units) if (u.x > x0 && u.x < x1) draws.push({ y: u.y, f: () => {
    const sx = u.x - G.cam;
    if (u.type === 'tank') drawTank(c, u, sx, u.y, false);
    else {
      if (u.inTrench) { c.save(); c.beginPath(); c.rect(sx - 40, u.y - 70, 80, 67); c.clip(); drawSoldier(c, u, sx, u.y + 7, false); c.restore(); }
      else drawSoldier(c, u, sx, u.y, false);
    }
    drawHPBar(c, u, sx, u.y);
  }});
  draws.sort((a, b) => a.y - b.y);
  for (const d of draws) d.f();

  // 예광탄
  for (const t of G.tracers) {
    const a = 1 - t.t / t.life;
    c.strokeStyle = t.big ? `rgba(255,220,150,${a})` : `rgba(255,235,170,${a * 0.7})`;
    c.lineWidth = t.big ? 2 : 1;
    c.beginPath(); c.moveTo(t.x0 - G.cam, t.y0); c.lineTo(t.x1 - G.cam, t.y1); c.stroke();
  }
  // 투사체
  for (const p of G.projs) {
    if (p.k === 'shell') continue;
    const k = p.t / p.dur;
    const px = p.x0 + (p.x1 - p.x0) * k - G.cam;
    const h = p.k === 'mortar' ? 220 : 50;
    const py = p.y0 + (p.y1 - p.y0) * k - Math.sin(k * Math.PI) * h;
    c.fillStyle = '#1d1d18'; c.beginPath(); c.arc(px, py, p.k === 'mortar' ? 3 : 2.2, 0, 7); c.fill();
  }
  // 포격 낙하 경고
  for (const p of G.projs) if (p.k === 'shell' && p.delay < 0.35) {
    const px = p.x - G.cam;
    c.strokeStyle = 'rgba(30,25,20,0.8)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(px - 3, p.y - 200 * p.delay / 0.35 - 20); c.lineTo(px, p.y - 200 * p.delay / 0.35); c.stroke();
  }
  // 가스
  for (const g of G.gas) {
    const a = Math.min(1, g.t / 1.5) * Math.min(1, (g.life - g.t) / 2);
    const sx = g.x - G.cam;
    for (let i = 0; i < 14; i++) {
      const ox = Math.sin(i * 2.3 + g.t * 0.7) * g.w * 0.42;
      const oy = BAND_TOP + ((i * 37) % (WORLD_H - BAND_TOP)) + Math.cos(i + g.t) * 8;
      const r = 40 + (i * 13) % 30;
      const gr = c.createRadialGradient(sx + ox, oy, 0, sx + ox, oy, r);
      gr.addColorStop(0, `rgba(190,200,80,${0.32 * a})`); gr.addColorStop(1, 'rgba(190,200,80,0)');
      c.fillStyle = gr; c.fillRect(sx + ox - r, oy - r, r * 2, r * 2);
    }
  }
  // 효과
  for (const f of G.fx) {
    const sx = f.x - G.cam, k = f.t / f.life;
    if (f.k === 'boom') {
      const r = (14 + 40 * k) * f.size;
      const gr = c.createRadialGradient(sx, f.y - 10, 0, sx, f.y - 10, r);
      gr.addColorStop(0, `rgba(255,240,180,${1 - k})`); gr.addColorStop(0.4, `rgba(255,140,40,${0.8 * (1 - k)})`); gr.addColorStop(1, 'rgba(80,40,20,0)');
      c.fillStyle = gr; c.beginPath(); c.arc(sx, f.y - 10, r, 0, 7); c.fill();
    } else if (f.k === 'dirt') {
      c.fillStyle = `rgba(60,48,32,${1 - k})`; c.fillRect(sx, f.y, f.s, f.s);
    } else if (f.k === 'smoke') {
      c.fillStyle = `rgba(70,66,58,${0.35 * (1 - k)})`; c.beginPath(); c.arc(sx, f.y, f.s, 0, 7); c.fill();
    } else if (f.k === 'flash') {
      c.fillStyle = `rgba(255,230,140,${1 - k})`; c.beginPath(); c.arc(sx, f.y, f.s * (1 - k * 0.5), 0, 7); c.fill();
    } else if (f.k === 'plus') {
      c.fillStyle = `rgba(110,255,130,${1 - k})`; c.font = 'bold 12px sans-serif'; c.fillText('+', sx, f.y);
    }
  }
  // 비
  if (G.rain) {
    c.strokeStyle = 'rgba(200,210,220,0.25)'; c.lineWidth = 1; c.beginPath();
    for (let i = 0; i < 140; i++) {
      const x = (i * 97.3 + G.time * 60) % W, y = (i * 53.7 + G.time * 700) % WORLD_H;
      c.moveTo(x, y); c.lineTo(x - 4, y + 14);
    }
    c.stroke();
  }
  // 조준 표시
  if (G.targeting && mouse.inside) {
    const mx = mouse.wx - G.cam;
    const rad = G.targeting === 'arty' ? 105 : G.targeting === 'gas' ? 85 : 0;
    if (rad) {
      c.strokeStyle = G.targeting === 'gas' ? 'rgba(200,220,80,0.9)' : 'rgba(255,90,60,0.9)'; c.lineWidth = 2; c.setLineDash([6, 5]);
      c.strokeRect(mx - rad, BAND_TOP - 10, rad * 2, WORLD_H - BAND_TOP + 10); c.setLineDash([]);
      c.fillStyle = c.strokeStyle; c.font = 'bold 14px "Noto Sans KR"'; c.fillText(ABILITIES[G.targeting].name + ' 지점 지정 (우클릭: 취소)', mx, BAND_TOP - 16);
    }
  }
  c.restore();
  // 비네팅
  const H = cv.height / DPR, Wp = cv.width / DPR;
  const vg = c.createRadialGradient(Wp / 2, H / 2, H * 0.4, Wp / 2, H / 2, Wp * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(20,15,5,0.45)');
  c.fillStyle = vg; c.fillRect(0, MINIMAP_H, Wp, H);
  if (G.over) {
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, 0, Wp, H);
    c.font = 'bold 64px "Nanum Myeongjo", serif'; c.textAlign = 'center';
    const win = G.trenches[G.n - 1].owner === 1;
    c.fillStyle = win ? '#f0d890' : '#ff8a70'; c.fillText(win ? '승 리' : '패 배', Wp / 2, H / 2);
  }
  if (G.paused && !G.over) {
    c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(0, 0, Wp, H);
  }
}

function drawMinimap(c) {
  const Wp = cv.width / DPR;
  c.fillStyle = '#1e1a12'; c.fillRect(0, 0, Wp, MINIMAP_H);
  const k = Wp / G.worldW;
  for (const t of G.trenches) {
    c.fillStyle = t.owner === 1 ? FACTIONS[G.faction].color : t.owner === -1 ? FACTIONS[G.enemy].color : '#777';
    c.fillRect(t.x * k - 3, 3, 6, MINIMAP_H - 6);
  }
  for (const u of G.units) {
    c.fillStyle = u.side === 1 ? '#9fd0ff' : '#ff9a80';
    const s = u.type === 'tank' ? 4 : 2;
    c.fillRect(u.x * k - s / 2, 6 + ((u.y - BAND_TOP) / (BAND_BOT - BAND_TOP)) * (MINIMAP_H - 14), s, s);
  }
  c.strokeStyle = '#e0c070'; c.lineWidth = 1.5;
  c.strokeRect(G.cam * k, 1, viewW() * k, MINIMAP_H - 2);
}
