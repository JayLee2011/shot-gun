// ==================== 고품질 무기 사운드 시스템 ====================

let weaponSounds = {};

function initWeaponAudio() {
    if (!audioContext) return;
    
    // ==================== 권총 사운드 ====================
    weaponSounds.pistol_shoot = createWeaponSound(800, 200, 'square', 0.25, 0.15);
    weaponSounds.pistol_reload = createReloadSound([400, 350, 420], 0.3);
    
    weaponSounds.revolver_shoot = createWeaponSound(600, 150, 'sine', 0.4, 0.2);
    weaponSounds.revolver_reload = createCylinderReloadSound();
    
    weaponSounds.desert_eagle_shoot = createWeaponSound(700, 100, 'sine', 0.6, 0.25);
    weaponSounds.desert_eagle_reload = createMagazineReloadSound([500, 450, 520], 0.35);
    weaponSounds.deagle_gold_shoot = createWeaponSound(800, 120, 'sine', 0.7, 0.3);
    weaponSounds.deagle_gold_reload = createMagazineReloadSound([550, 500, 570], 0.4);
    
    weaponSounds.glock_shoot = createWeaponSound(750, 180, 'square', 0.22, 0.12);
    weaponSounds.glock_reload = createMagazineReloadSound([380, 350, 400], 0.25);
    
    weaponSounds.usp_shoot = createWeaponSound(780, 190, 'square', 0.24, 0.14);
    weaponSounds.usp_reload = createMagazineReloadSound([390, 360, 410], 0.26);
    
    weaponSounds.beretta_shoot = createWeaponSound(770, 185, 'square', 0.23, 0.13);
    weaponSounds.beretta_reload = createMagazineReloadSound([385, 355, 405], 0.25);
    
    weaponSounds.five_seven_shoot = createWeaponSound(820, 200, 'square', 0.26, 0.15);
    weaponSounds.five_seven_reload = createMagazineReloadSound([400, 370, 430], 0.27);
    
    // ==================== 돌격소총 사운드 ====================
    weaponSounds.ak47_shoot = createWeaponSound(650, 180, 'sawtooth', 0.45, 0.18);
    weaponSounds.ak47_reload = createMagazineReloadSound([450, 500, 480], 0.4);
    
    weaponSounds.m416_shoot = createWeaponSound(700, 200, 'square', 0.4, 0.16);
    weaponSounds.m416_reload = createMagazineReloadSound([430, 480, 460], 0.38);
    
    weaponSounds.m4a1_shoot = createWeaponSound(720, 210, 'square', 0.38, 0.15);
    weaponSounds.m4a1_reload = createMagazineReloadSound([420, 470, 450], 0.36);
    
    weaponSounds.scar_h_shoot = createWeaponSound(600, 160, 'sine', 0.5, 0.22);
    weaponSounds.scar_h_reload = createMagazineReloadSound([500, 550, 530], 0.42);
    
    weaponSounds.g36c_shoot = createWeaponSound(710, 205, 'square', 0.39, 0.17);
    weaponSounds.g36c_reload = createBullpupReloadSound();
    
    weaponSounds.aug_shoot = createWeaponSound(705, 202, 'square', 0.41, 0.17);
    weaponSounds.aug_reload = createBullpupReloadSound();
    
    weaponSounds.fal_shoot = createWeaponSound(580, 150, 'sine', 0.52, 0.23);
    weaponSounds.fal_reload = createMagazineReloadSound([520, 570, 550], 0.44);
    
    weaponSounds.famas_shoot = createWeaponSound(680, 195, 'square', 0.43, 0.18);
    weaponSounds.famas_reload = createBullpupReloadSound();
    
    weaponSounds.galil_shoot = createWeaponSound(630, 175, 'sawtooth', 0.46, 0.19);
    weaponSounds.galil_reload = createMagazineReloadSound([460, 510, 490], 0.41);
    
    // ==================== 샷건 사운드 ====================
    weaponSounds.double_shotgun_shoot = createShotgunSound(12);
    weaponSounds.double_shotgun_reload = createBreakActionReloadSound();
    
    weaponSounds.pump_shotgun_shoot = createShotgunSound(10);
    weaponSounds.pump_shotgun_reload = createPumpActionSound();
    weaponSounds.pump_action = createPumpActionSound();
    
    weaponSounds.auto_shotgun_shoot = createShotgunSound(8);
    weaponSounds.auto_shotgun_reload = createMagazineReloadSound([480, 530, 510], 0.45);
    
    weaponSounds.sawed_off_shoot = createShotgunSound(14);
    weaponSounds.sawed_off_reload = createBreakActionReloadSound();
    
    // ==================== 기관단총 사운드 ====================
    weaponSounds.micro_uzi_shoot = createRapidFireSound(850, 250, 1200);
    weaponSounds.micro_uzi_reload = createMagazineReloadSound([420, 380, 440], 0.32);
    
    weaponSounds.mp5_shoot = createWeaponSound(780, 220, 'square', 0.32, 0.14);
    weaponSounds.mp5_reload = createMagazineReloadSound([440, 400, 460], 0.35);
    
    weaponSounds.p90_shoot = createRapidFireSound(800, 230, 900);
    weaponSounds.p90_reload = createBullpupReloadSound();
    
    weaponSounds.vector_shoot = createRapidFireSound(820, 240, 1100);
    weaponSounds.vector_reload = createMagazineReloadSound([410, 370, 430], 0.31);
    
    weaponSounds.thompson_shoot = createWeaponSound(750, 200, 'sawtooth', 0.36, 0.16);
    weaponSounds.thompson_reload = createDrumReloadSound();
    
    weaponSounds.mac10_shoot = createRapidFireSound(880, 260, 1300);
    weaponSounds.mac10_reload = createMagazineReloadSound([400, 360, 420], 0.30);
    
    // ==================== 저격총 사운드 ====================
    weaponSounds.awp_shoot = createSniperSound(400, 50, 0.8);
    weaponSounds.awp_reload = createBoltActionReloadSound();
    weaponSounds.bolt_action = createBoltActionSound();
    
    weaponSounds.m24_shoot = createSniperSound(420, 60, 0.75);
    weaponSounds.m24_reload = createBoltActionReloadSound();
    
    weaponSounds.dragunov_shoot = createSniperSound(450, 70, 0.7);
    weaponSounds.dragunov_reload = createMagazineReloadSound([450, 500, 480], 0.4);
    
    weaponSounds.kar98_shoot = createSniperSound(380, 50, 0.85);
    weaponSounds.kar98_reload = createBoltActionReloadSound();
    
    // ==================== 기관총 사운드 ====================
    weaponSounds.m249_shoot = createLMGSound();
    weaponSounds.m249_reload = createBeltReloadSound();
    
    // ==================== 근접 무기 사운드 ====================
    weaponSounds.knife_swing = createMeleeSound(300, 'sine', 0.3);
    weaponSounds.bayonet_stab = createMeleeSound(250, 'sawtooth', 0.35);
    weaponSounds.katana_swing = createMeleeSound(280, 'sine', 0.4);
    weaponSounds.katana_sheath = createSheathSound();
    
    console.log('무기 사운드 시스템 초기화 완료');
}

// ==================== 사운드 생성 함수들 ====================
function createWeaponSound(freq1, freq2, waveType, volume, duration) {
    return () => {
        if (!audioContext) return;
        
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        const filter = audioContext.createBiquadFilter();
        
        oscillator.type = waveType;
        oscillator.frequency.setValueAtTime(freq1, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(freq2, audioContext.currentTime + duration);
        
        filter.type = 'lowpass';
        filter.frequency.value = 5000;
        
        oscillator.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration);
    };
}

function createShotgunSound(pelletCount) {
    return () => {
        if (!audioContext) return;
        
        for (let i = 0; i < pelletCount; i++) {
            setTimeout(() => {
                const osc = audioContext.createOscillator();
                const gain = audioContext.createGain();
                const filter = audioContext.createBiquadFilter();
                
                osc.type = 'square';
                osc.frequency.value = 400 + Math.random() * 200;
                
                filter.type = 'lowpass';
                filter.frequency.value = 3000;
                
                osc.connect(filter);
                filter.connect(gain);
                gain.connect(audioContext.destination);
                
                gain.gain.setValueAtTime(0.3, audioContext.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
                
                osc.start();
                osc.stop(audioContext.currentTime + 0.2);
            }, i * 5);
        }
    };
}

function createSniperSound(freq1, freq2, volume) {
    return () => {
        if (!audioContext) return;
        
        const osc1 = audioContext.createOscillator();
        const osc2 = audioContext.createOscillator();
        const gain = audioContext.createGain();
        const filter = audioContext.createBiquadFilter();
        
        osc1.type = 'sine';
        osc1.frequency.value = freq1;
        osc2.type = 'sawtooth';
        osc2.frequency.value = freq2;
        
        filter.type = 'lowpass';
        filter.frequency.value = 2000;
        
        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(audioContext.destination);
        
        gain.gain.setValueAtTime(volume, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        
        osc1.start();
        osc2.start();
        osc1.stop(audioContext.currentTime + 0.3);
        osc2.stop(audioContext.currentTime + 0.3);
    };
}

function createRapidFireSound(baseFreq, highFreq, rate) {
    return () => {
        if (!audioContext) return;
        
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        
        osc.type = 'square';
        osc.frequency.setValueAtTime(baseFreq, audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(highFreq, audioContext.currentTime + 0.08);
        
        gain.gain.setValueAtTime(0.25, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.08);
        
        osc.connect(gain);
        gain.connect(audioContext.destination);
        
        osc.start();
        osc.stop(audioContext.currentTime + 0.08);
    };
}

function createMagazineReloadSound(frequencies, duration) {
    return () => {
        if (!audioContext) return;
        
        frequencies.forEach((freq, index) => {
            setTimeout(() => {
                const osc = audioContext.createOscillator();
                const gain = audioContext.createGain();
                
                osc.type = 'sine';
                osc.frequency.value = freq;
                
                gain.gain.setValueAtTime(0.15, audioContext.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
                
                osc.connect(gain);
                gain.connect(audioContext.destination);
                
                osc.start();
                osc.stop(audioContext.currentTime + 0.1);
            }, index * 100);
        });
    };
}

function createCylinderReloadSound() {
    return () => {
        if (!audioContext) return;
        
        // 실린더 회전 소리
        for (let i = 0; i < 6; i++) {
            setTimeout(() => {
                const osc = audioContext.createOscillator();
                const gain = audioContext.createGain();
                
                osc.type = 'sine';
                osc.frequency.value = 300 + i * 50;
                
                gain.gain.setValueAtTime(0.1, audioContext.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.05);
                
                osc.connect(gain);
                gain.connect(audioContext.destination);
                
                osc.start();
                osc.stop(audioContext.currentTime + 0.05);
            }, i * 150);
        }
    };
}

function createBreakActionReloadSound() {
    return () => {
        if (!audioContext) return;
        
        // 절단 소리
        const osc1 = audioContext.createOscillator();
        const gain1 = audioContext.createGain();
        osc1.type = 'sawtooth';
        osc1.frequency.value = 200;
        gain1.gain.setValueAtTime(0.2, audioContext.currentTime);
        gain1.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        osc1.connect(gain1);
        gain1.connect(audioContext.destination);
        osc1.start();
        osc1.stop(audioContext.currentTime + 0.3);
        
        // 닫는 소리
        setTimeout(() => {
            const osc2 = audioContext.createOscillator();
            const gain2 = audioContext.createGain();
            osc2.type = 'sine';
            osc2.frequency.value = 400;
            gain2.gain.setValueAtTime(0.15, audioContext.currentTime);
            gain2.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
            osc2.connect(gain2);
            gain2.connect(audioContext.destination);
            osc2.start();
            osc2.stop(audioContext.currentTime + 0.1);
        }, 800);
    };
}

function createPumpActionSound() {
    return () => {
        if (!audioContext) return;
        
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(250, audioContext.currentTime + 0.2);
        
        gain.gain.setValueAtTime(0.2, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
        
        osc.connect(gain);
        gain.connect(audioContext.destination);
        
        osc.start();
        osc.stop(audioContext.currentTime + 0.2);
    };
}

function createBoltActionSound() {
    return () => {
        if (!audioContext) return;
        
        // 볼트 당기기
        const osc1 = audioContext.createOscillator();
        const gain1 = audioContext.createGain();
        osc1.type = 'sawtooth';
        osc1.frequency.value = 200;
        gain1.gain.setValueAtTime(0.15, audioContext.currentTime);
        gain1.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
        osc1.connect(gain1);
        gain1.connect(audioContext.destination);
        osc1.start();
        osc1.stop(audioContext.currentTime + 0.15);
        
        // 볼트 밀기
        setTimeout(() => {
            const osc2 = audioContext.createOscillator();
            const gain2 = audioContext.createGain();
            osc2.type = 'sine';
            osc2.frequency.value = 300;
            gain2.gain.setValueAtTime(0.12, audioContext.currentTime);
            gain2.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
            osc2.connect(gain2);
            gain2.connect(audioContext.destination);
            osc2.start();
            osc2.stop(audioContext.currentTime + 0.1);
        }, 200);
    };
}

function createBoltActionReloadSound() {
    return () => {
        createBoltActionSound()();
        setTimeout(() => {
            createBoltActionSound()();
        }, 1000);
    };
}

function createBullpupReloadSound() {
    return () => {
        // 불펍식 재장전 (뒤에서)
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(350, audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(450, audioContext.currentTime + 0.25);
        
        gain.gain.setValueAtTime(0.18, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.25);
        
        osc.connect(gain);
        gain.connect(audioContext.destination);
        
        osc.start();
        osc.stop(audioContext.currentTime + 0.25);
    };
}

function createDrumReloadSound() {
    return () => {
        // 드럼 탄창 교환
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        
        osc.type = 'sawtooth';
        osc.frequency.value = 250;
        
        gain.gain.setValueAtTime(0.2, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4);
        
        osc.connect(gain);
        gain.connect(audioContext.destination);
        
        osc.start();
        osc.stop(audioContext.currentTime + 0.4);
    };
}

function createBeltReloadSound() {
    return () => {
        // 벨트 탄약 교환
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                const osc = audioContext.createOscillator();
                const gain = audioContext.createGain();
                
                osc.type = 'sine';
                osc.frequency.value = 300 + i * 20;
                
                gain.gain.setValueAtTime(0.1, audioContext.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.08);
                
                osc.connect(gain);
                gain.connect(audioContext.destination);
                
                osc.start();
                osc.stop(audioContext.currentTime + 0.08);
            }, i * 200);
        }
    };
}

function createLMGSound() {
    return () => {
        if (!audioContext) return;
        
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        const filter = audioContext.createBiquadFilter();
        
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(550, audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(180, audioContext.currentTime + 0.12);
        
        filter.type = 'lowpass';
        filter.frequency.value = 4000;
        
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(audioContext.destination);
        
        gain.gain.setValueAtTime(0.5, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.12);
        
        osc.start();
        osc.stop(audioContext.currentTime + 0.12);
    };
}

function createMeleeSound(freq, waveType, volume) {
    return () => {
        if (!audioContext) return;
        
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        
        osc.type = waveType;
        osc.frequency.setValueAtTime(freq, audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.5, audioContext.currentTime + 0.2);
        
        gain.gain.setValueAtTime(volume, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
        
        osc.connect(gain);
        gain.connect(audioContext.destination);
        
        osc.start();
        osc.stop(audioContext.currentTime + 0.2);
    };
}

function createSheathSound() {
    return () => {
        if (!audioContext) return;
        
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.3);
        
        gain.gain.setValueAtTime(0.15, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        
        osc.connect(gain);
        gain.connect(audioContext.destination);
        
        osc.start();
        osc.stop(audioContext.currentTime + 0.3);
    };
}

function createReloadSound(frequencies, duration) {
    return () => {
        if (!audioContext) return;
        
        frequencies.forEach((freq, index) => {
            setTimeout(() => {
                const osc = audioContext.createOscillator();
                const gain = audioContext.createGain();
                
                osc.type = 'sine';
                osc.frequency.value = freq;
                
                gain.gain.setValueAtTime(0.15, audioContext.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
                
                osc.connect(gain);
                gain.connect(audioContext.destination);
                
                osc.start();
                osc.stop(audioContext.currentTime + duration);
            }, index * 150);
        });
    };
}

// 무기별 사운드 재생
function playWeaponSound(weaponData, soundType) {
    if (!weaponData || !weaponData.sound) return;
    
    const soundName = weaponData.sound[soundType];
    if (soundName && weaponSounds[soundName]) {
        weaponSounds[soundName]();
    }
}

// 전역으로 내보내기
window.initWeaponAudio = initWeaponAudio;
window.playWeaponSound = playWeaponSound;
window.weaponSounds = weaponSounds;

