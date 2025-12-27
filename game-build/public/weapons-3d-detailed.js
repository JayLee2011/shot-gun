// ==================== 고품질 3D 무기 모델 시스템 ====================
// 디테일한 3D 총 모델 및 현실적인 총알

// ==================== 고급 총알 모델 ====================
function createDetailedBulletModel(caliber = '9mm', type = 'standard') {
    const group = new THREE.Group();
    
    // 탄두 (bullet)
    const bulletLength = caliber === '9mm' ? 0.15 : caliber === '7.62mm' ? 0.25 : 0.2;
    const bulletRadius = caliber === '9mm' ? 0.01 : caliber === '7.62mm' ? 0.013 : 0.012;
    
    // 탄두 본체 (원뿔형)
    const bulletGeometry = new THREE.ConeGeometry(bulletRadius, bulletLength * 0.7, 16);
    const bulletMaterial = new THREE.MeshStandardMaterial({
        color: 0xcccccc,
        metalness: 0.95,
        roughness: 0.1,
        emissive: 0x222222,
        emissiveIntensity: 0.1
    });
    const bullet = new THREE.Mesh(bulletGeometry, bulletMaterial);
    bullet.rotation.z = Math.PI;
    bullet.position.y = bulletLength * 0.35;
    group.add(bullet);
    
    // 탄두 하단 원통형 부분
    const bulletCylinder = new THREE.CylinderGeometry(bulletRadius * 0.98, bulletRadius, bulletLength * 0.3, 16);
    const bulletCylinderMesh = new THREE.Mesh(bulletCylinder, bulletMaterial);
    bulletCylinderMesh.position.y = bulletLength * 0.15;
    group.add(bulletCylinderMesh);
    
    // 탄피 (case) - 황동색
    const caseLength = bulletLength * 1.5;
    const caseRadius = bulletRadius * 1.1;
    const caseGeometry = new THREE.CylinderGeometry(caseRadius, caseRadius * 0.95, caseLength, 16);
    const caseMaterial = new THREE.MeshStandardMaterial({
        color: 0xd4a574,
        metalness: 0.9,
        roughness: 0.3
    });
    const caseMesh = new THREE.Mesh(caseGeometry, caseMaterial);
    caseMesh.position.y = -caseLength * 0.5;
    group.add(caseMesh);
    
    // 탄피 바닥 (primer)
    const primerGeometry = new THREE.CylinderGeometry(caseRadius * 0.85, caseRadius * 0.85, 0.005, 16);
    const primerMaterial = new THREE.MeshStandardMaterial({
        color: 0x4a4a4a,
        metalness: 0.8,
        roughness: 0.2
    });
    const primer = new THREE.Mesh(primerGeometry, primerMaterial);
    primer.position.y = -caseLength * 0.5 - 0.0025;
    group.add(primer);
    
    // 탄피 바닥 중심점
    const primerCenter = new THREE.Mesh(
        new THREE.CylinderGeometry(caseRadius * 0.15, caseRadius * 0.15, 0.003, 8),
        new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.7, roughness: 0.4 })
    );
    primerCenter.position.y = -caseLength * 0.5 - 0.004;
    group.add(primerCenter);
    
    // 총알 전체를 회전시켜서 날아가는 모습처럼
    group.userData.rotationSpeed = { x: 0, y: 20, z: 0 };
    
    return group;
}

// 특수 탄약 타입
function createSpecialBulletModel(type) {
    const group = new THREE.Group();
    
    switch(type) {
        case 'sniper':
            // 저격총 탄약 (더 길고 얇음)
            return createDetailedBulletModel('7.62mm', 'sniper');
        case 'shotgun':
            // 샷건 탄약 (더 크고 짧음)
            return createShotgunShell();
        case 'rocket':
            // 로켓 (미사일 모양)
            return createRocketModel();
        default:
            return createDetailedBulletModel();
    }
}

// 샷건 탄환 모델
function createShotgunShell() {
    const group = new THREE.Group();
    
    // 탄피 (큰 실린더)
    const shellRadius = 0.025;
    const shellLength = 0.08;
    const shellGeometry = new THREE.CylinderGeometry(shellRadius, shellRadius * 0.9, shellLength, 16);
    const shellMaterial = new THREE.MeshStandardMaterial({
        color: 0xff6600,
        metalness: 0.7,
        roughness: 0.4
    });
    const shell = new THREE.Mesh(shellGeometry, shellMaterial);
    shell.position.y = -shellLength * 0.5;
    group.add(shell);
    
    // 탄피 바닥
    const base = new THREE.Mesh(
        new THREE.CylinderGeometry(shellRadius * 0.85, shellRadius * 0.85, 0.008, 16),
        new THREE.MeshStandardMaterial({ color: 0x4a4a4a, metalness: 0.8, roughness: 0.2 })
    );
    base.position.y = -shellLength * 0.5 - 0.004;
    group.add(base);
    
    // 탄두 (플라스틱 캡)
    const wadGeometry = new THREE.CylinderGeometry(shellRadius * 0.95, shellRadius * 0.95, 0.015, 16);
    const wadMaterial = new THREE.MeshStandardMaterial({
        color: 0x00ff00,
        roughness: 0.9,
        metalness: 0.1,
        transparent: true,
        opacity: 0.8
    });
    const wad = new THREE.Mesh(wadGeometry, wadMaterial);
    wad.position.y = 0.0075;
    group.add(wad);
    
    return group;
}

// 로켓 모델
function createRocketModel() {
    const group = new THREE.Group();
    
    // 로켓 본체
    const bodyLength = 0.4;
    const bodyRadius = 0.03;
    const bodyGeometry = new THREE.CylinderGeometry(bodyRadius, bodyRadius, bodyLength, 16);
    const bodyMaterial = new THREE.MeshStandardMaterial({
        color: 0x666666,
        metalness: 0.8,
        roughness: 0.3
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    group.add(body);
    
    // 탄두 (원뿔형)
    const warheadGeometry = new THREE.ConeGeometry(bodyRadius * 1.2, bodyLength * 0.3, 16);
    const warheadMaterial = new THREE.MeshStandardMaterial({
        color: 0xff3300,
        metalness: 0.9,
        roughness: 0.2,
        emissive: 0x330000,
        emissiveIntensity: 0.3
    });
    const warhead = new THREE.Mesh(warheadGeometry, warheadMaterial);
    warhead.position.y = bodyLength * 0.5 + bodyLength * 0.15;
    warhead.rotation.z = Math.PI;
    group.add(warhead);
    
    // 날개 (4개)
    const finGeometry = new THREE.BoxGeometry(0.05, 0.1, 0.005);
    const finMaterial = new THREE.MeshStandardMaterial({
        color: 0x444444,
        metalness: 0.7,
        roughness: 0.4
    });
    
    for (let i = 0; i < 4; i++) {
        const fin = new THREE.Mesh(finGeometry, finMaterial);
        const angle = (i / 4) * Math.PI * 2;
        fin.position.set(
            Math.cos(angle) * bodyRadius,
            -bodyLength * 0.3,
            Math.sin(angle) * bodyRadius
        );
        fin.rotation.z = Math.cos(angle) * 0.3;
        fin.rotation.x = Math.sin(angle) * 0.3;
        group.add(fin);
    }
    
    // 추진기 불꽃 (파티클)
    group.userData.hasThrust = true;
    
    return group;
}

// 샷건 탄환 생성 함수를 전역으로
window.createShotgunShell = createShotgunShell;
window.createRocketModel = createRocketModel;

// ==================== 디테일한 총 모델 ====================

// AK-47 고품질 모델
function createDetailedAK47() {
    const group = new THREE.Group();
    const scale = 1.0;
    
    // 메인 리시버 (receiver)
    const receiverGeometry = new THREE.BoxGeometry(0.35 * scale, 0.12 * scale, 1.2 * scale);
    const receiverMaterial = createWeaponMaterial('steel');
    const receiver = new THREE.Mesh(receiverGeometry, receiverMaterial);
    group.add(receiver);
    
    // 상단 커버 (dust cover) - 열리는 부분
    const coverGeometry = new THREE.BoxGeometry(0.32 * scale, 0.02 * scale, 0.8 * scale);
    const coverMaterial = createWeaponMaterial('steel');
    const cover = new THREE.Mesh(coverGeometry, coverMaterial);
    cover.position.set(0, 0.07, 0.2);
    group.add(cover);
    
    // 총열 (barrel)
    const barrelLength = 0.9;
    const barrelGeometry = new THREE.CylinderGeometry(0.025 * scale, 0.028 * scale, barrelLength, 16);
    const barrelMaterial = createWeaponMaterial('steel', 0x2a2a2a);
    const barrel = new THREE.Mesh(barrelGeometry, barrelMaterial);
    barrel.position.set(0, 0, 0.65);
    barrel.rotation.z = Math.PI / 2;
    group.add(barrel);
    
    // 가스 블록 (gas block)
    const gasBlockGeometry = new THREE.BoxGeometry(0.06 * scale, 0.08 * scale, 0.12 * scale);
    const gasBlock = new THREE.Mesh(gasBlockGeometry, receiverMaterial);
    gasBlock.position.set(0, 0, 0.85);
    group.add(gasBlock);
    
    // 가스 튜브
    const gasTubeGeometry = new THREE.CylinderGeometry(0.008 * scale, 0.008 * scale, 0.4 * scale, 8);
    const gasTube = new THREE.Mesh(gasTubeGeometry, barrelMaterial);
    gasTube.position.set(0, 0.05, 0.5);
    gasTube.rotation.z = Math.PI / 2;
    group.add(gasTube);
    
    // 개머리판 (wood stock)
    const stockGeometry = new THREE.BoxGeometry(0.25 * scale, 0.15 * scale, 0.4 * scale);
    const stockMaterial = createWeaponMaterial('wood');
    const stock = new THREE.Mesh(stockGeometry, stockMaterial);
    stock.position.set(0, 0, -0.55);
    group.add(stock);
    
    // 개머리판 버팀대
    const stockPlateGeometry = new THREE.BoxGeometry(0.22 * scale, 0.02 * scale, 0.35 * scale);
    const stockPlate = new THREE.Mesh(stockPlateGeometry, receiverMaterial);
    stockPlate.position.set(0, -0.065, -0.55);
    group.add(stockPlate);
    
    // 손잡이 (pistol grip) - 나무
    const gripGeometry = new THREE.BoxGeometry(0.12 * scale, 0.4 * scale, 0.12 * scale);
    const grip = new THREE.Mesh(gripGeometry, stockMaterial);
    grip.position.set(0.18, -0.15, -0.2);
    group.add(grip);
    
    // 트리거 가드
    const triggerGuardGeometry = new THREE.BoxGeometry(0.15 * scale, 0.25 * scale, 0.03 * scale);
    const triggerGuard = new THREE.Mesh(triggerGuardGeometry, receiverMaterial);
    triggerGuard.position.set(0.1, -0.12, -0.1);
    triggerGuard.rotation.x = Math.PI / 12;
    group.add(triggerGuard);
    
    // 탄창 (magazine)
    const magGeometry = new THREE.BoxGeometry(0.15 * scale, 0.3 * scale, 0.1 * scale);
    const magMaterial = createWeaponMaterial('steel', 0x1a1a1a);
    const magazine = new THREE.Mesh(magGeometry, magMaterial);
    magazine.position.set(0, -0.25, -0.15);
    group.add(magazine);
    
    // 탄창 클립
    const magClipGeometry = new THREE.BoxGeometry(0.14 * scale, 0.02 * scale, 0.09 * scale);
    const magClip = new THREE.Mesh(magClipGeometry, receiverMaterial);
    magClip.position.set(0, -0.4, -0.15);
    group.add(magClip);
    
    // 가늠쇠 (front sight)
    const frontSightGeometry = new THREE.BoxGeometry(0.05 * scale, 0.15 * scale, 0.05 * scale);
    const frontSight = new THREE.Mesh(frontSightGeometry, receiverMaterial);
    frontSight.position.set(0, 0.12, 0.8);
    group.add(frontSight);
    
    // 가늠쇠 가드
    const frontSightGuardGeometry = new THREE.BoxGeometry(0.08 * scale, 0.08 * scale, 0.12 * scale);
    const frontSightGuard = new THREE.Mesh(frontSightGuardGeometry, receiverMaterial);
    frontSightGuard.position.set(0, 0.08, 0.8);
    group.add(frontSightGuard);
    
    // 후방 가늠쇠 (rear sight)
    const rearSightGeometry = new THREE.BoxGeometry(0.12 * scale, 0.04 * scale, 0.08 * scale);
    const rearSight = new THREE.Mesh(rearSightGeometry, receiverMaterial);
    rearSight.position.set(0, 0.08, 0.2);
    group.add(rearSight);
    
    // 핸드가드 (foregrip) - 나무
    const handguardGeometry = new THREE.BoxGeometry(0.3 * scale, 0.08 * scale, 0.5 * scale);
    const handguard = new THREE.Mesh(handguardGeometry, stockMaterial);
    handguard.position.set(0, 0, 0.35);
    group.add(handguard);
    
    // 핸드가드 링 (2개)
    for (let i = 0; i < 2; i++) {
        const ringGeometry = new THREE.TorusGeometry(0.16 * scale, 0.01 * scale, 8, 16);
        const ring = new THREE.Mesh(ringGeometry, receiverMaterial);
        ring.position.set(0, 0, 0.2 + i * 0.3);
        ring.rotation.z = Math.PI / 2;
        group.add(ring);
    }
    
    // 볼트 핸들 (bolt handle)
    const boltHandleGeometry = new THREE.BoxGeometry(0.05 * scale, 0.08 * scale, 0.12 * scale);
    const boltHandle = new THREE.Mesh(boltHandleGeometry, receiverMaterial);
    boltHandle.position.set(0.15, 0.05, 0.3);
    group.add(boltHandle);
    
    // 상세 디테일 추가
    addWeaponDetails(group, receiverMaterial, scale);
    
    return group;
}

// M416 고품질 모델
function createDetailedM416() {
    const group = new THREE.Group();
    const scale = 1.0;
    
    const receiverMaterial = createWeaponMaterial('aluminum');
    const barrelMaterial = createWeaponMaterial('steel', 0x2a2a2a);
    const polymerMaterial = createWeaponMaterial('polymer');
    
    // 상단 레일 시스템 (Picatinny rail)
    const railGeometry = new THREE.BoxGeometry(0.28 * scale, 0.06 * scale, 0.8 * scale);
    const rail = new THREE.Mesh(railGeometry, receiverMaterial);
    rail.position.set(0, 0.08, 0);
    group.add(rail);
    
    // 레일 홈 추가
    for (let i = 0; i < 10; i++) {
        const notchGeometry = new THREE.BoxGeometry(0.26 * scale, 0.02 * scale, 0.03 * scale);
        const notch = new THREE.Mesh(notchGeometry, new THREE.MeshStandardMaterial({ color: 0x000000 }));
        notch.position.set(0, 0.05, -0.35 + i * 0.08);
        group.add(notch);
    }
    
    // 총몸 (receiver)
    const receiverGeometry = new THREE.BoxGeometry(0.32 * scale, 0.1 * scale, 1.25 * scale);
    const receiver = new THREE.Mesh(receiverGeometry, receiverMaterial);
    group.add(receiver);
    
    // 총열
    const barrelGeometry = new THREE.CylinderGeometry(0.022 * scale, 0.022 * scale, 0.85 * scale, 16);
    const barrel = new THREE.Mesh(barrelGeometry, barrelMaterial);
    barrel.position.set(0, 0, 0.6);
    barrel.rotation.z = Math.PI / 2;
    group.add(barrel);
    
    // 소염기 (flash hider)
    const flashHiderGeometry = new THREE.CylinderGeometry(0.028 * scale, 0.022 * scale, 0.08 * scale, 16);
    const flashHider = new THREE.Mesh(flashHiderGeometry, barrelMaterial);
    flashHider.position.set(0, 0, 1.05);
    flashHider.rotation.z = Math.PI / 2;
    group.add(flashHider);
    
    // 소염기 갈래
    for (let i = 0; i < 4; i++) {
        const prong = new THREE.Mesh(
            new THREE.BoxGeometry(0.015 * scale, 0.02 * scale, 0.06 * scale),
            barrelMaterial
        );
        const angle = (i / 4) * Math.PI * 2;
        prong.position.set(
            Math.cos(angle) * 0.02,
            Math.sin(angle) * 0.02,
            1.05
        );
        group.add(prong);
    }
    
    // 개머리판 (adjustable stock)
    const stockGeometry = new THREE.BoxGeometry(0.2 * scale, 0.12 * scale, 0.35 * scale);
    const stock = new THREE.Mesh(stockGeometry, polymerMaterial);
    stock.position.set(0, 0, -0.5);
    group.add(stock);
    
    // 개머리판 레일
    const stockRailGeometry = new THREE.BoxGeometry(0.18 * scale, 0.04 * scale, 0.33 * scale);
    const stockRail = new THREE.Mesh(stockRailGeometry, receiverMaterial);
    stockRail.position.set(0, -0.04, -0.5);
    group.add(stockRail);
    
    // 손잡이 (pistol grip)
    const gripGeometry = new THREE.BoxGeometry(0.1 * scale, 0.35 * scale, 0.1 * scale);
    const grip = new THREE.Mesh(gripGeometry, polymerMaterial);
    grip.position.set(0.15, -0.12, -0.15);
    group.add(grip);
    
    // 손잡이 텍스처 패턴
    for (let i = 0; i < 3; i++) {
        const pattern = new THREE.Mesh(
            new THREE.BoxGeometry(0.08 * scale, 0.05 * scale, 0.08 * scale),
            new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.9 })
        );
        pattern.position.set(0.15, -0.12 - i * 0.08, -0.15);
        group.add(pattern);
    }
    
            // 탄창
            const magGeometry = new THREE.BoxGeometry(0.14 * scale, 0.28 * scale, 0.08 * scale);
            const mag = new THREE.Mesh(magGeometry, polymerMaterial);
            mag.position.set(0, -0.22, -0.12);
            mag.name = 'magazine';
            mag.userData.isMagazine = true;
            mag.userData.originalPosition = mag.position.clone();
            group.add(mag);
    
    // 탄창 윈도우 (투명한 부분)
    const magWindowGeometry = new THREE.BoxGeometry(0.12 * scale, 0.2 * scale, 0.01 * scale);
    const magWindow = new THREE.Mesh(
        magWindowGeometry,
        new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.3 })
    );
    magWindow.position.set(0, -0.22, -0.04);
    group.add(magWindow);
    
    // 트리거 가드
    const triggerGuardGeometry = new THREE.BoxGeometry(0.12 * scale, 0.25 * scale, 0.03 * scale);
    const triggerGuard = new THREE.Mesh(triggerGuardGeometry, receiverMaterial);
    triggerGuard.position.set(0.1, -0.1, -0.1);
    triggerGuard.rotation.x = Math.PI / 12;
    group.add(triggerGuard);
    
    // 핸드가드 (quad rail)
    const handguardGeometry = new THREE.BoxGeometry(0.28 * scale, 0.08 * scale, 0.5 * scale);
    const handguard = new THREE.Mesh(handguardGeometry, polymerMaterial);
    handguard.position.set(0, 0, 0.35);
    group.add(handguard);
    
    // 레일 (4면)
    for (let side = 0; side < 4; side++) {
        const sideRail = new THREE.Mesh(
            new THREE.BoxGeometry(0.26 * scale, 0.04 * scale, 0.48 * scale),
            receiverMaterial
        );
        const angle = (side / 4) * Math.PI * 2;
        sideRail.position.set(
            Math.cos(angle) * 0.06,
            Math.sin(angle) * 0.06,
            0.35
        );
        group.add(sideRail);
        
        // 레일 홈
        for (let i = 0; i < 6; i++) {
            const notch = new THREE.Mesh(
                new THREE.BoxGeometry(0.24 * scale, 0.015 * scale, 0.02 * scale),
                new THREE.MeshStandardMaterial({ color: 0x000000 })
            );
            notch.position.set(
                Math.cos(angle) * 0.06,
                Math.sin(angle) * 0.06,
                0.35 - 0.2 + i * 0.08
            );
            group.add(notch);
        }
    }
    
    // 가늠쇠 (iron sights)
    const frontSight = new THREE.Mesh(
        new THREE.BoxGeometry(0.05 * scale, 0.12 * scale, 0.05 * scale),
        receiverMaterial
    );
    frontSight.position.set(0, 0.1, 0.75);
    group.add(frontSight);
    
    const rearSight = new THREE.Mesh(
        new THREE.BoxGeometry(0.1 * scale, 0.04 * scale, 0.06 * scale),
        receiverMaterial
    );
    rearSight.position.set(0, 0.08, 0.25);
    group.add(rearSight);
    
    return group;
}

// 리볼버 고품질 모델
function createDetailedRevolver() {
    const group = new THREE.Group();
    const scale = 1.1;
    
    const frameMaterial = createWeaponMaterial('steel', 0x2a2a2a);
    const barrelMaterial = createWeaponMaterial('steel');
    const woodMaterial = createWeaponMaterial('wood');
    
    // 프레임 (frame)
    const frameGeometry = new THREE.BoxGeometry(0.18 * scale, 0.12 * scale, 0.5 * scale);
    const frame = new THREE.Mesh(frameGeometry, frameMaterial);
    group.add(frame);
    
    // 총열 (barrel)
    const barrelGeometry = new THREE.CylinderGeometry(0.02 * scale, 0.02 * scale, 0.4 * scale, 16);
    const barrel = new THREE.Mesh(barrelGeometry, barrelMaterial);
    barrel.position.set(0, 0, 0.5);
    barrel.rotation.z = Math.PI / 2;
    group.add(barrel);
    
    // 총열 리브 (barrel rib)
    const ribGeometry = new THREE.BoxGeometry(0.025 * scale, 0.04 * scale, 0.38 * scale);
    const rib = new THREE.Mesh(ribGeometry, barrelMaterial);
    rib.position.set(0, 0.03, 0.5);
    group.add(rib);
    
    // 실린더 (cylinder) - 6발
    const cylinderRadius = 0.05 * scale;
    const cylinderGeometry = new THREE.CylinderGeometry(cylinderRadius, cylinderRadius, 0.15 * scale, 6);
    const cylinder = new THREE.Mesh(cylinderGeometry, frameMaterial);
    cylinder.position.set(0, 0, -0.15);
    cylinder.rotation.z = Math.PI / 2;
    cylinder.userData.isCylinder = true;
    group.add(cylinder);
    
    // 실린더 구멍 (6개)
    for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const holeGeometry = new THREE.CylinderGeometry(0.02 * scale, 0.02 * scale, 0.16 * scale, 8);
        const holeMaterial = new THREE.MeshStandardMaterial({ color: 0x000000 });
        const hole = new THREE.Mesh(holeGeometry, holeMaterial);
        hole.position.set(
            Math.cos(angle) * cylinderRadius,
            Math.sin(angle) * cylinderRadius,
            -0.15
        );
        hole.rotation.z = Math.PI / 2;
        group.add(hole);
        
        // 총알이 들어있는 것처럼 (선택적)
        if (Math.random() > 0.5) {
            const bullet = createDetailedBulletModel('9mm');
            bullet.scale.setScalar(0.8);
            bullet.position.set(
                Math.cos(angle) * cylinderRadius,
                Math.sin(angle) * cylinderRadius,
                -0.15
            );
            group.add(bullet);
        }
    }
    
    // 실린더 스톱 노치
    for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const notch = new THREE.Mesh(
            new THREE.BoxGeometry(0.01 * scale, 0.01 * scale, 0.02 * scale),
            frameMaterial
        );
        notch.position.set(
            Math.cos(angle) * cylinderRadius * 1.1,
            Math.sin(angle) * cylinderRadius * 1.1,
            -0.12
        );
        group.add(notch);
    }
    
    // 손잡이 (grip)
    const gripGeometry = new THREE.BoxGeometry(0.08 * scale, 0.3 * scale, 0.08 * scale);
    const grip = new THREE.Mesh(gripGeometry, woodMaterial);
    grip.position.set(0, -0.25, -0.2);
    group.add(grip);
    
    // 손잡이 체크 패턴
    for (let i = 0; i < 4; i++) {
        const check = new THREE.Mesh(
            new THREE.BoxGeometry(0.06 * scale, 0.05 * scale, 0.06 * scale),
            new THREE.MeshStandardMaterial({ color: 0x654321, roughness: 0.9 })
        );
        check.position.set(0, -0.22 + i * 0.06, -0.2);
        group.add(check);
    }
    
    // 해머 (hammer)
    const hammerGeometry = new THREE.BoxGeometry(0.05 * scale, 0.1 * scale, 0.04 * scale);
    const hammer = new THREE.Mesh(hammerGeometry, frameMaterial);
    hammer.position.set(0.12, 0.08, -0.1);
    hammer.rotation.z = -Math.PI / 6;
    hammer.userData.isHammer = true;
    group.add(hammer);
    
    // 트리거 (trigger)
    const triggerGeometry = new THREE.BoxGeometry(0.03 * scale, 0.12 * scale, 0.02 * scale);
    const trigger = new THREE.Mesh(triggerGeometry, frameMaterial);
    trigger.position.set(0.08, -0.15, -0.1);
    trigger.userData.isTrigger = true;
    group.add(trigger);
    
    // 트리거 가드
    const triggerGuardGeometry = new THREE.BoxGeometry(0.1 * scale, 0.15 * scale, 0.03 * scale);
    const triggerGuard = new THREE.Mesh(triggerGuardGeometry, frameMaterial);
    triggerGuard.position.set(0.05, -0.12, -0.1);
    triggerGuard.rotation.x = Math.PI / 12;
    group.add(triggerGuard);
    
    // 가늠쇠 (rear sight)
    const rearSight = new THREE.Mesh(
        new THREE.BoxGeometry(0.12 * scale, 0.03 * scale, 0.05 * scale),
        frameMaterial
    );
    rearSight.position.set(0, 0.08, 0.2);
    group.add(rearSight);
    
    // 가늠쇠 홈
    const sightNotch = new THREE.Mesh(
        new THREE.BoxGeometry(0.1 * scale, 0.02 * scale, 0.02 * scale),
        new THREE.MeshStandardMaterial({ color: 0x000000 })
    );
    sightNotch.position.set(0, 0.085, 0.2);
    group.add(sightNotch);
    
    // 앞 가늠쇠 (front sight)
    const frontSight = new THREE.Mesh(
        new THREE.BoxGeometry(0.04 * scale, 0.1 * scale, 0.04 * scale),
        frameMaterial
    );
    frontSight.position.set(0, 0.06, 0.6);
    group.add(frontSight);
    
    return group;
}

// ==================== 재질 생성 함수 ====================
function createWeaponMaterial(type, color = null) {
    switch(type) {
        case 'steel':
            return new THREE.MeshStandardMaterial({
                color: color || 0x333333,
                metalness: 0.9,
                roughness: 0.1,
                envMapIntensity: 1.2
            });
        case 'aluminum':
            return new THREE.MeshStandardMaterial({
                color: color || 0x888888,
                metalness: 0.8,
                roughness: 0.2
            });
        case 'wood':
            return new THREE.MeshStandardMaterial({
                color: color || 0x8b4513,
                roughness: 0.8,
                metalness: 0.1
            });
        case 'polymer':
            return new THREE.MeshStandardMaterial({
                color: color || 0x2a2a2a,
                roughness: 0.7,
                metalness: 0.2
            });
        default:
            return new THREE.MeshStandardMaterial({
                color: color || 0x666666,
                metalness: 0.5,
                roughness: 0.5
            });
    }
}

// 무기 디테일 추가
function addWeaponDetails(group, material, scale) {
    // 볼트, 나사, 기타 작은 디테일
    // 나중에 확장 가능
}

// ==================== 업데이트된 무기 모델 생성 ====================
function createDetailedWeaponModel(weaponId, weaponData) {
    switch(weaponId.toLowerCase()) {
        case 'ak47':
            return createDetailedAK47();
        case 'm416':
        case 'm4a1':
            return createDetailedM416();
        case 'revolver':
            return createDetailedRevolver();
        case 'dragunov':
            return createDetailedDragunov();
        case 'kar98':
            return createDetailedKar98();
        default:
            // 기본 모델은 기존 함수 사용
            if (typeof createWeaponModel === 'function') {
                return createWeaponModel(weaponId, weaponData);
            }
            return null;
    }
}

// 무기 위치 설정 (1인칭 뷰용)
function setupWeaponFirstPersonView(weaponGroup) {
    weaponGroup.position.set(0.4, -0.3, -0.6);
    weaponGroup.rotation.y = Math.PI;
    weaponGroup.rotation.x = 0.1; // 살짝 기울임
    weaponGroup.visible = false;
}

// 전역으로 내보내기
window.createDetailedBulletModel = createDetailedBulletModel;
window.createSpecialBulletModel = createSpecialBulletModel;
window.createDetailedWeaponModel = createDetailedWeaponModel;
window.createDetailedAK47 = createDetailedAK47;
window.createDetailedM416 = createDetailedM416;
window.createDetailedRevolver = createDetailedRevolver;
window.createDetailedDragunov = createDetailedDragunov;
window.createDetailedKar98 = createDetailedKar98;
window.setupWeaponFirstPersonView = setupWeaponFirstPersonView;

