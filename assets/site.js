const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover:hover)').matches;
gsap.registerPlugin(ScrollTrigger);

/* 共用滑鼠狀態（-1..1） */
const M = {x:0, y:0, px:innerWidth/2, py:innerHeight/2};
addEventListener('pointermove', e => {
  M.px = e.clientX; M.py = e.clientY;
  M.x = e.clientX / innerWidth * 2 - 1;
  M.y = -(e.clientY / innerHeight * 2 - 1);
}, {passive:true});

/* =========================================================
   1. Three.js 線場：六角環隧道＋鏈狀彈簧物理
   每一環追著「前一環」的角度跑（k、damping），
   形成像鞭子一樣傳遞的波；點擊會沿著隧道送出脈衝。
   ========================================================= */
const field = (() => {
  const canvas = document.getElementById('field');
  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:false});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x1C0809, 1);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x1C0809, 6, 34);
  const camera = new THREE.PerspectiveCamera(55, 1, .1, 100);
  camera.position.z = 6;

  const N = 72, GAP = .42, R = 3.2;
  const BONE = new THREE.Color(0xEDE3D3), SIGNAL = new THREE.Color(0xD23A33), STEEL = new THREE.Color(0xA9B0B8);
  const hex = [];
  for (let k = 0; k <= 6; k++) { const a = k / 6 * Math.PI * 2 + Math.PI / 6; hex.push(new THREE.Vector3(Math.cos(a), Math.sin(a), 0)); }
  const geo = new THREE.BufferGeometry().setFromPoints(hex);
  const rings = [];
  const group = new THREE.Group(); scene.add(group);
  for (let i = 0; i < N; i++) {
    const accent = i % 12 === 5;
    const mat = new THREE.LineBasicMaterial({color: accent ? SIGNAL : (i % 3 ? BONE : STEEL), transparent:true, opacity: 0});
    const line = new THREE.Line(geo, mat);
    const s = R * (1 + .18 * Math.sin(i * .37));
    line.scale.set(s, s, 1);
    line.position.z = -i * GAP;
    line.userData = {rx:0, ry:0, vx:0, vy:0, rz:i * .11, vz:0, base:s, pulse:0, pv:0, target: accent ? .9 : .5};
    group.add(line); rings.push(line);
  }
  // 遠方的細點，給深度
  const pts = new Float32Array(900 * 3);
  for (let i = 0; i < 900; i++) { const r = 2 + Math.random() * 9, a = Math.random() * Math.PI * 2; pts[i*3]=Math.cos(a)*r; pts[i*3+1]=Math.sin(a)*r; pts[i*3+2]=-Math.random()*N*GAP; }
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pts, 3)),
    new THREE.PointsMaterial({color:0xA9B0B8, size:.02, transparent:true, opacity:.55}));
  scene.add(dust);

  const state = {depth:0, intro:0, lastX:0, lastY:0, vj:false, vjAmt:0, flash:0, beat:-1};
  rings.forEach(r => r.userData.col = r.material.color.clone());
  function resize(){ renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();

  // 點擊：脈衝沿著隧道往深處傳
  addEventListener('pointerdown', e => {
    if (e.target.closest('a,button,.case,.cat')) return;
    rings.forEach((r, i) => gsap.delayedCall(reduce ? 0 : i * .012, () => { r.userData.pv += .09; }));
  });

  function tick(){
    // ---- VJ 模式：120 BPM，每拍送出脈衝、閃訊號紅 ----
    state.vjAmt += ((state.vj ? 1 : 0) - state.vjAmt) * .06;
    if (state.vj) {
      const b = Math.floor(performance.now() / 500);
      if (b !== state.beat) {
        state.beat = b;
        const down = b % 4 === 0;
        state.flash = reduce ? .3 : (down ? 1 : .55);
        rings.forEach((r, i) => gsap.delayedCall(i * .005, () => { r.userData.pv += down ? .16 : .08; }));
      }
    }
    state.flash *= .88;
    const V = state.vjAmt;
    const speed = Math.hypot(M.x - state.lastX, M.y - state.lastY);
    state.lastX = M.x; state.lastY = M.y;
    for (let i = 0; i < N; i++) {
      const r = rings[i], u = r.userData;
      // 目標：第一環追滑鼠，其餘追前一環 → 鏈狀傳遞
      const tx = i === 0 ? M.y * .28 : rings[i-1].userData.rx;
      const ty = i === 0 ? M.x * .38 : rings[i-1].userData.ry;
      u.vx += (tx - u.rx) * .09; u.vy += (ty - u.ry) * .09;
      u.vx *= .78; u.vy *= .78;
      u.rx += u.vx; u.ry += u.vy;
      // 自轉，滑鼠甩得越快轉越快
      u.vz += speed * .02 * (i % 2 ? 1 : -1); u.vz *= .94; u.rz += .0016 + u.vz + V * .018 * (i % 2 ? 1 : -1) * (1 + state.flash);
      // 脈衝：彈簧回到 0
      u.pv += -u.pulse * .12; u.pv *= .86; u.pulse += u.pv;
      r.rotation.set(u.rx * (.15 + .6 * i / N), u.ry * (.15 + .6 * i / N), u.rz);
      const s = u.base * (1 + u.pulse);
      r.scale.set(s, s, 1);
      // 出場：一環一環亮起；與鏡頭的距離決定透明度
      const appear = gsap.utils.clamp(0, 1, state.intro * N * 1.4 - i);
      const dz = camera.position.z - r.position.z;
      const near = gsap.utils.clamp(0, 1, (dz - .3) / 1.6);
      r.material.opacity = Math.max(u.target * appear, V * (.55 + .4 * state.flash)) * near;
      r.material.color.copy(u.col).lerp(SIGNAL, V * state.flash * (i % 3 === 0 ? 1 : .25));
    }
    const shake = reduce ? 0 : V * state.flash * .06;
    group.position.x = M.x * .25 + (Math.random() - .5) * shake; group.position.y = M.y * .18 + (Math.random() - .5) * shake;
    dust.rotation.z += .0005;
    camera.position.z = 6 - (state.depth * (1 - V) + .3 * V) * (N * GAP - 4);
    renderer.render(scene, camera);
  }
  gsap.ticker.add(tick);
  return state;
})();

/* =========================================================
   2. GSAP：載入序列（唯一的自動動畫）＋ 捲動穿越隧道
   ========================================================= */
(() => {
  const pct = document.querySelector('.loader .pct'), bar = document.querySelector('.loader .bar i');
  const o = {v:0};
  const tl = gsap.timeline({defaults:{ease:'expo.inOut'}});
  const seen = sessionStorage.getItem('yc-seen');
  sessionStorage.setItem('yc-seen', '1');
  // 載入動畫只在首頁、每次造訪播一次；其他分頁直接顯示內容
  if (reduce || !pct || seen) {
    gsap.set('.loader', {display:'none'});
    if (reduce) field.intro = 1; else gsap.to(field, {intro:1, duration:1.2, ease:'power3.out'});
    return;
  }
  tl.to(o, {v:100, duration:1.4, ease:'power2.inOut', onUpdate(){ pct.textContent = String(Math.round(o.v)).padStart(3,'0'); bar.style.transform = `scaleX(${o.v/100})`; }})
    .to('.loader', {clipPath:'inset(0 0 100% 0)', duration:.9}, '+=.1')
    .set('.loader', {display:'none'})
    .to(field, {intro:1, duration:2.2, ease:'power3.out'}, '-=.5')
    .from('.hero-name .mask>span', {yPercent:110, duration:1.3, stagger:.12}, '<.2');
  gsap.set('.loader', {clipPath:'inset(0 0 0% 0)'});
})();

if (document.querySelector('.hero')) {
ScrollTrigger.create({
  trigger:'.hero', start:'top top', end:'bottom top', scrub:reduce ? true : 1.2,
  onUpdate:self => { field.depth = self.progress; }
});
gsap.to('.hero-name', {scrollTrigger:{trigger:'.hero', start:'top top', end:'40% top', scrub:true}, opacity:0, y:-60});
} else field.depth = .12;

/* =========================================================
   3. 準星游標
   ========================================================= */
if (fine) {
  const cross = document.querySelector('.cross');
  const h = cross.querySelector('.h'), v = cross.querySelector('.v'), d = cross.querySelector('.dot');
  const qy = gsap.quickTo(h, 'y', {duration:.35, ease:'power3'}), qx = gsap.quickTo(v, 'x', {duration:.35, ease:'power3'});
  const dx = gsap.quickTo(d, 'x', {duration:.15}), dy = gsap.quickTo(d, 'y', {duration:.15});
  addEventListener('pointermove', e => { qx(e.clientX); qy(e.clientY); dx(e.clientX); dy(e.clientY); });
  document.addEventListener('pointerover', e => cross.classList.toggle('hot', !!e.target.closest('a,button')));
}

/* =========================================================
   3b. 上排選單：往下滑收起，往上滑出現；回到頂端一定顯示
   ========================================================= */
(() => {
  const bar = document.querySelector('header'), last = new WeakMap();
  const onScroll = (el, y) => {
    const d = y - (last.get(el) || 0);
    if (y < 80) { last.set(el, y); bar.classList.remove('up', 'solid'); return; }
    if (Math.abs(d) < 6) return;          // 忽略手指或滾輪的微小抖動
    last.set(el, y);
    bar.classList.toggle('up', d > 0);
    if (d < 0) bar.classList.add('solid');
  };
  const cat = document.getElementById('cat');
  addEventListener('scroll', () => onScroll(document, Math.max(0, scrollY)), {passive:true});
  if (cat) cat.addEventListener('scroll', () => onScroll(cat, Math.max(0, cat.scrollTop)), {passive:true});
  // 切換分類或用鍵盤移到選單時，選單要在
  addEventListener('hashchange', () => { bar.classList.remove('up'); bar.classList.toggle('solid', !!cat && cat.scrollTop >= 80); });
  bar.addEventListener('focusin', () => bar.classList.remove('up'));
})();

/* =========================================================
   4. 作品清單：游標跟隨預覽＋速度造成的傾斜（物理感）
   ========================================================= */
(() => {
  if (typeof WORKS === 'undefined') return;
  const list = document.querySelector('.works .list');
  const inCat = k => WORKS.map((w, i) => ({...w, i})).filter(w => w.cat === k && !w.unlisted);
  // 標題裡「」內的字不拆行，換行時整組一起到下一排
  const keep = t => t.replace(/「[^」]*」/g, m => `<span class="nb">${m}</span>`);
  const pad = n => String(n).padStart(2, '0');
  // 服務區：沒有作品的分類先顯示「整理中」
  document.querySelectorAll('.sv-links [data-to]').forEach(a => {
    const [k, t] = a.dataset.to.split('/'), c = CATS.find(x => x.key === k);
    const has = t ? WORKS.some(w => w.cat === k && w.type === t) : !!(c && (c.feature || inCat(k).length));
    if (!has) { const s = document.createElement('span'); s.textContent = a.textContent + '　整理中'; a.replaceWith(s); }
  });
  if (!list) return;

  CATS.forEach((c, ci) => {
    const ws = inCat(c.key), cover = (ws[0] && ws[0].cover) || (c.feature && c.feature.poster), count = ws.length + (c.feature ? 1 : 0);
    const a = document.createElement('a');
    a.className = 'row'; a.href = '#' + c.key; a.setAttribute('role','listitem'); a.dataset.cover = cover || '';
    a.innerHTML = `<span class="t"><span class="idx">${pad(ci + 1)}</span><span class="zh">${c.zh}</span><span class="en">${c.en}</span></span>
      <span class="m">${count ? `<b>${pad(count)}</b>${count > 1 ? 'works' : 'work'} 件作品` : `<b class="soon">Coming soon</b>整理中`}</span>${cover ? `<img class="thumb" src="${cover}" alt="" loading="lazy">` : ''}`;
    list.appendChild(a);
    if (cover) new Image().src = cover;
  });

  const pv = document.querySelector('.preview'), img = pv.querySelector('img');
  if (fine) {
    const qx = gsap.quickTo(pv, 'x', {duration:.6, ease:'power3'}), qy = gsap.quickTo(pv, 'y', {duration:.6, ease:'power3'});
    let lastX = 0;
    const hide = () => gsap.to(pv, {opacity:0, clipPath:'inset(50% 0 50% 0)', duration:.4, ease:'expo.in', overwrite:'auto'});
    addEventListener('pointermove', e => {
      qx(e.clientX + 28); qy(e.clientY - pv.offsetHeight / 2);
      const vx = gsap.utils.clamp(-30, 30, e.clientX - lastX); lastX = e.clientX;
      if (!reduce) gsap.to(pv, {rotate:vx * .25, skewX:vx * -.3, duration:.5, ease:'power2.out', overwrite:'auto'});
    });
    list.querySelectorAll('.row').forEach(r => {
      r.addEventListener('pointerenter', () => {
        if (!r.dataset.cover) return;
        img.src = r.dataset.cover;
        gsap.to(pv, {opacity:1, clipPath:'inset(0% 0 0% 0)', duration:.55, ease:'expo.out'});
      });
      r.addEventListener('pointerleave', hide);
    });
    addEventListener('scroll', hide, {passive:true});
  }

  // 作品詳情
  const cs = document.querySelector('.case');
  // 每件作品有自己的網址（#work/slug）：上一頁會先回到作品列表
  let caseOpen = null, viaList = false;
  const pageTitle = document.title;
  function open(i){
    const w = WORKS[i];
    caseOpen = w; document.title = w.zh + '｜' + pageTitle.split('｜').pop();
    cs.querySelector('.zh').innerHTML = keep(w.zh); cs.querySelector('.en').textContent = w.en;
    cs.querySelector('.meta').innerHTML = w.meta + '<span class="en-line" style="margin-top:.6em">' + w.metaEn + '</span>';
    cs.querySelectorAll('.wt').forEach(a => a.hidden = +a.dataset.w !== i);
    const c1 = cs.querySelector('.c1'), c2 = cs.querySelector('.c2');
    // 有錄像的作品：主圖換成影片播放器
    const v = cs.querySelector('.cv');
    v.hidden = !w.video; c1.hidden = !!w.video;
    if (w.video) { v.poster = w.poster || w.cover; v.src = w.video; v.setAttribute('aria-label', w.zh + ' 錄像'); c1.removeAttribute('src'); }
    else { stopVideo(); c1.src = w.hero || w.cover; c1.alt = w.zh + ' 作品照'; }
    c2.hidden = !w.detail; if (w.detail) { c2.src = w.detail; c2.alt = w.zh + ' 設計說明版面'; } else c2.removeAttribute('src');
    const aw = cs.querySelector('.case-awards');
    aw.hidden = !(w.awards && w.awards.length);
    aw.innerHTML = (w.awards || []).map(a => { const k = a.k || a, im = `<img src="${AWARDS[k].src}" alt="${AWARDS[k].alt}">`; return a.url ? `<a href="${a.url}" target="_blank" rel="noopener" title="查看得獎頁面">${im}</a>` : im; }).join('');
    cs.querySelector('.gal').innerHTML = (w.gallery || []).map(g => g.label ? `<p class="gal-label"><span>${g.en}</span>${g.label}${g.ex ? '<b class="ex">Excerpt 節錄</b>' : ''}</p>` : g.video ? `<video class="gv${g.full ? ' full' : ''}" controls playsinline preload="none" poster="${g.poster}" src="${g.video}" aria-label="${g.alt}"></video>` : `<img src="${g.src}" alt="${g.alt}" loading="lazy"${g.wide ? ' class="wide"' : g.side ? ' class="side"' : g.half ? ' class="half"' : g.hp ? ' class="hp"' : g.q ? ' class="q"' : g.t ? ' class="t"' : g.ts ? ' class="ts"' : ''}>`).join('');
    cs.scrollTop = 0;
    gsap.set(cs, {visibility:'visible'});
    gsap.to(cs, {clipPath:'inset(0% 0 0 0)', duration:reduce ? 0 : .9, ease:'expo.inOut', overwrite:true});
    gsap.to(pv, {opacity:0, duration:.2});
    document.body.style.overflow = 'hidden';
    cs.querySelector('.close').focus({preventScroll:true});
    cs.style.visibility = 'visible';
  }
  function stopVideo(){ const v = cs.querySelector('.cv'); v.pause(); if (v.hasAttribute('src')) { v.removeAttribute('src'); v.load(); }
    cs.querySelectorAll('.gv').forEach(x => { x.pause(); x.removeAttribute('src'); x.load(); }); }
  // 同一頁有多支影片時，一次只播一支
  cs.addEventListener('play', e => cs.querySelectorAll('video').forEach(x => { if (x !== e.target) x.pause(); }), true);
  function hideCase(){
    stopVideo();
    const i = WORKS.indexOf(caseOpen), card = document.querySelector(`#cat .card[data-i="${i}"]`);
    caseOpen = null; document.title = pageTitle;
    gsap.to(cs, {clipPath:'inset(100% 0 0 0)', duration:reduce ? 0 : .7, ease:'expo.inOut', overwrite:true, onComplete:() => gsap.set(cs, {visibility:'hidden'})});
    document.body.style.overflow = catOpen ? 'hidden' : '';
    if (card) card.focus({preventScroll:true});
  }
  // 從列表點進來的：等於按上一頁；直接開網址進來的：回到該作品的分類
  function close(){
    if (!caseOpen) return;
    if (viaList) { viaList = false; history.back(); } else location.hash = '#' + caseOpen.cat;
  }
  /* ---------- 分類頁（works.html#類別） ---------- */
  const cat = document.getElementById('cat'), grid = cat.querySelector('.grid'), tabs = cat.querySelector('.cat-tabs'), next = cat.querySelector('.cat-next'), fl = cat.querySelector('.filters');
  let catOpen = null, gen = null;
  const GEN_CAP = {video:'scanline', interactive:'particle field', vj:'VJ footage · slit-scan'};
  tabs.innerHTML = CATS.map(c => `<a href="#${c.key}" data-k="${c.key}">${c.en}　${c.zh}</a>`).join('');
  function fill(k){
    const ci = CATS.findIndex(c => c.key === k), c = CATS[ci], ws = inCat(k), n = CATS[(ci + 1) % CATS.length];
    cat.querySelector('.no').textContent = `${pad(ci + 1)} / ${pad(CATS.length)}`;
    cat.querySelector('h2 .en').textContent = c.en; cat.querySelector('h2 .zh').textContent = c.zh;
    cat.querySelector('.desc').innerHTML = c.desc + `<span class="en-line" style="margin-top:.6em">${c.descEn}</span>`;
    if (gen) { gen.remove(); gen = null; }
    tabs.querySelectorAll('a').forEach(a => a.dataset.k === k ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'));
    const card = (w, j) => `<button class="card" type="button" data-i="${w.i}" data-t="${w.type || ''}" data-y="${(w.meta.match(/20\d\d/) || ['0'])[0]}">
        <span class="ph"><img src="${w.cover}" alt="${w.zh}" loading="lazy"></span>
        <span class="cap"><i>${pad(j + 1)}</i><span class="zh">${keep(w.zh)}</span><span class="en">${w.en}</span><span class="m">${w.meta.split('。')[0]}</span></span></button>`;
    if (c.feature) {
      const f = c.feature;
      grid.innerHTML = `<figure class="feat"><div class="stage"><span class="stage-hint">滑過：拉伸畫面　按住：定格重複<span class="en-line">Hover to stretch · hold to stutter</span></span><i class="gen-cap">p5.js · live footage</i></div>
        <figcaption class="cap"><i>01</i><span class="zh">${f.zh}</span><span class="en">${f.en}</span><span class="m">${f.meta}</span></figcaption></figure>` + ws.map((w, j) => card(w, j + 1)).join('');
      gen = makeGen(k, grid.querySelector('.stage'));
    } else {
    grid.innerHTML = ws.length ? ws.map(card).join('')
      : `<div class="empty"><div class="gen-txt"><strong>Coming soon</strong><span>作品整理中</span></div><i class="gen-cap">p5.js · ${GEN_CAP[k]}</i></div>`;
    if (!ws.length) gen = makeGen(k, grid.querySelector('.empty'));
    }
    // 平面設計的小分類按鈕
    fl.hidden = k !== 'graphic';
    if (k === 'graphic') {
      const cnt = t => ws.filter(w => w.type === t).length;
      fl.innerHTML = `<button type="button" data-t="all" aria-pressed="true">All 全部<sup>${pad(ws.length)}</sup></button>` +
        TYPES.map(t => `<button type="button" data-t="${t.key}" aria-pressed="false"${cnt(t.key) ? '' : ' disabled title="整理中 Coming soon"'}>${t.en} ${t.zh}<sup>${pad(cnt(t.key))}</sup></button>`).join('') +
        `<span class="sort" role="group" aria-label="Sort 排序"><span>Sort 排序</span><button type="button" data-s="new" aria-pressed="true">Newest 新到舊</button><button type="button" data-s="old" aria-pressed="false">Oldest 舊到新</button></span>`;
      sortCards('new');
    }
    next.href = '#' + n.key;
    next.querySelector('.en').textContent = n.en; next.querySelector('.zh').textContent = n.zh;
  }
  function route(){
    const wm = location.hash.match(/^#work\/([\w-]+)/), work = wm && WORKS.find(w => w.slug === wm[1]);
    const back = !!caseOpen && !work;
    if (back) hideCase();
    const m = work ? [0, work.cat] : location.hash.match(/^#(?:works\/)?(\w+)(?:\/(\w+))?/), k = m && CATS.some(c => c.key === m[1]) ? m[1] : null;
    // 開關作品時，底下的列表（篩選、排序、捲動位置）保持原樣
    if (k && k === catOpen && (work || back)) { if (work) open(WORKS.indexOf(work)); return; }
    if (k) {
      fill(k); cat.scrollTop = 0;
      if (m[2]) { const b = fl.querySelector(`[data-t="${m[2]}"]`); if (k === 'graphic' && b && !b.disabled) pick(b); }
      if (!catOpen) {
        gsap.set(cat, {visibility:'visible'});
        gsap.to(cat, {clipPath:'inset(0% 0 0 0)', duration:reduce || work ? 0 : .9, ease:'expo.inOut'});
        gsap.to(pv, {opacity:0, duration:.2});
        document.body.style.overflow = 'hidden';
      }
      if (!reduce && !work) gsap.from(cat.querySelectorAll('.cat-head > *, .card, .empty, .feat'), {y:40, opacity:0, duration:.9, stagger:.06, ease:'expo.out', delay:catOpen ? 0 : .45});
      catOpen = k;
      cat.focus({preventScroll:true});
      if (work) open(WORKS.indexOf(work));
    } else if (catOpen) {
      catOpen = null;
      gsap.to(cat, {clipPath:'inset(100% 0 0 0)', duration:reduce ? 0 : .7, ease:'expo.inOut', onComplete:() => { gsap.set(cat, {visibility:'hidden'}); if (gen) { gen.remove(); gen = null; } }});
      document.body.style.overflow = '';
    }
  }
  addEventListener('hashchange', route); route();
  grid.addEventListener('click', e => { const c = e.target.closest('.card'); if (c) { viaList = true; location.hash = '#work/' + WORKS[+c.dataset.i].slug; } });
  cs.querySelector('.close').addEventListener('click', close);
  function renumber(){ [...grid.querySelectorAll('.card')].filter(c => !c.hidden).forEach((c, j) => c.querySelector('.cap i').textContent = pad(j + 1)); }
  function sortCards(dir){
    const cards = [...grid.querySelectorAll('.card')];
    cards.sort((a, b) => (dir === 'old' ? a.dataset.y - b.dataset.y : b.dataset.y - a.dataset.y) || (a.dataset.i - b.dataset.i));
    cards.forEach(c => grid.appendChild(c)); renumber();
  }
  fl.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.s) {
      fl.querySelectorAll('[data-s]').forEach(x => x.setAttribute('aria-pressed', x === b));
      sortCards(b.dataset.s);
      if (!reduce) gsap.from([...grid.querySelectorAll('.card')].filter(c => !c.hidden), {y:24, opacity:0, duration:.6, stagger:.05, ease:'expo.out'});
      return;
    }
    const shown = pick(b);
    if (!reduce) gsap.from(shown, {y:24, opacity:0, duration:.6, stagger:.05, ease:'expo.out'});
  });
  // 依小分類篩選（按鈕與 works.html#graphic/poster 這類網址共用）
  function pick(b){
    fl.querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-pressed', x === b));
    const t = b.dataset.t, shown = [];
    grid.querySelectorAll('.card').forEach(c => { c.hidden = t !== 'all' && c.dataset.t !== t; if (!c.hidden) shown.push(c); });
    shown.forEach((c, j) => c.querySelector('.cap i').textContent = pad(j + 1));
    return shown;
  }
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (caseOpen) close();
    else if (catOpen && !field.vj) location.hash = '#all';
  });
})();

/* =========================================================
   4c. 彩蛋：按 V 進入／離開 VJ 模式（Esc 也可離開）
   ========================================================= */
addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input,textarea,[contenteditable]')) return;
  const k = e.key.toLowerCase();
  if (k === 'v' && !e.metaKey && !e.ctrlKey && !e.altKey) { field.vj = !field.vj; document.body.classList.toggle('vj', field.vj); }
  else if (e.key === 'Escape' && field.vj) { field.vj = false; document.body.classList.remove('vj'); }
});

/* =========================================================
   5. p5.js：空分類的生成畫面（每類一種，跟分類性質呼應）
   錄像＝掃描線、互動＝粒子格、VJ＝節拍波形；游標會影響畫面
   ========================================================= */
function makeGen(k, el){
  return new p5(p => {
    let W = 0, H = 0, pts = [];
    const C = {bg:[28,8,9], bone:[237,227,211], steel:[169,176,184], sig:[210,58,51]};
    let over = false;
    el.addEventListener('pointerenter', () => { over = true; });
    el.addEventListener('pointerleave', () => { over = false; });
    const inside = () => over;
    const size = () => { W = el.clientWidth; H = el.clientHeight; };
    const seed = () => {
      pts = []; const g = 26;
      for (let y = g / 2; y < H; y += g) for (let x = g / 2; x < W; x += g) pts.push({hx:x, hy:y, x, y, vx:0, vy:0});
    };
    // VJ 分類：用自己的 VJ 片段當素材（同資料夾的 vj-01.mp4）
    let vid = null, vidOk = false, held = false, holdT = 0;
    if (k === 'vj') {
      vid = document.createElement('video');
      vid.src = 'vj-01.mp4'; vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = 'auto';
      vid.setAttribute('muted', ''); vid.setAttribute('playsinline', '');
      vid.addEventListener('loadeddata', () => { vidOk = true; if (reduce) p.redraw(); });
      vid.play().catch(() => {});
      const down = () => { held = true; over = true; holdT = vid.currentTime; };
      const up = () => { held = false; };
      el.addEventListener('pointerdown', down);
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(e => el.addEventListener(e, up));
      const rm = p.remove.bind(p);
      p.remove = () => { vid.pause(); vid.removeAttribute('src'); vid.load(); rm(); };
    }
    p.setup = () => {
      size();
      const c = p.createCanvas(W, H); c.parent(el);
      p.pixelDensity(Math.min(2, window.devicePixelRatio));
      if (k === 'interactive') seed();
      if (reduce) p.noLoop();
    };
    p.windowResized = () => { size(); p.resizeCanvas(W, H); if (k === 'interactive') seed(); };
    const draws = {
      // 錄像：一道亮帶上下掃過，游標可以抓住它
      video(){
        const t = p.millis() * .001;
        const band = inside() ? p.mouseY : H * (.5 + .38 * Math.sin(t * .7));
        p.background(...C.bg);
        for (let y = 0; y < H; y += 3) {
          const f = Math.exp(-((y - band) ** 2) / (2 * 90 * 90));
          const n = p.noise(y * .04, t * 1.6);
          const off = (n - .5) * 120 * f;
          p.stroke(...(f > .5 && n > .66 ? C.sig : C.bone), 16 + 40 * n + 210 * f * n);
          p.line(off, y, W + off, y);
        }
        p.stroke(...C.sig); p.line(0, band, W, band);
      },
      // 互動：粒子格，靠近游標會被推開，再彈回原位
      interactive(){
        p.background(...C.bg);
        const mx = p.mouseX, my = p.mouseY, on = inside();
        p.noStroke();
        for (const q of pts) {
          if (on) {
            const dx = q.x - mx, dy = q.y - my, d = Math.hypot(dx, dy) || 1;
            if (d < 120) { const f = (1 - d / 120) * 2.4; q.vx += dx / d * f; q.vy += dy / d * f; }
          }
          q.vx += (q.hx - q.x) * .06; q.vy += (q.hy - q.y) * .06;
          q.vx *= .82; q.vy *= .82; q.x += q.vx; q.y += q.vy;
          const m = Math.min(1, Math.hypot(q.x - q.hx, q.y - q.hy) / 24);
          if (m > .05) { p.stroke(...C.sig, 160 * m); p.line(q.hx, q.hy, q.x, q.y); p.noStroke(); }
          p.fill(p.lerpColor(p.color(...C.steel, 170), p.color(...C.sig), m));
          p.circle(q.x, q.y, 3 + m * 4);
        }
      },
      // VJ：120 BPM 的節拍包絡，游標左右改變頻率
      vj(){
        const t = p.millis() * .001, beat = (t * 2) % 1, env = Math.exp(-beat * 5);
        if (vidOk && vid.videoWidth) {
          // 平常：完整播放 VJ 片段
          // 滑過：游標那一欄往右拉長、那一列橫向拉成光帶，跟著 120 BPM 的節拍伸縮
          // 按住：定格重複（每半拍跳回按下的那一刻），重拍時反相閃一下
          const ctx = p.drawingContext, vw = vid.videoWidth, vh = vid.videoHeight;
          const s = Math.max(W / vw, H / vh), sw = W / s, sh = H / s, sx = (vw - sw) / 2, sy = (vh - sh) / 2;
          if (held && (vid.currentTime - holdT > .25 || vid.currentTime < holdT)) vid.currentTime = holdT;
          ctx.drawImage(vid, sx, sy, sw, sh, 0, 0, W, H);
          if (inside()) {
            const cx = p.mouseX, cy = p.mouseY;
            const vx = Math.min(vw - 1, Math.max(0, sx + cx / s)), vy = Math.min(vh - 1, Math.max(0, sy + cy / s));
            ctx.drawImage(vid, vx, sy, 1, sh, cx, 0, W * (.12 + .22 * env), H);
            const band = 4 + 28 * env;
            ctx.drawImage(vid, sx, vy, sw, 1, 0, cy - band / 2, W, band);
            p.stroke(...C.sig, 220); p.strokeWeight(1);
            p.line(cx, 0, cx, H); p.line(0, cy, W, cy);
          }
          if (held && env > .55) {
            ctx.save(); ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.restore();
          }
          return;
        }
        const fr = inside() ? p.map(p.mouseX, 0, W, 1, 6) : 2.5;
        p.background(...C.bg);
        const n = 72, bw = W / n;
        p.noStroke();
        for (let i = 0; i < n; i++) {
          const a = Math.abs(Math.sin(i * .19 * fr + t * 3) * Math.sin(i * .05 + t)) * (.25 + .75 * env);
          const h = a * H * .42;
          p.fill(...(i % 9 === 4 ? C.sig : C.bone), 40 + 160 * a);
          p.rect(i * bw + 1, H / 2 - h, bw - 2, h * 2);
        }
        p.noFill(); p.stroke(...C.sig, 200); p.strokeWeight(1.5); p.beginShape();
        for (let x = 0; x <= W; x += 6) p.vertex(x, H / 2 + Math.sin(x * .02 * fr + t * 6) * H * .12 * env);
        p.endShape(); p.strokeWeight(1);
      }
    };
    p.draw = () => draws[k]();
  }, el);
}
