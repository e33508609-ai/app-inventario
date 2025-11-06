import axios from "axios";

const API_URL = "http://192.168.100.12:3000";
export const actualizarProducto = async (id_producto, productoActualizado) => {
  try {
    const response = await axios.put(
      `${API_URL}/productos/${id_producto}`,
      productoActualizado
    );
    return response.data;
  } catch (error) {
    console.error("❌ Error al actualizar producto:", error);
    throw new Error(
      error.response?.data?.error || "No se pudo actualizar el producto"
    );
  }
};