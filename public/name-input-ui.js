// ==================== 이름 입력 UI 시스템 ====================

let nameInputModal = null;
let nameInputCallback = null;

function createNameInputModal() {
    // 기존 모달 제거
    if (nameInputModal) {
        nameInputModal.remove();
    }
    
    // 모달 생성
    nameInputModal = document.createElement('div');
    nameInputModal.id = 'nameInputModal';
    nameInputModal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.9);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 10000;
        font-family: 'Arial', sans-serif;
    `;
    
    const modalContent = document.createElement('div');
    modalContent.style.cssText = `
        background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
        padding: 40px;
        border-radius: 10px;
        border: 2px solid #555;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.8);
        text-align: center;
        min-width: 400px;
        max-width: 90%;
    `;
    
    const title = document.createElement('h2');
    title.textContent = '플레이어 이름 설정';
    title.style.cssText = `
        color: #fff;
        margin: 0 0 20px 0;
        font-size: 24px;
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8);
    `;
    
    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = '이름을 입력하세요 (최대 20자)';
    input.maxLength = 20;
    input.style.cssText = `
        width: 100%;
        padding: 15px;
        margin: 20px 0;
        font-size: 18px;
        background: rgba(0, 0, 0, 0.5);
        border: 2px solid #555;
        border-radius: 5px;
        color: #fff;
        outline: none;
        box-sizing: border-box;
    `;
    
    // 포커스 시 테두리 색상 변경
    input.addEventListener('focus', () => {
        input.style.borderColor = '#FF6B35';
    });
    input.addEventListener('blur', () => {
        input.style.borderColor = '#555';
    });
    
    // 엔터 키로 제출
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            submitName();
        }
    });
    
    const button = document.createElement('button');
    button.textContent = '입장';
    button.style.cssText = `
        width: 100%;
        padding: 15px;
        margin-top: 10px;
        font-size: 18px;
        font-weight: bold;
        background: linear-gradient(135deg, #FF6B35 0%, #F7931E 100%);
        border: none;
        border-radius: 5px;
        color: #fff;
        cursor: pointer;
        transition: all 0.3s;
    `;
    
    button.addEventListener('mouseenter', () => {
        button.style.transform = 'scale(1.05)';
        button.style.boxShadow = '0 5px 20px rgba(255, 107, 53, 0.5)';
    });
    button.addEventListener('mouseleave', () => {
        button.style.transform = 'scale(1)';
        button.style.boxShadow = 'none';
    });
    button.addEventListener('click', submitName);
    
    function submitName() {
        const name = input.value.trim();
        if (name.length === 0) {
            alert('이름을 입력해주세요!');
            input.focus();
            return;
        }
        
        if (name.length > 20) {
            alert('이름은 20자 이하여야 합니다!');
            input.focus();
            return;
        }
        
        // 콜백 호출
        if (nameInputCallback) {
            nameInputCallback(name);
        }
        
        // 모달 제거
        if (nameInputModal) {
            nameInputModal.remove();
            nameInputModal = null;
        }
    }
    
    modalContent.appendChild(title);
    modalContent.appendChild(input);
    modalContent.appendChild(button);
    nameInputModal.appendChild(modalContent);
    document.body.appendChild(nameInputModal);
    
    // 자동 포커스
    setTimeout(() => {
        input.focus();
    }, 100);
    
    // 기본값 설정 (localStorage에서 가져오기)
    const savedName = localStorage.getItem('playerName');
    if (savedName) {
        input.value = savedName;
    }
}

function showNameInput(callback) {
    nameInputCallback = callback;
    createNameInputModal();
}

// 전역으로 노출
if (typeof window !== 'undefined') {
    window.showNameInput = showNameInput;
    window.createNameInputModal = createNameInputModal;
}

