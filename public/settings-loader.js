// ==================== 설정 로더 ====================
// settings.json의 UI 설정을 로드하고 CSS 변수로 적용

let uiSettings = {};

// 설정 로드
async function loadUISettings() {
    try {
        const response = await fetch('/settings.json');
        uiSettings = await response.json();
        applyUISettings();
        console.log('✅ UI 설정 로드 완료:', uiSettings.ui.theme);
    } catch (error) {
        console.warn('⚠️ settings.json 로드 실패, 기본 설정 사용:', error);
        // 기본 설정 사용
        uiSettings = getDefaultSettings();
        applyUISettings();
    }
}

// 기본 설정
function getDefaultSettings() {
    return {
        colors: {
            background: { primary: "#1a1a1a", secondary: "#252525" },
            metal: {
                iron: { base: "#3d3d3d", dark: "#2a2a2a" },
                aluminum: { base: "#808080" },
                steel: { base: "#555555" }
            },
            accent: {
                tactical_orange: { primary: "#FF6B35" },
                tactical_gold: { primary: "#FFD700" }
            },
            teams: {
                terrorists: { primary: "#FF6B35" },
                counter_terrorists: { primary: "#4D79A4" }
            },
            text: { primary: "#FFFFFF", secondary: "#E0E0E0" }
        },
        fonts: {
            primary: { family: "'Roboto', 'Arial Black', sans-serif", weight: "700" },
            tactical: { family: "'Courier New', monospace", weight: "600" }
        }
    };
}

// UI 설정 적용
function applyUISettings() {
    const root = document.documentElement;
    const colors = uiSettings.colors || {};
    const fonts = uiSettings.fonts || {};
    
    // CSS 변수 설정
    if (colors.background) {
        root.style.setProperty('--cs2-bg-primary', colors.background.primary || '#1a1a1a');
        root.style.setProperty('--cs2-bg-secondary', colors.background.secondary || '#252525');
        root.style.setProperty('--cs2-bg-tertiary', colors.background.tertiary || '#2d2d2d');
        root.style.setProperty('--cs2-bg-dark', colors.background.dark || '#0f0f0f');
    }
    
    // 금속 색상
    if (colors.metal) {
        if (colors.metal.iron) {
            root.style.setProperty('--cs2-metal-iron', colors.metal.iron.base || '#3d3d3d');
            root.style.setProperty('--cs2-metal-iron-dark', colors.metal.iron.dark || '#2a2a2a');
            root.style.setProperty('--cs2-metal-iron-light', colors.metal.iron.light || '#4a4a4a');
        }
        if (colors.metal.aluminum) {
            root.style.setProperty('--cs2-metal-aluminum', colors.metal.aluminum.base || '#808080');
            root.style.setProperty('--cs2-metal-aluminum-light', colors.metal.aluminum.light || '#a0a0a0');
        }
        if (colors.metal.steel) {
            root.style.setProperty('--cs2-metal-steel', colors.metal.steel.base || '#555555');
            root.style.setProperty('--cs2-metal-steel-dark', colors.metal.steel.dark || '#3f3f3f');
        }
    }
    
    // 강조 색상
    if (colors.accent) {
        if (colors.accent.tactical_orange) {
            root.style.setProperty('--cs2-orange', colors.accent.tactical_orange.primary || '#FF6B35');
            root.style.setProperty('--cs2-orange-glow', colors.accent.tactical_orange.glow || 'rgba(255, 107, 53, 0.6)');
        }
        if (colors.accent.tactical_gold) {
            root.style.setProperty('--cs2-gold', colors.accent.tactical_gold.primary || '#FFD700');
            root.style.setProperty('--cs2-gold-glow', colors.accent.tactical_gold.glow || 'rgba(255, 215, 0, 0.5)');
        }
        if (colors.accent.success_green) {
            root.style.setProperty('--cs2-green', colors.accent.success_green.primary || '#00FF66');
            root.style.setProperty('--cs2-green-glow', colors.accent.success_green.glow || 'rgba(0, 255, 102, 0.6)');
        }
        if (colors.accent.warning_red) {
            root.style.setProperty('--cs2-red', colors.accent.warning_red.primary || '#FF4444');
        }
    }
    
    // 팀 색상
    if (colors.teams) {
        if (colors.teams.terrorists) {
            root.style.setProperty('--cs2-t-color', colors.teams.terrorists.primary || '#FF6B35');
            root.style.setProperty('--cs2-t-bg', colors.teams.terrorists.background || 'rgba(255, 107, 53, 0.15)');
            root.style.setProperty('--cs2-t-border', colors.teams.terrorists.border || 'rgba(255, 107, 53, 0.5)');
        }
        if (colors.teams.counter_terrorists) {
            root.style.setProperty('--cs2-ct-color', colors.teams.counter_terrorists.primary || '#4D79A4');
            root.style.setProperty('--cs2-ct-bg', colors.teams.counter_terrorists.background || 'rgba(77, 121, 164, 0.15)');
            root.style.setProperty('--cs2-ct-border', colors.teams.counter_terrorists.border || 'rgba(77, 121, 164, 0.5)');
        }
    }
    
    // 텍스트 색상
    if (colors.text) {
        root.style.setProperty('--cs2-text-primary', colors.text.primary || '#FFFFFF');
        root.style.setProperty('--cs2-text-secondary', colors.text.secondary || '#E0E0E0');
        root.style.setProperty('--cs2-text-muted', colors.text.muted || '#808080');
        root.style.setProperty('--cs2-text-accent', colors.text.accent || '#FFD700');
    }
    
    // 폰트
    if (fonts.primary) {
        root.style.setProperty('--cs2-font-primary', fonts.primary.family || "'Roboto', 'Arial Black', sans-serif");
        root.style.setProperty('--cs2-font-weight-primary', fonts.primary.weight || '700');
    }
    if (fonts.tactical) {
        root.style.setProperty('--cs2-font-tactical', fonts.tactical.family || "'Courier New', monospace");
        root.style.setProperty('--cs2-font-weight-tactical', fonts.tactical.weight || '600');
        root.style.setProperty('--cs2-letter-spacing-tactical', fonts.tactical.letter_spacing || '2px');
    }
    if (fonts.display) {
        root.style.setProperty('--cs2-font-display', fonts.display.family || "'Orbitron', 'Roboto', sans-serif");
        root.style.setProperty('--cs2-font-weight-display', fonts.display.weight || '900');
        root.style.setProperty('--cs2-text-transform-display', fonts.display.text_transform || 'uppercase');
    }
    
    // 텍스처 효과 추가
    addTextureEffects();
}

// 텍스처 효과 생성 함수
function createMetalTexture(type, element) {
    if (!element) return;
    
    const textures = uiSettings.textures || {};
    const texture = textures[type] || {};
    
    // Canvas를 사용한 노이즈 텍스처 생성
    if (texture.type === 'noise' || type.includes('rough') || type.includes('weathered')) {
        const canvas = document.createElement('canvas');
        canvas.width = 200;
        canvas.height = 200;
        const ctx = canvas.getContext('2d');
        
        const intensity = texture.intensity || 0.3;
        const scale = texture.scale || 0.5;
        const baseColor = texture.color_mix || texture.color_base || '#555555';
        
        // 노이즈 생성
        const imageData = ctx.createImageData(canvas.width, canvas.height);
        for (let i = 0; i < imageData.data.length; i += 4) {
            const noise = (Math.random() - 0.5) * intensity * 255;
            const color = hexToRgb(baseColor);
            imageData.data[i] = Math.max(0, Math.min(255, color.r + noise));
            imageData.data[i + 1] = Math.max(0, Math.min(255, color.g + noise));
            imageData.data[i + 2] = Math.max(0, Math.min(255, color.b + noise));
            imageData.data[i + 3] = 255;
        }
        ctx.putImageData(imageData, 0, 0);
        
        // 배경 이미지로 적용
        const dataUrl = canvas.toDataURL();
        element.style.backgroundImage = `url(${dataUrl})`;
        element.style.backgroundSize = `${200 * scale}px`;
        element.style.backgroundRepeat = 'repeat';
        element.style.backgroundBlendMode = 'overlay';
    }
    
    // 브러시 텍스처 (수평 라인)
    if (texture.type === 'linear' || type.includes('brushed')) {
        const canvas = document.createElement('canvas');
        canvas.width = 200;
        canvas.height = 200;
        const ctx = canvas.getContext('2d');
        
        const intensity = texture.intensity || 0.2;
        const baseColor = texture.color_mix || '#808080';
        const color = hexToRgb(baseColor);
        
        // 수평 브러시 효과
        for (let y = 0; y < canvas.height; y += 2) {
            const noise = (Math.random() - 0.5) * intensity * 255;
            ctx.fillStyle = `rgb(${Math.max(0, Math.min(255, color.r + noise))}, ${Math.max(0, Math.min(255, color.g + noise))}, ${Math.max(0, Math.min(255, color.b + noise))})`;
            ctx.fillRect(0, y, canvas.width, 2);
        }
        
        const dataUrl = canvas.toDataURL();
        element.style.backgroundImage = `url(${dataUrl})`;
        element.style.backgroundSize = '200px';
        element.style.backgroundRepeat = 'repeat';
        element.style.backgroundBlendMode = 'overlay';
    }
}

// 텍스처 효과 적용
function addTextureEffects() {
    // 모든 CS UI 요소에 텍스처 적용
    setTimeout(() => {
        const elementsWithTexture = document.querySelectorAll('[data-texture]');
        elementsWithTexture.forEach(el => {
            const textureType = el.getAttribute('data-texture');
            createMetalTexture(textureType, el);
        });
        
        // 주요 UI 요소에도 텍스처 적용
        const timer = document.getElementById('csRoundTimer');
        if (timer) createMetalTexture('metal_rough', timer);
        
        const money = document.getElementById('csMoney');
        if (money) createMetalTexture('metal_brushed', money);
        
        const buyMenu = document.getElementById('csBuyMenu');
        if (buyMenu) createMetalTexture('metal_rough', buyMenu);
        
        const scoreboard = document.getElementById('scoreboard');
        if (scoreboard) createMetalTexture('metal_rough', scoreboard);
    }, 100);
}

// 헥스 색상을 RGB로 변환
function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : { r: 128, g: 128, b: 128 };
}

// 페이지 로드 시 설정 로드
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadUISettings);
} else {
    loadUISettings();
}

// 전역으로 내보내기
window.uiSettings = uiSettings;
window.loadUISettings = loadUISettings;
window.applyUISettings = applyUISettings;
window.createMetalTexture = createMetalTexture;


