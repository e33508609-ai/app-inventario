import axios from "axios";

const API_URL = "http://192.168.100.12:3000";

export const ObtenerMovimientoPorId = async (id) => {
  try {
    const res = await axios.get(`${API_URL}/${id}`);
    return res.data;
  } catch (error) {
    console.error("❌ Error en ObtenerMovimientoPorId:", error.response?.data || error.message);
    return null;
  }
};