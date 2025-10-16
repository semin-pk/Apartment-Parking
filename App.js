import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Provider as PaperProvider } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
import { MaterialIcons } from '@expo/vector-icons';

import CameraScreen from './src/screens/CameraScreen';
import VehicleListScreen from './src/screens/VehicleListScreen';
import StatisticsScreen from './src/screens/StatisticsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { VehicleProvider } from './src/context/VehicleContext';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <PaperProvider>
      <VehicleProvider>
        <NavigationContainer>
          <StatusBar style="auto" />
          <Tab.Navigator
            screenOptions={({ route }) => ({
              tabBarIcon: ({ focused, color, size }) => {
                let iconName;

                if (route.name === 'Camera') {
                  iconName = 'camera-alt';
                } else if (route.name === 'VehicleList') {
                  iconName = 'directions-car';
                } else if (route.name === 'Statistics') {
                  iconName = 'bar-chart';
                } else if (route.name === 'Settings') {
                  iconName = 'settings';
                }

                return <MaterialIcons name={iconName} size={size} color={color} />;
              },
              tabBarActiveTintColor: '#1976d2',
              tabBarInactiveTintColor: 'gray',
            })}
          >
            <Tab.Screen 
              name="Camera" 
              component={CameraScreen} 
              options={{ title: '번호판 인식' }}
            />
            <Tab.Screen 
              name="VehicleList" 
              component={VehicleListScreen} 
              options={{ title: '차량 목록' }}
            />
            <Tab.Screen 
              name="Statistics" 
              component={StatisticsScreen} 
              options={{ title: '통계' }}
            />
            <Tab.Screen 
              name="Settings" 
              component={SettingsScreen} 
              options={{ title: '설정' }}
            />
          </Tab.Navigator>
        </NavigationContainer>
      </VehicleProvider>
    </PaperProvider>
  );
}
