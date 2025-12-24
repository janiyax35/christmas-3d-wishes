AOS.init();

gsap.registerPlugin(ScrollTrigger);

let audioContext, audioAnalyser, audioSource;
let dataArray;
const audioUrl = 'https://cdn.pixabay.com/download/audio/2022/11/22/audio_febc508520.mp3?filename=christmas-magic-126464.mp3';

let scene, camera, renderer, treeMaterial, ornamentLights = [];
let snowParticles;
let treeGroup;
let controls; 

// Start Button Handler
document.getElementById('start-btn').addEventListener('click', () => {
    const overlay = document.getElementById('overlay');
    overlay.style.opacity = '0';
    setTimeout(() => {
        overlay.style.display = 'none';
        ScrollTrigger.refresh();
    }, 1000);

    initAudio();
    initScene();
});

function initAudio() {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const audio = new Audio(audioUrl);
    audio.crossOrigin = "anonymous";
    audio.loop = true;
    audio.play();

    audioSource = audioContext.createMediaElementSource(audio);
    audioAnalyser = audioContext.createAnalyser();
    audioAnalyser.fftSize = 256;

    audioSource.connect(audioAnalyser);
    audioAnalyser.connect(audioContext.destination);

    const bufferLength = audioAnalyser.frequencyBinCount;
    dataArray = new Uint8Array(bufferLength);
}

function initScene() {
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.02);
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 4, 14);
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    document.getElementById('canvas-container').appendChild(renderer.domElement);
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.autoRotate = true;     
    controls.autoRotateSpeed = 1.0; 
    controls.enableZoom = false;    
    controls.target.set(0, 3, 0);   

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
    scene.add(ambientLight);

    createTree();
    createSnow();
    setupScrollAnimations();
    window.addEventListener('resize', onWindowResize, false);
    animate();
}

function createTree() {
    treeGroup = new THREE.Group();
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4d2926, roughness: 0.9 });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, 2, 8), trunkMat);
    trunk.position.y = 1;
    treeGroup.add(trunk);

    treeMaterial = new THREE.MeshStandardMaterial({
        color: 0x0f5f13,
        flatShading: true,
        roughness: 0.3,
        metalness: 0.1
    });

    const tierCount = 5;
    for (let i = 0; i < tierCount; i++) {
        const height = 3 - i * 0.4;
        const radius = 3.5 - i * 0.7;
        const yPos = 2.5 + i * 1.5;

        const cone = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 8), treeMaterial);
        cone.position.y = yPos;
        treeGroup.add(cone);

        addOrnaments(yPos - height/2, radius, i);
    }

    const star = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.5, 0),
        new THREE.MeshBasicMaterial({ color: 0xffd700 })
    );
    star.position.y = 9.5;
    treeGroup.add(star);

    const starLight = new THREE.PointLight(0xffd700, 1, 15);
    starLight.position.set(0, 9.5, 0);
    treeGroup.add(starLight);

    scene.add(treeGroup);
}

function addOrnaments(y, radius, tierIndex) {
    const count = 6 + tierIndex * 2;
    for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const x = Math.cos(angle) * (radius - 0.3);
        const z = Math.sin(angle) * (radius - 0.3);

        const color = Math.random() > 0.5 ? 0xff0022 : 0x00ff88; 
        
        const bulbMat = new THREE.MeshStandardMaterial({ 
            color: color,
            emissive: color,
            emissiveIntensity: 0.5,
            roughness: 0.2
        });
        
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), bulbMat);
        bulb.position.set(x, y, z);
        treeGroup.add(bulb);

        const light = new THREE.PointLight(color, 0.8, 4);
        light.position.set(x, y, z);
        treeGroup.add(light);
        
        ornamentLights.push({ light: light, mesh: bulb, baseIntensity: 0.8 });
    }
}

function createSnow() {
    const geometry = new THREE.BufferGeometry();
    const positions = [];
    for (let i = 0; i < 1500; i++) {
        positions.push(
            Math.random() * 60 - 30,
            Math.random() * 50 - 10,
            Math.random() * 60 - 30
        );
    }
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({ color: 0xffffff, size: 0.15, transparent: true, opacity: 0.8 });
    snowParticles = new THREE.Points(geometry, material);
    scene.add(snowParticles);
}

function setupScrollAnimations() {
    const tlAbout = gsap.timeline({
        scrollTrigger: {
            trigger: "#about",
            start: "top bottom",
            end: "center center",
            scrub: 1.5 
        }
    });

    tlAbout.to(treeGroup.position, { x: 6, z: 2 }, 0); 
    tlAbout.to(controls.target, { x: 6, z: 2 }, 0);  
    const tlSocial = gsap.timeline({
        scrollTrigger: {
            trigger: "#social",
            start: "top bottom",
            end: "center center",
            scrub: 1.5
        }
    });

    tlSocial.to(treeGroup.position, { x: -6, z: -1 }, 0);
    tlSocial.to(controls.target, { x: -6, z: -1 }, 0);

    const tlContact = gsap.timeline({
        scrollTrigger: {
            trigger: "#contact",
            start: "top bottom",
            end: "center center",
            scrub: 1.5
        }
    });

    tlContact.to(treeGroup.position, { x: 0, z: 0 }, 0);
    tlContact.to(controls.target, { x: 0, z: 0 }, 0);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);

    if (audioAnalyser) {
        audioAnalyser.getByteFrequencyData(dataArray);
        const avg = dataArray.reduce((a, b) => a + b) / dataArray.length;

        ornamentLights.forEach((ornament, i) => {
             const variation = Math.sin(Date.now() * 0.005 + i);
             const beat = (avg / 255) * 2; 
             
             ornament.light.intensity = ornament.baseIntensity + beat + variation * 0.2;
             ornament.mesh.material.emissiveIntensity = 0.5 + beat;
        });
        
        const bass = dataArray[0] / 255;
        treeGroup.scale.set(1 + bass*0.05, 1 + bass*0.05, 1 + bass*0.05);
    }

    const positions = snowParticles.geometry.attributes.position.array;
    for (let i = 1; i < positions.length; i += 3) {
        positions[i] -= 0.08;
        if (positions[i] < -10) positions[i] = 40;
    }
    snowParticles.geometry.attributes.position.needsUpdate = true;

    controls.update();
    renderer.render(scene, camera);
}