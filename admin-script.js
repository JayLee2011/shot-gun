// ==================== 관리자 패널 초기화 ====================
let socket;
let scene, camera, renderer, controls;
let mapData = {
    terrain: [],
    buildings: [],
    monsters: [],
    spawnPoints: [],
    scoreSettings: {},
    quests: []
};

let currentTool = 'raise';
let brushSize = 5;
let brushIntensity = 0.5;
let selectedBuilding = null;
let selectedMonster = null;
let isDragging = false;
let mousePosition = new THREE.Vector2();
let raycaster = new THREE.Raycaster();
let gridHelper;
let buildingMeshes = [];
let monsterMeshes = [];
let editMode = 'place';
let snapToGrid = true;
let gridSize = 1;
let advancedBuildingPresets = {};
let buildingPresets = {};

// ==================== 초기화 ====================
document.addEventListener('DOMContentLoaded', () => {
    initSocket();
    init3DPreview();
    initAdvanced3D();
    initUI();
    initEventListeners();
    loadAdvancedBuildingPresets();
    loadSavedMaps();
    
    // 고급 스크립트 로드
    if (typeof initAdvanced3D === 'function') {
        initAdvanced3D();
    }
    
    // 프리미엄 스타일 적용
    document.body.classList.add('premium-scrollbar');
    
    // 프리미엄 시스템 초기화는 별도로 실행됨
});

// ==================== Socket 연결 ====================
function initSocket() {
    socket = io();
    
    socket.on('connect', () => {
        // 관리자 인증
        const password = prompt('관리자 비밀번호를 입력하세요:');
        if (password) {
            socket.emit('admin-auth', password);
        }
    });
    
    socket.on('admin-authenticated', () => {
        showToast('관리자 인증 성공', 'success');
        updateAdminStatus(true);
    });
    
    socket.on('admin-auth-failed', () => {
        showToast('인증 실패. 페이지를 새로고침하세요.', 'error');
        updateAdminStatus(false);
    });
    
    socket.on('disconnect', () => {
        showToast('서버 연결이 끊어졌습니다', 'error');
        updateAdminStatus(false);
    });
    
    socket.on('mapData', (data) => {
        mapData = data;
        update3DPreview();
    });
    
    socket.on('saveSuccess', () => {
        showToast('맵이 저장되었습니다', 'success');
        loadSavedMaps();
    });
    
    socket.on('error', (error) => {
        showToast(`오류: ${error}`, 'error');
    });
}

// ==================== 3D 미리보기 초기화 ====================
function init3DPreview() {
    const canvas = document.getElementById('previewCanvas');
    const container = document.getElementById('preview3D');
    
    // 씬 생성
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0a);
    
    // 카메라
    camera = new THREE.PerspectiveCamera(
        75,
        container.clientWidth / container.clientHeight,
        0.1,
        1000
    );
    camera.position.set(50, 50, 50);
    camera.lookAt(0, 0, 0);
    
    // 렌더러
    renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    
    // 조명
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(50, 100, 50);
    directionalLight.castShadow = true;
    scene.add(directionalLight);
    
    // 그리드
    gridHelper = new THREE.GridHelper(200, 50, 0x444444, 0x222222);
    scene.add(gridHelper);
    
    // 축 헬퍼
    const axesHelper = new THREE.AxesHelper(20);
    scene.add(axesHelper);
    
    // 지면
    const groundGeometry = new THREE.PlaneGeometry(400, 400, 50, 50);
    const groundMaterial = new THREE.MeshStandardMaterial({
        color: 0x7cb342,
        wireframe: false
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
    
    // 마우스 컨트롤
    setupMouseControls();
    
    // 애니메이션 루프
    animate();
}

// ==================== 마우스 컨트롤 ====================
function setupMouseControls() {
    const canvas = document.getElementById('previewCanvas');
    let isRotating = false;
    let isPanning = false;
    let lastMouseX = 0;
    let lastMouseY = 0;
    
    canvas.addEventListener('mousedown', (e) => {
        if (e.button === 0) { // 왼쪽 클릭
            isRotating = true;
            lastMouseX = e.clientX;
            lastMouseY = e.clientY;
        } else if (e.button === 2) { // 오른쪽 클릭
            isPanning = true;
            lastMouseX = e.clientX;
            lastMouseY = e.clientY;
        }
    });
    
    canvas.addEventListener('mousemove', (e) => {
        updateMousePosition(e);
        
        if (isRotating) {
            const deltaX = e.clientX - lastMouseX;
            const deltaY = e.clientY - lastMouseY;
            
            const spherical = new THREE.Spherical();
            spherical.setFromVector3(camera.position);
            spherical.theta -= deltaX * 0.01;
            spherical.phi += deltaY * 0.01;
            spherical.phi = Math.max(0.1, Math.min(Math.PI - 0.1, spherical.phi));
            
            camera.position.setFromSpherical(spherical);
            camera.lookAt(0, 0, 0);
            
            lastMouseX = e.clientX;
            lastMouseY = e.clientY;
        } else if (isPanning) {
            const deltaX = e.clientX - lastMouseX;
            const deltaY = e.clientY - lastMouseY;
            
            const panVector = new THREE.Vector3();
            panVector.setFromMatrixColumn(camera.matrix, 0);
            panVector.multiplyScalar(-deltaX * 0.1);
            camera.position.add(panVector);
            
            panVector.setFromMatrixColumn(camera.matrix, 1);
            panVector.multiplyScalar(deltaY * 0.1);
            camera.position.add(panVector);
            
            lastMouseX = e.clientX;
            lastMouseY = e.clientY;
        }
    });
    
    canvas.addEventListener('mouseup', () => {
        isRotating = false;
        isPanning = false;
    });
    
    canvas.addEventListener('contextmenu', (e) => {
        e.preventDefault();
    });
    
    canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        const delta = e.deltaY * 0.01;
        camera.position.multiplyScalar(1 + delta);
    });
    
    // 지형 편집
    canvas.addEventListener('click', (e) => {
        if (getCurrentTab() === 'terrain') {
            handleTerrainEdit(e);
        } else if (getCurrentTab() === 'buildings') {
            handleBuildingPlace(e);
        } else if (getCurrentTab() === 'monsters') {
            handleMonsterPlace(e);
        }
    });
}

function updateMousePosition(e) {
    const canvas = document.getElementById('previewCanvas');
    const rect = canvas.getBoundingClientRect();
    mousePosition.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mousePosition.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    
    raycaster.setFromCamera(mousePosition, camera);
    const intersects = raycaster.intersectObjects(scene.children, true);
    
    if (intersects.length > 0) {
        const point = intersects[0].point;
        document.getElementById('mouseX').textContent = point.x.toFixed(1);
        document.getElementById('mouseZ').textContent = point.z.toFixed(1);
        document.getElementById('mouseY').textContent = point.y.toFixed(1);
    }
}

// ==================== 지형 편집 ====================
function handleTerrainEdit(e) {
    raycaster.setFromCamera(mousePosition, camera);
    const intersects = raycaster.intersectObjects(scene.children);
    
    if (intersects.length > 0) {
        const point = intersects[0].point;
        // 고급 지형 편집 함수가 있으면 사용
        if (typeof window.advancedTerrainEdit === 'function') {
            window.advancedTerrainEdit(point, currentTool, brushSize, brushIntensity);
        } else {
            editTerrain(point, currentTool, brushSize, brushIntensity);
        }
    }
}

function editTerrain(center, tool, size, intensity) {
    const ground = scene.children.find(child => child.geometry && child.geometry.type === 'PlaneGeometry');
    if (!ground) return;
    
    const positions = ground.geometry.attributes.position.array;
    
    for (let i = 0; i < positions.length; i += 3) {
        const x = positions[i];
        const z = positions[i + 2];
        const distance = Math.sqrt((x - center.x) ** 2 + (z - center.z) ** 2);
        
        if (distance < size) {
            const influence = 1 - (distance / size);
            const amount = influence * intensity;
            
            switch(tool) {
                case 'raise':
                    positions[i + 1] += amount;
                    break;
                case 'lower':
                    positions[i + 1] -= amount;
                    break;
                case 'flatten':
                    positions[i + 1] = 0;
                    break;
                case 'smooth':
                    // 평활화 로직 (간단한 버전)
                    positions[i + 1] *= 0.9;
                    break;
            }
        }
    }
    
    ground.geometry.attributes.position.needsUpdate = true;
    ground.geometry.computeVertexNormals();
}

// ==================== 건물 배치 ====================
// buildingPresets는 admin-script-advanced.js에서 확장됨
if (typeof buildingPresets === 'undefined') {
    var buildingPresets = {
        house: { width: 5, height: 5, depth: 5, color: 0x8b4513, icon: '🏠' },
        tower: { width: 3, height: 15, depth: 3, color: 0x696969, icon: '🗼' },
        wall: { width: 1, height: 4, depth: 10, color: 0x555555, icon: '🧱' },
        box: { width: 2, height: 2, depth: 2, color: 0x888888, icon: '📦' }
    };
}

function loadBuildingPresets() {
    // 고급 프리셋이 있으면 사용
    if (typeof loadAdvancedBuildingPresets === 'function') {
        loadAdvancedBuildingPresets();
        return;
    }
    
    const grid = document.getElementById('buildingGrid');
    if (!grid) return;
    grid.innerHTML = '';
    
    const presets = advancedBuildingPresets || buildingPresets || {};
    Object.keys(presets).forEach((key, index) => {
        const preset = buildingPresets[key];
        const item = document.createElement('div');
        item.className = 'building-item';
        item.dataset.type = key;
        item.innerHTML = `
            <div style="font-size: 32px; margin-bottom: 8px;">🏠</div>
            <div style="font-weight: 600;">${key}</div>
            <div style="font-size: 12px; color: var(--text-muted);">${preset.width}×${preset.height}×${preset.depth}</div>
        `;
        
        item.addEventListener('click', () => {
            document.querySelectorAll('.building-item').forEach(el => el.classList.remove('selected'));
            item.classList.add('selected');
            selectedBuilding = key;
        });
        
        grid.appendChild(item);
    });
}

function handleBuildingPlace(e) {
    if (!selectedBuilding) return;
    
    raycaster.setFromCamera(mousePosition, camera);
    const intersects = raycaster.intersectObjects(scene.children);
    
    if (intersects.length > 0) {
        const point = intersects[0].point;
        placeBuilding(selectedBuilding, point);
    }
}

function placeBuilding(type, position) {
    const preset = (window.tripleBuildingPresets && window.tripleBuildingPresets[type]) ||
                   (window.advancedBuildingPresets && window.advancedBuildingPresets[type]) || 
                   (advancedBuildingPresets && advancedBuildingPresets[type]) ||
                   (buildingPresets && buildingPresets[type]);
    if (!preset) return;
    
    // 스냅 처리
    const snappedPos = (typeof snapPosition === 'function' ? snapPosition(position) : position) || position;
    
    // 상태 저장 (히스토리)
    if (typeof saveState === 'function') {
        saveState();
    }
    
    const geometry = new THREE.BoxGeometry(preset.width, preset.height, preset.depth);
    const material = new THREE.MeshStandardMaterial({ 
        color: preset.color,
        metalness: 0.3,
        roughness: 0.7
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(snappedPos.x, preset.height / 2, snappedPos.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData = { 
        type, 
        preset, 
        position: snappedPos,
        selectable: true
    };
    
    scene.add(mesh);
    buildingMeshes.push(mesh);
    
    mapData.buildings.push({
        type,
        position: { x: snappedPos.x, y: 0, z: snappedPos.z },
        rotation: { x: 0, y: 0, z: 0 },
        scale: { x: 1, y: 1, z: 1 }
    });
    
    updateBuildingList();
    
    // 자동 선택
    if (typeof selectObject === 'function') {
        selectObject(mesh);
    }
}

function updateBuildingList() {
    const list = document.getElementById('buildingList');
    list.innerHTML = '';
    
    buildingMeshes.forEach((mesh, index) => {
        const item = document.createElement('div');
        item.className = 'map-item';
        item.innerHTML = `
            <div style="font-weight: 600;">건물 #${index + 1}</div>
            <div style="font-size: 12px; color: var(--text-muted);">${mesh.userData.type}</div>
        `;
        
        item.addEventListener('click', () => {
            camera.position.set(
                mesh.position.x + 20,
                mesh.position.y + 20,
                mesh.position.z + 20
            );
            camera.lookAt(mesh.position);
        });
        
        list.appendChild(item);
    });
    
    document.getElementById('buildingCount').textContent = buildingMeshes.length;
}

// ==================== 몬스터 배치 ====================
const monsterTypes = {
    zombie: { health: 100, damage: 20, speed: 3, icon: '🧟', size: 1 },
    skeleton: { health: 80, damage: 25, speed: 4, icon: '💀', size: 1 },
    orc: { health: 150, damage: 30, speed: 2, icon: '👹', size: 1.5 },
    dragon: { health: 500, damage: 50, speed: 5, icon: '🐉', size: 3 }
};

function handleMonsterPlace(e) {
    if (!selectedMonster) return;
    
    raycaster.setFromCamera(mousePosition, camera);
    const intersects = raycaster.intersectObjects(scene.children);
    
    if (intersects.length > 0) {
        const point = intersects[0].point;
        placeMonster(selectedMonster, point);
    }
}

function placeMonster(type, position) {
    const monster = monsterTypes[type];
    if (!monster) return;
    
    const geometry = new THREE.CylinderGeometry(1, 1, 2, 8);
    const material = new THREE.MeshStandardMaterial({ 
        color: type === 'zombie' ? 0x556b2f : 
               type === 'skeleton' ? 0xf5f5f5 :
               type === 'orc' ? 0x8b4513 : 0x8b0000
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position.x, 1, position.z);
    mesh.castShadow = true;
    mesh.userData = { type, monster, position };
    
    scene.add(mesh);
    monsterMeshes.push(mesh);
    
    mapData.monsters.push({
        type,
        position: { x: position.x, y: 0, z: position.z },
        health: monster.health,
        damage: monster.damage,
        speed: monster.speed
    });
    
    updateMonsterList();
}

function updateMonsterList() {
    const list = document.getElementById('spawnPointList');
    list.innerHTML = '';
    
    monsterMeshes.forEach((mesh, index) => {
        const monster = monsterTypes[mesh.userData.type];
        const item = document.createElement('div');
        item.className = 'map-item';
        item.innerHTML = `
            <div style="display: flex; align-items: center; gap: 10px;">
                <span style="font-size: 24px;">${monster.icon}</span>
                <div>
                    <div style="font-weight: 600;">${mesh.userData.type} #${index + 1}</div>
                    <div style="font-size: 12px; color: var(--text-muted);">
                        체력: ${monster.health} | 데미지: ${monster.damage}
                    </div>
                </div>
            </div>
        `;
        
        item.addEventListener('click', () => {
            camera.position.set(
                mesh.position.x + 10,
                mesh.position.y + 10,
                mesh.position.z + 10
            );
            camera.lookAt(mesh.position);
        });
        
        list.appendChild(item);
    });
}

// ==================== UI 초기화 ====================
function initUI() {
    // 탭 전환
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;
            switchTab(tab);
        });
    });
    
    // 도구 선택
    document.querySelectorAll('.tool-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentTool = btn.dataset.tool;
        });
    });
    
    // 브러시 크기
    const brushSizeSlider = document.getElementById('brushSize');
    brushSizeSlider.addEventListener('input', (e) => {
        brushSize = parseInt(e.target.value);
        document.getElementById('brushSizeValue').textContent = brushSize;
    });
    
    // 브러시 강도
    const brushIntensitySlider = document.getElementById('brushIntensity');
    brushIntensitySlider.addEventListener('input', (e) => {
        brushIntensity = parseFloat(e.target.value);
        document.getElementById('brushIntensityValue').textContent = brushIntensity;
    });
    
    // 몬스터 선택
    document.querySelectorAll('.monster-card').forEach(card => {
        card.addEventListener('click', () => {
            document.querySelectorAll('.monster-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            selectedMonster = card.dataset.type;
        });
    });
    
    // 버튼 이벤트
    document.getElementById('saveBtn').addEventListener('click', saveMap);
    document.getElementById('resetBtn').addEventListener('click', resetMap);
    document.getElementById('previewBtn').addEventListener('click', togglePreview);
    document.getElementById('zoomIn').addEventListener('click', () => zoom(1.2));
    document.getElementById('zoomOut').addEventListener('click', () => zoom(0.8));
    document.getElementById('resetView').addEventListener('click', resetCamera);
    document.getElementById('toggleGrid').addEventListener('click', toggleGrid);
    document.getElementById('addSpawnBtn').addEventListener('click', addSpawnPoint);
    document.getElementById('addQuestBtn').addEventListener('click', addQuest);
    
    // 편집 모드 버튼
    document.querySelectorAll('.edit-mode-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const mode = btn.dataset.editMode;
            if (typeof window.enableEditMode === 'function') {
                window.enableEditMode(mode);
            } else {
                editMode = mode;
                document.querySelectorAll('.edit-mode-btn').forEach(b => 
                    b.classList.remove('active')
                );
                btn.classList.add('active');
            }
        });
    });
    
    // 스냅 토글
    const snapToggle = document.getElementById('snapToGrid');
    if (snapToggle) {
        snapToggle.addEventListener('change', (e) => {
            snapToGrid = e.target.checked;
            if (typeof window.snapToGrid !== 'undefined') {
                window.snapToGrid = snapToGrid;
            }
        });
    }
    
    // 키보드 단축키
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey) {
            if (e.key === 'c') {
                e.preventDefault();
                if (typeof window.copySelected === 'function') {
                    window.copySelected();
                }
            } else if (e.key === 'v') {
                e.preventDefault();
                if (typeof window.pasteObjects === 'function') {
                    window.pasteObjects();
                }
            } else if (e.key === 'Delete' || e.key === 'Backspace') {
                e.preventDefault();
                if (typeof window.deleteSelected === 'function') {
                    window.deleteSelected();
                }
            }
        }
        
        // 편집 모드 단축키
        if (e.key === '1') editMode = 'place';
        else if (e.key === '2') editMode = 'select';
        else if (e.key === '3') editMode = 'move';
        else if (e.key === '4') editMode = 'rotate';
        else if (e.key === '5') editMode = 'scale';
        
        if (typeof window.enableEditMode === 'function') {
            window.enableEditMode(editMode);
        }
    });
}

function initEventListeners() {
    // 윈도우 리사이즈
    window.addEventListener('resize', () => {
        const container = document.getElementById('preview3D');
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    });
}

// ==================== 탭 전환 ====================
function switchTab(tab) {
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.toggle('active', content.id === `tab-${tab}`);
    });
    
    const titles = {
        terrain: { title: '지형 편집', desc: '지형을 편집하고 높이를 조절하세요' },
        buildings: { title: '건물 배치', desc: '건물을 배치하고 관리하세요' },
        monsters: { title: '몬스터 설정', desc: '몬스터를 배치하고 AI를 설정하세요' },
        score: { title: '점수 시스템', desc: '점수 시스템과 퀘스트를 설정하세요' },
        map: { title: '맵 관리', desc: '맵을 저장하고 불러오세요' },
        settings: { title: '설정', desc: '관리자 및 서버 설정을 변경하세요' }
    };
    
    if (titles[tab]) {
        document.getElementById('currentTabTitle').textContent = titles[tab].title;
        document.getElementById('currentTabDesc').textContent = titles[tab].desc;
    }
}

function getCurrentTab() {
    return document.querySelector('.nav-btn.active')?.dataset.tab || 'terrain';
}

// ==================== 맵 저장/불러오기 ====================
function saveMap() {
    const mapName = prompt('맵 이름을 입력하세요:');
    if (!mapName) return;
    
    socket.emit('saveMap', {
        name: mapName,
        data: mapData,
        timestamp: Date.now()
    });
}

function loadSavedMaps() {
    if (!socket || !socket.admin) {
        setTimeout(loadSavedMaps, 1000);
        return;
    }
    
    socket.emit('getMaps', (maps) => {
        if (!maps) return;
        
        const list = document.getElementById('savedMaps');
        list.innerHTML = '';
        
        maps.forEach(map => {
            const item = document.createElement('div');
            item.className = 'map-item';
            item.innerHTML = `
                <div style="font-weight: 600;">${map.name}</div>
                <div style="font-size: 12px; color: var(--text-muted);">
                    ${new Date(map.timestamp).toLocaleString()}
                </div>
            `;
            
            item.addEventListener('click', () => {
                loadMap(map.data);
            });
            
            list.appendChild(item);
        });
    });
}

function loadMap(data) {
    mapData = data;
    update3DPreview();
    showToast('맵이 불러와졌습니다', 'success');
}

function resetMap() {
    if (confirm('정말로 맵을 초기화하시겠습니까?')) {
        mapData = {
            terrain: [],
            buildings: [],
            monsters: [],
            spawnPoints: [],
            scoreSettings: {},
            quests: []
        };
        
        buildingMeshes.forEach(mesh => scene.remove(mesh));
        monsterMeshes.forEach(mesh => scene.remove(mesh));
        buildingMeshes = [];
        monsterMeshes = [];
        
        update3DPreview();
        showToast('맵이 초기화되었습니다', 'info');
    }
}

// ==================== 3D 미리보기 업데이트 ====================
function update3DPreview() {
    // 건물 렌더링
    mapData.buildings.forEach(building => {
        const preset = buildingPresets[building.type];
        if (!preset) return;
        
        const geometry = new THREE.BoxGeometry(preset.width, preset.height, preset.depth);
        const material = new THREE.MeshStandardMaterial({ color: preset.color });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(building.position.x, preset.height / 2, building.position.z);
        scene.add(mesh);
        buildingMeshes.push(mesh);
    });
    
    updateBuildingList();
    updateMonsterList();
}

// ==================== 유틸리티 함수 ====================
function zoom(factor) {
    camera.position.multiplyScalar(factor);
}

function resetCamera() {
    camera.position.set(50, 50, 50);
    camera.lookAt(0, 0, 0);
}

function toggleGrid() {
    gridHelper.visible = !gridHelper.visible;
}

function togglePreview() {
    const preview = document.getElementById('preview3D');
    preview.style.display = preview.style.display === 'none' ? 'flex' : 'none';
}

function updateAdminStatus(connected) {
    const dot = document.querySelector('.status-dot');
    const text = dot.nextElementSibling;
    
    if (connected) {
        dot.classList.add('active');
        text.textContent = '연결됨';
    } else {
        dot.classList.remove('active');
        text.textContent = '연결 끊김';
    }
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function addSpawnPoint() {
    showToast('3D 뷰에서 클릭하여 스폰 포인트를 추가하세요', 'info');
}

function addQuest() {
    const name = prompt('퀘스트 이름:');
    if (!name) return;
    
    const description = prompt('퀘스트 설명:');
    const reward = parseInt(prompt('보상 점수:'));
    
    mapData.quests.push({
        name,
        description,
        reward,
        completed: false
    });
    
    updateQuestList();
    showToast('퀘스트가 추가되었습니다', 'success');
}

function updateQuestList() {
    const list = document.getElementById('questList');
    list.innerHTML = '';
    
    mapData.quests.forEach((quest, index) => {
        const item = document.createElement('div');
        item.className = 'map-item';
        item.innerHTML = `
            <div style="font-weight: 600;">${quest.name}</div>
            <div style="font-size: 12px; color: var(--text-muted);">${quest.description}</div>
            <div style="font-size: 12px; color: var(--success); margin-top: 5px;">보상: ${quest.reward}점</div>
        `;
        
        list.appendChild(item);
    });
}

// ==================== 애니메이션 루프 ====================
function animate() {
    requestAnimationFrame(animate);
    
    // 고급 애니메이션이 있으면 사용
    if (typeof window.advancedAnimate === 'function') {
        window.advancedAnimate();
    } else {
        renderer.render(scene, camera);
    }
}

