import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  Alert,
  RefreshControl,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Chip,
  Button,
  Searchbar,
  FAB,
  Portal,
  Modal,
  TextInput,
} from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { useVehicle } from '../context/VehicleContext';

const VehicleListScreen = () => {
  const {
    vehicles,
    registeredVehicles,
    addRegisteredVehicle,
    removeRegisteredVehicle,
    isRegisteredVehicle,
    getViolationCount,
    loading,
  } = useVehicle();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, registered, unregistered
  const [showAddModal, setShowAddModal] = useState(false);
  const [newVehiclePlate, setNewVehiclePlate] = useState('');

  const filteredVehicles = vehicles.filter(vehicle => {
    const matchesSearch = vehicle.licensePlate.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType === 'all' || 
      (filterType === 'registered' && isRegisteredVehicle(vehicle.licensePlate)) ||
      (filterType === 'unregistered' && !isRegisteredVehicle(vehicle.licensePlate));
    
    return matchesSearch && matchesFilter;
  });

  const handleAddRegisteredVehicle = () => {
    if (!newVehiclePlate.trim()) {
      Alert.alert('오류', '번호판을 입력해주세요.');
      return;
    }

    const vehicleData = {
      licensePlate: newVehiclePlate.trim(),
      owner: '관리사무소 등록',
      contact: '',
      notes: '수동 등록',
    };

    addRegisteredVehicle(vehicleData);
    setNewVehiclePlate('');
    setShowAddModal(false);
    Alert.alert('성공', '차량이 등록되었습니다.');
  };

  const handleRemoveRegisteredVehicle = (vehicleId) => {
    Alert.alert(
      '등록 해제',
      '이 차량의 등록을 해제하시겠습니까?',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '해제',
          style: 'destructive',
          onPress: () => removeRegisteredVehicle(vehicleId),
        },
      ]
    );
  };

  const renderVehicleItem = ({ item }) => {
    const isRegistered = isRegisteredVehicle(item.licensePlate);
    const violationCount = getViolationCount(item.licensePlate);

    return (
      <Card style={styles.vehicleCard}>
        <Card.Content>
          <View style={styles.vehicleHeader}>
            <Title style={styles.licensePlate}>{item.licensePlate}</Title>
            <View style={styles.statusChips}>
              {isRegistered ? (
                <Chip icon="check-circle" style={styles.registeredChip}>
                  등록됨
                </Chip>
              ) : (
                <Chip icon="warning" style={styles.unregisteredChip}>
                  미등록
                </Chip>
              )}
              {violationCount > 0 && (
                <Chip icon="error" style={styles.violationChip}>
                  위반 {violationCount}회
                </Chip>
              )}
            </View>
          </View>
          
          <Paragraph style={styles.timestamp}>
            {new Date(item.timestamp).toLocaleString('ko-KR')}
          </Paragraph>
          
          {item.region && (
            <Paragraph style={styles.region}>지역: {item.region}</Paragraph>
          )}
          
          <Paragraph style={styles.confidence}>
            신뢰도: {(item.confidence * 100).toFixed(1)}%
          </Paragraph>
        </Card.Content>
      </Card>
    );
  };

  const renderRegisteredVehicleItem = ({ item }) => (
    <Card style={styles.registeredVehicleCard}>
      <Card.Content>
        <View style={styles.registeredVehicleHeader}>
          <Title style={styles.licensePlate}>{item.licensePlate}</Title>
          <Button
            mode="outlined"
            compact
            onPress={() => handleRemoveRegisteredVehicle(item.id)}
            style={styles.removeButton}
          >
            해제
          </Button>
        </View>
        <Paragraph>등록일: {new Date(item.timestamp).toLocaleString('ko-KR')}</Paragraph>
        {item.owner && <Paragraph>소유자: {item.owner}</Paragraph>}
        {item.notes && <Paragraph>비고: {item.notes}</Paragraph>}
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Searchbar
          placeholder="번호판 검색"
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchbar}
        />
        
        <View style={styles.filterButtons}>
          <Button
            mode={filterType === 'all' ? 'contained' : 'outlined'}
            onPress={() => setFilterType('all')}
            compact
          >
            전체
          </Button>
          <Button
            mode={filterType === 'registered' ? 'contained' : 'outlined'}
            onPress={() => setFilterType('registered')}
            compact
          >
            등록됨
          </Button>
          <Button
            mode={filterType === 'unregistered' ? 'contained' : 'outlined'}
            onPress={() => setFilterType('unregistered')}
            compact
          >
            미등록
          </Button>
        </View>
      </View>

      <FlatList
        data={filteredVehicles}
        renderItem={renderVehicleItem}
        keyExtractor={(item) => item.id}
        style={styles.vehicleList}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={() => {}} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialIcons name="directions-car" size={60} color="#ccc" />
            <Title style={styles.emptyTitle}>차량이 없습니다</Title>
            <Paragraph>카메라로 번호판을 촬영해보세요</Paragraph>
          </View>
        }
      />

      <FAB
        style={styles.fab}
        icon="add"
        onPress={() => setShowAddModal(true)}
        label="차량 등록"
      />

      <Portal>
        <Modal
          visible={showAddModal}
          onDismiss={() => setShowAddModal(false)}
          contentContainerStyle={styles.modalContainer}
        >
          <Title>차량 등록</Title>
          <TextInput
            label="번호판"
            value={newVehiclePlate}
            onChangeText={setNewVehiclePlate}
            style={styles.input}
            placeholder="예: 12가3456"
          />
          <View style={styles.modalButtons}>
            <Button
              mode="outlined"
              onPress={() => setShowAddModal(false)}
              style={styles.modalButton}
            >
              취소
            </Button>
            <Button
              mode="contained"
              onPress={handleAddRegisteredVehicle}
              style={styles.modalButton}
            >
              등록
            </Button>
          </View>
        </Modal>
      </Portal>
    </View>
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
  searchbar: {
    marginBottom: 12,
  },
  filterButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  vehicleList: {
    flex: 1,
    padding: 16,
  },
  vehicleCard: {
    marginBottom: 12,
    elevation: 2,
  },
  vehicleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  licensePlate: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1976d2',
  },
  statusChips: {
    flexDirection: 'row',
    gap: 4,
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
  timestamp: {
    fontSize: 12,
    color: '#666',
  },
  region: {
    fontSize: 14,
    color: '#333',
  },
  confidence: {
    fontSize: 14,
    color: '#666',
  },
  registeredVehicleCard: {
    marginBottom: 12,
    backgroundColor: '#e8f5e8',
    elevation: 2,
  },
  registeredVehicleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  removeButton: {
    borderColor: '#f44336',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    marginTop: 16,
    color: '#666',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
  modalContainer: {
    backgroundColor: 'white',
    padding: 20,
    margin: 20,
    borderRadius: 8,
  },
  input: {
    marginVertical: 12,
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

export default VehicleListScreen;
