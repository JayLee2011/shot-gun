// ==================== CS 스타일 UI 시스템 ====================

let csUI = {
    roundTimer: null,
    moneyDisplay: null,
    buyMenu: null,
    roundInfo: null,
    bombTimer: null,
    killFeed: null,
    spectatorHUD: null,
    defuseProgress: null
};

// CS UI 초기화
function initCSUI() {
    createCSUI();
    setupCSEvents();
}

function createCSUI() {
    const ui = document.getElementById('ui');
    if (!ui) return;
    
    // 라운드 타이머
    csUI.roundTimer = document.createElement('div');
    csUI.roundTimer.id = 'csRoundTimer';
    csUI.roundTimer.className = 'cs-timer';
    csUI.roundTimer.innerHTML = '01:55';
    csUI.roundTimer.setAttribute('data-texture', 'metal_rough');
    document.body.appendChild(csUI.roundTimer);
    
    // 돈 표시
    csUI.moneyDisplay = document.createElement('div');
    csUI.moneyDisplay.id = 'csMoney';
    csUI.moneyDisplay.className = 'cs-money';
    csUI.moneyDisplay.innerHTML = '$0';
    csUI.moneyDisplay.setAttribute('data-texture', 'metal_brushed');
    document.body.appendChild(csUI.moneyDisplay);
    
    // 라운드 정보
    csUI.roundInfo = document.createElement('div');
    csUI.roundInfo.id = 'csRoundInfo';
    csUI.roundInfo.className = 'cs-round-info';
    document.body.appendChild(csUI.roundInfo);
    
    // 폭탄 타이머
    csUI.bombTimer = document.createElement('div');
    csUI.bombTimer.id = 'csBombTimer';
    csUI.bombTimer.className = 'cs-bomb-timer';
    csUI.bombTimer.style.display = 'none';
    document.body.appendChild(csUI.bombTimer);
    
    // 해체 진행 바
    csUI.defuseProgress = document.createElement('div');
    csUI.defuseProgress.id = 'csDefuseProgress';
    csUI.defuseProgress.className = 'cs-defuse-progress';
    csUI.defuseProgress.style.display = 'none';
    document.body.appendChild(csUI.defuseProgress);
    
    // 킬 피드 (기존 것 개선)
    csUI.killFeed = document.createElement('div');
    csUI.killFeed.id = 'csKillFeed';
    csUI.killFeed.className = 'cs-kill-feed';
    document.body.appendChild(csUI.killFeed);
    
    // 관전 HUD
    csUI.spectatorHUD = document.createElement('div');
    csUI.spectatorHUD.id = 'csSpectatorHUD';
    csUI.spectatorHUD.className = 'cs-spectator-hud';
    csUI.spectatorHUD.style.display = 'none';
    document.body.appendChild(csUI.spectatorHUD);
    
    // 구매 메뉴
    createBuyMenu();
}

function createBuyMenu() {
    csUI.buyMenu = document.createElement('div');
    csUI.buyMenu.id = 'csBuyMenu';
    csUI.buyMenu.className = 'cs-buy-menu';
    csUI.buyMenu.style.display = 'none';
    csUI.buyMenu.setAttribute('data-texture', 'metal_rough');
    
    const menuContent = document.createElement('div');
    menuContent.className = 'cs-buy-menu-content';
    
    // 무기 카테고리
    const categories = [
        { name: '권총', items: ['GLOCK', 'USP', 'P250', 'DESERT_EAGLE', 'FIVE_SEVEN', 'TEC9'] },
        { name: '기관단총', items: ['MAC10', 'MP5', 'MP7', 'P90', 'UMP45'] },
        { name: '돌격소총', items: ['AK47', 'M4A1', 'FAMAS', 'GALIL', 'AUG'] },
        { name: '저격총', items: ['AWP', 'SCOUT', 'G3SG1'] },
        { name: '산탄총', items: ['NOVA', 'XM1014', 'MAG7'] },
        { name: '경기관총', items: ['M249', 'NEGEV'] },
        { name: '장비', items: ['KEVLAR', 'KEVLAR_HELMET', 'DEFUSE_KIT', 'HE_GRENADE', 'FLASHBANG', 'SMOKE_GRENADE'] }
    ];
    
    categories.forEach(category => {
        const categoryDiv = document.createElement('div');
        categoryDiv.className = 'cs-buy-category';
        
        const categoryTitle = document.createElement('h3');
        categoryTitle.textContent = category.name;
        categoryDiv.appendChild(categoryTitle);
        
        const itemsGrid = document.createElement('div');
        itemsGrid.className = 'cs-buy-items';
        
        category.items.forEach(itemName => {
            const itemButton = document.createElement('button');
            itemButton.className = 'cs-buy-item';
            itemButton.dataset.item = itemName;
            
            const price = getItemPrice(itemName);
            itemButton.innerHTML = `
                <div class="cs-buy-item-name">${itemName}</div>
                <div class="cs-buy-item-price">$${price}</div>
            `;
            
            itemButton.addEventListener('click', () => {
                if (socket) {
                    socket.emit('buyWeapon', itemName);
                }
            });
            
            itemsGrid.appendChild(itemButton);
        });
        
        categoryDiv.appendChild(itemsGrid);
        menuContent.appendChild(categoryDiv);
    });
    
    csUI.buyMenu.appendChild(menuContent);
    document.body.appendChild(csUI.buyMenu);
}

function getItemPrice(itemName) {
    const prices = {
        'GLOCK': 200, 'USP': 200, 'P250': 300, 'DESERT_EAGLE': 700,
        'FIVE_SEVEN': 500, 'TEC9': 500, 'MAC10': 1050, 'MP5': 1500,
        'MP7': 1700, 'P90': 2350, 'UMP45': 1200, 'AK47': 2700,
        'M4A1': 3100, 'FAMAS': 2250, 'GALIL': 1800, 'AUG': 3300,
        'AWP': 4750, 'SCOUT': 1700, 'G3SG1': 5000, 'NOVA': 1200,
        'XM1014': 2000, 'MAG7': 1300, 'M249': 5200, 'NEGEV': 5700,
        'KEVLAR': 650, 'KEVLAR_HELMET': 1000, 'DEFUSE_KIT': 400,
        'HE_GRENADE': 300, 'FLASHBANG': 200, 'SMOKE_GRENADE': 300
    };
    return prices[itemName] || 0;
}

// CS 이벤트 설정
function setupCSEvents() {
    // B 키로 구매 메뉴 토글
    document.addEventListener('keydown', (e) => {
        if (e.code === 'KeyB') {
            if (csUI.buyMenu) {
                const isVisible = csUI.buyMenu.style.display !== 'none';
                csUI.buyMenu.style.display = isVisible ? 'none' : 'block';
                
                // 포인터 락 해제
                if (!isVisible && document.pointerLockElement) {
                    document.exitPointerLock();
                }
            }
        }
    });
    
    // ESC로 구매 메뉴 닫기
    document.addEventListener('keydown', (e) => {
        if (e.code === 'Escape' && csUI.buyMenu) {
            csUI.buyMenu.style.display = 'none';
        }
    });
}

// 라운드 타이머 업데이트
function updateRoundTimer(timeLeft) {
    if (!csUI.roundTimer) return;
    
    const minutes = Math.floor(timeLeft / 60);
    const seconds = Math.floor(timeLeft % 60);
    const timeStr = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    csUI.roundTimer.textContent = timeStr;
    
    // 10초 이하면 빨간색
    if (timeLeft <= 10) {
        csUI.roundTimer.classList.add('urgent');
    } else {
        csUI.roundTimer.classList.remove('urgent');
    }
}

// 돈 업데이트
function updateMoney(money) {
    if (!csUI.moneyDisplay) return;
    csUI.moneyDisplay.textContent = `$${money}`;
}

// 라운드 정보 업데이트
function updateRoundInfo(data) {
    if (!csUI.roundInfo) return;
    
    const tScore = data.scores?.terrorists || 0;
    const ctScore = data.scores?.counter_terrorists || 0;
    const round = data.round || 1;
    
    csUI.roundInfo.innerHTML = `
        <div class="cs-team-score cs-t-score">${tScore}</div>
        <div class="cs-round-number">라운드 ${round}</div>
        <div class="cs-team-score cs-ct-score">${ctScore}</div>
    `;
}

// 폭탄 타이머 업데이트
function updateBombTimer(timeLeft) {
    if (!csUI.bombTimer) return;
    
    if (timeLeft <= 0) {
        csUI.bombTimer.style.display = 'none';
        return;
    }
    
    csUI.bombTimer.style.display = 'block';
    const seconds = (timeLeft / 1000).toFixed(1);
    csUI.bombTimer.textContent = `C4: ${seconds}s`;
    csUI.bombTimer.style.color = timeLeft < 10000 ? '#ff0000' : '#00ff00';
}

// 해체 진행 바 업데이트
function updateDefuseProgress(progress, hasKit) {
    if (!csUI.defuseProgress) return;
    
    if (progress <= 0) {
        csUI.defuseProgress.style.display = 'none';
        return;
    }
    
    csUI.defuseProgress.style.display = 'block';
    csUI.defuseProgress.innerHTML = `
        <div class="cs-defuse-text">해체 중... ${(progress * 100).toFixed(0)}%</div>
        <div class="cs-defuse-bar">
            <div class="cs-defuse-fill" style="width: ${progress * 100}%"></div>
        </div>
        ${hasKit ? '<div class="cs-defuse-kit">키트 사용 중</div>' : ''}
    `;
}

// 킬 피드 업데이트
function addKillFeedEntry(data) {
    if (!csUI.killFeed) return;
    
    const entry = document.createElement('div');
    entry.className = `cs-kill-entry ${data.headshot ? 'headshot' : ''}`;
    
    const killerTeam = getPlayerTeam(data.killerId);
    const victimTeam = getPlayerTeam(data.victimId);
    
    entry.innerHTML = `
        <span class="cs-killer cs-team-${killerTeam}">${data.killer}</span>
        ${data.headshot ? '<span class="cs-headshot-icon">💀</span>' : ''}
        <span class="cs-victim cs-team-${victimTeam}">${data.victim}</span>
        <span class="cs-weapon">${data.weapon}</span>
    `;
    
    csUI.killFeed.insertBefore(entry, csUI.killFeed.firstChild);
    
    // 최대 5개까지만 표시
    while (csUI.killFeed.children.length > 5) {
        csUI.killFeed.removeChild(csUI.killFeed.lastChild);
    }
    
    // 5초 후 제거
    setTimeout(() => {
        if (entry.parentNode) {
            entry.classList.add('fade-out');
            setTimeout(() => entry.remove(), 500);
        }
    }, 5000);
}

function getPlayerTeam(playerId) {
    // 전역 players 객체에서 팀 정보 가져오기
    if (typeof players !== 'undefined' && players[playerId]) {
        return players[playerId].team === 'terrorists' ? 't' : 'ct';
    }
    return 'unknown';
}

// 관전 모드 활성화
function enableSpectatorMode(targetPlayerId) {
    if (!csUI.spectatorHUD) return;
    
    csUI.spectatorHUD.style.display = 'block';
    
    const targetPlayer = players[targetPlayerId];
    if (targetPlayer) {
        csUI.spectatorHUD.innerHTML = `
            <div class="cs-spectator-info">
                관전 중: ${targetPlayer.name || targetPlayerId}
                <div class="cs-spectator-stats">
                    K: ${targetPlayer.kills || 0} | D: ${targetPlayer.deaths || 0}
                </div>
            </div>
        `;
    }
}

// 관전 모드 비활성화
function disableSpectatorMode() {
    if (!csUI.spectatorHUD) return;
    csUI.spectatorHUD.style.display = 'none';
}

// 구매 성공/실패 알림
function showBuyResult(success, item, reason) {
    const message = document.createElement('div');
    message.className = success ? 'cs-buy-success' : 'cs-buy-failed';
    message.textContent = success ? `구매 완료: ${item}` : `구매 실패: ${reason}`;
    message.style.position = 'fixed';
    message.style.top = '50%';
    message.style.left = '50%';
    message.style.transform = 'translate(-50%, -50%)';
    message.style.padding = '20px 40px';
    message.style.background = success ? 'rgba(0, 255, 0, 0.9)' : 'rgba(255, 0, 0, 0.9)';
    message.style.color = '#fff';
    message.style.borderRadius = '8px';
    message.style.zIndex = '10000';
    message.style.fontSize = '24px';
    message.style.fontWeight = 'bold';
    
    document.body.appendChild(message);
    
    setTimeout(() => {
        message.classList.add('fade-out');
        setTimeout(() => message.remove(), 500);
    }, 2000);
}

// 전역으로 내보내기
window.initCSUI = initCSUI;
window.updateRoundTimer = updateRoundTimer;
window.updateMoney = updateMoney;
window.updateRoundInfo = updateRoundInfo;
window.updateBombTimer = updateBombTimer;
window.updateDefuseProgress = updateDefuseProgress;
window.addKillFeedEntry = addKillFeedEntry;
window.enableSpectatorMode = enableSpectatorMode;
window.disableSpectatorMode = disableSpectatorMode;
window.showBuyResult = showBuyResult;

