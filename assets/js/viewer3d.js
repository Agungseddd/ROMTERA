(function () {
  'use strict';

  const stage = document.getElementById('mannequin-3d-stage');
  if (!stage) return;

  const TEXTURE_URLS = {
    adultFront: 'img/cutout-dewasa-depan.png',
    adultBack: 'img/cutout-dewasa-belakang.png',
    childFront: 'img/cutout-anak-depan.png',
    internalFront: 'img/cutout-internal.png'
  };

  const BUNDLED_TEXTURES = window.ROMTERA_3D_TEXTURES || {};
  function getTextureSource(key) {
    return BUNDLED_TEXTURES[key] || TEXTURE_URLS[key];
  }

  // Interactive CSS-3D Fallback when offline (CDN Three.js blocked) or WebGL disabled
  function renderInteractiveFallback() {
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;perspective:900px;user-select:none;';

    const img = document.createElement('img');
    img.src = getTextureSource('adultFront');
    img.alt = 'Model 3D Manekin ROMTERA';
    img.draggable = false;
    img.style.cssText = 'max-height:78%;max-width:80%;object-fit:contain;filter:drop-shadow(0 20px 28px rgba(0,0,0,0.55));transform-style:preserve-3d;transition:transform 0.16s ease-out, filter 0.25s ease;pointer-events:none;';

    const pedestal = document.createElement('div');
    pedestal.style.cssText = 'width:210px;height:24px;border-radius:999px;background:radial-gradient(ellipse at center, #1e293b 0%, #0b162c 70%);border:2px solid #d49b35;box-shadow:0 10px 25px rgba(0,0,0,0.5);margin-top:-10px;pointer-events:none;';

    wrap.appendChild(img);
    wrap.appendChild(pedestal);
    stage.insertBefore(wrap, stage.firstChild);

    let baseYaw = 0, targetYaw = 0, targetPitch = 2, scale = 1, zoom = 1;
    let autoSpin = true, swayClock = 0, variant = 'adult', isXray = false;
    let isDragging = false, lastX = 0, lastY = 0;

    function syncImage() {
      const n = ((targetYaw % 360) + 540) % 360 - 180;
      if (Math.abs(n) > 90) img.src = getTextureSource('adultBack');
      else if (isXray) img.src = getTextureSource('internalFront');
      else if (variant === 'child') img.src = getTextureSource('childFront');
      else img.src = getTextureSource('adultFront');
    }

    stage.addEventListener('mousedown', (e) => { isDragging = true; lastX = e.clientX; lastY = e.clientY; });
    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      baseYaw += (e.clientX - lastX) * 0.45;
      targetPitch = Math.max(-18, Math.min(22, targetPitch - (e.clientY - lastY) * 0.25));
      lastX = e.clientX; lastY = e.clientY; targetYaw = baseYaw; syncImage();
    });
    window.addEventListener('mouseup', () => { isDragging = false; });

    window.toggle3DSpin = () => { autoSpin = !autoSpin; document.getElementById('v3d-spin-btn')?.classList.toggle('active', autoSpin); };
    window.reset3DView = () => { baseYaw = 0; targetYaw = 0; targetPitch = 2; zoom = 1; swayClock = 0; autoSpin = true; syncImage(); };
    window.set3DVariant = (v) => { variant = v === 'child' ? 'child' : 'adult'; scale = variant === 'child' ? 0.86 : 1; syncImage(); };
    window.set3DMode = (m) => { isXray = m === 'xray'; syncImage(); };
    window.set3DAngle = (a) => {
      autoSpin = false;
      baseYaw = a === 'front' ? 0 : a === 'side' ? 35 : a === 'back' ? 180 : -28;
      targetPitch = a === 'iso' ? 12 : 2;
      targetYaw = baseYaw; syncImage();
    };

    (function tick() {
      requestAnimationFrame(tick);
      if (autoSpin && !isDragging) { swayClock += 0.025; targetYaw = baseYaw + Math.sin(swayClock) * 28; }
      const n = ((targetYaw % 360) + 540) % 360 - 180;
      const vy = Math.abs(n) > 90 ? (n > 0 ? n - 180 : n + 180) : n;
      img.style.transform = `scale(${(scale * zoom).toFixed(3)}) rotateY(${vy.toFixed(1)}deg) rotateX(${targetPitch.toFixed(1)}deg)`;
    })();
  }

  if (typeof window.THREE === 'undefined') {
    renderInteractiveFallback();
    return;
  }

  const THREE = window.THREE;

  const isMobileGPU = window.innerWidth < 768 || Boolean(window.matchMedia?.('(pointer: coarse)').matches);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: !isMobileGPU, alpha: true, powerPreference: 'default' });
  } catch (err) {
    renderInteractiveFallback();
    return;
  }

  renderer.setPixelRatio(isMobileGPU ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(stage.clientWidth || 560, stage.clientHeight || 430);
  renderer.outputEncoding = THREE.sRGBEncoding;
  stage.insertBefore(renderer.domElement, stage.firstChild);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, (stage.clientWidth || 560) / (stage.clientHeight || 430), 0.1, 100);
  camera.position.set(0, 0.25, 5.45);

  // Studio 3-point lighting for solid 3D anatomical form
  scene.add(new THREE.AmbientLight(0xffffff, 0.62));

  const keyLight = new THREE.DirectionalLight(0xfff7ed, 0.72);
  keyLight.position.set(3.2, 4.5, 4.8);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.36);
  fillLight.position.set(-3.5, 2.0, 2.5);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xfde68a, 0.42);
  rimLight.position.set(-1.5, 3.0, -4.5);
  scene.add(rimLight);

  // =========================================================================
  // PROCEDURAL TEXTURES (BATIK BANYUMASAN VEST, BLANGKON, REAL PHOTO FACE)
  // =========================================================================
  function drawBatikMotif(ctx, x, y, w, h, palette) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    ctx.fillStyle = palette.base;
    ctx.fillRect(x, y, w, h);

    const step = 22;
    for (let gy = y - step; gy < y + h + step; gy += step) {
      for (let gx = x - step; gx < x + w + step; gx += step) {
        const cx = gx + (((Math.round(gy / step)) % 2) * step * 0.5);
        const cy = gy;
        ctx.strokeStyle = palette.accent1;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(cx, cy, 7.5, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = palette.accent2;
        ctx.beginPath();
        ctx.arc(cx, cy, 2.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = palette.accent1;
        for (let a = 0; a < 4; a++) {
          const ang = a * Math.PI * 0.5 + Math.PI * 0.25;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ang) * 7.5, cy + Math.sin(ang) * 7.5, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  function createVestCanvasTexture() {
    const W = 1024;
    const H = 1024;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // Deep Navy Drill Base
    ctx.fillStyle = '#141e3d';
    ctx.fillRect(0, 0, W, H);

    // Subtle fabric weave texture
    ctx.fillStyle = 'rgba(255,255,255,0.025)';
    for (let i = 0; i < H; i += 4) ctx.fillRect(0, i, W, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    for (let i = 0; i < W; i += 6) ctx.fillRect(i, 0, 1, H);

    const batikBlue = { base: '#0f2857', accent1: '#e0f2fe', accent2: '#60a5fa' };

    // Top Collar Batik Band
    drawBatikMotif(ctx, 0, 0, W, 56, batikBlue);

    // Bottom Hem Batik Band
    drawBatikMotif(ctx, 0, H - 92, W, 92, batikBlue);

    // Left & Right Armhole Batik Trims (centered at u=0.245 and u=0.755, upper half)
    drawBatikMotif(ctx, Math.round(W * 0.205), 32, 82, 340, batikBlue);
    drawBatikMotif(ctx, Math.round(W * 0.715), 32, 82, 340, batikBlue);

    // Front Placket & 3 Blue Buttons (u=0.5 => x=512)
    ctx.fillStyle = '#101834';
    ctx.fillRect(W * 0.5 - 22, 54, 44, 370);
    ctx.strokeStyle = 'rgba(148,163,184,0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(W * 0.5 - 22, 54, 44, 370);

    [115, 235, 360].forEach((by) => {
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath();
      ctx.arc(W * 0.5, by, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    // Cut out arched Front Abdominal Window (u=0.395..0.605, bottom to y=435)
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.moveTo(W * 0.395, H);
    ctx.lineTo(W * 0.405, 545);
    ctx.quadraticCurveTo(W * 0.5, 415, W * 0.595, 545);
    ctx.lineTo(W * 0.605, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Clean stitched navy border around abdominal cutout
    ctx.strokeStyle = '#0b132b';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(W * 0.395, H);
    ctx.lineTo(W * 0.405, 545);
    ctx.quadraticCurveTo(W * 0.5, 415, W * 0.595, 545);
    ctx.lineTo(W * 0.605, H);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    return tex;
  }

  function createBlangkonTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    drawBatikMotif(ctx, 0, 0, 512, 256, { base: '#1a1512', accent1: '#d49b35', accent2: '#fef3c7' });
    // Diagonal traditional fold lines
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 140 + i * 24);
      ctx.quadraticCurveTo(256, 80 + i * 22, 512, 140 + i * 24);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // Head Canvas Texture: blends real ROMTERA face photo seamlessly onto full 3D head
  const headCanvas = document.createElement('canvas');
  headCanvas.width = 1024;
  headCanvas.height = 512;
  const headCtx = headCanvas.getContext('2d');
  const headTexture = new THREE.CanvasTexture(headCanvas);
  headTexture.encoding = THREE.sRGBEncoding;
  headTexture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());

  function paintBaseSkinHead() {
    const grad = headCtx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#f3cab4');
    grad.addColorStop(0.55, '#ebc0a9');
    grad.addColorStop(1, '#dba98e');
    headCtx.fillStyle = grad;
    headCtx.fillRect(0, 0, 1024, 512);
  }
  paintBaseSkinHead();

  const loadedImages = {};
  function preloadPhoto(key) {
    const img = new Image();
    const src = getTextureSource(key);
    if (!src.startsWith('data:')) img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedImages[key] = img;
      refreshHeadTexture();
    };
    img.src = src;
  }
  preloadPhoto('adultFront');
  preloadPhoto('childFront');

  function refreshHeadTexture() {
    paintBaseSkinHead();
    const key = currentVariant === 'child' ? 'childFront' : 'adultFront';
    const img = loadedImages[key];
    if (img) {
      // Crop just the clean inner face (forehead -> chin) aligned to 3D nose (y=-0.04) & mouth (y=-0.12)
      const crop = currentVariant === 'child'
        ? { sx: 266, sy: 192, sw: 108, sh: 86, dx: 416, dy: 184, dw: 192, dh: 216 }
        : { sx: 264, sy: 72, sw: 112, sh: 120, dx: 414, dy: 150, dw: 196, dh: 256 };

      const tmp = document.createElement('canvas');
      tmp.width = crop.dw;
      tmp.height = crop.dh;
      const tctx = tmp.getContext('2d');
      tctx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, crop.dw, crop.dh);

      // Elliptical soft feather mask so the photo blends seamlessly onto the 3D head
      tctx.globalCompositeOperation = 'destination-in';
      const rad = tctx.createRadialGradient(
        crop.dw * 0.5, crop.dh * 0.52, crop.dw * 0.24,
        crop.dw * 0.5, crop.dh * 0.52, crop.dw * 0.52
      );
      rad.addColorStop(0, 'rgba(0,0,0,1)');
      rad.addColorStop(0.7, 'rgba(0,0,0,0.92)');
      rad.addColorStop(1, 'rgba(0,0,0,0)');
      tctx.fillStyle = rad;
      tctx.fillRect(0, 0, crop.dw, crop.dh);

      headCtx.drawImage(tmp, crop.dx, crop.dy);
    }
    headTexture.needsUpdate = true;
    renderer.render(scene, camera);
  }

  // =========================================================================
  // WATERTIGHT PARAMETRIC 3D ANATOMICAL GEOMETRY BUILDERS
  // Convention: u=0.5 is Front (+Z), u=0/1 is Back (-Z), u=0.25 is -X, u=0.75 is +X
  // =========================================================================
  function buildLoftedMesh(ySlices, radialSegs, profileFn, capTop, capBottom) {
    const rows = ySlices.length;
    const cols = radialSegs + 1;
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let r = 0; r < rows; r++) {
      const v = r / (rows - 1);
      const y = ySlices[r];
      for (let c = 0; c <= radialSegs; c++) {
        const u = c / radialSegs;
        const theta = u * Math.PI * 2;
        const pt = profileFn(y, v, theta, u);
        positions.push(pt.x, pt.y, pt.z);
        uvs.push(u, v);
      }
    }

    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < radialSegs; c++) {
        const a = r * cols + c;
        const b = a + 1;
        const d = (r + 1) * cols + c;
        const e = d + 1;
        indices.push(a, b, d);
        indices.push(b, e, d);
      }
    }

    if (capBottom) {
      const centerIdx = positions.length / 3;
      positions.push(0, ySlices[0], 0);
      uvs.push(0.5, 0);
      for (let c = 0; c < radialSegs; c++) {
        indices.push(centerIdx, c + 1, c);
      }
    }
    if (capTop) {
      const topRowStart = (rows - 1) * cols;
      const centerIdx = positions.length / 3;
      positions.push(0, ySlices[rows - 1], 0);
      uvs.push(0.5, 1);
      for (let c = 0; c < radialSegs; c++) {
        indices.push(centerIdx, topRowStart + c, topRowStart + c + 1);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  function lerp(a, b, t) {
    return a + (b - a) * Math.max(0, Math.min(1, t));
  }
  function smoothstep(e0, e1, x) {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  }

  function torsoRadiusAt(y, offset) {
    // Smooth anatomical torso dimensions from waist (-1.18) up to neck base (+0.58)
    let rx, rz, zShift = 0;
    if (y < -0.75) {
      const t = smoothstep(-1.18, -0.75, y);
      rx = lerp(0.49, 0.45, t);
      rz = lerp(0.30, 0.28, t);
    } else if (y < -0.10) {
      const t = smoothstep(-0.75, -0.10, y);
      rx = lerp(0.45, 0.54, t);
      rz = lerp(0.28, 0.34, t);
    } else if (y < 0.28) {
      const t = smoothstep(-0.10, 0.28, y);
      rx = lerp(0.54, 0.61, t);
      rz = lerp(0.34, 0.35, t);
      zShift = lerp(0.0, 0.02, t);
    } else if (y < 0.46) {
      const t = smoothstep(0.28, 0.46, y);
      rx = lerp(0.61, 0.52, t);
      rz = lerp(0.35, 0.27, t);
      zShift = lerp(0.02, 0.0, t);
    } else {
      const t = smoothstep(0.46, 0.58, y);
      rx = lerp(0.52, 0.21, t);
      rz = lerp(0.27, 0.20, t);
    }
    return { rx: rx + offset, rz: rz + offset, zShift };
  }

  function createTorsoProfile(offset) {
    return function (y, _v, theta) {
      const { rx, rz, zShift } = torsoRadiusAt(y, offset);
      const frontFactor = Math.max(0, -Math.cos(theta)); // +1 at front (+Z)
      const backFactor = Math.max(0, Math.cos(theta));   // +1 at back (-Z)
      const chestBulge = smoothstep(-0.15, 0.22, y) * (1 - smoothstep(0.28, 0.50, y)) * 0.035 * Math.pow(frontFactor, 1.4);
      const spineGroove = smoothstep(-0.8, 0.35, y) * 0.018 * Math.pow(backFactor, 4);
      return {
        x: -rx * Math.sin(theta),
        y,
        z: -(rz + chestBulge - spineGroove) * Math.cos(theta) + zShift
      };
    };
  }

  const sliceDetail = isMobileGPU ? 22 : 34;
  const radialDetail = isMobileGPU ? 32 : 48;

  const torsoSlices = [];
  for (let i = 0; i <= sliceDetail; i++) torsoSlices.push(-1.18 + (i / sliceDetail) * (0.58 - (-1.18)));

  const vestSlices = [];
  for (let i = 0; i <= sliceDetail; i++) vestSlices.push(-1.16 + (i / sliceDetail) * (0.50 - (-1.16)));

  // =========================================================================
  // SCENE ROOT & MATERIALS
  // =========================================================================
  const pedestalGroup = new THREE.Group();
  const baseDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(1.02, 1.12, 0.11, 48),
    new THREE.MeshStandardMaterial({ color: 0x0b162c, metalness: 0.45, roughness: 0.4 })
  );
  baseDisc.position.y = -1.26;
  pedestalGroup.add(baseDisc);

  const goldRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.02, 0.022, 14, 56),
    new THREE.MeshStandardMaterial({ color: 0xd49b35, metalness: 0.65, roughness: 0.28 })
  );
  goldRing.rotation.x = Math.PI / 2;
  goldRing.position.y = -1.20;
  pedestalGroup.add(goldRing);
  scene.add(pedestalGroup);

  const mannequinRoot = new THREE.Group();
  scene.add(mannequinRoot);

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xebc0a9,
    roughness: 0.56,
    metalness: 0.02
  });

  // 1. Solid Anatomical Torso
  const torsoMesh = new THREE.Mesh(
    buildLoftedMesh(torsoSlices, radialDetail, createTorsoProfile(0), true, true),
    skinMat
  );
  mannequinRoot.add(torsoMesh);

  // 2. Solid 3D Shoulder & Upper-Arm Stumps (Left & Right)
  function buildArmStump(sideSign) {
    const armGroup = new THREE.Group();
    const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.225, 28, 22), skinMat);
    deltoid.scale.set(0.95, 1.12, 0.92);
    armGroup.add(deltoid);

    const bicep = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.155, 0.30, 28), skinMat);
    bicep.position.set(sideSign * 0.04, -0.18, 0);
    bicep.rotation.z = sideSign * 0.16;
    armGroup.add(bicep);

    const armCap = new THREE.Mesh(new THREE.SphereGeometry(0.155, 24, 16), skinMat);
    armCap.scale.set(1, 0.45, 1);
    armCap.position.set(sideSign * 0.065, -0.33, 0);
    armGroup.add(armCap);

    armGroup.position.set(sideSign * 0.56, 0.27, -0.01);
    return armGroup;
  }
  mannequinRoot.add(buildArmStump(-1));
  mannequinRoot.add(buildArmStump(1));

  // 3. Solid 3D Neck + Internal Trachea LED Chamber + Acrylic Window
  const neckGroup = new THREE.Group();
  mannequinRoot.add(neckGroup);

  // Back & full neck core (recessed slightly at front window height via separate rings)
  const neckSolid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.185, 0.21, 0.44, 36),
    skinMat
  );
  neckSolid.position.y = 0.74;
  neckGroup.add(neckSolid);

  // Dark recessed throat backing at front of neck
  const tracheaBacking = new THREE.Mesh(
    new THREE.CylinderGeometry(0.195, 0.205, 0.22, 24, 1, true, -0.68, 1.36),
    new THREE.MeshStandardMaterial({ color: 0x1e1b2e, roughness: 0.7, side: THREE.DoubleSide })
  );
  tracheaBacking.position.y = 0.71;
  neckGroup.add(tracheaBacking);

  // Internal Airway Tube & Obstruction Ball inside neck
  const tracheaTubeMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0x000000,
    emissiveIntensity: 0,
    transparent: true,
    opacity: 0.75,
    roughness: 0.2
  });
  const tracheaTube = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.20, 20), tracheaTubeMat);
  tracheaTube.position.set(0, 0.71, 0.165);
  neckGroup.add(tracheaTube);

  const neckObstructionBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 })
  );
  neckObstructionBall.position.set(0, 0.72, 0.17);
  neckGroup.add(neckObstructionBall);

  // Glossy Clear Acrylic Trachea Window Collar wrapping front of neck (MeshStandardMaterial for mobile GPU speed)
  const acrylicWindowMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    emissive: 0x000000,
    emissiveIntensity: 0,
    transparent: true,
    opacity: 0.45,
    roughness: 0.15,
    metalness: 0.12,
    side: THREE.DoubleSide
  });
  const acrylicWindow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.208, 0.218, 0.23, 28, 1, true, -0.78, 1.56),
    acrylicWindowMat
  );
  acrylicWindow.position.y = 0.71;
  neckGroup.add(acrylicWindow);

  // 4. Sculpted 3D Head + Nose + Ears + Mapped Real Photo Face + Optional Child Blangkon
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.24;
  mannequinRoot.add(headGroup);

  const headSlices = [];
  for (let i = 0; i <= sliceDetail; i++) headSlices.push(-0.34 + (i / sliceDetail) * 0.72);

  function headProfile(y, v, theta) {
    // Parametric anatomical head centered at y=0 (height -0.34..+0.38)
    const ny = (y - 0.02) / 0.36; // -1..+1
    const lat = Math.sqrt(Math.max(0.0001, 1 - ny * ny));
    let rx = 0.255 * lat;
    let rz = 0.285 * lat;

    // Slightly narrower jaw at bottom, fuller cranium at top-back
    const jawTaper = smoothstep(-0.32, 0.05, y);
    rx *= lerp(0.78, 1.0, jawTaper);

    const frontAmt = Math.max(0, -Math.cos(theta));
    const backAmt = Math.max(0, Math.cos(theta));

    // Chin protrusion
    const chin = Math.exp(-Math.pow((y + 0.23) / 0.07, 2)) * 0.032 * Math.pow(frontAmt, 2.5);
    // Sculpted 3D Nose bridge & tip
    const noseV = Math.exp(-Math.pow((y + 0.04) / 0.065, 2));
    const noseH = Math.pow(frontAmt, 14);
    const nose = noseV * noseH * 0.062;
    // Subtle brow ridge & cheekbones
    const brow = Math.exp(-Math.pow((y - 0.09) / 0.045, 2)) * 0.015 * Math.pow(frontAmt, 3);
    // Occiput (back of skull fullness)
    const occiput = smoothstep(-0.20, 0.12, y) * (1 - smoothstep(0.18, 0.36, y)) * 0.035 * Math.pow(backAmt, 1.5);

    const zFront = rz + chin + nose + brow;
    const zBack = rz + occiput;
    const zRadius = -Math.cos(theta) >= 0 ? zFront : zBack;

    return {
      x: -rx * Math.sin(theta),
      y,
      z: -zRadius * Math.cos(theta)
    };
  }

  const headMat = new THREE.MeshStandardMaterial({
    map: headTexture,
    roughness: 0.55,
    metalness: 0.02
  });
  const headMesh = new THREE.Mesh(buildLoftedMesh(headSlices, radialDetail, headProfile, true, true), headMat);
  headGroup.add(headMesh);

  // Sculpted 3D Ears on Left & Right of Head
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.068, 18, 16), skinMat);
    ear.scale.set(0.38, 1.15, 0.65);
    ear.position.set(side * 0.25, -0.02, -0.02);
    ear.rotation.y = side * 0.25;
    headGroup.add(ear);
  });

  // Mouth Airway Port Ring + Obstruction Ball Tip
  const mouthPort = new THREE.Mesh(
    new THREE.TorusGeometry(0.022, 0.006, 10, 20),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 })
  );
  mouthPort.position.set(0, -0.12, 0.258);
  headGroup.add(mouthPort);

  // Javanese Batik Blangkon (shown in Anak / Junior variant)
  const blangkonGroup = new THREE.Group();
  blangkonGroup.visible = false;
  const blangkonMat = new THREE.MeshStandardMaterial({
    map: createBlangkonTexture(),
    roughness: 0.65,
    metalness: 0.05
  });
  const blangkonCrown = new THREE.Mesh(new THREE.SphereGeometry(0.265, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.56), blangkonMat);
  blangkonCrown.scale.set(0.98, 0.92, 1.08);
  blangkonCrown.position.set(0, 0.14, -0.01);
  blangkonCrown.rotation.x = -0.14;
  blangkonGroup.add(blangkonCrown);

  const blangkonBand = new THREE.Mesh(new THREE.CylinderGeometry(0.262, 0.258, 0.10, 32), blangkonMat);
  blangkonBand.scale.set(0.98, 1, 1.08);
  blangkonBand.position.set(0, 0.16, -0.01);
  blangkonBand.rotation.x = -0.14;
  blangkonGroup.add(blangkonBand);

  // Traditional rear Mondolan knot
  const mondolan = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 14), blangkonMat);
  mondolan.scale.set(0.9, 1.1, 0.75);
  mondolan.position.set(0, 0.10, -0.28);
  blangkonGroup.add(mondolan);
  headGroup.add(blangkonGroup);

  // 5. Front Abdominal Thrust Pad, Switch & 3 Indicator LEDs (directly on torso)
  const abdomenGroup = new THREE.Group();
  mannequinRoot.add(abdomenGroup);

  // Circular Heimlich Thrust Pad
  const padRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.205, 0.205, 0.025, 36),
    new THREE.MeshStandardMaterial({ color: 0x3b2820, roughness: 0.7 })
  );
  padRim.rotation.x = Math.PI / 2;
  padRim.position.set(0, -0.45, 0.308);
  abdomenGroup.add(padRim);

  const padDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.188, 0.188, 0.032, 36),
    new THREE.MeshStandardMaterial({ color: 0xe6b69d, roughness: 0.55 })
  );
  padDisc.rotation.x = Math.PI / 2;
  padDisc.position.set(0, -0.45, 0.312);
  abdomenGroup.add(padDisc);

  // Rocker Switch
  const switchMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.048, 0.028),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.4 })
  );
  switchMesh.position.set(0, -0.73, 0.288);
  abdomenGroup.add(switchMesh);

  // 3 Indicator LEDs (Green - Red - Green)
  const ledSpecs = [
    { x: -0.145, color: 0x22c55e },
    { x: 0, color: 0xef4444 },
    { x: 0.145, color: 0x22c55e }
  ];
  const bellyLedMats = ledSpecs.map((spec) => {
    const mat = new THREE.MeshStandardMaterial({
      color: spec.color,
      emissive: spec.color,
      emissiveIntensity: 0.45,
      roughness: 0.25
    });
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 14, 14), mat);
    dot.position.set(spec.x, -0.92, 0.298);
    abdomenGroup.add(dot);
    return mat;
  });

  // 6. Rompi Batik Banyumasan (Closed 360° Vest Shell + 3D Back Webbing Harness)
  const vestGroup = new THREE.Group();
  mannequinRoot.add(vestGroup);

  const vestMat = new THREE.MeshStandardMaterial({
    map: createVestCanvasTexture(),
    alphaTest: 0.35,
    transparent: true,
    roughness: 0.72,
    metalness: 0.03,
    side: THREE.DoubleSide
  });

  const vestMesh = new THREE.Mesh(
    buildLoftedMesh(vestSlices, radialDetail, createTorsoProfile(0.026), false, false),
    vestMat
  );
  vestGroup.add(vestMesh);

  // 3D Back Harness Webbing Straps & Buckles (matching real back photo)
  const harnessGroup = new THREE.Group();
  const strapMat = new THREE.MeshStandardMaterial({ color: 0x15171e, roughness: 0.8 });
  const buckleMat = new THREE.MeshStandardMaterial({ color: 0x272a34, roughness: 0.45 });

  // Central back harness mounting plate
  const backPlate = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.20, 0.04), buckleMat);
  backPlate.position.set(0, 0.06, -0.368);
  harnessGroup.add(backPlate);

  // Upper horizontal wrap strap hugging back of vest
  const upperStrap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.56, 0.065, 32, 1, true, Math.PI * 0.62, Math.PI * 0.76),
    strapMat
  );
  upperStrap.scale.set(1.06, 1, 0.68);
  upperStrap.position.set(0, 0.04, 0.01);
  harnessGroup.add(upperStrap);

  // Twin vertical shoulder-to-waist straps
  [-0.12, 0.12].forEach((sx) => {
    const vStrap = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.96, 0.025), strapMat);
    vStrap.position.set(sx, -0.42, -0.355);
    vStrap.rotation.x = 0.055;
    harnessGroup.add(vStrap);
  });

  // Lower waist buckle & strap
  const waistBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.10, 0.045), buckleMat);
  waistBuckle.position.set(0, -0.68, -0.335);
  harnessGroup.add(waistBuckle);

  vestGroup.add(harnessGroup);

  // =========================================================================
  // INTERACTION, VARIANTS (DEWASA / ANAK) & MODES (ROMPI BATIK / TRAKEA LED)
  // =========================================================================
  let baseYaw = 0;
  let targetYaw = 0;
  let targetPitch = 0.04;
  let currentYaw = 0;
  let currentPitch = 0.04;
  let targetZoom = 5.45;
  let currentZoom = 5.45;
  let autoSpin = true;
  let swayClock = 0;
  let currentVariant = 'adult';
  let isXray = false;
  let targetScale = new THREE.Vector3(1, 1, 1);
  let targetRootY = 0;
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  let isVisible = true;

  function applyAppearanceState() {
    const isChild = currentVariant === 'child';
    targetScale.set(isChild ? 0.85 : 1, isChild ? 0.85 : 1, isChild ? 0.85 : 1);
    targetRootY = isChild ? -0.18 : 0;
    blangkonGroup.visible = isChild;
    switchMesh.material.color.setHex(isChild ? 0xb91c1c : 0x111827);

    vestGroup.visible = !isXray;
    if (isXray) {
      tracheaTubeMat.emissive.setHex(0xec4899);
      tracheaTubeMat.emissiveIntensity = 0.85;
      acrylicWindowMat.color.setHex(0xf472b6);
      acrylicWindowMat.emissive.setHex(0xdb2777);
      acrylicWindowMat.emissiveIntensity = 0.55;
      acrylicWindowMat.opacity = 0.62;
    } else {
      tracheaTubeMat.emissive.setHex(0x000000);
      tracheaTubeMat.emissiveIntensity = 0;
      acrylicWindowMat.color.setHex(0x94a3b8);
      acrylicWindowMat.emissive.setHex(0x000000);
      acrylicWindowMat.emissiveIntensity = 0;
      acrylicWindowMat.opacity = 0.45;
    }
    refreshHeadTexture();
  }

  function onPointerDown(x, y) {
    isDragging = true;
    lastX = x;
    lastY = y;
    stage.style.cursor = 'grabbing';
  }

  function onPointerMove(x, y) {
    if (!isDragging) return;
    const dx = x - lastX;
    const dy = y - lastY;
    lastX = x;
    lastY = y;
    baseYaw += dx * 0.011;
    targetYaw = baseYaw;
    targetPitch = Math.max(-0.42, Math.min(0.50, targetPitch + dy * 0.008));
  }

  function onPointerUp() {
    isDragging = false;
    stage.style.cursor = 'grab';
  }

  stage.addEventListener('mousedown', (e) => onPointerDown(e.clientX, e.clientY));
  window.addEventListener('mousemove', (e) => onPointerMove(e.clientX, e.clientY));
  window.addEventListener('mouseup', onPointerUp);

  stage.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches[0]) onPointerDown(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  stage.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches[0]) onPointerMove(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  stage.addEventListener('touchend', onPointerUp, { passive: true });

  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    targetZoom = Math.max(3.7, Math.min(7.2, targetZoom + e.deltaY * 0.003));
  }, { passive: false });

  function handleResize() {
    const w = stage.clientWidth || 560;
    const h = stage.clientHeight || 430;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', handleResize);

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      isVisible = Boolean(entries[0]?.isIntersecting);
    }, { threshold: 0.05 });
    io.observe(stage);
  }

  // Public Controls wired to produk.html buttons
  window.toggle3DSpin = function () {
    autoSpin = !autoSpin;
    const btn = document.getElementById('v3d-spin-btn');
    if (btn) btn.classList.toggle('active', autoSpin);
  };

  window.reset3DView = function () {
    baseYaw = 0;
    targetYaw = 0;
    targetPitch = 0.04;
    targetZoom = 5.45;
    swayClock = 0;
    autoSpin = true;
    const btn = document.getElementById('v3d-spin-btn');
    if (btn) btn.classList.add('active');
  };

  window.set3DVariant = function (variant) {
    currentVariant = variant === 'child' ? 'child' : 'adult';
    applyAppearanceState();

    const adultBtn = document.getElementById('v3d-size-adult');
    const childBtn = document.getElementById('v3d-size-child');
    if (adultBtn) adultBtn.classList.toggle('active', currentVariant === 'adult');
    if (childBtn) childBtn.classList.toggle('active', currentVariant === 'child');
  };

  window.set3DMode = function (mode) {
    isXray = mode === 'xray';
    applyAppearanceState();

    const vestBtn = document.getElementById('v3d-mode-vest');
    const xrayBtn = document.getElementById('v3d-mode-xray');
    if (vestBtn) vestBtn.classList.toggle('active', !isXray);
    if (xrayBtn) xrayBtn.classList.toggle('active', isXray);
  };

  window.set3DAngle = function (angle) {
    autoSpin = false;
    const spinBtn = document.getElementById('v3d-spin-btn');
    if (spinBtn) spinBtn.classList.remove('active');

    if (angle === 'front') { baseYaw = 0; targetPitch = 0.03; }
    else if (angle === 'side') { baseYaw = Math.PI * 0.48; targetPitch = 0.04; }
    else if (angle === 'back') { baseYaw = Math.PI; targetPitch = 0.04; }
    else { baseYaw = -0.58; targetPitch = 0.24; }
    targetYaw = baseYaw;
  };

  applyAppearanceState();

  function animate() {
    requestAnimationFrame(animate);
    if (!isVisible || document.hidden) return;

    if (autoSpin && !isDragging) {
      swayClock += 0.018;
      targetYaw = baseYaw + Math.sin(swayClock) * 0.65;
    }

    currentYaw += (targetYaw - currentYaw) * 0.1;
    currentPitch += (targetPitch - currentPitch) * 0.1;
    currentZoom += (targetZoom - currentZoom) * 0.1;

    mannequinRoot.rotation.y = currentYaw;
    mannequinRoot.rotation.x = currentPitch;
    mannequinRoot.scale.lerp(targetScale, 0.12);
    mannequinRoot.position.y += (targetRootY - mannequinRoot.position.y) * 0.12;
    pedestalGroup.rotation.y = currentYaw * 0.45;

    if (isXray) {
      const pulse = 0.55 + Math.abs(Math.sin(swayClock * 2.4)) * 0.65;
      tracheaTubeMat.emissiveIntensity = pulse;
      acrylicWindowMat.emissiveIntensity = 0.35 + pulse * 0.3;
      bellyLedMats[1].emissiveIntensity = 0.6 + pulse * 0.5;
    } else {
      bellyLedMats[1].emissiveIntensity = 0.45;
    }

    camera.position.z = currentZoom;
    camera.lookAt(0, 0.16, 0);
    renderer.render(scene, camera);
  }

  animate();
})();
