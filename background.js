// background.js
console.log("백그라운드 스크립트 시작됨");

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {

  if (message.type === "FETCH_XML") {
    console.log("Ad Astra: XML Fetch 요청 받음:", message.url);
    
    // (★ 여기가 핵심 수정 ★)
    // 요청 헤더에 'Referer'를 추가합니다.
    // 'sender.tab.url'은 메시지를 보낸 탭(유튜브 쇼츠)의 주소입니다.
    fetch(message.url, { 
      credentials: 'include',
      headers: {
        'Referer': sender.tab.url 
      }
    }) 
      .then(response => {
        if (response.status !== 200) {
          throw new Error(`HTTP 상태 코드: ${response.status}`);
        }
        return response.text();
      })
      .then(xmlText => {
        if (!xmlText || xmlText.length === 0) {
          // 오류 메시지를 조금 더 구체적으로 변경
          throw new Error("응답 본문이 비어있습니다. (Referer 헤더 문제일 수 있음)"); 
        }
        
        console.log("Ad Astra: XML 텍스트 확보, content.js로 전송. (길이:", xmlText.length, ")");
        chrome.tabs.sendMessage(sender.tab.id, {
          type: "XML_RESULT",
          xmlText: xmlText
        });
      })
      .catch(error => console.error('Ad Astra: XML Fetch 실패', error));

    return true; // 비동기 응답 대기
  }

  // 3. (기존 로직) content.js로부터 AI 분석 요청을 받음
  if (message.type === "ANALYZE_TEXT") {
    console.log("Ad Astra: 텍스트 받음, AI 서버로 전송:", message.transcript.substring(0, 50) + "...");

    fetch("http://127.0.0.1:5000/analyze", {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: message.transcript })
    })
    .then(response => response.json())
    .then(aiData => {
      console.log("Ad Astra: AI 서버 분석 결과:", aiData);
      chrome.tabs.sendMessage(sender.tab.id, {
        type: "ANALYSIS_RESULT",
        analysis: aiData
      });
    })
    .catch(error => console.error('Ad Astra: AI 서버 요청 오류:', error));

    return true; // 비동기 응답 대기
  }
});