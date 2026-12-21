const hub = document.getElementById('lobby');
if(hub){
  hub.style.cssText = 'position:fixed;inset:0;z-index:30;pointer-events:none';
  if(hub.firstElementChild) hub.firstElementChild.style.display = 'none';
}
const posMap = {
  playBtn: 'position:fixed;right:16px;bottom:18px;padding:16px 24px;font-size:16px;box-shadow:0 6px 20px rgba(16,185,129,0.5);pointer-events:auto',
  balTxt: 'position:fixed;top:14px;left:14px;pointer-events:auto',
  locBtn: 'position:fixed;top:14px;right:14px;pointer-events:auto',
  lvlOpenBtn: 'position:fixed;top:56px;left:14px;pointer-events:auto',
  freeBtn: 'position:fixed;top:102px;left:14px;pointer-events:auto',
  shopBtn: 'position:fixed;left:14px;bottom:64px;pointer-events:auto',
  promoBtn: 'position:fixed;left:14px;bottom:18px;pointer-events:auto'
};
Object.entries(posMap).forEach(([k, css]) => { const e = document.getElementById(k); if(e) e.style.cssText += ';' + css; });

// Сглаживаем квадратные руки, ноги и туловище всех персонажей (делаем округлыми с чётким контуром)
[vens, oper, guard].forEach(ch => {
  ch.g.traverse(o => {
    if(o.isMesh && o.geometry && o.geometry.type === 'BoxGeometry'){
      const p = o.geometry.parameters;
      if(p.height >= 0.42 && p.width <= 0.5 && p.depth <= 0.35){
        o.geometry.dispose();
        o.geometry = new THREE.CylinderGeometry(p.width * 0.48, p.width * 0.45, p.height, 12);
        o.children.slice().forEach(c => { if(c.isLineSegments) o.remove(c); });
        o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 35), new THREE.LineBasicMaterial({ color: 0x090d16, transparent: true, opacity: 0.5 })));
      }
    }
  });
});

// Строим уютный домик с вырезами досок, лесом за окном и живым огнём в печке
const cab = new THREE.Group(); cab.position.set(0, 30, 0); scn.add(cab);
const m = (col, em=0, op=1) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.85, emissive: em, emissiveIntensity: em ? 0.85 : 0, transparent: op < 1, opacity: op });
const box = (w, h, d, mat, x, y, z, edge=true) => {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); o.position.set(x, y, z);
  if(edge) o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 25), new THREE.LineBasicMaterial({ color: 0x1c0a00, transparent: true, opacity: 0.45 })));
  cab.add(o); return o;
};

// Пол, потолок и коврик
box(8, 0.2, 7, m(0x78350f), 0, 0, 0);
box(8, 0.2, 7, m(0x451a03), 0, 4, 0);
box(3.2, 0.04, 2.4, m(0xb91c1c), 0.3, 0.11, 0.2);

// Стены из отдельных досок с реальными зазорами и вырезом под окно!
const seamM = m(0x290f02);
for(let y = 0.25; y < 3.9; y += 0.45){
  // Боковые стены из досок с тёмными стыками
  box(0.2, 0.41, 7, m(0x78350f), -3.9, y, 0);
  box(0.2, 0.04, 7, seamM, -3.88, y + 0.225, 0, false);
  box(0.2, 0.41, 7, m(0x78350f), 3.9, y, 0);
  box(0.2, 0.04, 7, seamM, 3.88, y + 0.225, 0, false);

  // Задняя стена с настоящим сквозным вырезом под окно (x от -2.2 до -0.4, y от 1.5 до 2.9)
  if(y > 1.4 && y < 2.9){
    box(1.8, 0.41, 0.2, m(0x92400e), -3.1, y, -3.4);
    box(4.4, 0.41, 0.2, m(0x92400e), 1.8, y, -3.4);
  } else {
    box(8.0, 0.41, 0.2, m(0x92400e), 0, y, -3.4);
  }
  box(8.0, 0.04, 0.22, seamM, 0, y + 0.225, -3.4, false);
}

// Прозрачное стекло окна, рама и настоящий 3D-лес снаружи
box(1.8, 1.4, 0.04, m(0xbae6fd, 0, 0.28), -1.3, 2.2, -3.38, false);
box(1.9, 0.1, 0.16, m(0x451a03), -1.3, 2.2, -3.35);
box(0.1, 1.5, 0.16, m(0x451a03), -1.3, 2.2, -3.35);

const outSky = box(16, 8, 0.2, m(0x7dd3fc, 0x38bdf8), -1.3, 3.5, -11.5, false);
const outGnd = box(16, 0.2, 9, m(0xf1f5f9), -1.3, 0.2, -7.5, false);
const outTrees = [];
for(let i = 0; i < 10; i++){
  const tx = -4.2 + i * 0.72, tz = -5.0 - (i % 3) * 1.3;
  box(0.16, 1.4, 0.16, m(0x451a03), tx, 0.9, tz, false);
  const cr = new THREE.Mesh(new THREE.ConeGeometry(0.62, 2.1, 7), m(0x1e3a5f));
  cr.position.set(tx, 2.3, tz); cab.add(cr); outTrees.push(cr);
}

// Печка с кованой решёткой, углями и анимированными языками пламени
box(1.3, 1.5, 1.2, m(0x1e293b), 2.7, 0.85, -2.4);
box(0.32, 2.5, 0.32, m(0x0f172a), 2.7, 2.7, -2.4);
box(0.76, 0.54, 0.06, m(0x090d16), 2.7, 0.65, -1.78, false);
box(0.64, 0.1, 0.08, m(0x991b1b, 0xef4444), 2.7, 0.43, -1.76, false);
const flames = [0xef4444, 0xf97316, 0xfacc15].map((col, idx) => {
  const fl = new THREE.Mesh(new THREE.ConeGeometry(0.15 - idx * 0.02, 0.42 - idx * 0.05, 5), m(col, col));
  fl.position.set(2.53 + idx * 0.17, 0.64, -1.75); cab.add(fl); return fl;
});
[-0.22, 0, 0.22].forEach(dx => box(0.03, 0.52, 0.04, m(0x0f172a), 2.7 + dx, 0.65, -1.72, false));
const cabLight = new THREE.PointLight(0xff8c24, 1.5, 11); cabLight.position.set(1.5, 2.4, -1.2); cab.add(cabLight);

// Стол с ноутбуком, кружкой и кровать
box(1.8, 0.1, 1.1, m(0xb45309), -1.3, 0.95, -1.5);
[[-2.1,-1.95],[-0.5,-1.95],[-2.1,-1.05],[-0.5,-1.05]].forEach(([x,z]) => box(0.12, 0.9, 0.12, m(0x78350f), x, 0.5, z));
box(0.55, 0.35, 0.05, m(0x334155, 0x0284c7), -1.5, 1.18, -1.65);
box(0.16, 0.2, 0.16, m(0xf8fafc), -0.8, 1.1, -1.3);
box(1.5, 0.45, 2.4, m(0x78350f), -2.8, 0.32, 1.1);
box(1.36, 0.2, 2.26, m(0x1d4ed8), -2.8, 0.62, 1.1);
box(1.1, 0.18, 0.55, m(0xf8fafc), -2.8, 0.76, 0.25);

const baseRender = rnd.render.bind(rnd);
rnd.render = function(sc, cm){
  cab.visible = !g.play;
  if(!g.play){
    const t = performance.now() * 0.002;
    flames.forEach((fl, i) => {
      fl.scale.y = 0.8 + Math.sin(t * 5 + i * 2.1) * 0.35;
      fl.position.y = 0.58 + fl.scale.y * 0.08;
    });
    cabLight.intensity = 1.4 + Math.sin(t * 8) * 0.2;
    const isSnow = save.loc === 'snow';
    outSky.material.color.setHex(isSnow ? 0xdbeafe : 0x7dd3fc);
    outGnd.material.color.setHex(isSnow ? 0xf1f5f9 : 0x22c55e);
    outTrees.forEach(c => c.material.color.setHex(isSnow ? 0x1e3a5f : 0x15803d));

    vens.g.position.set(0.4, 30.1, -0.9);
    vens.g.rotation.set(0, -0.55 + Math.sin(t * 0.8) * 0.25, 0);
    vens.legL.rotation.set(0,0,0); vens.legR.rotation.set(0,0,0);
    vens.armL.rotation.set(0, 0, 0.25 + Math.sin(t * 1.5) * 0.2);
    vens.armR.rotation.set(0, 0, -0.25 - Math.cos(t * 1.5) * 0.2);

    oper.g.position.set(-1.95, 29.75, 1.1);
    oper.g.rotation.set(0, 0.35 + Math.cos(t * 0.7) * 0.2, 0);
    oper.legL.rotation.set(0, 0, 1.45); oper.legR.rotation.set(0, 0, 1.45);
    oper.armL.rotation.set(0, 0, 0.8 + Math.sin(t * 2) * 0.15);
    oper.armR.rotation.set(0, 0, 0.9);

    cam.position.set(1.3, 32.35, 3.05);
    cam.lookAt(-0.4, 31.3, -1.2);
  }
  baseRender(sc, cm);
};
