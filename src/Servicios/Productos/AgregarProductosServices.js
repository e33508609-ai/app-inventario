import axios from "axios";

const API_URL = "https://inventario-app-pied.vercel.app";

export const agregarProducto = async (producto) => {
  
    try {
        const response = await axios.post(`${API_URL}/productos`, producto);
        return response.data;
    } catch (error) {
        console.error("❌ Error al agregar producto:", error);
        if (error.response) {
            
            throw new Error(error.response.data.error || "Error al agregar producto");
        } else {
            throw new Error("No se pudo conectar con el servidor");
        }
    }
};