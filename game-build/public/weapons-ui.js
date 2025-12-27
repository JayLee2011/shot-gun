// ==================== 고급 무기 선택 UI ====================

let weaponSelectPanel = null;
let weaponStatsPanel = null;

function createAdvancedWeaponSelectUI() {
    if (!weapons || Object.keys(weapons).length === 0) return;
    
    const container = document.createElement('div');
    container.id = 'weaponSelectPanel';
    container.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(0, 0, 0, 0.9);
        padding: 20px;
        border-radius: 12px;
        border: 2px solid rgba(99, 102, 241, 0.5);
        display: none;
        z-index: 300;
        backdrop-filter: blur(10px);
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
    `;
    
    // 카테고리별 탭
    const categories = {
        '권총': [],
        '돌격소총': [],
        '샷건': [],
        '기관단총': [],
        '저격총': [],
        '기관총': [],
        '근접무기': [],
        '특수무기': []
    };
    
    Object.keys(weapons).forEach(key => {
        const weapon = weapons[key];
        const category = weapon.category || 'special';
        const categoryName = {
            'pistol': '권총',
            'assault_rifle': '돌격소총',
            'shotgun': '샷건',
            'smg': '기관단총',
            'sniper': '저격총',
            'lmg': '기관총',
            'melee': '근접무기',
            'special': '특수무기'
        }[category] || '특수무기';
        
        if (categories[categoryName]) {
            categories[categoryName].push({ key, weapon });
        }
    });
    
    // 탭 헤더
    const tabHeader = document.createElement('div');
    tabHeader.style.cssText = 'display: flex; gap: 10px; margin-bottom: 15px; flex-wrap: wrap;';
    
    Object.keys(categories).forEach(catName => {
        if (categories[catName].length === 0) return;
        
        const tab = document.createElement('button');
        tab.className = 'weapon-category-tab';
        tab.textContent = catName;
        tab.dataset.category = catName;
        tab.style.cssText = `
            padding: 8px 16px;
            background: rgba(99, 102, 241, 0.2);
            border: 1px solid rgba(99, 102, 241, 0.3);
            border-radius: 6px;
            color: white;
            cursor: pointer;
            transition: all 0.2s;
        `;
        
        tab.addEventListener('click', () => {
            document.querySelectorAll('.weapon-category-tab').forEach(t => {
                t.style.background = 'rgba(99, 102, 241, 0.2)';
                t.style.borderColor = 'rgba(99, 102, 241, 0.3)';
            });
            tab.style.background = 'rgba(99, 102, 241, 0.6)';
            tab.style.borderColor = 'rgba(99, 102, 241, 0.8)';
            showWeaponCategory(catName);
        });
        
        tabHeader.appendChild(tab);
    });
    
    container.appendChild(tabHeader);
    
    // 무기 그리드
    const weaponGrid = document.createElement('div');
    weaponGrid.id = 'weaponGrid';
    weaponGrid.style.cssText = `
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
        gap: 12px;
        max-height: 300px;
        overflow-y: auto;
        padding: 10px;
    `;
    container.appendChild(weaponGrid);
    
    // 무기 통계 패널
    const statsPanel = document.createElement('div');
    statsPanel.id = 'weaponStatsPanel';
    statsPanel.style.cssText = `
        margin-top: 15px;
        padding: 15px;
        background: rgba(99, 102, 241, 0.1);
        border-radius: 8px;
        display: none;
    `;
    container.appendChild(statsPanel);
    
    document.body.appendChild(container);
    weaponSelectPanel = container;
    weaponStatsPanel = statsPanel;
    
    // 첫 번째 카테고리 표시
    const firstCategory = Object.keys(categories).find(cat => categories[cat].length > 0);
    if (firstCategory) {
        showWeaponCategory(firstCategory);
    }
}

function showWeaponCategory(categoryName) {
    if (!weaponSelectPanel) return;
    
    const grid = document.getElementById('weaponGrid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    const categories = {
        '권총': [],
        '돌격소총': [],
        '샷건': [],
        '기관단총': [],
        '저격총': [],
        '기관총': [],
        '근접무기': [],
        '특수무기': []
    };
    
    Object.keys(weapons).forEach(key => {
        const weapon = weapons[key];
        const category = weapon.category || 'special';
        const catName = {
            'pistol': '권총',
            'assault_rifle': '돌격소총',
            'shotgun': '샷건',
            'smg': '기관단총',
            'sniper': '저격총',
            'lmg': '기관총',
            'melee': '근접무기',
            'special': '특수무기'
        }[category] || '특수무기';
        
        if (catName === categoryName && categories[catName]) {
            categories[catName].push({ key, weapon });
        }
    });
    
    categories[categoryName].forEach(({ key, weapon }) => {
        const item = document.createElement('div');
        item.className = 'weapon-select-item';
        item.dataset.weapon = key;
        
        const rarity = weapon.rarity || 'common';
        const rarityColors = {
            'common': '#9ca3af',
            'uncommon': '#10b981',
            'rare': '#3b82f6',
            'legendary': '#f59e0b',
            'epic': '#8b5cf6'
        };
        
        item.style.cssText = `
            padding: 15px;
            background: rgba(31, 41, 55, 0.8);
            border: 2px solid ${rarityColors[rarity] || rarityColors.common};
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.2s;
            text-align: center;
            position: relative;
        `;
        
        item.innerHTML = `
            <div style="font-size: 32px; margin-bottom: 8px;">${getWeaponIcon(key)}</div>
            <div style="font-weight: 600; font-size: 12px; margin-bottom: 4px;">${weapon.name}</div>
            <div style="font-size: 10px; color: var(--text-muted);">${weapon.damage} 데미지</div>
            ${currentWeapon === key ? '<div style="position: absolute; top: 5px; right: 5px; color: #10b981;">✓</div>' : ''}
        `;
        
        item.addEventListener('mouseenter', () => {
            item.style.transform = 'translateY(-4px)';
            item.style.boxShadow = `0 8px 16px ${rarityColors[rarity] || rarityColors.common}40`;
            showWeaponStats(weapon);
        });
        
        item.addEventListener('mouseleave', () => {
            item.style.transform = 'translateY(0)';
            item.style.boxShadow = 'none';
        });
        
        item.addEventListener('click', () => {
            socket.emit('changeWeapon', key);
            weaponSelectPanel.style.display = 'none';
        });
        
        grid.appendChild(item);
    });
}

function showWeaponStats(weapon) {
    if (!weaponStatsPanel) return;
    
    weaponStatsPanel.style.display = 'block';
    weaponStatsPanel.innerHTML = `
        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px;">
            <div>
                <div style="color: var(--text-muted); font-size: 11px;">데미지</div>
                <div style="font-weight: 600; color: #ef4444;">${weapon.damage}</div>
            </div>
            <div>
                <div style="color: var(--text-muted); font-size: 11px;">연사속도</div>
                <div style="font-weight: 600; color: #10b981;">${Math.round(60000 / weapon.fireRate)} RPM</div>
            </div>
            <div>
                <div style="color: var(--text-muted); font-size: 11px;">탄창</div>
                <div style="font-weight: 600;">${weapon.magazineSize} 발</div>
            </div>
            <div>
                <div style="color: var(--text-muted); font-size: 11px;">재장전</div>
                <div style="font-weight: 600;">${(weapon.reloadTime / 1000).toFixed(1)} 초</div>
            </div>
            <div>
                <div style="color: var(--text-muted); font-size: 11px;">정확도</div>
                <div style="font-weight: 600; color: #3b82f6;">${Math.round((weapon.accuracy || 0.8) * 100)}%</div>
            </div>
            <div>
                <div style="color: var(--text-muted); font-size: 11px;">사거리</div>
                <div style="font-weight: 600;">${weapon.range} m</div>
            </div>
        </div>
        ${weapon.special ? `
            <div style="margin-top: 10px; padding-top: 10px; border-top: 1px solid rgba(255, 255, 255, 0.1);">
                <div style="color: var(--warning); font-size: 11px;">특수 능력</div>
                <div style="font-size: 10px; color: var(--text-muted);">
                    ${Object.keys(weapon.special).map(k => `${k}: ${weapon.special[k]}`).join(', ')}
                </div>
            </div>
        ` : ''}
    `;
}

function getWeaponIcon(weaponId) {
    const icons = {
        'ak47': '🔫',
        'm416': '🎯',
        'double_barrel_shotgun': '💥',
        'revolver': '🔫',
        'desert_eagle': '⚡',
        'micro_uzi': '🔥',
        'bayonet': '🗡️',
        'valorant_knife': '💎',
        'awp': '🎯',
        'm24': '🎯',
        'dragunov': '🎯',
        'kar98': '🎯',
        'm249': '🔥'
    };
    return icons[weaponId.toLowerCase()] || '🔫';
}

function updateWeaponUI(weaponData) {
    // 현재 무기 정보 표시
    const weaponInfo = document.getElementById('currentWeaponInfo');
    if (!weaponInfo) {
        const info = document.createElement('div');
        info.id = 'currentWeaponInfo';
        info.style.cssText = `
            position: fixed;
            bottom: 120px;
            right: 30px;
            background: rgba(0, 0, 0, 0.8);
            padding: 15px;
            border-radius: 8px;
            z-index: 100;
            min-width: 200px;
        `;
        document.body.appendChild(info);
    }
    
    const info = document.getElementById('currentWeaponInfo');
    if (info && weaponData) {
        info.innerHTML = `
            <div style="font-size: 24px; margin-bottom: 5px;">${getWeaponIcon(weaponData.id)}</div>
            <div style="font-weight: 600; font-size: 14px; margin-bottom: 5px;">${weaponData.name}</div>
            <div style="font-size: 11px; color: var(--text-muted);">
                데미지: ${weaponData.damage} | 정확도: ${Math.round((weaponData.accuracy || 0.8) * 100)}%
            </div>
        `;
    }
}

function toggleWeaponSelect() {
    if (!weaponSelectPanel) {
        createAdvancedWeaponSelectUI();
    }
    
    if (weaponSelectPanel) {
        weaponSelectPanel.style.display = 
            weaponSelectPanel.style.display === 'none' ? 'block' : 'none';
    }
}

window.createAdvancedWeaponSelectUI = createAdvancedWeaponSelectUI;
window.showWeaponCategory = showWeaponCategory;
window.updateWeaponUI = updateWeaponUI;
window.toggleWeaponSelect = toggleWeaponSelect;

