// ==================== 확장된 게임 시스템 ====================
// 이 파일은 game.js의 확장 기능을 포함합니다

// 무기 모델 생성 시스템
const weaponModels = {};
let currentWeaponModel = null;
let weapons = {};
let items = {};
let weaponSelectUI = null;
let settingsMenu = null;
let statsPanel = null;

// 무기 모델 생성
function createWeaponModel(weaponId, weaponData) {
    const group = new THREE.Group();
    
    switch(weaponId) {
        case 'ASSAULT_RIFLE':
            // 돌격소총 모델
            const rifleBody = new THREE.BoxGeometry(0.3, 0.1, 1.2);
            const rifleMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 });
            const rifle = new THREE.Mesh(rifleBody, rifleMaterial);
            group.add(rifle);
            
            const barrel = new THREE.CylinderGeometry(0.02, 0.02, 0.8, 8);
            const barrelMesh = new THREE.Mesh(barrel, rifleMaterial);
            barrelMesh.position.set(0, 0, 0.6);
            group.add(barrelMesh);
            break;
            
        case 'PISTOL':
            const pistolBody = new THREE.BoxGeometry(0.15, 0.08, 0.4);
            const pistol = new THREE.Mesh(pistolBody, rifleMaterial);
            group.add(pistol);
            break;
            
        case 'SHOTGUN':
            const shotgunBody = new THREE.BoxGeometry(0.25, 0.12, 1.0);
            const shotgun = new THREE.Mesh(shotgunBody, rifleMaterial);
            group.add(shotgun);
            break;
            
        case 'SNIPER':
            const sniperBody = new THREE.BoxGeometry(0.2, 0.1, 1.5);
            const sniper = new THREE.Mesh(sniperBody, rifleMaterial);
            group.add(sniper);
            
            const scope = new THREE.CylinderGeometry(0.05, 0.05, 0.3, 16);
            const scopeMaterial = new THREE.MeshStandardMaterial({ color: 0x000000 });
            const scopeMesh = new THREE.Mesh(scope, scopeMaterial);
            scopeMesh.position.set(0, 0.15, 0.3);
            group.add(scopeMesh);
            break;
            
        case 'ROCKET_LAUNCHER':
            const launcherBody = new THREE.CylinderGeometry(0.1, 0.1, 1.0, 8);
            const launcher = new THREE.Mesh(launcherBody, rifleMaterial);
            group.add(launcher);
            break;
            
        default:
            const defaultBody = new THREE.BoxGeometry(0.2, 0.1, 0.8);
            const defaultWeapon = new THREE.Mesh(defaultBody, rifleMaterial);
            group.add(defaultWeapon);
    }
    
    group.position.set(0.3, -0.3, -0.5);
    group.rotation.y = Math.PI;
    group.visible = false;
    
    if (camera) {
        camera.add(group);
    }
    
    weaponModels[weaponId] = group;
    return group;
}

// 무기 변경
function changeWeapon(weaponId) {
    if (currentWeaponModel) {
        currentWeaponModel.visible = false;
    }
    
    if (!weaponModels[weaponId]) {
        createWeaponModel(weaponId, weapons[weaponId]);
    }
    
    currentWeaponModel = weaponModels[weaponId];
    if (currentWeaponModel) {
        currentWeaponModel.visible = true;
    }
    
    socket.emit('changeWeapon', weaponId);
}

// 무기 선택 UI 생성
function createWeaponSelectUI() {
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
            changeWeapon(weaponId);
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

// 연기 효과
function createSmoke(position) {
    for (let i = 0; i < 20; i++) {
        const geometry = new THREE.SphereGeometry(0.2, 8, 8);
        const material = new THREE.MeshBasicMaterial({
            color: 0x666666,
            transparent: true,
            opacity: 0.5
        });
        const smoke = new THREE.Mesh(geometry, material);
        smoke.position.copy(position);
        smoke.position.y += Math.random() * 2;
        
        const velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 2,
            Math.random() * 2 + 1,
            (Math.random() - 0.5) * 2
        );
        
        scene.add(smoke);
        
        let life = 1;
        const update = () => {
            life -= 0.01;
            if (life > 0) {
                smoke.position.add(velocity.clone().multiplyScalar(0.05));
                velocity.multiplyScalar(0.99);
                material.opacity = life * 0.5;
                smoke.scale.multiplyScalar(1.02);
                requestAnimationFrame(update);
            } else {
                scene.remove(smoke);
                geometry.dispose();
                material.dispose();
            }
        };
        update();
    }
}

// 확장된 사운드 시스템
function createExtendedSounds() {
    if (!audioContext) return;
    
    // 무기별 발사음
    sounds.assaultRifle = () => {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.connect(gain);
        gain.connect(audioContext.destination);
        osc.frequency.setValueAtTime(800, audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.1);
        osc.type = 'square';
        gain.gain.setValueAtTime(0.3, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        osc.start();
        osc.stop(audioContext.currentTime + 0.1);
    };
    
    sounds.shotgun = () => {
        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                const osc = audioContext.createOscillator();
                const gain = audioContext.createGain();
                osc.connect(gain);
                gain.connect(audioContext.destination);
                osc.frequency.value = 400 + Math.random() * 200;
                osc.type = 'square';
                gain.gain.setValueAtTime(0.4, audioContext.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
                osc.start();
                osc.stop(audioContext.currentTime + 0.15);
            }, i * 20);
        }
    };
    
    sounds.sniper = () => {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.connect(gain);
        gain.connect(audioContext.destination);
        osc.frequency.setValueAtTime(1200, audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(300, audioContext.currentTime + 0.2);
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.5, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
        osc.start();
        osc.stop(audioContext.currentTime + 0.2);
    };
    
    sounds.explosion = () => {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.connect(gain);
        gain.connect(audioContext.destination);
        osc.frequency.setValueAtTime(100, audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(50, audioContext.currentTime + 0.5);
        osc.type = 'sawtooth';
        gain.gain.setValueAtTime(0.6, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        osc.start();
        osc.stop(audioContext.currentTime + 0.5);
    };
    
    // 더 많은 사운드들...
    sounds.itemPickup = () => {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.connect(gain);
        gain.connect(audioContext.destination);
        osc.frequency.setValueAtTime(600, audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(800, audioContext.currentTime + 0.1);
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.2, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        osc.start();
        osc.stop(audioContext.currentTime + 0.1);
    };
}

// 설정 메뉴
function createSettingsMenu() {
    const menu = document.createElement('div');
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
        display: none;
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
        <div style="margin: 20px 0;">
            <label>그래픽 품질: 
                <select id="graphics">
                    <option value="low">낮음</option>
                    <option value="medium" selected>중간</option>
                    <option value="high">높음</option>
                </select>
            </label>
        </div>
        <button id="closeSettings" style="padding: 10px 20px; margin-top: 20px;">닫기</button>
    `;
    
    document.body.appendChild(menu);
    settingsMenu = menu;
    
    document.getElementById('closeSettings').addEventListener('click', () => {
        menu.style.display = 'none';
    });
}

// 통계 패널
function createStatsPanel() {
    const panel = document.createElement('div');
    panel.id = 'statsPanel';
    panel.style.cssText = `
        position: fixed;
        top: 50%;
        right: 20px;
        transform: translateY(-50%);
        background: rgba(0, 0, 0, 0.8);
        padding: 20px;
        border-radius: 10px;
        z-index: 150;
        color: white;
        min-width: 200px;
        display: none;
    `;
    
    panel.innerHTML = `
        <h3>통계</h3>
        <div id="statsContent"></div>
    `;
    
    document.body.appendChild(panel);
    statsPanel = panel;
}

// 게임 초기화 시 확장 기능 로드
if (typeof init === 'function') {
    const originalInit = init;
    init = function() {
        originalInit();
        
        // 확장 기능 초기화
        setTimeout(() => {
            if (weapons && Object.keys(weapons).length > 0) {
                createWeaponSelectUI();
            }
            createSettingsMenu();
            createStatsPanel();
            createExtendedSounds();
        }, 1000);
    };
}

// Socket 이벤트 확장
if (typeof socket !== 'undefined' && socket) {
    socket.on('weaponChanged', (data) => {
        changeWeapon(data.weapon.id);
        playerState.ammo = data.ammo;
        updateAmmoDisplay();
    });
    
    socket.on('explosion', (data) => {
        createExplosion(
            new THREE.Vector3(data.position.x, data.position.y, data.position.z),
            data.radius
        );
        if (sounds.explosion && audioContext && audioContext.state === 'running') {
            sounds.explosion();
        }
    });
    
    socket.on('itemPickedUp', (data) => {
        if (sounds.itemPickup && audioContext && audioContext.state === 'running') {
            sounds.itemPickup();
        }
    });
    
    socket.on('itemRespawned', (data) => {
        renderItems([data]);
    });
}

// 키보드 단축키 확장
document.addEventListener('keydown', (event) => {
    if (event.code.startsWith('Digit') && !event.repeat) {
        const num = parseInt(event.code.replace('Digit', ''));
        if (num >= 1 && num <= 9) {
            const weaponIds = Object.keys(weapons);
            if (weaponIds[num - 1]) {
                changeWeapon(weaponIds[num - 1]);
            }
        }
    }
    
    if (event.code === 'Escape') {
        if (settingsMenu) {
            settingsMenu.style.display = 
                settingsMenu.style.display === 'none' ? 'block' : 'none';
        }
    }
    
    if (event.code === 'KeyT') {
        if (statsPanel) {
            statsPanel.style.display = 
                statsPanel.style.display === 'none' ? 'block' : 'none';
        }
    }
});


