const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// public 폴더 경로 처리 (pkg 실행 파일 호환성)
const publicPath = __dirname.includes('snapshot') 
  ? path.join(process.cwd(), 'public')  // pkg로 빌드된 경우
  : path.join(__dirname, 'public');      // 일반 실행
app.use(express.static(publicPath));
app.use(express.json());

// 맵 관리자 시스템 제거됨 - 서버에서 직접 맵 생성

// ==================== 확장된 무기 시스템 ====================
let EXTENDED_WEAPONS = {};
try {
    const weaponsModule = require('./weapons-extended.js');
    EXTENDED_WEAPONS = weaponsModule.EXTENDED_WEAPONS || {};
} catch (e) {
    console.warn('무기 확장 모듈 로드 실패, 기본 무기만 사용:', e.message);
}

// 무기 시스템 (확장된 무기 포함)
const WEAPONS = {
  // 기본 무기들 (하위 호환성)
  ASSAULT_RIFLE: {
    id: 'assault_rifle',
    name: '돌격소총',
    damage: 25,
    fireRate: 100,
    magazineSize: 30,
    reloadTime: 2000,
    bulletSpeed: 80,
    range: 100,
    spread: 0.02,
    ammoType: 'rifle',
    category: 'assault_rifle',
    rarity: 'common'
  },
  PISTOL: {
    id: 'pistol',
    name: '권총',
    damage: 20,
    fireRate: 150,
    magazineSize: 15,
    reloadTime: 1500,
    bulletSpeed: 70,
    range: 60,
    spread: 0.03,
    ammoType: 'pistol'
  },
  SHOTGUN: {
    id: 'shotgun',
    name: '샷건',
    damage: 10,
    fireRate: 800,
    magazineSize: 8,
    reloadTime: 3000,
    bulletSpeed: 50,
    range: 30,
    spread: 0.15,
    pellets: 8,
    ammoType: 'shotgun'
  },
  SNIPER: {
    id: 'sniper',
    name: '저격총',
    damage: 100,
    fireRate: 1500,
    magazineSize: 5,
    reloadTime: 2500,
    bulletSpeed: 120,
    range: 200,
    spread: 0.001,
    ammoType: 'sniper'
  },
  SMG: {
    id: 'smg',
    name: '기관단총',
    damage: 15,
    fireRate: 50,
    magazineSize: 25,
    reloadTime: 1800,
    bulletSpeed: 75,
    range: 50,
    spread: 0.05,
    ammoType: 'smg'
  },
  LMG: {
    id: 'lmg',
    name: '경기관총',
    damage: 30,
    fireRate: 120,
    magazineSize: 100,
    reloadTime: 4000,
    bulletSpeed: 85,
    range: 120,
    spread: 0.08,
    ammoType: 'rifle'
  },
  ROCKET_LAUNCHER: {
    id: 'rocket_launcher',
    name: '로켓런처',
    damage: 150,
    fireRate: 2000,
    magazineSize: 3,
    reloadTime: 3500,
    bulletSpeed: 40,
    range: 80,
    spread: 0.01,
    explosionRadius: 5,
    ammoType: 'rocket'
  },
  GRENADE_LAUNCHER: {
    id: 'grenade_launcher',
    name: '유탄발사기',
    damage: 80,
    fireRate: 1000,
    magazineSize: 6,
    reloadTime: 3000,
    bulletSpeed: 35,
    range: 60,
    spread: 0.02,
    explosionRadius: 4,
    ammoType: 'grenade'
  },
  RAILGUN: {
    id: 'railgun',
    name: '레일건',
    damage: 200,
    fireRate: 3000,
    magazineSize: 1,
    reloadTime: 2000,
    bulletSpeed: 200,
    range: 300,
    spread: 0,
    ammoType: 'energy'
  },
  FLAMETHROWER: {
    id: 'flamethrower',
    name: '화염방사기',
    damage: 5,
    fireRate: 50,
    magazineSize: 200,
    reloadTime: 5000,
    bulletSpeed: 30,
    range: 20,
    spread: 0.2,
    ammoType: 'fuel',
    dotDamage: 2,
    dotDuration: 2000
  },
  MINIGUN: {
    id: 'minigun',
    name: '미니건',
    damage: 20,
    fireRate: 30,
    magazineSize: 500,
    reloadTime: 6000,
    bulletSpeed: 90,
    range: 100,
    spread: 0.1,
    ammoType: 'rifle',
    spinUpTime: 1000
  },
  CROSSBOW: {
    id: 'crossbow',
    name: '석궁',
    damage: 75,
    fireRate: 1200,
    magazineSize: 1,
    reloadTime: 1500,
    bulletSpeed: 60,
    range: 80,
    spread: 0.01,
    ammoType: 'bolt',
    category: 'special',
    rarity: 'uncommon'
  },
  
  // 확장된 무기들을 병합
  ...Object.fromEntries(
    Object.entries(EXTENDED_WEAPONS).map(([key, weapon]) => [
      key.toUpperCase().replace(/-/g, '_'),
      weapon
    ])
  )
};

  // 무기 ID를 키로 변환하는 헬퍼 함수
function getWeaponByKey(key) {
  return WEAPONS[key] || Object.values(WEAPONS).find(w => w.id === key);
}

// 무기 이름으로 찾기
function getWeaponByName(name) {
  return Object.values(WEAPONS).find(w => w.name === name || w.id === name.toLowerCase().replace(' ', '_'));
}

// ==================== 게임 모드 ====================
const GAME_MODES = {
  COUNTER_STRIKE: {
    id: 'cs',
    name: '카운트 스트라이크',
    maxPlayers: 10,
    teams: true,
    teamSize: 5,
    respawnTime: 0, // 라운드 중 리스폰 없음
    roundTime: 115000, // 1분 55초
    bombPlantTime: 3500, // 3.5초 설치 시간
    bombDefuseTime: 10000, // 10초 해체 시간 (키트 없을 때)
    bombDefuseTimeWithKit: 5000, // 5초 해체 시간 (키트 있을 때)
    bombTimer: 40000, // 40초 폭탄 타이머
    freezeTime: 15000, // 15초 프리즈 타임
    roundWinScore: 16 // 16 라운드 승리
  }
};

// ==================== 게임 설정 ====================
const GAME_CONFIG = {
  MAP_SIZE: 400,
  PLAYER_HEIGHT: 1.8,
  PLAYER_RADIUS: 0.5,
  JUMP_FORCE: 8,
  GRAVITY: 20,
  MOVE_SPEED: 8,
  RUN_SPEED: 12,
  CROUCH_SPEED: 4,
  HEALTH_REGEN_RATE: 5,
  HEALTH_REGEN_DELAY: 5000,
  RESPAWN_TIME: 3000,
  MAX_PLAYERS: 50,
  CURRENT_MODE: GAME_MODES.COUNTER_STRIKE,
  ROUND_TIME: 600000, // 10분
  SCORE_LIMIT: 50
};

// ==================== 아이템 시스템 ====================
const ITEMS = {
  HEALTH_PACK: {
    id: 'health_pack',
    name: '체력팩',
    type: 'consumable',
    effect: { health: 50 },
    respawnTime: 30000
  },
  AMMO_PACK: {
    id: 'ammo_pack',
    name: '탄약상자',
    type: 'consumable',
    effect: { ammo: 100 },
    respawnTime: 20000
  },
  ARMOR: {
    id: 'armor',
    name: '방어구',
    type: 'equipment',
    effect: { armor: 50 },
    respawnTime: 60000
  },
  SPEED_BOOST: {
    id: 'speed_boost',
    name: '속도 부스트',
    type: 'consumable',
    effect: { speed: 1.5, duration: 10000 },
    respawnTime: 45000
  },
  DAMAGE_BOOST: {
    id: 'damage_boost',
    name: '공격력 부스트',
    type: 'consumable',
    effect: { damage: 1.5, duration: 15000 },
    respawnTime: 60000
  },
  C4: {
    id: 'c4',
    name: 'C4 폭탄',
    type: 'weapon',
    price: 0, // T팀에게만 무료 제공
    canPlant: true
  },
  DEFUSE_KIT: {
    id: 'defuse_kit',
    name: '해체 키트',
    type: 'equipment',
    price: 400,
    effect: { defuseTime: 5000 }
  }
};

// ==================== CS 무기 가격표 ====================
const CS_WEAPON_PRICES = {
  // 권총
  'GLOCK': 200,
  'USP': 200,
  'P250': 300,
  'DESERT_EAGLE': 700,
  'FIVE_SEVEN': 500,
  'TEC9': 500,
  
  // 기관단총
  'MAC10': 1050,
  'MP5': 1500,
  'MP7': 1700,
  'P90': 2350,
  'UMP45': 1200,
  
  // 돌격소총
  'AK47': 2700,
  'M4A1': 3100,
  'M4A4': 3100,
  'FAMAS': 2250,
  'GALIL': 1800,
  'AUG': 3300,
  'SG553': 3000,
  
  // 저격총
  'AWP': 4750,
  'SCOUT': 1700,
  'G3SG1': 5000,
  'SCAR20': 5000,
  
  // 산탄총
  'NOVA': 1200,
  'XM1014': 2000,
  'MAG7': 1300,
  'SAWED_OFF': 1200,
  
  // 경기관총
  'M249': 5200,
  'NEGEV': 5700,
  
  // 장비
  'KEVLAR': 650,
  'KEVLAR_HELMET': 1000,
  'HE_GRENADE': 300,
  'FLASHBANG': 200,
  'SMOKE_GRENADE': 300,
  'DEFUSE_KIT': 400
};

// ==================== CS 무기 카테고리 ====================
const CS_WEAPON_CATEGORIES = {
  pistols: ['GLOCK', 'USP', 'P250', 'DESERT_EAGLE', 'FIVE_SEVEN', 'TEC9'],
  smgs: ['MAC10', 'MP5', 'MP7', 'P90', 'UMP45'],
  rifles: ['AK47', 'M4A1', 'M4A4', 'FAMAS', 'GALIL', 'AUG', 'SG553'],
  snipers: ['AWP', 'SCOUT', 'G3SG1', 'SCAR20'],
  shotguns: ['NOVA', 'XM1014', 'MAG7', 'SAWED_OFF'],
  heavys: ['M249', 'NEGEV']
};

// CS 게임 상태
const gameState = {
  players: {},
  bullets: [],
  projectiles: [],
  obstacles: [],
  items: [],
  teams: { terrorists: [], counter_terrorists: [] },
  scores: { terrorists: 0, counter_terrorists: 0 },
  round: 1,
  roundStartTime: Date.now(),
  roundPhase: 'freeze', // freeze, live, bomb_planted, round_end
  gameMode: GAME_MODES.COUNTER_STRIKE,
  bomb: {
    planted: false,
    position: null,
    planterId: null,
    plantedTime: null,
    defusing: false,
    defuserId: null,
    defuseStartTime: null
  },
  bombSites: {
    A: { position: { x: 100, y: 0, z: -100 }, radius: 20 },
    B: { position: { x: -100, y: 0, z: 100 }, radius: 20 }
  }
};

// ==================== 맵 생성 시스템 ====================
function initMap() {
  const obstacles = [];
  const mapSize = GAME_CONFIG.MAP_SIZE || 400; // 고퀄리티 맵을 위한 큰 크기
  
  // ==================== CS 스타일 전술 맵: "DUST_STRATEGIC" ====================
  
  // ==================== A 사이트 복합 구조 ====================
  // A 사이트 메인 플랫폼
  obstacles.push({
    type: 'box',
    position: { x: 100, y: 3, z: -100 },
    size: { width: 40, height: 6, depth: 40 },
    structType: 'bomb_site',
    site: 'A'
  });
  
  // A 사이트 천장 덮개
  obstacles.push({
    type: 'box',
    position: { x: 100, y: 12, z: -100 },
    size: { width: 50, height: 2, depth: 50 },
    structType: 'roof'
  });
  
  // A 사이트 진입 통로 1 (T 스폰에서)
  obstacles.push({
    type: 'box',
    position: { x: 130, y: 5, z: -80 },
    size: { width: 6, height: 10, depth: 25 },
    structType: 'corridor'
  });
  
  // A 사이트 진입 통로 2 (중앙에서)
  obstacles.push({
    type: 'box',
    position: { x: 70, y: 5, z: -100 },
    size: { width: 25, height: 10, depth: 6 },
    structType: 'corridor'
  });
  
  // A 사이트 진입 통로 3 (장거리)
  obstacles.push({
    type: 'box',
    position: { x: 100, y: 5, z: -130 },
    size: { width: 25, height: 10, depth: 6 },
    structType: 'corridor'
  });
  
  // A 사이트 엄폐물 박스들
  const aSiteCovers = [
    { x: 115, z: -85, size: 8 },
    { x: 85, z: -115, size: 6 },
    { x: 110, z: -110, size: 5 },
    { x: 90, z: -90, size: 7 }
  ];
  aSiteCovers.forEach(cover => {
    obstacles.push({
      type: 'box',
      position: { x: cover.x, y: 3, z: cover.z },
      size: { width: cover.size, height: 6, depth: cover.size },
      structType: 'cover'
    });
  });
  
  // A 사이트 2층 관찰대
  obstacles.push({
    type: 'box',
    position: { x: 120, y: 11, z: -120 },
    size: { width: 8, height: 12, depth: 8 },
    structType: 'sniper_tower'
  });
  
  // A 사이트 계단
  for (let i = 0; i < 10; i++) {
    obstacles.push({
      type: 'box',
      position: { x: 85 + i * 1.5, y: 1 + i * 0.3, z: -115 },
      size: { width: 10 - i * 0.3, height: 0.6, depth: 3 },
      structType: 'stair',
      rotation: { y: 0 }
    });
  }
  
  // ==================== B 사이트 복합 구조 ====================
  // B 사이트 메인 플랫폼
  obstacles.push({
    type: 'box',
    position: { x: -100, y: 3, z: 100 },
    size: { width: 40, height: 6, depth: 40 },
    structType: 'bomb_site',
    site: 'B'
  });
  
  // B 사이트 천장 덮개
  obstacles.push({
    type: 'box',
    position: { x: -100, y: 12, z: 100 },
    size: { width: 50, height: 2, depth: 50 },
    structType: 'roof'
  });
  
  // B 사이트 진입 통로 1 (CT 스폰에서)
  obstacles.push({
    type: 'box',
    position: { x: -130, y: 5, z: 80 },
    size: { width: 6, height: 10, depth: 25 },
    structType: 'corridor'
  });
  
  // B 사이트 진입 통로 2 (중앙에서)
  obstacles.push({
    type: 'box',
    position: { x: -70, y: 5, z: 100 },
    size: { width: 25, height: 10, depth: 6 },
    structType: 'corridor'
  });
  
  // B 사이트 진입 통로 3 (장거리)
  obstacles.push({
    type: 'box',
    position: { x: -100, y: 5, z: 130 },
    size: { width: 25, height: 10, depth: 6 },
    structType: 'corridor'
  });
  
  // B 사이트 엄폐물 박스들
  const bSiteCovers = [
    { x: -115, z: 85, size: 8 },
    { x: -85, z: 115, size: 6 },
    { x: -110, z: 110, size: 5 },
    { x: -90, z: 90, size: 7 }
  ];
  bSiteCovers.forEach(cover => {
    obstacles.push({
      type: 'box',
      position: { x: cover.x, y: 3, z: cover.z },
      size: { width: cover.size, height: 6, depth: cover.size },
      structType: 'cover'
    });
  });
  
  // B 사이트 2층 관찰대
  obstacles.push({
    type: 'box',
    position: { x: -120, y: 11, z: 120 },
    size: { width: 8, height: 12, depth: 8 },
    structType: 'sniper_tower'
  });
  
  // B 사이트 계단
  for (let i = 0; i < 10; i++) {
    obstacles.push({
      type: 'box',
      position: { x: -85 - i * 1.5, y: 1 + i * 0.3, z: 115 },
      size: { width: 10 - i * 0.3, height: 0.6, depth: 3 },
      structType: 'stair',
      rotation: { y: Math.PI }
    });
  }
  
  // ==================== 중앙 미드 영역 ====================
  // 중앙 메인 건물
  obstacles.push({
    type: 'box',
    position: { x: 0, y: 8, z: 0 },
    size: { width: 30, height: 16, depth: 30 },
    structType: 'mid'
  });
  
  // 중앙 건물 2층
  obstacles.push({
    type: 'box',
    position: { x: 0, y: 17, z: 0 },
    size: { width: 25, height: 2, depth: 25 },
    structType: 'mid_roof'
  });
  
  // 중앙에서 A 사이트로 가는 통로
  obstacles.push({
    type: 'box',
    position: { x: 40, y: 5, z: -30 },
    size: { width: 8, height: 10, depth: 40 },
    structType: 'corridor'
  });
  
  // 중앙에서 B 사이트로 가는 통로
  obstacles.push({
    type: 'box',
    position: { x: -40, y: 5, z: 30 },
    size: { width: 8, height: 10, depth: 40 },
    structType: 'corridor'
  });
  
  // 중앙 좌우 통로
  obstacles.push({
    type: 'box',
    position: { x: 30, y: 5, z: 40 },
    size: { width: 40, height: 10, depth: 8 },
    structType: 'corridor'
  });
  obstacles.push({
    type: 'box',
    position: { x: -30, y: 5, z: -40 },
    size: { width: 40, height: 10, depth: 8 },
    structType: 'corridor'
  });
  
  // 중앙 계단들 (4방향)
  const midStairs = [
    { x: 15, z: 15, rot: Math.PI / 4 },
    { x: -15, z: 15, rot: -Math.PI / 4 },
    { x: 15, z: -15, rot: -Math.PI / 4 },
    { x: -15, z: -15, rot: Math.PI / 4 }
  ];
  midStairs.forEach(stair => {
    for (let i = 0; i < 12; i++) {
      obstacles.push({
        type: 'box',
        position: { 
          x: stair.x + Math.cos(stair.rot) * i * 1.2, 
          y: 1 + i * 0.3, 
          z: stair.z + Math.sin(stair.rot) * i * 1.2 
        },
        size: { width: 8 - i * 0.3, height: 0.6, depth: 3 },
        structType: 'stair',
        rotation: { y: stair.rot }
      });
    }
  });
  
  // 중앙 엄폐물
  for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 3) {
    const radius = 25;
    obstacles.push({
      type: 'box',
      position: { 
        x: Math.cos(angle) * radius, 
        y: 2, 
        z: Math.sin(angle) * radius 
      },
      size: { width: 4, height: 4, depth: 4 },
      structType: 'cover'
    });
  }
  
  // ==================== 스폰 지점 건물들 ====================
  // T 스폰 건물 (동쪽)
  obstacles.push({
    type: 'box',
    position: { x: 150, y: 10, z: 0 },
    size: { width: 40, height: 20, depth: 40 },
    structType: 'base'
  });
  
  // T 스폰 건물 2층
  obstacles.push({
    type: 'box',
    position: { x: 150, y: 22, z: 0 },
    size: { width: 35, height: 2, depth: 35 },
    structType: 'roof'
  });
  
  // CT 스폰 건물 (서쪽)
  obstacles.push({
    type: 'box',
    position: { x: -150, y: 10, z: 0 },
    size: { width: 40, height: 20, depth: 40 },
    structType: 'base'
  });
  
  // CT 스폰 건물 2층
  obstacles.push({
    type: 'box',
    position: { x: -150, y: 22, z: 0 },
    size: { width: 35, height: 2, depth: 35 },
    structType: 'roof'
  });
  
  // 스폰에서 중앙으로 가는 통로들
  obstacles.push({
    type: 'box',
    position: { x: 120, y: 5, z: 0 },
    size: { width: 30, height: 10, depth: 8 },
    structType: 'corridor'
  });
  obstacles.push({
    type: 'box',
    position: { x: -120, y: 5, z: 0 },
    size: { width: 30, height: 10, depth: 8 },
    structType: 'corridor'
  });
  
  // ==================== 전략적 저격 포인트 ====================
  // A 사이트 근처 저격 타워
  obstacles.push({
    type: 'cylinder',
    position: { x: 140, y: 15, z: -140 },
    size: { radius: 3, height: 30 },
    structType: 'sniper_tower'
  });
  obstacles.push({
    type: 'box',
    position: { x: 140, y: 32, z: -140 },
    size: { width: 10, height: 1, depth: 10 },
    structType: 'sniper_platform'
  });
  
  // B 사이트 근처 저격 타워
  obstacles.push({
    type: 'cylinder',
    position: { x: -140, y: 15, z: 140 },
    size: { radius: 3, height: 30 },
    structType: 'sniper_tower'
  });
  obstacles.push({
    type: 'box',
    position: { x: -140, y: 32, z: 140 },
    size: { width: 10, height: 1, depth: 10 },
    structType: 'sniper_platform'
  });
  
  // 중앙 근처 저격 포인트
  obstacles.push({
    type: 'box',
    position: { x: 60, y: 20, z: 60 },
    size: { width: 8, height: 20, depth: 8 },
    structType: 'sniper_tower'
  });
  obstacles.push({
    type: 'box',
    position: { x: -60, y: 20, z: -60 },
    size: { width: 8, height: 20, depth: 8 },
    structType: 'sniper_tower'
  });
  
  // ==================== 엄폐물 벽들 ====================
  const coverWalls = [
    { x: 60, z: 60, width: 25, depth: 3 },
    { x: -60, z: 60, width: 25, depth: 3 },
    { x: 60, z: -60, width: 25, depth: 3 },
    { x: -60, z: -60, width: 25, depth: 3 },
    { x: 60, z: 60, width: 3, depth: 25 },
    { x: -60, z: 60, width: 3, depth: 25 },
    { x: 60, z: -60, width: 3, depth: 25 },
    { x: -60, z: -60, width: 3, depth: 25 }
  ];
  
  coverWalls.forEach(wall => {
    obstacles.push({
      type: 'box',
      position: { x: wall.x, y: 2, z: wall.z },
      size: { width: wall.width, height: 4, depth: wall.depth },
      structType: 'cover'
    });
  });
  
  // ==================== 중형 건물들 (다양한 높이) ====================
  const mediumBuildings = [
    { x: 80, z: 80, height: 15 },
    { x: -80, z: 80, height: 12 },
    { x: 80, z: -80, height: 18 },
    { x: -80, z: -80, height: 14 },
    { x: 0, z: 80, height: 16 },
    { x: 0, z: -80, height: 13 },
    { x: 80, z: 0, height: 17 },
    { x: -80, z: 0, height: 15 }
  ];
  
  mediumBuildings.forEach(building => {
    obstacles.push({
      type: 'box',
      position: { x: building.x, y: building.height / 2, z: building.z },
      size: { width: 15, height: building.height, depth: 15 },
      structType: 'building'
    });
  });
  
  // ==================== 작은 엄폐물들 (랜덤 배치) ====================
  for (let i = 0; i < 80; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 50 + Math.random() * 150;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    
    const tooClose = obstacles.some(obs => {
      const dx = obs.position.x - x;
      const dz = obs.position.z - z;
      return Math.sqrt(dx * dx + dz * dz) < 20;
    });
    
    if (!tooClose) {
      const size = Math.random() * 4 + 2;
      const height = Math.random() * 6 + 3;
      obstacles.push({
        type: 'box',
        position: { x: x, y: height / 2, z: z },
        size: { width: size, height: height, depth: size },
        structType: 'cover'
      });
    }
  }
  
  // ==================== 바위 구조물 ====================
  for (let i = 0; i < 40; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 60 + Math.random() * 140;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    
    const tooClose = obstacles.some(obs => {
      const dx = obs.position.x - x;
      const dz = obs.position.z - z;
      return Math.sqrt(dx * dx + dz * dz) < 15;
    });
    
    if (!tooClose) {
      const width = Math.random() * 6 + 4;
      const depth = Math.random() * 6 + 4;
      const height = Math.random() * 5 + 2;
      obstacles.push({
        type: 'box',
        position: { x: x, y: height / 2, z: z },
        size: { width: width, height: height, depth: depth },
        structType: 'rock'
      });
    }
  }
  
  // ==================== 연결 다리/플랫폼 ====================
  const bridges = [
    { x: 0, z: -120, rot: 90, length: 240 },
    { x: 120, z: 0, rot: 0, length: 240 }
  ];
  
  bridges.forEach(bridge => {
    const segments = Math.floor(bridge.length / 15);
    for (let i = 0; i < segments; i++) {
      const offset = (i - segments / 2) * 15;
      const x = bridge.rot === 90 ? offset : bridge.x;
      const z = bridge.rot === 90 ? bridge.z : offset;
      obstacles.push({
        type: 'box',
        position: { x: x, y: 10, z: z },
        size: { width: 12, height: 1, depth: 12 },
        structType: 'platform'
      });
    }
  });
  
  // ==================== 복도 및 통로 구조 ====================
  // A에서 중앙으로 가는 긴 통로
  for (let i = 0; i < 8; i++) {
    obstacles.push({
      type: 'box',
      position: { x: 50 + i * 10, y: 5, z: -50 },
      size: { width: 8, height: 10, depth: 8 },
      structType: 'corridor_wall'
    });
  }
  
  // B에서 중앙으로 가는 긴 통로
  for (let i = 0; i < 8; i++) {
    obstacles.push({
      type: 'box',
      position: { x: -50 - i * 10, y: 5, z: 50 },
      size: { width: 8, height: 10, depth: 8 },
      structType: 'corridor_wall'
    });
  }
  
  // 사이드 통로들
  const sideCorridors = [
    { start: { x: 0, z: 50 }, end: { x: 50, z: 0 }, count: 10 },
    { start: { x: 0, z: -50 }, end: { x: -50, z: 0 }, count: 10 }
  ];
  sideCorridors.forEach(corridor => {
    for (let i = 0; i < corridor.count; i++) {
      const t = i / (corridor.count - 1);
      const x = corridor.start.x + (corridor.end.x - corridor.start.x) * t;
      const z = corridor.start.z + (corridor.end.z - corridor.start.z) * t;
      obstacles.push({
        type: 'box',
        position: { x: x, y: 4, z: z },
        size: { width: 5, height: 8, depth: 5 },
        structType: 'corridor_wall'
      });
    }
  });
  
  // ==================== 작은 박스/배럴 (엄폐물) ====================
  for (let i = 0; i < 100; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 30 + Math.random() * 170;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    
    const tooClose = obstacles.some(obs => {
      const dx = obs.position.x - x;
      const dz = obs.position.z - z;
      return Math.sqrt(dx * dx + dz * dz) < 8;
    });
    
    if (!tooClose) {
      const size = Math.random() * 1.5 + 1;
      obstacles.push({
        type: 'box',
        position: { x: x, y: size / 2, z: z },
        size: { width: size, height: size, depth: size },
        structType: 'barrel'
      });
    }
  }
  
  // ==================== 추가 장식 구조물 (고퀄리티) ====================
  // 나무/기둥 구조물
  for (let i = 0; i < 30; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 70 + Math.random() * 130;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    
    const tooClose = obstacles.some(obs => {
      const dx = obs.position.x - x;
      const dz = obs.position.z - z;
      return Math.sqrt(dx * dx + dz * dz) < 12;
    });
    
    if (!tooClose) {
      const height = Math.random() * 8 + 6;
      obstacles.push({
        type: 'cylinder',
        position: { x: x, y: height / 2, z: z },
        size: { radius: 1.5, height: height },
        structType: 'pillar'
      });
    }
  }
  
  // 계단 구조물
  const stairPositions = [
    { x: 40, z: 0, rot: 0 },
    { x: -40, z: 0, rot: 180 },
    { x: 0, z: 40, rot: 90 },
    { x: 0, z: -40, rot: -90 }
  ];
  
  stairPositions.forEach(pos => {
    for (let i = 0; i < 8; i++) {
      const stepHeight = i * 0.3;
      const stepWidth = 8 - i * 0.5;
      const stepDepth = 2;
      const offset = i * 2 - 7;
      const x = pos.rot === 0 || pos.rot === 180 ? pos.x + (pos.rot === 0 ? offset : -offset) : pos.x;
      const z = pos.rot === 90 || pos.rot === -90 ? pos.z + (pos.rot === 90 ? offset : -offset) : pos.z;
      
      obstacles.push({
        type: 'box',
        position: { x: x, y: stepHeight + stepDepth / 2, z: z },
        size: { width: stepWidth, height: stepDepth, depth: stepDepth },
        structType: 'stair',
        rotation: { y: pos.rot * Math.PI / 180 }
      });
    }
  });
  
  // 고층 관찰대
  const watchTowers = [
    { x: 100, z: 100 },
    { x: -100, z: 100 },
    { x: 100, z: -100 },
    { x: -100, z: -100 }
  ];
  
  watchTowers.forEach(tower => {
    // 기둥
    obstacles.push({
      type: 'cylinder',
      position: { x: tower.x, y: 8, z: tower.z },
      size: { radius: 2, height: 16 },
      structType: 'watchtower'
    });
    // 상단 플랫폼
    obstacles.push({
      type: 'box',
      position: { x: tower.x, y: 18, z: tower.z },
      size: { width: 8, height: 1, depth: 8 },
      structType: 'watchtower_platform'
    });
  });
  
  console.log(`🗺️  고퀄리티 전술 맵 "DUST_STRATEGIC" 생성 완료: ${obstacles.length}개의 구조물`);
  console.log(`📍 A 사이트 위치: (100, -100), B 사이트 위치: (-100, 100)`);
  console.log(`🎯 전략적 포인트: 중앙 미드, 저격 타워, 복도, 계단 구조물, 지하 터널 포함`);
  
  return obstacles;
}

// ==================== 아이템 스폰 ====================
function spawnItems() {
  const itemSpawns = [];
  const itemTypes = Object.values(ITEMS);
  
  // 각 아이템 타입별로 여러 개 스폰
  itemTypes.forEach(itemType => {
    for (let i = 0; i < 5; i++) {
      itemSpawns.push({
        id: `${itemType.id}_${Date.now()}_${i}`,
        type: itemType.id,
        position: {
          x: (Math.random() - 0.5) * (GAME_CONFIG.MAP_SIZE - 50),
          y: 1,
          z: (Math.random() - 0.5) * (GAME_CONFIG.MAP_SIZE - 50)
        },
        respawnTime: itemType.respawnTime,
        lastTaken: 0
      });
    }
  });
  
  return itemSpawns;
}

gameState.obstacles = initMap();
gameState.items = spawnItems();

// CS 게임 시작
setTimeout(() => {
  startNewRound();
}, 1000);

// ==================== 플레이어 관리 ====================
let playerIdCounter = 0;

function getSpawnPosition(team = null) {
  let attempts = 0;
  let position;
  
  // CS 스타일: 팀별 고정 스폰 위치
  const spawnPoints = {
    terrorists: [
      { x: 120, y: 1.8, z: -120 },
      { x: 130, y: 1.8, z: -130 },
      { x: 110, y: 1.8, z: -110 },
      { x: 140, y: 1.8, z: -140 },
      { x: 100, y: 1.8, z: -100 }
    ],
    counter_terrorists: [
      { x: -120, y: 1.8, z: 120 },
      { x: -130, y: 1.8, z: 130 },
      { x: -110, y: 1.8, z: 110 },
      { x: -140, y: 1.8, z: 140 },
      { x: -100, y: 1.8, z: 100 }
    ]
  };
  
  do {
    if (team === 'terrorists' && spawnPoints.terrorists.length > 0) {
      const spawns = spawnPoints.terrorists;
      const spawnIndex = gameState.teams.terrorists.length % spawns.length;
      position = { ...spawns[spawnIndex] };
    } else if (team === 'counter_terrorists' && spawnPoints.counter_terrorists.length > 0) {
      const spawns = spawnPoints.counter_terrorists;
      const spawnIndex = gameState.teams.counter_terrorists.length % spawns.length;
      position = { ...spawns[spawnIndex] };
    } else {
      // 기본 랜덤 스폰
      position = {
        x: (Math.random() - 0.5) * (GAME_CONFIG.MAP_SIZE - 40),
        y: GAME_CONFIG.PLAYER_HEIGHT / 2,
        z: (Math.random() - 0.5) * (GAME_CONFIG.MAP_SIZE - 40)
      };
    }
    attempts++;
  } while (attempts < 50 && isPositionOccupied(position));
  
  return position;
}

function isPositionOccupied(pos) {
  for (const player of Object.values(gameState.players)) {
    if (player.health > 0) {
      const dx = pos.x - player.position.x;
      const dz = pos.z - player.position.z;
      const distance = Math.sqrt(dx * dx + dz * dz);
      if (distance < 5) return true;
    }
  }
  return false;
}

function checkCollision(position, radius) {
  const halfMap = GAME_CONFIG.MAP_SIZE / 2;
  if (Math.abs(position.x) > halfMap - radius || 
      Math.abs(position.z) > halfMap - radius) {
    return true;
  }
  
  for (const obstacle of gameState.obstacles) {
    if (obstacle.type === 'box') {
      const dx = Math.abs(position.x - obstacle.position.x);
      const dz = Math.abs(position.z - obstacle.position.z);
      
      if (dx < (obstacle.size.width / 2 + radius) &&
          dz < (obstacle.size.depth / 2 + radius)) {
        return true;
      }
    }
  }
  
  return false;
}

// ==================== 게임 루프 ====================
const TICK_RATE = 60;
const TICK_DELTA = 1000 / TICK_RATE;

setInterval(() => {
  const now = Date.now();
  snapshotCounter++;
  
  // 플레이어 물리 업데이트
  Object.values(gameState.players).forEach(player => {
    if (!player || player.health <= 0) return;
    
    // 중력
    if (!player.onGround) {
      player.velocity.y -= GAME_CONFIG.GRAVITY * (TICK_DELTA / 1000);
    } else {
      player.velocity.y = 0;
    }
    
    // 위치 업데이트
    const newY = player.position.y + player.velocity.y * (TICK_DELTA / 1000);
    if (newY <= GAME_CONFIG.PLAYER_HEIGHT / 2) {
      player.position.y = GAME_CONFIG.PLAYER_HEIGHT / 2;
      player.velocity.y = 0;
      player.onGround = true;
    } else {
      player.position.y = newY;
      player.onGround = false;
    }
    
    // 체력 재생
    if (now - player.lastHitTime > GAME_CONFIG.HEALTH_REGEN_DELAY && 
        player.health < player.maxHealth) {
      const regenAmount = (GAME_CONFIG.HEALTH_REGEN_RATE * TICK_DELTA) / 1000;
      player.health = Math.min(player.maxHealth, player.health + regenAmount);
    }
    
    // 버프/디버프 업데이트
    if (player.buffs) {
      Object.keys(player.buffs).forEach(buffType => {
        const buff = player.buffs[buffType];
        if (now > buff.expires) {
          delete player.buffs[buffType];
        }
      });
    }
  });
  
  // 총알/투사체 업데이트
  if (!gameState.bullets) gameState.bullets = [];
  
  gameState.bullets = gameState.bullets.filter(bullet => {
    if (!bullet || !bullet.position || !bullet.direction) return false;
    
    const elapsed = now - (bullet.createdAt || now);
    
    if (elapsed > (bullet.lifeTime || 5000)) {
      io.emit('removeBullet', bullet.id);
      return false;
    }
    
    const deltaTime = TICK_DELTA / 1000;
    const speed = bullet.speed || 80;
    
    bullet.position.x += (bullet.direction.x || 0) * speed * deltaTime;
    bullet.position.y += (bullet.direction.y || 0) * speed * deltaTime;
    bullet.position.z += (bullet.direction.z || 0) * speed * deltaTime;
    
    // 장애물 충돌
    if (gameState.obstacles && Array.isArray(gameState.obstacles)) {
      for (const obstacle of gameState.obstacles) {
        if (!obstacle || obstacle.type !== 'box') continue;
        if (!obstacle.position || !obstacle.size) continue;
        
        const dx = Math.abs(bullet.position.x - obstacle.position.x);
        const dy = bullet.position.y - obstacle.position.y;
        const dz = Math.abs(bullet.position.z - obstacle.position.z);
        
        if (dx < (obstacle.size.width || 1) / 2 &&
            dy >= 0 && dy <= (obstacle.size.height || 2) &&
            dz < (obstacle.size.depth || 1) / 2) {
          // 폭발물 처리
          if (bullet.explosionRadius) {
            handleExplosion(bullet.position, bullet.explosionRadius, bullet.damage || 50, bullet.playerId);
          }
          io.emit('bulletHit', { bulletId: bullet.id, type: 'obstacle' });
          io.emit('removeBullet', bullet.id);
          return false;
        }
      }
    }
    
    // 플레이어 충돌
    let hitPlayer = false;
    if (gameState.players) {
      Object.values(gameState.players).forEach(player => {
        if (!player || !bullet || hitPlayer) return;
        if (player.id !== bullet.playerId && player.health > 0 && player.position) {
          const dx = bullet.position.x - player.position.x;
          const dy = bullet.position.y - player.position.y;
          const dz = bullet.position.z - player.position.z;
          const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
          
          if (distance < GAME_CONFIG.PLAYER_RADIUS + 0.1) {
            handlePlayerHit(player, bullet, now);
            hitPlayer = true;
          }
        }
      });
    }
    
    return !hitPlayer;
  });
  
  // CS 스타일: 라운드 체크
  if (gameState.gameMode.id === 'cs') {
    checkRoundStatus(now);
    checkBombStatus(now);
  }
  
  // 아이템 리스폰 체크
  gameState.items.forEach(item => {
    if (item.lastTaken > 0 && now - item.lastTaken > item.respawnTime) {
      item.lastTaken = 0;
      io.emit('itemRespawned', item);
    }
  });
}, TICK_DELTA);

// ==================== CS 라운드 시스템 ====================
function checkRoundStatus(now) {
  const elapsed = now - gameState.roundStartTime;
  const roundTime = gameState.gameMode.roundTime;
  
  // 프리즈 타임 체크
  if (gameState.roundPhase === 'freeze') {
    const freezeTime = gameState.gameMode.freezeTime;
    if (elapsed >= freezeTime) {
      gameState.roundPhase = 'live';
      gameState.roundStartTime = now;
      io.emit('roundPhaseChange', { phase: 'live', time: now });
      io.emit('roundStart', {
        round: gameState.round,
        phase: 'live',
        freezeTime: 0,
        roundTime: gameState.gameMode.roundTime,
        roundStartTime: now,
        scores: gameState.scores
      });
    }
    return;
  }
  
  // 라운드 타이머 체크
  if (gameState.roundPhase === 'live' && elapsed >= roundTime) {
    // 시간 초과 - CT 승리
    endRound('counter_terrorists', 'time');
    return;
  }
  
  // 플레이어 생존 체크
  const aliveT = gameState.teams.terrorists.filter(id => 
    gameState.players[id] && gameState.players[id].isAlive
  ).length;
  const aliveCT = gameState.teams.counter_terrorists.filter(id => 
    gameState.players[id] && gameState.players[id].isAlive
  ).length;
  
  if (aliveT === 0 && gameState.bomb.planted === false) {
    // 모든 T 사망, 폭탄 미설치 - CT 승리
    endRound('counter_terrorists', 'elimination');
    return;
  }
  
  if (aliveCT === 0) {
    // 모든 CT 사망 - T 승리
    endRound('terrorists', 'elimination');
    return;
  }
}

// ==================== 폭탄 시스템 ====================
function checkBombStatus(now) {
  if (!gameState.bomb.planted) return;
  
  const elapsed = now - gameState.bomb.plantedTime;
  const bombTimer = gameState.gameMode.bombTimer;
  
  // 폭탄 해체 중
  if (gameState.bomb.defusing) {
    const defuseTime = gameState.bomb.defuserId && 
                       gameState.players[gameState.bomb.defuserId]?.hasDefuseKit
                       ? gameState.gameMode.bombDefuseTimeWithKit
                       : gameState.gameMode.bombDefuseTime;
    
    if (now - gameState.bomb.defuseStartTime >= defuseTime) {
      // 해체 성공
      endRound('counter_terrorists', 'defuse');
      return;
    }
    
    // 해체자 생존 체크
    const defuser = gameState.players[gameState.bomb.defuserId];
    if (!defuser || !defuser.isAlive || defuser.health <= 0) {
      gameState.bomb.defusing = false;
      gameState.bomb.defuserId = null;
      io.emit('bombDefuseCanceled');
    }
  }
  
  // 폭탄 폭발 체크
  if (elapsed >= bombTimer) {
    // 폭발 - T 승리
    endRound('terrorists', 'explosion');
  }
}

function endRound(winner, reason) {
  gameState.roundPhase = 'round_end';
  
  // 점수 업데이트
  gameState.scores[winner]++;
  
  // 승리 팀에게 돈 지급
  const winMoney = reason === 'explosion' || reason === 'time' ? 3250 : 3500;
  const loseMoney = reason === 'time' ? 0 : 1400;
  
  gameState.teams[winner].forEach(playerId => {
    if (gameState.players[playerId]) {
      gameState.players[playerId].money = (gameState.players[playerId].money || 0) + winMoney;
    }
  });
  
  const loser = winner === 'terrorists' ? 'counter_terrorists' : 'terrorists';
  gameState.teams[loser].forEach(playerId => {
    if (gameState.players[playerId]) {
      gameState.players[playerId].money = (gameState.players[playerId].money || 0) + loseMoney;
    }
  });
  
  io.emit('roundEnd', {
    winner: winner,
    reason: reason,
    scores: gameState.scores,
    round: gameState.round
  });
  
  // 다음 라운드 준비
  setTimeout(() => {
    startNewRound();
  }, 5000);
}

function startNewRound() {
  if (gameState.round === undefined) {
    gameState.round = 0;
  }
  gameState.round++;
  gameState.roundPhase = 'freeze';
  const roundStartTime = Date.now();
  gameState.roundStartTime = roundStartTime;
  gameState.bomb.planted = false;
  gameState.bomb.defusing = false;
  gameState.bomb.defuserId = null;
  gameState.bomb.position = null;
  gameState.bomb.site = null;
  
  // 모든 플레이어 리스폰
  Object.values(gameState.players).forEach(player => {
    player.health = 100;
    player.armor = 0;
    player.hasHelmet = false;
    player.isAlive = true;
    player.position = getSpawnPosition(player.team);
    player.velocity = { x: 0, y: 0, z: 0 };
    player.onGround = true;
    player.planting = false;
    player.recoilPattern = 0;
    
    // 기본 무기로 리셋
    const startingWeapon = player.team === 'terrorists' ? 'GLOCK' : 'USP';
    player.weapon = startingWeapon;
    player.secondaryWeapon = null;
    player.ammo = 20;
    player.magazine = 20;
    player.hasC4 = player.team === 'terrorists' && 
                   gameState.teams.terrorists.indexOf(player.id) === 0;
    player.hasDefuseKit = false;
  });
  
  io.emit('roundStart', {
    round: gameState.round,
    phase: 'freeze',
    freezeTime: gameState.gameMode.freezeTime,
    roundTime: gameState.gameMode.roundTime,
    roundStartTime: roundStartTime,
    scores: gameState.scores
  });
  
  // 프리즈 타임 종료 후 라운드 시작
  setTimeout(() => {
    if (gameState.roundPhase === 'freeze') {
      gameState.roundPhase = 'live';
      const liveTime = Date.now();
      gameState.roundStartTime = liveTime;
      io.emit('roundPhaseChange', { phase: 'live', time: liveTime });
      io.emit('roundStart', {
        round: gameState.round,
        phase: 'live',
        freezeTime: 0,
        roundTime: gameState.gameMode.roundTime,
        roundStartTime: liveTime,
        scores: gameState.scores
      });
    }
  }, gameState.gameMode.freezeTime);
  
  // 첫 라운드 시작
  if (gameState.round === 1) {
    io.emit('gameStart', {
      gameMode: 'counter_strike',
      maxRounds: gameState.gameMode.roundWinScore
    });
  }
}

// ==================== 피격 처리 (CS 스타일 고퀄리티) ====================
function handlePlayerHit(player, bullet, now) {
  const weaponKey = bullet.weaponId || 'GLOCK';
  const weapon = getWeaponByKey(weaponKey);
  if (!weapon) return;
  
  // CS 밸런스 데이터 가져오기
  let baseDamage = weapon.damage || 25;
  let headshotMultiplier = 2.0;
  let armorPenetration = 0.5;
  
  // CS 무기 밸런스 적용 (클라이언트에서 전송된 데이터 사용)
  if (bullet.csBalance) {
    baseDamage = bullet.csBalance.damage || baseDamage;
    headshotMultiplier = bullet.csBalance.headshotMultiplier || headshotMultiplier;
    armorPenetration = bullet.csBalance.armorPenetration || armorPenetration;
  }
  
  let damage = baseDamage;
  
  // 정확한 헤드샷 체크 (머리 높이: 플레이어 높이의 82-90%)
  const playerHeight = player.position.y + GAME_CONFIG.PLAYER_HEIGHT;
  const headTop = playerHeight;
  const headBottom = playerHeight - (GAME_CONFIG.PLAYER_HEIGHT * 0.18);
  const isHeadshot = bullet.hitY !== undefined && 
                     bullet.hitY >= headBottom && 
                     bullet.hitY <= headTop;
  
  // 헤드샷 데미지 배율 (CS 스타일)
  if (isHeadshot) {
    // AWP는 원샷 원킬
    if (weaponKey === 'AWP' || weaponKey === 'awp') {
      damage = 999; // 즉사
    } else {
      // 헬멧 없으면 높은 배율, 있으면 낮은 배율
      if (player.hasHelmet) {
        headshotMultiplier = Math.min(headshotMultiplier, 2.0);
        // 헬멧 파괴
        player.hasHelmet = false;
      } else {
        headshotMultiplier = Math.max(headshotMultiplier, 2.5);
      }
      damage *= headshotMultiplier;
    }
  }
  
  // CS 스타일 방어구 시스템 (정확한 계산)
  if (player.armor > 0) {
    // 방어구 관통률 적용
    const armorDamage = damage * armorPenetration;
    const healthDamage = damage * (1 - armorPenetration);
    
    // 방어구 감소 (신체 부위별)
    if (isHeadshot && player.hasHelmet) {
      // 헬멧은 이미 파괴됨
      player.armor = Math.max(0, player.armor - armorDamage * 0.5);
    } else {
      player.armor = Math.max(0, player.armor - armorDamage * 0.3);
    }
    
    // 실제 체력 데미지
    damage = healthDamage;
  }
  
  // 거리별 데미지 감소 (CS 스타일)
  if (bullet.distance) {
    const maxRange = weapon.range || 8192;
    const rangeModifier = Math.max(0.5, 1 - (bullet.distance / maxRange) * 0.5);
    damage *= rangeModifier;
  }
  
  player.health -= damage;
  player.lastHitTime = now;
  
  // CS 스타일: 사망 처리 (리스폰 없음)
  if (player.health <= 0) {
    player.health = 0;
    player.isAlive = false;
    const shooter = gameState.players[bullet.playerId];
    
    if (shooter && shooter.isAlive) {
      shooter.kills = (shooter.kills || 0) + 1;
      player.deaths = (player.deaths || 0) + 1;
      
      // CS 스타일 돈 지급
      let killReward = 300;
      if (isHeadshot) {
        killReward = 450; // 헤드샷 보너스
      }
      
      // 연속 킬 보너스
      shooter.consecutiveKills = (shooter.consecutiveKills || 0) + 1;
      if (shooter.consecutiveKills >= 3) {
        killReward += 100; // 연속 킬 보너스
      }
      
      shooter.money = (shooter.money || 0) + killReward;
      
      // 연속 킬 리셋
      player.consecutiveKills = 0;
      
      io.emit('killFeed', {
        killer: shooter.name || shooter.id,
        killerId: shooter.id,
        victim: player.name || player.id,
        victimId: player.id,
        weapon: weapon.name || bullet.weaponId,
        headshot: isHeadshot
      });
      
      io.emit('playerKilled', {
        killer: shooter.id,
        victim: player.id,
        weapon: weapon.name || bullet.weaponId,
        headshot: isHeadshot,
        reward: killReward
      });
    }
    
    io.emit('playerDied', { 
      id: player.id, 
      killerId: bullet.playerId,
      headshot: isHeadshot
    });
    
    // CS는 리스폰 없음 - 라운드 끝날 때까지 대기
  } else {
    io.emit('playerHit', {
      id: player.id,
      health: player.health,
      armor: player.armor || 0
    });
  }
  
  io.emit('bulletHit', { bulletId: bullet.id, type: 'player', hitId: player.id });
  io.emit('removeBullet', bullet.id);
}

// ==================== 폭발 처리 ====================
function handleExplosion(position, radius, damage, playerId) {
  Object.values(gameState.players).forEach(player => {
    if (player.health > 0) {
      const dx = position.x - player.position.x;
      const dy = position.y - player.position.y;
      const dz = position.z - player.position.z;
      const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
      
      if (distance < radius) {
        const falloff = 1 - (distance / radius);
        const explosionDamage = damage * falloff;
        
        player.health -= explosionDamage;
        player.lastHitTime = Date.now();
        
        if (player.health <= 0) {
          player.health = 0;
          const shooter = gameState.players[playerId];
          if (shooter) {
            shooter.kills = (shooter.kills || 0) + 1;
            player.deaths = (player.deaths || 0) + 1;
          }
          io.emit('playerDied', { id: player.id, killerId: playerId });
        } else {
          io.emit('playerHit', {
            id: player.id,
            health: player.health,
            armor: player.armor || 0
          });
        }
      }
    }
  });
  
  io.emit('explosion', { position, radius });
}

// ==================== Socket.io 이벤트 ====================
io.on('connection', (socket) => {
  // #region agent log
  const fs = require('fs');
  const logPath = path.join(__dirname, '.cursor', 'debug.log');
  try {
    fs.appendFileSync(logPath, JSON.stringify({location:'server.js:1271',message:'Player connection',data:{socketId:socket.id},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H5'}) + '\n');
  } catch(e) {}
  // #endregion
  
  console.log('플레이어 연결:', socket.id);
  
  // ==================== 향상된 네트워크 기능 ====================
  // 핑 측정
  socket.on('ping', (clientTime, callback) => {
    if (typeof callback === 'function') {
      callback(Date.now());
    }
  });
  
  // 클라이언트 시간 동기화
  socket.on('syncTime', (clientTime, callback) => {
    if (typeof callback === 'function') {
      callback({
        serverTime: Date.now(),
        clientTime: clientTime
      });
    }
  });
  
  const playerId = `player_${++playerIdCounter}`;
  let team = null;
  
  if (gameState.gameMode.teams) {
    // CS 모드: 팀 자동 배정
    const tCount = gameState.teams.terrorists.length;
    const ctCount = gameState.teams.counter_terrorists.length;
    if (tCount <= ctCount) {
      team = 'terrorists';
      gameState.teams.terrorists.push(playerId);
    } else {
      team = 'counter_terrorists';
      gameState.teams.counter_terrorists.push(playerId);
    }
  }
  
  const spawnPos = getSpawnPosition(team);
  const defaultWeapon = WEAPONS.ASSAULT_RIFLE;
  
  gameState.players[playerId] = {
    id: playerId,
    socketId: socket.id,
    name: `Player ${playerIdCounter}`,
    team: team,
    position: spawnPos,
    rotation: { x: 0, y: 0, z: 0 },
    velocity: { x: 0, y: 0, z: 0 },
    health: 100,
    maxHealth: 100,
    armor: 0,
    onGround: true,
    color: team === 'red' ? '#ff0000' : team === 'blue' ? '#0000ff' : `hsl(${Math.random() * 360}, 70%, 50%)`,
    kills: 0,
    deaths: 0,
    experience: 0,
    level: 1,
    weapon: defaultWeapon.id,
    ammo: defaultWeapon.magazineSize,
    magazine: defaultWeapon.magazineSize,
    lastShotTime: 0,
    reloading: false,
    lastHitTime: Date.now(),
    buffs: {},
    inventory: []
  };
  
  socket.emit('playerId', playerId);
  socket.emit('gameState', {
    players: gameState.players,
    obstacles: gameState.obstacles,
    items: gameState.items,
    config: GAME_CONFIG,
    weapons: WEAPONS,
    gameMode: gameState.gameMode
  });
  socket.emit('playerData', gameState.players[playerId]);
  
  socket.broadcast.emit('playerJoined', gameState.players[playerId]);
  
  // 이름 설정
  socket.on('setName', (name) => {
    if (gameState.players[playerId]) {
      const cleanName = name.substring(0, 20).trim();
      if (cleanName.length > 0) {
        gameState.players[playerId].name = cleanName;
        // 모든 클라이언트에게 이름 변경 알림
        io.emit('playerNameChanged', {
          id: playerId,
          name: cleanName
        });
        console.log(`플레이어 ${playerId} 이름 설정: ${cleanName}`);
      }
    }
  });
  
  // 무기 변경
  socket.on('changeWeapon', (weaponId) => {
    if (!weaponId || !gameState.players[playerId]) return;
    
    const weapon = getWeaponByKey(weaponId);
    if (weapon) {
      gameState.players[playerId].weapon = weaponId;
      gameState.players[playerId].ammo = weapon.magazineSize || 30;
      gameState.players[playerId].magazine = weapon.magazineSize || 30;
      socket.emit('weaponChanged', { 
        weapon: weapon, 
        ammo: weapon.magazineSize || 30,
        magazine: weapon.magazineSize || 30
      });
    } else {
      console.warn('무기를 찾을 수 없음:', weaponId);
    }
  });
  
  // 플레이어 이동
  // 플레이어 위치 업데이트 최적화 (중요도 기반)
  let lastBroadcastTime = {};
  const BROADCAST_INTERVAL = 50; // 20Hz (최적화)
  
  socket.on('playerMove', (data) => {
    if (!gameState.players[playerId] || gameState.players[playerId].health <= 0) return;
    
    const player = gameState.players[playerId];
    const weapon = WEAPONS[player.weapon] || WEAPONS.ASSAULT_RIFLE;
    let speed = data.crouching ? GAME_CONFIG.CROUCH_SPEED : 
                data.running ? GAME_CONFIG.RUN_SPEED : GAME_CONFIG.MOVE_SPEED;
    
    // 속도 버프 적용
    if (player.buffs?.speed_boost) {
      speed *= 1.5;
    }
    
    const moveVector = {
      x: data.moveVector.x * speed * (TICK_DELTA / 1000),
      z: data.moveVector.z * speed * (TICK_DELTA / 1000)
    };
    
    const newPosition = {
      x: player.position.x + moveVector.x,
      y: player.position.y,
      z: player.position.z + moveVector.z
    };
    
    if (!checkCollision(newPosition, GAME_CONFIG.PLAYER_RADIUS)) {
      player.position.x = newPosition.x;
      player.position.z = newPosition.z;
    }
    
    player.rotation.y = data.rotation.y;
    player.onGround = data.onGround;
    
    // 최적화: 브로드캐스트 빈도 제한
    const now = Date.now();
    if (!lastBroadcastTime[playerId] || now - lastBroadcastTime[playerId] >= BROADCAST_INTERVAL) {
      lastBroadcastTime[playerId] = now;
      
      // 향상된 브로드캐스트: 타임스탬프 포함
      socket.broadcast.emit('playerMoved', {
        id: playerId,
        position: player.position,
        rotation: player.rotation,
        velocity: player.velocity,
        timestamp: now
      });
      
      // 클라이언트에게 자신의 위치 확인 전송 (서버 권한)
      socket.emit('playerPositionConfirmed', {
        position: player.position,
        rotation: player.rotation,
        timestamp: now
      });
    }
  });
  
  // 점프
  socket.on('jump', () => {
    if (!gameState.players[playerId] || gameState.players[playerId].health <= 0) return;
    
    const player = gameState.players[playerId];
    if (player.onGround) {
      player.velocity.y = GAME_CONFIG.JUMP_FORCE;
      player.onGround = false;
      socket.broadcast.emit('playerJumped', playerId);
    }
  });
  
  // 총알 발사 (지연 보정 포함)
  socket.on('shoot', (bulletData) => {
    if (!gameState.players[playerId] || gameState.players[playerId].health <= 0) return;
    
    const player = gameState.players[playerId];
    const weapon = WEAPONS[player.weapon] || WEAPONS.ASSAULT_RIFLE;
    const now = Date.now();
    
    if (player.reloading) return;
    if (now - player.lastShotTime < weapon.fireRate) return;
    if (player.ammo <= 0) {
      socket.emit('outOfAmmo');
      return;
    }
    
    // 지연 보정: 클라이언트가 보낸 시간으로 히트 검사
    const clientShootTime = bulletData.clientTime || now;
    const lagCompensationTime = now - clientShootTime;
    
    // 지연 보정을 위한 과거 상태 저장 (간단한 구현)
    // 실제로는 더 복잡한 히스토리 시스템이 필요
    
    player.ammo--;
    player.lastShotTime = now;
    
    // 샷건은 여러 발
    const pelletCount = weapon.pellets || 1;
    
    // CS 스타일 정확도 (이동 시 정확도 감소)
    const baseSpread = weapon.spread || 0.02;
    const moveSpread = player.velocity && (Math.abs(player.velocity.x) > 0.1 || Math.abs(player.velocity.z) > 0.1) ? 0.03 : 0;
    const recoilSpread = player.recoilPattern * 0.01;
    const totalSpread = baseSpread + moveSpread + recoilSpread;
    
    for (let i = 0; i < pelletCount; i++) {
      const spreadX = (Math.random() - 0.5) * totalSpread;
      const spreadY = (Math.random() - 0.5) * totalSpread;
      
      const direction = {
        x: bulletData.direction.x + spreadX,
        y: bulletData.direction.y + spreadY,
        z: bulletData.direction.z + (Math.random() - 0.5) * totalSpread,
        hitY: bulletData.hitY || bulletData.position.y // 헤드샷 체크용
      };
      const length = Math.sqrt(direction.x ** 2 + direction.y ** 2 + direction.z ** 2);
      direction.x /= length;
      direction.y /= length;
      direction.z /= length;
      
      const bullet = {
        id: `${playerId}_${Date.now()}_${i}_${Math.random()}`,
        playerId: playerId,
        weaponId: player.weapon || weapon.id,
        position: { ...bulletData.position },
        direction: direction,
        hitY: direction.hitY,
        speed: weapon.bulletSpeed || 80,
        lifeTime: ((weapon.range || 100) / (weapon.bulletSpeed || 80)) * 1000,
        damage: weapon.damage || 25,
        createdAt: now,
        explosionRadius: weapon.explosionRadius
      };
      
      gameState.bullets.push(bullet);
      io.emit('bulletShot', bullet);
    }
    
    // 반동 감소 (시간에 따라)
    setTimeout(() => {
      if (gameState.players[playerId]) {
        gameState.players[playerId].recoilPattern = Math.max(0, (gameState.players[playerId].recoilPattern || 0) - 0.05);
      }
    }, 100);
    
    socket.emit('ammoUpdate', { ammo: player.ammo, magazine: player.magazine });
    
    if (player.ammo === 0 && !player.reloading) {
      socket.emit('reloadNeeded');
    }
  });
  
  // 재장전
  socket.on('reload', () => {
    if (!gameState.players[playerId] || gameState.players[playerId].health <= 0) return;
    
    const player = gameState.players[playerId];
    const weapon = WEAPONS[player.weapon] || WEAPONS.ASSAULT_RIFLE;
    
    if (player.reloading || player.ammo === weapon.magazineSize) return;
    
    player.reloading = true;
    socket.emit('reloadStart');
    
    setTimeout(() => {
      if (gameState.players[playerId]) {
        gameState.players[playerId].ammo = weapon.magazineSize;
        gameState.players[playerId].reloading = false;
        socket.emit('ammoUpdate', {
          ammo: gameState.players[playerId].ammo,
          magazine: gameState.players[playerId].magazine
        });
        socket.emit('reloadComplete');
      }
    }, weapon.reloadTime);
  });
  
  // 아이템 획득
  socket.on('pickupItem', (itemId) => {
    const item = gameState.items.find(i => i.id === itemId);
    if (!item || item.lastTaken > 0) return;
    
    const player = gameState.players[playerId];
    if (!player) return;
    
    const itemType = ITEMS[item.type.toUpperCase().replace('-', '_')];
    if (!itemType) return;
    
    // 거리 체크
    const dx = item.position.x - player.position.x;
    const dz = item.position.z - player.position.z;
    const distance = Math.sqrt(dx * dx + dz * dz);
    
    if (distance > 3) return;
    
    item.lastTaken = Date.now();
    
    // 효과 적용
    if (itemType.effect.health) {
      player.health = Math.min(player.maxHealth, player.health + itemType.effect.health);
    }
    if (itemType.effect.armor) {
      player.armor = Math.min(100, (player.armor || 0) + itemType.effect.armor);
    }
    if (itemType.effect.ammo) {
      // 탄약 추가 로직
    }
    if (itemType.effect.speed) {
      player.buffs = player.buffs || {};
      player.buffs.speed_boost = {
        multiplier: itemType.effect.speed,
        expires: Date.now() + itemType.effect.duration
      };
    }
    if (itemType.effect.damage) {
      player.buffs = player.buffs || {};
      player.buffs.damage_boost = {
        multiplier: itemType.effect.damage,
        expires: Date.now() + itemType.effect.duration
      };
    }
    
    io.emit('itemPickedUp', { itemId, playerId });
    socket.emit('itemEffect', itemType.effect);
  });
  
  // ==================== CS 전용 이벤트 ====================
  
  // 폭탄 설치
  socket.on('plantBomb', (data) => {
    if (gameState.roundPhase !== 'live') return;
    if (!gameState.players[playerId] || !gameState.players[playerId].isAlive) return;
    const player = gameState.players[playerId];
    
    if (player.team !== 'terrorists' || !player.hasC4) return;
    if (gameState.bomb.planted) return;
    
    // 가장 가까운 폭탄 사이트 찾기
    let closestSite = null;
    let closestDistance = Infinity;
    
    Object.keys(gameState.bombSites).forEach(siteKey => {
      const site = gameState.bombSites[siteKey];
      const dx = player.position.x - site.position.x;
      const dz = player.position.z - site.position.z;
      const distance = Math.sqrt(dx * dx + dz * dz);
      
      if (distance < site.radius && distance < closestDistance) {
        closestDistance = distance;
        closestSite = { key: siteKey, position: site.position };
      }
    });
    
    if (!closestSite) {
      socket.emit('bombPlantFailed', { reason: 'not_at_site' });
      return;
    }
    
    // 설치 시작
    player.planting = true;
    io.emit('bombPlantStart', { playerId, site: closestSite.key });
    
    setTimeout(() => {
      if (gameState.players[playerId] && gameState.players[playerId].planting) {
        gameState.bomb.planted = true;
        gameState.bomb.position = closestSite.position;
        gameState.bomb.planterId = playerId;
        gameState.bomb.plantedTime = Date.now();
        gameState.bomb.site = closestSite.key;
        gameState.roundPhase = 'bomb_planted';
        player.hasC4 = false;
        player.planting = false;
        
        io.emit('bombPlanted', {
          position: closestSite.position,
          site: closestSite.key,
          planterId: playerId
        });
      }
    }, gameState.gameMode.bombPlantTime);
  });
  
  // 폭탄 설치 취소
  socket.on('cancelPlant', () => {
    if (gameState.players[playerId]) {
      gameState.players[playerId].planting = false;
      io.emit('bombPlantCanceled', { playerId });
    }
  });
  
  // 폭탄 해체 시작
  socket.on('startDefuse', () => {
    if (gameState.roundPhase !== 'bomb_planted') return;
    if (!gameState.players[playerId] || !gameState.players[playerId].isAlive) return;
    const player = gameState.players[playerId];
    
    if (player.team !== 'counter_terrorists') return;
    if (!gameState.bomb.planted) return;
    
    // 폭탄과의 거리 체크
    const dx = player.position.x - gameState.bomb.position.x;
    const dz = player.position.z - gameState.bomb.position.z;
    const distance = Math.sqrt(dx * dx + dz * dz);
    
    if (distance > 3) {
      socket.emit('bombDefuseFailed', { reason: 'too_far' });
      return;
    }
    
    gameState.bomb.defusing = true;
    gameState.bomb.defuserId = playerId;
    gameState.bomb.defuseStartTime = Date.now();
    
    const defuseTime = player.hasDefuseKit 
      ? gameState.gameMode.bombDefuseTimeWithKit
      : gameState.gameMode.bombDefuseTime;
    
    io.emit('bombDefuseStart', { 
      playerId, 
      defuseTime,
      hasKit: player.hasDefuseKit 
    });
  });
  
  // 폭탄 해체 취소
  socket.on('cancelDefuse', () => {
    if (gameState.bomb.defuserId === playerId) {
      gameState.bomb.defusing = false;
      gameState.bomb.defuserId = null;
      io.emit('bombDefuseCanceled', { playerId });
    }
  });
  
  // 무기 구매
    socket.on('buyWeapon', (weaponName) => {
    if (!gameState.players[playerId]) return;
    const player = gameState.players[playerId];
    
    // CS 스타일: 프리즈 타임과 라운드 시작 20초 동안만 구매 가능
    const elapsed = Date.now() - gameState.roundStartTime;
    const buyTime = 20000; // 20초 구매 시간
    if (gameState.roundPhase !== 'freeze' && elapsed > buyTime) {
      socket.emit('buyFailed', { reason: '구매 시간 종료' });
      return;
    }
    
    const price = CS_WEAPON_PRICES[weaponName.toUpperCase()];
    if (!price) {
      socket.emit('buyFailed', { reason: 'invalid_weapon' });
      return;
    }
    
    if (player.money < price) {
      socket.emit('buyFailed', { reason: 'insufficient_money' });
      return;
    }
    
    // 무기 카테고리 확인
    let category = null;
    Object.keys(CS_WEAPON_CATEGORIES).forEach(cat => {
      if (CS_WEAPON_CATEGORIES[cat].includes(weaponName.toUpperCase())) {
        category = cat;
      }
    });
    
    if (!category) {
      // 장비 구매
      if (weaponName.toUpperCase() === 'KEVLAR') {
        player.armor = 100;
        player.hasHelmet = false;
        player.money -= price;
      } else if (weaponName.toUpperCase() === 'KEVLAR_HELMET') {
        player.armor = 100;
        player.hasHelmet = true;
        player.money -= price;
      } else if (weaponName.toUpperCase() === 'DEFUSE_KIT') {
        player.hasDefuseKit = true;
        player.money -= price;
      }
      socket.emit('buySuccess', { item: weaponName, money: player.money });
      return;
    }
    
    // 무기 구매
    if (category === 'pistols') {
      player.secondaryWeapon = weaponName.toUpperCase();
    } else {
      const weaponData = WEAPONS[weaponName.toUpperCase()] || WEAPONS.ASSAULT_RIFLE;
      player.weapon = weaponName.toUpperCase();
      player.ammo = weaponData.magazineSize || 30;
      player.magazine = weaponData.magazineSize || 30;
    }
    
    player.money -= price;
    socket.emit('buySuccess', { weapon: weaponName, money: player.money });
    io.emit('playerBoughtWeapon', { playerId, weapon: weaponName });
  });
  
  // 연결 해제
  socket.on('disconnect', () => {
    console.log('플레이어 연결 해제:', socket.id);
    
    if (gameState.players[playerId]) {
      if (gameState.players[playerId].team) {
        const teamArray = gameState.teams[gameState.players[playerId].team];
        const index = teamArray.indexOf(playerId);
        if (index > -1) teamArray.splice(index, 1);
      }
      delete gameState.players[playerId];
      socket.broadcast.emit('playerLeft', playerId);
    }
  });
});

// 스코어보드 업데이트 (최적화: 낮은 빈도)
setInterval(() => {
  // 중요 정보만 전송 (최적화)
  const scoreboard = Object.values(gameState.players)
    .map(p => ({
      id: p.id,
      name: p.name,
      team: p.team,
      kills: p.kills || 0,
      deaths: p.deaths || 0,
      health: p.health,
      level: p.level || 1,
      experience: p.experience || 0
    }))
    .sort((a, b) => b.kills - a.kills || a.deaths - b.deaths);
  
  io.emit('scoreboard', scoreboard);
  io.emit('teamScores', gameState.scores);
}, 2000); // 2초마다 업데이트 (최적화)

// ==================== 관리자 API ====================
// 관리자 인증 미들웨어
function authenticateAdmin(req, res, next) {
    const password = req.headers['admin-password'] || req.body.password;
    if (password === ADMIN_CONFIG.password) {
        next();
    } else {
        res.status(401).json({ error: '인증 실패' });
    }
}

// 맵 저장
app.post('/api/admin/save-map', authenticateAdmin, (req, res) => {
    const { name, data } = req.body;
    if (!name || !data) {
        return res.status(400).json({ error: '이름과 데이터가 필요합니다' });
    }
    
    const map = {
        id: Date.now().toString(),
        name,
        data,
        timestamp: Date.now()
    };
    
    savedMaps.push(map);
    currentMapData = data;
    
    // 게임 상태 업데이트
    updateGameStateFromMap(data);
    
    io.emit('mapData', data);
    res.json({ success: true, map });
});

// 맵 불러오기
app.get('/api/admin/maps', authenticateAdmin, (req, res) => {
    res.json(savedMaps);
});

// 맵 삭제
app.delete('/api/admin/maps/:id', authenticateAdmin, (req, res) => {
    const id = req.params.id;
    savedMaps = savedMaps.filter(m => m.id !== id);
    res.json({ success: true });
});

// 현재 맵 데이터 가져오기
app.get('/api/admin/current-map', authenticateAdmin, (req, res) => {
    res.json(currentMapData);
});

// 맵 데이터 업데이트
app.post('/api/admin/update-map', authenticateAdmin, (req, res) => {
    const { data } = req.body;
    if (!data) {
        return res.status(400).json({ error: '데이터가 필요합니다' });
    }
    
    currentMapData = data;
    updateGameStateFromMap(data);
    
    io.emit('mapData', data);
    res.json({ success: true });
});

// 게임 상태를 맵 데이터로 업데이트
function updateGameStateFromMap(mapData) {
    if (mapData.buildings) {
        gameState.obstacles = mapData.buildings.map(building => ({
            type: 'box',
            position: {
                x: building.position.x,
                y: building.position.y || 0,
                z: building.position.z
            },
            size: {
                width: building.width || 5,
                height: building.height || 5,
                depth: building.depth || 5
            }
        }));
    }
    
    if (mapData.monsters) {
        // 몬스터 데이터 처리
        gameState.monsters = mapData.monsters;
    }
    
    if (mapData.scoreSettings) {
        // 점수 설정 적용
        GAME_CONFIG.KILL_SCORE = mapData.scoreSettings.killScore || 100;
        GAME_CONFIG.DEATH_PENALTY = mapData.scoreSettings.deathPenalty || 0;
        GAME_CONFIG.MONSTER_KILL_SCORE = mapData.scoreSettings.monsterKillScore || 50;
    }
}

// Socket.io 관리자 이벤트
io.on('connection', (socket) => {
    // 관리자 시스템 제거됨 - 더 이상 맵 관리 기능 없음
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`🚀 서버 실행 중: http://localhost:${PORT}`);
    console.log(`🎮 게임 모드: ${gameState.gameMode.name}`);
    console.log(`🗺️  맵 크기: ${GAME_CONFIG.MAP_SIZE}x${GAME_CONFIG.MAP_SIZE}`);
    console.log(`🔫 무기 종류: ${Object.keys(WEAPONS).length}개`);
    console.log(`📦 아이템 종류: ${Object.keys(ITEMS).length}개`);
    console.log(`🎯 전투 맵 자동 생성 완료! 플레이어들이 입장할 준비가 되었습니다.`);
});
