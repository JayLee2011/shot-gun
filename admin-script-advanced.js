// ==================== 고급 관리자 시스템 ====================
// 확장된 기능 및 고급 편집 도구

let selection = {
    objects: [],
    mode: 'none' // 'none', 'single', 'multiple'
};

let clipboard = null;
let snapToGrid = true;
let gridSize = 1;
let editMode = 'place'; // 'place', 'select', 'move', 'rotate', 'scale'
let selectedObjects = [];
let gizmoHelper = null;
let particleSystem = null;
let postProcessing = {
    enabled: true,
    bloom: true,
    ssao: false
};

// ==================== 고급 건물 프리셋 ====================
const advancedBuildingPresets = {
    ...buildingPresets,
    castle: { width: 20, height: 15, depth: 20, color: 0x4a4a4a, icon: '🏰' },
    tower_tall: { width: 4, height: 25, depth: 4, color: 0x696969, icon: '🗼' },
    house_small: { width: 4, height: 4, depth: 4, color: 0x8b4513, icon: '🏠' },
    house_large: { width: 10, height: 6, depth: 10, color: 0x8b4513, icon: '🏘️' },
    bridge: { width: 15, height: 2, depth: 3, color: 0x555555, icon: '🌉' },
    tree: { width: 2, height: 8, depth: 2, color: 0x2d5016, icon: '🌲' },
    rock: { width: 3, height: 3, depth: 3, color: 0x555555, icon: '🪨' },
    fence: { width: 1, height: 2, depth: 8, color: 0x8b4513, icon: '🪵' },
    statue: { width: 2, height: 5, depth: 2, color: 0xc0c0c0, icon: '🗿' },
    fountain: { width: 4, height: 1, depth: 4, color: 0x87ceeb, icon: '⛲' },
    lamp_post: { width: 0.5, height: 6, depth: 0.5, color: 0x444444, icon: '💡' },
    bench: { width: 3, height: 1, depth: 1, color: 0x8b4513, icon: '🪑' }
};

// ==================== 고급 몬스터 타입 ====================
const advancedMonsterTypes = {
    ...monsterTypes,
    spider: { health: 60, damage: 15, speed: 6, icon: '🕷️', size: 1.5 },
    goblin: { health: 50, damage: 10, speed: 7, icon: '👺', size: 1 },
    demon: { health: 300, damage: 40, speed: 4, icon: '😈', size: 2.5 },
    ghost: { health: 70, damage: 20, speed: 5, icon: '👻', size: 1.8 },
    boss: { health: 1000, damage: 80, speed: 3, icon: '👹', size: 4 },
    slime: { health: 30, damage: 5, speed: 2, icon: '🟢', size: 1.2 }
};

// ==================== 고급 3D 렌더링 초기화 ====================
function initAdvanced3D() {
    // 후처리 효과를 위한 추가 렌더 타겟
    const rtWidth = window.innerWidth;
    const rtHeight = window.innerHeight;
    
    // 더 나은 그림자 품질
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = true;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    // 개선된 조명
    scene.remove(...scene.children.filter(c => c.isLight));
    
    // 환경광
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);
    
    // 주 방향광 (태양)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
    directionalLight.position.set(50, 100, 50);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 500;
    directionalLight.shadow.camera.left = -100;
    directionalLight.shadow.camera.right = 100;
    directionalLight.shadow.camera.top = 100;
    directionalLight.shadow.camera.bottom = -100;
    directionalLight.shadow.bias = -0.0001;
    scene.add(directionalLight);
    
    // 보조 조명 (햄버스피어)
    const hemisphereLight = new THREE.HemisphereLight(0x87CEEB, 0x362d1d, 0.6);
    scene.add(hemisphereLight);
    
    // 포인트 라이트들 (더 나은 조명)
    const pointLight1 = new THREE.PointLight(0xffffff, 0.5, 100);
    pointLight1.position.set(30, 20, 30);
    scene.add(pointLight1);
    
    const pointLight2 = new THREE.PointLight(0xffffff, 0.5, 100);
    pointLight2.position.set(-30, 20, -30);
    scene.add(pointLight2);
    
    // 안개 효과
    scene.fog = new THREE.Fog(0x0a0a0a, 200, 400);
    
    // 하늘박스 개선
    const skyGeometry = new THREE.SphereGeometry(500, 32, 32);
    const skyMaterial = new THREE.MeshBasicMaterial({
        color: 0x0a0a0a,
        side: THREE.BackSide,
        fog: false
    });
    const sky = new THREE.Mesh(skyGeometry, skyMaterial);
    scene.add(sky);
    
    // 개선된 그리드
    if (gridHelper) scene.remove(gridHelper);
    gridHelper = new THREE.GridHelper(400, 100, 0x444444, 0x222222);
    gridHelper.material.opacity = 0.3;
    gridHelper.material.transparent = true;
    scene.add(gridHelper);
    
    // 선택 헬퍼 초기화
    initSelectionHelper();
    
    // 파티클 시스템 초기화
    initParticleSystem();
}

// ==================== 선택 시스템 ====================
function initSelectionHelper() {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const edges = new THREE.EdgesGeometry(geometry);
    const material = new THREE.LineBasicMaterial({ 
        color: 0x00ffff,
        linewidth: 3
    });
    gizmoHelper = new THREE.LineSegments(edges, material);
    gizmoHelper.visible = false;
    scene.add(gizmoHelper);
}

function selectObject(object) {
    if (!object.userData.selectable) return;
    
    // 기존 선택 해제
    selectedObjects.forEach(obj => {
        if (obj.userData.highlight) {
            removeHighlight(obj);
        }
    });
    
    selectedObjects = [object];
    addHighlight(object);
    updateGizmoPosition(object);
    
    // 속성 패널 업데이트
    updatePropertyPanel(object);
}

function addHighlight(object) {
    if (object.userData.highlight) return;
    
    const highlightMaterial = new THREE.MeshBasicMaterial({
        color: 0x00ffff,
        wireframe: true,
        transparent: true,
        opacity: 0.5
    });
    
    const highlight = object.clone();
    highlight.material = highlightMaterial;
    highlight.scale.multiplyScalar(1.02);
    highlight.userData.isHighlight = true;
    
    object.add(highlight);
    object.userData.highlight = highlight;
}

function removeHighlight(object) {
    if (!object.userData.highlight) return;
    
    object.remove(object.userData.highlight);
    object.userData.highlight.geometry.dispose();
    object.userData.highlight.material.dispose();
    object.userData.highlight = null;
}

function updateGizmoPosition(object) {
    if (!gizmoHelper || !object) return;
    
    gizmoHelper.position.copy(object.position);
    gizmoHelper.scale.copy(object.scale);
    gizmoHelper.visible = true;
}

// ==================== 고급 편집 도구 ====================
function enableEditMode(mode) {
    editMode = mode;
    
    // UI 업데이트
    document.querySelectorAll('.edit-mode-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    const activeBtn = document.querySelector(`[data-edit-mode="${mode}"]`);
    if (activeBtn) activeBtn.classList.add('active');
    
    // 모드별 설정
    switch(mode) {
        case 'select':
            document.body.style.cursor = 'pointer';
            break;
        case 'move':
            document.body.style.cursor = 'move';
            initMoveGizmo();
            break;
        case 'rotate':
            document.body.style.cursor = 'grab';
            initRotateGizmo();
            break;
        case 'scale':
            document.body.style.cursor = 'nw-resize';
            initScaleGizmo();
            break;
        default:
            document.body.style.cursor = 'default';
    }
}

// ==================== 복사/붙여넣기 ====================
function copySelected() {
    if (selectedObjects.length === 0) return;
    
    clipboard = selectedObjects.map(obj => ({
        type: obj.userData.type,
        position: obj.position.clone(),
        rotation: obj.rotation.clone(),
        scale: obj.scale.clone(),
        preset: obj.userData.preset || obj.userData.monster
    }));
    
    showToast(`${selectedObjects.length}개 객체가 복사되었습니다`, 'success');
}

function pasteObjects() {
    if (!clipboard || clipboard.length === 0) return;
    
    clipboard.forEach(data => {
        let mesh;
        
        if (data.type && buildingPresets[data.type]) {
            // 건물 복사
            const preset = buildingPresets[data.type];
            const geometry = new THREE.BoxGeometry(preset.width, preset.height, preset.depth);
            const material = new THREE.MeshStandardMaterial({ color: preset.color });
            mesh = new THREE.Mesh(geometry, material);
            mesh.position.copy(data.position).add(new THREE.Vector3(5, 0, 5)); // 오프셋 추가
            mesh.rotation.copy(data.rotation);
            mesh.scale.copy(data.scale);
        } else if (data.type && monsterTypes[data.type]) {
            // 몬스터 복사
            const monster = monsterTypes[data.type];
            const geometry = new THREE.CylinderGeometry(1, 1, 2, 8);
            const material = new THREE.MeshStandardMaterial({ 
                color: 0x556b2f 
            });
            mesh = new THREE.Mesh(geometry, material);
            mesh.position.copy(data.position).add(new THREE.Vector3(5, 0, 5));
        }
        
        if (mesh) {
            mesh.userData = { ...data };
            mesh.userData.selectable = true;
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            scene.add(mesh);
            
            if (buildingPresets[data.type]) {
                buildingMeshes.push(mesh);
            } else {
                monsterMeshes.push(mesh);
            }
        }
    });
    
    showToast(`${clipboard.length}개 객체가 붙여넣어졌습니다`, 'success');
}

// ==================== 스냅 기능 ====================
function snapPosition(position) {
    if (!snapToGrid) return position;
    
    return {
        x: Math.round(position.x / gridSize) * gridSize,
        y: position.y,
        z: Math.round(position.z / gridSize) * gridSize
    };
}

// ==================== 파티클 시스템 ====================
function initParticleSystem() {
    const particleCount = 1000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    
    for (let i = 0; i < particleCount * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 400;
        positions[i + 1] = Math.random() * 100;
        positions[i + 2] = (Math.random() - 0.5) * 400;
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    
    const material = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.5,
        transparent: true,
        opacity: 0.3
    });
    
    particleSystem = new THREE.Points(geometry, material);
    scene.add(particleSystem);
}

function animateParticles() {
    if (!particleSystem) return;
    
    const positions = particleSystem.geometry.attributes.position.array;
    
    for (let i = 1; i < positions.length; i += 3) {
        positions[i] -= 0.1;
        if (positions[i] < 0) {
            positions[i] = 100;
            positions[i - 1] = (Math.random() - 0.5) * 400;
            positions[i + 1] = (Math.random() - 0.5) * 400;
        }
    }
    
    particleSystem.geometry.attributes.position.needsUpdate = true;
}

// ==================== 고급 지형 편집 ====================
// 전역으로 내보내기
window.advancedTerrainEdit = function(center, tool, size, intensity) {
    const ground = scene.children.find(child => 
        child.geometry && child.geometry.type === 'PlaneGeometry'
    );
    if (!ground) return;
    
    const positions = ground.geometry.attributes.position.array;
    const vertexCount = positions.length / 3;
    
    // 다중 패스 처리
    for (let pass = 0; pass < 3; pass++) {
        for (let i = 0; i < positions.length; i += 3) {
            const x = positions[i];
            const z = positions[i + 2];
            const distance = Math.sqrt((x - center.x) ** 2 + (z - center.z) ** 2);
            
            if (distance < size) {
                const influence = 1 - (distance / size);
                const falloff = Math.pow(influence, 2); // 부드러운 감쇠
                const amount = falloff * intensity;
                
                switch(tool) {
                    case 'raise':
                        positions[i + 1] += amount;
                        break;
                    case 'lower':
                        positions[i + 1] -= amount;
                        break;
                    case 'flatten':
                        positions[i + 1] = THREE.MathUtils.lerp(positions[i + 1], 0, amount);
                        break;
                    case 'smooth':
                        // 고급 평활화 (이웃 평균)
                        let sum = positions[i + 1];
                        let count = 1;
                        
                        for (let j = 0; j < positions.length; j += 3) {
                            if (i === j) continue;
                            const dx = positions[j] - x;
                            const dz = positions[j + 2] - z;
                            if (Math.sqrt(dx * dx + dz * dz) < 2) {
                                sum += positions[j + 1];
                                count++;
                            }
                        }
                        
                        positions[i + 1] = THREE.MathUtils.lerp(
                            positions[i + 1],
                            sum / count,
                            amount
                        );
                        break;
                }
            }
        }
    }
    
    ground.geometry.attributes.position.needsUpdate = true;
    ground.geometry.computeVertexNormals();
    
    // 노말 재계산으로 더 나은 셰이딩
    if (ground.geometry.attributes.normal) {
        ground.geometry.computeVertexNormals();
    }
}

// ==================== 속성 패널 업데이트 ====================
function updatePropertyPanel(object) {
    const panel = document.getElementById('selectedBuildingProps');
    if (!panel) return;
    
    const props = object.userData;
    
    panel.innerHTML = `
        <div class="property-item">
            <label>위치 X: <input type="number" id="propX" value="${object.position.x.toFixed(2)}" step="0.1"></label>
        </div>
        <div class="property-item">
            <label>위치 Y: <input type="number" id="propY" value="${object.position.y.toFixed(2)}" step="0.1"></label>
        </div>
        <div class="property-item">
            <label>위치 Z: <input type="number" id="propZ" value="${object.position.z.toFixed(2)}" step="0.1"></label>
        </div>
        <div class="property-item">
            <label>회전 Y: <input type="number" id="propRotY" value="${(object.rotation.y * 180 / Math.PI).toFixed(1)}" step="1"></label>
        </div>
        <div class="property-item">
            <label>크기 X: <input type="number" id="propScaleX" value="${object.scale.x.toFixed(2)}" step="0.1" min="0.1"></label>
        </div>
        <div class="property-item">
            <label>크기 Y: <input type="number" id="propScaleY" value="${object.scale.y.toFixed(2)}" step="0.1" min="0.1"></label>
        </div>
        <div class="property-item">
            <label>크기 Z: <input type="number" id="propScaleZ" value="${object.scale.z.toFixed(2)}" step="0.1" min="0.1"></label>
        </div>
        <div class="property-actions">
            <button class="btn btn-small btn-danger" onclick="deleteSelected()">삭제</button>
            <button class="btn btn-small btn-secondary" onclick="copySelected()">복사</button>
        </div>
    `;
    
    // 이벤트 리스너 연결
    ['propX', 'propY', 'propZ', 'propRotY', 'propScaleX', 'propScaleY', 'propScaleZ'].forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', (e) => {
                updateObjectProperty(object, id, parseFloat(e.target.value));
            });
        }
    });
}

function updateObjectProperty(object, property, value) {
    switch(property) {
        case 'propX':
            object.position.x = snapPosition({ x: value }).x;
            break;
        case 'propY':
            object.position.y = value;
            break;
        case 'propZ':
            object.position.z = snapPosition({ z: value }).z;
            break;
        case 'propRotY':
            object.rotation.y = value * Math.PI / 180;
            break;
        case 'propScaleX':
            object.scale.x = value;
            break;
        case 'propScaleY':
            object.scale.y = value;
            break;
        case 'propScaleZ':
            object.scale.z = value;
            break;
    }
    
    if (gizmoHelper && selectedObjects.includes(object)) {
        updateGizmoPosition(object);
    }
}

function deleteSelected() {
    if (selectedObjects.length === 0) return;
    
    if (!confirm(`${selectedObjects.length}개 객체를 삭제하시겠습니까?`)) return;
    
    selectedObjects.forEach(obj => {
        scene.remove(obj);
        
        // 배열에서 제거
        const buildingIndex = buildingMeshes.indexOf(obj);
        if (buildingIndex > -1) buildingMeshes.splice(buildingIndex, 1);
        
        const monsterIndex = monsterMeshes.indexOf(obj);
        if (monsterIndex > -1) monsterMeshes.splice(monsterIndex, 1);
    });
    
    selectedObjects = [];
    gizmoHelper.visible = false;
    
    showToast('객체가 삭제되었습니다', 'info');
}

// ==================== 건물 프리셋 확장 ====================
function loadAdvancedBuildingPresets() {
    // 기존 buildingPresets와 병합
    if (typeof buildingPresets !== 'undefined') {
        Object.assign(advancedBuildingPresets, buildingPresets);
    }
    
    const grid = document.getElementById('buildingGrid');
    if (!grid) return;
    
    Object.keys(advancedBuildingPresets).forEach((key) => {
        const preset = advancedBuildingPresets[key];
        const item = document.createElement('div');
        item.className = 'building-item';
        item.dataset.type = key;
        item.innerHTML = `
            <div style="font-size: 32px; margin-bottom: 8px;">${preset.icon || '🏠'}</div>
            <div style="font-weight: 600;">${key}</div>
            <div style="font-size: 12px; color: var(--text-muted);">
                ${preset.width}×${preset.height}×${preset.depth}
            </div>
        `;
        
        item.addEventListener('click', () => {
            document.querySelectorAll('.building-item').forEach(el => 
                el.classList.remove('selected')
            );
            item.classList.add('selected');
            selectedBuilding = key;
        });
        
        grid.appendChild(item);
    });
}

// ==================== 애니메이션 루프 확장 ====================
// 전역으로 내보내기
window.advancedAnimate = function() {
    requestAnimationFrame(advancedAnimate);
    
    // 파티클 애니메이션
    animateParticles();
    
    // 선택된 객체 펄스 효과
    selectedObjects.forEach(obj => {
        if (obj.userData.highlight) {
            const scale = 1 + Math.sin(Date.now() * 0.005) * 0.02;
            obj.userData.highlight.scale.set(scale, scale, scale);
        }
    });
    
    // 렌더링
    renderer.render(scene, camera);
}

// 전역 함수로 내보내기
window.deleteSelected = deleteSelected;
window.copySelected = copySelected;
window.pasteObjects = pasteObjects;
window.advancedBuildingPresets = advancedBuildingPresets;
window.advancedMonsterTypes = advancedMonsterTypes;
window.initAdvanced3D = initAdvanced3D;
window.loadAdvancedBuildingPresets = loadAdvancedBuildingPresets;
window.enableEditMode = enableEditMode;
window.selectObject = selectObject;
window.snapPosition = snapPosition || function(pos) { return pos; };

