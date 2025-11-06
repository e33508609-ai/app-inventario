import axios from "axios";

const API_URL = "http://192.168.100.12:3000";

export const agregarCategoria = async (categoria) => {
    try {
        const response = await axios.post(`${API_URL}/categorias`, categoria);
        return response.data;
    } catch (error) {
        if (error.response) {
            throw new Error(error.response.data.error || "Error al agregar producto");
        } else {
            throw new Error("No se pudo conectar con el servidor");
        }
    }
};