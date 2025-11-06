import AsyncStorage from '@react-native-async-storage/async-storage';

export const obtenerUsuario = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem('usuarioData');
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (e) {
    console.error('Error al leer datos del usuario:', e);
  }
};