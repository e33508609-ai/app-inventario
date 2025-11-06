import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Bienvenida from '../Screens/Bienvenida/Bienvenida';
import { Login } from '../Screens/Login/Login';
import { Home } from '../Screens/Home/Home';
import { MenuTab } from './MenuTab'; 
import { SafeAreaProvider } from 'react-native-safe-area-context';


const Stack = createNativeStackNavigator();

export const AppNavigator = () => {
  return (
    <SafeAreaProvider>
        <Stack.Navigator initialRouteName="Bienvenida">
          <Stack.Screen 
            name="Bienvenida" 
            component={Bienvenida} 
            options={{ headerShown: false }} 
          />
          <Stack.Screen 
            name="Login" 
            component={Login} 
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="MainApp" 
            component={MenuTab} 
            options={{ headerShown: false }}
          />
        </Stack.Navigator>
    </SafeAreaProvider>
  );
};