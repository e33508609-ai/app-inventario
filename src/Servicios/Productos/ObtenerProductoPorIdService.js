import axios from "axios";

const API_URL = "http://192.168.100.12:3000";

export const obtenerProductoPorId = async (id_producto) => {
  try {
    const response = await axios.get(`${API_URL}/productos/${id_producto}`);
    return response.data;
  } catch (error) {
    console.error("❌ Error al obtener el producto:", error);
    throw new Error("No se pudo obtener el producto");
  }
};