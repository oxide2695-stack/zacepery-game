// Файл дополнительных обновлений для ЗАЦЕПЕРЫ 700
console.log('Модуль updates.js успешно подключён!');

// Сюда будем добавлять все новые фичи, скины, звуки и режимы
const hub = document.getElementById('lobby');
if(hub) hub.style.cssText = 'position:fixed;inset:0;z-index:30;pointer-events:none';
['balTxt','locBtn','lvlOpenBtn','playBtn','freeBtn','shopBtn','promoBtn'].forEach(id => {
  const el = document.getElementById(id); if(el) el.style.pointerEvents = 'auto';
});
const posMap = {
  playBtn: 'position:fixed;right:16px;bottom:18px;padding:16px 24px;font-size:16px;box-shadow:0 6px 20px rgba(16,185,129,0.5)',
  balTxt: 'position:fixed;top:14px;left:14px', locBtn: 'position:fixed;top:14px;right:14px',
  lvlOpenBtn: 'position:fixed;top:56px;left:14px', freeBtn: 'position:fixed;top:102px;left:14px',
  shopBtn: 'position:fixed;left:14px;bottom:64px', promoBtn: 'position:fixed;left:14px;bottom:18px'
};
Object.entries(posMap).forEach(([k, css]) => { const e = document.getElementById(k); if(e) e.style.cssText += ';' + css; });
const cab = new THREE.Group(); cab.position.set(0, 30, 0); scn.add(cab);
const m = (col, em=0) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.85, emissive: em, emissiveIntensity: em ? 0.9 : 0 });
const box = (w, h, d, mat, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); o.position.set(x, y, z); cab.add(o); return o; };

// Пол, стены, потолок и коврик
box(8, 0.2, 7, m(0x78350f), 0, 0, 0); box(8, 0.2, 7, m(0x451a03), 0, 4, 0);
box(8, 4, 0.2, m(0x92400e), 0, 2, -3.4); box(0.2, 4, 7, m(0x78350f), -3.9, 2, 0); box(0.2, 4, 7, m(0x78350f), 3.9, 2, 0);
box(3.2, 0.04, 2.4, m(0xb91c1c), 0.3, 0.11, 0.2);

// Окно с видом на небо
box(1.8, 1.3, 0.1, m(0xbae6fd, 0x38bdf8), -1.3, 2.2, -3.28);
box(1.9, 0.12, 0.15, m(0x451a03), -1.3, 2.2, -3.25); box(0.12, 1.4, 0.15, m(0x451a03), -1.3, 2.2, -3.25);

// Печка с живым огнём, трубой и тёплым светом
box(1.3, 1.5, 1.2, m(0x1e293b), 2.7, 0.85, -2.4);
box(0.32, 2.5, 0.32, m(0x0f172a), 2.7, 2.7, -2.4);
const fire = box(0.7, 0.5, 0.08, m(0xf97316, 0xea580c), 2.7, 0.65, -1.78);
const cabLight = new THREE.PointLight(0xff8c24, 1.5, 11); cabLight.position.set(1.5, 2.4, -1.2); cab.add(cabLight);

// Деревянный стол с ноутбуком и кружками
box(1.8, 0.1, 1.1, m(0xb45309), -1.3, 0.95, -1.5);
[[-2.1,-1.95],[-0.5,-1.95],[-2.1,-1.05],[-0.5,-1.05]].forEach(([x,z]) => box(0.12, 0.9, 0.12, m(0x78350f), x, 0.5, z));
box(0.55, 0.35, 0.05, m(0x334155, 0x0284c7), -1.5, 1.18, -1.65); // Экран ноутбука
box(0.16, 0.2, 0.16, m(0xf8fafc), -0.8, 1.1, -1.3); // Кружка

// Кровать с подушкой и синим одеялом
box(1.5, 0.45, 2.4, m(0x78350f), -2.8, 0.32, 1.1);
box(1.36, 0.2, 2.26, m(0x1d4ed8), -2.8, 0.62, 1.1);
box(1.1, 0.18, 0.55, m(0xf8fafc), -2.8, 0.76, 0.25);

// Оживляем Венсуса и Оператора внутри домика, пока игрок в лобби
const baseRender = rnd.render.bind(rnd);
rnd.render = function(sc, cm){
  cab.visible = !g.play;
  if(!g.play){
    const t = performance.now() * 0.002;
    fire.scale.set(0.95 + Math.sin(t*7)*0.08, 0.9 + Math.cos(t*9)*0.12, 1);
    cabLight.intensity = 1.4 + Math.sin(t*8)*0.2;

    // Венсус стоит у стола и печки, разминается и оглядывается
    vens.g.position.set(0.4, 30.1, -0.9);
    vens.g.rotation.set(0, -0.55 + Math.sin(t*0.8)*0.25, 0);
    vens.legL.rotation.set(0,0,0); vens.legR.rotation.set(0,0,0);
    vens.armL.rotation.set(0, 0, 0.25 + Math.sin(t*1.5)*0.2);
    vens.armR.rotation.set(0, 0, -0.25 - Math.cos(t*1.5)*0.2);

    // Оператор сидит на краю кровати и проверяет камеру
    oper.g.position.set(-1.95, 29.75, 1.1);
    oper.g.rotation.set(0, 0.35 + Math.cos(t*0.7)*0.2, 0);
    oper.legL.rotation.set(0, 0, 1.45); oper.legR.rotation.set(0, 0, 1.45);
    oper.armL.rotation.set(0, 0, 0.8 + Math.sin(t*2)*0.15);
    oper.armR.rotation.set(0, 0, 0.9);

    cam.position.set(1.3, 32.35, 3.05);
    cam.lookAt(-0.4, 31.3, -1.2);
  }
  baseRender(sc, cm);
};
(function upgradeCabinAndBodies(){
  // 1. Убираем наезжающий заголовок в левом верхнем углу
  const titleEl = hub && hub.firstElementChild;
  if(titleEl && titleEl.textContent.includes('ЗАЦЕПЕРЫ')) titleEl.style.display = 'none';

  // 2. Сглаживаем квадратные конечности и туловище персонажей (цилиндрическая геометрия + контур)
  [vens, oper, guard].forEach(ch => {
    ch.g.traverse(o => {
      if(!o.isMesh || !o.geometry || !o.geometry.parameters) return;
      const p = o.geometry.parameters;
      if(p.height >= 0.42 && p.width <= 0.5 && p.depth <= 0.35){
        o.geometry.dispose();
        o.geometry = new THREE.CylinderGeometry(p.width * 0.48, p.width * 0.45, p.height, 10);
        o.children.filter(c => c.isLineSegments).forEach(c => o.remove(c));
        o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 30), new THREE.LineBasicMaterial({ color: 0x090d16, transparent: true, opacity: 0.55 })));
      }
    });
  });

  // 3. Добавляем горизонтальные швы досок на стены и обводку всей мебели в домике
  const seamMat = new THREE.MeshBasicMaterial({ color: 0x3e1604 });
  for(let y = 0.4; y < 3.9; y += 0.42){
    box(7.9, 0.03, 0.04, seamMat, 0, y, -3.29);
    box(0.04, 0.03, 6.9, seamMat, -3.79, y, 0);
    box(0.04, 0.03, 6.9, seamMat, 3.79, y, 0);
  }
  cab.traverse(o => {
    if(o.isMesh && o !== fire){
      o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 25), new THREE.LineBasicMaterial({ color: 0x1c0a00, transparent: true, opacity: 0.5 })));
    }
  });

  // 4. Лес и земля за окном домика
  const outGnd = box(14, 0.2, 8, m(0xf1f5f9), -1.3, 0.2, -7.8);
  const outTrees = [];
  for(let i = 0; i < 9; i++){
    const tx = -4.5 + i * 0.85, tz = -5.2 - (i % 3) * 1.4;
    box(0.18, 1.4, 0.18, m(0x451a03), tx, 0.9, tz);
    const cr = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.2, 7), m(0x1e3a5f));
    cr.position.set(tx, 2.3, tz); cab.add(cr); outTrees.push(cr);
  }

  // 5. Реалистичный огонь в печке (угли, языки пламени и кованая решётка)
  fire.visible = false;
  box(0.76, 0.54, 0.06, m(0x090d16), 2.7, 0.65, -1.78);
  box(0.62, 0.1, 0.08, m(0x991b1b, 0xef4444), 2.7, 0.44, -1.76);
  const flames = [0xef4444, 0xf97316, 0xfacc15].map((col, idx) => {
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.16 - idx * 0.03, 0.38 - idx * 0.05, 5), m(col, col));
    fl.position.set(2.54 + idx * 0.16, 0.62, -1.75); cab.add(fl); return fl;
  });
  [-0.22, 0, 0.22].forEach(dx => box(0.03, 0.52, 0.04, m(0x0f172a), 2.7 + dx, 0.65, -1.72));

  // Анимируем языки пламени и синхронизируем лес за окном с выбранной локацией (Зима/Лето)
  const prevRnd = rnd.render.bind(rnd);
  rnd.render = function(sc, cm){
    if(!g.play){
      const t = performance.now() * 0.008;
      flames.forEach((fl, i) => {
        fl.scale.y = 0.8 + Math.sin(t + i * 2.1) * 0.35;
        fl.position.y = 0.58 + fl.scale.y * 0.08;
      });
      const isSnow = save.loc === 'snow';
      outGnd.material.color.setHex(isSnow ? 0xf1f5f9 : 0x22c55e);
      outTrees.forEach(c => c.material.color.setHex(isSnow ? 0x1e3a5f : 0x15803d));
    }
    prevRnd(sc, cm);
  };
})();
