// ==================== 게임 초기 설정 ====================
let scene, camera, renderer, controls;
let socket;
let myPlayerId;
let players = {};
let bullets = {};
let obstacles = [];
let particles = [];
let gameConfig = {};
let weapons = {};
let items = {};
let gameItems = [];
let weaponSelectUI = null;
let currentWeapon = 'ASSAULT_RIFLE';

// 고급 렌더링 시스템
let advancedRenderer = null;
let premiumGraphics = null;
let premiumAudio = null;
let performanceOptimizer = null;

// 플레이어 상태
let playerState = {
    health: 100,
    maxHealth: 100,
    ammo: 30,
    magazine: 30,
    kills: 0,
    deaths: 0,
    reloading: false,
    onGround: true,
    velocity: new THREE.Vector3(0, 0, 0)
};

// 입력 상태
let keys = {};
let mouse = { x: 0, y: 0, movementX: 0, movementY: 0 };
let isPointerLocked = false;
let euler = new THREE.Euler(0, 0, 0, 'YXZ');
let PI_2 = Math.PI / 2;

// 물리
let velocity = new THREE.Vector3();
let direction = new THREE.Vector3();

// UI 요소
let crosshair, healthBar, ammoDisplay, scoreboard, killFeed, minimap;

// 사운드 컨텍스트 (Web Audio API)
let audioContext;
let sounds = {};

// 게임 초기화
function init() {
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:54',message:'init() called',data:{threejsExists:typeof THREE!=='undefined'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H3'})}).catch(()=>{});
    // #endregion
    
    console.log('🎮 게임 초기화 시작...');
    
    try {
        initAudio();
        initWeaponAudio();
        initScene();
        initRenderer();
        initCamera();
        initLighting();
        initMap();
        initPhysics();
        initPremiumSystems();
        initUI();
        initNetwork();
        initControls();
    } catch (error) {
        // #region agent log
        fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:71',message:'Error during init steps',data:{error:error.message,stack:error.stack},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H6'})}).catch(()=>{});
        // #endregion
        throw error;
    }
    
    // scene을 전역으로 설정 (3D 애니메이션용)
    if (typeof window !== 'undefined') {
        window.scene = scene; // 하위 호환성
    }
    if (typeof setGlobalScene === 'function') {
        setGlobalScene(scene);
        console.log('✅ 전역 Scene 설정 완료');
    } else {
        console.warn('⚠️ setGlobalScene 함수를 찾을 수 없습니다 (3D 애니메이션 기능 제한)');
    }
    
    // CS UI 초기화
    if (typeof initCSUI === 'function') {
        initCSUI();
    }
    
    // 게임 루프 시작
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:87',message:'Before animate() call',data:{sceneExists:!!scene,cameraExists:!!camera,rendererExists:!!renderer},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H4'})}).catch(()=>{});
    // #endregion
    
    animate();
    
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:90',message:'After animate() call',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H4'})}).catch(()=>{});
    // #endregion
    
    // 로딩 화면 숨기기
    const loadingElement = document.getElementById('loading');
    if (loadingElement) {
        loadingElement.style.display = 'none';
    }
    
    console.log('✅ 게임 초기화 완료!');
    
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:99',message:'init() completed',data:{sceneExists:!!scene,cameraExists:!!camera,rendererExists:!!renderer},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H3'})}).catch(()=>{});
    // #endregion
}

// ==================== 프리미엄 시스템 초기화 ====================
function initPremiumSystems() {
    // 프리미엄 그래픽 시스템
    if (typeof PremiumGraphics !== 'undefined') {
        premiumGraphics = new PremiumGraphics(scene);
    }
    
    // 고급 렌더링 시스템
    if (typeof AdvancedRenderer !== 'undefined' && renderer) {
        advancedRenderer = new AdvancedRenderer(renderer, scene, camera);
        advancedRenderer.setQuality('ultra');
    }
    
    // 프리미엄 오디오 시스템
    if (typeof PremiumAudio !== 'undefined') {
        premiumAudio = new PremiumAudio();
    }
    
    // 성능 최적화 시스템
    if (typeof PerformanceOptimizer !== 'undefined' && renderer) {
        performanceOptimizer = new PerformanceOptimizer(scene, camera, renderer);
    }
}

// ==================== 물리 엔진 초기화 ====================
function initPhysics() {
    if (typeof PhysicsEngine !== 'undefined' && physicsEngine) {
        physicsEngine.init();
        physicsEngine.setGravity(gameConfig.GRAVITY || -20);
        console.log('고급 물리 엔진 활성화됨');
    }
}

// ==================== 오디오 초기화 ====================
function initAudio() {
    // 사용자 인터랙션 후에 오디오 컨텍스트 활성화 (브라우저 정책)
    document.addEventListener('click', () => {
        if (!audioContext) {
            try {
                audioContext = new (window.AudioContext || window.webkitAudioContext)();
                
                // 발사음 (프로그래밍 방식으로 생성)
                sounds.shoot = createShootSound();
                sounds.reload = createReloadSound();
                sounds.hit = createHitSound();
                sounds.footstep = createFootstepSound();
            } catch (e) {
                console.warn('오디오 초기화 실패:', e);
            }
        } else if (audioContext.state === 'suspended') {
            audioContext.resume();
        }
    }, { once: true });
}

function createShootSound() {
    return () => {
        if (!audioContext) return;
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.1);
        oscillator.type = 'square';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    };
}

function createReloadSound() {
    return () => {
        if (!audioContext) return;
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 400;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
    };
}

function createHitSound() {
    return () => {
        if (!audioContext) return;
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 150;
        oscillator.type = 'sawtooth';
        
        gainNode.gain.setValueAtTime(0.4, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.2);
    };
}

function createFootstepSound() {
    return () => {
        if (!audioContext) return;
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 100;
        oscillator.type = 'square';
        
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    };
}

// ==================== 씬 초기화 ====================
function initScene() {
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:258',message:'initScene() entry',data:{threejsExists:typeof THREE!=='undefined'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H2'})}).catch(()=>{});
    // #endregion
    
    scene = new THREE.Scene();
    
    // 전역으로 scene 노출 (재장전 애니메이션 등에서 사용)
    if (typeof window !== 'undefined') {
        window.scene = scene;
    }
    
    // 고퀄리티 하늘 박스 - 더 선명한 하늘색과 그라데이션
    const skyGeometry = new THREE.SphereGeometry(600, 64, 64); // 더 큰 반경과 더 많은 세그먼트
    
    // 하늘색 그라데이션 셰이더 머티리얼
    const skyMaterial = new THREE.ShaderMaterial({
        uniforms: {
            topColor: { value: new THREE.Color(0x87CEEB) },    // 밝은 하늘색
            bottomColor: { value: new THREE.Color(0xE0F6FF) }, // 더 밝은 하늘색
            horizonColor: { value: new THREE.Color(0xADD8E6) }, // 지평선 색
            offset: { value: 10 },
            exponent: { value: 0.5 }
        },
        vertexShader: `
            varying vec3 vWorldPosition;
            void main() {
                vec4 worldPosition = modelMatrix * vec4(position, 1.0);
                vWorldPosition = worldPosition.xyz;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `,
        fragmentShader: `
            uniform vec3 topColor;
            uniform vec3 bottomColor;
            uniform vec3 horizonColor;
            uniform float offset;
            uniform float exponent;
            varying vec3 vWorldPosition;
            
            void main() {
                float h = normalize(vWorldPosition + offset).y;
                vec3 color;
                if (h > 0.0) {
                    color = mix(horizonColor, topColor, pow(h, exponent));
                } else {
                    color = mix(horizonColor, bottomColor, pow(-h, exponent));
                }
                gl_FragColor = vec4(color, 1.0);
            }
        `,
        side: THREE.BackSide
    });
    const sky = new THREE.Mesh(skyGeometry, skyMaterial);
    scene.add(sky);
    
    // 고품질 안개 효과
    scene.fog = new THREE.FogExp2(0x87CEEB, 0.0005); // 더 자연스러운 안개
    
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:277',message:'Scene created',data:{childrenCount:scene.children.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H2'})}).catch(()=>{});
    // #endregion
}

// ==================== 렌더러 초기화 ====================
function initRenderer() {
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:257',message:'initRenderer() entry',data:{threejsExists:typeof THREE!=='undefined'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H1,H2'})}).catch(()=>{});
    // #endregion
    
    const canvas = document.getElementById('gameCanvas');
    
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:260',message:'Canvas element lookup',data:{canvasFound:!!canvas,threejsExists:typeof THREE!=='undefined'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H1'})}).catch(()=>{});
    // #endregion
    
    if (!canvas) {
        // #region agent log
        fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:264',message:'Canvas not found error',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H1'})}).catch(()=>{});
        // #endregion
        throw new Error('Canvas element not found');
    }
    
    if (typeof THREE === 'undefined') {
        // #region agent log
        fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:270',message:'Three.js not loaded error',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H2'})}).catch(()=>{});
        // #endregion
        throw new Error('Three.js library not loaded');
    }
    
    renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        powerPreference: "high-performance"
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:285',message:'Renderer created successfully',data:{width:window.innerWidth,height:window.innerHeight},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H1,H2'})}).catch(()=>{});
    // #endregion
}

// ==================== 카메라 초기화 ====================
function initCamera() {
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:324',message:'initCamera() entry',data:{threejsExists:typeof THREE!=='undefined'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H2'})}).catch(()=>{});
    // #endregion
    
    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.set(0, 1.8, 0);
    
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:333',message:'Camera created',data:{position:{x:camera.position.x,y:camera.position.y,z:camera.position.z}},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H2'})}).catch(()=>{});
    // #endregion
}

// ==================== 조명 초기화 ====================
function initLighting() {
    // PremiumGraphics가 있으면 그것이 조명을 담당
    if (typeof PremiumGraphics !== 'undefined') {
        return; // PremiumGraphics가 조명 설정
    }
    
    // 기본 조명 (PremiumGraphics가 없을 때)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(50, 100, 50);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 4096;
    directionalLight.shadow.mapSize.height = 4096;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 500;
    directionalLight.shadow.camera.left = -200;
    directionalLight.shadow.camera.right = 200;
    directionalLight.shadow.camera.top = 200;
    directionalLight.shadow.camera.bottom = -200;
    directionalLight.shadow.bias = -0.0001;
    directionalLight.shadow.normalBias = 0.02;
    directionalLight.shadow.radius = 8;
    scene.add(directionalLight);
    
    const hemisphereLight = new THREE.HemisphereLight(0x87CEEB, 0x362d1d, 0.4);
    scene.add(hemisphereLight);
}

// ==================== 맵 초기화 ====================
function initMap() {
    // 고퀄리티 지면 - 더 큰 맵과 더 많은 세그먼트
    const groundSize = 400; // 맵 크기 증가
    const segments = 200; // 고해상도 지형 (세밀한 디테일)
    const groundGeometry = new THREE.PlaneGeometry(groundSize, groundSize, segments, segments);
    
    // 약간의 높이 변화를 위한 버텍스 조정 (자연스러운 지형)
    const vertices = groundGeometry.attributes.position.array;
    for (let i = 0; i < vertices.length; i += 3) {
        const x = vertices[i];
        const z = vertices[i + 2];
        // 부드러운 지형 변화 (작은 언덕과 계곡)
        const height = Math.sin(x * 0.02) * Math.cos(z * 0.02) * 0.5 +
                      Math.sin(x * 0.05) * Math.cos(z * 0.05) * 0.2 +
                      Math.random() * 0.1;
        vertices[i + 1] = height; // Y 축 높이
    }
    groundGeometry.attributes.position.needsUpdate = true;
    groundGeometry.computeVertexNormals(); // 정상 벡터 재계산 (조명 효과 향상)
    
    // 고퀄리티 잔디 텍스처 생성
    const groundTexture = createGroundTexture();
    
    // 노멀맵 생성 (3D 효과)
    const normalMap = createNormalMap(2048);
    
    // 고품질 잔디 재질
    const groundMaterial = new THREE.MeshStandardMaterial({
        map: groundTexture,
        normalMap: normalMap,
        color: 0x7cb342,
        roughness: 0.9,
        metalness: 0.0,
        aoMapIntensity: 0.5,
        envMapIntensity: 1.0
    });
    
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    ground.castShadow = false;
    ground.userData.isGround = true;
    scene.add(ground);
    
    // 물리 엔진에 지면 추가
    if (typeof physicsEngine !== 'undefined' && physicsEngine) {
        physicsEngine.createStaticBody(ground, {
            friction: 0.95,
            restitution: 0
        });
    }
}

// 노멀맵 생성 (3D 효과를 위한)
function createNormalMap(size = 1024) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    
    // 기본 노멀맵 (약간의 불규칙성)
    const imageData = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const idx = (y * size + x) * 4;
            const nx = (Math.random() * 2 - 1) * 0.3;
            const ny = (Math.random() * 2 - 1) * 0.3;
            const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
            
            // 노멀맵 형식: R = (nx + 1) * 0.5, G = (ny + 1) * 0.5, B = (nz + 1) * 0.5
            imageData.data[idx] = Math.floor((nx + 1) * 127.5);     // R
            imageData.data[idx + 1] = Math.floor((ny + 1) * 127.5); // G
            imageData.data[idx + 2] = Math.floor((nz + 1) * 127.5); // B
            imageData.data[idx + 3] = 255;                           // A
        }
    }
    ctx.putImageData(imageData, 0, 0);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(8, 8);
    return texture;
}

function createGroundTexture() {
    const canvas = document.createElement('canvas');
    // 고해상도 텍스처 (2048x2048)
    canvas.width = 2048;
    canvas.height = 2048;
    const ctx = canvas.getContext('2d');
    
    // 고퀄리티 잔디 베이스 그라데이션
    const gradient1 = ctx.createRadialGradient(1024, 1024, 0, 1024, 1024, 1024);
    gradient1.addColorStop(0, '#7cb342');  // 밝은 잔디색
    gradient1.addColorStop(0.3, '#689f38'); // 중간 잔디색
    gradient1.addColorStop(0.6, '#558b2f'); // 어두운 잔디색
    gradient1.addColorStop(1, '#33691e');   // 매우 어두운 잔디색
    ctx.fillStyle = gradient1;
    ctx.fillRect(0, 0, 2048, 2048);
    
    // 추가 잔디 패턴 (다양한 그린 톤)
    for (let i = 0; i < 50; i++) {
        const x = Math.random() * 2048;
        const y = Math.random() * 2048;
        const radius = 30 + Math.random() * 40;
        const gradient2 = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient2.addColorStop(0, `rgba(${100 + Math.random() * 40}, ${140 + Math.random() * 40}, ${40 + Math.random() * 30}, 0.6)`);
        gradient2.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = gradient2;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // 잔디 섬유 패턴 (세밀한 디테일)
    ctx.strokeStyle = 'rgba(76, 175, 80, 0.3)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 500; i++) {
        const x1 = Math.random() * 2048;
        const y1 = Math.random() * 2048;
        const length = 5 + Math.random() * 15;
        const angle = Math.random() * Math.PI * 2;
        const x2 = x1 + Math.cos(angle) * length;
        const y2 = y1 + Math.sin(angle) * length;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }
    
    // 고급 노이즈 패턴 (퍼린 노이즈)
    const imageData = ctx.getImageData(0, 0, 2048, 2048);
    for (let y = 0; y < 2048; y++) {
        for (let x = 0; x < 2048; x++) {
            const idx = (y * 2048 + x) * 4;
            // 부드러운 노이즈
            const noise = (Math.random() * 30 - 15) * (1 - (Math.abs(x - 1024) + Math.abs(y - 1024)) / 2048);
            imageData.data[idx] = Math.max(0, Math.min(255, imageData.data[idx] + noise * 0.5)); // R
            imageData.data[idx + 1] = Math.max(0, Math.min(255, imageData.data[idx + 1] + noise * 0.7)); // G (녹색 강조)
            imageData.data[idx + 2] = Math.max(0, Math.min(255, imageData.data[idx + 2] + noise * 0.3)); // B
        }
    }
    ctx.putImageData(imageData, 0, 0);
    
    // 명도/대비 조정을 위한 추가 레이어
    const overlayGradient = ctx.createLinearGradient(0, 0, 2048, 2048);
    overlayGradient.addColorStop(0, 'rgba(124, 179, 66, 0.1)');
    overlayGradient.addColorStop(0.5, 'rgba(0, 0, 0, 0)');
    overlayGradient.addColorStop(1, 'rgba(86, 139, 47, 0.15)');
    ctx.fillStyle = overlayGradient;
    ctx.fillRect(0, 0, 2048, 2048);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(8, 8);
    texture.anisotropy = 16; // 고품질 필터링
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    return texture;
}

// 서버에서 받은 맵 데이터로 장애물 생성
function createObstacles(obstaclesData) {
    obstacles = [];
    
    obstaclesData.forEach(obs => {
        let geometry, material, mesh;
        
        if (obs.type === 'box') {
            geometry = new THREE.BoxGeometry(
                obs.size.width,
                obs.size.height,
                obs.size.depth
            );
            
            // 구조물 타입별 재질
            let color = 0x8b4513; // 기본 갈색
            let roughness = 0.9;
            let metalness = 0.1;
            
            switch(obs.structType) {
                case 'bomb_site':
                    color = 0xa0522d;
                    roughness = 0.8;
                    break;
                case 'base':
                    color = 0x696969;
                    roughness = 0.7;
                    metalness = 0.2;
                    break;
                case 'sniper_tower':
                    color = 0x708090;
                    roughness = 0.6;
                    metalness = 0.3;
                    break;
                case 'watchtower':
                case 'watchtower_platform':
                    color = 0x556b2f;
                    roughness = 0.85;
                    break;
                case 'rock':
                    color = 0x555555;
                    roughness = 1.0;
                    metalness = 0.0;
                    break;
                case 'stair':
                    color = 0x654321;
                    roughness = 0.95;
                    break;
                case 'barrel':
                    color = 0x2f4f4f;
                    roughness = 0.7;
                    metalness = 0.4;
                    break;
                case 'pillar':
                    color = 0x8b7355;
                    roughness = 0.8;
                    break;
                case 'building':
                    color = 0x696969;
                    roughness = 0.75;
                    break;
                default:
                    color = 0x8b4513;
            }
            
            material = new THREE.MeshStandardMaterial({
                color: color,
                roughness: roughness,
                metalness: metalness
            });
            
            mesh = new THREE.Mesh(geometry, material);
            mesh.position.set(obs.position.x, obs.position.y, obs.position.z);
            
            // 회전 설정
            if (obs.rotation) {
                mesh.rotation.set(obs.rotation.x || 0, obs.rotation.y || 0, obs.rotation.z || 0);
            }
            
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            mesh.userData.isObstacle = true;
            mesh.userData.structType = obs.structType;
            scene.add(mesh);
            obstacles.push(mesh);
            
        } else if (obs.type === 'cylinder') {
            geometry = new THREE.CylinderGeometry(
                obs.size.radius,
                obs.size.radius,
                obs.size.height,
                16 // 세그먼트 수
            );
            
            // 기둥/나무 재질
            let color = 0x8b7355;
            if (obs.structType === 'watchtower') {
                color = 0x708090;
            } else if (obs.structType === 'pillar') {
                color = 0x8b7355;
            }
            
            material = new THREE.MeshStandardMaterial({
                color: color,
                roughness: 0.8,
                metalness: 0.1
            });
            
            mesh = new THREE.Mesh(geometry, material);
            mesh.position.set(obs.position.x, obs.position.y, obs.position.z);
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            mesh.userData.isObstacle = true;
            mesh.userData.structType = obs.structType;
            scene.add(mesh);
            obstacles.push(mesh);
        }
        
        // 물리 엔진에 정적 바디 추가
        if (mesh && typeof physicsEngine !== 'undefined' && physicsEngine) {
            physicsEngine.createStaticBody(mesh, {
                friction: 0.8,
                restitution: 0.1
            });
        }
    });
}

// ==================== UI 초기화 ====================
function initUI() {
    createCrosshair();
    createHealthBar();
    createAmmoDisplay();
    createScoreboard();
    createKillFeed();
    createMinimap();
}

function createCrosshair() {
    const crosshairContainer = document.createElement('div');
    crosshairContainer.id = 'crosshair';
    crosshairContainer.innerHTML = `
        <div class="crosshair-line crosshair-top"></div>
        <div class="crosshair-line crosshair-bottom"></div>
        <div class="crosshair-line crosshair-left"></div>
        <div class="crosshair-line crosshair-right"></div>
        <div class="crosshair-dot"></div>
    `;
    document.body.appendChild(crosshairContainer);
    crosshair = crosshairContainer;
}

function createHealthBar() {
    healthBar = document.getElementById('healthBar');
    updateHealthBar(playerState.health);
}

function createAmmoDisplay() {
    const ammoContainer = document.createElement('div');
    ammoContainer.id = 'ammoDisplay';
    ammoContainer.innerHTML = `
        <div id="ammoCount">30 / 30</div>
        <div id="reloadIndicator" style="display: none;">재장전 중...</div>
    `;
    document.body.appendChild(ammoContainer);
    ammoDisplay = ammoContainer;
    updateAmmoDisplay();
}

function createScoreboard() {
    const scoreboardContainer = document.createElement('div');
    scoreboardContainer.id = 'scoreboard';
    scoreboardContainer.innerHTML = `
        <div class="scoreboard-header">스코어보드</div>
        <div class="scoreboard-list"></div>
    `;
    document.body.appendChild(scoreboardContainer);
    scoreboard = scoreboardContainer;
}

function createKillFeed() {
    const killFeedContainer = document.createElement('div');
    killFeedContainer.id = 'killFeed';
    document.body.appendChild(killFeedContainer);
    killFeed = killFeedContainer;
}

function createMinimap() {
    const minimapContainer = document.createElement('div');
    minimapContainer.id = 'minimap';
    minimapContainer.innerHTML = `
        <canvas id="minimapCanvas" width="200" height="200"></canvas>
    `;
    document.body.appendChild(minimapContainer);
    minimap = minimapContainer;
}

// ==================== 네트워크 초기화 ====================
function initNetwork() {
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:488',message:'initNetwork() entry',data:{ioExists:typeof io!=='undefined'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H5'})}).catch(()=>{});
    // #endregion
    
    try {
        if (typeof io === 'undefined') {
            // #region agent log
            fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:492',message:'Socket.io not loaded',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H5'})}).catch(()=>{});
            // #endregion
            throw new Error('Socket.io library not loaded');
        }
        
        socket = io();
        
        // #region agent log
        fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:496',message:'socket.io() called',data:{socketCreated:!!socket},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H5'})}).catch(()=>{});
        // #endregion
        
        socket.on('connect', () => {
            console.log('✅ 서버에 연결되었습니다');
            // #region agent log
            fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:500',message:'Socket connected',data:{socketId:socket.id},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H5'})}).catch(()=>{});
            // #endregion
        });
        
        socket.on('disconnect', () => {
            console.warn('⚠️ 서버와 연결이 끊어졌습니다');
            // #region agent log
            fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:506',message:'Socket disconnected',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H5'})}).catch(()=>{});
            // #endregion
        });
        
        socket.on('connect_error', (error) => {
            console.error('❌ 서버 연결 오류:', error);
            // #region agent log
            fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:510',message:'Socket connect error',data:{error:error.message},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H5'})}).catch(()=>{});
            // #endregion
        });
    } catch (error) {
        console.error('❌ 네트워크 초기화 오류:', error);
        // #region agent log
        fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:515',message:'initNetwork() error',data:{error:error.message,stack:error.stack},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H5'})}).catch(()=>{});
        // #endregion
        return; // socket이 없으면 나머지 코드 실행 중단
    }
    
    // socket이 성공적으로 생성된 경우에만 이벤트 리스너 등록
    if (!socket) {
        console.error('❌ Socket 생성 실패');
        return;
    }
    
    socket.on('playerId', (id) => {
        myPlayerId = id;
        console.log('내 플레이어 ID:', myPlayerId);
        
        // 이름 입력 모달 표시
        if (typeof showNameInput === 'function') {
            showNameInput((name) => {
                // 이름 저장
                localStorage.setItem('playerName', name);
                
                // 서버에 이름 전송
                if (socket && typeof socket.emit === 'function') {
                    socket.emit('setName', name);
                }
            });
        }
    });
    
    socket.on('gameState', (state) => {
        gameConfig = state.config || {};
        
        // 클라이언트 무기 데이터와 서버 데이터 병합
        if (typeof CLIENT_WEAPONS !== 'undefined') {
            weapons = { ...CLIENT_WEAPONS, ...(state.weapons || {}) };
        } else {
            weapons = state.weapons || {};
        }
        
        currentWeapon = state.players?.[myPlayerId]?.weapon || 'ASSAULT_RIFLE';
        createObstacles(state.obstacles || []);
        gameItems = state.items || [];
        renderItems(gameItems);
        
        Object.values(state.players || {}).forEach(player => {
            if (player.id !== myPlayerId) {
                addPlayer(player);
            }
        });
        
        // 고급 무기 선택 UI 생성
        if (typeof createAdvancedWeaponSelectUI === 'function') {
            createAdvancedWeaponSelectUI();
        } else if (Object.keys(weapons).length > 0) {
            createWeaponSelectUI();
        }
        
        // 초기 무기 설정
        if (typeof changeWeapon === 'function' && weapons[currentWeapon]) {
            changeWeapon(currentWeapon, weapons[currentWeapon]);
        }
    });
    
    socket.on('playerData', (data) => {
        playerState.health = data.health;
        playerState.ammo = data.ammo;
        playerState.magazine = data.magazine;
        playerState.kills = data.kills || 0;
        playerState.deaths = data.deaths || 0;
        playerState.money = data.money || 0;
        updateHealthBar(data.health);
        updateAmmoDisplay();
        
        // CS UI 업데이트
        if (typeof updateMoney === 'function') {
            updateMoney(data.money || 0);
        }
    });
    
    // CS 스타일 이벤트
    socket.on('roundStart', (data) => {
        if (typeof updateRoundInfo === 'function') {
            updateRoundInfo(data);
        }
        
        // 라운드 타이머 시작
        if (typeof updateRoundTimer === 'function') {
            clearInterval(window.roundTimerInterval);
            window.roundTimerInterval = setInterval(() => {
                if (!data.roundStartTime) return;
                const elapsed = Date.now() - data.roundStartTime;
                const timeLeft = Math.max(0, (data.roundTime || 115000) - elapsed);
                updateRoundTimer(Math.floor(timeLeft / 1000));
                
                if (timeLeft <= 0) {
                    clearInterval(window.roundTimerInterval);
                }
            }, 100);
        }
    });
    
    socket.on('roundTimerUpdate', (data) => {
        if (typeof updateRoundTimer === 'function') {
            updateRoundTimer(data.timeLeft);
        }
    });
    
    socket.on('roundPhaseChange', (data) => {
        if (data.phase === 'live') {
            console.log('라운드 시작!');
        }
    });
    
    socket.on('roundEnd', (data) => {
        console.log('라운드 종료:', data);
        // 5초 후 다음 라운드 시작
    });
    
    socket.on('bombPlanted', (data) => {
        console.log('폭탄 설치:', data);
        if (typeof updateBombTimer === 'function') {
            const interval = setInterval(() => {
                const elapsed = Date.now() - data.plantedTime;
                const timeLeft = 40000 - elapsed;
                if (timeLeft > 0) {
                    updateBombTimer(timeLeft);
                } else {
                    clearInterval(interval);
                }
            }, 100);
        }
    });
    
    socket.on('bombDefuseStart', (data) => {
        if (typeof updateDefuseProgress === 'function') {
            const defuseTime = data.defuseTime || 10000;
            const startTime = Date.now();
            const interval = setInterval(() => {
                const elapsed = Date.now() - startTime;
                const progress = elapsed / defuseTime;
                if (progress < 1) {
                    updateDefuseProgress(progress, data.hasKit);
                } else {
                    clearInterval(interval);
                    updateDefuseProgress(0);
                }
            }, 50);
        }
    });
    
    socket.on('bombDefuseCanceled', () => {
        if (typeof updateDefuseProgress === 'function') {
            updateDefuseProgress(0);
        }
    });
    
    socket.on('killFeed', (data) => {
        if (typeof addKillFeedEntry === 'function') {
            addKillFeedEntry(data);
        }
    });
    
    socket.on('buySuccess', (data) => {
        if (typeof showBuyResult === 'function') {
            showBuyResult(true, data.weapon || data.item, '');
        }
        if (typeof updateMoney === 'function' && data.money !== undefined) {
            updateMoney(data.money);
        }
    });
    
    socket.on('buyFailed', (data) => {
        if (typeof showBuyResult === 'function') {
            showBuyResult(false, '', data.reason || '알 수 없는 오류');
        }
    });
    
    socket.on('playerDied', (data) => {
        if (data.id === myPlayerId) {
            // 관전 모드 활성화
            if (typeof enableSpectatorMode === 'function') {
                // 가장 가까운 플레이어 관전
                setTimeout(() => {
                    const alivePlayers = Object.values(players).filter(p => p.health > 0);
                    if (alivePlayers.length > 0) {
                        enableSpectatorMode(alivePlayers[0].id);
                    }
                }, 1000);
            }
        }
    });
    
    socket.on('playerRespawned', (data) => {
        if (data.id === myPlayerId) {
            if (typeof disableSpectatorMode === 'function') {
                disableSpectatorMode();
            }
        }
    });
    
    socket.on('playerJoined', (playerData) => {
        addPlayer(playerData);
    });
    
    socket.on('playerLeft', (playerId) => {
        removePlayer(playerId);
        // 최적화 스케줄러에서도 제거
        if (typeof removePlayerOptimized === 'function') {
            removePlayerOptimized(playerId);
        }
    });
    
    // 플레이어 이름 변경
    socket.on('playerNameChanged', (data) => {
        if (players[data.id]) {
            players[data.id].name = data.name;
            // 플레이어 메시 이름 태그 업데이트
            updatePlayerNameTag(data.id, data.name);
        }
    });
    
    socket.on('playerMoved', (data) => {
        if (players[data.id]) {
            const player = players[data.id];
            // 향상된 인터폴레이션을 위한 업데이트 추가
            if (typeof addPlayerUpdate === 'function') {
                const position = new THREE.Vector3(
                    data.position.x,
                    data.position.y || 0,
                    data.position.z
                );
                addPlayerUpdate(data.id, position, data.rotation.y, data.timestamp || Date.now());
            }
            
            // 기존 호환성 유지
            player.targetPosition = new THREE.Vector3(
                data.position.x,
                data.position.y || 0,
                data.position.z
            );
            player.targetRotation = data.rotation.y;
        }
    });
    
    // 서버 위치 확인 (서버 권한)
    socket.on('playerPositionConfirmed', (data) => {
        if (typeof applyServerCorrection === 'function' && camera) {
            const serverPos = new THREE.Vector3(
                data.position.x,
                data.position.y + 1.8, // 카메라 높이 보정
                data.position.z
            );
            applyServerCorrection(serverPos, data.rotation.y);
        }
    });
    
    socket.on('playerJumped', (playerId) => {
        if (players[playerId]) {
            // 다른 플레이어 점프 애니메이션
        }
    });
    
    socket.on('bulletShot', (bulletData) => {
        addBullet(bulletData);
        
            // 발사자가 자신이면 발사 효과
        if (bulletData.playerId === myPlayerId) {
            const dir = new THREE.Vector3(
                bulletData.direction.x,
                bulletData.direction.y,
                bulletData.direction.z
            );
            const pos = new THREE.Vector3(
                bulletData.position.x,
                bulletData.position.y,
                bulletData.position.z
            );
            
            // 3D 발사 애니메이션
            const weaponGroup = (typeof currentWeaponModel !== 'undefined' && currentWeaponModel) ? currentWeaponModel : 
                               (typeof window !== 'undefined' && window.weaponGroup) ? window.weaponGroup : null;
            if (weaponGroup) {
                const weaponData = weapons[currentWeapon] || weapons['ASSAULT_RIFLE'];
                if (typeof create3DFireAnimation === 'function') {
                    const fireAnim = create3DFireAnimation(weaponGroup, weaponData);
                    if (fireAnim && fireAnim.play) {
                        fireAnim.play();
                    }
                }
            }
            
            // 고급 발사 효과
            const weaponData = weapons[currentWeapon] || weapons['ASSAULT_RIFLE'];
            if (typeof createAdvancedMuzzleFlash === 'function' && weaponData?.muzzleFlash) {
                createAdvancedMuzzleFlash(pos, dir, weaponData.muzzleFlash);
            } else {
                createMuzzleFlash(pos, dir);
            }
            
            // 탄피 배출 (3D)
            if (typeof create3DShellEject === 'function') {
                const weaponData = weapons[currentWeapon] || weapons['ASSAULT_RIFLE'];
                const shellType = weaponData?.category === 'shotgun' ? 'shotgun' : 
                                weaponData?.category === 'sniper' ? 'rifle' :
                                weaponData?.animation?.reloadType === 'cylinder' ? 'revolver' : 'standard';
                
                const muzzlePos = new THREE.Vector3(
                    camera.position.x,
                    camera.position.y - 0.2,
                    camera.position.z - 0.5
                );
                const velocity = new THREE.Vector3(
                    (Math.random() - 0.5) * 2,
                    1 + Math.random(),
                    2 + Math.random()
                );
                create3DShellEject(muzzlePos, velocity, shellType);
            } else if (typeof createShellEject === 'function') {
                createShellEject(pos, dir);
            }
            
            // 연기 효과
            if (typeof createGunSmoke === 'function') {
                createGunSmoke(pos);
            }
        }
    });
    
    socket.on('removeBullet', (bulletId) => {
        removeBullet(bulletId);
    });
    
    socket.on('bulletHit', (data) => {
        // 충돌 파티클 효과
        const bullet = bullets[data.bulletId];
        if (bullet) {
            createHitParticles(bullet.mesh.position);
        }
    });
    
    socket.on('playerHit', (data) => {
        if (data.id === myPlayerId) {
            playerState.health = data.health;
            updateHealthBar(data.health);
            showDamageEffect();
            if (sounds.hit && audioContext && audioContext.state === 'running') {
                sounds.hit();
            }
        } else if (players[data.id]) {
            players[data.id].health = data.health;
        }
    });
    
    socket.on('playerDied', (data) => {
        if (data.id === myPlayerId) {
            playerState.health = 0;
            updateHealthBar(0);
            showDeathScreen();
        } else if (players[data.id]) {
            players[data.id].health = 0;
            createDeathEffect(players[data.id].mesh.position);
        }
    });
    
    socket.on('playerRespawned', (playerData) => {
        if (playerData.id === myPlayerId) {
            camera.position.set(
                playerData.position.x,
                playerData.position.y + 1.8,
                playerData.position.z
            );
            playerState.health = 100;
            updateHealthBar(100);
            hideDeathScreen();
        } else if (players[playerData.id]) {
            players[playerData.id].mesh.position.set(
                playerData.position.x,
                playerData.position.y,
                playerData.position.z
            );
            players[playerData.id].health = 100;
        }
    });
    
    socket.on('ammoUpdate', (data) => {
        playerState.ammo = data.ammo;
        playerState.magazine = data.magazine;
        updateAmmoDisplay();
    });
    
    socket.on('reloadStart', () => {
        playerState.reloading = true;
        updateAmmoDisplay();
        
        const currentWeaponData = weapons[currentWeapon] || weapons['ASSAULT_RIFLE'];
        if (typeof playWeaponSound === 'function' && currentWeaponData) {
            playWeaponSound(currentWeaponData, 'reload');
        } else if (sounds.reload && audioContext && audioContext.state === 'running') {
            sounds.reload();
        }
        
        // 3D 재장전 애니메이션 (고급)
        const weaponGroup = (typeof currentWeaponModel !== 'undefined' && currentWeaponModel) ? currentWeaponModel : 
                           (typeof window !== 'undefined' && window.weaponGroup) ? window.weaponGroup : null;
        if (weaponGroup) {
            if (typeof create3DReloadAnimation === 'function') {
                try {
                    const reloadAnim = create3DReloadAnimation(weaponGroup, currentWeaponData);
                    if (reloadAnim && reloadAnim.play) {
                        reloadAnim.play();
                    }
                } catch (e) {
                    console.warn('3D 재장전 애니메이션 오류:', e);
                }
            }
        } else if (typeof animateWeaponReload === 'function' && currentWeaponData) {
            try {
                const reloadTime = currentWeaponData.reloadTime || 2000;
                animateWeaponReload(currentWeapon, reloadTime, currentWeaponData);
            } catch (e) {
                console.warn('재장전 애니메이션 오류:', e);
            }
        }
    });
    
    socket.on('reloadComplete', () => {
        playerState.reloading = false;
        updateAmmoDisplay();
    });
    
    socket.on('reloadNeeded', () => {
        // 재장전 필요 알림 (자동 재장전 트리거)
        if (!playerState.reloading) {
            socket.emit('reload');
        }
    });
    
    socket.on('outOfAmmo', () => {
        // 탄약 없음 알림
    });
    
    socket.on('killFeed', (data) => {
        addKillFeedEntry(data.killer, data.victim);
    });
    
    socket.on('scoreboard', (data) => {
        updateScoreboard(data);
    });
    
    socket.on('weaponChanged', (data) => {
        if (!data) return;
        
        try {
            if (data.weapon) {
                currentWeapon = data.weapon.id || data.weapon.name || currentWeapon;
                playerState.magazine = data.weapon.magazineSize || data.magazine || 30;
            }
            playerState.ammo = data.ammo !== undefined ? data.ammo : playerState.ammo;
            
            // 무기 변경 애니메이션
            if (typeof changeWeapon === 'function' && data.weapon) {
                try {
                    changeWeapon(currentWeapon, data.weapon);
                } catch (e) {
                    console.warn('무기 변경 오류:', e);
                }
            }
            
            updateAmmoDisplay();
            if (typeof updateWeaponUI === 'function' && data.weapon) {
                updateWeaponUI(data.weapon);
            }
        } catch (e) {
            console.error('weaponChanged 이벤트 처리 오류:', e);
        }
    });
    
    socket.on('explosion', (data) => {
        createExplosion(
            new THREE.Vector3(data.position.x, data.position.y, data.position.z),
            data.radius
        );
    });
    
    socket.on('itemPickedUp', (data) => {
        // 아이템 획득 효과
        const itemMesh = scene.children.find(child => 
            child.userData && child.userData.itemId === data.itemId
        );
        if (itemMesh) {
            scene.remove(itemMesh);
        }
    });
    
    socket.on('itemRespawned', (data) => {
        renderItems([data]);
    });
    
    socket.on('teamScores', (data) => {
        updateTeamScores(data);
    });
}

// ==================== 컨트롤 초기화 ====================
function initControls() {
    const canvas = document.getElementById('gameCanvas');
    
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('click', requestPointerLock);
    document.addEventListener('pointerlockchange', onPointerLockChange);
    window.addEventListener('resize', onWindowResize);
    
    // 마우스 휠로 포인터 락 해제 방지
    document.addEventListener('wheel', (e) => {
        e.preventDefault();
    }, { passive: false });
}

// ==================== 플레이어 관리 ====================
function addPlayer(playerData) {
    // 플레이어 모델 생성 (더 상세한 모델)
    const group = new THREE.Group();
    
    // 몸통
    const bodyGeometry = new THREE.CylinderGeometry(0.4, 0.4, 1.2, 8);
    const bodyMaterial = new THREE.MeshStandardMaterial({
        color: playerData.color || 0xff0000,
        roughness: 0.7,
        metalness: 0.1
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 0.6;
    body.castShadow = true;
    group.add(body);
    
    // 머리
    const headGeometry = new THREE.SphereGeometry(0.3, 16, 16);
    const headMaterial = new THREE.MeshStandardMaterial({
        color: 0xffdbac,
        roughness: 0.8
    });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.y = 1.5;
    head.castShadow = true;
    group.add(head);
    
    // 이름 태그
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = 256;
    canvas.height = 64;
    context.fillStyle = 'rgba(0, 0, 0, 0.5)';
    context.fillRect(0, 0, 256, 64);
    context.fillStyle = 'white';
    context.font = '32px Arial';
    context.textAlign = 'center';
    context.fillText(playerData.name || playerData.id, 128, 42);
    
    const texture = new THREE.CanvasTexture(canvas);
    const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(spriteMaterial);
    sprite.position.y = 2.2;
    sprite.scale.set(2, 0.5, 1);
    group.add(sprite);
    
    group.position.set(
        playerData.position.x,
        playerData.position.y,
        playerData.position.z
    );
    group.rotation.y = playerData.rotation?.y || 0;
    
    scene.add(group);
    
    players[playerData.id] = {
        id: playerData.id,
        mesh: group,
        nameSprite: sprite, // 이름 태그 스프라이트 저장
        health: playerData.health || 100,
        targetPosition: new THREE.Vector3(
            playerData.position.x,
            playerData.position.y,
            playerData.position.z
        ),
        targetRotation: playerData.rotation?.y || 0,
        name: playerData.name || playerData.id
    };
}

// 플레이어 이름 태그 업데이트
function updatePlayerNameTag(playerId, newName) {
    const player = players[playerId];
    if (!player || !player.nameSprite) return;
    
    // 새 캔버스로 이름 태그 재생성
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = 256;
    canvas.height = 64;
    context.fillStyle = 'rgba(0, 0, 0, 0.5)';
    context.fillRect(0, 0, 256, 64);
    context.fillStyle = 'white';
    context.font = '32px Arial';
    context.textAlign = 'center';
    context.fillText(newName, 128, 42);
    
    // 기존 텍스처 업데이트
    if (player.nameSprite.material.map) {
        player.nameSprite.material.map.dispose();
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    player.nameSprite.material.map = texture;
    player.nameSprite.material.needsUpdate = true;
    player.name = newName;
}

function removePlayer(playerId) {
    if (players[playerId]) {
        scene.remove(players[playerId].mesh);
        players[playerId].mesh.traverse(child => {
            if (child.geometry) child.geometry.dispose();
            if (child.material) {
                if (Array.isArray(child.material)) {
                    child.material.forEach(mat => mat.dispose());
                } else {
                    child.material.dispose();
                }
            }
        });
        delete players[playerId];
    }
}

// ==================== 총알 관리 ====================
function addBullet(bulletData) {
    if (!bulletData || !bulletData.position || !bulletData.direction) return;
    
    let bulletMesh;
    
    // 무기 타입에 따라 다른 총알 모델 사용
    if (typeof createDetailedBulletModel === 'function' || typeof createSpecialBulletModel === 'function') {
        const weaponId = bulletData.weaponId || currentWeapon || 'ASSAULT_RIFLE';
        const weapon = (weapons && weapons[weaponId]) || (weapons && weapons['ASSAULT_RIFLE']) || null;
        
        let caliber = '9mm';
        let bulletType = 'standard';
        
        if (weapon.category === 'sniper') {
            caliber = '7.62mm';
            bulletType = 'sniper';
        } else if (weapon.category === 'shotgun') {
            bulletType = 'shotgun';
        } else if (weapon.category === 'lmg' || weapon.category === 'assault_rifle') {
            caliber = '5.56mm';
        }
        
        // 특수 탄약
        if (weaponId.toLowerCase().includes('rocket')) {
            bulletType = 'rocket';
        }
        
        if (bulletType === 'shotgun' && typeof createShotgunShell === 'function') {
            bulletMesh = createShotgunShell();
        } else if (bulletType === 'rocket' && typeof createRocketModel === 'function') {
            bulletMesh = createRocketModel();
        } else if (typeof createDetailedBulletModel === 'function') {
            bulletMesh = createDetailedBulletModel(caliber, bulletType);
        } else {
            // 폴백: 기본 구체
            bulletMesh = createBasicBullet();
        }
    } else {
        // 폴백: 기본 구체
        bulletMesh = createBasicBullet();
    }
    
    if (!bulletMesh) {
        bulletMesh = createBasicBullet();
    }
    
    const posX = bulletData.position.x || 0;
    const posY = bulletData.position.y || 0;
    const posZ = bulletData.position.z || 0;
    
    bulletMesh.position.set(posX, posY, posZ);
    bulletMesh.castShadow = true;
    bulletMesh.receiveShadow = false;
    
    // 총알 방향 설정
    const dirX = bulletData.direction.x || 0;
    const dirY = bulletData.direction.y || -1;
    const dirZ = bulletData.direction.z || 0;
    
    const direction = new THREE.Vector3(dirX, dirY, dirZ);
    if (direction.length() > 0) {
        direction.normalize();
        bulletMesh.lookAt(
            bulletMesh.position.x + direction.x,
            bulletMesh.position.y + direction.y,
            bulletMesh.position.z + direction.z
        );
        bulletMesh.rotateX(Math.PI / 2); // 총알이 앞으로 향하도록
    }
    
    if (scene) {
        scene.add(bulletMesh);
    }
    
    // 궤적 효과 (개선된 버전)
    const startPos = new THREE.Vector3(
        bulletData.position.x,
        bulletData.position.y,
        bulletData.position.z
    );
    const dir = new THREE.Vector3(
        bulletData.direction.x,
        bulletData.direction.y,
        bulletData.direction.z
    );
    
    if (typeof createBulletTracer === 'function') {
        // 무기별 다른 색상
        let tracerColor = 0xffff00; // 기본 노란색
        const weaponId = bulletData.weaponId || currentWeapon || 'ASSAULT_RIFLE';
        if (weaponId.toLowerCase().includes('sniper')) {
            tracerColor = 0xff0000; // 저격총: 빨간색
        } else if (weaponId.toLowerCase().includes('shotgun')) {
            tracerColor = 0x00ff00; // 샷건: 초록색
        }
        
        createBulletTracer(startPos, dir, tracerColor, 10);
    } else if (typeof createBulletTrail === 'function') {
        createBulletTrail(bulletData.position, bulletData.direction);
    }
    
        bullets[bulletData.id] = {
        id: bulletData.id,
        mesh: bulletMesh,
        direction: direction,
        speed: bulletData.speed || 80,
        createdAt: Date.now(),
        direction: new THREE.Vector3(
            bulletData.direction.x,
            bulletData.direction.y,
            bulletData.direction.z
        ).normalize(),
        speed: bulletData.speed || 80
    };
}

function removeBullet(bulletId) {
    if (bullets[bulletId]) {
        scene.remove(bullets[bulletId].mesh);
        bullets[bulletId].mesh.geometry.dispose();
        bullets[bulletId].mesh.material.dispose();
        delete bullets[bulletId];
    }
}

// ==================== 파티클 효과 ====================
function createMuzzleFlash(position, direction) {
    const flashGeometry = new THREE.SphereGeometry(0.2, 8, 8);
    const flashMaterial = new THREE.MeshBasicMaterial({
        color: 0xffaa00,
        transparent: true,
        opacity: 1
    });
    const flash = new THREE.Mesh(flashGeometry, flashMaterial);
    flash.position.set(position.x, position.y, position.z);
    scene.add(flash);
    
    const light = new THREE.PointLight(0xffaa00, 2, 5);
    light.position.copy(flash.position);
    scene.add(light);
    
    let opacity = 1;
    const fade = () => {
        opacity -= 0.1;
        if (opacity > 0) {
            flashMaterial.opacity = opacity;
            light.intensity = opacity * 2;
            requestAnimationFrame(fade);
        } else {
            scene.remove(flash);
            scene.remove(light);
            flash.geometry.dispose();
            flash.material.dispose();
        }
    };
    setTimeout(fade, 50);
}

function createBulletTrail(position, directionVec) {
    // 총알 궤적 파티클 (선형 파티클) - 성능을 위해 간단하게
    // 실제로는 총알 자체의 빛 효과로 대체 가능
}

// 무기 선택 UI 생성
function createWeaponSelectUI() {
    if (weaponSelectUI) return;
    
    const container = document.createElement('div');
    container.id = 'weaponSelect';
    container.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        gap: 10px;
        z-index: 200;
        pointer-events: auto;
    `;
    
    Object.keys(weapons).forEach((weaponId, index) => {
        const weapon = weapons[weaponId];
        const button = document.createElement('div');
        button.className = 'weapon-button';
        button.textContent = `${index + 1}. ${weapon.name}`;
        button.style.cssText = `
            padding: 10px 15px;
            background: rgba(0, 0, 0, 0.7);
            border: 2px solid rgba(255, 255, 255, 0.3);
            border-radius: 5px;
            color: white;
            cursor: pointer;
            font-size: 12px;
            transition: all 0.2s;
        `;
        
        button.addEventListener('mouseenter', () => {
            button.style.background = 'rgba(255, 255, 255, 0.2)';
        });
        button.addEventListener('mouseleave', () => {
            button.style.background = 'rgba(0, 0, 0, 0.7)';
        });
        
        button.addEventListener('click', () => {
            socket.emit('changeWeapon', weaponId);
        });
        
        container.appendChild(button);
    });
    
    document.body.appendChild(container);
    weaponSelectUI = container;
}

// 아이템 렌더링
function renderItems(itemsData) {
    itemsData.forEach(item => {
        if (item.lastTaken > 0) return;
        
        let itemMesh;
        const geometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
        let material;
        
        switch(item.type) {
            case 'health_pack':
                material = new THREE.MeshStandardMaterial({ color: 0xff0000, emissive: 0xff0000, emissiveIntensity: 0.5 });
                break;
            case 'ammo_pack':
                material = new THREE.MeshStandardMaterial({ color: 0xffff00, emissive: 0xffff00, emissiveIntensity: 0.5 });
                break;
            case 'armor':
                material = new THREE.MeshStandardMaterial({ color: 0x00ff00, emissive: 0x00ff00, emissiveIntensity: 0.5 });
                break;
            default:
                material = new THREE.MeshStandardMaterial({ color: 0xffffff });
        }
        
        itemMesh = new THREE.Mesh(geometry, material);
        itemMesh.position.set(item.position.x, item.position.y, item.position.z);
        itemMesh.userData.itemId = item.id;
        itemMesh.userData.itemType = item.type;
        scene.add(itemMesh);
        
        // 회전 애니메이션
        const animate = () => {
            if (itemMesh.parent) {
                itemMesh.rotation.y += 0.02;
                itemMesh.position.y = item.position.y + Math.sin(Date.now() / 500) * 0.2;
                requestAnimationFrame(animate);
            }
        };
        animate();
    });
}

// 폭발 효과
function createExplosion(position, radius) {
    // 폭발 파티클
    for (let i = 0; i < 50; i++) {
        const geometry = new THREE.SphereGeometry(0.1, 4, 4);
        const material = new THREE.MeshBasicMaterial({
            color: new THREE.Color().setHSL(Math.random() * 0.1, 1, 0.5),
            transparent: true,
            opacity: 1
        });
        const particle = new THREE.Mesh(geometry, material);
        particle.position.copy(position);
        
        const velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 10,
            Math.random() * 8,
            (Math.random() - 0.5) * 10
        );
        
        scene.add(particle);
        
        let life = 1;
        const update = () => {
            life -= 0.02;
            if (life > 0) {
                particle.position.add(velocity.clone().multiplyScalar(0.1));
                velocity.multiplyScalar(0.98);
                material.opacity = life;
                particle.scale.multiplyScalar(1.05);
                requestAnimationFrame(update);
            } else {
                scene.remove(particle);
                geometry.dispose();
                material.dispose();
            }
        };
        update();
    }
    
    // 폭발 빛
    const light = new THREE.PointLight(0xff6600, 5, radius * 2);
    light.position.copy(position);
    scene.add(light);
    
    setTimeout(() => {
        scene.remove(light);
    }, 200);
}

// 아이템 획득 시도
function tryPickupItem() {
    if (!camera) return;
    
    const cameraPos = camera.position;
    gameItems.forEach(item => {
        if (item.lastTaken > 0) return;
        
        const dx = item.position.x - cameraPos.x;
        const dz = item.position.z - cameraPos.z;
        const distance = Math.sqrt(dx * dx + dz * dz);
        
        if (distance < 3) {
            socket.emit('pickupItem', item.id);
        }
    });
}

// 설정 메뉴 토글
function toggleSettingsMenu() {
    let menu = document.getElementById('settingsMenu');
    if (!menu) {
        menu = document.createElement('div');
        menu.id = 'settingsMenu';
        menu.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.9);
            padding: 30px;
            border-radius: 10px;
            z-index: 1000;
            color: white;
            min-width: 400px;
        `;
        menu.innerHTML = `
            <h2>설정</h2>
            <div style="margin: 20px 0;">
                <label>마우스 감도: <input type="range" id="sensitivity" min="0.5" max="3" step="0.1" value="1"></label>
            </div>
            <div style="margin: 20px 0;">
                <label>음량: <input type="range" id="volume" min="0" max="1" step="0.1" value="0.5"></label>
            </div>
            <button id="closeSettings" style="padding: 10px 20px; margin-top: 20px;">닫기</button>
        `;
        document.body.appendChild(menu);
        
        document.getElementById('closeSettings').addEventListener('click', () => {
            menu.style.display = 'none';
        });
    }
    
    menu.style.display = menu.style.display === 'none' ? 'block' : 'none';
}

// 팀 점수 업데이트
function updateTeamScores(scores) {
    let scoreDisplay = document.getElementById('teamScores');
    if (!scoreDisplay) {
        scoreDisplay = document.createElement('div');
        scoreDisplay.id = 'teamScores';
        scoreDisplay.style.cssText = `
            position: fixed;
            top: 80px;
            left: 20px;
            background: rgba(0, 0, 0, 0.8);
            padding: 15px;
            border-radius: 5px;
            z-index: 100;
            color: white;
        `;
        document.body.appendChild(scoreDisplay);
    }
    
    scoreDisplay.innerHTML = `
        <div style="color: #ff0000;">빨강: ${scores.red || 0}</div>
        <div style="color: #0000ff;">파랑: ${scores.blue || 0}</div>
    `;
}

function createHitParticles(position) {
    for (let i = 0; i < 10; i++) {
        const geometry = new THREE.SphereGeometry(0.05, 4, 4);
        const material = new THREE.MeshBasicMaterial({
            color: 0xff0000,
            transparent: true,
            opacity: 1
        });
        const particle = new THREE.Mesh(geometry, material);
        particle.position.copy(position);
        
        const velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 2,
            Math.random(),
            (Math.random() - 0.5) * 2
        ).normalize().multiplyScalar(Math.random() * 3 + 1);
        
        scene.add(particle);
        
        let life = 1;
        const update = () => {
            life -= 0.05;
            if (life > 0) {
                particle.position.add(velocity.clone().multiplyScalar(0.1));
                velocity.multiplyScalar(0.95);
                material.opacity = life;
                requestAnimationFrame(update);
            } else {
                scene.remove(particle);
                geometry.dispose();
                material.dispose();
            }
        };
        update();
    }
}

function createDeathEffect(position) {
    // 사망 시 폭발 효과
    for (let i = 0; i < 20; i++) {
        const geometry = new THREE.SphereGeometry(0.1, 4, 4);
        const material = new THREE.MeshBasicMaterial({
            color: new THREE.Color().setHSL(Math.random(), 1, 0.5),
            transparent: true,
            opacity: 1
        });
        const particle = new THREE.Mesh(geometry, material);
        particle.position.copy(position);
        
        const velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 4,
            Math.random() * 3,
            (Math.random() - 0.5) * 4
        );
        
        scene.add(particle);
        
        let life = 1;
        const update = () => {
            life -= 0.03;
            if (life > 0) {
                particle.position.add(velocity.clone().multiplyScalar(0.1));
                velocity.multiplyScalar(0.98);
                material.opacity = life;
                particle.scale.multiplyScalar(1.02);
                requestAnimationFrame(update);
            } else {
                scene.remove(particle);
                geometry.dispose();
                material.dispose();
            }
        };
        update();
    }
}

// ==================== 입력 처리 ====================
function onKeyDown(event) {
    keys[event.code] = true;
    
    if (event.code === 'Space' && !event.repeat) {
        event.preventDefault();
        jump();
    }
    
    if (event.code === 'KeyR' && !event.repeat && !playerState.reloading) {
        socket.emit('reload');
    }
    
    // 무기 선택 (1-9)
    if (event.code.startsWith('Digit') && !event.repeat) {
        const num = parseInt(event.code.replace('Digit', ''));
        if (num >= 1 && num <= 9) {
            const weaponIds = Object.keys(weapons);
            if (weaponIds[num - 1]) {
                socket.emit('changeWeapon', weaponIds[num - 1]);
            }
        }
    }
    
    // 설정 메뉴 (ESC)
    if (event.code === 'Escape') {
        toggleSettingsMenu();
    }
    
    // 아이템 획득 (E)
    if (event.code === 'KeyE' && !event.repeat) {
        tryPickupItem();
    }
}

function onKeyUp(event) {
    keys[event.code] = false;
}

function onMouseDown(event) {
    if (isPointerLocked) {
        if (event.button === 0) { // 왼쪽 클릭
            shoot();
        }
    }
}

let lastMouseMoveTime = 0;
function onMouseMove(event) {
    if (!isPointerLocked || !camera || !euler) return;
    
    try {
        const now = performance.now();
        const deltaTime = (now - lastMouseMoveTime) / 1000;
        lastMouseMoveTime = now;
        
        // deltaTime이 비정상적으로 크면 스킵
        if (deltaTime > 0.1) return;
        
        const sensitivity = 0.002;
        const movementX = (event.movementX || event.mozMovementX || 0) * sensitivity;
        const movementY = (event.movementY || event.mozMovementY || 0) * sensitivity;
        
        euler.setFromQuaternion(camera.quaternion);
        euler.y -= movementX;
        euler.x -= movementY;
        euler.x = Math.max(-PI_2, Math.min(PI_2, euler.x));
        camera.quaternion.setFromEuler(euler);
    } catch (error) {
        console.error('마우스 이동 처리 오류:', error);
    }
}

function requestPointerLock() {
    const canvas = document.getElementById('gameCanvas');
    if (!canvas) {
        console.warn('Canvas 요소를 찾을 수 없습니다');
        return;
    }
    canvas.requestPointerLock = canvas.requestPointerLock || canvas.mozRequestPointerLock;
    if (canvas.requestPointerLock) {
        canvas.requestPointerLock().catch(() => {
            console.log('포인터 락 실패');
        });
    }
}

function onPointerLockChange() {
    isPointerLocked = (
        document.pointerLockElement === document.getElementById('gameCanvas') ||
        document.mozPointerLockElement === document.getElementById('gameCanvas')
    );
    
    if (!isPointerLocked && crosshair) {
        crosshair.style.opacity = '0.3';
    } else if (crosshair) {
        crosshair.style.opacity = '1';
    }
}

function onWindowResize() {
    if (!camera || !renderer) return;
    
    try {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    } catch (error) {
        console.error('윈도우 리사이즈 오류:', error);
    }
}

// ==================== 게임플레이 함수 ====================
let lastShotTime = 0;
function shoot() {
    // 안전 체크
    if (!camera || !socket || playerState.reloading || playerState.health <= 0) return;
    if (!socket || typeof socket.emit !== 'function') {
        console.warn('Socket이 연결되지 않았습니다');
        return;
    }
    if (playerState.ammo <= 0) {
        socket.emit('reload');
        return;
    }
    
    const now = Date.now();
    const weaponKey = currentWeapon || 'GLOCK';
    const currentWeaponData = (weapons && weapons[weaponKey]) || 
                             (weapons && weapons['GLOCK']) || 
                             { fireRate: 400, spread: 0.02 };
    
    if (!currentWeaponData) return;
    
    // CS 밸런스 적용
    let csBalance = null;
    if (typeof CS_WEAPON_BALANCE !== 'undefined' && CS_WEAPON_BALANCE[weaponKey.toUpperCase()]) {
        csBalance = CS_WEAPON_BALANCE[weaponKey.toUpperCase()];
    }
    
    const fireRate = csBalance ? (60000 / csBalance.fireRate) : (currentWeaponData.fireRate || 400);
    if (now - lastShotTime < fireRate) return;
    lastShotTime = now;
    
    const direction = new THREE.Vector3();
    camera.getWorldDirection(direction);
    
    // CS 스타일 반동 패턴 적용
    if (csBalance && typeof applyCSRecoilPattern === 'function') {
        const shotsFired = (playerState.shotsFired || 0) + 1;
        playerState.shotsFired = shotsFired;
        direction = applyCSRecoilPattern(csBalance, shotsFired, direction);
    }
    
    // 레이캐스팅으로 정확한 충돌 위치 계산
    const hitY = camera.position.y; // 기본값
    
    if (typeof socket.emit === 'function') {
        // 클라이언트 시간 (지연 보정용)
        const clientTime = typeof getServerTime === 'function' ? getServerTime() : Date.now();
        
        socket.emit('shoot', {
            position: {
                x: camera.position.x || 0,
                y: (camera.position.y || 1.8) - 0.2,
                z: camera.position.z || 0
            },
            direction: {
                x: direction.x || 0,
                y: direction.y || -1,
                z: direction.z || 0
            },
            hitY: hitY,
            weapon: weaponKey,
            csBalance: csBalance,
            clientTime: clientTime // 지연 보정용
        });
    }
    
    // CS 사운드 재생
    if (typeof playCSSound === 'function') {
        const soundName = `${weaponKey.toLowerCase()}_shoot`;
        playCSSound(soundName);
    }
    
    // 화면 반동 효과
    if (camera) {
        const recoil = (currentWeaponData && currentWeaponData.recoil) || 0.01;
        camera.rotation.x += recoil * 0.01;
        camera.rotation.y += (Math.random() - 0.5) * recoil * 0.005;
        setTimeout(() => {
            if (camera) {
                camera.rotation.x -= recoil * 0.01 * 0.5;
                camera.rotation.y -= (Math.random() - 0.5) * recoil * 0.005 * 0.5;
            }
        }, 50);
    }
    
    if (sounds.shoot && audioContext && audioContext.state === 'running') {
        sounds.shoot();
    }
    
    // 발사 파티클
    const muzzlePos = new THREE.Vector3();
    camera.getWorldDirection(muzzlePos);
    muzzlePos.multiplyScalar(0.5);
    muzzlePos.add(camera.position);
    createMuzzleFlash(muzzlePos, direction);
}

function jump() {
    if (!camera || playerState.health <= 0) return;
    
    const usePhysics = typeof physicsEngine !== 'undefined' && physicsEngine;
    const playerBody = (camera.userData && camera.userData.physicsBody) || null;
    
    if (usePhysics && playerBody && physicsEngine) {
        try {
            // 물리 엔진을 사용한 점프
            if (playerState.onGround || playerState.canJump) {
                if (socket && typeof socket.emit === 'function') {
                    socket.emit('jump');
                }
                const jumpForce = gameConfig.JUMP_FORCE || 8;
                const mass = playerBody.mass || 1;
                const jumpImpulse = new THREE.Vector3(0, jumpForce * mass, 0);
                if (typeof physicsEngine.applyImpulse === 'function') {
                    physicsEngine.applyImpulse(playerBody, jumpImpulse);
                }
                playerState.onGround = false;
                playerState.canJump = false;
            }
        } catch (e) {
            console.warn('물리 엔진 점프 오류:', e);
            // 폴백: 기본 점프
            if (playerState.onGround) {
                if (socket && typeof socket.emit === 'function') {
                    socket.emit('jump');
                }
                playerState.velocity.y = gameConfig.JUMP_FORCE || 8;
                playerState.onGround = false;
            }
        }
    } else {
        // 기본 점프 시스템
        if (playerState.onGround && playerState.health > 0) {
            if (socket && typeof socket.emit === 'function') {
                socket.emit('jump');
            }
            playerState.velocity.y = gameConfig.JUMP_FORCE || 8;
            playerState.onGround = false;
        }
    }
}

// ==================== 물리 및 이동 ====================
let lastNetworkUpdate = 0;
let lastFootstepTime = 0;

function updatePlayerMovement(deltaTime) {
    if (!camera || playerState.health <= 0) return;
    
    const dt = deltaTime || 0.016;
    
    // 물리 엔진 사용 여부 확인
    const usePhysics = typeof physicsEngine !== 'undefined' && physicsEngine;
    
    // 플레이어 물리 바디 가져오기 또는 생성
    let playerBody = camera.userData ? camera.userData.physicsBody : null;
    if (!playerBody && usePhysics && camera) {
        try {
            // 플레이어를 캡슐 형태로 처리
            playerBody = physicsEngine.createRigidBody(camera, {
                type: 'kinematic', // 키보드로 제어하므로 kinematic
                mass: 1,
                friction: 0.8,
                restitution: 0
            });
            if (!camera.userData) camera.userData = {};
            camera.userData.physicsBody = playerBody;
        } catch (e) {
            console.warn('물리 바디 생성 오류:', e);
        }
    }
    
    const moveSpeed = keys['ShiftLeft'] ? (gameConfig.RUN_SPEED || 12) : (gameConfig.MOVE_SPEED || 8);
    
    const moveDirection = new THREE.Vector3(0, 0, 0);
    
    if (keys['KeyW']) moveDirection.z -= 1;
    if (keys['KeyS']) moveDirection.z += 1;
    if (keys['KeyA']) moveDirection.x -= 1;
    if (keys['KeyD']) moveDirection.x += 1;
    
    if (moveDirection.length() > 0) {
        moveDirection.normalize();
        
        // 카메라 방향에 맞춰 회전
        euler.setFromQuaternion(camera.quaternion);
        euler.x = 0;
        euler.z = 0;
        const quaternion = new THREE.Quaternion().setFromEuler(euler);
        moveDirection.applyQuaternion(quaternion);
        moveDirection.multiplyScalar(moveSpeed * dt);
        
        if (usePhysics && playerBody && physicsEngine) {
            try {
                // 물리 엔진을 사용한 이동
                const targetVelocity = moveDirection.clone().divideScalar(dt);
                if (typeof physicsEngine.setVelocity === 'function') {
                    physicsEngine.setVelocity(playerBody, targetVelocity);
                }
            } catch (e) {
                console.warn('물리 엔진 이동 오류:', e);
                // 폴백: 기본 이동
                if (camera && camera.position) {
                    camera.position.add(moveDirection);
                }
            }
        } else {
            // 기본 이동 시스템
            if (camera && camera.position) {
                camera.position.add(moveDirection);
            }
        }
        
        // 발걸음 소리
        const now = Date.now();
        if (now - lastFootstepTime > (keys['ShiftLeft'] ? 200 : 300)) {
            lastFootstepTime = now;
            if (sounds.footstep && audioContext && audioContext.state === 'running') {
                sounds.footstep();
            }
        }
        } else if (usePhysics && playerBody && physicsEngine) {
            try {
                // 정지 상태
                if (playerBody.velocity && typeof physicsEngine.setVelocity === 'function') {
                    const currentVel = playerBody.velocity.clone();
                    currentVel.x = 0;
                    currentVel.z = 0;
                    physicsEngine.setVelocity(playerBody, currentVel);
                }
            } catch (e) {
                console.warn('물리 엔진 정지 오류:', e);
            }
        }
    
    // 중력 및 점프
    if (usePhysics && playerBody && physicsEngine && camera && camera.position) {
        try {
            // 물리 엔진이 중력 처리
            
            // 지면 감지
            if (typeof physicsEngine.groundRaycast === 'function') {
                const groundHit = physicsEngine.groundRaycast(camera.position, 2);
                if (groundHit && playerBody.velocity && playerBody.velocity.y <= 0) {
                    const groundY = groundHit.point ? groundHit.point.y : 0;
                    if (camera.position.y <= groundY + 1.8) {
                        camera.position.y = groundY + 1.8;
                        if (playerBody.velocity.y < 0 && typeof physicsEngine.setVelocity === 'function') {
                            physicsEngine.setVelocity(playerBody, new THREE.Vector3(
                                playerBody.velocity.x || 0,
                                0,
                                playerBody.velocity.z || 0
                            ));
                        }
                        playerState.onGround = true;
                        playerState.canJump = true;
                    } else {
                        playerState.onGround = false;
                    }
                } else {
                    playerState.onGround = false;
                    if (playerBody.velocity && playerBody.velocity.y > 0) {
                        playerState.canJump = false;
                    }
                }
            }
        } catch (e) {
            console.warn('물리 엔진 지면 감지 오류:', e);
            // 폴백: 기본 시스템 사용
            if (camera.position.y < 1.8) {
                camera.position.y = 1.8;
                playerState.velocity.y = 0;
                playerState.onGround = true;
            }
        }
    } else {
        // 기본 중력 시스템
        const gravity = gameConfig.GRAVITY || 20;
        playerState.velocity.y -= gravity * deltaTime;
        
        // 점프 체크
        if (playerState.velocity.y > 0 || !playerState.onGround) {
            camera.position.y += playerState.velocity.y * deltaTime;
            
            // 지면 체크
            if (camera.position.y < 1.8) {
                camera.position.y = 1.8;
                playerState.velocity.y = 0;
                playerState.onGround = true;
            }
        } else {
            camera.position.y = 1.8;
            playerState.onGround = true;
        }
    }
    
    // 클라이언트 사이드 예측 상태 저장
    if (typeof savePredictionState === 'function') {
        savePredictionState();
    }
    
    // 예측 위치 저장
    if (typeof ClientPrediction !== 'undefined') {
        ClientPrediction.predictedPosition = camera.position.clone();
        ClientPrediction.predictedRotation = camera.quaternion.clone();
    }
    
    // 서버에 위치 전송 (최적화된 빈도)
    const now = Date.now();
    const updateInterval = 50; // 20Hz (기본값, 필요시 동적 조정)
    if (now - lastNetworkUpdate > updateInterval && socket) {
        lastNetworkUpdate = now;
        
        euler.setFromQuaternion(camera.quaternion);
        
        // 위치 데이터 압축 (있는 경우)
        let positionData = {
            x: camera.position.x,
            y: camera.position.y - 1.8,
            z: camera.position.z
        };
        
        if (typeof compressPosition === 'function' && NetworkOptimization?.compression?.enabled) {
            positionData = compressPosition(positionData);
        }
        
        socket.emit('playerMove', {
            position: positionData,
            rotation: {
                x: 0,
                y: euler.y,
                z: 0
            },
            moveVector: {
                x: moveDirection.x / (deltaTime || 0.016),
                z: moveDirection.z / (deltaTime || 0.016)
            },
            running: keys['ShiftLeft'],
            onGround: playerState.onGround,
            clientTime: now // 지연 보정용
        });
    }
}

// ==================== 업데이트 함수 ====================
// 기본 총알 생성 (폴백)
function createBasicBullet() {
    const geometry = new THREE.SphereGeometry(0.08, 8, 8);
    const material = new THREE.MeshStandardMaterial({
        color: 0xffd700,
        emissive: 0xffff00,
        emissiveIntensity: 0.5,
        metalness: 0.8,
        roughness: 0.2
    });
    return new THREE.Mesh(geometry, material);
}

function updateBullets(deltaTime) {
    if (!bullets || typeof bullets !== 'object') return;
    
    const dt = deltaTime || 0.016;
    Object.values(bullets).forEach(bullet => {
        if (!bullet || !bullet.mesh) return;
        if (!bullet.mesh.parent && scene) {
            scene.remove(bullet.mesh);
            delete bullets[bullet.id];
            return;
        }
        
        // 총알 이동
        if (!bullet.direction || !bullet.mesh.position) return;
        
        const speed = bullet.speed || 80;
        const moveDistance = speed * dt;
        
        bullet.mesh.position.x += (bullet.direction.x || 0) * moveDistance;
        bullet.mesh.position.y += (bullet.direction.y || 0) * moveDistance;
        bullet.mesh.position.z += (bullet.direction.z || 0) * moveDistance;
        
        // 총알 회전 (날아가는 모습)
        if (bullet.mesh.userData && bullet.mesh.userData.rotationSpeed) {
            const rot = bullet.mesh.userData.rotationSpeed;
            bullet.mesh.rotation.x += (rot.x || 0) * dt;
            bullet.mesh.rotation.y += (rot.y || 20) * dt;
            bullet.mesh.rotation.z += (rot.z || 0) * dt;
        } else {
            // 기본 회전
            bullet.mesh.rotation.y += 20 * dt;
        }
        
        // 로켓 추진기 불꽃 효과
        if (bullet.mesh.userData && bullet.mesh.userData.hasThrust) {
            // 추진 불꽃 파티클 (간단한 버전)
            // 실제로는 더 복잡한 파티클 시스템 사용 가능
        }
    });(bullet => {
        const move = bullet.direction.clone().multiplyScalar(bullet.speed * deltaTime);
        bullet.mesh.position.add(move);
        
        // 총알 회전 효과
        bullet.mesh.rotation.x += 0.1;
        bullet.mesh.rotation.y += 0.1;
    });
}

function updateOtherPlayers(deltaTime) {
    // 최적화된 멀티플레이어 시스템 사용 (있는 경우)
    if (typeof updateOtherPlayersOptimized === 'function') {
        updateOtherPlayersOptimized(deltaTime);
        return;
    }
    
    // 향상된 멀티플레이어 시스템 사용 (있는 경우)
    if (typeof updateOtherPlayersEnhanced === 'function') {
        updateOtherPlayersEnhanced(deltaTime);
        return;
    }
    
    // 기본 시스템 (폴백)
    Object.values(players).forEach(player => {
        if (player.targetPosition) {
            // 부드러운 보간
            const lerpFactor = 0.2;
            player.mesh.position.lerp(player.targetPosition, lerpFactor);
            player.mesh.rotation.y = THREE.MathUtils.lerp(
                player.mesh.rotation.y,
                player.targetRotation,
                lerpFactor
            );
        }
    });
}

let lastMinimapUpdate = 0;
function updateMinimap() {
    const now = performance.now();
    if (now - lastMinimapUpdate < 100) return; // 10Hz로 제한
    lastMinimapUpdate = now;
    
    const canvas = document.getElementById('minimapCanvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    const mapSize = gameConfig.MAP_SIZE || 200;
    const scale = size / mapSize;
    
    // 배경
    ctx.fillStyle = '#2a5a2a';
    ctx.fillRect(0, 0, size, size);
    
    // 중심선
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(size / 2, 0);
    ctx.lineTo(size / 2, size);
    ctx.moveTo(0, size / 2);
    ctx.lineTo(size, size / 2);
    ctx.stroke();
    
    // 다른 플레이어
    Object.values(players).forEach(player => {
        if (player.id !== myPlayerId && player.mesh) {
            const x = (player.mesh.position.x + mapSize / 2) * scale;
            const z = (player.mesh.position.z + mapSize / 2) * scale;
            ctx.fillStyle = player.health > 0 ? '#ff0000' : '#666';
            ctx.beginPath();
            ctx.arc(x, z, 3, 0, Math.PI * 2);
            ctx.fill();
        }
    });
    
    // 자신
    if (camera) {
        const x = (camera.position.x + mapSize / 2) * scale;
        const z = (camera.position.z + mapSize / 2) * scale;
        ctx.fillStyle = '#00ff00';
        ctx.beginPath();
        ctx.arc(x, z, 4, 0, Math.PI * 2);
        ctx.fill();
        
        // 방향 표시
        const dir = new THREE.Vector3();
        camera.getWorldDirection(dir);
        ctx.strokeStyle = '#00ff00';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, z);
        ctx.lineTo(x + dir.x * 10, z + dir.z * 10);
        ctx.stroke();
    }
}

// ==================== UI 업데이트 ====================
function updateHealthBar(health) {
    const healthFill = document.getElementById('healthFill');
    const healthText = document.getElementById('healthText');
    if (healthFill && healthText) {
        const percentage = Math.max(0, Math.min(100, health));
        healthFill.style.width = percentage + '%';
        healthText.textContent = Math.round(percentage) + ' HP';
        
        // 색상 변화
        if (percentage > 60) {
            healthFill.style.background = 'linear-gradient(90deg, #4caf50, #8bc34a)';
        } else if (percentage > 30) {
            healthFill.style.background = 'linear-gradient(90deg, #ff9800, #ffc107)';
        } else {
            healthFill.style.background = 'linear-gradient(90deg, #f44336, #ff5722)';
        }
    }
}

function updateAmmoDisplay() {
    const ammoCount = document.getElementById('ammoCount');
    const reloadIndicator = document.getElementById('reloadIndicator');
    
    if (ammoCount) {
        ammoCount.textContent = `${playerState.ammo} / ${playerState.magazine}`;
        ammoCount.style.color = playerState.ammo === 0 ? '#ff0000' : '#ffffff';
    }
    
    if (reloadIndicator) {
        reloadIndicator.style.display = playerState.reloading ? 'block' : 'none';
    }
}

function updateScoreboard(data) {
    const list = scoreboard?.querySelector('.scoreboard-list');
    if (!list) return;
    
    list.innerHTML = data.map((player, index) => {
        const isMe = player.id === myPlayerId;
        return `
            <div class="scoreboard-entry ${isMe ? 'scoreboard-me' : ''}">
                <span class="scoreboard-rank">${index + 1}</span>
                <span class="scoreboard-name">${player.name}</span>
                <span class="scoreboard-kills">${player.kills}</span>
                <span class="scoreboard-deaths">${player.deaths}</span>
                <span class="scoreboard-health">${Math.round(player.health)}</span>
            </div>
        `;
    }).join('');
}

function addKillFeedEntry(killer, victim) {
    if (!killFeed) return;
    
    const entry = document.createElement('div');
    entry.className = 'killfeed-entry';
    entry.textContent = `${killer} 가 ${victim} 처치`;
    killFeed.appendChild(entry);
    
    setTimeout(() => {
        entry.style.opacity = '0';
        setTimeout(() => entry.remove(), 300);
    }, 5000);
    
    // 최대 5개만 표시
    while (killFeed.children.length > 5) {
        killFeed.removeChild(killFeed.firstChild);
    }
}

function showDamageEffect() {
    const overlay = document.createElement('div');
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(255, 0, 0, 0.3);
        pointer-events: none;
        z-index: 50;
        animation: fadeOut 0.3s;
    `;
    document.body.appendChild(overlay);
    setTimeout(() => overlay.remove(), 300);
}

function showDeathScreen() {
    let deathOverlay = document.getElementById('deathOverlay');
    if (!deathOverlay) {
        deathOverlay = document.createElement('div');
        deathOverlay.id = 'deathOverlay';
        deathOverlay.innerHTML = `
            <div class="death-screen">
                <h1>사망</h1>
                <p>잠시 후 부활합니다...</p>
            </div>
        `;
        document.body.appendChild(deathOverlay);
    }
    deathOverlay.style.display = 'flex';
}

function hideDeathScreen() {
    const deathOverlay = document.getElementById('deathOverlay');
    if (deathOverlay) {
        deathOverlay.style.display = 'none';
    }
}

// ==================== 애니메이션 루프 ====================
let lastTime = performance.now();

let animateCallCount = 0;
function animate() {
    requestAnimationFrame(animate);
    animateCallCount++;
    
    // #region agent log
    if (animateCallCount <= 3 || animateCallCount % 60 === 0) {
        fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:2211',message:'animate() called',data:{callCount:animateCallCount,sceneExists:!!scene,cameraExists:!!camera,rendererExists:!!renderer},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H4'})}).catch(()=>{});
    }
    // #endregion
    
    // 안전 체크: 필수 요소들이 초기화되었는지 확인
    if (!scene || !camera || !renderer) {
        // #region agent log
        if (animateCallCount <= 3) {
            fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:2216',message:'animate() early return - missing components',data:{sceneExists:!!scene,cameraExists:!!camera,rendererExists:!!renderer},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H4'})}).catch(()=>{});
        }
        // #endregion
        return;
    }
    
    const currentTime = performance.now();
    const deltaTime = (currentTime - lastTime) / 1000;
    lastTime = currentTime;
    
    // deltaTime이 비정상적으로 크면 스킵 (예: 탭 전환 후 복귀)
    if (deltaTime > 1) {
        lastTime = currentTime;
        return;
    }
    
    // 물리 엔진 업데이트
    if (typeof physicsEngine !== 'undefined' && physicsEngine) {
        physicsEngine.update(deltaTime);
    }
    
    // 프리미엄 그래픽 업데이트
    if (premiumGraphics) {
        premiumGraphics.updateParticles(deltaTime);
    }
    
    // 성능 최적화 업데이트
    if (performanceOptimizer) {
        performanceOptimizer.update();
    }
    
    // 3D 오디오 리스너 위치 업데이트
    if (premiumAudio && camera) {
        const forward = new THREE.Vector3(0, 0, -1);
        forward.applyQuaternion(camera.quaternion);
        const up = new THREE.Vector3(0, 1, 0);
        premiumAudio.updateListenerPosition(camera.position, forward, up);
    }
    
    // 게임 로직 업데이트
    updatePlayerMovement(deltaTime);
    updateBullets(deltaTime);
    updateOtherPlayers(deltaTime);
    updateMinimap();
    
    // 고급 렌더링 (안전 체크 포함)
    try {
        if (advancedRenderer && typeof advancedRenderer.render === 'function') {
            // #region agent log
            if (animateCallCount <= 3) {
                fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:2259',message:'Using advancedRenderer.render()',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H4'})}).catch(()=>{});
            }
            // #endregion
            advancedRenderer.render();
        } else if (renderer && scene && camera) {
            // #region agent log
            if (animateCallCount <= 3) {
                fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:2261',message:'Using renderer.render()',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H4'})}).catch(()=>{});
            }
            // #endregion
            renderer.render(scene, camera);
        } else {
            // #region agent log
            if (animateCallCount <= 3) {
                fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:2264',message:'No render path available',data:{advancedRendererExists:!!advancedRenderer,rendererExists:!!renderer,sceneExists:!!scene,cameraExists:!!camera},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H4'})}).catch(()=>{});
            }
            // #endregion
        }
    } catch (error) {
        console.error('렌더링 오류:', error);
        // #region agent log
        fetch('http://127.0.0.1:7244/ingest/bfe80626-6886-4bcf-be5d-a3e4ddb01620',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'game.js:2268',message:'Render error caught',data:{error:error.message},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H4'})}).catch(()=>{});
        // #endregion
    }
}

// 게임 자동 시작은 index.html에서 처리됨
// init(); // 주석 처리 - DOMContentLoaded에서 자동 호출
