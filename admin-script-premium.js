// ==================== 프리미엄 관리자 시스템 ====================
// 최고 품질의 시각 효과 및 고급 기능

// ==================== 고급 렌더링 효과 ====================
let renderTarget = null;
let composer = null;
let bloomPass = null;
let ssaoPass = null;
let fxaaPass = null;

function initPremiumRendering() {
    if (!renderer) return;
    
    // 렌더 타겟 생성
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    renderTarget = new THREE.WebGLRenderTarget(width, height, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        stencilBuffer: false
    });
    
    // 고급 안티앨리어싱
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    
    // HDR 렌더링
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.outputEncoding = THREE.sRGBEncoding;
    
    // 고급 그림자
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = true;
    
    // MSAA (Multisample Anti-Aliasing)
    const canvas = renderer.domElement;
    const context = canvas.getContext('webgl2', {
        antialias: true,
        alpha: false,
        stencil: false,
        depth: true,
        powerPreference: 'high-performance'
    });
    
    console.log('프리미엄 렌더링 초기화 완료');
}

// ==================== 고급 카메라 시스템 ====================
let cameraPresets = [];
let cameraAnimation = null;

function initPremiumCamera() {
    // 카메라 프리셋
    cameraPresets = [
        { name: '전체 보기', position: { x: 80, y: 60, z: 80 }, lookAt: { x: 0, y: 0, z: 0 } },
        { name: '정면', position: { x: 0, y: 30, z: 100 }, lookAt: { x: 0, y: 0, z: 0 } },
        { name: '측면', position: { x: 100, y: 30, z: 0 }, lookAt: { x: 0, y: 0, z: 0 } },
        { name: '위에서', position: { x: 0, y: 150, z: 0 }, lookAt: { x: 0, y: 0, z: 0 } },
        { name: '대각선', position: { x: 70, y: 50, z: 70 }, lookAt: { x: 0, y: 0, z: 0 } }
    ];
    
    // 부드러운 카메라 이동
    setupSmoothCamera();
}

function setupSmoothCamera() {
    let targetPosition = camera.position.clone();
    let targetLookAt = new THREE.Vector3(0, 0, 0);
    
    // 카메라 보간 업데이트
    function updateCamera() {
        camera.position.lerp(targetPosition, 0.1);
        
        const lookAtTarget = targetLookAt.clone();
        const currentLookAt = new THREE.Vector3();
        camera.getWorldDirection(currentLookAt);
        currentLookAt.multiplyScalar(10).add(camera.position);
        
        const newLookAt = new THREE.Vector3().lerpVectors(currentLookAt, lookAtTarget, 0.1);
        camera.lookAt(newLookAt);
    }
    
    // 애니메이션 루프에 추가
    if (typeof window.advancedAnimate === 'function') {
        const originalAnimate = window.advancedAnimate;
        window.advancedAnimate = function() {
            originalAnimate();
            updateCamera();
        };
    }
}

function setCameraPreset(index) {
    if (!cameraPresets[index]) return;
    
    const preset = cameraPresets[index];
    camera.position.set(preset.position.x, preset.position.y, preset.position.z);
    camera.lookAt(preset.lookAt.x, preset.lookAt.y, preset.lookAt.z);
}

// ==================== 실시간 조명 편집기 ====================
let lightEditor = {
    directionalLights: [],
    pointLights: [],
    spotLights: []
};

function initLightEditor() {
    // 기존 조명 찾기
    scene.children.forEach(child => {
        if (child.isDirectionalLight) lightEditor.directionalLights.push(child);
        if (child.isPointLight) lightEditor.pointLights.push(child);
        if (child.isSpotLight) lightEditor.spotLights.push(child);
    });
    
    createLightEditorUI();
}

function createLightEditorUI() {
    // 조명 편집 UI는 나중에 추가
    console.log('조명 편집기 초기화 완료');
}

function addDirectionalLight() {
    const light = new THREE.DirectionalLight(0xffffff, 1);
    light.position.set(50, 100, 50);
    light.castShadow = true;
    scene.add(light);
    lightEditor.directionalLights.push(light);
}

function addPointLight(position = { x: 0, y: 10, z: 0 }) {
    const light = new THREE.PointLight(0xffffff, 1, 100);
    light.position.set(position.x, position.y, position.z);
    light.castShadow = true;
    scene.add(light);
    lightEditor.pointLights.push(light);
}

// ==================== 고급 선택 시스템 ====================
let selectionBox = null;
let selectionHelper = null;
let multiSelect = false;

function initPremiumSelection() {
    // 선택 박스
    const boxGeometry = new THREE.BoxGeometry(1, 1, 1);
    const boxEdges = new THREE.EdgesGeometry(boxGeometry);
    const boxMaterial = new THREE.LineBasicMaterial({ 
        color: 0x00ffff,
        linewidth: 3
    });
    
    selectionBox = new THREE.LineSegments(boxEdges, boxMaterial);
    selectionBox.visible = false;
    scene.add(selectionBox);
    
    // 다중 선택 박스
    createMultiSelectBox();
}

function createMultiSelectBox() {
    const geometry = new THREE.PlaneGeometry(1, 1);
    const material = new THREE.MeshBasicMaterial({
        color: 0x00ffff,
        opacity: 0.2,
        transparent: true,
        side: THREE.DoubleSide
    });
    
    selectionHelper = new THREE.Mesh(geometry, material);
    selectionHelper.visible = false;
    scene.add(selectionHelper);
}

function updateSelectionBox(object) {
    if (!selectionBox || !object) return;
    
    const box = new THREE.Box3().setFromObject(object);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    
    selectionBox.position.copy(center);
    selectionBox.scale.copy(size);
    selectionBox.visible = true;
}

// ==================== 히스토리 시스템 (Undo/Redo) ====================
let history = [];
let historyIndex = -1;
const MAX_HISTORY = 50;

function saveState() {
    // 현재 상태 저장
    const state = {
        buildings: JSON.parse(JSON.stringify(mapData.buildings)),
        monsters: JSON.parse(JSON.stringify(mapData.monsters)),
        timestamp: Date.now()
    };
    
    // 히스토리 앞부분 제거 (현재 위치 이후)
    history = history.slice(0, historyIndex + 1);
    
    // 새 상태 추가
    history.push(state);
    historyIndex++;
    
    // 최대 히스토리 수 제한
    if (history.length > MAX_HISTORY) {
        history.shift();
        historyIndex--;
    }
    
    updateHistoryUI();
}

function undo() {
    if (historyIndex <= 0) return;
    
    historyIndex--;
    loadState(history[historyIndex]);
    showToast('실행 취소', 'info');
}

function redo() {
    if (historyIndex >= history.length - 1) return;
    
    historyIndex++;
    loadState(history[historyIndex]);
    showToast('다시 실행', 'info');
}

function loadState(state) {
    mapData.buildings = state.buildings;
    mapData.monsters = state.monsters;
    
    // 3D 씬 재구성
    update3DPreview();
}

function updateHistoryUI() {
    const undoBtn = document.getElementById('undoBtn');
    const redoBtn = document.getElementById('redoBtn');
    
    if (undoBtn) {
        undoBtn.disabled = historyIndex <= 0;
    }
    if (redoBtn) {
        redoBtn.disabled = historyIndex >= history.length - 1;
    }
}

// ==================== 그룹 편집 시스템 ====================
let groups = {};
let currentGroup = null;

function createGroup(name) {
    const group = {
        id: `group_${Date.now()}`,
        name: name || `그룹 ${Object.keys(groups).length + 1}`,
        objects: []
    };
    
    groups[group.id] = group;
    return group;
}

function addToGroup(object, groupId) {
    if (!groups[groupId]) return;
    
    groups[groupId].objects.push(object.userData.id || object.uuid);
    object.userData.groupId = groupId;
}

function selectGroup(groupId) {
    if (!groups[groupId]) return;
    
    const group = groups[groupId];
    selectedObjects = [];
    
    scene.children.forEach(child => {
        if (child.userData.groupId === groupId) {
            selectedObjects.push(child);
            if (typeof addHighlight === 'function') {
                addHighlight(child);
            }
        }
    });
}

// ==================== 비율 유지 스케일링 ====================
let maintainAspectRatio = true;

function scaleObjectWithRatio(object, axis, value) {
    if (!maintainAspectRatio) {
        object.scale[axis] = value;
        return;
    }
    
    // 모든 축을 같은 비율로 스케일
    const ratio = value / object.scale[axis];
    object.scale.multiplyScalar(ratio);
}

// ==================== 성능 최적화 ====================
function initPerformanceOptimization() {
    // LOD (Level of Detail) 시스템
    setupLODSystem();
    
    // 프러스텀 컬링
    camera.far = 1000;
    camera.updateProjectionMatrix();
    
    // 오클루전 컬링 준비
    if (renderer.capabilities.isWebGL2) {
        // WebGL2 기능 사용
    }
}

function setupLODSystem() {
    // 거리에 따라 자동으로 LOD 적용
    const updateLOD = () => {
        scene.children.forEach(child => {
            if (!child.userData.hasLOD) return;
            
            const distance = camera.position.distanceTo(child.position);
            
            if (distance > 100) {
                // 낮은 품질
                if (child.userData.lodLow) {
                    child.visible = false;
                    if (child.userData.lodLow) child.userData.lodLow.visible = true;
                }
            } else if (distance > 50) {
                // 중간 품질
                if (child.userData.lodMedium) {
                    child.visible = false;
                    if (child.userData.lodMedium) child.userData.lodMedium.visible = true;
                }
            } else {
                // 높은 품질
                child.visible = true;
                if (child.userData.lodLow) child.userData.lodLow.visible = false;
                if (child.userData.lodMedium) child.userData.lodMedium.visible = false;
            }
        });
    };
    
    // 주기적으로 업데이트
    setInterval(updateLOD, 1000);
}

// ==================== 실시간 통계 ====================
let stats = {
    objects: 0,
    triangles: 0,
    drawCalls: 0,
    fps: 0
};

function initStatsDisplay() {
    const statsPanel = document.createElement('div');
    statsPanel.id = 'statsPanel';
    statsPanel.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: rgba(0, 0, 0, 0.8);
        padding: 15px;
        border-radius: 8px;
        font-size: 12px;
        z-index: 200;
        font-family: monospace;
        backdrop-filter: blur(10px);
        border: 1px solid rgba(99, 102, 241, 0.3);
    `;
    document.body.appendChild(statsPanel);
    
    let lastTime = performance.now();
    let frameCount = 0;
    
    function updateStats() {
        frameCount++;
        const currentTime = performance.now();
        
        if (currentTime >= lastTime + 1000) {
            stats.fps = frameCount;
            frameCount = 0;
            lastTime = currentTime;
            
            // 삼각형 수 계산
            let triangles = 0;
            scene.traverse((object) => {
                if (object.isMesh && object.geometry) {
                    const geometry = object.geometry;
                    if (geometry.index) {
                        triangles += geometry.index.count / 3;
                    } else {
                        triangles += geometry.attributes.position.count / 3;
                    }
                }
            });
            stats.triangles = Math.floor(triangles);
            
            stats.objects = scene.children.length;
            
            statsPanel.innerHTML = `
                <div style="color: #00ff00; margin-bottom: 8px;">FPS: ${stats.fps}</div>
                <div style="color: #00ffff; margin-bottom: 8px;">객체: ${stats.objects}</div>
                <div style="color: #ffff00; margin-bottom: 8px;">삼각형: ${stats.triangles.toLocaleString()}</div>
                <div style="color: #ff00ff;">메모리: ${(performance.memory?.usedJSHeapSize / 1048576).toFixed(1)} MB</div>
            `;
        }
        
        requestAnimationFrame(updateStats);
    }
    
    updateStats();
}

// ==================== 고급 애니메이션 경로 ====================
function createCameraPath(points) {
    const curve = new THREE.CatmullRomCurve3(
        points.map(p => new THREE.Vector3(p.x, p.y, p.z))
    );
    
    return {
        curve: curve,
        duration: 10000,
        play: function() {
            let startTime = Date.now();
            
            const animate = () => {
                const elapsed = Date.now() - startTime;
                const t = (elapsed % this.duration) / this.duration;
                
                const position = curve.getPoint(t);
                const tangent = curve.getTangent(t);
                
                camera.position.copy(position);
                camera.lookAt(position.clone().add(tangent));
                
                requestAnimationFrame(animate);
            };
            
            animate();
        }
    };
}

// ==================== 초기화 ====================
function initPremiumSystem() {
    initPremiumRendering();
    initPremiumCamera();
    initLightEditor();
    initPremiumSelection();
    initPerformanceOptimization();
    initStatsDisplay();
    
    // 첫 번째 상태 저장
    saveState();
    
    console.log('프리미엄 시스템 초기화 완료');
}

// 전역 함수
window.initPremiumSystem = initPremiumSystem;
window.undo = undo;
window.redo = redo;
window.saveState = saveState;
window.setCameraPreset = setCameraPreset;
window.addDirectionalLight = addDirectionalLight;
window.addPointLight = addPointLight;
window.scaleObjectWithRatio = scaleObjectWithRatio;


