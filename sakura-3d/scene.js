// =====================================================================
// 3D-сцена Sakura Lab: дерево сакуры, лепестки, небо, тени, свечение.
// Камера облетает дерево при прокрутке и чуть следует за мышью.
// Нужен Three.js r128 + постобработка (подключены в index.html).
// =====================================================================

(() => {
  "use strict";

  if (!window.THREE) return; // нет интернета / CDN — сайт работает как обычный 2D

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // телефон/планшет — облегчённая графика: без теней и постобработки, меньше объектов
  const light = window.innerWidth < 700 || window.matchMedia("(pointer: coarse)").matches;


  // ===================================================================
  // Рендерер, сцена, камера
  // ===================================================================

  const canvas = document.createElement("canvas");
  canvas.className = "scene3d";
  canvas.setAttribute("aria-hidden", "true");

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  } catch (error) {
    return; // WebGL недоступен — остаётся 2D-версия
  }

  document.body.prepend(canvas);
  root.classList.add("webgl");

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, light ? 1.5 : 2));
  if (!light) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xfbf0ee, 0.016);

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 260);
  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

  // Случайные числа с «зерном»: дерево при каждой загрузке одинаковое
  let seed = 20260423;
  const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rand = (min, max) => min + rnd() * (max - min);
  const vec = (x, y, z) => new THREE.Vector3(x, y, z);
  const smooth = (a, b, x) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const dummy = new THREE.Object3D();
  const time = { value: 0 }; // общий uniform для покачивания кроны


  // ===================================================================
  // Текстуры, нарисованные кодом на canvas
  // ===================================================================

  function canvasTexture(size, draw, repeat, bleed) {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d");
    draw(ctx, size);
    // Прозрачные пиксели canvas — чёрные; при сглаживании они дают тёмную кайму.
    // Красим их в цвет лепестка (прозрачность не трогаем) — края остаются розовыми.
    if (bleed) {
      const image = ctx.getImageData(0, 0, size, size);
      const data = image.data;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 250) {
          const a = data[i + 3] / 255;
          data[i] = data[i] * a + bleed[0] * (1 - a);
          data[i + 1] = data[i + 1] * a + bleed[1] * (1 - a);
          data[i + 2] = data[i + 2] * a + bleed[2] * (1 - a);
        }
      }
      ctx.putImageData(image, 0, 0);
    }
    const texture = new THREE.CanvasTexture(c);
    texture.anisotropy = maxAnisotropy;
    if (repeat) texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    return texture;
  }

  // Цветок сакуры: 5 лепестков с выемкой, розовая серединка, тычинки
  function drawFlower(ctx, x, y, r, rotation, blush) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);

    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 5 + rand(-0.08, 0.08));
      const g = ctx.createLinearGradient(0, 0, 0, -r);
      g.addColorStop(0, `rgba(240, ${140 - blush * 30}, ${165 - blush * 20}, 1)`);
      g.addColorStop(0.32, "#fcdde6");
      g.addColorStop(1, "#fff8fa");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(r * 0.58, -r * 0.22, r * 0.52, -r * 0.86, r * 0.17, -r);
      ctx.lineTo(0, -r * 0.84);
      ctx.lineTo(-r * 0.17, -r);
      ctx.bezierCurveTo(-r * 0.52, -r * 0.86, -r * 0.58, -r * 0.22, 0, 0);
      ctx.fill();
      // тонкая прожилка
      ctx.strokeStyle = "rgba(232, 140, 165, 0.18)";
      ctx.lineWidth = Math.max(0.6, r * 0.03);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.12);
      ctx.lineTo(0, -r * 0.68);
      ctx.stroke();
      ctx.restore();
    }

    const center = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.32);
    center.addColorStop(0, "rgba(214, 82, 118, 0.8)");
    center.addColorStop(1, "rgba(240, 150, 172, 0)");
    ctx.fillStyle = center;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 12; i++) {
      const a = rand(0, Math.PI * 2);
      const len = r * rand(0.22, 0.4);
      ctx.strokeStyle = "rgba(250, 225, 230, 0.9)";
      ctx.lineWidth = Math.max(0.5, r * 0.025);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
      ctx.stroke();
      ctx.fillStyle = "#f0c95e";
      ctx.beginPath();
      ctx.arc(Math.cos(a) * len, Math.sin(a) * len, Math.max(0.8, r * 0.045), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Плитка кроны: гроздь из 12–14 цветков и нескольких бутонов на прозрачном фоне
  const blossomTexture = canvasTexture(512, (ctx, size) => {
    const c = size / 2;
    for (let i = 0; i < 5; i++) {
      // бутоны
      const a = rand(0, Math.PI * 2);
      const d = rand(size * 0.18, size * 0.36);
      const bud = ctx.createRadialGradient(c + Math.cos(a) * d, c + Math.sin(a) * d, 0, c + Math.cos(a) * d, c + Math.sin(a) * d, size * 0.03);
      bud.addColorStop(0, "#f7a3b8");
      bud.addColorStop(1, "#d9637f");
      ctx.fillStyle = bud;
      ctx.beginPath();
      ctx.ellipse(c + Math.cos(a) * d, c + Math.sin(a) * d, size * 0.022, size * 0.03, a, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 14; i++) {
      const a = rand(0, Math.PI * 2);
      const d = Math.sqrt(rnd()) * size * 0.3;
      const r = rand(size * 0.075, size * 0.105);
      drawFlower(ctx, c + Math.cos(a) * d, c + Math.sin(a) * d, r, rand(0, Math.PI * 2), rnd());
    }
  }, false, [248, 205, 216]);

  // Кора сакуры: тёмная, с характерными горизонтальными «чечевичками»
  const barkTexture = canvasTexture(256, (ctx, size) => {
    ctx.fillStyle = "#5b4446";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 1400; i++) {
      const v = rand(-28, 22);
      ctx.fillStyle = `rgba(${90 + v}, ${68 + v}, ${70 + v}, 0.35)`;
      ctx.fillRect(rand(0, size), rand(0, size), rand(1, 3), rand(4, 18));
    }
    for (let i = 0; i < 70; i++) {
      const x = rand(0, size);
      const y = rand(0, size);
      const w = rand(10, 46);
      ctx.fillStyle = "rgba(170, 140, 135, 0.55)";
      ctx.fillRect(x, y, w, rand(1.2, 2.4));
      ctx.fillRect(x - size, y, w, 2); // перенос через край — плитка без шва
      ctx.fillStyle = "rgba(30, 18, 20, 0.45)";
      ctx.fillRect(x, y + 2, w, 1);
    }
    for (let i = 0; i < 18; i++) {
      ctx.strokeStyle = "rgba(25, 15, 17, 0.35)";
      ctx.lineWidth = rand(1, 2.5);
      ctx.beginPath();
      let x = rand(0, size);
      ctx.moveTo(x, 0);
      for (let y = 0; y <= size; y += 16) {
        x += rand(-4, 4);
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }, true);

  // Пятно мягкой тени под деревом (контактная тень)
  const contactTexture = canvasTexture(256, (ctx, size) => {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, "rgba(70, 35, 50, 0.42)");
    g.addColorStop(0.45, "rgba(70, 35, 50, 0.16)");
    g.addColorStop(1, "rgba(70, 35, 50, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  });

  // Луна с лёгкими «морями»
  const moonTexture = canvasTexture(256, (ctx, size) => {
    const g = ctx.createRadialGradient(size * 0.45, size * 0.42, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, "#fffaf0");
    g.addColorStop(1, "#efdcc6");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = `rgba(190, 165, 150, ${rand(0.08, 0.22)})`;
      ctx.beginPath();
      ctx.arc(rand(size * 0.2, size * 0.8), rand(size * 0.2, size * 0.8), rand(size * 0.03, size * 0.12), 0, Math.PI * 2);
      ctx.fill();
    }
  });


  // ===================================================================
  // Дерево: ветви растут рекурсивно и изгибаются
  // ===================================================================

  const branches = [];
  const tips = [];

  function grow(start, dir, length, radius, depth) {
    const endRadius = radius * (depth >= 7 ? 0.8 : 0.66);
    // изгиб ветки: средняя точка кривой сдвинута вбок
    const side = vec(rand(-1, 1), rand(-0.3, 0.3), rand(-1, 1)).cross(dir).normalize();
    const mid = start.clone().addScaledVector(dir, length * 0.5).addScaledVector(side, length * rand(0.05, 0.14));
    const end = start.clone().addScaledVector(dir, length).addScaledVector(side, length * rand(0.02, 0.08));
    branches.push({ start, mid, end, r0: radius, r1: endRadius, depth });

    if (depth === 0) {
      tips.push(end);
      return;
    }
    if (depth <= 2) tips.push(end);

    const heading = end.clone().sub(mid).normalize();
    // короткий изогнутый ствол, потом крона раскидывается вширь: на 3 ветки, выше — на 2
    const count = depth >= 7 ? 1 : depth >= 5 ? 3 : 2;

    for (let i = 0; i < count; i++) {
      let next;
      let lengthFactor = rand(0.76, 0.9);
      if (count === 3) {
        const around = (i / 3) * Math.PI * 2 + rand(-0.5, 0.5) + depth;
        const tilt = depth === 6 ? rand(0.85, 1.15) : rand(0.5, 0.95);
        next = vec(Math.sin(tilt) * Math.cos(around), Math.cos(tilt), Math.sin(tilt) * Math.sin(around)).lerp(heading, 0.15);
        lengthFactor = depth === 6 ? rand(1.15, 1.35) : rand(0.8, 0.95);
      } else {
        const axis = vec(rand(-1, 1), rand(-0.2, 0.2), rand(-1, 1)).cross(heading).normalize();
        next = heading.clone().applyAxisAngle(axis, count === 1 ? rand(0.1, 0.25) : rand(0.45, 0.9));
      }
      // молодые ветки под тяжестью цветов слегка свисают
      next.y += depth >= 5 ? 0.08 : -0.1;
      next.normalize();

      const childRadius = count === 1 ? endRadius : endRadius * rand(0.78, 0.92);
      // ветка начинается чуть внутри родителя — стык не виден
      const childStart = end.clone().addScaledVector(next, -endRadius * 0.4);
      grow(childStart, next, length * lengthFactor, childRadius, depth - 1);
    }
  }

  grow(vec(0, 0, 0), vec(0.15, 1, 0.05).normalize(), 1.7, 0.42, 8);

  // Кора: одна сплошная геометрия из плавных конусов вдоль кривых
  function buildBark() {
    const RADIAL = light ? 8 : 12;
    const RINGS = 6;
    const positions = [];
    const normals = [];
    const uvs = [];
    const indices = [];
    const P = vec(0, 0, 0);
    const T = vec(0, 0, 0);
    const N = vec(0, 0, 0);
    const B = vec(0, 0, 0);
    const n = vec(0, 0, 0);
    const ref = vec(0, 0, 0);

    branches.forEach(b => {
      const base = positions.length / 3;
      const length = b.start.distanceTo(b.end);
      const uRepeat = Math.max(1, Math.round((Math.PI * 2 * b.r0) / 0.6));

      for (let j = 0; j <= RINGS; j++) {
        const t = j / RINGS;
        const a = (1 - t) * (1 - t);
        const c = 2 * (1 - t) * t;
        const d = t * t;
        P.set(a * b.start.x + c * b.mid.x + d * b.end.x, a * b.start.y + c * b.mid.y + d * b.end.y, a * b.start.z + c * b.mid.z + d * b.end.z);
        T.set(
          2 * (1 - t) * (b.mid.x - b.start.x) + 2 * t * (b.end.x - b.mid.x),
          2 * (1 - t) * (b.mid.y - b.start.y) + 2 * t * (b.end.y - b.mid.y),
          2 * (1 - t) * (b.mid.z - b.start.z) + 2 * t * (b.end.z - b.mid.z)
        ).normalize();
        ref.set(0, 1, 0);
        if (Math.abs(T.y) > 0.95) ref.set(1, 0, 0);
        N.crossVectors(ref, T).normalize();
        B.crossVectors(T, N);

        let r = b.r0 + (b.r1 - b.r0) * t;
        if (b.depth === 8 && t < 0.4) r *= 1 + Math.pow(1 - t / 0.4, 2) * 0.7; // расширение у корней

        for (let k = 0; k <= RADIAL; k++) {
          const angle = (k / RADIAL) * Math.PI * 2;
          n.copy(N).multiplyScalar(Math.cos(angle)).addScaledVector(B, Math.sin(angle));
          const bump = 1 + Math.sin(angle * 3 + j * 1.7 + b.depth) * 0.05; // неровная кора
          positions.push(P.x + n.x * r * bump, P.y + n.y * r * bump, P.z + n.z * r * bump);
          normals.push(n.x, n.y, n.z);
          uvs.push((k / RADIAL) * uRepeat, (t * length) / 0.6);
        }
      }

      for (let j = 0; j < RINGS; j++) {
        for (let k = 0; k < RADIAL; k++) {
          const i0 = base + j * (RADIAL + 1) + k;
          const i1 = i0 + RADIAL + 1;
          indices.push(i0, i1, i0 + 1, i1, i1 + 1, i0 + 1);
        }
      }
    });

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    return geometry;
  }

  const barkMaterial = new THREE.MeshStandardMaterial({
    map: barkTexture,
    bumpMap: barkTexture,
    bumpScale: 0.04,
    roughness: 0.92,
    metalness: 0,
  });
  const bark = new THREE.Mesh(buildBark(), barkMaterial);
  bark.castShadow = true;
  bark.receiveShadow = true;

  // Крона: тысячи плиток-гроздьев, повёрнутых в разные стороны — объём без «кубиков»
  const canopyCenter = tips.reduce((sum, tip) => sum.add(tip), vec(0, 0, 0)).divideScalar(tips.length);
  const canopyRadius = Math.max(...tips.map(tip => tip.distanceTo(canopyCenter)));
  const perTip = light ? 6 : 11;

  const foliageMaterial = new THREE.MeshLambertMaterial({
    map: blossomTexture,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    emissive: 0xff7fa3,
    emissiveMap: blossomTexture,
    emissiveIntensity: 0,
  });

  // крона мягко шевелится на ветру (сдвиг вершин в шейдере)
  foliageMaterial.onBeforeCompile = shader => {
    shader.uniforms.uTime = time;
    shader.vertexShader = "uniform float uTime;\n" + shader.vertexShader.replace(
      "#include <project_vertex>",
      `vec4 mvPosition = vec4( transformed, 1.0 );
       #ifdef USE_INSTANCING
         mvPosition = instanceMatrix * mvPosition;
         vec3 ip = instanceMatrix[3].xyz;
         float sway = sin( uTime * 1.1 + ip.x * 0.7 + ip.z * 0.5 ) * 0.045 + sin( uTime * 2.3 + ip.y * 1.3 ) * 0.018;
         mvPosition.x += sway * ( 0.3 + ip.y * 0.07 );
         mvPosition.z += sway * 0.6 * ( 0.3 + ip.y * 0.07 );
       #endif
       mvPosition = modelViewMatrix * mvPosition;
       gl_Position = projectionMatrix * mvPosition;`
    );
  };

  const foliage = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), foliageMaterial, tips.length * perTip);
  const tint = new THREE.Color();
  const deep = new THREE.Color("#b5788a");
  const pale = new THREE.Color("#ffffff");
  const blush = new THREE.Color("#ffd3de");
  let leafIndex = 0;

  tips.forEach(tip => {
    const outward = tip.clone().sub(canopyCenter).normalize();
    for (let j = 0; j < perTip; j++) {
      const offset = vec(rand(-1, 1), rand(-0.7, 0.8), rand(-1, 1)).multiplyScalar(0.62).addScaledVector(outward, rand(0, 0.35));
      dummy.position.copy(tip).add(offset);
      dummy.rotation.set(rand(0, Math.PI * 2), rand(0, Math.PI * 2), rand(0, Math.PI * 2));
      dummy.scale.setScalar(rand(0.62, 1.05));
      dummy.updateMatrix();
      foliage.setMatrixAt(leafIndex, dummy.matrix);

      // внутри кроны и снизу темнее, снаружи и сверху светлее — объём
      const outer = dummy.position.distanceTo(canopyCenter) / canopyRadius;
      const height = (dummy.position.y - canopyCenter.y) / canopyRadius;
      const shade = smooth(0.15, 1.0, outer * 0.75 + height * 0.35 + 0.2);
      tint.copy(deep).lerp(pale, 0.35 + shade * 0.65).lerp(blush, rand(0, 0.45));
      foliage.setColorAt(leafIndex, tint);
      leafIndex += 1;
    }
  });

  foliage.castShadow = true;
  foliage.receiveShadow = !light;
  // тень от прозрачных плиток повторяет форму цветов, а не квадратов
  foliage.customDepthMaterial = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: blossomTexture,
    alphaTest: 0.42,
  });

  const tree = new THREE.Group();
  tree.add(bark, foliage);
  scene.add(tree);

  // Деревья на заднем плане — тают в дымке и дают глубину
  const grove = [
    [-24, -16, 0.9, 1.2], [26, -24, 1.05, 2.6], [-9, -36, 0.8, 4.1],
    [15, -42, 0.95, 5.3], [-34, 6, 0.85, 0.4], [33, 10, 0.8, 3.3],
  ];
  (light ? grove.slice(0, 3) : grove).forEach(([x, z, scale, rotation]) => {
    const copy = tree.clone(true);
    copy.position.set(x, 0, z);
    copy.scale.setScalar(scale);
    copy.rotation.y = rotation;
    copy.traverse(obj => { obj.castShadow = false; obj.receiveShadow = false; });
    scene.add(copy);
  });


  // ===================================================================
  // Лепестки: изогнутые, белые у основания и розовые к кончику
  // ===================================================================

  function makePetalGeometry() {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.5);
    shape.bezierCurveTo(0.55, -0.2, 0.5, 0.35, 0.14, 0.5);
    shape.lineTo(0, 0.36);
    shape.lineTo(-0.14, 0.5);
    shape.bezierCurveTo(-0.5, 0.35, -0.55, -0.2, 0, -0.5);

    const geometry = new THREE.ShapeGeometry(shape, 10);
    const position = geometry.attributes.position;
    const colors = [];
    const base = new THREE.Color("#f28fab");
    const tip = new THREE.Color("#fff5f7");
    const c = new THREE.Color();

    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const y = position.getY(i);
      position.setZ(i, x * x * 0.9 + (y + 0.5) * (y + 0.5) * 0.12); // лепесток чуть выгнут «лодочкой»
      c.copy(base).lerp(tip, smooth(0, 0.65, y + 0.5));
      colors.push(c.r, c.g, c.b);
    }
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    geometry.scale(0.15, 0.15, 0.15);
    return geometry;
  }

  const petalGeometry = makePetalGeometry();
  const petalMaterial = new THREE.MeshStandardMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    roughness: 0.55,
    emissive: 0xff8fb0,
    emissiveIntensity: 0,
  });

  // опавшие лепестки — гуще под кроной и по ветру
  const fallenCount = light ? 260 : 760;
  const fallen = new THREE.InstancedMesh(petalGeometry, petalMaterial, fallenCount);
  for (let i = 0; i < fallenCount; i++) {
    const angle = rand(0, Math.PI * 2);
    const radius = Math.pow(rnd(), 0.75) * 8.5;
    dummy.position.set(Math.cos(angle) * radius + 1.2, 0.015 + rnd() * 0.01, Math.sin(angle) * radius * 0.85);
    dummy.rotation.set(-Math.PI / 2 + rand(-0.25, 0.25), rand(-0.25, 0.25), rand(0, Math.PI * 2));
    dummy.scale.setScalar(rand(0.75, 1.25));
    dummy.updateMatrix();
    fallen.setMatrixAt(i, dummy.matrix);
    fallen.setColorAt(i, tint.setHSL(0.96, 0.5, rand(0.82, 0.97)));
  }
  fallen.receiveShadow = !light;
  scene.add(fallen);

  // летящие лепестки — срываются с кроны и уносятся ветром
  const flyingCount = light ? 200 : 520;
  const flying = new THREE.InstancedMesh(petalGeometry, petalMaterial, flyingCount);
  flying.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for (let i = 0; i < flyingCount; i++) flying.setColorAt(i, tint.setHSL(0.96, 0.45, rand(0.86, 1)));
  scene.add(flying);

  const petals = [];

  function spawn(p, anywhere) {
    if (rnd() < 0.72) {
      const tip = tips[Math.floor(rnd() * tips.length)];
      p.x = tip.x + rand(-0.6, 0.6);
      p.y = tip.y + rand(-0.4, 0.3);
      p.z = tip.z + rand(-0.6, 0.6);
    } else {
      p.x = rand(-14, 10);
      p.y = rand(6, 14);
      p.z = rand(-12, 12);
    }
    if (anywhere) p.y = rand(0.3, p.y);
    p.vx = 0;
    p.vy = 0;
    p.vz = 0;
    p.fall = rand(0.011, 0.024);
    p.phase = rand(0, Math.PI * 2);
    p.flutter = rand(0.6, 1.4);
    p.rx = rand(0, 6);
    p.ry = rand(0, 6);
    p.rz = rand(0, 6);
    p.sx = rand(-0.05, 0.05);
    p.sy = rand(-0.03, 0.03);
    p.sz = rand(-0.06, 0.06);
    p.scale = rand(0.75, 1.25);
    return p;
  }
  for (let i = 0; i < flyingCount; i++) petals.push(spawn({}, true));

  // клик — порыв ветра от дерева, быстрая прокрутка — тоже
  let gust = 0;
  window.addEventListener("pointerdown", () => { gust = Math.min(2, gust + 1.2); });

  function updatePetals(dt, t) {
    const windX = 0.016 + Math.sin(t * 0.35) * 0.012;
    const windZ = Math.cos(t * 0.27) * 0.009;

    for (let i = 0; i < flyingCount; i++) {
      const p = petals[i];
      // порыв толкает лепестки от ствола и вверх
      if (gust > 0.01) {
        const d = Math.hypot(p.x, p.z) || 1;
        p.vx += (p.x / d) * gust * 0.004;
        p.vz += (p.z / d) * gust * 0.004;
        p.vy += gust * 0.002;
      }
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.vz *= 0.96;

      const wobble = Math.sin(t * 2.2 * p.flutter + p.phase);
      p.x += (windX + p.vx + wobble * 0.007) * dt;
      p.z += (windZ + p.vz + Math.cos(t * 1.8 * p.flutter + p.phase) * 0.006) * dt;
      p.y += (p.vy - p.fall * (1 + wobble * 0.35)) * dt;
      p.rx += p.sx * dt * (1 + gust);
      p.ry += p.sy * dt;
      p.rz += p.sz * dt * (1 + gust);

      if (p.y < 0.03 || p.x > 22 || p.x < -22 || Math.abs(p.z) > 20) spawn(p, false);

      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rx, p.ry, p.rz);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      flying.setMatrixAt(i, dummy.matrix);
    }
    flying.instanceMatrix.needsUpdate = true;
    gust *= Math.pow(0.965, dt);
  }


  // ===================================================================
  // Земля, небо, звёзды, луна
  // ===================================================================

  const groundMaterial = new THREE.MeshBasicMaterial({ color: 0xead9dc });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(160, 64), groundMaterial);
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  const contact = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.MeshBasicMaterial({ map: contactTexture, transparent: true, depthWrite: false })
  );
  contact.rotation.x = -Math.PI / 2;
  contact.position.set(0.8, 0.005, 0);
  scene.add(contact);

  const shadowMaterial = new THREE.ShadowMaterial({ opacity: 0.2 });
  const shadowCatcher = new THREE.Mesh(new THREE.PlaneGeometry(50, 50), shadowMaterial);
  shadowCatcher.rotation.x = -Math.PI / 2;
  shadowCatcher.position.y = 0.01;
  shadowCatcher.receiveShadow = true;
  if (!light) scene.add(shadowCatcher);

  // небо: градиент зенит → горизонт → низ и свечение солнца/луны
  const skyUniforms = {
    topColor: { value: new THREE.Color() },
    horizonColor: { value: new THREE.Color() },
    bottomColor: { value: new THREE.Color() },
    glowColor: { value: new THREE.Color() },
    glowDir: { value: vec(0, 1, 0) },
    glowAmount: { value: 1 },
  };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(200, 32, 16),
    new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        uniform vec3 topColor; uniform vec3 horizonColor; uniform vec3 bottomColor;
        uniform vec3 glowColor; uniform vec3 glowDir; uniform float glowAmount;
        varying vec3 vDir;
        void main() {
          vec3 d = normalize(vDir);
          float h = d.y;
          vec3 col = h > 0.0
            ? mix(horizonColor, topColor, pow(clamp(h, 0.0, 1.0), 0.55))
            : mix(horizonColor, bottomColor, pow(clamp(-h, 0.0, 1.0), 0.35));
          float g = max(dot(d, normalize(glowDir)), 0.0);
          // компактный ореол вокруг солнца/луны и мягкий рассеянный свет вокруг
          col += glowColor * (pow(g, 900.0) * 0.18 + pow(g, 60.0) * 0.16 + pow(g, 6.0) * 0.07) * glowAmount;
          gl_FragColor = vec4(col, 1.0);
        }`,
    })
  );
  scene.add(sky);

  // звёзды — только ночью
  const starCount = light ? 500 : 1400;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = rand(0, Math.PI * 2);
    const y = rand(0.08, 1);
    const r = Math.sqrt(1 - y * y);
    starPositions.set([Math.cos(theta) * r * 180, y * 180, Math.sin(theta) * r * 180], i * 3);
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute("position", new THREE.Float32BufferAttribute(starPositions, 3));
  const starMaterial = new THREE.PointsMaterial({ color: 0xfff1f6, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
  const stars = new THREE.Points(starGeometry, starMaterial);
  sky.add(stars);

  const moonDir = vec(-0.14, 0.3, -0.94).normalize();
  const sunDir = vec(-0.4, 0.58, -0.71).normalize();
  const moonMaterial = new THREE.MeshBasicMaterial({ map: moonTexture, fog: false, transparent: true, opacity: 0, depthWrite: false });
  moonMaterial.color.set("#ebe0d4"); // чуть приглушена, чтобы сияние не «взрывалось»
  const moon = new THREE.Mesh(new THREE.CircleGeometry(4.2, 48), moonMaterial);
  moon.position.copy(moonDir).multiplyScalar(170);
  moon.lookAt(0, 0, 0);
  sky.add(moon);


  // ===================================================================
  // Свет
  // ===================================================================

  const hemi = new THREE.HemisphereLight(0xfff6f4, 0xb89aa2, 0.95);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff1e6, 1.15);
  sun.castShadow = !light;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 80 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  sun.target.position.set(0, 3, 0);
  scene.add(sun, sun.target);


  // ===================================================================
  // Постобработка: мягкое свечение (bloom) и виньетка
  // ===================================================================

  let composer = null;
  let bloom = null;
  const gradePass = { uniforms: null };

  if (!light && THREE.EffectComposer && THREE.RenderPass && THREE.UnrealBloomPass && THREE.ShaderPass) {
    composer = new THREE.EffectComposer(renderer);
    composer.addPass(new THREE.RenderPass(scene, camera));
    bloom = new THREE.UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.25, 0.35, 0.88);
    composer.addPass(bloom);

    const grade = new THREE.ShaderPass({
      uniforms: {
        tDiffuse: { value: null },
        uVignette: { value: 0.32 },
        uLift: { value: new THREE.Color(0.02, 0.005, 0.015) },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform sampler2D tDiffuse; uniform float uVignette; uniform vec3 uLift;
        varying vec2 vUv;
        void main() {
          vec3 col = texture2D(tDiffuse, vUv).rgb;
          vec2 d = vUv - 0.5;
          col *= 1.0 - dot(d, d) * uVignette * 1.6;
          col = col + uLift * (1.0 - col); // тени чуть сиреневые — как плёнка
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    composer.addPass(grade);
    gradePass.uniforms = grade.uniforms;
  }


  // ===================================================================
  // День / ночь: все параметры плавно переходят друг в друга
  // ===================================================================

  const THEMES = {
    day: {
      skyTop: "#d9c3dc", skyHorizon: "#f9ebec", skyBottom: "#ead9dc", glow: "#fff1de", glowAmount: 0.9,
      fogDensity: 0.016, hemiSky: "#fff6f4", hemiGround: "#b89aa2", hemiPower: 0.95,
      sunColor: "#fff1e6", sunPower: 1.15, ground: "#ead9dc", bark: "#ffffff",
      bloomGlow: 0, petalGlow: 0, stars: 0, moon: 0, bloomStrength: 0, bloomThreshold: 0.95, shadow: 0.2,
      lift: "#050103",
    },
    night: {
      skyTop: "#0f0818", skyHorizon: "#3a2443", skyBottom: "#1c1120", glow: "#ffe2cc", glowAmount: 1.1,
      fogDensity: 0.021, hemiSky: "#6a5080", hemiGround: "#140a12", hemiPower: 0.55,
      sunColor: "#e6dbff", sunPower: 0.6, ground: "#1e1222", bark: "#5c4c55",
      bloomGlow: 0.42, petalGlow: 0.5, stars: 1, moon: 1, bloomStrength: 0.55, bloomThreshold: 0.72, shadow: 0.38,
      lift: "#0a0310",
    },
  };

  const COLOR_KEYS = ["skyTop", "skyHorizon", "skyBottom", "glow", "hemiSky", "hemiGround", "sunColor", "ground", "bark", "lift"];
  const NUMBER_KEYS = ["glowAmount", "fogDensity", "hemiPower", "sunPower", "bloomGlow", "petalGlow", "stars", "moon", "bloomStrength", "bloomThreshold", "shadow"];
  const current = {};
  COLOR_KEYS.forEach(key => { current[key] = new THREE.Color(); });
  const glowDir = vec(0, 1, 0);
  let target = THEMES.day;
  const scratch = new THREE.Color();

  function readTheme(snap) {
    target = root.dataset.theme === "night" ? THEMES.night : THEMES.day;
    if (!snap) return;
    COLOR_KEYS.forEach(key => current[key].set(target[key]));
    NUMBER_KEYS.forEach(key => { current[key] = target[key]; });
    glowDir.copy(target === THEMES.night ? moonDir : sunDir);
  }

  function applyTheme(amount) {
    COLOR_KEYS.forEach(key => current[key].lerp(scratch.set(target[key]), amount));
    NUMBER_KEYS.forEach(key => { current[key] += (target[key] - current[key]) * amount; });
    glowDir.lerp(target === THEMES.night ? moonDir : sunDir, amount).normalize();

    skyUniforms.topColor.value.copy(current.skyTop);
    skyUniforms.horizonColor.value.copy(current.skyHorizon);
    skyUniforms.bottomColor.value.copy(current.skyBottom);
    skyUniforms.glowColor.value.copy(current.glow);
    skyUniforms.glowDir.value.copy(glowDir);
    skyUniforms.glowAmount.value = current.glowAmount;

    scene.fog.color.copy(current.skyHorizon);
    scene.fog.density = current.fogDensity;
    hemi.color.copy(current.hemiSky);
    hemi.groundColor.copy(current.hemiGround);
    hemi.intensity = current.hemiPower;
    sun.color.copy(current.sunColor);
    sun.intensity = current.sunPower;
    sun.position.copy(glowDir).multiplyScalar(30).add(sun.target.position);
    groundMaterial.color.copy(current.ground);
    barkMaterial.color.copy(current.bark);
    foliageMaterial.emissiveIntensity = current.bloomGlow;
    petalMaterial.emissiveIntensity = current.petalGlow;
    starMaterial.opacity = current.stars;
    moonMaterial.opacity = current.moon;
    moon.visible = current.moon > 0.01;
    stars.visible = current.stars > 0.01;
    shadowMaterial.opacity = current.shadow;

    if (bloom) {
      // днём сияние выключено: иначе светлое небо превращается в белую дымку
      bloom.enabled = current.bloomStrength > 0.03;
      bloom.strength = current.bloomStrength;
      bloom.threshold = current.bloomThreshold;
    }
    if (gradePass.uniforms) gradePass.uniforms.uLift.value.copy(current.lift);
  }

  readTheme(true);
  applyTheme(1);

  new MutationObserver(() => {
    readTheme(reduceMotion);
    if (reduceMotion) { applyTheme(1); render(); }
  }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });


  // ===================================================================
  // Камера: облёт при прокрутке + мышь
  // ===================================================================

  const pointer = { x: 0, y: 0 };
  window.addEventListener("pointermove", event => {
    pointer.x = event.clientX / window.innerWidth - 0.5;
    pointer.y = event.clientY / window.innerHeight - 0.5;
  }, { passive: true });

  function cameraTarget() {
    const max = Math.max(1, root.scrollHeight - window.innerHeight);
    const progress = Math.min(1, window.scrollY / max);
    // на вытянутом экране телефона камера дальше, а дерево ниже — не закрывает текст
    const portrait = window.innerWidth < window.innerHeight;
    return {
      // за всю страницу камера проходит почти полкруга и поднимается над кроной
      angle: -0.45 + progress * 2.6 + pointer.x * 0.3,
      radius: (portrait ? 29 : 20) - progress * 5,
      height: 2.6 + Math.sin(progress * Math.PI) * 7 - pointer.y * 1.4,
      look: (portrait ? 6.2 : 5) + progress * 1.2,
    };
  }

  const cam = cameraTarget();

  function placeCamera() {
    camera.position.set(Math.sin(cam.angle) * cam.radius, cam.height, Math.cos(cam.angle) * cam.radius);
    camera.lookAt(0, cam.look, 0);
    sky.position.copy(camera.position); // небо всегда вокруг камеры
  }

  function resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setSize(width, height, false);
    if (composer) {
      composer.setPixelRatio(renderer.getPixelRatio());
      composer.setSize(width, height);
    }
    camera.aspect = width / height;
    camera.fov = width < height ? 52 : 40;
    // на широком экране дерево смещено вправо, чтобы не спорить с заголовком
    camera.filmOffset = width > 900 ? -9 : 0;
    camera.updateProjectionMatrix();
  }

  resize();
  window.addEventListener("resize", () => {
    resize();
    if (reduceMotion) render();
  });


  // ===================================================================
  // Цикл отрисовки
  // ===================================================================

  let last = performance.now();
  let lastScroll = window.scrollY;

  function render() {
    placeCamera();
    if (composer) composer.render();
    else renderer.render(scene, camera);
  }

  function frame(now) {
    const dt = Math.min(3, (now - last) / 16.67); // 1 = один кадр при 60 Гц
    last = now;
    time.value += 0.016 * dt;

    // быстрая прокрутка поднимает ветер
    const scrollDelta = Math.abs(window.scrollY - lastScroll);
    lastScroll = window.scrollY;
    gust = Math.min(2, gust + Math.min(scrollDelta, 120) * 0.0012);

    const goal = cameraTarget();
    const ease = 1 - Math.pow(1 - 0.045, dt);
    cam.angle += (goal.angle - cam.angle) * ease;
    cam.radius += (goal.radius - cam.radius) * ease;
    cam.height += (goal.height - cam.height) * ease;
    cam.look += (goal.look - cam.look) * ease;

    // дерево едва заметно покачивается
    tree.rotation.z = Math.sin(time.value * 0.6) * 0.006;

    updatePetals(dt, time.value);
    applyTheme(1 - Math.pow(1 - 0.05, dt));
    render();
    requestAnimationFrame(frame);
  }

  if (reduceMotion) {
    // без анимации: один кадр, перерисовка только при прокрутке
    updatePetals(0, 0);
    render();
    window.addEventListener("scroll", () => {
      Object.assign(cam, cameraTarget());
      render();
    }, { passive: true });
  } else {
    requestAnimationFrame(frame);
  }
})();
