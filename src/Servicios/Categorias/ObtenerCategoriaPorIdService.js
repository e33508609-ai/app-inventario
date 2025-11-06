import axios from "axios";

const API_URL = "http://192.168.100.12:3000";

export const obtenerCategoriaPorId = async (id_categoria) => {
    try {
        const response = await axios.get(`${API_URL}/categorias/${id_categoria}`);
        return response.data;
    } catch (error) {
        console.error("❌ Error al obtener la categoría:", error);
        throw new Error("No se pudo obtener la categoría");
    }
};