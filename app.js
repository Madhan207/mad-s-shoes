// MAD Architectural Footwear — Homepage AI Campaign Video Engine & Storefront Logic

const PRODUCTS = [
  {
    id: 'mad-01',
    code: 'SILHOUETTE // 01',
    name: 'MAD-01 OBSIDIAN',
    price: 340,
    tag: 'FLAGSHIP RUNNER',
    mass: '248g',
    edition: '250 PAIRS',
    image: 'assets/mad-obsidian.jpg',
    description:
      'Engineered matte-obsidian ballistic mesh fused to a sculpted 3K carbon-fiber midsole with a signature burnt-crimson propulsion spine.'
  },
  {
    id: 'mad-02',
    code: 'SILHOUETTE // 02',
    name: 'MAD-02 BASALT',
    price: 310,
    tag: 'MONOLITH COURT',
    mass: '312g',
    edition: '250 PAIRS',
    image: 'assets/mad-bone.jpg',
    description:
      'Bone-white technical knit and matte alabaster full-grain leather anchored onto a translucent ice-grey architectural cupsole.'
  },
  {
    id: 'mad-03',
    code: 'SILHOUETTE // 03',
    name: 'MAD-03 ATELIER',
    price: 420,
    tag: 'STUDIO EDITION',
    mass: '285g',
    edition: '100 PAIRS',
    image: 'assets/mad-atelier.jpg',
    description:
      'Hand-lasted dark suede and carbon-laminated heel counter straight from our prototype bench, individually numbered per mold.'
  }
];

const ANATOMY_LAYERS = {
  carbon: {
    code: 'SPEC // LAYER 01',
    badge: 'TORSION PLATE · 3K TWILL',
    title: 'Split Carbon Propulsion Plate',
    image: 'assets/mad-obsidian.jpg',
    desc: 'A dual-forked 3K aerospace carbon-fiber spine embedded directly beneath the midfoot delivers snappy forward energy return while keeping lateral landings planted on wet asphalt.',
    specs: [
      ['Tensile Modulus', '240 GPa'],
      ['Energy Return', '84.6%'],
      ['Heel-to-Toe Drop', '6.0 mm']
    ]
  },
  upper: {
    code: 'SPEC // LAYER 02',
    badge: 'BALLISTIC KNIT · 3D WEAVE',
    title: 'Zero-Seam Engineered Mesh',
    image: 'assets/mad-bone.jpg',
    desc: 'Variable-tension monofilament knit zones open for airflow over the toe box while locking down the midfoot without rigid plastic overlays.',
    specs: [
      ['Breathability Index', '92 CFM'],
      ['Abrasion Rating', '85,000 Cycles'],
      ['Hydrophobic Coating', 'PFC-Free DWR']
    ]
  },
  sole: {
    code: 'SPEC // LAYER 03',
    badge: 'ATELIER MOLD · DUAL DENSITY',
    title: 'Brutalist Basalt Outsole',
    image: 'assets/mad-atelier.jpg',
    desc: 'Nitrogen-infused core foam wrapped in high-durometer translucent rubber lugs for quiet heel strikes and surgical urban grip.',
    specs: [
      ['Durometer Outer', '64 Shore A'],
      ['Midsole Core', '42 Shore C'],
      ['Batch Tolerance', '±0.15 mm']
    ]
  }
};

// ================================
// 1. AI PRODUCT VIDEO FILM ENGINE
// ================================
const SCENES = [
  {
    src: 'assets/mad-obsidian.jpg',
    label: 'MAD-01 // CARBON PROPULSION',
    sub: '248G AEROSPACE WEAVE',
    zoomStart: 1.04,
    zoomEnd: 1.18,
    panX: -0.03,
    panY: -0.015,
    accent: 'rgba(217, 56, 41, 0.28)'
  },
  {
    src: 'assets/mad-bone.jpg',
    label: 'MAD-02 // BASALT MONOLITH',
    sub: 'ALABASTER LEATHER & ICE CUPSOLE',
    zoomStart: 1.15,
    zoomEnd: 1.03,
    panX: 0.025,
    panY: 0.012,
    accent: 'rgba(244, 241, 234, 0.18)'
  },
  {
    src: 'assets/mad-atelier.jpg',
    label: 'MAD-03 // ATELIER PROTOTYPE',
    sub: 'HAND-LASTED IN MILAN & TOKYO',
    zoomStart: 1.06,
    zoomEnd: 1.2,
    panX: 0.02,
    panY: -0.02,
    accent: 'rgba(217, 138, 41, 0.22)'
  }
];

const canvas = document.getElementById('heroVideoCanvas');
const ctx = canvas.getContext('2d');
const togglePlayBtn = document.getElementById('togglePlayBtn');
const playIcon = document.getElementById('playIcon');
const playLabel = document.getElementById('playLabel');
const timecodeEl = document.getElementById('sceneTimecode');
const chapterBtns = Array.from(document.querySelectorAll('.chapter-btn'));
const progressBars = Array.from(document.querySelectorAll('.chapter-progress i'));

const SCENE_DURATION = 5500; // 5.5s per AI campaign shot
let isPlaying = true;
let activeScene = 0;
let sceneElapsed = 0;
let lastFrameTime = performance.now();
let pointerX = 0;
let pointerY = 0;

// Preload scene images
const loadedImages = SCENES.map((scene) => {
  const img = new Image();
  img.src = scene.src;
  return img;
});

// Subtle floating studio dust particles
const particles = Array.from({ length: 34 }, () => ({
  x: Math.random(),
  y: Math.random(),
  r: 0.8 + Math.random() * 1.8,
  vx: (Math.random() - 0.5) * 0.00018,
  vy: -0.00008 - Math.random() * 0.00022,
  alpha: 0.12 + Math.random() * 0.35
}));

function drawCoverImage(img, zoom, offsetX, offsetY, alpha = 1) {
  if (!img || !img.complete || !img.naturalWidth) return;
  const cw = canvas.width;
  const ch = canvas.height;
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const canvasRatio = cw / ch;

  let drawW, drawH;
  if (canvasRatio > imgRatio) {
    drawW = cw * zoom;
    drawH = drawW / imgRatio;
  } else {
    drawH = ch * zoom;
    drawW = drawH * imgRatio;
  }

  const dx = (cw - drawW) / 2 + offsetX * cw;
  const dy = (ch - drawH) / 2 + offsetY * ch;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, dx, dy, drawW, drawH);
  ctx.restore();
}

function easeInOutSine(t) {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

function renderVideoFrame(now) {
  const dt = Math.min(now - lastFrameTime, 100);
  lastFrameTime = now;

  if (isPlaying) {
    sceneElapsed += dt;
    if (sceneElapsed >= SCENE_DURATION) {
      sceneElapsed = 0;
      activeScene = (activeScene + 1) % SCENES.length;
      syncChapterUI();
    }
  }

  const t = Math.min(sceneElapsed / SCENE_DURATION, 1);
  const eased = easeInOutSine(t);
  const scene = SCENES[activeScene];
  const nextIndex = (activeScene + 1) % SCENES.length;
  const nextScene = SCENES[nextIndex];

  ctx.fillStyle = '#070709';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Camera drift + subtle cursor parallax
  const zoom = scene.zoomStart + (scene.zoomEnd - scene.zoomStart) * eased;
  const ox = scene.panX * eased + pointerX * 0.014;
  const oy = scene.panY * eased + pointerY * 0.014;

  drawCoverImage(loadedImages[activeScene], zoom, ox, oy, 1);

  // Smooth crossfade during final 16% of scene
  if (t > 0.84) {
    const fade = (t - 0.84) / 0.16;
    drawCoverImage(
      loadedImages[nextIndex],
      nextScene.zoomStart,
      pointerX * 0.014,
      pointerY * 0.014,
      fade
    );
  }

  // Dynamic studio rim-light sweep
  const sweepX = canvas.width * (0.2 + 0.65 * eased);
  const grad = ctx.createRadialGradient(sweepX, canvas.height * 0.42, 40, sweepX, canvas.height * 0.42, 760);
  grad.addColorStop(0, scene.accent);
  grad.addColorStop(1, 'rgba(7, 7, 9, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Studio micro-dust motes
  for (const p of particles) {
    if (isPlaying) {
      p.x = (p.x + p.vx + 1) % 1;
      p.y = (p.y + p.vy + 1) % 1;
    }
    ctx.fillStyle = `rgba(244, 241, 234, ${p.alpha})`;
    ctx.beginPath();
    ctx.arc(p.x * canvas.width, p.y * canvas.height, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp right-side film slate watermark inside frame
  ctx.save();
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(244, 241, 234, 0.72)';
  ctx.textAlign = 'right';
  ctx.fillText(scene.label, canvas.width - 54, 118);
  ctx.font = '400 13px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(244, 241, 234, 0.48)';
  ctx.fillText(scene.sub, canvas.width - 54, 142);
  ctx.restore();

  // Update progress bars & timecode
  progressBars.forEach((bar, i) => {
    if (i === activeScene) {
      bar.style.width = `${(t * 100).toFixed(1)}%`;
    } else {
      bar.style.width = i < activeScene ? '100%' : '0%';
    }
  });

  const totalSec = (activeScene * SCENE_DURATION + sceneElapsed) / 1000;
  const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const secs = String(Math.floor(totalSec % 60)).padStart(2, '0');
  const frames = String(Math.floor((totalSec % 1) * 24)).padStart(2, '0');
  timecodeEl.textContent = `00:${mins}:${secs}:${frames}`;

  requestAnimationFrame(renderVideoFrame);
}

function syncChapterUI() {
  chapterBtns.forEach((btn, idx) => {
    btn.classList.toggle('is-active', idx === activeScene);
  });
}

chapterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    activeScene = Number(btn.dataset.scene);
    sceneElapsed = 0;
    syncChapterUI();
  });
});

togglePlayBtn.addEventListener('click', () => {
  isPlaying = !isPlaying;
  playIcon.textContent = isPlaying ? '❚❚' : '▶';
  playLabel.textContent = isPlaying ? 'Pause Film' : 'Play Film';
});

document.getElementById('heroStage').addEventListener('pointermove', (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
  pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
});

// Subtle Web Audio ambient drone toggle
let audioCtx = null;
let osc = null;
let gainNode = null;
let audioOn = false;
const toggleAudioBtn = document.getElementById('toggleAudioBtn');
const audioLabel = document.getElementById('audioLabel');

toggleAudioBtn.addEventListener('click', () => {
  if (!audioOn) {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    osc = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    gainNode = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = 55; // Deep A1 cinema sub-drone
    filter.type = 'lowpass';
    filter.frequency.value = 140;
    gainNode.gain.value = 0.04;
    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    osc.start();
    audioOn = true;
    audioLabel.textContent = 'Sound On';
  } else {
    if (osc) {
      osc.stop();
      osc.disconnect();
      osc = null;
    }
    audioOn = false;
    audioLabel.textContent = 'Sound Off';
  }
});

requestAnimationFrame(renderVideoFrame);

// ================================
// 2. PRODUCT CATALOG & MODAL
// ================================
const productGrid = document.getElementById('productGrid');
const modal = document.getElementById('productModal');
const modalImg = document.getElementById('modalImg');
const modalCode = document.getElementById('modalCode');
const modalTitle = document.getElementById('modalTitle');
const modalPrice = document.getElementById('modalPrice');
const modalDesc = document.getElementById('modalDesc');
const reservePairBtn = document.getElementById('reservePairBtn');
let currentProduct = null;
let selectedSize = '42';

function renderProducts() {
  productGrid.innerHTML = PRODUCTS.map(
    (p) => `
    <article class="product-card">
      <div class="product-media">
        <img src="${p.image}" alt="${p.name}" loading="lazy" />
        <span class="product-tag mono">${p.tag}</span>
      </div>
      <div class="product-body">
        <div class="product-top">
          <h3>${p.name}</h3>
          <span class="price">$${p.price}</span>
        </div>
        <p class="product-desc">${p.description}</p>
        <div class="product-meta-row mono">
          <span>MASS ${p.mass}</span>
          <span>RUN ${p.edition}</span>
        </div>
        <button class="card-btn" data-id="${p.id}" type="button">Inspect &amp; Reserve</button>
      </div>
    </article>
  `
  ).join('');

  productGrid.querySelectorAll('.card-btn').forEach((btn) => {
    btn.addEventListener('click', () => openProductModal(btn.dataset.id));
  });
}

function openProductModal(id) {
  currentProduct = PRODUCTS.find((p) => p.id === id);
  if (!currentProduct) return;
  modalImg.src = currentProduct.image;
  modalImg.alt = currentProduct.name;
  modalCode.textContent = currentProduct.code;
  modalTitle.textContent = currentProduct.name;
  modalPrice.textContent = `$${currentProduct.price}`;
  modalDesc.textContent = currentProduct.description;
  modal.hidden = false;
}

document.getElementById('closeModalBtn').addEventListener('click', () => {
  modal.hidden = true;
});

modal.addEventListener('click', (e) => {
  if (e.target === modal) modal.hidden = true;
});

document.getElementById('sizeGrid').addEventListener('click', (e) => {
  const btn = e.target.closest('.size-btn');
  if (!btn) return;
  selectedSize = btn.dataset.size;
  document.querySelectorAll('.size-btn').forEach((b) => b.classList.toggle('is-selected', b === btn));
});

// ================================
// 3. ALLOCATION BAG DRAWER
// ================================
const bag = [];
const bagDrawer = document.getElementById('bagDrawer');
const bagCount = document.getElementById('bagCount');
const bagItems = document.getElementById('bagItems');
const bagTotal = document.getElementById('bagTotal');
const bagFeedback = document.getElementById('bagFeedback');

function renderBag() {
  bagCount.textContent = String(bag.length);
  if (bag.length === 0) {
    bagItems.innerHTML = '<p class="muted">No pairs reserved yet. Select a silhouette from the Drop 01 collection.</p>';
    bagTotal.textContent = '$0';
    return;
  }

  bagItems.innerHTML = bag
    .map(
      (item, idx) => `
      <div class="bag-item">
        <img src="${item.image}" alt="${item.name}" />
        <div class="bag-item-info">
          <strong>${item.name}</strong>
          <small class="mono">EU ${item.size} · $${item.price}</small>
        </div>
        <button class="remove-btn mono" data-remove="${idx}" type="button" aria-label="Remove item">✕</button>
      </div>
    `
    )
    .join('');

  const total = bag.reduce((sum, item) => sum + item.price, 0);
  bagTotal.textContent = `$${total}`;

  bagItems.querySelectorAll('[data-remove]').forEach((btn) => {
    btn.addEventListener('click', () => {
      bag.splice(Number(btn.dataset.remove), 1);
      renderBag();
    });
  });
}

reservePairBtn.addEventListener('click', () => {
  if (!currentProduct) return;
  bag.push({ ...currentProduct, size: selectedSize });
  renderBag();
  modal.hidden = true;
  bagDrawer.hidden = false;
  bagFeedback.textContent = '';
});

document.getElementById('openBagBtn').addEventListener('click', () => {
  bagDrawer.hidden = false;
});

document.getElementById('closeBagBtn').addEventListener('click', () => {
  bagDrawer.hidden = true;
});

bagDrawer.addEventListener('click', (e) => {
  if (e.target === bagDrawer) bagDrawer.hidden = true;
});

document.getElementById('checkoutBtn').addEventListener('click', () => {
  if (bag.length === 0) {
    bagFeedback.textContent = 'Add at least one silhouette first.';
    return;
  }
  const code = `MAD-${Math.floor(1000 + Math.random() * 9000)}`;
  bagFeedback.textContent = `Hold confirmed (${code}). Atelier dispatch link ready.`;
});

// ================================
// 4. ENGINEERING ANATOMY TABS
// ================================
const anatomyImg = document.getElementById('anatomyImage');
const anatomyBadge = document.getElementById('anatomyBadge');
const anatomyTitle = document.getElementById('anatomyTitle');
const anatomyDesc = document.getElementById('anatomyDesc');
const anatomySpecs = document.getElementById('anatomySpecs');
const detailCode = document.querySelector('.detail-code');

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const layer = ANATOMY_LAYERS[btn.dataset.layer];
    if (!layer) return;
    document.querySelectorAll('.tab-btn').forEach((b) => {
      b.classList.toggle('is-active', b === btn);
      b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
    });
    anatomyImg.src = layer.image;
    anatomyBadge.textContent = layer.badge;
    detailCode.textContent = layer.code;
    anatomyTitle.textContent = layer.title;
    anatomyDesc.textContent = layer.desc;
    anatomySpecs.innerHTML = layer.specs
      .map(([k, v]) => `<li><span>${k}</span><strong>${v}</strong></li>`)
      .join('');
  });
});

// ================================
// 5. PRIVATE DROP FORM & SHORTCUTS
// ================================
document.getElementById('openAllocationBtn').addEventListener('click', () => {
  document.getElementById('drop').scrollIntoView({ behavior: 'smooth' });
  document.getElementById('dropEmail').focus();
});

document.getElementById('dropForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('dropEmail').value.trim();
  const model = document.getElementById('dropModel').value;
  document.getElementById('dropFeedback').textContent = `Priority pass queued for ${email} (${model}).`;
  e.target.reset();
});

renderProducts();
renderBag();
