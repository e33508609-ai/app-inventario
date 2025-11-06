import axios from "axios";

const API_URL = "http://192.168.100.12:3000";

export const EliminarMovimiento = async (id) => {
  try {
    const res = await axios.delete(`${API_URL}/${id}`);
    return res.data;
  } catch (error) {
    console.error("❌ Error en EliminarMovimiento:", error.response?.data || error.message);
    throw error;
  }
};