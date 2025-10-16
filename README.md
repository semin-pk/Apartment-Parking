# 아파트 내 외부차량 찾기 앱

아파트 주차장에서 미등록 차량을 관리하고 불법주차를 추적하는 모바일 앱입니다.

## 주요 기능

### 1. 번호판 인식
- 카메라를 통한 실시간 번호판 인식
- 갤러리에서 이미지 선택하여 번호판 인식
- 한국 자동차 번호판 형식 지원 (예: 12가3456)

### 2. 미등록 차량 관리
- 등록된 차량과 미등록 차량 구분
- 차량 등록/해제 기능
- 차량별 위반 횟수 추적

### 3. 불법주차 통계
- 일별/월별 차량 통계
- 시간대별 차량 분석
- 위반 차량 TOP 5
- 등록 현황 파이 차트

### 4. 데이터 관리
- 로컬 데이터 저장 (AsyncStorage)
- 데이터 내보내기/삭제 기능
- 설정 관리

## 기술 스택

- **React Native**: 크로스 플랫폼 모바일 앱 개발
- **Expo**: 개발 환경 및 빌드 도구
- **React Native Paper**: Material Design UI 컴포넌트
- **React Navigation**: 네비게이션 관리
- **AsyncStorage**: 로컬 데이터 저장
- **React Native Chart Kit**: 차트 및 통계 시각화

## 설치 및 실행

### 1. 의존성 설치
```bash
npm install
```

### 2. 앱 실행
```bash
# 개발 서버 시작
npm start

# Android에서 실행
npm run android

# iOS에서 실행
npm run ios

# 웹에서 실행
npm run web
```

## 앱 구조

```
src/
├── context/
│   └── VehicleContext.js      # 전역 상태 관리
├── screens/
│   ├── CameraScreen.js        # 번호판 인식 화면
│   ├── VehicleListScreen.js  # 차량 목록 화면
│   ├── StatisticsScreen.js    # 통계 화면
│   └── SettingsScreen.js     # 설정 화면
└── utils/
    └── ocrService.js         # OCR 서비스 (시뮬레이션)
```

## 주요 화면

### 1. 번호판 인식 (CameraScreen)
- 카메라 촬영 또는 갤러리 선택
- 실시간 번호판 인식
- 인식 결과 확인 및 저장

### 2. 차량 목록 (VehicleListScreen)
- 등록된/미등록 차량 목록
- 검색 및 필터링 기능
- 차량 등록/해제 관리

### 3. 통계 (StatisticsScreen)
- 일별/월별 차량 통계
- 시간대별 분석
- 위반 차량 순위
- 등록 현황 차트

### 4. 설정 (SettingsScreen)
- 알림 설정
- 데이터 관리
- 앱 정보

## 데이터 구조

### 차량 정보 (Vehicle)
```javascript
{
  id: string,
  licensePlate: string,
  imageUri: string,
  confidence: number,
  region: string,
  isRegistered: boolean,
  violationCount: number,
  timestamp: string
}
```

### 위반 기록 (Violation)
```javascript
{
  id: string,
  licensePlate: string,
  violationType: string,
  location: string,
  imageUri: string,
  severity: string,
  timestamp: string
}
```

## 주의사항

1. **OCR 기능**: 현재는 시뮬레이션된 OCR을 사용합니다. 실제 운영에서는 Google Vision API, AWS Textract 등의 실제 OCR 서비스를 연동해야 합니다.

2. **권한**: 카메라 및 갤러리 접근 권한이 필요합니다.

3. **데이터 저장**: 현재는 로컬 저장소를 사용합니다. 대용량 데이터나 다중 사용자 환경에서는 클라우드 데이터베이스를 고려해야 합니다.

## 향후 개선사항

- 실제 OCR API 연동
- 클라우드 데이터베이스 연동
- 푸시 알림 기능
- 관리자 대시보드
- 다국어 지원
