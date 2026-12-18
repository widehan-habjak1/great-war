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
