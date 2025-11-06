import axios from "axios";

const API_URL = "http://192.168.100.12:3000";
export const CrearMovimiento = async (movimiento) => {
  try {
    const response = await axios.post(`${API_URL}/movimientos`, movimiento);
    return response.data;
  } catch (error) {
    if (error.response) {
            throw new Error(error.response.data.error || "Error al agregar movimiento");
        } else {
            throw new Error("No se pudo conectar con el servidor");
        }
    }
};
