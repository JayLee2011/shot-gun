// ==================== CS 스타일 물리 시스템 ====================

const CS_PHYSICS = {
  // 이동 속도 (CS:GO 기반)
  speeds: {
    walk: 250, // units/s
    run: 250, // 기본 달리기 속도
    crouch: 34, // 웅크리기
    crouchRun: 34,
    jump: 301, // 점프 속도
    ladder: 200, // 사다리
    swim: 200 // 수영
  },
  
  // 무기별 이동 속도 감소
  weaponSpeedModifiers: {
    GLOCK: 1.0,
    USP: 1.0,
    P250: 1.0,
    DESERT_EAGLE: 0.76,
    FIVE_SEVEN: 1.0,
    TEC9: 1.0,
    MAC10: 1.0,
    MP5: 1.0,
    MP7: 0.94,
    P90: 0.89,
    UMP45: 0.94,
    AK47: 0.76,
    M4A1: 0.78,
    M4A4: 0.78,
    FAMAS: 0.78,
    GALIL: 0.78,
    AUG: 0.75,
    SG553: 0.75,
    AWP: 0.50,
    SCOUT: 0.68,
    G3SG1: 0.68,
    SCAR20: 0.68,
    NOVA: 0.68,
    XM1014: 0.68,
    MAG7: 0.68,
    SAWED_OFF: 0.68,
    M249: 0.65,
    NEGEV: 0.65
  },
  
  // 중력 및 점프
  gravity: 800, // units/s²
  jumpVelocity: 301, // units/s
  airAcceleration: 10, // 공중 가속
  friction: 5.2, // 지면 마찰
  stopSpeed: 80, // 정지 속도
  
  // 웅크리기
  crouchHeight: 0.64, // 기본 높이의 64%
  standHeight: 1.8,
  crouchTransition: 0.1, // 웅크리기 전환 시간
  
  // 정확도 감소
  accuracyPenalties: {
    moving: 0.4, // 이동 시 정확도 감소
    jumping: 0.8, // 점프 시 정확도 감소
    falling: 0.9, // 낙하 시 정확도 감소
    landing: 0.5, // 착지 시 정확도 감소 (0.5초)
    running: 0.3 // 달리기 시 정확도 감소
  }
};

// CS 스타일 이동 속도 계산
function getCSMovementSpeed(weaponId, isCrouching, isRunning) {
  const baseSpeed = isCrouching ? CS_PHYSICS.speeds.crouch : CS_PHYSICS.speeds.walk;
  const modifier = CS_PHYSICS.weaponSpeedModifiers[weaponId.toUpperCase()] || 1.0;
  
  return baseSpeed * modifier;
}

// CS 스타일 정확도 계산
function calculateCSAccuracy(weaponBalance, isMoving, isCrouching, isJumping, isFalling) {
  if (!weaponBalance || !weaponBalance.accuracy) {
    return 0.85; // 기본값
  }
  
  let accuracy = isCrouching ? weaponBalance.accuracy.crouching : weaponBalance.accuracy.standing;
  
  // 이동 페널티
  if (isMoving) {
    accuracy *= CS_PHYSICS.accuracyPenalties.moving;
  }
  
  // 점프 페널티
  if (isJumping) {
    accuracy *= CS_PHYSICS.accuracyPenalties.jumping;
  }
  
  // 낙하 페널티
  if (isFalling) {
    accuracy *= CS_PHYSICS.accuracyPenalties.falling;
  }
  
  return Math.max(0.1, Math.min(1.0, accuracy));
}

// CS 스타일 반동 패턴 적용
function applyCSRecoilPattern(weaponBalance, shotsFired, baseDirection) {
  if (!weaponBalance || !weaponBalance.recoil || !weaponBalance.recoil.pattern) {
    return baseDirection;
  }
  
  const pattern = weaponBalance.recoil.pattern;
  const patternIndex = Math.min(shotsFired - 1, pattern.length - 1);
  const recoilAmount = pattern[patternIndex] || pattern[pattern.length - 1];
  
  // 반동 적용 (위로 올라가는 패턴)
  const recoilDirection = baseDirection.clone();
  recoilDirection.y += recoilAmount * 0.1; // 위쪽 반동
  
  // 랜덤 수평 반동
  const horizontalRecoil = (Math.random() - 0.5) * recoilAmount * 0.05;
  recoilDirection.x += horizontalRecoil;
  recoilDirection.z += horizontalRecoil;
  
  return recoilDirection.normalize();
}

// 전역으로 내보내기
window.CS_PHYSICS = CS_PHYSICS;
window.getCSMovementSpeed = getCSMovementSpeed;
window.calculateCSAccuracy = calculateCSAccuracy;
window.applyCSRecoilPattern = applyCSRecoilPattern;


