(function () {
/* =========================================================================
   WebGL layers (Three.js, lazy-loaded):
   1. bgCanvas  — fixed red/magenta nebula with glowing particles you fly
                  through as you scroll, plus mouse parallax.
   2. heroCanvas — your portrait, depth-displaced and relit by the cursor,
                  standing in animated red fire.
   Static CSS fallbacks are in the page when WebGL / motion is unavailable.
   ========================================================================= */

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const small = innerWidth < 760;

function hasWebGL() {
    try {
        const c = document.createElement("canvas");
        return !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
        return false;
    }
}

const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
addEventListener("pointermove", e => {
    if (e.pointerType === "touch") return;
    pointer.tx = (e.clientX / innerWidth) * 2 - 1;
    pointer.ty = -((e.clientY / innerHeight) * 2 - 1);
}, { passive: true });

function loadThree() {
    // classic (non-module) build so it also runs from file:// — no import maps or ES modules needed
    if (window.THREE) return Promise.resolve(window.THREE);
    return new Promise((res, rej) => {
        const s = document.createElement("script");
        s.src = "https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js";
        s.onload = () => (window.THREE ? res(window.THREE) : rej(new Error("THREE missing")));
        s.onerror = rej;
        document.head.appendChild(s);
    });
}

if (hasWebGL()) {
    loadThree()
        .then(THREE => {
            startBackground(THREE);
            startHero(THREE).catch(e => console.warn("hero 3D unavailable", e));
        })
        .catch(e => console.warn("3D unavailable, using static fallback.", e));
}

const NOISE = /* glsl */ `
    float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
    float noise(vec2 p){
        vec2 i = floor(p), f = fract(p);
        float a = hash(i), b = hash(i+vec2(1,0)), c = hash(i+vec2(0,1)), d = hash(i+vec2(1,1));
        vec2 u = f*f*(3.0-2.0*f);
        return mix(a,b,u.x) + (c-a)*u.y*(1.0-u.x) + (d-b)*u.x*u.y;
    }
    float fbm(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.03; a*=0.5; } return v; }
`;

/* ======================= 1. BACKGROUND ======================= */

function startBackground(THREE) {
    const canvas = document.getElementById("bgCanvas");
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.25 : 1.5));
    renderer.setClearColor(0x07040a, 1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 200);

    // nebula: full-screen quad
    const nebula = new THREE.Mesh(
        new THREE.PlaneGeometry(2, 2),
        new THREE.ShaderMaterial({
            depthWrite: false,
            depthTest: false,
            uniforms: { uTime: { value: 0 }, uScroll: { value: 0 }, uMouse: { value: new THREE.Vector2() }, uAspect: { value: 1 } },
            vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
            fragmentShader: /* glsl */ `
                varying vec2 vUv;
                uniform float uTime, uScroll, uAspect;
                uniform vec2 uMouse;
                ${NOISE}
                void main(){
                    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
                    p += uMouse * 0.04;
                    float t = uTime * 0.025;
                    vec2 q = vec2(fbm(p*1.6 + vec2(t, uScroll*0.35)), fbm(p*1.6 + vec2(4.1, 2.3 - t)));
                    float n = fbm(p*1.9 + q*2.2 + vec2(-t, uScroll*0.5));
                    // large drifting glow that wanders between sections
                    vec2 c1 = vec2(-0.35*uAspect + sin(uScroll*1.3)*0.25, 0.05 + cos(uScroll*0.9)*0.2);
                    float glow = exp(-dot(p-c1, p-c1)*3.2);
                    vec3 base = vec3(0.028, 0.012, 0.03);
                    vec3 mag  = vec3(0.42, 0.03, 0.15);
                    vec3 red  = vec3(0.85, 0.06, 0.16);
                    vec3 col = base;
                    col = mix(col, mag, smoothstep(0.35, 0.85, n) * 0.75);
                    col += red * glow * (0.35 + 0.45*n);
                    col *= 1.0 - 0.55*length(vUv-0.5);  // vignette
                    gl_FragColor = vec4(col, 1.0);
                }`
        })
    );
    nebula.frustumCulled = false;
    nebula.renderOrder = -1;
    scene.add(nebula);

    // particles: bokeh dust + a few big glowing orbs, wrapping in depth
    const COUNT = small ? 260 : 520;
    const ORBS = small ? 6 : 12;
    const N = COUNT + ORBS;
    const pos = new Float32Array(N * 3);
    const size = new Float32Array(N);
    const tint = new Float32Array(N);
    for (let i = 0; i < N; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 34;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 22;
        pos[i * 3 + 2] = -Math.random() * 60;
        const orb = i >= COUNT;
        size[i] = orb ? 90 + Math.random() * 120 : 6 + Math.pow(Math.random(), 3) * 34;
        tint[i] = Math.random();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    geo.setAttribute("aTint", new THREE.BufferAttribute(tint, 1));
    const points = new THREE.Points(geo, new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTravel: { value: 0 }, uTime: { value: 0 }, uPR: { value: renderer.getPixelRatio() } },
        vertexShader: /* glsl */ `
            attribute float aSize; attribute float aTint;
            uniform float uTravel, uTime, uPR;
            varying float vTint; varying float vFade;
            void main(){
                vec3 p = position;
                p.z = mod(p.z + uTravel, 60.0) - 56.0;          // infinite fly-through
                p.x += sin(uTime*0.2 + aTint*20.0) * 0.4;
                p.y += cos(uTime*0.17 + aTint*13.0) * 0.4 + uTime*0.05*aTint;
                p.y = mod(p.y + 11.0, 22.0) - 11.0;
                vec4 mv = modelViewMatrix * vec4(p, 1.0);
                gl_Position = projectionMatrix * mv;
                gl_PointSize = aSize * uPR * (6.0 / -mv.z);
                vTint = aTint;
                vFade = smoothstep(-56.0, -40.0, p.z) * smoothstep(4.0, -2.0, p.z);
            }`,
        fragmentShader: /* glsl */ `
            varying float vTint; varying float vFade;
            void main(){
                float d = length(gl_PointCoord - 0.5);
                float core = smoothstep(0.5, 0.0, d);
                float a = pow(core, 2.2) * vFade;
                vec3 col = mix(vec3(1.0, 0.12, 0.25), vec3(1.0, 0.35, 0.45), vTint);
                col += vec3(1.0, 0.7, 0.75) * pow(core, 8.0) * 0.6;
                gl_FragColor = vec4(col * a, a);
            }`
    }));
    points.frustumCulled = false;
    scene.add(points);

    function resize() {
        renderer.setSize(innerWidth, innerHeight, false);
        camera.aspect = innerWidth / innerHeight;
        camera.updateProjectionMatrix();
        nebula.material.uniforms.uAspect.value = camera.aspect;
    }
    resize();
    addEventListener("resize", resize);

    const clock = new THREE.Clock();
    let travel = 0;
    function frame() {
        const dt = Math.min(clock.getDelta(), 0.05);
        const t = clock.elapsedTime;
        pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3);
        pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3);
        const sc = scrollY / innerHeight;
        travel += ((sc * 7 + t * 0.35) - travel) * Math.min(1, dt * 4); // scroll pushes you forward
        points.material.uniforms.uTravel.value = travel;
        points.material.uniforms.uTime.value = t;
        nebula.material.uniforms.uTime.value = t;
        nebula.material.uniforms.uScroll.value += (sc - nebula.material.uniforms.uScroll.value) * Math.min(1, dt * 3);
        nebula.material.uniforms.uMouse.value.set(pointer.x, pointer.y);
        camera.position.x = pointer.x * 0.8;
        camera.position.y = pointer.y * 0.5;
        camera.lookAt(0, 0, -30);
        renderer.render(scene, camera);
    }

    if (reduceMotion) {
        frame();
        addEventListener("resize", frame);
    } else {
        renderer.setAnimationLoop(() => { if (!document.hidden) frame(); });
    }
    document.body.classList.add("bg-3d");
}

/* ======================= 2. HERO — glass shards over red smoke ======================= */
/*  The hero picture (red/black smoke + your photo with a red glow) is rendered
    once per frame into a texture. Three glass shards each show their slice of
    that picture. The shards sit at slightly different depths, so when the view
    sways (mouse or idle motion) dark gaps open between them, like the reference.
    Scrolling pulls the shards apart into space.                                  */

async function startHero(THREE) {
    const hero = document.getElementById("hero");
    const stage = document.getElementById("heroStage");
    const canvas = document.getElementById("heroCanvas");
    if (!hero || !canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75));

    const tex = await new Promise((res, rej) => new THREE.TextureLoader().load(window.PERSON_SRC || "assets/person.webp", res, undefined, rej));
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const personAspect = tex.image.width / tex.image.height;

    /* ---------- composite picture (rendered to a texture) ---------- */
    const rt = new THREE.WebGLRenderTarget(16, 16, { samples: 0 });
    const rtScene = new THREE.Scene();
    const rtCam = new THREE.OrthographicCamera(0, 1, 1, 0, -10, 10);

    const smokeU = { uTime: { value: 0 }, uA: { value: 2 }, uMouse: { value: new THREE.Vector2() }, uPerson: { value: new THREE.Vector2(0.64, 0.5) } };
    const smoke = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
        uniforms: smokeU,
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
        fragmentShader: /* glsl */ `
            varying vec2 vUv;
            uniform float uTime, uA;
            uniform vec2 uMouse, uPerson;
            ${NOISE}
            void main(){
                vec2 p = vec2(vUv.x * uA, vUv.y);
                float t = uTime * 0.035;
                // marbled smoke: twice domain-warped noise, slow drift (no flames)
                vec2 q = vec2(fbm(p*1.3 + vec2(0.0, t)), fbm(p*1.3 + vec2(5.2, 1.3 - t)));
                vec2 r = vec2(fbm(p*1.6 + q*2.6 + vec2(1.7, 9.2) + t*0.6), fbm(p*1.6 + q*2.6 + vec2(8.3, 2.8) - t*0.4));
                float n = fbm(p*1.4 + r*2.4 + uMouse*0.05);
                // thin bright ribbons where the warped field folds
                float rib = 1.0 - abs(n*2.0 - 1.05);
                rib = pow(clamp(rib, 0.0, 1.0), 5.0);
                // red is strongest around the person, smoky dark toward the left
                vec2 d = (vUv - uPerson) * vec2(uA, 1.0);
                float near = smoothstep(1.0, 0.1, length(d * vec2(1.0, 0.75)));
                vec3 ink   = vec3(0.025, 0.02, 0.022);
                vec3 smokeG= vec3(0.16, 0.15, 0.155);
                vec3 red   = vec3(0.86, 0.03, 0.05);
                vec3 deep  = vec3(0.32, 0.01, 0.03);
                vec3 col = mix(ink, smokeG, smoothstep(0.45, 0.8, n) * 0.55 * (1.0 - near*0.6));
                float redAmt = smoothstep(0.48, 0.7, n + r.x*0.2) * near * 0.9;
                col = mix(col, mix(deep, red, smoothstep(0.5, 0.75, n + 0.1)), redAmt);
                col += red * rib * (0.12 + 0.75*near);
                col += vec3(1.0, 0.45, 0.4) * pow(rib, 3.0) * near * 0.35;
                gl_FragColor = vec4(col, 1.0);
            }`
    }));
    rtScene.add(smoke);

    const personU = { uMap: { value: tex } };
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, uniforms: personU,
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
        fragmentShader: `uniform sampler2D uMap; varying vec2 vUv;
            void main(){ vec2 uv = (vUv-0.5)/1.06+0.5; float a = texture2D(uMap, uv, 5.0).a; a = smoothstep(0.02, 0.6, a);
            a *= smoothstep(0.0, 0.2, vUv.x) * smoothstep(1.0, 0.8, vUv.x) * smoothstep(0.08, 0.45, vUv.y) * smoothstep(1.0, 0.86, vUv.y);
            gl_FragColor = vec4(1.0, 0.06, 0.08, a * 0.9); }`
    }));
    rtScene.add(glow);

    const person = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, uniforms: personU,
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
        fragmentShader: `uniform sampler2D uMap; varying vec2 vUv;
            void main(){
                vec4 c = texture2D(uMap, vUv);
                float low = smoothstep(0.6, 0.15, vUv.y);
                c.a *= mix(1.0, smoothstep(0.0, 0.3, vUv.x) * smoothstep(1.0, 0.7, vUv.x), low);
                c.a *= smoothstep(0.0, 0.12, vUv.y);
                // red rim where the cutout meets the smoke
                float edge = smoothstep(0.98, 0.4, c.a) * c.a;
                vec3 col = mix(c.rgb, vec3(1.0, 0.12, 0.1), edge * 0.85);
                // gentle warm-red grade from the backlight on the shoulders
                col = mix(col, col * vec3(1.12, 0.92, 0.92), 0.5);
                gl_FragColor = vec4(col, c.a);
            }`
    }));
    rtScene.add(person);

    /* ---------- shards ---------- */
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 10);
    const group = new THREE.Group();
    scene.add(group);

    // pane outlines in frame coordinates (u: 0 left → 1 right, v: 0 bottom → 1 top)
    const PANES = [
        [[0, 1], [0.262, 1], [0.452, 0], [0, 0]],
        [[0.284, 1], [0.668, 1], [0.858, 0], [0.474, 0]],
        [[0.69, 1], [1, 1], [1, 0], [0.88, 0]]
    ];
    const DEPTH = [0.0, 0.42, 0.85];

    const shardU = { uTex: { value: rt.texture }, uTime: { value: 0 }, uMouse: { value: new THREE.Vector2() } };
    const shardMat = (i) => new THREE.ShaderMaterial({
        transparent: true,
        uniforms: { ...shardU, uFade: { value: 1 }, uIdx: { value: i } },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
        fragmentShader: /* glsl */ `
            varying vec2 vUv;
            uniform sampler2D uTex;
            uniform float uTime, uFade, uIdx;
            uniform vec2 uMouse;
            void main(){
                vec3 col = texture2D(uTex, vUv).rgb;
                // tinted glass: cool green-grey toward the top-left, like the reference panels
                float g = smoothstep(0.35, 1.0, vUv.y) * smoothstep(0.85, 0.05, vUv.x);
                col = mix(col, vec3(0.34, 0.5, 0.45), g * 0.42);
                col *= 0.94 - uIdx * 0.02;
                // moving sheen
                float band = fract(vUv.x * 0.75 + vUv.y * 0.45 - uTime * 0.04 - uMouse.x * 0.08 + uIdx * 0.17);
                col += vec3(1.0) * smoothstep(0.06, 0.0, abs(band - 0.5)) * 0.07;
                gl_FragColor = vec4(col, uFade);
            }`
    });
    const edgeMat = () => new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        uniforms: { uFade: { value: 1 } },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
        fragmentShader: `varying vec2 vUv; uniform float uFade;
            void main(){
                vec3 c = mix(vec3(1.0, 0.2, 0.25), vec3(1.0), smoothstep(0.0, 0.8, vUv.y));
                float a = mix(0.55, 0.38, vUv.y);
                gl_FragColor = vec4(c, a * uFade);
            }`
    });

    function inset(poly, d) {
        // offset a convex polygon inward by d (in u,v units scaled by sx, sy)
        const n = poly.length, lines = [];
        for (let i = 0; i < n; i++) {
            const a = poly[i], b = poly[(i + 1) % n];
            let dx = b[0] - a[0], dy = b[1] - a[1];
            const len = Math.hypot(dx, dy);
            dx /= len; dy /= len;
            const nx = -dy, ny = dx; // left normal (polygons are clockwise in this space → points inward)
            lines.push([a[0] + nx * d, a[1] + ny * d, dx, dy]);
        }
        const out = [];
        for (let i = 0; i < n; i++) {
            const L1 = lines[(i + n - 1) % n], L2 = lines[i];
            const det = L1[2] * L2[3] - L1[3] * L2[2];
            const t = ((L2[0] - L1[0]) * L2[3] - (L2[1] - L1[1]) * L2[2]) / det;
            out.push([L1[0] + L1[2] * t, L1[1] + L1[3] * t]);
        }
        return out;
    }

    let shards = [];
    let frameW = 1, frameH = 1;
    function buildShards() {
        shards.forEach(s => { group.remove(s.mesh); s.mesh.geometry.dispose(); });
        shards = [];
        PANES.forEach((poly, i) => {
            // geometry in world units: (u,v) → (u·W, v·H), with uv kept as (u,v)
            const pts = poly.map(([u, v]) => [u * frameW, v * frameH]);
            const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
            const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
            const shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x - cx, y - cy)));
            const geo = new THREE.ShapeGeometry(shape);
            const pos = geo.attributes.position, uv = geo.attributes.uv;
            for (let k = 0; k < pos.count; k++) uv.setXY(k, (pos.getX(k) + cx) / frameW, (pos.getY(k) + cy) / frameH);
            const mesh = new THREE.Mesh(geo, shardMat(i));
            mesh.renderOrder = i * 2;

            // bright bevel along the pane edge
            const outer = pts.map(([x, y]) => new THREE.Vector2(x - cx, y - cy));
            // polygons are listed clockwise on screen (v up) → inward normal is to the right; flip sign
            const inner = inset(pts, -Math.min(frameW, frameH) * 0.006).map(([x, y]) => new THREE.Vector2(x - cx, y - cy));
            const ring = new THREE.Shape(outer);
            ring.holes.push(new THREE.Path(inner.reverse()));
            const eg = new THREE.ShapeGeometry(ring);
            const epos = eg.attributes.position, euv = eg.attributes.uv;
            for (let k = 0; k < epos.count; k++) euv.setXY(k, (epos.getX(k) + cx) / frameW, (epos.getY(k) + cy) / frameH);
            const edge = new THREE.Mesh(eg, edgeMat());
            edge.position.z = 0.002;
            edge.renderOrder = i * 2 + 1;
            mesh.add(edge);

            const rest = new THREE.Vector3(cx - frameW / 2, cy - frameH / 2, 0);
            mesh.position.copy(rest);
            group.add(mesh);
            shards.push({ mesh, edge, rest, i });
        });
    }

    let layoutKey = "";
    function layout() {
        const r = stage.getBoundingClientRect();
        renderer.setSize(r.width, r.height, false);
        camera.aspect = r.width / r.height;
        camera.updateProjectionMatrix();
        const visH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const visW = visH * camera.aspect;
        const portrait = camera.aspect < 0.9;
        frameW = visW * (portrait ? 0.93 : 0.94);
        frameH = visH * (portrait ? 0.82 : 0.79);
        group.position.y = -visH * (portrait ? 0.03 : 0.045);

        // render-target resolution matches the frame's on-screen size
        const pr = renderer.getPixelRatio();
        rt.setSize(Math.round(r.width * (frameW / visW) * pr), Math.round(r.height * (frameH / visH) * pr));

        // composite layout in frame units (x 0..A, y 0..1)
        const A = frameW / frameH;
        rtCam.left = 0; rtCam.right = A; rtCam.top = 1; rtCam.bottom = 0;
        rtCam.updateProjectionMatrix();
        smoke.scale.set(A, 1, 1);
        smoke.position.set(A / 2, 0.5, 0);
        smokeU.uA.value = A;
        let ph, pcx, pbot;
        if (portrait) { ph = 0.52; pcx = A * 0.5; pbot = 0.4; }
        else { ph = 0.94; pcx = A * 0.585; pbot = -0.02; }
        const pw = ph * personAspect;
        person.userData = { w: pw, h: ph, x: pcx, y: pbot + ph / 2 };
        person.scale.set(pw, ph, 1);
        glow.scale.set(pw * 1.12, ph * 1.08, 1);
        smokeU.uPerson.value.set(pcx / A, (pbot + ph * 0.55));

        const key = `${frameW.toFixed(3)}x${frameH.toFixed(3)}`;
        if (key !== layoutKey) { layoutKey = key; buildShards(); }
        hero.style.setProperty("--frame-w", `${(frameW / visW) * 100}%`);
        hero.style.setProperty("--frame-h", `${(frameH / visH) * 100}%`);
    }
    layout();
    new ResizeObserver(layout).observe(stage);

    let visible = true;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(stage);

    const FLY = [
        { p: [-4.2, 1.2, 3.5], r: [0.35, -0.9, 0.25] },
        { p: [0.6, -2.6, 5.5], r: [-0.7, 0.3, -0.35] },
        { p: [4.4, 0.8, 2.8], r: [0.25, 1.0, -0.2] }
    ];

    const clock = new THREE.Clock();
    let mx = 0, my = 0;
    function frame() {
        const t = clock.getElapsedTime();
        // mouse when present; otherwise a slow idle sway so the gaps keep breathing
        const hasMouse = pointer.tx !== 0 || pointer.ty !== 0;
        const tx = hasMouse ? pointer.tx : Math.sin(t * 0.45) * 0.75;
        const ty = hasMouse ? pointer.ty : Math.cos(t * 0.33) * 0.3;
        mx += (tx - mx) * 0.06;
        my += (ty - my) * 0.06;

        // scroll progress through the pinned hero
        const r = hero.getBoundingClientRect();
        const s = Math.min(1, Math.max(0, -r.top / Math.max(1, hero.offsetHeight - innerHeight)));
        const e = s * s * (3 - 2 * s);

        group.rotation.y = mx * 0.16;
        group.rotation.x = -my * 0.08;

        shards.forEach(({ mesh, edge, rest, i }) => {
            const f = FLY[i];
            const sway = [-0.06, 0.03, 0.11][i] * mx;
            mesh.position.set(
                rest.x + sway + f.p[0] * e,
                rest.y + f.p[1] * e,
                DEPTH[i] * (0.15 + Math.abs(mx) * 0.55) + f.p[2] * e
            );
            mesh.rotation.set(f.r[0] * e, [0.05, -0.06, 0.1][i] * mx + f.r[1] * e, f.r[2] * e);
            const fade = 1 - Math.max(0, (e - 0.55) / 0.45);
            mesh.material.uniforms.uFade.value = fade;
            edge.material.uniforms.uFade.value = fade;
        });

        // composite: person drifts slightly against the smoke for depth inside the glass
        const pd = person.userData;
        person.position.set(pd.x + mx * 0.025, pd.y + my * 0.012, 0.1);
        glow.position.set(pd.x + mx * 0.018, pd.y + my * 0.01, 0.05);
        smokeU.uTime.value = t;
        smokeU.uMouse.value.set(mx, my);
        shardU.uTime.value = t;
        shardU.uMouse.value.set(mx, my);

        hero.style.setProperty("--mx", mx.toFixed(3));
        hero.style.setProperty("--my", my.toFixed(3));

        renderer.setRenderTarget(rt);
        renderer.render(rtScene, rtCam);
        renderer.setRenderTarget(null);
        renderer.render(scene, camera);
    }

    if (reduceMotion) {
        frame();
        new ResizeObserver(frame).observe(stage);
        addEventListener("scroll", frame, { passive: true });
    } else {
        renderer.setAnimationLoop(() => { if (visible && !document.hidden) frame(); });
    }
    hero.classList.add("is-3d");
}
})();
