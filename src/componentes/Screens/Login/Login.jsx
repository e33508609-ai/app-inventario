import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  StyleSheet, 
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Keyboard,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BackButton from '../../Buttons/BackButton';
import { useNavigation } from '@react-navigation/native';
import { loginUsuario } from '../../../Servicios/Login/LoginService';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const Login = () => {
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigation = useNavigation();


  useEffect(() => {
    const limpiarSesionAnterior = async () => {
      try {
       
        await AsyncStorage.removeItem('usuarioData');
       
      } catch (error) {
        console.error('Error limpiando sesión:', error);
      }
    };
    
    limpiarSesionAnterior();
  }, []);

  const handleLogin = async () => {
    if (!usuario || !password) {
      Alert.alert('Campos vacíos', 'Por favor completa todos los campos');
      return;
    }

    setIsLoading(true);
    try {
     
      
  
      const data = await loginUsuario(usuario, password);
      

   
      if (!data || !data.usuario || !data.id_usuario) {
        throw new Error('Datos de usuario incompletos');
      }

    
      await AsyncStorage.setItem('usuarioData', JSON.stringify(data));
     

      Alert.alert('Bienvenido', `¡Hola ${data.nombre}!`);

   
      navigation.reset({
        index: 0,
        routes: [{ name: 'MainApp' }],
      });

    } catch (error) {
      console.error('❌ Error en login:', error);
      setPassword('');
      Alert.alert('Error', error.message || 'No se pudo iniciar sesión');
    } finally {
      setIsLoading(false);
    }
  };

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  return (
    <TouchableWithoutFeedback onPress={dismissKeyboard}>
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardAvoiding}
        >
          {/* Header */}
          <View style={styles.header}>
            <BackButton color="#3b82f6" style={styles.backButton} />
          </View>

          {/* Contenido principal */}
          <View style={styles.content}>
            {/* Logo */}
            <View style={styles.logoContainer}>
              <Text style={styles.logo}>📦</Text>
              <Text style={styles.logoText}>InventoryPro</Text>
            </View>

            {/* Formulario de login */}
            <View style={styles.form}>
              <Text style={styles.formTitle}>Iniciar Sesión</Text>

              {/* Campo de Usuario */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Usuario</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ingresa tu usuario"
                  placeholderTextColor="#94a3b8"
                  value={usuario}
                  onChangeText={(text) => setUsuario(text.trim())}
                  autoCapitalize="none"
                  editable={!isLoading}
                />
              </View>

              {/* Campo de Contraseña */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Contraseña</Text>
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor="#94a3b8"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  autoCapitalize="none"
                  editable={!isLoading}
                />
              </View>

              {/* Botón de login */}
              <TouchableOpacity 
                style={[
                  styles.loginButton,
                  isLoading && styles.loginButtonDisabled
                ]}
                onPress={handleLogin}
                disabled={isLoading}
              >
                <Text style={styles.loginButtonText}>
                  {isLoading ? 'Ingresando...' : 'Ingresar'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
};

// Tus estilos se mantienen igual
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  keyboardAvoiding: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  backButton: {
    alignSelf: 'flex-start',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    fontSize: 64,
    marginBottom: 8,
  },
  logoText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  form: {
    width: '100%',
  },
  formTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 24,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f8fafc',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    fontSize: 16,
    color: '#1e293b',
  },
  loginButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  loginButtonDisabled: {
    backgroundColor: '#9ca3af',
    shadowOpacity: 0,
  },
  loginButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});