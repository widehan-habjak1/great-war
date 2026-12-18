'use strict';
/* ===================== 그레이트 워: 위대한 전쟁 — 데이터 ===================== */
const FACTIONS = {
  entente: { name: '협상국', short: '협상국', color: '#5d86c4', flag: ['#1d3f8f', '#f2f2f2', '#c8202f'],
    unitNames: { rifle: '소총병', mg: '비커스 기관총', storm: '돌격대', mortar: '스톡스 박격포', medic: '위생병', tank: 'Mk.IV 전차' } },
  central: { name: '동맹국', short: '동맹국', color: '#9a9a86', flag: ['#111111', '#f2f2f2', '#c8202f'],
    unitNames: { rifle: '소총병', mg: 'MG08 기관총', storm: '슈토스트루펜', mortar: '미넨베르퍼', medic: '위생병', tank: 'A7V 전차' } }
};

const UNIT_TYPES = {
  rifle:  { icon: 'my_location', hp: 60,  spd: 30, range: 240, dmg: 11,  rof: 1.4,  acc: 0.55, cost: 50,  cd: 1.6, pop: 1, unlock: 0 },
  mg:     { icon: 'precision_manufacturing', hp: 75,  spd: 18, range: 270, dmg: 5,  rof: 0.17, acc: 0.38, cost: 120, cd: 6,   pop: 2, unlock: 0 },
  mortar: { icon: 'rocket_launch', hp: 45,  spd: 20, range: 540, dmg: 38, rof: 4.5,  acc: 1,    cost: 150, cd: 8,   pop: 2, unlock: 1, minRange: 130, splash: 46 },
  medic:  { icon: 'medical_services', hp: 50,  spd: 32, range: 0,   dmg: 0,  rof: 1,    acc: 0,    cost: 80,  cd: 6,   pop: 1, unlock: 1, heal: 9 },
  storm:  { icon: 'swords', hp: 85,  spd: 44, range: 120, dmg: 13, rof: 0.9,  acc: 0.62, cost: 110, cd: 4.5, pop: 1, unlock: 2 },
  tank:   { icon: 'shield', hp: 950, spd: 12, range: 250, dmg: 24, rof: 1.6,  acc: 0.75, cost: 450, cd: 25,  pop: 5, unlock: 4, splash: 22 }
};
const UNIT_ORDER = ['rifle', 'mg', 'mortar', 'medic', 'storm', 'tank'];

const ABILITIES = {
  arty:   { icon: 'bomb', name: '포격',  cd: 40, unlock: 0, key: 'Q' },
  gas:    { icon: 'masks', name: '독가스', cd: 55, unlock: 1, key: 'W' },
  reinf:  { icon: 'groups', name: '증원',  cd: 80, unlock: 3, key: 'E' }
};
const ABIL_ORDER = ['arty', 'gas', 'reinf'];

const POP_CAP = 45;

const MISSIONS = [
  { name: '마른 강 전투', date: '1914년 9월', trenches: 5, ai: 0.62, par: 6,
    newStuff: '사용 가능: 소총병, 기관총조, 포격 지원',
    entente: { brief: '독일군이 파리 코앞까지 진격했습니다. 슐리펜 계획을 저지하기 위해 마른 강에서 반격을 개시합니다. 파리의 택시까지 동원되어 병력을 실어 나르고 있습니다. 적의 전선을 밀어내십시오!',
               win: '마른 강의 기적! 독일군은 엔 강까지 후퇴했고, 기동전은 끝났습니다. 이제 양측은 땅을 파기 시작합니다…' },
    central: { brief: '슐리펜 계획에 따라 벨기에를 지나 파리를 향해 진격 중입니다. 그러나 영국-프랑스군이 마른 강에서 반격해 오고 있습니다. 전선을 사수하고 적을 격퇴하십시오!',
               win: '반격을 분쇄했습니다! 그러나 아군도 지쳤습니다. 양측 모두 참호를 파고, 북해에서 스위스까지 이어지는 전선이 굳어갑니다.' },
    fact: '1914년 9월, 프랑스군은 약 600대의 파리 택시를 징발해 6,000명의 병력을 전선으로 수송했다.' },
  { name: '제2차 이프르 전투', date: '1915년 4월', trenches: 5, ai: 0.80, par: 7,
    newStuff: '신규: 박격포조, 위생병, 독가스 지원',
    entente: { brief: '이프르 돌출부에 정체불명의 황록색 구름이 밀려오고 있습니다. 독가스입니다! 방독 수단을 갖추고 전선을 지켜낸 뒤 반격하십시오.',
               win: '이프르 돌출부를 지켜냈습니다. 그러나 화학전이라는 새로운 공포의 시대가 열렸습니다.' },
    central: { brief: '신무기 염소가스를 투입할 준비가 되었습니다. 바람이 적진을 향해 불고 있습니다. 가스로 적 참호를 무력화하고 이프르 돌출부를 돌파하십시오.',
               win: '돌출부가 크게 줄어들었습니다! 그러나 적도 곧 가스를 사용하기 시작할 것입니다.' },
    fact: '1915년 4월 22일, 독일군은 이프르에서 약 168톤의 염소가스를 방출했다. 서부 전선 최초의 대규모 독가스 공격이었다.' },
  { name: '베르됭 전투', date: '1916년 2월', trenches: 6, ai: 0.88, par: 8,
    newStuff: '신규: 돌격대 (수류탄으로 참호 소탕)',
    entente: { brief: '“그들은 지나가지 못한다(Ils ne passeront pas)!” 독일군이 프랑스를 피 흘려 쓰러뜨리기 위해 베르됭 요새선에 총공세를 펼칩니다. 성스러운 길을 통해 보급을 유지하고 반드시 버티십시오.',
               win: '베르됭은 함락되지 않았습니다. 그러나 이 전투로 양측 합쳐 70만 명이 넘는 사상자가 발생했습니다.' },
    central: { brief: '팔켄하인 장군의 작전: 프랑스군이 결코 포기할 수 없는 베르됭을 공격해 그들의 피를 말리는 것. 두오몽 요새를 향해 진격하십시오!',
               win: '베르됭의 방어선을 꿰뚫었습니다! 하지만 승리의 대가는 너무나도 컸습니다.' },
    fact: '베르됭 전투는 303일 동안 이어져 1차 세계대전에서 가장 긴 단일 전투로 기록되었다.' },
  { name: '솜 전투', date: '1916년 7월', trenches: 6, ai: 0.95, par: 9,
    newStuff: '신규: 증원 지원 (즉시 소총병 5명 투입)',
    entente: { brief: '일주일간의 준비 포격 끝에 공격이 시작됩니다. 사령부는 적의 철조망이 모두 끊어졌다고 장담합니다… 정말 그럴까요? 신중하게 진격하십시오.',
               win: '솜에서의 돌파에 성공했습니다. 전쟁 역사상 가장 처절한 하루를 견뎌낸 병사들에게 경의를.' },
    central: { brief: '적의 7일간의 포격이 멈췄습니다. 깊은 지하 엄폐호에서 살아남은 우리 기관총 사수들이 사다리를 오르고 있습니다. 진지를 지키고 역습하십시오!',
               win: '영국군의 대공세를 막아냈습니다. 솜 강변은 양측 병사들의 무덤이 되었습니다.' },
    fact: '솜 전투 첫날(1916년 7월 1일) 영국군은 약 57,000명의 사상자를 냈다. 영국 육군 역사상 최악의 하루였다.' },
  { name: '캉브레 전투', date: '1917년 11월', trenches: 7, ai: 1.0, par: 10,
    newStuff: '신규: 전차 (소총·기관총에 거의 무적, 철조망을 짓밟음)',
    entente: { brief: '사상 최초로 전차가 대규모로 집중 투입됩니다. 거의 400대의 강철 괴물이 힌덴부르크 선을 향해 굴러갑니다. 전차를 앞세워 철조망을 짓밟고 돌파하십시오!',
               win: '힌덴부르크 선이 뚫렸습니다! 런던에서는 전쟁 중 처음으로 승리의 종이 울렸습니다.' },
    central: { brief: '적이 전차 수백 대로 힌덴부르크 선을 공격했습니다. 박격포와 포격으로 전차를 저지하고, 노획한 전차와 돌격대로 반격하십시오!',
               win: '반격에 성공해 잃었던 땅을 되찾았습니다. 돌격대 전술의 위력이 증명되었습니다.' },
    fact: '캉브레 전투에서 영국군은 476대의 전차를 투입했다. 이는 전차를 처음으로 대규모·집중 운용한 사례였다.' },
  { name: '최후의 결전', date: '1918년', trenches: 7, ai: 1.08, par: 12,
    newStuff: '모든 병과와 지원이 해금되었습니다. 전쟁을 끝내십시오!',
    entente: { brief: '백일 공세(Hundred Days Offensive). 미군의 증원과 함께 연합군이 총공세에 나섭니다. 적의 마지막 방어선을 무너뜨리고 이 끔찍한 전쟁을 끝내십시오!',
               win: '1918년 11월 11일 11시, 서부 전선에 침묵이 찾아왔습니다. 휴전입니다. 위대한 전쟁이 끝났습니다.' },
    central: { brief: '카이저 전투(춘계 대공세). 러시아가 전쟁에서 이탈해 동부의 병력이 서부로 왔습니다. 미군이 도착하기 전에 마지막 힘을 다해 돌파하십시오!',
               win: '기적적으로 전선이 붕괴했습니다! 파리가 사정권에 들어왔고, 협상국은 강화 협상을 요청해 왔습니다. (가상 역사)' },
    fact: '1918년 11월 11일 오전 11시 휴전 협정이 발효되었다. 이 전쟁으로 군인과 민간인을 합쳐 약 2천만 명이 목숨을 잃었다.' }
];
/* ===================== 사운드 (WebAudio 합성) ===================== */
const Sound = (() => {
  let ctx = null, master = null, muted = false, noiseBuf = null;
  const last = {};
  function init() {
    if (ctx) return;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0.35; master.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { ctx = null; }
  }
  function throttle(k, ms) {
    const t = performance.now();
    if (last[k] && t - last[k] < ms) return false;
    last[k] = t; return true;
  }
  function noise(dur, freq, q, vol, type = 'lowpass', decay = dur) {
    if (!ctx || muted) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + decay);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t, Math.random() * 0.5, dur);
  }
  function tone(freq, dur, vol, type = 'sine', slide = 0) {
    if (!ctx || muted) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur);
  }
  return {
    init,
    toggle() { muted = !muted; return muted; },
    get muted() { return muted; },
    rifle(vol = 1) { if (throttle('r', 45)) noise(0.15, 1800, 0.8, 0.25 * vol, 'bandpass', 0.12); },
    mg(vol = 1) { if (throttle('m', 70)) noise(0.08, 1200, 1, 0.18 * vol, 'bandpass', 0.07); },
    boom(vol = 1) { if (throttle('b', 60)) { noise(1.2, 220, 0.7, 0.9 * vol, 'lowpass', 1.1); tone(70, 0.5, 0.5 * vol, 'sine', -40); } },
    small(vol = 1) { if (throttle('s', 60)) noise(0.5, 500, 0.8, 0.5 * vol, 'lowpass', 0.4); },
    whistle() { tone(2400, 0.25, 0.15, 'square', 200); setTimeout(() => tone(2400, 0.5, 0.15, 'square', -300), 280); },
    incoming() { if (throttle('i', 400)) tone(1400, 1.2, 0.08, 'sine', -900); },
    gas() { noise(2.5, 900, 0.5, 0.25, 'highpass', 2.4); },
    click() { tone(600, 0.06, 0.12, 'square'); },
    deny() { tone(160, 0.18, 0.15, 'sawtooth'); },
    capture(good) { if (good) { tone(523, 0.18, 0.15, 'triangle'); setTimeout(() => tone(784, 0.3, 0.15, 'triangle'), 150); } else { tone(392, 0.2, 0.15, 'triangle'); setTimeout(() => tone(262, 0.4, 0.15, 'triangle'), 170); } },
    heal() { if (throttle('h', 600)) tone(900, 0.1, 0.05, 'sine', 300); },
    engine() { if (throttle('e', 900)) noise(0.9, 120, 2, 0.12, 'lowpass', 0.9); }
  };
})();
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
/* ===================== UI · 입력 · 메인 루프 ===================== */
const $ = id => document.getElementById(id);
const SAVE_KEY = 'greatwar_save_v1';
let save = { entente: { unlocked: 0, stars: [] }, central: { unlocked: 0, stars: [] } };
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && s.entente) save = s; } catch (e) {}
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }

let curFaction = 'entente', curMission = 0;
const mouse = { x: 0, y: 0, wx: 0, inside: false, down: false, dragX: 0, camStart: 0, moved: false };
const keys = {};

function starsHTML(n, total) {
  let h = '';
  for (let i = 0; i < total; i++) h += `<span class="ms star${i < n ? ' on' : ''}">star</span>`;
  return h;
}

const UI = {
  show(id) {
    document.querySelectorAll('.screen').forEach(s => { if (s.id !== 'scrPause' && s.id !== 'scrHelp') s.classList.add('hidden'); });
    if (id) $(id).classList.remove('hidden');
  },
  msg(text, cls = '') {
    const d = document.createElement('div'); d.className = 'msg ' + cls; d.textContent = text;
    $('msgs').appendChild(d);
    while ($('msgs').children.length > 4) $('msgs').firstChild.remove();
    setTimeout(() => d.remove(), 3300);
  },
  campaign() {
    UI.show('scrCampaign');
    $('campTitle').textContent = `${FACTIONS[curFaction].name} — 서부 전선 작전 지도`;
    const list = $('missionList'); list.innerHTML = '';
    MISSIONS.forEach((m, i) => {
      const d = document.createElement('div');
      const locked = i > save[curFaction].unlocked;
      d.className = 'mcard' + (locked ? ' locked' : '');
      const st = save[curFaction].stars[i] || 0;
      d.innerHTML = `<div class="mnum">작전 ${i + 1}</div><h4>${locked ? '<span class="ms in">lock</span> ' : ''}${m.name}</h4><div class="mdate">${m.date} · 참호선 ${m.trenches}개</div><div class="mstars">${starsHTML(st, st ? 3 : 0)}</div>`;
      if (!locked) d.onclick = () => { Sound.click(); curMission = i; UI.brief(); };
      list.appendChild(d);
    });
  },
  brief() {
    const m = MISSIONS[curMission];
    UI.show('scrBrief');
    $('briefDate').textContent = `${m.date} · 서부 전선`;
    $('briefTitle').textContent = `작전 ${curMission + 1}: ${m.name}`;
    $('briefText').textContent = m[curFaction].brief;
    $('briefObj').innerHTML = `<b>작전 목표</b><br>· 적 사령부 참호를 점령하라.<br>· 아군 사령부 참호를 사수하라.`;
    $('briefNew').textContent = m.newStuff;
    $('briefFact').textContent = '역사 노트: ' + m.fact;
  },
  start() {
    Sound.init();
    newBattle(curFaction, curMission);
    UI.show(null);
    $('scrPause').classList.add('hidden'); $('scrHelp').classList.add('hidden');
    $('gameWrap').classList.remove('hidden');
    resize();
    buildButtons();
    $('missionName').textContent = `${FACTIONS[curFaction].name} · ${G.m.name} (${G.m.date})`;
    $('objective').textContent = '목표: 적 사령부 참호 점령 / 아군 사령부 사수';
    G.speed = 1; $('btnSpeed').textContent = '1×';
    UI.msg('호루라기가 울립니다. 작전 개시!', 'good');
    Sound.whistle();
  },
  showResult(win) {
    const s = G.stats;
    const m = G.m;
    const mins = G.time / 60;
    let stars = 0;
    if (win) {
      stars = 1;
      if (mins <= m.par) stars++;
      if (s.lost <= Math.max(10, s.spawned * 0.6)) stars++;
      const sv = save[curFaction];
      sv.stars[curMission] = Math.max(sv.stars[curMission] || 0, stars);
      sv.unlocked = Math.max(sv.unlocked, Math.min(MISSIONS.length - 1, curMission + 1));
      persist();
    }
    $('gameWrap').classList.add('hidden');
    UI.show('scrResult');
    $('resTitle').textContent = win ? `승리 — ${m.name}` : `패배 — ${m.name}`;
    $('resStars').innerHTML = win ? starsHTML(stars, 3) : '<span class="ms lost">heart_broken</span>';
    const last = win && curMission === MISSIONS.length - 1;
    $('resText').textContent = win ? (m[curFaction].win + (last ? '  — 캠페인 완료! 수고하셨습니다, 사령관.' : ''))
      : '아군 사령부가 함락되었습니다. 전선이 무너졌지만 전쟁은 아직 끝나지 않았습니다. 다시 시도하십시오.';
    const t = Math.floor(G.time);
    $('resStats').innerHTML = `
      <tr><td>작전 시간</td><td>${Math.floor(t / 60)}분 ${t % 60}초 (목표 ${m.par}분 이내 ${win && mins <= m.par ? '✔' : '✘'})</td></tr>
      <tr><td>투입 병력</td><td>${s.spawned}명</td></tr>
      <tr><td>아군 손실</td><td>${s.lost}명</td></tr>
      <tr><td>적군 격멸</td><td>${s.kills}명</td></tr>
      <tr><td>참호 점령</td><td>${s.captured}회</td></tr>`;
    $('btnResNext').textContent = win ? (last ? '캠페인 지도' : '다음 작전 →') : '다시 도전';
    $('btnResNext').onclick = () => {
      Sound.click();
      if (!win) UI.start();
      else if (last) UI.campaign();
      else { curMission++; UI.brief(); }
    };
    G = null;
  }
};

/* ---------- 하단 버튼 ---------- */
function buildButtons() {
  const ub = $('unitBtns'); ub.innerHTML = '';
  UNIT_ORDER.forEach((k, i) => {
    const T = UNIT_TYPES[k];
    if (!unlocked(k)) return;
    const b = document.createElement('button');
    b.className = 'ubtn'; b.id = 'u_' + k;
    b.title = FACTIONS[G.faction].unitNames[k];
    b.innerHTML = `<span class="key">${i + 1}</span><span class="ui ms">${T.icon}</span><span class="un">${FACTIONS[G.faction].unitNames[k]}</span><span class="uc"><span class="ms in">inventory_2</span>${T.cost}</span><div class="cdov"></div>`;
    b.onclick = () => buyUnit(k);
    ub.appendChild(b);
  });
  const ab = $('abilBtns'); ab.innerHTML = '';
  ABIL_ORDER.forEach(k => {
    const A = ABILITIES[k];
    if (!unlocked(k, true)) return;
    const b = document.createElement('button');
    b.className = 'abtn'; b.id = 'a_' + k;
    b.innerHTML = `<span class="key">${A.key}</span><span class="ui ms">${A.icon}</span><span class="un">${A.name}</span><span class="uc"><span class="ms in">timer</span>${A.cd}초</span><div class="cdov"></div>`;
    b.onclick = () => activateAbility(k);
    ab.appendChild(b);
  });
}

function buyUnit(k) {
  if (!G || G.over) return;
  const T = UNIT_TYPES[k];
  if (!unlocked(k)) return;
  if (G.cds[k] > 0) { Sound.deny(); return; }
  if (G.supply < T.cost) { Sound.deny(); UI.msg('보급품이 부족합니다'); return; }
  if (popCount(1) + T.pop > POP_CAP) { Sound.deny(); UI.msg('병력 한도에 도달했습니다'); return; }
  G.supply -= T.cost; G.cds[k] = T.cd;
  spawnUnit(1, k);
  Sound.click();
}

function activateAbility(k) {
  if (!G || G.over || !unlocked(k, true)) return;
  if (G.abilCd[k] > 0) { Sound.deny(); return; }
  if (k === 'reinf') { useAbility(1, 'reinf'); G.abilCd.reinf = ABILITIES.reinf.cd; UI.msg('증원 병력이 도착했습니다!', 'good'); Sound.click(); return; }
  G.targeting = G.targeting === k ? null : k;
  Sound.click();
}

function setRally(d) {
  if (!G || G.over) return;
  const nr = clamp(G.rally + d, 0, G.n - 1);
  if (nr === G.rally) return;
  G.rally = nr;
  if (d > 0) { Sound.whistle(); UI.msg(`돌격! 목표: ${trenchName(nr)}`); }
  else UI.msg(`후퇴! 집결지: ${trenchName(nr)}`);
}

function updateHUD() {
  if (!G) return;
  $('supply').textContent = Math.floor(G.supply);
  $('income').textContent = `+${incomeOf(1).toFixed(1)}/s`;
  $('pop').textContent = popCount(1);
  $('kills').textContent = G.stats.kills;
  $('rallyInfo').textContent = `집결: ${trenchName(G.rally)}`;
  UNIT_ORDER.forEach(k => {
    const b = $('u_' + k); if (!b) return;
    const T = UNIT_TYPES[k];
    b.disabled = G.supply < T.cost || popCount(1) + T.pop > POP_CAP;
    b.querySelector('.cdov').style.height = (G.cds[k] / T.cd * 100) + '%';
  });
  ABIL_ORDER.forEach(k => {
    const b = $('a_' + k); if (!b) return;
    b.querySelector('.cdov').style.height = (G.abilCd[k] / ABILITIES[k].cd * 100) + '%';
    b.classList.toggle('active', G.targeting === k);
    b.disabled = G.abilCd[k] > 0;
  });
  cv.classList.toggle('targeting', !!G.targeting);
  const pi = G.paused ? 'play_arrow' : 'pause'; if ($('btnPause').dataset.i !== pi) { $('btnPause').dataset.i = pi; $('btnPause').innerHTML = `<span class="ms">${pi}</span>`; }
}

/* ---------- 입력 ---------- */
function screenToWorld(px) { return G.cam + px / SCALE; }
cv.addEventListener('mousemove', e => {
  const r = cv.getBoundingClientRect();
  mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.inside = true;
  if (!G) return;
  mouse.wx = screenToWorld(mouse.x);
  if (mouse.down && !G.targeting) {
    if (mouse.y < MINIMAP_H && mouse.startY < MINIMAP_H) { centerCamMinimap(mouse.x); return; }
    const dx = mouse.x - mouse.dragX;
    if (Math.abs(dx) > 3) mouse.moved = true;
    G.cam = mouse.camStart - dx / SCALE; clampCam();
  }
});
cv.addEventListener('mouseleave', () => { mouse.inside = false; mouse.down = false; });
cv.addEventListener('mousedown', e => {
  if (!G) return;
  Sound.init();
  if (e.button === 2) { G.targeting = null; return; }
  const r = cv.getBoundingClientRect();
  mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  mouse.down = true; mouse.moved = false; mouse.dragX = mouse.x; mouse.startY = mouse.y; mouse.camStart = G.cam;
  if (mouse.y < MINIMAP_H) { centerCamMinimap(mouse.x); return; }
  if (G.targeting && !G.over) {
    const k = G.targeting;
    useAbility(1, k, screenToWorld(mouse.x));
    G.abilCd[k] = ABILITIES[k].cd;
    G.targeting = null;
    UI.msg(k === 'arty' ? '포병대에 좌표 전달! 포격 개시!' : '독가스 살포!', 'good');
    mouse.down = false;
  }
});
window.addEventListener('mouseup', () => { mouse.down = false; });
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { if (!G) return; G.cam += (e.deltaY + e.deltaX) * 0.8; clampCam(); e.preventDefault(); }, { passive: false });
// 터치
cv.addEventListener('touchstart', e => {
  if (!G) return; Sound.init();
  const r = cv.getBoundingClientRect(), t = e.touches[0];
  mouse.x = t.clientX - r.left; mouse.y = t.clientY - r.top; mouse.wx = screenToWorld(mouse.x);
  if (mouse.y < MINIMAP_H) { centerCamMinimap(mouse.x); return; }
  if (G.targeting) { const k = G.targeting; useAbility(1, k, mouse.wx); G.abilCd[k] = ABILITIES[k].cd; G.targeting = null; return; }
  mouse.down = true; mouse.dragX = mouse.x; mouse.camStart = G.cam;
}, { passive: true });
cv.addEventListener('touchmove', e => {
  if (!G || !mouse.down) return;
  const r = cv.getBoundingClientRect(), t = e.touches[0];
  G.cam = mouse.camStart - (t.clientX - r.left - mouse.dragX) / SCALE; clampCam();
}, { passive: true });
cv.addEventListener('touchend', () => mouse.down = false);

function centerCamMinimap(px) {
  const k = (cv.width / DPR) / G.worldW;
  G.cam = px / k - viewW() / 2; clampCam();
}
function clampCam() { if (G) G.cam = clamp(G.cam, 0, Math.max(0, G.worldW - viewW())); }

window.addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;
  if (!G) return;
  const k = e.key.toLowerCase();
  if (k >= '1' && k <= '6') { const avail = UNIT_ORDER; const key = avail[+k - 1]; if (key) buyUnit(key); }
  if (k === 'q') activateAbility('arty');
  if (k === 'w') activateAbility('gas');
  if (k === 'e') activateAbility('reinf');
  if (k === 'f') setRally(1);
  if (k === 'r') setRally(-1);
  if (k === 'p' || k === 'escape') {
    if (k === 'escape' && G.targeting) { G.targeting = null; return; }
    togglePause();
  }
});
window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

function togglePause(force) {
  if (!G || G.over) return;
  G.paused = force !== undefined ? force : !G.paused;
  $('scrPause').classList.toggle('hidden', !G.paused);
}

/* ---------- 버튼 연결 ---------- */
$('btnStart').onclick = () => { Sound.init(); Sound.click(); UI.show('scrFaction'); drawFactionPreviews(); };
$('btnHelp').onclick = () => { Sound.click(); $('scrHelp').classList.remove('hidden'); };
$('btnHelp2').onclick = () => { Sound.click(); $('scrHelp').classList.remove('hidden'); };
$('btnHelpClose').onclick = () => { Sound.click(); $('scrHelp').classList.add('hidden'); };
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => {
  Sound.click();
  if (b.dataset.go === 'scrCampaign') UI.campaign();
  else { UI.show(b.dataset.go); if (b.dataset.go === 'scrFaction') drawFactionPreviews(); }
});
document.querySelectorAll('.fcard').forEach(c => c.onclick = () => { Sound.click(); curFaction = c.dataset.f; UI.campaign(); });
$('btnGo').onclick = () => UI.start();
$('btnPause').onclick = () => togglePause();
$('btnResume').onclick = () => togglePause(false);
$('btnRestart').onclick = () => { $('scrPause').classList.add('hidden'); UI.start(); };
$('btnQuit').onclick = () => { $('scrPause').classList.add('hidden'); $('gameWrap').classList.add('hidden'); G = null; UI.campaign(); };
$('btnResMap').onclick = () => { Sound.click(); UI.campaign(); };
$('btnMute').onclick = () => { $('btnMute').innerHTML = `<span class="ms">${Sound.toggle() ? 'volume_off' : 'volume_up'}</span>`; };
$('btnSpeed').onclick = () => { if (!G) return; G.speed = G.speed === 1 ? 2 : G.speed === 2 ? 3 : 1; $('btnSpeed').textContent = G.speed + '×'; };
$('btnAdvance').onclick = () => setRally(1);
$('btnRetreat').onclick = () => setRally(-1);
window.addEventListener('resize', () => { if (G) { resize(); clampCam(); } });

function drawFactionPreviews() {
  document.querySelectorAll('.fcard').forEach(card => {
    const c = card.querySelector('canvas').getContext('2d');
    const fk = card.dataset.f;
    c.clearRect(0, 0, 220, 140);
    const g = c.createLinearGradient(0, 0, 0, 140); g.addColorStop(0, '#8d8670'); g.addColorStop(0.6, '#6e6650'); g.addColorStop(0.61, '#5a4e3a'); g.addColorStop(1, '#45392a');
    c.fillStyle = g; c.fillRect(0, 0, 220, 140);
    drawFlag(c, 14, 12, fk, 2);
    const side = fk === 'entente' ? 1 : -1;
    const looks = fk === 'entente' ? ['uk', 'fr', 'uk'] : ['de', 'de1914', 'de'];
    c.save(); c.scale(2, 2);
    looks.forEach((lk, i) => {
      drawSoldier(c, { look: lk, side, type: i === 1 ? 'mg' : 'rifle', moving: false, anim: 0, inTrench: false, target: 1, flash: 0 }, 40 + i * 22, 62, false);
    });
    c.restore();
  });
}

/* ---------- 메인 루프 ---------- */
let lastT = performance.now();
function loop(now) {
  let dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  if (G) {
    // 키보드 카메라
    const camSp = 700 * dt;
    if (keys['arrowleft'] || keys['a']) { G.cam -= camSp; clampCam(); }
    if (keys['arrowright'] || keys['d']) { G.cam += camSp; clampCam(); }
    // 화면 가장자리 스크롤
    if (mouse.inside && !mouse.down && mouse.y > MINIMAP_H) {
      const Wp = cv.width / DPR;
      if (mouse.x < 18) { G.cam -= camSp * 0.8; clampCam(); }
      else if (mouse.x > Wp - 18) { G.cam += camSp * 0.8; clampCam(); }
    }
    const steps = G.speed;
    for (let i = 0; i < steps; i++) updateBattle(dt);
    if (G) { render(); updateHUD(); }
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// 디버그/테스트용 노출
window.__GW = { get G() { return G; }, UI, setRally, buyUnit, activateAbility };

// 테스트용 빠른 시작: ?quick=미션번호&f=entente|central
(() => {
  const q = new URLSearchParams(location.search);
  if (q.has('quick')) {
    curFaction = q.get('f') === 'central' ? 'central' : 'entente';
    curMission = clamp(+q.get('quick') || 0, 0, MISSIONS.length - 1);
    UI.start();
    if (q.has('rich')) G.supply = 5000;
  }
})();
