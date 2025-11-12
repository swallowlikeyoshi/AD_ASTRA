// content.js (v2: 앵커 패널 버전)

console.log("Ad Astra 콘텐츠 스크립트(v2) 로드됨.");

let adAstraIcon = null;
let adAstraPanel = null;
// (중요!) lastSentTranscript 변수를 lastSentVideoId로 변경
let lastSentVideoId = null; // 이미 분석한 영상인지 확인용
let panelInitialized = false; // 패널이 초기화되었는지 여부

// 1. 페이지를 감시하며 쇼츠 UI가 로드되었는지 확인
const observer = new MutationObserver((mutations, obs) => {
  // 쇼츠의 우측 버튼 영역을 찾습니다. (이 부분을 수정!)
  const buttonsContainer = document.querySelector("reel-action-bar-view-model");
  adAstraIcon = document.querySelector(".ad-astra-icon-container");
  
  if (buttonsContainer && !adAstraIcon) {
    console.log("Ad Astra: 버튼 영역 찾음, 아이콘 주입 시도.");
    createIcon(buttonsContainer);
    createPanel();
    panelInitialized = true;
  }
});

// 유튜브 전체 페이지의 변화를 감지 시작
observer.observe(document.body, {
  childList: true,
  subtree: true
});


// 2. '정보 아이콘' 생성 및 주입
// 2. '정보 아이콘' 생성 및 주입
function createIcon(container) {
  adAstraIcon = document.createElement("div");
  adAstraIcon.className = "ad-astra-icon-container"; 
  
  adAstraIcon.innerHTML = `
    <div class="ad-astra-icon">
      <svg viewBox="0 0 24 24" preserveAspectRatio="xMidYMid meet" focusable="false" style="pointer-events: none; display: block; width: 100%; height: 100%;">
        <g>
          <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" fill="white"></path>
        </g>
      </svg>
    </div>
    <span class="ad-astra-label">정보</span>
  `;
  
  injectStyles();
  
  adAstraIcon.addEventListener("click", () => {
    togglePanel();
  });

  const likeButton = document.querySelector("reel-action-bar-view-model > like-button-view-model");
  const parent = likeButton.parentNode;
  parent.insertBefore(adAstraIcon, likeButton);
}

// 3. '앵커 패널' 생성
function createPanel() {
  adAstraPanel = document.createElement("div");
  adAstraPanel.id = "ad-astra-panel";
  
  // 패널 초기 내용
  adAstraPanel.innerHTML = `
    <div class="ad-astra-panel-header">
      <h3>🚀 애드 아스트라 분석</h3>
      <button id="ad-astra-close-btn">X</button>
    </div>
    <div id="ad-astra-panel-content">
      <p>스크립트를 분석 중입니다...</p>
    </div>
  `;
  
  // 쇼츠 플레이어의 부모에 패널을 추가합니다.
  const shortsContainer = document.querySelector("ytd-shorts");
  if (shortsContainer) {
    shortsContainer.appendChild(adAstraPanel);
  } else {
    document.body.appendChild(adAstraPanel);
  }
  
  // 닫기 버튼 이벤트
  document.getElementById("ad-astra-close-btn").addEventListener("click", () => {
    togglePanel(false); // 강제로 닫기
  });
}

// 4. 패널 열기/닫기 및 데이터 요청
function togglePanel(forceOpen = null) {
  if (!adAstraPanel) return;

  const isOpen = adAstraPanel.classList.contains("active");
  
  // 강제 열기/닫기 또는 토글
  if (forceOpen === true || (forceOpen === null && !isOpen)) {
    // --- 패널 열기 ---
    adAstraPanel.classList.add("active");
    
    // (중요) 패널이 열릴 때 스크립트를 가져와 API에 요청합니다.
    requestTranscriptAnalysis();
    
  } else if (forceOpen === false || (forceOpen === null && isOpen)) {
    // --- 패널 닫기 ---
    adAstraPanel.classList.remove("active");
  }
}

// 6. 백그라운드로부터 AI 분석 결과 수신 (기존 로직)
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "ANALYSIS_RESULT") {
    console.log("Ad Astra: AI 분석 결과 수신:", message.analysis);
    
    // 결과를 패널에 표시
    const panelContent = document.getElementById("ad-astra-panel-content");
    if (panelContent) {
      panelContent.innerHTML = `
        <div class="analysis-item">
          <span>AI 컨텐츠 비율</span>
          <strong>${message.analysis.ai_percent || 'N/A'}%</strong>
        </div>
        <div class="analysis-item">
          <span>내용 신뢰도 평가</span>
          <strong style="color: red;">${message.analysis.warning_level || '데이터 없음'}</strong>
        </div>
        <p class="analysis-source">분석 소스: Ad Astra (Test)</p>
      `;
    }
  }
});

// 7. 아이콘과 패널을 위한 CSS 주입
function injectStyles() {
  const style = document.createElement('style');
  // (수정) CSS 전체를 새로운 디자인에 맞게 교체
  style.textContent = `
    /* --- 1. 아이콘 --- */
    
    /* 아이콘 컨테이너 (유튜브 버튼과 유사하게) */
    .ad-astra-icon-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      margin-bottom: 20px;
      color: white;
    }
    
    /* 아이콘 원형 배경 */
    .ad-astra-icon {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background-color: rgba(255, 255, 255, 0.1);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 12px;
      box-sizing: border-box; /* 패딩 포함 크기 고정 */
      transition: background-color 0.2s ease;

      /* (추가) 2-2. 넛지 애니메이션 */
      animation: ad-astra-pulse 2s infinite cubic-bezier(0.66, 0, 0, 1);
    }
    
    /* (추가) 2-2. 넛지 키프레임 (주황색) */
    @keyframes ad-astra-pulse {
      0% {
        box-shadow: 0 0 0 0px rgba(255, 165, 0, 0.7);
        transform: scale(1);
      }
      70% {
        box-shadow: 0 0 0 10px rgba(255, 165, 0, 0);
        transform: scale(1.1);
      }
      100% {
        box-shadow: 0 0 0 0px rgba(255, 165, 0, 0);
        transform: scale(1);
      }
    }

    .ad-astra-icon-container:hover .ad-astra-icon {
      background-color: rgba(255, 255, 255, 0.2);
      animation-play-state: paused; /* 호버 시 애니메이션 중지 */
      transform: scale(1.1); /* 호버 시 살짝 커짐 */
    }
    
    /* 아이콘 아래 텍스트 */
    .ad-astra-label {
      font-size: 12px;
      margin-top: 4px;
    }
    
    /* --- 2. 앵커 패널 --- */
    #ad-astra-panel {
      position: absolute; /* ytd-shorts 기준 */
      top: 0;
      right: 0;
      width: 400px; /* 댓글창과 유사한 너비 */
      height: 100%;
      background-color: #0F0F0F; /* 유튜브 다크모드 배경 */
      color: white;
      border-left: 1px solid #303030;
      z-index: 9999;
      display: flex; /* (추가) 헤더/컨텐츠 분리 */
      flex-direction: column;
      
      /* 숨기기 (오른쪽 밖으로) */
      transform: translateX(100%);
      transition: transform 0.3s ease-in-out;
    }
    
    /* 패널 활성화 (보이기) */
    #ad-astra-panel.active {
      transform: translateX(0%);
    }
    
    .ad-astra-panel-header {
      padding: 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #303030;
      flex-shrink: 0; /* (추가) 높이 고정 */
    }
    .ad-astra-panel-header h3 {
      margin: 0;
      font-size: 18px;
    }
    #ad-astra-close-btn {
      background: none;
      border: none;
      color: white;
      font-size: 20px;
      cursor: pointer;
    }
    
    #ad-astra-panel-content {
      padding: 16px;
      font-size: 14px;
      overflow-y: auto; /* (추가) 컨텐츠가 길면 스크롤 */
      flex-grow: 1; /* (추가) 남은 공간 모두 차지 */
      display: flex; /* (추가) */
      flex-direction: column; /* (추가) */
      gap: 12px; /* (추가) 정보 블록 사이의 간격 */
    }
    
    /* (★신규★) 1-1. 정보 블록 (카드 UI) */
    .ad-astra-info-block {
      background-color: #272727; /* 유튜브 다크모드 툴팁 배경 */
      border-radius: 12px;
      padding: 14px 16px;
    }

    /* (★신규★) 1-1. 정보 블록 - 제목 */
    .ad-astra-info-title {
      font-size: 13px;
      color: #AAAAAA; /* 유튜브 비활성 텍스트 색상 */
      margin: 0 0 8px 0;
      font-weight: 500;
    }
    
    /* (★신규★) 1-1. 정보 블록 - 내용 */
    .ad-astra-info-content {
      font-size: 15px;
      line-height: 1.5;
    }
    .ad-astra-info-content strong {
      font-weight: 600;
    }
    .ad-astra-info-content p {
      margin: 0; /* 단락 기본 마진 제거 */
    }

    /* (★신규★) '주의' 등급 스타일 */
    .ad-astra-warning {
      color: #FF6B6B; /* 부드러운 빨간색 */
      font-weight: 700 !important;
    }

    /* (★신규★) 링크 스타일 */
    .ad-astra-links {
      padding-left: 20px;
      margin: 0;
    }
    .ad-astra-links li {
      margin-bottom: 8px;
    }
    .ad-astra-links li:last-child {
      margin-bottom: 0;
    }
    .ad-astra-info-content a {
      color: #3EA6FF; /* 유튜브 링크 색상 */
      text-decoration: none;
    }
    .ad-astra-info-content a:hover {
      text-decoration: underline;
    }
    
    /* (★수정★) 1-2. '더보기' (Collapsible) CSS */
    .collapsible {
      position: relative; /* 그라데이션을 위해 relative 유지 */
      max-height: 80px; /* (조절 가능) 축약 시 최대 높이 */
      overflow: hidden;
      transition: max-height 0.3s ease-out;
    }
    
    /* (★수정★) 그라데이션은 .collapsible에 그대로 유지 */
    .collapsible:not(.expanded)::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 30px;
      background: linear-gradient(to bottom, transparent, #272727);
      pointer-events: none; /* 그라데이션이 버튼 클릭 방해하지 않도록 */
    }

    /* (★수정★) 1-2. 펼쳐진 상태 */
    .collapsible.expanded {
      max-height: 1000px; /* (충분히 큰 값) */
      transition: max-height 0.5s ease-in;
    }
    
    /* (★수정★) 1-2. '더보기' 버튼 스타일 */
    .ad-astra-read-more {
      background: none;
      border: none;
      color: #AAAAAA;
      cursor: pointer;
      font-size: 14px;
      font-weight: bold;
      padding: 4px 0 0 0;
      margin-top: 4px; /* 잘린 텍스트와 버튼 사이의 간격 */
    }
    
    .ad-astra-read-more:hover {
      color: #FFFFFF;
    }
  `;
  document.head.appendChild(style);
}

// 5. 스크립트 분석 요청 (완전히 새로운 로직)
function requestTranscriptAnalysis() {
  const panelContent = document.getElementById("ad-astra-panel-content");
  
  // 1. 현재 비디오 ID 확인
  const currentVideoId = window.location.pathname.split('/shorts/')[1];
  if (!currentVideoId) { /* ... (오류 처리) ... */ return; }
  
  // 2. 중복 분석 방지
  if (currentVideoId === lastSentVideoId) { /* ... (중복 알림) ... */ return; }
  
  // 3. (괄호 짝 맞추기) playerResponse JSON 찾기
  // ... (이 부분은 기존 코드와 동일하게 유지) ...
  const scripts = document.querySelectorAll('script');
  let playerResponse = null;
  for (const script of scripts) {
    const scriptText = script.textContent;
    const startStr = 'var ytInitialPlayerResponse = ';
    const startIndex = scriptText.indexOf(startStr);
    if (startIndex !== -1) {
      try {
        const braceIndex = scriptText.indexOf('{', startIndex);
        if (braceIndex === -1) continue;
        let braceCount = 1;
        let currentIndex = braceIndex + 1;
        while (currentIndex < scriptText.length) {
          if (scriptText[currentIndex] === '{') braceCount++;
          else if (scriptText[currentIndex] === '}') braceCount--;
          if (braceCount === 0) {
            const jsonText = scriptText.substring(braceIndex, currentIndex + 1);
            playerResponse = JSON.parse(jsonText);
            break;
          }
          currentIndex++;
        }
      } catch (e) { console.error("Ad Astra: JSON 파싱 실패", e); }
    }
    if (playerResponse) break;
  }
  
  // 4. (이하 동일) playerResponse에서 자막 URL 추출
  if (!playerResponse) { /* ... (오류 처리) ... */ return; }
  let captionTracks = playerResponse?.captions?.playerCaptionsTracklistRenderer?.captionTracks;
  if (!captionTracks || captionTracks.length === 0) { /* ... (오류 처리) ... */ return; }

  let transcriptUrl = null;
  const koreanCaption = captionTracks.find(track => track.languageCode === 'ko');
  const autoCaption = captionTracks.find(track => track.kind === 'asr');
  if (koreanCaption) transcriptUrl = koreanCaption.baseUrl;
  else if (autoCaption) transcriptUrl = autoCaption.baseUrl;

  console.log("Ad Astra: 선택된 자막 URL:", transcriptUrl);
  
  // 5. (★ 여기가 핵심 ★) 
  if (transcriptUrl) {
      panelContent.innerHTML = "<p>자막 URL을 찾았습니다. Fetch 요청 중...</p>";
      
      // (★ 핵심 수정 1: HTML 구조 변경 ★)
      // .collapsible 클래스를 텍스트 단락(<p>)만 감싸도록 수정하고,
      // <button>은 .ad-astra-info-content 바로 아래로 이동시킵니다.
      panelContent.innerHTML = `
        <div class="ad-astra-info-block">
          <h4 class="ad-astra-info-title">AI 컨텐츠 비율</h4>
          <div class="ad-astra-info-content">
            <strong>2%</strong>
          </div>
        </div>

        <div class="ad-astra-info-block">
          <h4 class="ad-astra-info-title">영상 스크립트</h4>
          <div class="ad-astra-info-content">
            <div class="collapsible">
              <p>연예인들은 왜 이렇게 살을 잘 뺄까요? 원리는 간단합니다. 직업이 직업이다 보니 살이 빠지는 원리를 잘 알고 있는 거죠. 요즘 연액의 트렌드는 예전처럼 무턱대고 굶고 운동하는게 아닌 어쩌구 저쩌구 긴 텍스트가 여기에 들어갑니다. 이 부분은 자동으로 축약됩니다.</p>
            </div>
            <button class="ad-astra-read-more">...더보기</button>
          </div>
        </div>

        <div class="ad-astra-info-block">
          <h4 class="ad-astra-info-title">내용 신뢰도 평가</h4>
          <div class="ad-astra-info-content">
            <strong class="ad-astra-warning">주의</strong>
          </div>
        </div>
        
        <div class="ad-astra-info-block">
          <h4 class="ad-astra-info-title">의심 키워드</h4>
          <div class="ad-astra-info-content">
            <strong>염증 수치, 만성 염증</strong>
          </div>
        </div>

        <div class="ad-astra-info-block">
          <h4 class="ad-astra-info-title">AI 분석 결과</h4>
          <div class="ad-astra-info-content">
            <div class="collapsible">
              <p>제출해주신 광고 스크립트의 신뢰도는 매우 낮습니다. 이 스크립트는 다이어트 보조제/건강기능식품 광고에서 전형적으로 나타나는 과장 및 논리적 비약을 여러 곳에서 사용하고 있습니다. (중략...) 따라서 이 스크립트의 내용은 신뢰하기 어렵습니다.</p>
            </div>
            <button class="ad-astra-read-more">...더보기</button>
          </div>
        </div>
        
        <div class="ad-astra-info-block">
          <h4 class="ad-astra-info-title">근거 자료</h4>
          <div class="ad-astra-info-content">
            <ol class="ad-astra-links">
              <li>염증과 비만의 관련성에 대한 과학적 연구: <a href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3018636/" target="_blank">PMC3018636</a></li>
              <li>제품 후기: <a href="https://example.com/product-reviews" target="_blank">example.com/product-reviews</a></li>
            </ol>
          </div>
        </div>
      `;
      
      // (★ 핵심 수정 2: JS 이벤트 리스너 로직 변경 ★)
      panelContent.querySelectorAll('.ad-astra-read-more').forEach(button => {
        button.addEventListener('click', () => {
          // 1. 버튼의 부모인 .ad-astra-info-content를 찾습니다.
          const contentBlock = button.closest('.ad-astra-info-content');
          // 2. 그 안에서 .collapsible 요소를 찾습니다. (이전: button.closest('.collapsible'))
          const collapsible = contentBlock.querySelector('.collapsible');
          
          if (collapsible) {
            // 'expanded' 클래스를 토글합니다.
            const isExpanded = collapsible.classList.toggle('expanded');
            // 버튼 텍스트를 변경합니다.
            button.textContent = isExpanded ? '접기' : '...더보기';
          }
        });
      });
      
      // (성공/실패 여부와 관계없이 ID는 저장 - 중복 요청 방지)
      lastSentVideoId = currentVideoId; 

    } else {
      panelContent.innerHTML = "<p>안내: 분석 가능한 한국어 또는 자동 자막이 없습니다.</p>";
    }
}

// 6. 백그라운드로부터의 응답 리스너 (수정)
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {

  // A. (새로운 로직) background.js가 fetch한 XML 텍스트를 받음
  if (message.type === "XML_RESULT") {
    console.log("Ad Astra: XML 텍스트 받음, 파싱 시작...");
    
    const panelContent = document.getElementById("ad-astra-panel-content");
    panelContent.innerHTML = "<p>자막 파싱 중...</p>";

    try {
      // content.js에서 DOMParser를 사용해 파싱
      let fullTranscript = "";
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(message.xmlText, "text/xml");
      const textNodes = xmlDoc.getElementsByTagName('text');
      for (const node of textNodes) {
        fullTranscript += node.textContent + " ";
      }

      // 파싱된 텍스트를 background.js로 보내 AI 분석 요청
      chrome.runtime.sendMessage({
        type: "ANALYZE_TEXT",
        transcript: fullTranscript
      });

    } catch (e) {
      console.error("Ad Astra: XML 파싱 실패", e);
      panelContent.innerHTML = "<p>오류: XML 파싱에 실패했습니다.</p>";
    }
  }

  // B. (기존 로직) AI 서버의 최종 분석 결과를 받음
  if (message.type === "ANALYSIS_RESULT") {
    console.log("Ad Astra: AI 분석 결과 수신:", message.analysis);
    
    // 결과를 패널에 표시
    const panelContent = document.getElementById("ad-astra-panel-content");
    if (panelContent) {
      // ... (패널에 결과 표시하는 innerHTML 코드) ...
      panelContent.innerHTML = `
        <div class="analysis-item">
          <span>AI 컨텐츠 비율</span>
          <strong>${message.analysis.ai_percent || 'N/A'}%</strong>
        </div>
        <div class="analysis-item">
          <span>내용 신뢰도 평가</span>
          <strong style="color: red;">${message.analysis.warning_level || '데이터 없음'}</strong>
        </div>
      `;
    }
  }
});