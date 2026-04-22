import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as SecureStore from 'expo-secure-store';

import LoginScreen from './src/screens/LoginScreen';
import RafflesScreen from './src/screens/RafflesScreen';
import CreateRaffleScreen from './src/screens/CreateRaffleScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import { ActivityIndicator, View } from 'react-native';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function HomeTabs({ setAuth }) {
  return (
    <Tab.Navigator
        screenOptions={{
            tabBarStyle: { backgroundColor: '#143d22', paddingBottom: 5 },
            tabBarActiveTintColor: '#d4af37',
            tabBarInactiveTintColor: '#8fb898',
            headerStyle: { backgroundColor: '#143d22' },
            headerTintColor: '#d4af37',
        }}
    >
      <Tab.Screen name="Mis Rifas">
          {props => <RafflesScreen {...props} setAuth={setAuth} />}
      </Tab.Screen>
      <Tab.Screen name="Crear Rifa" component={CreateRaffleScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkToken();
  }, []);

  const checkToken = async () => {
    try {
      const token = await SecureStore.getItemAsync('jwt_token');
      if (token) setIsAuthenticated(true);
    } catch (e) {
      console.log(e);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <View style={{flex: 1, backgroundColor: '#0b2413', justifyContent: 'center'}}>
        <ActivityIndicator size="large" color="#d4af37" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: '#143d22' }, headerTintColor: '#d4af37' }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Login" options={{ headerShown: false }}>
            {props => <LoginScreen {...props} setAuth={setIsAuthenticated} />}
          </Stack.Screen>
        ) : (
          <>
            <Stack.Screen name="Home" options={{ headerShown: false }}>
              {props => <HomeTabs {...props} setAuth={setIsAuthenticated} />}
            </Stack.Screen>
            <Stack.Screen name="Dashboard" component={DashboardScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
