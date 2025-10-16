import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  Image,
  TouchableOpacity,
  Text,
  ActivityIndicator,
} from 'react-native';
import { Button, Card, Title, Paragraph, Chip } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { useVehicle } from '../context/VehicleContext';
import { processImageWithOCR, selectImageFromGallery, validateLicensePlate } from '../utils/ocrService';

const CameraScreen = () => {
  const { addVehicle, addViolation, isRegisteredVehicle, getViolationCount } = useVehicle();
  const [loading, setLoading] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [ocrResult, setOcrResult] = useState(null);

  const handleCameraCapture = async () => {
    setLoading(true);
    try {
      const result = await processImageWithOCR();
      
      if (result.success) {
        setCapturedImage(result.imageUri);
        setOcrResult(result.ocrResult);
      } else {
        Alert.alert('오류', result.error);
      }
    } catch (error) {
      Alert.alert('오류', '카메라 촬영 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleGallerySelect = async () => {
    setLoading(true);
    try {
      const result = await selectImageFromGallery();
      
      if (result.success) {
        setCapturedImage(result.imageUri);
        setOcrResult(result.ocrResult);
      } else {
        Alert.alert('오류', result.error);
      }
    } catch (error) {
      Alert.alert('오류', '갤러리에서 이미지 선택 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveVehicle = () => {
    if (!ocrResult || !ocrResult.success) {
      Alert.alert('오류', '번호판을 인식할 수 없습니다.');
      return;
    }

    const licensePlate = ocrResult.licensePlate;
    
    if (!validateLicensePlate(licensePlate)) {
      Alert.alert('오류', '유효하지 않은 번호판 형식입니다.');
      return;
    }

    const isRegistered = isRegisteredVehicle(licensePlate);
    const violationCount = getViolationCount(licensePlate);

    // 차량 정보 저장
    const vehicleData = {
      licensePlate,
      imageUri: capturedImage,
      confidence: ocrResult.confidence,
      region: ocrResult.region,
      isRegistered,
      violationCount: violationCount + 1,
      timestamp: new Date().toISOString(),
    };

    addVehicle(vehicleData);

    // 미등록 차량인 경우 위반 기록 추가
    if (!isRegistered) {
      const violationData = {
        licensePlate,
        violationType: '미등록 차량 불법주차',
        location: '아파트 주차장',
        imageUri: capturedImage,
        severity: 'high',
      };
      addViolation(violationData);
    }

    Alert.alert(
      '저장 완료',
      `번호판: ${licensePlate}\n${isRegistered ? '등록된 차량' : '미등록 차량'}\n위반 횟수: ${violationCount + 1}회`,
      [
        {
          text: '확인',
          onPress: () => {
            setCapturedImage(null);
            setOcrResult(null);
          },
        },
      ]
    );
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setOcrResult(null);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Title>차량 번호판 인식</Title>
        <Paragraph>카메라로 번호판을 촬영하거나 갤러리에서 선택하세요</Paragraph>
      </View>

      {!capturedImage ? (
        <View style={styles.cameraSection}>
          <View style={styles.cameraPlaceholder}>
            <MaterialIcons name="camera-alt" size={80} color="#ccc" />
            <Text style={styles.placeholderText}>카메라로 번호판을 촬영하세요</Text>
          </View>
          
          <View style={styles.buttonContainer}>
            <Button
              mode="contained"
              onPress={handleCameraCapture}
              disabled={loading}
              style={styles.button}
              icon="camera"
            >
              {loading ? '처리 중...' : '카메라 촬영'}
            </Button>
            
            <Button
              mode="outlined"
              onPress={handleGallerySelect}
              disabled={loading}
              style={styles.button}
              icon="photo-library"
            >
              갤러리에서 선택
            </Button>
          </View>
        </View>
      ) : (
        <View style={styles.resultSection}>
          <Card style={styles.imageCard}>
            <Image source={{ uri: capturedImage }} style={styles.capturedImage} />
          </Card>

          {ocrResult && ocrResult.success && (
            <Card style={styles.resultCard}>
              <Card.Content>
                <Title>인식 결과</Title>
                <View style={styles.resultInfo}>
                  <Paragraph style={styles.licensePlate}>
                    번호판: {ocrResult.licensePlate}
                  </Paragraph>
                  <Paragraph>지역: {ocrResult.region}</Paragraph>
                  <Paragraph>신뢰도: {(ocrResult.confidence * 100).toFixed(1)}%</Paragraph>
                  
                  <View style={styles.statusContainer}>
                    {isRegisteredVehicle(ocrResult.licensePlate) ? (
                      <Chip icon="check-circle" style={styles.registeredChip}>
                        등록된 차량
                      </Chip>
                    ) : (
                      <Chip icon="warning" style={styles.unregisteredChip}>
                        미등록 차량
                      </Chip>
                    )}
                    
                    <Chip icon="error" style={styles.violationChip}>
                      위반 {getViolationCount(ocrResult.licensePlate) + 1}회
                    </Chip>
                  </View>
                </View>
              </Card.Content>
            </Card>
          )}

          <View style={styles.actionButtons}>
            <Button
              mode="contained"
              onPress={handleSaveVehicle}
              style={styles.saveButton}
              icon="save"
            >
              저장
            </Button>
            
            <Button
              mode="outlined"
              onPress={handleRetake}
              style={styles.retakeButton}
              icon="refresh"
            >
              다시 촬영
            </Button>
          </View>
        </View>
      )}

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#1976d2" />
          <Text style={styles.loadingText}>번호판을 인식하고 있습니다...</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  header: {
    marginBottom: 20,
  },
  cameraSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraPlaceholder: {
    width: '100%',
    height: 300,
    backgroundColor: '#fff',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderStyle: 'dashed',
  },
  placeholderText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  buttonContainer: {
    width: '100%',
    gap: 12,
  },
  button: {
    marginVertical: 5,
  },
  resultSection: {
    flex: 1,
  },
  imageCard: {
    marginBottom: 16,
  },
  capturedImage: {
    width: '100%',
    height: 250,
    borderRadius: 8,
  },
  resultCard: {
    marginBottom: 20,
  },
  resultInfo: {
    marginTop: 10,
  },
  licensePlate: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1976d2',
  },
  statusContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
    gap: 8,
  },
  registeredChip: {
    backgroundColor: '#4caf50',
  },
  unregisteredChip: {
    backgroundColor: '#f44336',
  },
  violationChip: {
    backgroundColor: '#ff9800',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  saveButton: {
    flex: 1,
  },
  retakeButton: {
    flex: 1,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: 'white',
    marginTop: 10,
    fontSize: 16,
  },
});

export default CameraScreen;
