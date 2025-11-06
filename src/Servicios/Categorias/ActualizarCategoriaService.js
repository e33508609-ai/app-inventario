import axios from "axios";

const API_URL = "http://192.168.100.12:3000";

export const actualizarCategoria = async (id_categoria, categoriaActualizada) => {
    try {
        const response = await axios.put(`${API_URL}/categorias/${id_categoria}`, categoriaActualizada);
        return response.data;
    } catch (error) {
        if (error.response) {
            throw new Error(error.response.data.error || "Error al actualizar categoria");
        } else {
            throw new Error("No se pudo conectar con el servidor");
        }
    }
}; 