import * as THREE from 'three';

        // ─── VIDEO MASK CANVAS ───────────────────────────────────────────────────────
        (function setupVideoMask() {
            const canvas = document.getElementById('hero-mask-canvas');
            const ctx = canvas.getContext('2d');

            // Use a gradient-animated canvas as video stand-in (no cors issues)
            let maskW, maskH;

            function sizeCanvas() {
                const vw = window.innerWidth;
                maskW = Math.min(vw * 0.88, 1100);
                maskH = maskW * 0.22;
                canvas.width = maskW;
                canvas.height = maskH;
                canvas.style.width = maskW + 'px';
                canvas.style.height = maskH + 'px';
            }
            sizeCanvas();
            window.addEventListener('resize', sizeCanvas);

            let hue = 215;
            let animFrame;

            function draw(ts) {
                animFrame = requestAnimationFrame(draw);
                hue = (hue + 0.15) % 360;
                ctx.clearRect(0, 0, maskW, maskH);

                // Draw animated "lab video" gradient background
                const grad = ctx.createLinearGradient(0, 0, maskW, maskH);
                grad.addColorStop(0, `hsl(${hue}, 70%, 14%)`);
                grad.addColorStop(0.25, `hsl(${(hue + 20) % 360}, 65%, 22%)`);
                grad.addColorStop(0.5, `hsl(${(hue + 50) % 360}, 60%, 28%)`);
                grad.addColorStop(0.75, `hsl(${(hue + 30) % 360}, 70%, 18%)`);
                grad.addColorStop(1, `hsl(${(hue + 10) % 360}, 65%, 12%)`);

                // Composite: draw text, then fill only inside letterforms
                ctx.save();
                ctx.font = `900 ${maskH * 0.9}px Inter, sans-serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';

                // Clip to text shape
                ctx.beginPath();
                // We use globalCompositeOperation trick
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, maskW, maskH);

                // Overlay scanlines
                for (let y = 0; y < maskH; y += 3) {
                    ctx.fillStyle = 'rgba(0,0,0,0.12)';
                    ctx.fillRect(0, y, maskW, 1);
                }

                // Draw moving highlight
                const t = ts / 1000;
                const hx = ((Math.sin(t * 0.4) * 0.5 + 0.5) * maskW);
                const hGrad = ctx.createRadialGradient(hx, maskH * 0.3, 0, hx, maskH * 0.3, maskH * 0.7);
                hGrad.addColorStop(0, 'rgba(255,255,255,0.25)');
                hGrad.addColorStop(1, 'rgba(255,255,255,0)');
                ctx.fillStyle = hGrad;
                ctx.fillRect(0, 0, maskW, maskH);

                ctx.restore();

                // Use destination-in to mask to text
                ctx.save();
                ctx.globalCompositeOperation = 'destination-in';
                ctx.font = `900 ${maskH * 0.88}px Inter, sans-serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = 'rgba(255,255,255,1)';
                ctx.fillText('BIOVUS', maskW / 2, maskH / 2 + maskH * 0.04);
                ctx.restore();
            }

            requestAnimationFrame(draw);

            // Resize amber SVG to match canvas
            function syncSVG() {
                const svg = document.getElementById('amber-svg');
                if (!svg) return;
                svg.setAttribute('width', maskW);
                svg.setAttribute('height', maskH);
                svg.setAttribute('viewBox', `0 0 ${maskW} ${maskH}`);
                const textEl = svg.querySelector('text');
                if (textEl) {
                    textEl.setAttribute('font-size', maskH * 0.88);
                    textEl.setAttribute('y', '88%');
                }
            }
            syncSVG();
            window.addEventListener('resize', syncSVG);
        })();


        // ─── THREE.JS PARTICLE SYSTEM ────────────────────────────────────────────────
        const canvas3 = document.getElementById('three-canvas');
        const renderer = new THREE.WebGLRenderer({ canvas: canvas3, antialias: true, alpha: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.2;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.set(0, 0, 5);

        const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
        scene.add(ambientLight);
        const sunLight = new THREE.DirectionalLight(0xffffff, 1.5);
        sunLight.position.set(5, 3, 5);
        scene.add(sunLight);

        // ─── PARTICLE COUNT & SETUP ──────────────────────────────────────────────────
        const PARTICLE_COUNT = 4200;

        // Base positions: random cloud
        const posA = new Float32Array(PARTICLE_COUNT * 3); // cloud
        const posB = new Float32Array(PARTICLE_COUNT * 3); // double helix
        const posC = new Float32Array(PARTICLE_COUNT * 3); // beaker
        const posD = new Float32Array(PARTICLE_COUNT * 3); // sphere/earth

        function randomSpherePoint(r) {
            const u = Math.random(), v = Math.random();
            const theta = 2 * Math.PI * u;
            const phi = Math.acos(2 * v - 1);
            return [
                r * Math.sin(phi) * Math.cos(theta),
                r * Math.sin(phi) * Math.sin(theta),
                r * Math.cos(phi)
            ];
        }

        // Stage A — ambient cloud
        for (let i = 0; i < PARTICLE_COUNT; i++) {
            const p = randomSpherePoint(3.5 + Math.random() * 1.5);
            posA[i * 3] = p[0];
            posA[i * 3 + 1] = p[1];
            posA[i * 3 + 2] = p[2];
        }

        // Stage B — double helix
        for (let i = 0; i < PARTICLE_COUNT; i++) {
            const t = (i / PARTICLE_COUNT) * Math.PI * 12;
            const strand = i % 2;
            const offset = strand * Math.PI;
            const r = 0.8;
            const noise = (Math.random() - 0.5) * 0.18;
            posB[i * 3] = Math.cos(t + offset) * r + noise;
            posB[i * 3 + 1] = (i / PARTICLE_COUNT) * 6 - 3 + noise * 0.5;
            posB[i * 3 + 2] = Math.sin(t + offset) * r + noise;
        }

        // Stage C — benzene ring (hexagon shape)
        for (let i = 0; i < PARTICLE_COUNT; i++) {
            const frac = i / PARTICLE_COUNT;
            let x, y, z;
            if (frac < 0.75) {
                // Hexagon perimeter / frame
                // Group particles into 6 segments
                const seg = Math.floor(Math.random() * 6);
                const t = Math.random();
                const angle1 = seg * Math.PI / 3;
                const angle2 = (seg + 1) * Math.PI / 3;
                const r = 2.0;
                const x1 = Math.cos(angle1) * r;
                const z1 = Math.sin(angle1) * r;
                const x2 = Math.cos(angle2) * r;
                const z2 = Math.sin(angle2) * r;
                
                // Interpolate along the edge
                x = x1 + t * (x2 - x1);
                y = (Math.random() - 0.5) * 0.5; // slight vertical thickness
                z = z1 + t * (z2 - z1);
                
                // Add tiny offset for organic look
                x += (Math.random() - 0.5) * 0.15;
                z += (Math.random() - 0.5) * 0.15;
            } else {
                // Inner ring for aromaticity (delocalized ring)
                const angle = Math.random() * Math.PI * 2;
                const r = 1.3 + (Math.random() - 0.5) * 0.2;
                x = Math.cos(angle) * r;
                y = (Math.random() - 0.5) * 0.3;
                z = Math.sin(angle) * r;
            }
            
            // Reorient the benzene ring to face the camera (top view)
            const tilt = Math.PI * 0.5;
            const y_temp = y * Math.cos(tilt) - z * Math.sin(tilt);
            const z_temp = y * Math.sin(tilt) + z * Math.cos(tilt);
            y = y_temp;
            z = z_temp;
            
            posC[i * 3] = x; posC[i * 3 + 1] = y; posC[i * 3 + 2] = z;
        }

        // Stage D — earth sphere with density clusters
        for (let i = 0; i < PARTICLE_COUNT; i++) {
            const p = randomSpherePoint(1.8 + (Math.random() < 0.25 ? Math.random() * 0.35 : 0));
            posD[i * 3] = p[0];
            posD[i * 3 + 1] = p[1];
            posD[i * 3 + 2] = p[2];
        }

        // ─── PARTICLE GEOMETRY & MATERIAL ────────────────────────────────────────────
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(PARTICLE_COUNT * 3);
        for (let i = 0; i < PARTICLE_COUNT * 3; i++) positions[i] = posA[i];
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        // Color attribute
        const colors = new Float32Array(PARTICLE_COUNT * 3);
        const colorAttr = new THREE.BufferAttribute(colors, 3);
        geometry.setAttribute('color', colorAttr);

        function setColors(stage) {
            const c1 = new THREE.Color();
            for (let i = 0; i < PARTICLE_COUNT; i++) {
                if (stage === 0) {
                    // Blue ambient cloud
                    const variant = Math.random();
                    if (variant < 0.6) c1.setHSL(0.58 + Math.random() * 0.08, 0.7, 0.35 + Math.random() * 0.25);
                    else if (variant < 0.85) c1.setHSL(0.52 + Math.random() * 0.05, 0.6, 0.45 + Math.random() * 0.2);
                    else c1.setHSL(0.62 + Math.random() * 0.04, 0.5, 0.55);
                } else if (stage === 1) {
                    // Helix: two-strand — deep blue + cyan
                    c1.setHSL(i % 2 === 0 ? 0.61 : 0.52, 0.9, 0.55 + Math.random() * 0.1);
                } else if (stage === 2) {
                    // Benzene Ring: mostly blue / cyan
                    const isRing = i % 5 === 0;
                    c1.setHSL(isRing ? 0.54 : 0.62, 0.85, isRing ? 0.6 : 0.45);
                } else {
                    // Earth: ocean depths to azure
                    const isLand = Math.random() < 0.38;
                    const isMountain = isLand && Math.random() < 0.18;
                    if (isMountain) c1.setHSL(0.60, 0.3, 0.55);
                    else if (isLand) c1.setHSL(0.55 + Math.random() * 0.06, 0.75, 0.35 + Math.random() * 0.18);
                    else c1.setHSL(0.65 + Math.random() * 0.06, 0.7, 0.42 + Math.random() * 0.15);
                }
                colors[i * 3] = c1.r;
                colors[i * 3 + 1] = c1.g;
                colors[i * 3 + 2] = c1.b;
            }
            colorAttr.needsUpdate = true;
        }
        setColors(0);

        const material = new THREE.PointsMaterial({
            size: 0.03,
            vertexColors: true,
            transparent: true,
            opacity: 0.85,
            sizeAttenuation: true,
            depthWrite: false
        });

        const particles = new THREE.Points(geometry, material);
        scene.add(particles);

        // ─── LERP & STAGE LOGIC ──────────────────────────────────────────────────────
        let currentStage = 0;
        let morphProgress = 0; // 0..1 within current transition
        const stageLabels = ['Particle Field', 'Double Helix', 'Benzene Ring', 'Spherical Earth'];
        const stageLabel = document.getElementById('stage-label');

        const stages = [posA, posB, posC, posD];

        function getTargetStage(scrollFrac) {
            // scrollFrac: 0..1 over total scroll spacer
            // 0..0.33 → stage 0→1, 0.33..0.66 → 1→2, 0.66..1 → 2→3
            if (scrollFrac < 0.33) return { from: 0, to: 1, t: scrollFrac / 0.33 };
            if (scrollFrac < 0.66) return { from: 1, to: 2, t: (scrollFrac - 0.33) / 0.33 };
            return { from: 2, to: 3, t: (scrollFrac - 0.66) / 0.34 };
        }

        // ─── MOUSE FOLLOW ────────────────────────────────────────────────────────────
        const mouse = { x: 0, y: 0 };
        const mouseLag = { x: 0, y: 0 };

        window.addEventListener('mousemove', (e) => {
            mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
            mouse.y = -(e.clientY / window.innerHeight - 0.5) * 2;
        });

        // ─── SCROLL DRIVEN HERO SCALE/FADE ───────────────────────────────────────────
        const hero = document.getElementById('hero');
        const amberSvg = document.getElementById('amber-svg');
        const maskCanvas = document.getElementById('hero-mask-canvas');

        // ─── ANIMATION LOOP ───────────────────────────────────────────────────────────
        const clock = new THREE.Clock();
        let colorTransitionTimer = 0;
        let lastStageIndex = 0;

        function lerp(a, b, t) { return a + (t - 0) * (b - a); }
        function smoothstep(t) { return t * t * (3 - 2 * t); }
        function easeInOut(t) { return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t; }

        function animate() {
            requestAnimationFrame(animate);
            const dt = clock.getDelta();
            const elapsed = clock.getElapsedTime();

            // Scroll progress
            const scrollY = window.scrollY;
            const scrollFrac = Math.min(scrollY / (window.innerHeight * 2.5), 1); // use 250vh equivalent scroll for particle transitions

            // Hero scale/fade on scroll
            const heroFrac = Math.min(scrollY / (window.innerHeight * 0.8), 1);
            const heroScale = 1 + heroFrac * 0.55;
            const heroOpacity = 1 - heroFrac * 1.1;
            if (maskCanvas) {
                maskCanvas.style.transform = `scale(${heroScale})`;
                maskCanvas.style.opacity = Math.max(0, heroOpacity);
            }
            if (amberSvg) {
                amberSvg.style.transform = `translate(-50%, -50%) scale(${heroScale})`;
                amberSvg.style.opacity = Math.max(0, heroOpacity * 0.7);
            }

            // Particle stage
            const { from, to, t } = getTargetStage(scrollFrac);
            const smooth_t = easeInOut(Math.min(t, 1));

            // Color update on stage cross
            const stageIndex = from;
            if (stageIndex !== lastStageIndex) {
                setColors(stageIndex);
                lastStageIndex = stageIndex;
            }
            if (smooth_t > 0.98 && to !== lastStageIndex) {
                setColors(to);
                lastStageIndex = to;
            }

            stageLabel.textContent = smooth_t > 0.5 ? stageLabels[to] : stageLabels[from];

            // Mouse lag
            mouseLag.x += (mouse.x - mouseLag.x) * 0.04;
            mouseLag.y += (mouse.y - mouseLag.y) * 0.04;

            // Update particle positions
            const posAttr = geometry.attributes.position;
            const fromArr = stages[from];
            const toArr = stages[to];

            for (let i = 0; i < PARTICLE_COUNT; i++) {
                const ix = i * 3, iy = ix + 1, iz = ix + 2;
                posAttr.array[ix] = lerp(fromArr[ix], toArr[ix], smooth_t) + mouseLag.x * 0.18;
                posAttr.array[iy] = lerp(fromArr[iy], toArr[iy], smooth_t) + mouseLag.y * 0.18;
                posAttr.array[iz] = lerp(fromArr[iz], toArr[iz], smooth_t);
            }
            posAttr.needsUpdate = true;

            // Gentle rotation
            particles.rotation.y = elapsed * 0.06 + mouseLag.x * 0.3;
            particles.rotation.x = mouseLag.y * 0.2;

            // Breathing opacity
            material.opacity = 0.7 + Math.sin(elapsed * 1.2) * 0.15;

            renderer.render(scene, camera);
        }
        animate();

        // ─── FLOATING SPORES ─────────────────────────────────────────────────────────
        (function spawnSpores() {
            const container = document.getElementById('spore-container');
            const palette = ['#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#2563eb', '#1d4ed8'];
            for (let i = 0; i < 22; i++) {
                const el = document.createElement('div');
                el.className = 'spore';
                const size = 2 + Math.random() * 5;
                const left = Math.random() * 100;
                const delay = Math.random() * 18;
                const duration = 14 + Math.random() * 18;
                const drift = (Math.random() - 0.5) * 120;
                const color = palette[Math.floor(Math.random() * palette.length)];
                el.style.cssText = `
      width:${size}px; height:${size}px;
      left:${left}vw; bottom: -10px;
      background:${color};
      box-shadow: 0 0 ${size * 2}px ${color}88;
      animation-delay:${delay}s;
      animation-duration:${duration}s;
      --drift:${drift}px;
    `;
                container.appendChild(el);
            }
        })();

        // ─── RESIZE ──────────────────────────────────────────────────────────────────
        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });

        // ─── EQUIPMENT CATALOG FILTERING ──────────────────────────────────────────────
        const searchInput = document.getElementById('catalog-search');
        const filterSelect = document.getElementById('catalog-filter');

        function filterCatalog() {
            if (!searchInput || !filterSelect) return;
            const query = searchInput.value.toLowerCase().trim();
            const category = filterSelect.value;
            const liveCards = document.querySelectorAll('.catalog-card');

            liveCards.forEach(card => {
                const cardCat = card.getAttribute('data-category');
                const cardText = card.textContent.toLowerCase();

                const matchesQuery = query === '' || cardText.includes(query);
                const matchesCategory = category === 'all' || cardCat === category;

                if (matchesQuery && matchesCategory) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });
        }

        if (searchInput) searchInput.addEventListener('input', filterCatalog);
        if (filterSelect) filterSelect.addEventListener('change', filterCatalog);

        // ─── THEME TOGGLE (DAY/NIGHT) ──────────────────────────────────────────────────
        const themeToggle = document.getElementById('theme-toggle');
        let currentTheme = 'dark';
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
                if (currentTheme === 'light') {
                    document.documentElement.setAttribute('data-theme', 'light');
                    themeToggle.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>';
                } else {
                    document.documentElement.removeAttribute('data-theme');
                    themeToggle.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
                }
            });
        }

        // ─── OWNER PORTAL MODAL ────────────────────────────────────────────────────────
        const btnOwnerPortal = document.getElementById('btn-owner-portal');
        const ownerModal = document.getElementById('owner-modal');
        const btnCancel = document.getElementById('btn-cancel');
        const ownerForm = document.getElementById('owner-form');

        if (btnOwnerPortal && ownerModal) {
            btnOwnerPortal.addEventListener('click', () => {
                ownerModal.classList.add('active');
                console.log("")
            });
            btnCancel.addEventListener('click', () => {
                ownerModal.classList.remove('active');
                ownerForm.reset();
                uploadedImageUrl = '';
                console.log("btn cancel is working")
                document.querySelector('#file-drop p').textContent = 'Drop your image here, or click to browse';
            });
        }


// ------------------------------
// Global Variables
// ------------------------------
let selectedTags = []; 
let uploadedImageUrl = '';

// ------------------------------
// Image Dropzone Handling
// ------------------------------
const fileDrop = document.getElementById('file-drop');
const equipImageInput = document.getElementById('equip-image');
const progressBar = document.getElementById('upload-progress'); // new progress bar element

if (fileDrop && equipImageInput) {
    // Click to open file dialog
    fileDrop.addEventListener('click', () => equipImageInput.click());
    
    // Dragover effect
    fileDrop.addEventListener('dragover', (e) => {
        e.preventDefault();
        fileDrop.classList.add('dragover');
    });

    fileDrop.addEventListener('dragleave', () => {
        fileDrop.classList.remove('dragover');
    });

    // Drop file
    fileDrop.addEventListener('drop', (e) => {
        e.preventDefault();
        fileDrop.classList.remove('dragover');
        if (e.dataTransfer.files.length) {
            handleFileSetup(e.dataTransfer.files[0]);
        }
    });

    // File input change
    equipImageInput.addEventListener('change', (e) => {
        if (e.target.files.length) {
            handleFileSetup(e.target.files[0]);
        }
    });

    function handleFileSetup(file) {
        // ✅ Check type
        if (!file.type.startsWith('image/')) {
            alert("Please select an image file!");
            return;
        }

        // ✅ Check size (10 MB)
        if (file.size > 10 * 1024 * 1024) {
            alert("File too large! Max 10 MB allowed");
            return;
        }

        // Show preview
        uploadedImageUrl = URL.createObjectURL(file);
        document.querySelector('#file-drop p').textContent = file.name;
    }
}


// ------------------------------
// Load Products from Backend
// ------------------------------
async function loadProducts() {
    const grid = document.getElementById("catalog-grid");
    grid.innerHTML = ""; // Clear previous cards

    try {
        const response = await fetch("http://localhost:8080/product/all");
        if (!response.ok) throw new Error("Failed to fetch products");

        const products = await response.json();

        products.forEach(product => {
            let imgSrc = 'https://via.placeholder.com/150'; // fallback
            if (product.imageFilePath) {
                imgSrc = `http://localhost:8080/images/${product.imageFilePath}`;
            }

            const card = document.createElement("div");
            card.className = "catalog-card";
            card.setAttribute("data-category", product.category.toLowerCase());

            card.innerHTML = `
                <div class="cc-img-wrap">
                    <span class="cc-badge">${product.category}</span>
                    <img src="${imgSrc}" alt="${product.productName}">
                </div>
                <div class="cc-body">
                    <div class="cc-sku">${product.model}</div>
                    <h3 class="cc-title">${product.productName}</h3>
                    <p class="cc-desc">${product.description}</p>
                    <div class="cc-tags">
                        ${product.categoryTag.map(tag => `<span>${tag}</span>`).join('')}
                    </div>
                    
                </div>
            `;

            grid.appendChild(card);
        });

    } catch (err) {
        console.error(err);
        grid.innerHTML = "<p>Error loading products. Check console.</p>";
    }
}




// ------------------------------
// Tag Buttons Setup
// ------------------------------
document.addEventListener("DOMContentLoaded", () => {
    const tagButtonsContainer = document.getElementById("tag-buttons");
    const hiddenTagInput = document.getElementById("equip-tags");

    const CATEGORY_TAGS = [
        "CENTRIFUGES",
        "BIOLOGICAL_SAFETY_CABINETS",
        "CO2_INCUBATORS",
        "HEATING_EQUIPMENT",
        "WATER_PURIFICATION_SYSTEMS",
        "LABORATORY_SHAKERS",
        "BENCHTOP_LAB_EQUIPMENT",
        "COLD_STORAGE_SOLUTIONS",
        "TEMPERATURE_CONTROL_SYSTEMS",
        "WATER_ANALYSIS_INSTRUMENTS",
        "LABORATORY_CONSUMABLES",
        "PIPETTES_AND_PIPETTE_TIPS",
        "FILTRATION_SYSTEMS",
        "SAMPLE_STORAGE_EQUIPMENT",
        "LABORATORY_MONITORING_AND_CONNECTED_SOLUTIONS"
    ];

    CATEGORY_TAGS.forEach(tag => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = tag;
        btn.classList.add("tag-btn");

        btn.addEventListener("click", () => {
            if (selectedTags.includes(tag)) {
                selectedTags = selectedTags.filter(t => t !== tag);
                btn.style.background = "#f5f5f5";
                btn.style.color = "#000";
            } else {
                selectedTags.push(tag);
                btn.style.background = "#007bff";
                btn.style.color = "#fff";
            }
            hiddenTagInput.value = selectedTags.join(",");
        });

        tagButtonsContainer.appendChild(btn);
    });

    // ------------------------------
    // Form Submission with Progress
    // ------------------------------
    const form = document.getElementById("owner-form");

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const formData = new FormData();
        formData.append("productName", document.getElementById("equip-name").value.trim());
        formData.append("model", document.getElementById("equip-model").value.trim());
        formData.append("category", document.getElementById("equip-category").value.trim());
        formData.append("description", document.getElementById("equip-desc").value.trim());

        // Append selected tags
        selectedTags.forEach(tag => formData.append("categoryTag", tag));

        // Append image
        if (equipImageInput.files[0]) {
            formData.append("imageFile", equipImageInput.files[0]);
        }

        try {
            // ✅ Use XMLHttpRequest for progress
            const xhr = new XMLHttpRequest();
            xhr.open("POST", "http://localhost:8080/product/create", true);

            xhr.upload.addEventListener("progress", (e) => {
                if (e.lengthComputable) {
                    const percent = (e.loaded / e.total) * 100;
                    if (progressBar) progressBar.style.width = percent + "%";
                }
            });

            xhr.onload = () => {
                if (xhr.status >= 200 && xhr.status < 300) {
                    const savedProduct = JSON.parse(xhr.responseText);
                    alert(`Product "${savedProduct.productName}" added successfully!`);

                    // Reset form & UI
                    form.reset();
                    selectedTags = [];
                    uploadedImageUrl = '';
                    document.querySelectorAll(".tag-btn").forEach(btn => {
                        btn.style.background = "#f5f5f5";
                        btn.style.color = "#000";
                    });
                    document.querySelector('#file-drop p').textContent = 'Drag & drop an image here or click';
                    if (progressBar) progressBar.style.width = "0%";

                    // Refresh product grid
                    loadProducts();
                } else {
                    alert("Error: " + xhr.responseText);
                }
            };

            xhr.onerror = () => alert("Upload failed. Check network.");
            xhr.send(formData);

        } catch (err) {
            console.error(err);
            alert("Failed to add equipment. Check console for details.");
        }
    });
    // Load products on page load
    loadProducts();
     const catalogSection = document.querySelector('#catalog'); // Make sure your catalog section has id="catalog"
        if (catalogSection) {
            catalogSection.scrollIntoView({ behavior: 'smooth' }); // smooth scroll to catalog
        }
    });


    
// client side form
const clientForm = document.getElementById("client-form");

if (clientForm) {
    clientForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const data = {
            name: document.getElementById("client-name").value,
            companyName: document.getElementById("client-company").value,
            email: document.getElementById("client-email").value,
            phone: document.getElementById("client-phone").value,
            subject: document.getElementById("client-subject").value,
            message: document.getElementById("client-message").value
        };

        console.table(data);

        try {
            const response = await fetch("http://localhost:8080/client/create", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                alert("Form submitted successfully ✅");
                clientForm.reset();
            } else {
                alert("Something went wrong ❌");
            }
        } catch (err) {
            console.error(err);
            alert("Server error 🚨");
        }
    });
}
const clientCancel = document.getElementById("client-cancel");

if (clientCancel) {
    clientCancel.addEventListener("click", () => {
        clientForm.reset();
    });
}
