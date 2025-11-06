import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Alert
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { obtenerUsuario } from "../../../Servicios/Login/ObtenerUsuarioService";

export const Perfil = () => {
  const [usuarioData, setUsuarioData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();

  
  useEffect(() => {
    const cargarUsuario = async () => {
      try {
        const data = await obtenerUsuario();
        if (data) {
          setUsuarioData(data);
         
        } else {
         
        }
      } catch (error) {
        console.error("Error al cargar usuario:", error);
      } finally {
        setLoading(false);
      }
    };
    
    cargarUsuario();
  }, []);

 
  const handleLogout = async () => {
    Alert.alert(
      "Cerrar sesión",
      "¿Estás seguro de que deseas cerrar sesión?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Cerrar sesión",
          style: "destructive",
          onPress: async () => {
            try {
            
              await AsyncStorage.removeItem("usuarioData");
             
             
              navigation.reset({
                index: 0,
                routes: [{ name: "Login" }],
              });
              
            } catch (error) {
              console.error("❌ Error al cerrar sesión:", error);
             
              navigation.navigate("Login");
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Cargando perfil...</Text>
      </View>
    );
  }

  if (!usuarioData) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>No hay usuario logueado</Text>
        <TouchableOpacity 
          style={styles.loginButton}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.loginButtonText}>Ir al Login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Encabezado */}
      <View style={styles.header}>
        <Text style={styles.title}>👤 Perfil</Text>
        <Text style={styles.subtitle}>Información personal y ajustes</Text>
      </View>

      {/* Tarjeta de usuario */}
      <View style={styles.profileCard}>
        <Image
          source={{ uri: "https://cdn-icons-png.flaticon.com/512/847/847969.png" }}
          style={styles.avatar}
        />
        <Text style={styles.name}>{usuarioData.nombre}</Text>
        <Text style={styles.role}>{usuarioData.rol}</Text>
      </View>

      {/* Información del usuario */}
      <View style={styles.infoContainer}>
        <Text style={styles.sectionTitle}>Detalles</Text>

        <View style={styles.infoItem}>
          <Ionicons name="person-outline" size={20} color="#2563eb" />
          <Text style={styles.infoText}>{usuarioData.usuario}</Text>
        </View>

        <View style={styles.infoItem}>
          <Ionicons name="calendar-outline" size={20} color="#2563eb" />
          <Text style={styles.infoText}>
            Creado desde:{" "}
            {usuarioData?.fecha_creacion
              ? new Date(usuarioData.fecha_creacion.replace(" ", "T")).toLocaleDateString()
              : "Fecha desconocida"}
          </Text>
        </View>
      </View>

      {/* Botones de acción */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: "#dc2626" }]}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={18} color="#fff" />
          <Text style={styles.actionText}>Cerrar Sesión</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    padding: 16,
    paddingTop: 35,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#1e293b",
  },
  subtitle: {
    fontSize: 14,
    color: "#64748b",
    marginTop: 4,
  },
  profileCard: {
    backgroundColor: "#fff",
    alignItems: "center",
    paddingVertical: 24,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 20,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 12,
  },
  name: {
    fontSize: 20,
    fontWeight: "600",
    color: "#1e293b",
  },
  role: {
    fontSize: 14,
    color: "#64748b",
    marginTop: 2,
  },
  infoContainer: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 12,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    color: "#475569",
    marginLeft: 8,
  },
  actions: {
    gap: 12,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#2563eb",
    paddingVertical: 12,
    borderRadius: 12,
  },
  actionText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
    marginLeft: 6,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    padding: 20,
  },
  loadingText: {
    color: "#475569",
    fontSize: 16,
    marginBottom: 16,
  },
  loginButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  loginButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});

export default Perfil;