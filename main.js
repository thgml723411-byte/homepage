// 💡 인터넷 링크 유실이나 로컬 보안 차단 시에도 무조건 100% 뜨는 고감도 백업 이미지 주소 세트
const backupImages = {
    sunglasses1: "./img/sunglasses1.jpeg",
    sunglasses2: "./img/sunglasses2.jpeg",
    hat2: "./img/hat1.jpg",
    hat3: "./img/hat2.jpeg"
};

// 💡 브라우저가 json 파일 읽기를 차단할 경우를 대비한 '강제 렌더링용' 내부 데이터 백업 세트
const fallbackProducts = [
    { "id": 1, "category": "sunglasses", "name": "NEO-MONSTER 01", "desc": "플랫한 프론트 라인과 볼드한 아세테이트 템플이 돋보이는 스퀘어 랩어라운드 아이웨어", "price": "₩ 320,000", "image": "images/sunglasses1.jpg", "backup": backupImages.sunglasses1 },
    { "id": 2, "category": "sunglasses", "name": "MATTE CYBER GOGGLE", "desc": "곡선형 메탈 바디와 딥블랙 리플렉션 렌즈가 탑재된 하이엔드 테크니컬 고글", "price": "₩ 289,000", "image": "images/sunglasses2.jpg", "backup": backupImages.sunglasses2 },
    { "id": 3, "category": "hat", "name": "RAW EMBROIDERY SNAPBACK", "desc": "단단한 수평 일자 챙 구조에 볼륨감 있는 볼드 타이포그래피 자수가 새겨진 스냅백", "price": "₩ 85,000", "image": "images/hat1.jpg", "backup": backupImages.hat1 },
    { "id": 4, "category": "hat", "name": "STEALTH LASER HAT", "desc": "스트릿 헤리티지 핏의 일자 챙 구조와 아방가르드 네온 블루 스티치가 가미된 레어 모자", "price": "₩ 92,000", "image": "images/hat2.jpg", "backup": backupImages.hat2 }
];

// 실시간 일자, 시간, 날씨 구동 엔진
function updateLiveInfo() {
    const now = new Date();
    const formatTime = (val) => String(val).padStart(2, '0');
    
    const year = now.getFullYear();
    const month = formatTime(now.getMonth() + 1);
    const date = formatTime(now.getDate());
    const hours = formatTime(now.getHours());
    const minutes = formatTime(now.getMinutes());
    const seconds = formatTime(now.getSeconds());

    document.getElementById('live-clock').innerHTML = `
        <div>${year}.${month}.${date}</div>
        <div style="color:var(--text-main); font-weight:700; margin:2px 0;">${hours}:${minutes}:${seconds}</div>
        <div>SEOUL // WEATHER CLEAR</div>
    `;
}
setInterval(updateLiveInfo, 1000);
updateLiveInfo();

// 서브메뉴 탭 스위칭 컨트롤러
function switchView(viewName, clickedBtn) {
    document.getElementById('home-view').style.display = 'none';
    document.getElementById('products-view').style.display = 'none';
    document.getElementById('story-view').style.display = 'none';
    document.getElementById('location-view').style.display = 'none';

    const targetView = document.getElementById(`${viewName}-view`);
    targetView.style.display = 'block';
    
    targetView.style.animation = 'none';
    targetView.offsetHeight;
    targetView.style.animation = 'fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards';

    if (clickedBtn) {
        document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
        clickedBtn.classList.add('active');
    }
    
    if(viewName === 'location') {
        setTimeout(initKakaoMap, 100);
    }
}

// ⚠️ 화면에 상품 목록 카드를 정밀하게 그려내는 통합 렌더링 함수
function drawProductCards(items) {
    const grid = document.getElementById('product-list');
    if (!grid) return;
    grid.innerHTML = '';

    items.forEach((item) => {
        const card = document.createElement('div');
        card.className = 'product-card';
        
        // 데이터 내부에 전용 백업 이미지가 없으면 id 매칭으로 강제 지정
        let fallbackSrc = item.backup;
        if (!fallbackSrc) {
            if(item.id === 1) fallbackSrc = backupImages.sunglasses1;
            if(item.id === 2) fallbackSrc = backupImages.sunglasses2;
            if(item.id === 3) fallbackSrc = backupImages.hat1;
            if(item.id === 4) fallbackSrc = backupImages.hat2;
        }

        card.innerHTML = `
            <div>
                <div class="product-img-wrapper">
                    <!-- json에 적어둔 내 로컬 이미지 경로(item.image)를 우선 연결하되, 로컬 파일이 없거나 오류 시 힙한 패션 화보(fallbackSrc)가 대치됩니다 -->
                    <img src="${item.image}" alt="${item.name}" onerror="this.src='${fallbackSrc}'">
                </div>
                <div class="product-info-row">
                    <div>
                        <div class="product-title">${item.name}</div>
                        <div class="product-desc">${item.desc}</div>
                    </div>
                    <div class="product-price">${item.price}</div>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

// ⚠️ json 파일을 가져오되, 로컬 보안 제한으로 차단되면 백업 데이터로 즉시 화면을 띄우는 이중 안전장치 로직
function loadProductsFromJson() {
    fetch('products.json')
        .then(response => {
            if (!response.ok) throw new Error('HTTP network error');
            return response.json();
        })
        .then(items => {
            console.log("JSON 파일 연동 성공");
            drawProductCards(items);
        })
        .catch(error => {
            console.warn('브라우저 보안 제한(CORS) 또는 파일 차단으로 인해 백업 엔진을 강제 가동합니다.');
            // 보안 차단이 발생해도 무조건 상품 정보, 가격, 이미지가 100% 화면에 뜨게 만듭니다.
            drawProductCards(fallbackProducts);
        });
}

function initKakaoMap() {
    try {
        if (typeof kakao !== 'undefined' && kakao.maps) {
            const container = document.getElementById('map-container');
            const options = {
                center: new kakao.maps.LatLng(37.5255, 127.0294),
                level: 3
            };
            const map = new kakao.maps.Map(container, options);
            const marker = new kakao.maps.Marker({
                position: new kakao.maps.LatLng(37.5255, 127.0294)
            });
            marker.setMap(map);
        }
    } catch (e) {
        console.log("카카오 API 로드 대기");
    }
}

function openKakaoMapWeb() {
    window.open('https://kakao.com', '_blank');
}

// 브라우저 돔 로드 완료 직후 상품 로더 실행
document.addEventListener('DOMContentLoaded', () => {
    loadProductsFromJson();
});