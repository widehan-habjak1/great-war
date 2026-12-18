/* ===================== 게임 엔진 ===================== */
const WORLD_H = 540;
const BAND_TOP = 250, BAND_BOT = 470;        // 병사가 서는 지면 띠
const SPACING = 470, MARGIN = 260;
const TRENCH_HALF = 24;

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const pick = arr => arr[(Math.random() * arr.length) | 0];

let G = null;   // 현재 전투 상태

function newBattle(factionKey, missionIdx) {
  const m = MISSIONS[missionIdx];
  const enemyKey = factionKey === 'entente' ? 'central' : 'entente';
  const n = m.trenches;
  const worldW = MARGIN * 2 + SPACING * (n - 1);
  const trenches = [];
  for (let i = 0; i < n; i++) {
    let owner = 0;
    if (i < Math.floor((n - 1) / 2)) owner = 1;
    if (i > Math.ceil((n - 1) / 2)) owner = -1;
    if (n % 2 === 0) { owner = i < n / 2 - 1 ? 1 : i > n / 2 ? -1 : 0; }
    if (i === 0) owner = 1;
    if (i === n - 1) owner = -1;
    trenches.push({ i, x: MARGIN + i * SPACING, owner, ctrl: owner, pts: makeTrenchShape() });
  }
  // 철조망: 참호 사이 무인지대마다 양쪽에 하나씩
  const wires = [];
  for (let i = 0; i < n - 1; i++) {
    const a = trenches[i].x, b = trenches[i + 1].x;
    wires.push({ x: a + 85, w: 46, hp: 100 });
    wires.push({ x: b - 85 - 46, w: 46, hp: 100 });
  }
  const craters = [];
  for (let i = 0; i < worldW / 18; i++) craters.push({ x: rand(0, worldW), y: rand(BAND_TOP - 20, WORLD_H - 10), r: rand(6, 26) });
  const stumps = [];
  for (let i = 0; i < worldW / 160; i++) stumps.push({ x: rand(0, worldW), y: rand(BAND_TOP - 40, BAND_TOP - 5), h: rand(20, 70), lean: rand(-0.3, 0.3) });

  G = {
    faction: factionKey, enemy: enemyKey, mi: missionIdx, m, n, worldW,
    trenches, wires, craters, stumps,
    units: [], corpses: [], wrecks: [], fx: [], projs: [], gas: [], tracers: [],
    supply: 260, eSupply: 220,
    rally: Math.max(0, Math.floor((n - 1) / 2) - 1), eRally: n - 1 - Math.max(0, Math.floor((n - 1) / 2) - 1),
    cds: {}, abilCd: {}, eCd: {}, eAbilCd: { arty: 55, gas: 70, reinf: 90 },
    time: 0, speed: 1, paused: false, over: false,
    stats: { spawned: 0, lost: 0, kills: 0, captured: 0 },
    cam: 0, targeting: null, shake: 0, aiTimer: 3, aiSpawnTimer: 2, nextUid: 1,
    ambientTimer: 0, rain: missionIdx === 3 || missionIdx === 1
  };
  UNIT_ORDER.forEach(k => G.cds[k] = 0);
  ABIL_ORDER.forEach(k => G.abilCd[k] = 6);
  // 초기 수비대
  trenches.forEach(t => {
    if (t.owner === 0) return;
    const side = t.owner;
    const mult = side === -1 ? m.ai : 1;
    const nR = Math.round((t.i === 0 || t.i === n - 1 ? 2 : 4) * mult);
    for (let k = 0; k < nR; k++) spawnUnit(side, 'rifle', t.x + rand(-14, 14), true);
    if (t.i !== 0 && t.i !== n - 1) spawnUnit(side, 'mg', t.x + rand(-10, 10), true);
  });
  G.cam = trenches[G.rally].x - 300;
  return G;
}

function makeTrenchShape() {
  // 지그재그 참호선 (y 별 x 오프셋)
  const pts = [];
  let off = 0;
  for (let y = BAND_TOP - 30; y <= WORLD_H; y += 22) { off = (pts.length % 2 ? 1 : -1) * rand(4, 9); pts.push({ y, o: off }); }
  return pts;
}

function sideFaction(side) { return side === 1 ? G.faction : G.enemy; }
function unlocked(key, isAbility) {
  const u = (isAbility ? ABILITIES : UNIT_TYPES)[key].unlock;
  return G.mi >= u;
}

function spawnUnit(side, type, x, garrison) {
  const T = UNIT_TYPES[type];
  const fk = sideFaction(side);
  let look;
  if (fk === 'entente') look = Math.random() < 0.5 ? 'uk' : 'fr';
  else look = (G.mi === 0 && type !== 'storm') ? 'de1914' : 'de';
  const u = {
    id: G.nextUid++, side, type, T, look,
    x: x !== undefined ? x : (side === 1 ? G.trenches[0].x - 60 : G.trenches[G.n - 1].x + 60) + rand(-20, 20),
    y: type === 'tank' ? rand(BAND_TOP + 50, BAND_BOT - 30) : rand(BAND_TOP + 8, BAND_BOT - 4),
    hp: T.hp, maxHp: T.hp, cd: rand(0, T.rof), gcd: rand(0, 2), mcd: 0,
    target: null, anim: rand(0, 10), flash: 0, offset: rand(-20, 20), moving: false, inTrench: false, gasT: 0,
    speedVar: rand(0.88, 1.12)
  };
  G.units.push(u);
  if (!garrison && side === 1) G.stats.spawned++;
  return u;
}

function popCount(side) {
  let p = 0;
  for (const u of G.units) if (u.side === side) p += u.T.pop;
  return p;
}

function incomeOf(side) {
  let owned = 0;
  for (const t of G.trenches) if (t.owner === side) owned++;
  return 7 + owned * 2.6;
}

function trenchAt(x) {
  for (const t of G.trenches) if (Math.abs(x - t.x) < TRENCH_HALF) return t;
  return null;
}
function wireAt(x) {
  for (const w of G.wires) if (w.hp > 0 && x > w.x && x < w.x + w.w) return w;
  return null;
}

/* ---------- 피해 처리 ---------- */
function damage(u, amt, kind, src) {
  if (u.hp <= 0) return;
  let a = amt;
  if (u.type === 'tank') {
    if (kind === 'bullet') a *= 0.08;
    else if (kind === 'melee') a *= 0.05;
    else if (kind === 'gas') a = 0;
    else if (kind === 'grenade') a *= 0.6;
  } else if (u.inTrench && !u.moving) {
    if (kind === 'shell') a *= 0.6;
    else if (kind === 'grenade') a *= 1.0;
  }
  u.hp -= a; u.flash = 0.12;
  if (u.hp <= 0) killUnit(u, src);
}

function killUnit(u, src) {
  u.hp = 0;
  if (u.side === 1) G.stats.lost++; else G.stats.kills++;
  if (u.type === 'tank') {
    G.wrecks.push({ x: u.x, y: u.y, side: u.side, fk: sideFaction(u.side) });
    explosion(u.x, u.y - 10, 1.6, true);
  } else {
    G.corpses.push({ x: u.x, y: u.y, side: u.side, look: u.look, t: 0, rot: (u.side === 1 ? -1 : 1) * rand(1.2, 1.7), inT: u.inTrench });
    if (G.corpses.length > 260) G.corpses.shift();
  }
}

function explosion(x, y, size = 1, big = false) {
  G.fx.push({ k: 'boom', x, y, t: 0, life: 0.7 * size + 0.2, size });
  for (let i = 0; i < 10 * size; i++) G.fx.push({ k: 'dirt', x, y, vx: rand(-90, 90) * size, vy: rand(-260, -90) * size, t: 0, life: rand(0.6, 1.1), s: rand(2, 4.5) });
  for (let i = 0; i < 4 * size; i++) G.fx.push({ k: 'smoke', x: x + rand(-15, 15), y: y - rand(0, 20), vx: rand(-8, 8) + 6, vy: rand(-22, -8), t: 0, life: rand(2.5, 4.5), s: rand(12, 24) * size });
  if (Math.random() < 0.7) { G.craters.push({ x: x + rand(-4, 4), y: y + 3, r: 9 * size + rand(0, 8), fresh: 1 }); if (G.craters.length > 900) G.craters.splice(0, 1); }
  // 화면 흔들림 (카메라 근처일 때)
  const vx = x - G.cam;
  if (vx > -200 && vx < viewW() + 200) G.shake = Math.max(G.shake, big ? 9 : 4 * size);
  if (vx > -300 && vx < viewW() + 300) (size >= 1 ? Sound.boom : Sound.small)(clamp(size, 0.4, 1));
}

function splash(x, y, radius, dmg, kind, srcSide, friendlyMul = 0.5) {
  for (const u of G.units) {
    if (u.hp <= 0) continue;
    const dx = u.x - x, dy = (u.y - y) * 0.6;
    const d = Math.hypot(dx, dy);
    if (d < radius) {
      let a = dmg * (1 - d / radius * 0.6);
      if (u.side === srcSide) a *= friendlyMul;
      else if (kind === 'shell' || kind === 'grenade') u.supp = Math.max(u.supp || 0, kind === 'shell' ? 4 : 2);
      damage(u, a, kind, srcSide);
    }
  }
  for (const w of G.wires) if (x > w.x - radius && x < w.x + w.w + radius) w.hp -= dmg * 0.35;
}

/* ---------- 지원 능력 ---------- */
function useAbility(side, key, x) {
  if (key === 'arty') {
    Sound.incoming();
    const n = 8;
    for (let i = 0; i < n; i++) {
      G.projs.push({ k: 'shell', delay: 1.3 + i * 0.32 + rand(0, 0.2), x: x + rand(-85, 85), y: rand(BAND_TOP + 5, BAND_BOT), side, dmg: 46, r: 48 });
    }
  } else if (key === 'gas') {
    Sound.gas();
    G.gas.push({ x, side, t: 0, life: 11, w: 170, drift: side === 1 ? 7 : -7 });
  } else if (key === 'reinf') {
    for (let i = 0; i < 5; i++) spawnUnit(side, 'rifle', (side === 1 ? G.trenches[0].x - 70 : G.trenches[G.n - 1].x + 70) + rand(-25, 25), true);
    if (side === 1) G.stats.spawned += 5;
  }
}

/* ---------- 유닛 AI ---------- */
function findTarget(u) {
  const T = u.T;
  let best = null, bd = 1e9;
  for (const e of G.units) {
    if (e.side === u.side || e.hp <= 0) continue;
    const d = Math.abs(e.x - u.x);
    if (d > T.range) continue;
    if (T.minRange && d < T.minRange) continue;
    // 기관총·소총은 전차보다 보병을 우선
    let score = d;
    if (e.type === 'tank' && (u.type === 'rifle' || u.type === 'mg')) score += 300;
    if (e.type === 'tank' && (u.type === 'mortar' || u.type === 'tank')) score -= 150;
    if (score < bd) { bd = score; best = e; }
  }
  return best;
}

function nearestEnemyAhead(u, dist) {
  let best = null, bd = dist;
  for (const e of G.units) {
    if (e.side === u.side || e.hp <= 0) continue;
    const dx = (e.x - u.x) * u.side;
    if (dx >= -6 && dx < bd) { bd = dx; best = e; }
  }
  return best;
}

function updateUnit(u, dt) {
  const T = u.T;
  u.flash = Math.max(0, u.flash - dt);
  if (u.supp > 0) u.supp -= dt;
  const rallyIdx = u.side === 1 ? G.rally : G.eRally;
  const rt = G.trenches[rallyIdx];
  let dest = rt.x + u.offset * (u.type === 'tank' ? 0.4 : 1);
  if (u.type === 'mortar' || u.type === 'medic') dest -= u.side * (u.type === 'mortar' ? 55 : 22);  // 후방 지원
  if (u.type === 'tank' && rallyIdx === (u.side === 1 ? 0 : G.n - 1)) dest -= u.side * 50;
  const diff = dest - u.x;
  const dir = Math.sign(diff);
  const advancing = dir === u.side;
  const tr = trenchAt(u.x);
  u.inTrench = !!tr && u.type !== 'tank';

  // 목표 갱신
  if (!u.target || u.target.hp <= 0 || Math.abs(u.target.x - u.x) > T.range || Math.random() < dt * 0.5) u.target = T.range ? findTarget(u) : null;
  const tgt = u.target;

  // 근접전
  const close = nearestEnemyAhead(u, u.type === 'tank' ? 34 : 15);
  let wantMove = Math.abs(diff) > 3;
  let fireMul = 1, accMul = 1;

  if (close && u.type !== 'tank' && close.type !== 'tank') {
    wantMove = false;
    u.mcd -= dt;
    if (u.mcd <= 0 && u.type !== 'medic') {
      u.mcd = rand(0.6, 1.0);
      damage(close, (u.type === 'storm' ? 32 : 18) * (close.supp > 0 ? 1.5 : 1), 'melee', u.side);
      u.anim += 2;
    }
  } else if (close && u.type === 'tank' && close.type !== 'tank') {
    // 전차가 보병을 깔아뭉갬
    if (Math.random() < dt * 1.5) damage(close, 40, 'melee', u.side);
  } else if (close && u.type !== 'tank' && close.type === 'tank' && advancing) {
    wantMove = false; // 전차 앞에서 멈춤
  }

  if (tgt && wantMove && !(!advancing)) {
    // 전진 중 사격 판단
    if (u.type === 'mg' || u.type === 'mortar') wantMove = false;
    else if (u.type === 'rifle') { fireMul = 1.25; accMul = 0.8; }
    else if (u.type === 'storm') { fireMul = 1.0; accMul = 1.0; }
    else if (u.type === 'tank') { fireMul = 1.2; }
  } else if (tgt && wantMove && !advancing) {
    // 후퇴 중: 사격하지 않음 (전차는 예외)
    if (u.type !== 'tank') fireMul = 0;
  }

  // 이동
  u.moving = false;
  if (wantMove) {
    let sp = T.spd * u.speedVar;
    const w = wireAt(u.x);
    if (w) {
      if (u.type === 'tank') { w.hp -= dt * 60; }
      else sp *= u.type === 'storm' ? 0.7 : 0.5;
    }
    if (u.gasT > 0) sp *= 0.7;
    const step = Math.min(Math.abs(diff), sp * dt);
    u.x += dir * step;
    u.moving = step > 0.01;
    u.anim += dt * sp * 0.25;
    if (u.type === 'tank' && Math.random() < dt * 0.6) Sound.engine();
  }

  // 사격
  if (tgt && fireMul > 0 && T.range) {
    u.cd -= dt;
    // 돌격대 수류탄
    if (u.type === 'storm') {
      u.gcd -= dt;
      const d = Math.abs(tgt.x - u.x);
      if (u.gcd <= 0 && d < 120 && d > 25 && (tgt.inTrench || tgt.type === 'tank' || Math.random() < 0.3)) {
        u.gcd = rand(3.5, 5);
        G.projs.push({ k: 'grenade', x0: u.x, y0: u.y - 14, x1: tgt.x + rand(-8, 8), y1: tgt.y, t: 0, dur: 0.8, side: u.side, dmg: 45, r: 34 });
      }
    }
    if (u.cd <= 0) {
      u.cd = T.rof * fireMul * rand(0.85, 1.15) * (u.supp > 0 ? 3 : 1);
      fire(u, tgt, accMul);
    }
  }

  // 위생병
  if (u.type === 'medic') {
    let best = null, br = 0.95;
    for (const f of G.units) {
      if (f.side !== u.side || f.hp <= 0 || f === u || f.type === 'tank') continue;
      if (Math.abs(f.x - u.x) > 70) continue;
      const r = f.hp / f.maxHp;
      if (r < br) { br = r; best = f; }
    }
    if (best) {
      best.hp = Math.min(best.maxHp, best.hp + T.heal * dt);
      u.healing = best;
      if (Math.random() < dt * 2) G.fx.push({ k: 'plus', x: best.x, y: best.y - 26, t: 0, life: 0.9 });
    } else u.healing = null;
  }

  // 가스 피해
  u.gasT = 0;
  for (const g of G.gas) {
    if (g.side === u.side) continue;
    if (Math.abs(u.x - g.x) < g.w / 2) { u.gasT = 1; damage(u, 3.2 * dt, 'gas', g.side); }
  }
  u.x = clamp(u.x, 20, G.worldW - 20);
}

function fire(u, tgt, accMul) {
  const T = u.T;
  const d = Math.abs(tgt.x - u.x);
  const muzzleY = u.y - (u.type === 'tank' ? 24 : u.inTrench ? 13 : 16);
  const mx = u.x + u.side * (u.type === 'tank' ? 34 : 10);
  const onScreen = u.x > G.cam - 50 && u.x < G.cam + viewW() + 50;
  if (u.type === 'mortar') {
    G.projs.push({ k: 'mortar', x0: u.x, y0: u.y - 16, x1: tgt.x + rand(-28, 28), y1: tgt.y + rand(-10, 10), t: 0, dur: 1.4 + d / 600, side: u.side, dmg: T.dmg, r: T.splash });
    G.fx.push({ k: 'flash', x: u.x + u.side * 4, y: u.y - 18, t: 0, life: 0.12, s: 9 });
    if (onScreen) Sound.small(0.4);
    return;
  }
  if (u.type === 'tank') {
    const hit = Math.random() < T.acc;
    const tx = hit ? tgt.x : tgt.x + rand(-40, 40);
    G.tracers.push({ x0: mx, y0: muzzleY, x1: tx, y1: tgt.y - 8, t: 0, life: 0.12, big: true });
    G.fx.push({ k: 'flash', x: mx, y: muzzleY, t: 0, life: 0.12, s: 14 });
    explosion(tx, tgt.y, 0.55);
    splash(tx, tgt.y, T.splash, T.dmg, 'shell', u.side, 0.2);
    return;
  }
  let acc = T.acc * accMul * (1 - 0.35 * d / T.range);
  if (tgt.inTrench && !tgt.moving) acc *= 0.72;
  if (tgt.gasT) acc *= 1.1;
  if (u.inTrench && !u.moving) acc *= 1.1;          // 참호 사격 진지 보너스
  if (tgt.moving && !tgt.inTrench) acc *= 1.0;     // 개활지 이동 중인 적
  const hit = Math.random() < acc;
  if (hit) damage(tgt, T.dmg * rand(0.8, 1.2), 'bullet', u.side);
  if (onScreen) {
    G.tracers.push({ x0: mx, y0: muzzleY, x1: tgt.x + (hit ? 0 : rand(-30, 30)), y1: tgt.y - rand(6, 18), t: 0, life: u.type === 'mg' ? 0.06 : 0.05 });
    G.fx.push({ k: 'flash', x: mx, y: muzzleY, t: 0, life: 0.06, s: u.type === 'mg' ? 6 : 5 });
    if (u.type === 'mg') Sound.mg(0.6); else Sound.rifle(0.5);
  }
}

/* ---------- 참호 점령 ---------- */
function updateTrenches(dt) {
  for (const t of G.trenches) {
    let p = 0, e = 0;
    for (const u of G.units) {
      if (u.hp <= 0 || Math.abs(u.x - t.x) > 42) continue;
      if (u.side === 1) p += u.type === 'tank' ? 2 : 1; else e += u.type === 'tank' ? 2 : 1;
    }
    const prev = t.owner;
    const rate = (t.i === 0 || t.i === G.n - 1) ? 0.13 : 0.22;
    if (p > 0 && e === 0) t.ctrl = Math.min(1, t.ctrl + dt * rate * Math.min(4, 1 + p * 0.5));
    else if (e > 0 && p === 0) t.ctrl = Math.max(-1, t.ctrl - dt * rate * Math.min(4, 1 + e * 0.5));
    if (t.ctrl >= 1) t.owner = 1;
    else if (t.ctrl <= -1) t.owner = -1;
    else if (t.owner === 1 && t.ctrl <= 0) t.owner = 0;
    else if (t.owner === -1 && t.ctrl >= 0) t.owner = 0;
    if (prev !== t.owner) {
      if (t.owner === 1) { G.stats.captured++; UI.msg(`${josa(trenchName(t.i), '을', '를')} 점령했습니다!`, 'good'); Sound.capture(true); }
      else if (t.owner === -1) { UI.msg(`${josa(trenchName(t.i), '을', '를')} 적에게 빼앗겼습니다!`, 'bad'); Sound.capture(false); }
      else if (prev === 1) UI.msg(`${josa(trenchName(t.i), '이', '가')} 위협받고 있습니다!`, 'bad');
    }
  }
}

function josa(w, a, b) {
  const c = w.charCodeAt(w.length - 1);
  if (c < 0xAC00 || c > 0xD7A3) return w + a;
  return w + (((c - 0xAC00) % 28) ? a : b);
}
function trenchName(i) {
  if (i === 0) return '아군 사령부';
  if (i === G.n - 1) return '적 사령부';
  return `제${i}참호`;
}

/* ---------- 적 지휘관 AI ---------- */
function strength(side, near) {
  let s = 0;
  for (const u of G.units) {
    if (u.side !== side || u.hp <= 0) continue;
    if (near !== undefined && Math.abs(u.x - near) > 330) continue;
    s += u.T.cost * (u.hp / u.maxHp);
  }
  return s;
}

function enemyAI(dt) {
  const m = G.m;
  G.eSupply += incomeOf(-1) * m.ai * 0.85 * dt;
  for (const k in G.eCd) G.eCd[k] -= dt;
  for (const k in G.eAbilCd) G.eAbilCd[k] -= dt;

  // 병력 생산
  G.aiSpawnTimer -= dt;
  if (G.aiSpawnTimer <= 0) {
    G.aiSpawnTimer = rand(0.8, 1.8);
    const opts = UNIT_ORDER.filter(k => unlocked(k) && (G.eCd[k] || 0) <= 0);
    const w = { rifle: 10, mg: 3, mortar: 2.2, medic: 1.5, storm: 4, tank: 1.4 };
    // 플레이어 전차에 대응
    if (G.units.some(u => u.side === 1 && u.type === 'tank')) { w.mortar += 3; w.storm += 2; }
    let tot = 0; opts.forEach(k => tot += w[k]);
    let r = Math.random() * tot, choice = opts[0];
    for (const k of opts) { r -= w[k]; if (r <= 0) { choice = k; break; } }
    const T = UNIT_TYPES[choice];
    if (choice && G.eSupply >= T.cost && popCount(-1) + T.pop <= Math.round(POP_CAP * Math.min(1, 0.8 * m.ai))) {
      G.eSupply -= T.cost; G.eCd[choice] = T.cd;
      spawnUnit(-1, choice);
    }
  }

  // 전선 판단
  G.aiTimer -= dt;
  if (G.aiTimer <= 0) {
    G.aiTimer = rand(3, 5.5);
    const cur = G.eRally;
    const front = G.trenches[cur];
    const mine = G.units.filter(u => u.side === -1 && u.hp > 0 && u.type !== 'medic');
    const arrived = mine.filter(u => Math.abs(u.x - front.x) < 70).length;
    const sE = strength(-1), sP = strength(1);
    const nextT = G.trenches[cur - 1];
    if (nextT && arrived >= Math.min(7, mine.length * 0.6)) {
      const localP = strength(1, nextT.x);
      const threshold = nextT.i === 0 ? 2.0 : 1.6;
      if (arrived * 60 > localP * threshold / m.ai && sE > sP * 0.9 && mine.length >= 7) {
        G.eRally = cur - 1;
        if (G.eRally <= G.rally + 1 && Math.abs(G.trenches[G.eRally].x - G.cam - viewW() / 2) < viewW()) Sound.whistle();
        UI.msg('적군이 참호에서 뛰쳐나옵니다!', 'bad');
      }
    }
    // 열세면 후퇴
    if (sE < sP * 0.45 && cur < G.n - 1 && G.trenches[cur].owner !== -1) {
      G.eRally = Math.min(G.n - 1, cur + 1);
    }
    // 아군 참호를 잃었으면 탈환 목표 재설정
    let firstOwned = G.n - 1;
    for (let i = G.n - 1; i >= 0; i--) { if (G.trenches[i].owner === -1) firstOwned = i; else break; }
    if (G.eRally < firstOwned - 1) G.eRally = firstOwned - 1;
  }

  // 지원 능력
  if (unlocked('arty', true) && G.eAbilCd.arty <= 0) {
    const x = densestPlayerX(4);
    if (x !== null) { useAbility(-1, 'arty', x); G.eAbilCd.arty = ABILITIES.arty.cd * rand(1.4, 1.9) / m.ai; }
  }
  if (unlocked('gas', true) && G.eAbilCd.gas <= 0) {
    const x = densestPlayerX(5);
    if (x !== null) { useAbility(-1, 'gas', x); G.eAbilCd.gas = ABILITIES.gas.cd * rand(1.3, 1.8) / m.ai; UI.msg('가스! 가스! 적의 독가스 공격!', 'bad'); }
  }
  if (unlocked('reinf', true) && G.eAbilCd.reinf <= 0 && strength(-1) < strength(1) * 0.8) {
    useAbility(-1, 'reinf'); G.eAbilCd.reinf = ABILITIES.reinf.cd * 1.4;
  }
}

function densestPlayerX(minCount) {
  let best = null, bc = minCount - 1;
  for (const u of G.units) {
    if (u.side !== 1 || u.hp <= 0) continue;
    if (u.x < G.trenches[0].x + 60) continue; // 사령부 후방은 사정권 밖
    let c = 0;
    for (const v of G.units) if (v.side === 1 && v.hp > 0 && Math.abs(v.x - u.x) < 80) c += v.type === 'tank' ? 4 : 1;
    if (c > bc) { bc = c; best = u.x; }
  }
  return best;
}

/* ---------- 메인 업데이트 ---------- */
function updateBattle(dt) {
  if (!G || G.paused || G.over) return;
  G.time += dt;
  G.supply += incomeOf(1) * dt;
  for (const k in G.cds) G.cds[k] = Math.max(0, G.cds[k] - dt);
  for (const k in G.abilCd) G.abilCd[k] = Math.max(0, G.abilCd[k] - dt);

  enemyAI(dt);
  for (const u of G.units) if (u.hp > 0) updateUnit(u, dt);
  G.units = G.units.filter(u => u.hp > 0);
  updateTrenches(dt);

  // 투사체
  for (const p of G.projs) {
    if (p.k === 'shell') {
      p.delay -= dt;
      if (p.delay <= 0) { p.done = true; explosion(p.x, p.y, 1.1); splash(p.x, p.y, p.r, p.dmg, 'shell', p.side, 0.5); }
    } else {
      p.t += dt;
      if (p.t >= p.dur) {
        p.done = true;
        if (p.k === 'mortar') { explosion(p.x1, p.y1, 0.75); splash(p.x1, p.y1, p.r, p.dmg, 'shell', p.side, 0.3); }
        else { explosion(p.x1, p.y1, 0.45); splash(p.x1, p.y1, p.r, p.dmg, 'grenade', p.side, 0.3); }
      }
    }
  }
  G.projs = G.projs.filter(p => !p.done);

  for (const g of G.gas) { g.t += dt; g.x += g.drift * dt; }
  G.gas = G.gas.filter(g => g.t < g.life);

  for (const f of G.fx) {
    f.t += dt;
    if (f.k === 'dirt') { f.vy += 600 * dt; f.x += f.vx * dt; f.y += f.vy * dt; }
    if (f.k === 'smoke') { f.x += f.vx * dt; f.y += f.vy * dt; f.s += dt * 6; }
    if (f.k === 'plus') f.y -= 20 * dt;
  }
  G.fx = G.fx.filter(f => f.t < f.life);
  if (G.fx.length > 900) G.fx.splice(0, G.fx.length - 900);
  for (const t of G.tracers) t.t += dt;
  G.tracers = G.tracers.filter(t => t.t < t.life);
  for (const c of G.corpses) c.t += dt;
  for (const c of G.craters) if (c.fresh) c.fresh = Math.max(0, c.fresh - dt * 0.1);
  G.shake = Math.max(0, G.shake - dt * 25);

  // 원거리 배경 포격 (분위기)
  G.ambientTimer -= dt;
  if (G.ambientTimer <= 0) {
    G.ambientTimer = rand(4, 9);
    G.fx.push({ k: 'farflash', x: rand(0, G.worldW), t: 0, life: 0.5 });
  }

  // 승패
  if (G.trenches[G.n - 1].owner === 1) endBattle(true);
  else if (G.trenches[0].owner === -1) endBattle(false);
}

function endBattle(win) {
  G.over = true;
  if (win) Sound.whistle();
  setTimeout(() => UI.showResult(win), 1600);
}
