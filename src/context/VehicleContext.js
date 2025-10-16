import React, { createContext, useContext, useReducer, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const VehicleContext = createContext();

const initialState = {
  vehicles: [],
  registeredVehicles: [],
  violations: [],
  loading: false,
  error: null,
};

const vehicleReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    
    case 'LOAD_VEHICLES':
      return { ...state, vehicles: action.payload, loading: false };
    
    case 'ADD_VEHICLE':
      const newVehicles = [...state.vehicles, action.payload];
      return { ...state, vehicles: newVehicles };
    
    case 'UPDATE_VEHICLE':
      const updatedVehicles = state.vehicles.map(vehicle =>
        vehicle.id === action.payload.id ? action.payload : vehicle
      );
      return { ...state, vehicles: updatedVehicles };
    
    case 'DELETE_VEHICLE':
      const filteredVehicles = state.vehicles.filter(
        vehicle => vehicle.id !== action.payload
      );
      return { ...state, vehicles: filteredVehicles };
    
    case 'ADD_VIOLATION':
      const newViolations = [...state.violations, action.payload];
      return { ...state, violations: newViolations };
    
    case 'LOAD_REGISTERED_VEHICLES':
      return { ...state, registeredVehicles: action.payload };
    
    case 'ADD_REGISTERED_VEHICLE':
      const newRegisteredVehicles = [...state.registeredVehicles, action.payload];
      return { ...state, registeredVehicles: newRegisteredVehicles };
    
    case 'REMOVE_REGISTERED_VEHICLE':
      const filteredRegisteredVehicles = state.registeredVehicles.filter(
        vehicle => vehicle.id !== action.payload
      );
      return { ...state, registeredVehicles: filteredRegisteredVehicles };
    
    default:
      return state;
  }
};

export const VehicleProvider = ({ children }) => {
  const [state, dispatch] = useReducer(vehicleReducer, initialState);

  // 데이터 로드
  useEffect(() => {
    loadData();
  }, []);

  // 데이터 저장
  useEffect(() => {
    saveData();
  }, [state.vehicles, state.registeredVehicles, state.violations]);

  const loadData = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      const [vehicles, registeredVehicles, violations] = await Promise.all([
        AsyncStorage.getItem('vehicles'),
        AsyncStorage.getItem('registeredVehicles'),
        AsyncStorage.getItem('violations'),
      ]);

      if (vehicles) {
        dispatch({ type: 'LOAD_VEHICLES', payload: JSON.parse(vehicles) });
      }
      
      if (registeredVehicles) {
        dispatch({ type: 'LOAD_REGISTERED_VEHICLES', payload: JSON.parse(registeredVehicles) });
      }
      
      if (violations) {
        dispatch({ type: 'LOAD_VIOLATIONS', payload: JSON.parse(violations) });
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  };

  const saveData = async () => {
    try {
      await Promise.all([
        AsyncStorage.setItem('vehicles', JSON.stringify(state.vehicles)),
        AsyncStorage.setItem('registeredVehicles', JSON.stringify(state.registeredVehicles)),
        AsyncStorage.setItem('violations', JSON.stringify(state.violations)),
      ]);
    } catch (error) {
      console.error('데이터 저장 실패:', error);
    }
  };

  const addVehicle = (vehicle) => {
    const newVehicle = {
      ...vehicle,
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
    };
    dispatch({ type: 'ADD_VEHICLE', payload: newVehicle });
    return newVehicle;
  };

  const updateVehicle = (vehicle) => {
    dispatch({ type: 'UPDATE_VEHICLE', payload: vehicle });
  };

  const deleteVehicle = (vehicleId) => {
    dispatch({ type: 'DELETE_VEHICLE', payload: vehicleId });
  };

  const addViolation = (violation) => {
    const newViolation = {
      ...violation,
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
    };
    dispatch({ type: 'ADD_VIOLATION', payload: newViolation });
    return newViolation;
  };

  const addRegisteredVehicle = (vehicle) => {
    const newVehicle = {
      ...vehicle,
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
    };
    dispatch({ type: 'ADD_REGISTERED_VEHICLE', payload: newVehicle });
    return newVehicle;
  };

  const removeRegisteredVehicle = (vehicleId) => {
    dispatch({ type: 'REMOVE_REGISTERED_VEHICLE', payload: vehicleId });
  };

  const isRegisteredVehicle = (licensePlate) => {
    return state.registeredVehicles.some(
      vehicle => vehicle.licensePlate === licensePlate
    );
  };

  const getVehicleViolations = (licensePlate) => {
    return state.violations.filter(
      violation => violation.licensePlate === licensePlate
    );
  };

  const getViolationCount = (licensePlate) => {
    return getVehicleViolations(licensePlate).length;
  };

  const value = {
    ...state,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    addViolation,
    addRegisteredVehicle,
    removeRegisteredVehicle,
    isRegisteredVehicle,
    getVehicleViolations,
    getViolationCount,
  };

  return (
    <VehicleContext.Provider value={value}>
      {children}
    </VehicleContext.Provider>
  );
};

export const useVehicle = () => {
  const context = useContext(VehicleContext);
  if (!context) {
    throw new Error('useVehicle must be used within a VehicleProvider');
  }
  return context;
};
