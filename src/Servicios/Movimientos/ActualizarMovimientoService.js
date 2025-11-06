import axios from "axios";

const API_URL = "http://192.168.100.12:3000";
export const ActualizarMovimiento = async (id, movimiento) => {
  try {
    const res = await axios.put(`${API_URL}/${id}`, movimiento, {
      headers: { "Content-Type": "application/json" },
    });
    return res.data;
  } catch (error) {
    console.error("❌ Error en ActualizarMovimiento:", error.response?.data || error.message);
    throw error;
  }
};