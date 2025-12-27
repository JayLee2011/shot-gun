// ==================== 3배 확장된 관리자 시스템 ====================
// 코드 규모를 3배로 확장한 고급 기능 모음

// ==================== 3배 확장된 건물 프리셋 (42개 이상) ====================
const tripleBuildingPresets = {
    // 기존 건물들
    ...advancedBuildingPresets,
    
    // 추가 주거 건물 (15개)
    apartment_small: { width: 8, height: 12, depth: 8, color: 0x8b7355, icon: '🏢' },
    apartment_medium: { width: 12, height: 18, depth: 12, color: 0x8b7355, icon: '🏢' },
    apartment_large: { width: 16, height: 24, depth: 16, color: 0x8b7355, icon: '🏢' },
    mansion: { width: 20, height: 10, depth: 20, color: 0xd4af37, icon: '🏛️' },
    villa: { width: 15, height: 8, depth: 15, color: 0xc9b037, icon: '🏡' },
    cabin: { width: 6, height: 5, depth: 6, color: 0x8b4513, icon: '🛖' },
    hut: { width: 4, height: 4, depth: 4, color: 0x8b4513, icon: '🛖' },
    tent: { width: 3, height: 3, depth: 3, color: 0xc19a6b, icon: '⛺' },
    igloo: { width: 6, height: 4, depth: 6, color: 0xe8f4f8, icon: '🏔️' },
    modern_house: { width: 12, height: 7, depth: 12, color: 0xffffff, icon: '🏘️' },
    farmhouse: { width: 14, height: 8, depth: 14, color: 0xd2691e, icon: '🚜' },
    warehouse: { width: 25, height: 15, depth: 25, color: 0x696969, icon: '🏭' },
    factory: { width: 30, height: 20, depth: 30, color: 0x555555, icon: '🏭' },
    skyscraper: { width: 8, height: 60, depth: 8, color: 0x708090, icon: '摩天楼' },
    bungalow: { width: 10, height: 5, depth: 10, color: 0xdeb887, icon: '🏠' },
    
    // 추가 타워/건축물 (10개)
    watchtower: { width: 5, height: 20, depth: 5, color: 0x696969, icon: '🔍' },
    lighthouse: { width: 4, height: 30, depth: 4, color: 0xffffff, icon: '🗼' },
    bell_tower: { width: 6, height: 25, depth: 6, color: 0x8b7355, icon: '🔔' },
    minaret: { width: 3, height: 28, depth: 3, color: 0xcd853f, icon: '🕌' },
    pagoda: { width: 7, height: 18, depth: 7, color: 0xffd700, icon: '🛕' },
    obelisk: { width: 2, height: 15, depth: 2, color: 0x708090, icon: '🗿' },
    column: { width: 2, height: 12, depth: 2, color: 0xd3d3d3, icon: '🏛️' },
    spire: { width: 2, height: 35, depth: 2, color: 0xc0c0c0, icon: '🗼' },
    radio_tower: { width: 1, height: 40, depth: 1, color: 0x808080, icon: '📡' },
    windmill: { width: 6, height: 20, depth: 6, color: 0x8b7355, icon: '🪵' },
    
    // 추가 인프라 (8개)
    road_straight: { width: 20, height: 0.5, depth: 4, color: 0x404040, icon: '🛣️' },
    road_intersection: { width: 15, height: 0.5, depth: 15, color: 0x404040, icon: '➕' },
    tunnel: { width: 25, height: 5, depth: 8, color: 0x2f2f2f, icon: '🚇' },
    railway: { width: 30, height: 0.3, depth: 2, color: 0x654321, icon: '🚂' },
    airport: { width: 50, height: 1, depth: 50, color: 0xc0c0c0, icon: '✈️' },
    harbor: { width: 40, height: 2, depth: 40, color: 0x4682b4, icon: '⚓' },
    dock: { width: 20, height: 1, depth: 8, color: 0x8b4513, icon: '⛵' },
    pier: { width: 30, height: 1, depth: 5, color: 0x8b4513, icon: '🌊' },
    
    // 추가 자연물/데코레이션 (9개)
    tree_oak: { width: 3, height: 12, depth: 3, color: 0x2d5016, icon: '🌳' },
    tree_pine: { width: 2, height: 15, depth: 2, color: 0x228b22, icon: '🌲' },
    tree_palm: { width: 2, height: 10, depth: 2, color: 0x8b4513, icon: '🌴' },
    bush: { width: 2, height: 2, depth: 2, color: 0x3d5a1f, icon: '🌿' },
    rock_large: { width: 5, height: 5, depth: 5, color: 0x696969, icon: '🪨' },
    rock_small: { width: 1.5, height: 1.5, depth: 1.5, color: 0x808080, icon: '🪨' },
    boulder: { width: 8, height: 6, depth: 8, color: 0x555555, icon: '⛰️' },
    cave_entrance: { width: 6, height: 4, depth: 4, color: 0x2f2f2f, icon: '🕳️' },
    waterfall: { width: 4, height: 12, depth: 2, color: 0x87ceeb, icon: '💧' },
    
    // 추가 장식물 (8개)
    gate: { width: 8, height: 6, depth: 1, color: 0x8b4513, icon: '🚪' },
    archway: { width: 6, height: 8, depth: 3, color: 0x696969, icon: '🏛️' },
    monument: { width: 4, height: 10, depth: 4, color: 0xc0c0c0, icon: '🗽' },
    gazebo: { width: 6, height: 5, depth: 6, color: 0x8b7355, icon: '🏛️' },
    pergola: { width: 8, height: 3, depth: 8, color: 0x8b4513, icon: '🌿' },
    obelisk_small: { width: 1.5, height: 8, depth: 1.5, color: 0x808080, icon: '🗿' },
    flagpole: { width: 0.3, height: 12, depth: 0.3, color: 0x696969, icon: '🚩' },
    sundial: { width: 3, height: 1, depth: 3, color: 0xd3d3d3, icon: '🕐' },
    
    // 추가 구조물 (8개)
    pyramid: { width: 15, height: 12, depth: 15, color: 0xcd853f, icon: '🔺' },
    dome: { width: 10, height: 8, depth: 10, color: 0xc0c0c0, icon: '🏛️' },
    arena: { width: 30, height: 8, depth: 30, color: 0x8b7355, icon: '🏟️' },
    colosseum: { width: 35, height: 15, depth: 35, color: 0x8b7355, icon: '🏛️' },
    temple: { width: 20, height: 18, depth: 20, color: 0xffd700, icon: '🛕' },
    cathedral: { width: 25, height: 35, depth: 25, color: 0xd3d3d3, icon: '⛪' },
    mosque: { width: 20, height: 20, depth: 20, color: 0xcd853f, icon: '🕌' },
    church: { width: 15, height: 25, depth: 15, color: 0xf5f5f5, icon: '⛪' },
    
    // 추가 특수 구조물 (7개)
    bunker: { width: 10, height: 6, depth: 10, color: 0x2f2f2f, icon: '🛡️' },
    fort: { width: 30, height: 12, depth: 30, color: 0x696969, icon: '🏰' },
    barracks: { width: 18, height: 10, depth: 18, color: 0x8b7355, icon: '🏛️' },
    armory: { width: 12, height: 8, depth: 12, color: 0x555555, icon: '⚔️' },
    stable: { width: 15, height: 6, depth: 12, color: 0x8b4513, icon: '🐴' },
    barn: { width: 20, height: 12, depth: 20, color: 0x8b4513, icon: '🚜' },
    silo: { width: 6, height: 20, depth: 6, color: 0xc0c0c0, icon: '🌾' }
};

// ==================== 3배 확장된 몬스터 타입 (30개 이상) ====================
const tripleMonsterTypes = {
    ...advancedMonsterTypes,
    
    // 추가 언데드 (5개)
    skeleton_warrior: { health: 120, damage: 30, speed: 4, icon: '💀', size: 1.5 },
    skeleton_archer: { health: 80, damage: 25, speed: 5, icon: '🏹', size: 1.3 },
    lich: { health: 400, damage: 60, speed: 3, icon: '🧙', size: 2 },
    wraith: { health: 150, damage: 35, speed: 6, icon: '👻', size: 1.8 },
    banshee: { health: 100, damage: 40, speed: 7, icon: '👻', size: 1.5 },
    
    // 추가 야수형 (6개)
    wolf: { health: 80, damage: 25, speed: 8, icon: '🐺', size: 1.2 },
    bear: { health: 200, damage: 45, speed: 4, icon: '🐻', size: 2.5 },
    tiger: { health: 150, damage: 40, speed: 9, icon: '🐅', size: 2 },
    lion: { health: 140, damage: 38, speed: 8, icon: '🦁', size: 2 },
    boar: { health: 90, damage: 28, speed: 6, icon: '🐗', size: 1.5 },
    rat_giant: { health: 40, damage: 12, speed: 7, icon: '🐀', size: 1 },
    
    // 추가 마법 생물 (5개)
    unicorn: { health: 180, damage: 35, speed: 10, icon: '🦄', size: 2 },
    griffin: { health: 250, damage: 50, speed: 8, icon: '🦅', size: 2.5 },
    phoenix: { health: 300, damage: 55, speed: 9, icon: '🔥', size: 2.8 },
    pegasus: { health: 200, damage: 40, speed: 11, icon: '🐴', size: 2.2 },
    hydra: { health: 600, damage: 70, speed: 5, icon: '🐉', size: 4 },
    
    // 추가 곤충형 (4개)
    ant_giant: { health: 50, damage: 15, speed: 6, icon: '🐜', size: 1.5 },
    scorpion: { health: 70, damage: 22, speed: 5, icon: '🦂', size: 1.8 },
    beetle: { health: 60, damage: 18, speed: 4, icon: '🪲', size: 1.6 },
    wasp_giant: { health: 45, damage: 20, speed: 9, icon: '🐝', size: 1.3 },
    
    // 추가 원소형 (5개)
    fire_elemental: { health: 120, damage: 35, speed: 5, icon: '🔥', size: 1.8 },
    water_elemental: { health: 110, damage: 30, speed: 6, icon: '💧', size: 1.8 },
    earth_elemental: { health: 200, damage: 40, speed: 3, icon: '🪨', size: 2.5 },
    air_elemental: { health: 90, damage: 25, speed: 10, icon: '💨', size: 1.6 },
    ice_elemental: { health: 100, damage: 28, speed: 4, icon: '❄️', size: 1.7 },
    
    // 추가 보스급 (5개)
    titan: { health: 2000, damage: 100, speed: 4, icon: '👹', size: 6 },
    kraken: { health: 1500, damage: 90, speed: 6, icon: '🐙', size: 5 },
    behemoth: { health: 1800, damage: 95, speed: 3, icon: '🐘', size: 5.5 },
    leviathan: { health: 2200, damage: 110, speed: 5, icon: '🐋', size: 6.5 },
    archdemon: { health: 2500, damage: 120, speed: 7, icon: '😈', size: 5 }
};

// ==================== 3배 확장된 편집 도구 (15개 이상) ====================
const tripleEditTools = {
    // 지형 편집 도구 (10개)
    raise: { name: '높이 올리기', icon: '📈', category: 'terrain' },
    lower: { name: '높이 내리기', icon: '📉', category: 'terrain' },
    flatten: { name: '평탄화', icon: '➖', category: 'terrain' },
    smooth: { name: '부드럽게', icon: '✨', category: 'terrain' },
    noise: { name: '노이즈 추가', icon: '🌊', category: 'terrain' },
    erosion: { name: '침식', icon: '💧', category: 'terrain' },
    plateau: { name: '고원 생성', icon: '⛰️', category: 'terrain' },
    valley: { name: '계곡 생성', icon: '🏔️', category: 'terrain' },
    cliff: { name: '절벽 생성', icon: '⛰️', category: 'terrain' },
    river: { name: '강 만들기', icon: '🌊', category: 'terrain' },
    
    // 객체 편집 도구 (5개)
    paint: { name: '페인트', icon: '🖌️', category: 'object' },
    texture: { name: '텍스처 변경', icon: '🎨', category: 'object' },
    material: { name: '재질 변경', icon: '💎', category: 'object' },
    clone: { name: '복제', icon: '📋', category: 'object' },
    align: { name: '정렬', icon: '📐', category: 'object' }
};

// ==================== 3배 확장된 아이템 시스템 ====================
const tripleItemTypes = {
    // 기존 아이템들
    health_pack_small: { type: 'health', value: 25, icon: '❤️', respawn: 20 },
    health_pack_medium: { type: 'health', value: 50, icon: '❤️', respawn: 30 },
    health_pack_large: { type: 'health', value: 100, icon: '❤️', respawn: 60 },
    armor_light: { type: 'armor', value: 25, icon: '🛡️', respawn: 45 },
    armor_heavy: { type: 'armor', value: 50, icon: '🛡️', respawn: 90 },
    ammo_rifle: { type: 'ammo', value: 50, icon: '🔫', respawn: 20 },
    ammo_pistol: { type: 'ammo', value: 30, icon: '🔫', respawn: 20 },
    ammo_shotgun: { type: 'ammo', value: 16, icon: '🔫', respawn: 20 },
    speed_boost: { type: 'boost', value: 1.5, duration: 10000, icon: '⚡', respawn: 45 },
    damage_boost: { type: 'boost', value: 1.5, duration: 15000, icon: '⚔️', respawn: 60 },
    
    // 새로운 아이템들 (10개)
    regeneration_potion: { type: 'potion', value: 'regen', duration: 30000, icon: '🧪', respawn: 60 },
    invisibility_cloak: { type: 'special', value: 'invis', duration: 20000, icon: '👻', respawn: 120 },
    shield_generator: { type: 'special', value: 'shield', duration: 25000, icon: '🛡️', respawn: 90 },
    jetpack: { type: 'special', value: 'fly', duration: 15000, icon: '🚀', respawn: 180 },
    grappling_hook: { type: 'special', value: 'hook', uses: 5, icon: '🎣', respawn: 120 },
    teleporter: { type: 'special', value: 'teleport', uses: 3, icon: '🌀', respawn: 150 },
    night_vision: { type: 'special', value: 'night', duration: 60000, icon: '🥽', respawn: 90 },
    x_ray: { type: 'special', value: 'xray', duration: 30000, icon: '👁️', respawn: 120 },
    grenade: { type: 'weapon', value: 80, count: 3, icon: '💣', respawn: 60 },
    mine: { type: 'weapon', value: 100, count: 2, icon: '💥', respawn: 90 }
};

// ==================== 3배 확장된 텍스처 시스템 ====================
const tripleTextureTypes = {
    terrain: {
        grass: { color: 0x7cb342, roughness: 0.8 },
        sand: { color: 0xc2b280, roughness: 0.9 },
        stone: { color: 0x696969, roughness: 0.7 },
        snow: { color: 0xf0f8ff, roughness: 0.9 },
        dirt: { color: 0x8b7355, roughness: 0.9 },
        mud: { color: 0x6b4423, roughness: 0.95 },
        rock: { color: 0x555555, roughness: 0.6 },
        lava: { color: 0xff4500, roughness: 0.3, emissive: 0xff2200 },
        water: { color: 0x4682b4, roughness: 0.1, transparent: true },
        ice: { color: 0xb0e0e6, roughness: 0.1, transparent: true },
        concrete: { color: 0x808080, roughness: 0.8 },
        asphalt: { color: 0x2f2f2f, roughness: 0.9 },
        gravel: { color: 0x708090, roughness: 0.85 },
        wood: { color: 0x8b4513, roughness: 0.7 }
    },
    building: {
        brick: { color: 0x8b4513, roughness: 0.8 },
        concrete: { color: 0x808080, roughness: 0.8 },
        metal: { color: 0xc0c0c0, roughness: 0.3, metalness: 0.8 },
        wood: { color: 0x8b4513, roughness: 0.7 },
        stone: { color: 0x696969, roughness: 0.6 },
        glass: { color: 0xffffff, roughness: 0.1, transparent: true, opacity: 0.3 },
        tile: { color: 0xf5f5f5, roughness: 0.4 },
        thatch: { color: 0xd2691e, roughness: 0.9 }
    }
};

// ==================== 3배 확장된 애니메이션 시스템 ====================
const tripleAnimationPresets = {
    idle: { duration: 2000, loop: true },
    walk: { duration: 1000, loop: true },
    run: { duration: 500, loop: true },
    jump: { duration: 800, loop: false },
    attack: { duration: 600, loop: false },
    death: { duration: 2000, loop: false },
    spawn: { duration: 1500, loop: false },
    hit: { duration: 300, loop: false },
    celebrate: { duration: 3000, loop: false },
    sleep: { duration: 5000, loop: true }
};

// ==================== 3배 확장된 파티클 효과 ====================
const tripleParticleEffects = {
    explosion_small: { count: 50, color: 0xff6600, size: 0.2 },
    explosion_large: { count: 200, color: 0xff0000, size: 0.5 },
    smoke: { count: 100, color: 0x666666, size: 0.3 },
    fire: { count: 150, color: 0xff4500, size: 0.2 },
    spark: { count: 80, color: 0xffff00, size: 0.1 },
    magic: { count: 120, color: 0x9370db, size: 0.25 },
    rain: { count: 500, color: 0x4682b4, size: 0.1 },
    snow: { count: 300, color: 0xffffff, size: 0.15 },
    leaves: { count: 200, color: 0x228b22, size: 0.2 },
    dust: { count: 150, color: 0xcd853f, size: 0.15 }
};

// ==================== 확장 함수들 ====================
function initTripleSystem() {
    // 건물 프리셋 병합
    if (typeof window.advancedBuildingPresets !== 'undefined') {
        Object.assign(window.advancedBuildingPresets, tripleBuildingPresets);
    } else {
        window.advancedBuildingPresets = tripleBuildingPresets;
    }
    
    // 몬스터 타입 병합
    if (typeof window.advancedMonsterTypes !== 'undefined') {
        Object.assign(window.advancedMonsterTypes, tripleMonsterTypes);
    } else {
        window.advancedMonsterTypes = tripleMonsterTypes;
    }
    
    // 편집 도구 추가
    window.tripleEditTools = tripleEditTools;
    window.tripleItemTypes = tripleItemTypes;
    window.tripleTextureTypes = tripleTextureTypes;
    window.tripleAnimationPresets = tripleAnimationPresets;
    window.tripleParticleEffects = tripleParticleEffects;
    
    console.log('3배 확장 시스템 초기화 완료');
    console.log(`건물 프리셋: ${Object.keys(tripleBuildingPresets).length}개`);
    console.log(`몬스터 타입: ${Object.keys(tripleMonsterTypes).length}개`);
    console.log(`편집 도구: ${Object.keys(tripleEditTools).length}개`);
    console.log(`아이템 타입: ${Object.keys(tripleItemTypes).length}개`);
}

// ==================== 확장된 프리셋 로더 ====================
function loadTripleBuildingPresets() {
    const grid = document.getElementById('buildingGrid');
    if (!grid) return;
    
    // 카테고리별로 분류
    const categories = {
        '주거 건물': ['apartment_small', 'apartment_medium', 'apartment_large', 'mansion', 'villa', 'cabin', 'hut', 'tent', 'igloo', 'modern_house', 'farmhouse', 'bungalow'],
        '타워/건축물': ['watchtower', 'lighthouse', 'bell_tower', 'minaret', 'pagoda', 'obelisk', 'column', 'spire', 'radio_tower', 'windmill'],
        '인프라': ['road_straight', 'road_intersection', 'tunnel', 'railway', 'airport', 'harbor', 'dock', 'pier'],
        '자연물': ['tree_oak', 'tree_pine', 'tree_palm', 'bush', 'rock_large', 'rock_small', 'boulder', 'cave_entrance', 'waterfall'],
        '장식물': ['gate', 'archway', 'monument', 'gazebo', 'pergola', 'obelisk_small', 'flagpole', 'sundial'],
        '종교/문화': ['pyramid', 'dome', 'arena', 'colosseum', 'temple', 'cathedral', 'mosque', 'church'],
        '군사/특수': ['bunker', 'fort', 'barracks', 'armory', 'stable', 'barn', 'silo']
    };
    
    Object.keys(categories).forEach(category => {
        const header = document.createElement('div');
        header.className = 'preset-category-header';
        header.textContent = category;
        header.style.cssText = 'font-weight: bold; margin: 15px 0 10px 0; color: var(--primary); font-size: 14px;';
        grid.appendChild(header);
        
        categories[category].forEach(key => {
            const preset = tripleBuildingPresets[key];
            if (!preset) return;
            
            const item = document.createElement('div');
            item.className = 'building-item';
            item.dataset.type = key;
            item.innerHTML = `
                <div style="font-size: 32px; margin-bottom: 8px;">${preset.icon || '🏠'}</div>
                <div style="font-weight: 600; font-size: 12px;">${key.replace(/_/g, ' ')}</div>
                <div style="font-size: 10px; color: var(--text-muted);">
                    ${preset.width}×${preset.height}×${preset.depth}
                </div>
            `;
            
            item.addEventListener('click', () => {
                document.querySelectorAll('.building-item').forEach(el => 
                    el.classList.remove('selected')
                );
                item.classList.add('selected');
                if (typeof selectedBuilding !== 'undefined') {
                    selectedBuilding = key;
                }
                if (window.selectedBuilding !== undefined) {
                    window.selectedBuilding = key;
                }
            });
            
            grid.appendChild(item);
        });
    });
}

// ==================== 확장된 몬스터 로더 ====================
function loadTripleMonsterPresets() {
    const container = document.querySelector('.monster-types');
    if (!container) return;
    
    Object.keys(tripleMonsterTypes).forEach((key, index) => {
        if (index < 4) return; // 기존 4개 제외
        
        const monster = tripleMonsterTypes[key];
        const card = document.createElement('div');
        card.className = 'monster-card';
        card.dataset.type = key;
        card.innerHTML = `
            <div class="monster-icon">${monster.icon}</div>
            <h4>${key.replace(/_/g, ' ')}</h4>
            <div class="monster-stats">
                <span>체력: ${monster.health}</span>
                <span>데미지: ${monster.damage}</span>
                <span>속도: ${monster.speed}</span>
            </div>
        `;
        
        card.addEventListener('click', () => {
            document.querySelectorAll('.monster-card').forEach(c => 
                c.classList.remove('selected')
            );
            card.classList.add('selected');
            if (typeof selectedMonster !== 'undefined') {
                selectedMonster = key;
            }
        });
        
        container.appendChild(card);
    });
}

// 초기화 실행
if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        initTripleSystem();
        
        // 기존 로더를 확장된 버전으로 교체
        setTimeout(() => {
            if (typeof loadAdvancedBuildingPresets === 'function') {
                loadTripleBuildingPresets();
            }
            if (typeof loadBuildingPresets === 'function') {
                const originalLoader = loadBuildingPresets;
                loadBuildingPresets = function() {
                    originalLoader();
                    loadTripleBuildingPresets();
                };
            }
        }, 500);
    });
}

// 전역으로 내보내기
window.tripleBuildingPresets = tripleBuildingPresets;
window.tripleMonsterTypes = tripleMonsterTypes;
window.loadTripleBuildingPresets = loadTripleBuildingPresets;
window.loadTripleMonsterPresets = loadTripleMonsterPresets;
window.initTripleSystem = initTripleSystem;


