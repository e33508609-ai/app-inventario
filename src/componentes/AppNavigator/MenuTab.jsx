import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import Home from '../Screens/Home/Home';
import Productos from '../Screens/Productos/Productos';
import { Movimientos } from '../Screens/Movimientos/Movimientos';
import { Perfil } from '../Screens/Perfil/Perfil';
import { Categoria } from '../Screens/Categoria/Categoria';



const Tab = createBottomTabNavigator();

export const MenuTab = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: '#3b82f6',
        tabBarInactiveTintColor: '#64748b',
        tabBarLabelStyle: styles.tabLabel,
        headerStyle: styles.header,
        headerTitleStyle: styles.headerTitle,
        headerTintColor: '#ffffff',
      }}
    >
      <Tab.Screen 
        name="Inicio" 
        component={Home}
        options={{
          headerShown: false,
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons 
              name={focused ? "home" : "home-outline"} 
              size={size} 
              color={color} 
            />
           
          ),
        }}
      />

      <Tab.Screen 
        name="Productos" 
        component={Productos}
        options={{
          headerShown: false,
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons 
              name={focused ? "list" : "list-outline"} 
              size={size} 
              color={color} 
            />
          ),
        }}
      />

      <Tab.Screen 
        name="Movimientos" 
        component={Movimientos}
        options={{
          headerShown: false,
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons 
              name={focused ? "repeat" : "repeat-outline"} 
              size={size} 
              color={color} 
            />
          ),
        }}
      />

      <Tab.Screen 
        name="Categorias" 
        component={Categoria}
        options={{
          headerShown: false,
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons 
              name={focused ? "layers" : "layers-outline"} 
              size={size} 
              color={color} 
            />
          ),
        }}
      />

      <Tab.Screen 
        name="Perfil" 
        component={Perfil}
        options={{
          headerShown: false,
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons 
              name={focused ? "people-circle" : "people-circle-outline"} 
              size={size} 
              color={color} 
            />
          ),
        }}
      />

    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    height: 60,
    paddingBottom: 8,
    paddingTop: 8,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  header: {
    backgroundColor: '#3b82f6',
  },
  headerTitle: {
    fontWeight: 'bold',
    fontSize: 18,
  },
});

export default MenuTab;