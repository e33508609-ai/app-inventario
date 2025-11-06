import React from "react";
import { TouchableOpacity, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as XLSX from "xlsx";
import { agregarProducto } from "../../Servicios/Productos/AgregarProductosServices";
import { ObtenerProductos } from "../../Servicios/Productos/ObtenerProductoService";

const BotonImportarProductosExcel = ({ usuario_id, setProductos }) => {
  const handleImportarExcel = async () => {
    try {
      const resultado = await DocumentPicker.getDocumentAsync({
        type: [
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "application/vnd.ms-excel",
        ],
      });

      if (resultado.canceled) return;

      const uri = resultado.assets[0].uri;
      const response = await fetch(uri);
      const blob = await response.blob();

      const reader = new FileReader();
      reader.onload = async (e) => {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const productosExcel = XLSX.utils.sheet_to_json(sheet);

        if (productosExcel.length === 0) {
          Alert.alert("Archivo vacío", "No se encontraron productos en el archivo.");
          return;
        }

        Alert.alert(
          "Importar productos",
          `Se encontraron ${productosExcel.length} productos. ¿Deseas importarlos?`,
          [
            { text: "Cancelar", style: "cancel" },
            {
              text: "Importar",
              onPress: async () => {
                let exitos = 0;
                let errores = 0;

                for (const prod of productosExcel) {
                  try {
                    const nuevo = {
                      nombre: prod.nombre,
                      descripcion: prod.descripcion || "",
                      categoria: prod.categoria || "General",
                      cantidad: parseInt(prod.cantidad) || 0,
                      precio_compra: parseFloat(prod.precio_compra) || 0,
                      precio_venta: parseFloat(prod.precio_venta) || 0,
                      usuario_id,
                    };

                    await agregarProducto(nuevo);
                    exitos++;
                  } catch (err) {
                    console.error("❌ Error al importar producto:", err);
                    errores++;
                  }
                }

                const actualizados = await ObtenerProductos(usuario_id);
                setProductos(actualizados);

                Alert.alert(
                  "✅ Importación finalizada",
                  `${exitos} productos importados correctamente.\n${errores} errores.`
                );
              },
            },
          ]
        );
      };

      reader.readAsArrayBuffer(blob);
    } catch (error) {
      console.error("❌ Error al importar Excel:", error);
      Alert.alert("Error", "No se pudo procesar el archivo Excel.");
    }
  };

  return (
    <TouchableOpacity
      style={{
        position: "absolute",
        bottom: 25,
        right: 90,
        backgroundColor: "#16a34a",
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#000",
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 4,
      }}
      onPress={handleImportarExcel}
    >
      <Ionicons name="cloud-upload-outline" size={26} color="#fff" />
    </TouchableOpacity>
  );
};

export default BotonImportarProductosExcel;
