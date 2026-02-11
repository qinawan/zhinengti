// Three.js Setup for Community Page
const canvasContainer = document.getElementById('canvas-container');

if (canvasContainer) {
    // Scene Setup
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050505, 0.002); // Dark fog

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
    camera.position.z = 100;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    canvasContainer.appendChild(renderer.domElement);

    // =========================================================================
    // 1. NEURAL NETWORK / SOCIAL GRAPH (Connected Nodes)
    // =========================================================================
    const particleCount = 200;
    const r = 150; // Radius of the cloud
    const particlesData = [];
    
    // Geometry for particles
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(particleCount * 3);
    const pSizes = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
        const x = Math.random() * r * 2 - r;
        const y = Math.random() * r * 2 - r;
        const z = Math.random() * r * 2 - r;

        pPos[i * 3] = x;
        pPos[i * 3 + 1] = y;
        pPos[i * 3 + 2] = z;
        pSizes[i] = Math.random() * 2;

        particlesData.push({
            velocity: new THREE.Vector3(
                -1 + Math.random() * 2,
                -1 + Math.random() * 2,
                -1 + Math.random() * 2
            ),
            numConnections: 0
        });
    }

    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3).setUsage(THREE.DynamicDrawUsage));
    pGeo.setAttribute('size', new THREE.BufferAttribute(pSizes, 1));

    // Material for Nodes (Green/Cyber)
    const pMat = new THREE.PointsMaterial({
        color: 0x4ade80, // Neon Green
        size: 2,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true
    });

    const pointCloud = new THREE.Points(pGeo, pMat);
    scene.add(pointCloud);

    // Lines Geometry (Connections)
    const segments = particleCount * particleCount;
    const lPos = new Float32Array(segments * 3);
    const lColors = new Float32Array(segments * 3);
    const lGeo = new THREE.BufferGeometry();
    
    lGeo.setAttribute('position', new THREE.BufferAttribute(lPos, 3).setUsage(THREE.DynamicDrawUsage));
    lGeo.setAttribute('color', new THREE.BufferAttribute(lColors, 3).setUsage(THREE.DynamicDrawUsage));

    const lMat = new THREE.LineBasicMaterial({
        vertexColors: true,
        blending: THREE.AdditiveBlending,
        transparent: true,
        opacity: 0.3
    });

    const linesMesh = new THREE.LineSegments(lGeo, lMat);
    scene.add(linesMesh);

    // =========================================================================
    // 2. FLOATING DATA CUBES (Tech Elements)
    // =========================================================================
    const cubeCount = 20;
    const cubes = [];
    const cubeGeo = new THREE.BoxGeometry(1, 1, 1);
    const cubeEdges = new THREE.EdgesGeometry(cubeGeo);
    const cubeMat = new THREE.LineBasicMaterial({ color: 0x00ffaa, transparent: true, opacity: 0.3 });

    for(let i=0; i<cubeCount; i++) {
        const cube = new THREE.LineSegments(cubeEdges, cubeMat);
        
        // Random Position
        cube.position.set(
            (Math.random()-0.5) * 300,
            (Math.random()-0.5) * 200,
            (Math.random()-0.5) * 100 - 50
        );
        
        // Random Scale
        const s = 2 + Math.random() * 8;
        cube.scale.set(s, s, s);
        
        // Random Rotation Speed
        cube.userData = {
            rotX: (Math.random()-0.5) * 0.02,
            rotY: (Math.random()-0.5) * 0.02
        };
        
        scene.add(cube);
        cubes.push(cube);
    }

    // =========================================================================
    // INTERACTION & ANIMATION
    // =========================================================================
    const pointer = new THREE.Vector2();
    let mouseX = 0;
    let mouseY = 0;

    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX / window.innerWidth) * 2 - 1;
        mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
        pointer.x = mouseX;
        pointer.y = mouseY;
    });

    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);
        const time = clock.getElapsedTime();

        // 1. Animate Particles (Nodes)
        let vertexpos = 0;
        let colorpos = 0;
        let numConnected = 0;

        // Reset connection counts
        for (let i = 0; i < particleCount; i++) particlesData[i].numConnections = 0;

        for (let i = 0; i < particleCount; i++) {
            const particleData = particlesData[i];

            // Update Position
            pPos[i * 3] += particleData.velocity.x * 0.1;
            pPos[i * 3 + 1] += particleData.velocity.y * 0.1;
            pPos[i * 3 + 2] += particleData.velocity.z * 0.1;

            // Boundary Check (Bounce)
            if (pPos[i * 3] < -r || pPos[i * 3] > r) particleData.velocity.x = -particleData.velocity.x;
            if (pPos[i * 3 + 1] < -r || pPos[i * 3 + 1] > r) particleData.velocity.y = -particleData.velocity.y;
            if (pPos[i * 3 + 2] < -r || pPos[i * 3 + 2] > r) particleData.velocity.z = -particleData.velocity.z;

            // Check Connections
            // Optimization: Only check against particles with higher index to avoid duplicates
            // Limit connections for performance
            if (particleData.numConnections >= 3) continue;

            for (let j = i + 1; j < particleCount; j++) {
                const particleDataB = particlesData[j];
                if (particleDataB.numConnections >= 3) continue;

                const dx = pPos[i * 3] - pPos[j * 3];
                const dy = pPos[i * 3 + 1] - pPos[j * 3 + 1];
                const dz = pPos[i * 3 + 2] - pPos[j * 3 + 2];
                const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

                if (dist < 40) { // Connect distance
                    particleData.numConnections++;
                    particleDataB.numConnections++;

                    // Add Line
                    const alpha = 1.0 - dist / 40;

                    lPos[vertexpos++] = pPos[i * 3];
                    lPos[vertexpos++] = pPos[i * 3 + 1];
                    lPos[vertexpos++] = pPos[i * 3 + 2];

                    lPos[vertexpos++] = pPos[j * 3];
                    lPos[vertexpos++] = pPos[j * 3 + 1];
                    lPos[vertexpos++] = pPos[j * 3 + 2];

                    // Gradient Color
                    lColors[colorpos++] = 0.29; // R (Greenish)
                    lColors[colorpos++] = 0.87; // G
                    lColors[colorpos++] = 0.5;  // B

                    lColors[colorpos++] = 0.29;
                    lColors[colorpos++] = 0.87;
                    lColors[colorpos++] = 0.5;
                }
            }
        }
        
        linesMesh.geometry.setDrawRange(0, vertexpos / 3); // Update line count
        linesMesh.geometry.attributes.position.needsUpdate = true;
        linesMesh.geometry.attributes.color.needsUpdate = true;
        pointCloud.geometry.attributes.position.needsUpdate = true;

        // 2. Animate Cubes
        cubes.forEach(cube => {
            cube.rotation.x += cube.userData.rotX;
            cube.rotation.y += cube.userData.rotY;
            // Float gently
            cube.position.y += Math.sin(time + cube.position.x) * 0.05;
        });

        // 3. Camera Movement (Subtle Mouse Follow)
        camera.position.x += (mouseX * 20 - camera.position.x) * 0.05;
        camera.position.y += (mouseY * 20 - camera.position.y) * 0.05;
        camera.lookAt(0, 0, 0);

        // Rotation
        scene.rotation.y = time * 0.05;

        renderer.render(scene, camera);
    }

    // Resize Handler
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    animate();
}
