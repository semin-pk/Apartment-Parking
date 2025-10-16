import * as ImagePicker from 'expo-image-picker';

// 간단한 OCR 시뮬레이션 함수
// 실제 구현에서는 Google Vision API, AWS Textract, 또는 다른 OCR 서비스를 사용해야 합니다
export const recognizeLicensePlate = async (imageUri) => {
  try {
    // 실제 OCR 서비스 호출 시뮬레이션
    // 여기서는 간단한 패턴 매칭을 사용합니다
    
    // 한국 자동차 번호판 패턴 (예: 12가3456, 123가4567 등)
    const koreanLicensePlatePattern = /^[0-9]{2,3}[가-힣][0-9]{4}$/;
    
    // 시뮬레이션을 위한 랜덤 번호판 생성
    const regions = ['서울', '부산', '대구', '인천', '광주', '대전', '울산', '세종'];
    const regionCodes = ['가', '나', '다', '라', '마', '바', '사', '아'];
    
    const randomRegion = regionCodes[Math.floor(Math.random() * regionCodes.length)];
    const randomNumbers = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
    const randomPrefix = Math.floor(Math.random() * 999).toString().padStart(2, '0');
    
    const simulatedPlate = `${randomPrefix}${randomRegion}${randomNumbers}`;
    
    // 실제로는 이미지에서 텍스트를 추출하는 로직이 들어갑니다
    return {
      success: true,
      licensePlate: simulatedPlate,
      confidence: Math.random() * 0.3 + 0.7, // 70-100% 신뢰도
      region: regions[Math.floor(Math.random() * regions.length)],
    };
  } catch (error) {
    console.error('OCR 인식 실패:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// 이미지 선택 및 OCR 처리
export const processImageWithOCR = async () => {
  try {
    // 카메라 권한 요청
    const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
    if (!cameraPermission.granted) {
      throw new Error('카메라 권한이 필요합니다.');
    }

    // 이미지 선택 옵션
    const options = {
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    };

    // 카메라로 사진 촬영
    const result = await ImagePicker.launchCameraAsync(options);
    
    if (!result.canceled && result.assets[0]) {
      const imageUri = result.assets[0].uri;
      const ocrResult = await recognizeLicensePlate(imageUri);
      
      return {
        success: true,
        imageUri,
        ocrResult,
      };
    } else {
      return {
        success: false,
        error: '사진 촬영이 취소되었습니다.',
      };
    }
  } catch (error) {
    console.error('이미지 처리 실패:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// 갤러리에서 이미지 선택
export const selectImageFromGallery = async () => {
  try {
    // 갤러리 권한 요청
    const galleryPermission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!galleryPermission.granted) {
      throw new Error('갤러리 권한이 필요합니다.');
    }

    const options = {
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    };

    const result = await ImagePicker.launchImageLibraryAsync(options);
    
    if (!result.canceled && result.assets[0]) {
      const imageUri = result.assets[0].uri;
      const ocrResult = await recognizeLicensePlate(imageUri);
      
      return {
        success: true,
        imageUri,
        ocrResult,
      };
    } else {
      return {
        success: false,
        error: '이미지 선택이 취소되었습니다.',
      };
    }
  } catch (error) {
    console.error('갤러리 이미지 처리 실패:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// 번호판 유효성 검사
export const validateLicensePlate = (licensePlate) => {
  if (!licensePlate) return false;
  
  // 한국 자동차 번호판 패턴 검사
  const koreanPattern = /^[0-9]{2,3}[가-힣][0-9]{4}$/;
  return koreanPattern.test(licensePlate);
};

// 번호판 형식 정리
export const formatLicensePlate = (licensePlate) => {
  if (!licensePlate) return '';
  
  // 공백 제거 및 대문자 변환
  return licensePlate.replace(/\s/g, '').toUpperCase();
};
