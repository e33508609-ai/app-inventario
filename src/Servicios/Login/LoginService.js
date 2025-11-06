import axios from "axios";

const API_URL = "http://192.168.100.12:3000";


export const loginUsuario = async (usuario, password) => {
  try {
    const response = await axios.post(`${API_URL}/login`, {
      usuario,
      password,
    });

    // Retorna los datos del usuario si el login fue exitoso
    return response.data;
  } catch (error) {
    // Manejo de errores comunes
    if (error.response) {
      throw new Error(error.response.data.error || "Error al iniciar sesión");
    } else {
      throw new Error("No se pudo conectar con el servidor");
    }
  }
};