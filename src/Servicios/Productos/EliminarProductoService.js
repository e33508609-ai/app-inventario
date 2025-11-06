export const eliminarProducto = async (id_producto) => {
  try {
    const response = await axios.delete(`${API_URL}/productos/${id_producto}`);
    return response.data;
  } catch (error) {
    console.error("❌ Error al eliminar producto:", error);
    throw new Error(
      error.response?.data?.error || "No se pudo eliminar el producto"
    );
  }
};