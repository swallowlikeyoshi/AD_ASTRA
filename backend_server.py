from random import random
from flask import Flask, request, jsonify
from flask_cors import CORS
import time

# Flask 앱 생성 및 CORS 설정
app = Flask(__name__)
CORS(app) # 모든 도메인에서의 요청을 허용 (로컬 테스트용)

# '/analyze' 주소로 POST 요청을 받음
@app.route('/analyze', methods=['POST'])
def analyze_text():
    # 확장 프로그램이 보낸 JSON 데이터 받기
    data = request.json
    received_text = data.get('text', '')

    # 터미널에 수신한 텍스트 일부를 출력 (테스트용)
    print("-" * 30)
    print(f"서버가 받은 스크립트: {received_text[:100]}...")
    print("-" * 30)

    # AI가 처리하는 것처럼 1초간 대기
    time.sleep(1) 

    # --- 여기가 가짜(Mock) 응답입니다 ---
    # 나중에 이 부분을 실제 AI API 호출로 바꾸면 됩니다.
    mock_response = {
        # 퍼센테이지를 랜덤으로 1~100 사이로 출력
        "ai_percent": int(random() * 100) + 1,
        "warning_level": "경고 (테스트)"
    }
    # 1 ~ 50 % 사이일 때는 '안심'으로 설정
    if mock_response["ai_percent"] <= 50:
        mock_response["warning_level"] = "안심 (테스트)"
    # 51 ~ 80 % 사이일 때는 '주의'로 설정
    elif 51 <= mock_response["ai_percent"] <= 80:
        mock_response["warning_level"] = "주의 (테스트)"
    
    # JSON 형태로 응답 반환
    return jsonify(mock_response)

# 서버 실행
if __name__ == '__main__':
    # port=5000으로 서버를 엽니다.
    app.run(debug=True, port=5000)