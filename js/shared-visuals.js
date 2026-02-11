// Three.js & GSAP Setup
const canvasContainer = document.getElementById('canvas-container');

// Only run if container exists
if (canvasContainer) {
    // Scene Setup
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.0005); // Lighter fog for depth
    
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 3000);
    camera.position.z = 100; // Adjusted for giant earth
    
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    canvasContainer.appendChild(renderer.domElement);
    
    // ... (Rest of the Three.js logic from visuals.js)
    // For brevity, assuming the full content of visuals.js is copied here
    // but wrapped in the check for canvasContainer
    // And remove 'const canvasContainer...' redeclaration if copying directly
    
    // =========================================================================
    // 1. EARTH PARTICLE SYSTEM
    // =========================================================================
    const earthParticleCount = 16000;

const earthGeometry = new THREE.BufferGeometry();
const earthPositions = new Float32Array(earthParticleCount * 3);
const earthInitialPositions = new Float32Array(earthParticleCount * 3);
const earthTargetPositions = new Float32Array(earthParticleCount * 3);
const earthColors = new Float32Array(earthParticleCount * 3);
const earthSizes = new Float32Array(earthParticleCount);

function getEarthPoint(radius) {
    const u = Math.random();
    const v = Math.random();
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(2 * v - 1);
    
    // Slight noise for surface texture
    const r = radius * (1 + (Math.random() - 0.5) * 0.02); 
    
    return {
        x: r * Math.sin(phi) * Math.cos(theta),
        y: r * Math.sin(phi) * Math.sin(theta),
        z: r * Math.cos(phi)
    };
}

for (let i = 0; i < earthParticleCount; i++) {
    // Initial: Earth Sphere
    const p = getEarthPoint(48); // Radius 48 (Giant)
    earthInitialPositions[i * 3] = p.x;
    earthInitialPositions[i * 3 + 1] = p.y;
    earthInitialPositions[i * 3 + 2] = p.z;
    
    earthPositions[i * 3] = p.x;
    earthPositions[i * 3 + 1] = p.y;
    earthPositions[i * 3 + 2] = p.z;

    // Target: Galaxy Explosion
    const angle = Math.random() * Math.PI * 2;
    const radius = 50 + Math.random() * 300; 
    const height = (Math.random() - 0.5) * 150;
    
    earthTargetPositions[i * 3] = Math.cos(angle) * radius;
    earthTargetPositions[i * 3 + 1] = height;
    earthTargetPositions[i * 3 + 2] = Math.sin(angle) * radius - 50;

    // Color Logic (Vibrant)
    // Simplex-like noise simulation
    const noise = Math.sin(p.x * 0.15) * Math.cos(p.y * 0.15) * Math.sin(p.z * 0.15);
    
    if (noise > 0.15) {
        // Land (Neon Green/Teal)
        earthColors[i * 3] = 0.0;
        earthColors[i * 3 + 1] = 1.0;
        earthColors[i * 3 + 2] = 0.5 + Math.random() * 0.3;
        earthSizes[i] = 0.8;
    } else if (noise < -0.35) {
        // Atmosphere/Clouds (Bright White/Blue)
        earthColors[i * 3] = 0.8;
        earthColors[i * 3 + 1] = 0.9;
        earthColors[i * 3 + 2] = 1.0;
        earthSizes[i] = 1.0; // Larger clouds
    } else {
        // Ocean (Deep Neon Blue)
        earthColors[i * 3] = 0.0;
        earthColors[i * 3 + 1] = 0.4 + Math.random() * 0.2;
        earthColors[i * 3 + 2] = 1.0;
        earthSizes[i] = 0.6;
    }
}

earthGeometry.setAttribute('position', new THREE.BufferAttribute(earthPositions, 3));
earthGeometry.setAttribute('color', new THREE.BufferAttribute(earthColors, 3));
earthGeometry.setAttribute('size', new THREE.BufferAttribute(earthSizes, 1));

// Custom Shader Material for better size attenuation and glow
function getTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.4, 'rgba(255,255,255,0.5)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);
    return new THREE.Texture(canvas);
}
const particleTexture = getTexture();
particleTexture.needsUpdate = true;

const earthMaterial = new THREE.PointsMaterial({
    size: 0.8,
    vertexColors: true,
    map: particleTexture,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending
});

const earthSystem = new THREE.Points(earthGeometry, earthMaterial);
scene.add(earthSystem);

// =========================================================================
// 2. ATMOSPHERE GLOW (Outer Shell)
// =========================================================================
const atmosCount = 3000;
const atmosGeo = new THREE.BufferGeometry();
const atmosPos = new Float32Array(atmosCount * 3);
for(let i=0; i<atmosCount; i++) {
    const p = getEarthPoint(52); // Slightly larger than earth
    atmosPos[i*3] = p.x;
    atmosPos[i*3+1] = p.y;
    atmosPos[i*3+2] = p.z;
}
atmosGeo.setAttribute('position', new THREE.BufferAttribute(atmosPos, 3));
const atmosMat = new THREE.PointsMaterial({
    color: 0x00aaff,
    size: 2,
    map: particleTexture,
    transparent: true,
    opacity: 0.15, // Faint glow
    depthWrite: false,
    blending: THREE.AdditiveBlending
});
const atmosphere = new THREE.Points(atmosGeo, atmosMat);
scene.add(atmosphere);


// =========================================================================
// 3. BACKGROUND STARFIELD & NEBULA
// =========================================================================
const starCount = 4000;
const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(starCount * 3);
const starSizes = new Float32Array(starCount);
const starColors = new Float32Array(starCount * 3);

for(let i=0; i<starCount; i++) {
    const r = 500 + Math.random() * 800; // Deep space
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 2 - 1);
    
    starPos[i*3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i*3+1] = r * Math.sin(phi) * Math.sin(theta);
    starPos[i*3+2] = r * Math.cos(phi);
    
    starSizes[i] = 0.5 + Math.random() * 2.0;

    // Star Colors (Blue/White/Purple tint)
    const colorType = Math.random();
    if(colorType > 0.9) { // Red Giant
        starColors[i*3] = 1; starColors[i*3+1] = 0.6; starColors[i*3+2] = 0.6;
    } else if (colorType > 0.7) { // Blue Star
        starColors[i*3] = 0.6; starColors[i*3+1] = 0.8; starColors[i*3+2] = 1;
    } else { // White
        starColors[i*3] = 1; starColors[i*3+1] = 1; starColors[i*3+2] = 1;
    }
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

const starMat = new THREE.PointsMaterial({
    vertexColors: true,
    size: 1,
    map: particleTexture,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
    blending: THREE.AdditiveBlending
});
const starfield = new THREE.Points(starGeo, starMat);
scene.add(starfield);

// Floating Debris / Geometric Shards
const debrisCount = 150;
const debrisGeo = new THREE.BufferGeometry();
const debrisPos = new Float32Array(debrisCount * 3);
for(let i=0; i<debrisCount; i++) {
    const x = (Math.random() - 0.5) * 400;
    const y = (Math.random() - 0.5) * 400;
    const z = (Math.random() - 0.5) * 200;
    debrisPos[i*3] = x; debrisPos[i*3+1] = y; debrisPos[i*3+2] = z;
}
debrisGeo.setAttribute('position', new THREE.BufferAttribute(debrisPos, 3));
const debrisMat = new THREE.PointsMaterial({
    color: 0x00f3ff, // Neon Cyan
    size: 1.5,
    map: particleTexture,
    transparent: true,
    opacity: 0.4,
    blending: THREE.AdditiveBlending
});
const debris = new THREE.Points(debrisGeo, debrisMat);
scene.add(debris);


// =========================================================================
// 4. ADVANCED SHOOTING STARS (METEORS)
// =========================================================================
const meteorCount = 15;
const meteorGeo = new THREE.BufferGeometry();
const meteorPos = new Float32Array(meteorCount * 3);
// Use TrailRenderer logic (simulated by stretching particles)
// We will use LineSegments for long trails

const trailGeo = new THREE.BufferGeometry();
const trailPos = new Float32Array(meteorCount * 2 * 3); // 2 points per line
const meteorData = [];

for(let i=0; i<meteorCount; i++) {
    resetMeteor(i);
}

function resetMeteor(i) {
    const x = (Math.random() - 0.5) * 600;
    const y = 200 + Math.random() * 300;
    const z = (Math.random() - 0.5) * 300 - 100;
    
    // Speed
    const speed = 4 + Math.random() * 4;
    
    meteorData[i] = {
        x: x, y: y, z: z,
        vx: (Math.random() - 0.5) * 2,
        vy: -speed,
        vz: 0,
        len: 15 + Math.random() * 20 // Trail length
    };
}

const trailMat = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending
});

const meteorTrails = new THREE.LineSegments(trailGeo, trailMat);
scene.add(meteorTrails);


// =========================================================================
// 5. ALIEN ASTEROIDS (Interactive)
// =========================================================================
const asteroidCount = 3; 
// High-detail Dodecahedron for better look
const asteroidGeo = new THREE.DodecahedronGeometry(5, 0); 
const asteroidMat = new THREE.MeshBasicMaterial({
    color: 0x331100, // Dark obsidian/rock base
    wireframe: true, // Keep wireframe for sci-fi feel, but overlay with points
    transparent: true,
    opacity: 0.5
});

const asteroids = [];
// Create asteroid pool
for(let i=0; i<asteroidCount; i++) {
    const group = new THREE.Group();
    
    // 1. Core Mesh
    const mesh = new THREE.Mesh(asteroidGeo, asteroidMat.clone());
    group.add(mesh);
    
    // 2. Magma Glow (Internal Emissive)
    const spriteMat = new THREE.SpriteMaterial({ 
        map: particleTexture, 
        color: 0xff4400, // Lava Orange
        transparent: true, 
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });
    const glow = new THREE.Sprite(spriteMat);
    glow.scale.set(15, 15, 1);
    group.add(glow);

    // 3. Trail Particles
    const trailPCount = 30;
    const tGeo = new THREE.BufferGeometry();
    const tPos = new Float32Array(trailPCount * 3);
    tGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
    const tMat = new THREE.PointsMaterial({
        color: 0xff6600,
        size: 1.2,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });
    const tPoints = new THREE.Points(tGeo, tMat);
    
    group.visible = false;
    tPoints.visible = false;
    
    scene.add(group);
    scene.add(tPoints);
    
    asteroids.push({
        group: group,
        mesh: mesh, // For raycasting
        trail: tPoints,
        trailPositions: tPos,
        active: false,
        velocity: new THREE.Vector3(),
        rotation: new THREE.Vector3()
    });
}

function spawnAsteroid() {
    const asteroid = asteroids.find(a => !a.active);
    if(!asteroid) return;
    
    asteroid.active = true;
    asteroid.group.visible = true;
    asteroid.trail.visible = true;
    
    // Spawn off-screen
    const side = Math.random() > 0.5 ? 1 : -1;
    asteroid.group.position.set(side * 180, 120, 0);
    
    // Target
    const targetX = (Math.random() - 0.5) * 80;
    const targetY = -120;
    
    const dir = new THREE.Vector3(targetX, targetY, 0).sub(asteroid.group.position).normalize();
    const speed = 0.8 + Math.random() * 0.6; 
    asteroid.velocity.copy(dir).multiplyScalar(speed);
    
    asteroid.rotation.set(Math.random()*0.02, Math.random()*0.02, Math.random()*0.02);
    
    // Reset trail
    for(let j=0; j<asteroid.trailPositions.length; j++) {
        asteroid.trailPositions[j] = asteroid.group.position.x;
    }
}

setInterval(() => {
    if(Math.random() > 0.3) spawnAsteroid();
}, 2500);

// Explosion Effect
const explosions = [];
const explodeGeo = new THREE.BufferGeometry();
const explodeMat = new THREE.PointsMaterial({
    color: 0xffaa00,
    size: 2.0,
    transparent: true,
    blending: THREE.AdditiveBlending
});

function createExplosion(position) {
    const pCount = 80; // More particles
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(pCount * 3);
    const vels = [];
    const colors = new Float32Array(pCount * 3);
    
    for(let i=0; i<pCount; i++) {
        pos[i*3] = position.x;
        pos[i*3+1] = position.y;
        pos[i*3+2] = position.z;
        
        vels.push(new THREE.Vector3(
            (Math.random()-0.5)*4, // Faster spread
            (Math.random()-0.5)*4,
            (Math.random()-0.5)*4
        ));
        
        // Random Explosion Colors (Orange/Red/White)
        if(Math.random() > 0.5) {
            colors[i*3] = 1; colors[i*3+1] = 0.5; colors[i*3+2] = 0; // Orange
        } else {
            colors[i*3] = 1; colors[i*3+1] = 0.2; colors[i*3+2] = 0; // Red
        }
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    
    const mat = explodeMat.clone();
    mat.vertexColors = true;
    
    const points = new THREE.Points(geo, mat);
    scene.add(points);
    
    explosions.push({
        mesh: points,
        velocities: vels,
        age: 0
    });
}

// Hover Handler (Raycast every frame)
// Removed mousedown listener in favor of loop check



// =========================================================================
// INTERACTION & ANIMATION
// =========================================================================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let hoverTarget = new THREE.Vector3(0, 0, 0);

document.addEventListener('mousemove', (event) => {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
});

let scrollProgress = 0;
window.addEventListener('scroll', () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress = window.scrollY / maxScroll;
    scrollProgress = Math.min(Math.max(scrollProgress, 0), 1);
});

const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const time = clock.getElapsedTime();

    // --- 1. Earth Animation ---
    let morphFactor = scrollProgress * 2.5;
    morphFactor = Math.min(Math.max(morphFactor, 0), 1);
    morphFactor = morphFactor * morphFactor * (3 - 2 * morphFactor); 

    // Mouse Interaction Plane
    raycaster.setFromCamera(pointer, camera);
    const planeZ = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const targetPoint = new THREE.Vector3();
    raycaster.ray.intersectPlane(planeZ, targetPoint);
    if (targetPoint) hoverTarget.lerp(targetPoint, 0.1);

    const earthAttr = earthGeometry.attributes.position;
    const atmosAttr = atmosphere.geometry.attributes.position;

    // Update Earth Particles
    for (let i = 0; i < earthParticleCount; i++) {
        const ix = i * 3;
        
        // Morph Logic
        let cx = earthInitialPositions[ix] + (earthTargetPositions[ix] - earthInitialPositions[ix]) * morphFactor;
        let cy = earthInitialPositions[ix+1] + (earthTargetPositions[ix+1] - earthInitialPositions[ix+1]) * morphFactor;
        let cz = earthInitialPositions[ix+2] + (earthTargetPositions[ix+2] - earthInitialPositions[ix+2]) * morphFactor;

        // Rotation (Only when spherical)
        if (morphFactor < 0.8) {
            const rotSpeed = 0.05;
            const angle = time * rotSpeed;
            const x = cx;
            const z = cz;
            cx = x * Math.cos(angle) - z * Math.sin(angle);
            cz = x * Math.sin(angle) + z * Math.cos(angle);
        }

        // Mouse Repulsion
        const dx = cx - hoverTarget.x;
        const dy = cy - hoverTarget.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 30) {
            const force = (30 - dist) / 30;
            cx += dx * force * 0.5;
            cy += dy * force * 0.5;
        }

        earthAttr.setXYZ(i, cx, cy, cz);
    }
    earthAttr.needsUpdate = true;

    // Update Atmosphere (Fade out on scroll)
    atmosphere.rotation.y = time * 0.05;
    atmosphere.material.opacity = (1 - morphFactor) * 0.2; // Fade out as it explodes
    
    // --- 2. Starfield Animation ---
    starfield.rotation.y = time * 0.02; 
    debris.rotation.y = time * 0.03; // Rotate debris layer separately
    debris.rotation.x = time * 0.01;

    // --- 3. Meteors Animation (Lines) ---
    const trailAttr = trailGeo.attributes.position || new THREE.BufferAttribute(trailPos, 3);
    
    for(let i=0; i<meteorCount; i++) {
        const m = meteorData[i];
        
        // Update head position
        m.x += m.vx;
        m.y += m.vy;
        m.z += m.vz;
        
        // Reset if out of bounds
        if (m.y < -200 || m.x > 300 || m.x < -300) {
            resetMeteor(i);
        }
        
        // Update Trail Segment
        // Point A (Head)
        trailPos[i*6] = m.x;
        trailPos[i*6+1] = m.y;
        trailPos[i*6+2] = m.z;
        
        // Point B (Tail) - drag behind based on velocity
        trailPos[i*6+3] = m.x - m.vx * m.len * 0.2; // slight lag x
        trailPos[i*6+4] = m.y - m.vy * m.len * 0.2; // drag up (since vy is neg)
        trailPos[i*6+5] = m.z - m.vz * m.len * 0.2;
    }
    
    trailAttr.array = trailPos; // Update buffer
    trailAttr.needsUpdate = true;
    if(!trailGeo.attributes.position) {
        trailGeo.setAttribute('position', trailAttr);
    }


    // --- 5. Asteroids Animation ---
    asteroids.forEach(a => {
        if(a.active) {
            a.group.position.add(a.velocity);
            a.mesh.rotation.x += a.rotation.x;
            a.mesh.rotation.y += a.rotation.y;
            
            // Check out of bounds
            if(a.group.position.y < -150) a.active = false;
            
            // Update Trail
            // Shift positions back
            for(let j = a.trailPositions.length - 3; j >= 0; j-=3) {
                a.trailPositions[j+3] = a.trailPositions[j];
                a.trailPositions[j+4] = a.trailPositions[j+1];
                a.trailPositions[j+5] = a.trailPositions[j+2];
            }
            // New head pos
            a.trailPositions[0] = a.group.position.x;
            a.trailPositions[1] = a.group.position.y;
            a.trailPositions[2] = a.group.position.z;
            
            a.trail.geometry.attributes.position.needsUpdate = true;

            // Hover Check (Explosion)
            // Use simple distance check for performance instead of full raycast
            // Project asteroid pos to screen space
            const screenPos = a.group.position.clone().project(camera);
            const dx = screenPos.x - pointer.x;
            const dy = screenPos.y - pointer.y;
            // Effective radius check in screen space (approx 0.1 normalized units)
            if (Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1) {
                createExplosion(a.group.position);
                a.active = false;
                a.group.visible = false;
                a.trail.visible = false;
            }
        }
    });

    // --- 6. Explosions Animation ---
    for(let i=explosions.length-1; i>=0; i--) {
        const ex = explosions[i];
        ex.age += 0.02;
        if(ex.age > 1) {
            scene.remove(ex.mesh);
            explosions.splice(i, 1);
            continue;
        }
        
        const pos = ex.mesh.geometry.attributes.position;
        for(let j=0; j<ex.velocities.length; j++) {
            const v = ex.velocities[j];
            let x = pos.getX(j);
            let y = pos.getY(j);
            let z = pos.getZ(j);
            
            x += v.x;
            y += v.y;
            z += v.z;
            
            pos.setXYZ(j, x, y, z);
        }
        pos.needsUpdate = true;
        ex.mesh.material.opacity = 1 - ex.age;
    }

    // --- 4. Camera & Scene ---
    const targetZ = 100 - scrollProgress * 50; // Zoom in
    camera.position.z += (targetZ - camera.position.z) * 0.05;
    
    // Parallax
    camera.position.x += (pointer.x * 5 - camera.position.x) * 0.05;
    camera.position.y += (pointer.y * 5 - camera.position.y) * 0.05;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    animate();
} // End if (canvasContainer)