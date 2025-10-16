import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Switch,
  Button,
  List,
  Divider,
  Portal,
  Modal,
  TextInput,
} from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { useVehicle } from '../context/VehicleContext';

const SettingsScreen = () => {
  const { vehicles, violations, registeredVehicles } = useVehicle();
  const [notifications, setNotifications] = useState(true);
  const [autoSave, setAutoSave] = useState(true);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showClearDataModal, setShowClearDataModal] = useState(false);

  const handleExportData = () => {
    const exportData = {
      vehicles,
      violations,
      registeredVehicles,
      exportDate: new Date().toISOString(),
      version: '1.0.0',
    };

    // 실제 구현에서는 파일로 저장하거나 클라우드에 업로드
    Alert.alert(
      '데이터 내보내기',
      `총 ${vehicles.length}대의 차량, ${violations.length}건의 위반 기록이 내보내기 준비되었습니다.`,
      [
        { text: '취소', style: 'cancel' },
        { text: '내보내기', onPress: () => console.log('Export data:', exportData) },
      ]
    );
    setShowExportModal(false);
  };

  const handleClearData = () => {
    Alert.alert(
      '데이터 삭제',
      '모든 데이터를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '삭제',
          style: 'destructive',
          onPress: () => {
            // 실제 구현에서는 데이터 삭제 로직
            console.log('Clear all data');
            setShowClearDataModal(false);
          },
        },
      ]
    );
  };

  const handleResetSettings = () => {
    Alert.alert(
      '설정 초기화',
      '모든 설정을 기본값으로 초기화하시겠습니까?',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '초기화',
          onPress: () => {
            setNotifications(true);
            setAutoSave(true);
            Alert.alert('완료', '설정이 초기화되었습니다.');
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Title>설정</Title>
        <Paragraph>앱 설정 및 데이터 관리</Paragraph>
      </View>

      {/* 알림 설정 */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>알림 설정</Title>
          <List.Item
            title="위반 알림"
            description="미등록 차량 감지 시 알림"
            left={() => <MaterialIcons name="notifications" size={24} color="#1976d2" />}
            right={() => (
              <Switch
                value={notifications}
                onValueChange={setNotifications}
              />
            )}
          />
          <List.Item
            title="자동 저장"
            description="차량 정보 자동 저장"
            left={() => <MaterialIcons name="save" size={24} color="#1976d2" />}
            right={() => (
              <Switch
                value={autoSave}
                onValueChange={setAutoSave}
              />
            )}
          />
        </Card.Content>
      </Card>

      {/* 데이터 관리 */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>데이터 관리</Title>
          <List.Item
            title="데이터 내보내기"
            description="차량 및 위반 기록을 파일로 저장"
            left={() => <MaterialIcons name="file-download" size={24} color="#4caf50" />}
            right={() => <MaterialIcons name="chevron-right" size={24} color="#666" />}
            onPress={() => setShowExportModal(true)}
          />
          <Divider />
          <List.Item
            title="데이터 삭제"
            description="모든 데이터 삭제"
            left={() => <MaterialIcons name="delete" size={24} color="#f44336" />}
            right={() => <MaterialIcons name="chevron-right" size={24} color="#666" />}
            onPress={() => setShowClearDataModal(true)}
          />
        </Card.Content>
      </Card>

      {/* 앱 정보 */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>앱 정보</Title>
          <List.Item
            title="버전"
            description="1.0.0"
            left={() => <MaterialIcons name="info" size={24} color="#1976d2" />}
          />
          <List.Item
            title="개발자"
            description="아파트 차량 관리 시스템"
            left={() => <MaterialIcons name="person" size={24} color="#1976d2" />}
          />
        </Card.Content>
      </Card>

      {/* 통계 정보 */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>데이터 통계</Title>
          <List.Item
            title="총 차량 수"
            description={`${vehicles.length}대`}
            left={() => <MaterialIcons name="directions-car" size={24} color="#1976d2" />}
          />
          <List.Item
            title="등록된 차량"
            description={`${registeredVehicles.length}대`}
            left={() => <MaterialIcons name="check-circle" size={24} color="#4caf50" />}
          />
          <List.Item
            title="위반 기록"
            description={`${violations.length}건`}
            left={() => <MaterialIcons name="error" size={24} color="#ff9800" />}
          />
        </Card.Content>
      </Card>

      {/* 설정 초기화 */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>기타</Title>
          <Button
            mode="outlined"
            onPress={handleResetSettings}
            style={styles.resetButton}
            icon="refresh"
          >
            설정 초기화
          </Button>
        </Card.Content>
      </Card>

      {/* 데이터 내보내기 모달 */}
      <Portal>
        <Modal
          visible={showExportModal}
          onDismiss={() => setShowExportModal(false)}
          contentContainerStyle={styles.modalContainer}
        >
          <Title>데이터 내보내기</Title>
          <Paragraph style={styles.modalDescription}>
            차량 정보와 위반 기록을 JSON 파일로 내보냅니다.
          </Paragraph>
          <View style={styles.modalButtons}>
            <Button
              mode="outlined"
              onPress={() => setShowExportModal(false)}
              style={styles.modalButton}
            >
              취소
            </Button>
            <Button
              mode="contained"
              onPress={handleExportData}
              style={styles.modalButton}
            >
              내보내기
            </Button>
          </View>
        </Modal>
      </Portal>

      {/* 데이터 삭제 모달 */}
      <Portal>
        <Modal
          visible={showClearDataModal}
          onDismiss={() => setShowClearDataModal(false)}
          contentContainerStyle={styles.modalContainer}
        >
          <Title>데이터 삭제</Title>
          <Paragraph style={styles.modalDescription}>
            모든 차량 정보, 위반 기록, 등록된 차량 정보가 삭제됩니다.
            이 작업은 되돌릴 수 없습니다.
          </Paragraph>
          <View style={styles.modalButtons}>
            <Button
              mode="outlined"
              onPress={() => setShowClearDataModal(false)}
              style={styles.modalButton}
            >
              취소
            </Button>
            <Button
              mode="contained"
              buttonColor="#f44336"
              onPress={handleClearData}
              style={styles.modalButton}
            >
              삭제
            </Button>
          </View>
        </Modal>
      </Portal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 16,
    elevation: 2,
  },
  card: {
    margin: 16,
    marginTop: 8,
    elevation: 2,
  },
  resetButton: {
    marginTop: 8,
  },
  modalContainer: {
    backgroundColor: 'white',
    padding: 20,
    margin: 20,
    borderRadius: 8,
  },
  modalDescription: {
    marginVertical: 16,
    color: '#666',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 16,
  },
  modalButton: {
    flex: 1,
  },
});

export default SettingsScreen;
