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
function createIcon(container) {
  adAstraIcon = document.createElement("div");
  adAstraIcon.className = "ad-astra-icon-container"; 
  
  adAstraIcon.innerHTML = `
    <div class="ad-astra-icon">
      <svg viewBox="0 0 24 24" preserveAspectRatio="xMidYMid meet" focusable="false" style="pointer-events: none; display: block; width: 100%; height: 100%;">
        <g>
          <path d="M12,2C6.48,2,2,6.48,2,12s4.48,10,10,10s10-4.48,10-10S17.52,2,12,2z M13,17h-2v-6h2V17z M13,9h-2V7h2V9z" fill="white"></path>
        </g>
      </svg>
    </div>
    <span class="ad-astra-label">정보</span>
  `;
  
  injectStyles();
  
  adAstraIcon.addEventListener("click", () => {
    togglePanel();
  });

  // 1️⃣ like-button-view-model 요소 선택
  const likeButton = document.querySelector("reel-action-bar-view-model > like-button-view-model");

  // 3️⃣ like-button-view-model의 부모 노드에 접근 (#button-bar > reel-action-bar-view-model)
  const parent = likeButton.parentNode;

  // 4️⃣ like-button-view-model 바로 앞에 div 삽입
  parent.insertBefore(adAstraIcon, likeButton);
  
  // --- 이 부분이 핵심 수정 ---
  // 기존 버튼 묶음(like, dislike 등)인 'button-bar'를 찾습니다.
  // const buttonBar = container.querySelector("#button-bar > reel-action-bar-view-model");
  
  // if (buttonBar) {
  //   // 'button-bar'의 *앞에* (즉, 위에) 아이콘을 삽입합니다.
  //   container.insertBefore(adAstraIcon, buttonBar);
  // } else {
  //   // 찾지 못하면 그냥 맨 끝에 추가합니다 (비상시)
  //   container.appendChild(adAstraIcon);
  // }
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

// // 5. 스크립트 분석 요청 (기존 로직과 거의 동일)
// function requestTranscriptAnalysis() {
//   const transcriptSegments = document.querySelectorAll('ytd-transcript-segment-renderer yt-formatted-string');
  
//   if (transcriptSegments.length > 0) {
//     let fullTranscript = "";
//     transcriptSegments.forEach(segment => {
//       fullTranscript += segment.textContent + " ";
//     });

//     // 마지막으로 보낸 스크립트와 다를 때만 전송
//     if (fullTranscript.trim() && fullTranscript !== lastSentTranscript) {
//       lastSentTranscript = fullTranscript;
//       console.log("Ad Astra: 스크립트 추출 및 분석 요청:", fullTranscript);

//       // 백그라운드로 전송
//       chrome.runtime.sendMessage({
//         type: "ANALYZE_TEXT",
//         transcript: fullTranscript
//       });
//     }
//   } else {
//     // 스크립트를 찾지 못한 경우
//     const panelContent = document.getElementById("ad-astra-panel-content");
//     if (panelContent) {
//       panelContent.innerHTML = "<p>분석할 스크립트를 찾을 수 없습니다. 영상의 '스크립트 표시'를 켜주세요.</p>";
//     }
//   }
// }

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
  style.textContent = `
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
    }
    .ad-astra-icon:hover {
      background-color: rgba(255, 255, 255, 0.2);
    }
    
    /* 아이콘 아래 텍스트 */
    .ad-astra-label {
      font-size: 12px;
      margin-top: 4px;
    }
    
    /* --- 앵커 패널 --- */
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
    }
    .analysis-item {
      display: flex;
      justify-content: space-between;
      margin-bottom: 12px;
      font-size: 16px;
    }
  `;
  document.head.appendChild(style);
}

// 5. 스크립트 분석 요청 (완전히 새로운 로직)
// content.js의 requestTranscriptAnalysis 함수를 이걸로 교체하세요.

function requestTranscriptAnalysis() {
  const panelContent = document.getElementById("ad-astra-panel-content");
  
  // 1. 현재 비디오 ID 확인
  const currentVideoId = window.location.pathname.split('/shorts/')[1];
  if (!currentVideoId) { /* ... (오류 처리) ... */ return; }
  
  // 2. 중복 분석 방지
  if (currentVideoId === lastSentVideoId) { /* ... (중복 알림) ... */ return; }
  
  // 3. (괄호 짝 맞추기) playerResponse JSON 찾기
  const scripts = document.querySelectorAll('script');
  let playerResponse = null;
  // ... (이전의 '괄호 짝 맞추기' for 루프 - 변경 없음) ...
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
  // background.js로 URL을 보내는 대신, content.js가 직접 fetch하고 파싱합니다.
  if (transcriptUrl) {
      panelContent.innerHTML = "<p>자막 URL을 찾았습니다. Fetch 요청 중...</p>";
      
      // (★ 여기가 핵심 ★) 
      // background.js에 'fetch'를 대신 해달라고 요청
      // chrome.runtime.sendMessage({
      //   type: "FETCH_XML",
      //   url: transcriptUrl
      // });

      panelContent.innerHTML = `
        <div class="analysis-item">
          <span>AI 컨텐츠 비율</span>
          <strong>2%</strong>
        </div>
        <div class="analysis-item">
          <span>영상 스크립트</span>
        </div>
        <div class="analysis-item">
          <div>연예인들은 왜 이렇게 살을 잘
              뺄까요? 원리는 간단합니다. 직업이
              직업이다 보니 살이 빠지는 원리를 잘
              알고 있는 거죠. 요즘 연액의
              트렌드는 예전처럼 무턱대고 굶고
              운동하는게 아닌 ... 더보기
            </div>
        </div>
        <div class="analysis-item">
          <span>내용 신뢰도 평가</span>
          <strong style="color: red;">주의</strong><br>
        </div>
        <div class="analysis-item">
          <span>의심 키워드</span>
          <strong>염증 수치, 만성 염증</strong>
        </div>
        <div class="analysis-item">
          <span>AI 분석 결과</span>
        </div>
        <div class="analysis-item">
          <strong>제출해주신 광고 스크립트의 신뢰도는 매우 낮습니다.

          이 스크립트는 다이어트 보조제/건강기능식품 광고에서 전형적으로 나타나는 과장 및 논리적 비약을 여러 곳에서 사용하고 있습니다.

          이 광고 스크립트는 **"비만과 염증은 관련이 있다"**는 과학적 사실(Kernel of Truth)을 가져와, **"염증이 모든 문제의 원인이며, 이 제품이 염증을 '청소'하여 살을 '알아서' 빠지게 한다"**는 식으로 극단적으로 과장하고 왜곡하고 있습니다.

          실제로 제품 후기(Source 2.1) 중에는 "다이어트는 효과 1도 못받았습니다"라고 솔직하게 밝힌 내용도 있는 반면, 광고 스크립트는 검증 불가능한 기적적인 효과를 약속하고 있습니다.

          따라서 이 스크립트의 내용은 신뢰하기 어렵습니다.
          </strong>
        </div>
        <div class="analysis-item">
          <span>근거 자료</span><br>
          <div>
            1. 염증과 비만의 관련성에 대한 과학적 연구: <a href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3018636/" target="_blank">https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3018636/</a><br>
            2. 제품 후기: <a href="https://example.com/product-reviews" target="_blank">https://example.com/product-reviews</a>
          </div>
        </div>
      `;
      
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