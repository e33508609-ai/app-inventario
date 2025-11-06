import axios from "axios";

const API_URL = "http://192.168.100.12:3000";


export const ObtenerMovimientos = async (usuario_id) => {
  try {
    const response = await axios.get(`${API_URL}/movimientos/usuario/${usuario_id}`);
    return response.data; 
  }catch (error) {
        if (error.response) {
            throw new Error(error.response.data.error || "Error al obtener movimientos");
        } else {
            throw new Error("No se pudo conectar con el servidor");
        }
    }
};  
