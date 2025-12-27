// ==================== CS 스타일 정확한 무기 밸런스 ====================
// Counter-Strike: Global Offensive 기반 정확한 밸런스

const CS_WEAPON_BALANCE = {
  // ==================== 권총 ====================
  GLOCK: {
    damage: 28,
    headshotMultiplier: 2.5,
    fireRate: 400, // RPM
    magazineSize: 20,
    reloadTime: 2300,
    accuracy: {
      standing: 0.85,
      crouching: 0.90,
      moving: 0.60
    },
    recoil: {
      pattern: [0, 0.1, 0.2, 0.15, 0.1],
      recovery: 0.8
    },
    armorPenetration: 0.47,
    range: 4096
  },
  
  USP: {
    damage: 35,
    headshotMultiplier: 2.0,
    fireRate: 600,
    magazineSize: 12,
    reloadTime: 2400,
    accuracy: {
      standing: 0.92,
      crouching: 0.95,
      moving: 0.70
    },
    recoil: {
      pattern: [0, 0.08, 0.15, 0.12, 0.08],
      recovery: 0.85
    },
    armorPenetration: 0.65,
    range: 4096,
    silencer: true
  },
  
  P250: {
    damage: 38,
    headshotMultiplier: 2.5,
    fireRate: 400,
    magazineSize: 13,
    reloadTime: 2400,
    accuracy: {
      standing: 0.88,
      crouching: 0.92,
      moving: 0.65
    },
    recoil: {
      pattern: [0, 0.12, 0.20, 0.15, 0.10],
      recovery: 0.80
    },
    armorPenetration: 0.63,
    range: 4096
  },
  
  DESERT_EAGLE: {
    damage: 63,
    headshotMultiplier: 1.5,
    fireRate: 267,
    magazineSize: 7,
    reloadTime: 2300,
    accuracy: {
      standing: 0.90,
      crouching: 0.95,
      moving: 0.50
    },
    recoil: {
      pattern: [0, 0.25, 0.30, 0.20],
      recovery: 0.70
    },
    armorPenetration: 0.93,
    range: 4096
  },
  
  FIVE_SEVEN: {
    damage: 32,
    headshotMultiplier: 2.0,
    fireRate: 400,
    magazineSize: 20,
    reloadTime: 2400,
    accuracy: {
      standing: 0.90,
      crouching: 0.93,
      moving: 0.68
    },
    recoil: {
      pattern: [0, 0.10, 0.18, 0.14, 0.09],
      recovery: 0.82
    },
    armorPenetration: 0.91,
    range: 4096
  },
  
  TEC9: {
    damage: 33,
    headshotMultiplier: 2.0,
    fireRate: 500,
    magazineSize: 18,
    reloadTime: 2500,
    accuracy: {
      standing: 0.85,
      crouching: 0.88,
      moving: 0.62
    },
    recoil: {
      pattern: [0, 0.12, 0.22, 0.18, 0.14, 0.10],
      recovery: 0.75
    },
    armorPenetration: 0.90,
    range: 4096
  },
  
  // ==================== 기관단총 ====================
  MAC10: {
    damage: 29,
    headshotMultiplier: 2.0,
    fireRate: 800,
    magazineSize: 30,
    reloadTime: 3100,
    accuracy: {
      standing: 0.70,
      crouching: 0.80,
      moving: 0.55
    },
    recoil: {
      pattern: [0, 0.15, 0.25, 0.30, 0.28, 0.25, 0.22, 0.20],
      recovery: 0.60
    },
    armorPenetration: 0.57,
    range: 2048,
    runningAccuracy: 0.40
  },
  
  MP5: {
    damage: 26,
    headshotMultiplier: 2.0,
    fireRate: 750,
    magazineSize: 30,
    reloadTime: 3100,
    accuracy: {
      standing: 0.75,
      crouching: 0.85,
      moving: 0.60
    },
    recoil: {
      pattern: [0, 0.12, 0.20, 0.25, 0.23, 0.20, 0.18],
      recovery: 0.65
    },
    armorPenetration: 0.50,
    range: 2048
  },
  
  MP7: {
    damage: 29,
    headshotMultiplier: 2.0,
    fireRate: 750,
    magazineSize: 30,
    reloadTime: 3100,
    accuracy: {
      standing: 0.78,
      crouching: 0.88,
      moving: 0.62
    },
    recoil: {
      pattern: [0, 0.10, 0.18, 0.22, 0.20, 0.18, 0.16],
      recovery: 0.70
    },
    armorPenetration: 0.63,
    range: 2048
  },
  
  P90: {
    damage: 26,
    headshotMultiplier: 2.0,
    fireRate: 857,
    magazineSize: 50,
    reloadTime: 3500,
    accuracy: {
      standing: 0.72,
      crouching: 0.82,
      moving: 0.58
    },
    recoil: {
      pattern: [0, 0.08, 0.15, 0.20, 0.22, 0.20, 0.18, 0.16],
      recovery: 0.68
    },
    armorPenetration: 0.69,
    range: 2048
  },
  
  UMP45: {
    damage: 35,
    headshotMultiplier: 2.0,
    fireRate: 600,
    magazineSize: 25,
    reloadTime: 3500,
    accuracy: {
      standing: 0.80,
      crouching: 0.90,
      moving: 0.65
    },
    recoil: {
      pattern: [0, 0.14, 0.24, 0.28, 0.26, 0.24],
      recovery: 0.72
    },
    armorPenetration: 0.65,
    range: 2048
  },
  
  // ==================== 돌격소총 ====================
  AK47: {
    damage: 36,
    headshotMultiplier: 2.5,
    fireRate: 600,
    magazineSize: 30,
    reloadTime: 2500,
    accuracy: {
      standing: 0.78,
      crouching: 0.88,
      moving: 0.55
    },
    recoil: {
      pattern: [0, 0.20, 0.35, 0.45, 0.50, 0.48, 0.45, 0.40, 0.35, 0.30],
      recovery: 0.55
    },
    armorPenetration: 0.77,
    range: 8192,
    firstShotAccuracy: 0.85
  },
  
  M4A1: {
    damage: 33,
    headshotMultiplier: 2.0,
    fireRate: 666,
    magazineSize: 30,
    reloadTime: 3100,
    accuracy: {
      standing: 0.82,
      crouching: 0.92,
      moving: 0.60
    },
    recoil: {
      pattern: [0, 0.15, 0.28, 0.38, 0.42, 0.40, 0.38, 0.35, 0.32, 0.28],
      recovery: 0.65
    },
    armorPenetration: 0.70,
    range: 8192,
    firstShotAccuracy: 0.90,
    silencer: true
  },
  
  M4A4: {
    damage: 33,
    headshotMultiplier: 2.0,
    fireRate: 666,
    magazineSize: 30,
    reloadTime: 3100,
    accuracy: {
      standing: 0.80,
      crouching: 0.90,
      moving: 0.58
    },
    recoil: {
      pattern: [0, 0.16, 0.30, 0.40, 0.44, 0.42, 0.40, 0.37, 0.34, 0.30],
      recovery: 0.63
    },
    armorPenetration: 0.70,
    range: 8192,
    firstShotAccuracy: 0.88
  },
  
  FAMAS: {
    damage: 30,
    headshotMultiplier: 2.0,
    fireRate: 666,
    magazineSize: 25,
    reloadTime: 3100,
    accuracy: {
      standing: 0.75,
      crouching: 0.85,
      moving: 0.52
    },
    recoil: {
      pattern: [0, 0.18, 0.32, 0.42, 0.46, 0.44, 0.42, 0.38],
      recovery: 0.60
    },
    armorPenetration: 0.70,
    range: 8192,
    burstMode: true
  },
  
  GALIL: {
    damage: 30,
    headshotMultiplier: 2.0,
    fireRate: 666,
    magazineSize: 35,
    reloadTime: 3000,
    accuracy: {
      standing: 0.73,
      crouching: 0.83,
      moving: 0.50
    },
    recoil: {
      pattern: [0, 0.19, 0.33, 0.43, 0.47, 0.45, 0.43, 0.39, 0.35],
      recovery: 0.58
    },
    armorPenetration: 0.71,
    range: 8192
  },
  
  AUG: {
    damage: 28,
    headshotMultiplier: 2.0,
    fireRate: 666,
    magazineSize: 30,
    reloadTime: 3500,
    accuracy: {
      standing: 0.85,
      crouching: 0.95,
      moving: 0.65
    },
    recoil: {
      pattern: [0, 0.14, 0.26, 0.36, 0.40, 0.38, 0.36, 0.33],
      recovery: 0.70
    },
    armorPenetration: 0.90,
    range: 8192,
    scope: true,
    scopeZoom: 2.5
  },
  
  SG553: {
    damage: 30,
    headshotMultiplier: 2.0,
    fireRate: 666,
    magazineSize: 30,
    reloadTime: 3000,
    accuracy: {
      standing: 0.83,
      crouching: 0.93,
      moving: 0.63
    },
    recoil: {
      pattern: [0, 0.15, 0.28, 0.38, 0.42, 0.40, 0.38, 0.35],
      recovery: 0.68
    },
    armorPenetration: 0.77,
    range: 8192,
    scope: true,
    scopeZoom: 2.75
  },
  
  // ==================== 저격총 ====================
  AWP: {
    damage: 115,
    headshotMultiplier: 1.0, // 원샷 원킬
    fireRate: 41, // 매우 느림
    magazineSize: 10,
    reloadTime: 3700,
    accuracy: {
      standing: 0.98,
      crouching: 0.99,
      moving: 0.20
    },
    recoil: {
      pattern: [0, 0.50],
      recovery: 0.30
    },
    armorPenetration: 0.97,
    range: 8192,
    scope: true,
    scopeZoom: 8.0,
    oneShotKill: true
  },
  
  SCOUT: {
    damage: 75,
    headshotMultiplier: 2.0,
    fireRate: 48,
    magazineSize: 10,
    reloadTime: 3000,
    accuracy: {
      standing: 0.95,
      crouching: 0.98,
      moving: 0.30
    },
    recoil: {
      pattern: [0, 0.35],
      recovery: 0.50
    },
    armorPenetration: 0.84,
    range: 8192,
    scope: true,
    scopeZoom: 4.0
  },
  
  G3SG1: {
    damage: 80,
    headshotMultiplier: 1.5,
    fireRate: 240,
    magazineSize: 20,
    reloadTime: 4500,
    accuracy: {
      standing: 0.90,
      crouching: 0.95,
      moving: 0.25
    },
    recoil: {
      pattern: [0, 0.40, 0.45, 0.42, 0.38],
      recovery: 0.40
    },
    armorPenetration: 0.80,
    range: 8192,
    scope: true,
    scopeZoom: 5.0
  },
  
  SCAR20: {
    damage: 80,
    headshotMultiplier: 1.5,
    fireRate: 240,
    magazineSize: 20,
    reloadTime: 3700,
    accuracy: {
      standing: 0.92,
      crouching: 0.97,
      moving: 0.28
    },
    recoil: {
      pattern: [0, 0.38, 0.43, 0.40, 0.36],
      recovery: 0.42
    },
    armorPenetration: 0.82,
    range: 8192,
    scope: true,
    scopeZoom: 5.0
  },
  
  // ==================== 산탄총 ====================
  NOVA: {
    damage: 26,
    headshotMultiplier: 1.0,
    fireRate: 68,
    magazineSize: 8,
    reloadTime: 3600,
    pellets: 9,
    accuracy: {
      standing: 0.50,
      crouching: 0.60,
      moving: 0.40
    },
    recoil: {
      pattern: [0, 0.30],
      recovery: 0.80
    },
    armorPenetration: 0.50,
    range: 1024
  },
  
  XM1014: {
    damage: 20,
    headshotMultiplier: 1.0,
    fireRate: 240,
    magazineSize: 7,
    reloadTime: 3400,
    pellets: 6,
    accuracy: {
      standing: 0.55,
      crouching: 0.65,
      moving: 0.45
    },
    recoil: {
      pattern: [0, 0.25],
      recovery: 0.75
    },
    armorPenetration: 0.60,
    range: 1024,
    auto: true
  },
  
  MAG7: {
    damage: 30,
    headshotMultiplier: 1.0,
    fireRate: 71,
    magazineSize: 5,
    reloadTime: 3200,
    pellets: 8,
    accuracy: {
      standing: 0.60,
      crouching: 0.70,
      moving: 0.50
    },
    recoil: {
      pattern: [0, 0.28],
      recovery: 0.78
    },
    armorPenetration: 0.65,
    range: 1024
  },
  
  SAWED_OFF: {
    damage: 32,
    headshotMultiplier: 1.0,
    fireRate: 71,
    magazineSize: 7,
    reloadTime: 3600,
    pellets: 9,
    accuracy: {
      standing: 0.45,
      crouching: 0.55,
      moving: 0.35
    },
    recoil: {
      pattern: [0, 0.32],
      recovery: 0.76
    },
    armorPenetration: 0.55,
    range: 1024
  },
  
  // ==================== 경기관총 ====================
  M249: {
    damage: 32,
    headshotMultiplier: 2.0,
    fireRate: 750,
    magazineSize: 100,
    reloadTime: 5700,
    accuracy: {
      standing: 0.65,
      crouching: 0.75,
      moving: 0.40
    },
    recoil: {
      pattern: [0, 0.12, 0.22, 0.30, 0.35, 0.38, 0.36, 0.34, 0.32, 0.30],
      recovery: 0.50
    },
    armorPenetration: 0.71,
    range: 8192
  },
  
  NEGEV: {
    damage: 35,
    headshotMultiplier: 2.0,
    fireRate: 1000,
    magazineSize: 150,
    reloadTime: 5700,
    spinUpTime: 800,
    accuracy: {
      standing: 0.60,
      crouching: 0.70,
      moving: 0.35
    },
    recoil: {
      pattern: [0, 0.10, 0.20, 0.28, 0.33, 0.36, 0.38, 0.36, 0.34, 0.32],
      recovery: 0.45
    },
    armorPenetration: 0.71,
    range: 8192
  }
};

// 무기 밸런스 적용 함수
function applyWeaponBalance(weaponId, baseWeapon) {
  const balance = CS_WEAPON_BALANCE[weaponId.toUpperCase()];
  if (!balance) return baseWeapon;
  
  return {
    ...baseWeapon,
    damage: balance.damage,
    fireRate: 60000 / balance.fireRate, // RPM을 ms로 변환
    magazineSize: balance.magazineSize,
    reloadTime: balance.reloadTime,
    headshotMultiplier: balance.headshotMultiplier,
    armorPenetration: balance.armorPenetration,
    range: balance.range,
    accuracy: balance.accuracy,
    recoil: balance.recoil,
    scope: balance.scope,
    scopeZoom: balance.scopeZoom,
    oneShotKill: balance.oneShotKill,
    pellets: balance.pellets || 1,
    silencer: balance.silencer,
    burstMode: balance.burstMode,
    auto: balance.auto,
    spinUpTime: balance.spinUpTime
  };
}

// 전역으로 내보내기
window.CS_WEAPON_BALANCE = CS_WEAPON_BALANCE;
window.applyWeaponBalance = applyWeaponBalance;


