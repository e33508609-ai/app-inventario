import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Animated,
  Dimensions,
  Alert
} from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { FormPanel, usePanel } from "../../../componentes/Panels/Panel";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ObtenerProductos } from "../../../Servicios/Productos/ObtenerProductoService";
import { ObtenerMovimientos } from "../../../Servicios/Movimientos/ObtenerMovimientosService";
import { CrearMovimiento } from "../../../Servicios/Movimientos/CrearMovimientoService";
import ActualizarAutomatico from "../../Utils/actualizarAutomatico"
import { obtenerUsuario } from "../../../Servicios/Login/ObtenerUsuarioService";
import { Picker } from "@react-native-picker/picker";
import BotonImportarExcel from "../../Buttons/BotonImportarExcel";

const { width } = Dimensions.get("window");

export const Movimientos = () => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [filtro, setFiltro] = useState("");
  const [tipoFiltro, setTipoFiltro] = useState("Todos");
  const [usuarioData, setUsuarioData] = useState(null);
  const { isVisible, open, close, panelProps } = usePanel();
  const [productos, setProductos] = useState([]);
  const [loadingProductos, setLoadingProductos] = useState(true);
  const [movimientos, setMovimientos] = useState([]);
  const [movimientosFiltrados, setMovimientosFiltrados] = useState([]);
  const [loadingMovimientos, setLoadingMovimientos] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [usuario_id, setUsuarioId] = useState(null);
  const [formData, setFormData] = useState({
    id_producto: "",
    tipo: "Entrada",
    cantidad: "",
    observacion: "",
  });
  const [fecha, setFecha] = useState(new Date());
  const [mostrarPickerFecha, setMostrarPickerFecha] = useState(false);
   const [mostrarBotones, setMostrarBotones] = useState(true);
  const botonesFadeAnim = useRef(new Animated.Value(1)).current;
  const botonesSlideAnim = useRef(new Animated.Value(0)).current;
  const timeoutRef = useRef(null);

   useEffect(() => {
    if (mostrarBotones) {
      // Animación de entrada
      Animated.parallel([
        Animated.spring(botonesFadeAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.spring(botonesSlideAnim, {
          toValue: 0,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // Animación de salida
      Animated.parallel([
        Animated.timing(botonesFadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(botonesSlideAnim, {
          toValue: 100,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [mostrarBotones]);

  const handleScrollBegin = () => {
    setMostrarBotones(false);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  };

  const handleScrollEnd = () => {
    timeoutRef.current = setTimeout(() => {
      setMostrarBotones(true);
    }, 800);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const cargarUsuario = async () => {
      try {
        const usuarioData = await obtenerUsuario();
        if (usuarioData && usuarioData.id_usuario) {
        
          setUsuarioData(usuarioData);
          setUsuarioId(usuarioData.id_usuario);
        } else {
          console.error("❌ No se pudo obtener el usuario_id en Movimientos");
          Alert.alert("Error", "No se pudo identificar el usuario");
        }
      } catch (e) {
        console.error("Error al leer datos del usuario:", e);
      }
    };
    cargarUsuario();
  }, [])


  useEffect(() => {
    const cargarProductos = async () => {
      if (!usuario_id) return;

      try {
        const data = await ObtenerProductos(usuario_id);
        setProductos(data);
       
      } catch (error) {
        console.error("Error al obtener productos:", error.message);
        Alert.alert("Error", "No se pudieron cargar los productos");
      } finally {
        setLoadingProductos(false);
      }
    };
    cargarProductos();
  }, [usuario_id]);


  useEffect(() => {
    const cargarMovimientos = async () => {
      if (!usuario_id) return;

      try {
        setLoadingMovimientos(true);
        const data = await ObtenerMovimientos(usuario_id);
       
        setMovimientos(data);
        setMovimientosFiltrados(data);
      } catch (error) {
        console.error("Error al obtener movimientos:", error.message);
        Alert.alert("Error", "No se pudieron cargar los movimientos");
      } finally {
        setLoadingMovimientos(false);
      }
    };
    cargarMovimientos();
  }, [usuario_id]);

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }).start();
  }, []);

  const aplicarFiltro = (texto) => {
    setFiltro(texto);
    const filtrados = movimientos.filter((m) =>
      m.nombre_producto?.toLowerCase().includes(texto.toLowerCase())
    );
    setMovimientosFiltrados(filtrados);
  };

  const filtrarPorTipo = (tipo) => {
    setTipoFiltro(tipo);

    if (tipo === "Todos") {
      setMovimientosFiltrados(movimientos);
    } else {

      const tipoNormalizado = tipo.toLowerCase();
      setMovimientosFiltrados(
        movimientos.filter((m) => m.tipo === tipoNormalizado)
      );
    }
  }

  const handleChange = (name, value) => {
   
    setFormData({ ...formData, [name]: value });
  };

  const getCurrentDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  const handleSubmit = async () => {
   


    if (!formData.id_producto || formData.id_producto === "") {
      Alert.alert("Error", "Por favor selecciona un producto");
      return;
    }

    if (!formData.cantidad || formData.cantidad === "") {
      Alert.alert("Error", "Por favor ingresa la cantidad");
      return;
    }

    if (parseInt(formData.cantidad) <= 0) {
      Alert.alert("Error", "La cantidad debe ser mayor a 0");
      return;
    }

    if (!usuario_id) { 
      Alert.alert("Error", "No se pudo identificar al usuario");
      return;
    }

    setEnviando(true);

    const fechaLocal = new Date(fecha.getTime() - fecha.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 19)
      .replace("T", " ");

    try {
      const nuevoMovimiento = {
        id_producto: parseInt(formData.id_producto),
        tipo: formData.tipo.toLowerCase(),
        cantidad: parseInt(formData.cantidad),
        usuario_id: usuario_id,
        observacion: formData.observacion || "",
        fecha: fechaLocal,
      };

     

      const resultado = await CrearMovimiento(nuevoMovimiento);
      


      const dataActualizada = await ObtenerMovimientos(usuario_id);
      setMovimientos(dataActualizada);
      setMovimientosFiltrados(dataActualizada);

      ActualizarAutomatico.emit("actualizarMovimientos");


      setFormData({
        id_producto: "",
        tipo: "Entrada",
        cantidad: "",
        observacion: "",
      });

      Alert.alert("Éxito", "Movimiento creado correctamente");
      close();
    } catch (error) {
      console.error("❌ Error completo al crear movimiento:", error);

      let mensajeError = "No se pudo crear el movimiento";
      if (error.response) {
        mensajeError = error.response.data?.error || `Error del servidor: ${error.response.status}`;
      } else if (error.request) {
        mensajeError = "No se pudo conectar con el servidor";
      }

      Alert.alert("Error", mensajeError);
    } finally {
      setEnviando(false);
    }
  };

  
  const estadisticas = [
    {
      titulo: "Entradas",
      valor: movimientos.filter((m) => m.tipo === "entrada").length,
      color: "#16a34a",
      icono: "arrow-down-circle"
    },
    {
      titulo: "Salidas",
      valor: movimientos.filter((m) => m.tipo === "salida").length,
      color: "#dc2626",
      icono: "arrow-up-circle"
    },
    {
      titulo: "Total",
      valor: movimientos.length,
      color: "#2563eb",
      icono: "cube"
    },
  ];

  const renderItem = ({ item }) => (
    <Animated.View style={{ opacity: fadeAnim }}>
      <View style={styles.card}>
        <View style={styles.cardRow}>
          <Text style={styles.cardTitle}>{item.nombre_producto}</Text>
          <View
            style={[
              styles.badge,
              { backgroundColor: item.tipo === "entrada" ? "#dcfce7" : "#fee2e2" },
            ]}
          >
            <Text
              style={{
                color: item.tipo === "entrada" ? "#16a34a" : "#dc2626",
                fontWeight: "600",
              }}
            >
              {item.tipo === "entrada" ? "Entrada" : "Salida"}
            </Text>
          </View>
        </View>
        <Text style={styles.cardText}>Cantidad: {item.cantidad}</Text>
        <Text style={styles.cardText}>Responsable: {item.nombre_usuario}</Text>
        <Text style={styles.cardDate}>{new Date(item.fecha).toLocaleString("es-CO", {
          dateStyle: "short",
          timeStyle: "short",
        })}</Text>
      </View>
    </Animated.View>
  );

 
  const productoSeleccionado = productos.find(p => p.id_producto == formData.id_producto);

  const handleImportarExcel = async () => {
    try {
      const resultado = await DocumentPicker.getDocumentAsync({
        type: ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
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
        const movimientosExcel = XLSX.utils.sheet_to_json(sheet);

        if (movimientosExcel.length === 0) {
          Alert.alert("Archivo vacío", "No se encontraron movimientos en el archivo.");
          return;
        }

       
        Alert.alert(
          "Importar movimientos",
          `Se encontraron ${movimientosExcel.length} movimientos. ¿Deseas importarlos?`,
          [
            { text: "Cancelar", style: "cancel" },
            {
              text: "Importar",
              onPress: async () => {
                for (const mov of movimientosExcel) {
                  try {
                    const nuevoMov = {
                      id_producto: mov.id_producto,
                      tipo: mov.tipo?.toLowerCase(),
                      cantidad: parseInt(mov.cantidad),
                      usuario_id: usuario_id,
                      observacion: mov.observacion || "",
                    };
                    await CrearMovimiento(nuevoMov);
                  } catch (err) {
                    console.error("❌ Error importando movimiento:", err);
                  }
                }
                const actualizados = await ObtenerMovimientos(usuario_id);
                setMovimientos(actualizados);
                setMovimientosFiltrados(actualizados);
                Alert.alert("✅ Importación completada", "Movimientos agregados correctamente.");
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
    <View style={styles.container}>
    
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📦 Movimientos</Text>
        <Text style={styles.headerSubtitle}>Última actualización: hace 2 min</Text>
      </View>

     
      <View style={styles.statsFixed}>
        {estadisticas.map((stat) => (
          <View key={stat.titulo} style={styles.statCard}>
            <View style={[styles.statIconCircle, { backgroundColor: stat.color + "20" }]}>
              <Ionicons name={stat.icono} size={24} color={stat.color} />
            </View>
            <Text style={styles.statTitle}>{stat.titulo}</Text>
            <Text style={[styles.statValue, { color: stat.color }]}>{stat.valor}</Text>
          </View>
        ))}
      </View>

     
      <View style={styles.filterContainer}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={20} color="#64748b" />
          <TextInput
            placeholder="Buscar producto..."
            placeholderTextColor="#94a3b8"
            style={styles.input}
            value={filtro}
            onChangeText={aplicarFiltro}
          />
        </View>
        <View style={styles.filterButtons}>
          {["Todos", "Entrada", "Salida"].map((tipo) => (
            <TouchableOpacity
              key={tipo}
              style={[styles.filterButton, tipoFiltro === tipo && { backgroundColor: "#2563eb" }]}
              onPress={() => filtrarPorTipo(tipo)}
            >
              <Text style={[styles.filterText, tipoFiltro === tipo && { color: "#fff" }]}>
                {tipo}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

    
{loadingMovimientos ? (
  <View style={styles.loadingContainer}>
    <Text style={styles.loadingText}>Cargando movimientos...</Text>
  </View>
) : (
  <FlatList
    data={movimientosFiltrados}
    keyExtractor={(item, index) =>
      item?.id_movimiento
        ? String(item.id_movimiento)
        : item?.id
          ? String(item.id)
          : index.toString()
    }
    renderItem={renderItem}
    contentContainerStyle={styles.list}
    showsVerticalScrollIndicator={false}
    ListEmptyComponent={
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No hay movimientos registrados</Text>
      </View>
    }
    onScrollBeginDrag={handleScrollBegin}
    onScrollEndDrag={handleScrollEnd}
    onMomentumScrollBegin={handleScrollBegin}
    onMomentumScrollEnd={handleScrollEnd}
  />
)}
    <Animated.View 
  style={[
    styles.excelButtonContainer,
    {
      opacity: botonesFadeAnim,
      transform: [
        { translateY: botonesSlideAnim }
      ]
    }
  ]}
>
  <BotonImportarExcel
    usuario_id={usuario_id}
    setMovimientos={setMovimientos}
    setMovimientosFiltrados={setMovimientosFiltrados}
  />
</Animated.View>


<Animated.View
  style={[
   
    {
      opacity: botonesFadeAnim,
      transform: [
        { translateY: botonesSlideAnim }
      ]
    }
  ]}
>
  <TouchableOpacity 
    style={styles.fab} 
    onPress={open}
    activeOpacity={0.8}
  >
    <MaterialIcons name="add" size={28} color="#fff" />
  </TouchableOpacity>
</Animated.View>

     
      <FormPanel
        {...panelProps}
        title="Nuevo Movimiento"
        onSubmit={handleSubmit}
        submitText={enviando ? "Guardando..." : "Guardar"}
        cancelText="Cancelar"
        buttonSize="small"
        submitDisabled={enviando}
      >
        <View style={styles.formContainer}>
          {/* Información de Fecha y Usuario */}
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View style={styles.infoItem}>
                <Ionicons name="calendar-outline" size={14} color="#64748b" />
                <TouchableOpacity onPress={() => setMostrarPickerFecha(true)}>
                  <Text style={[styles.infoText, { color: "#2563eb", fontWeight: "600" }]}>
                    📅 Fecha: {fecha ? fecha.toLocaleDateString("es-CO") : "Seleccionar fecha"}
                  </Text>
                </TouchableOpacity>
              </View>
              <View style={styles.infoItem}>
                <Ionicons name="person-outline" size={14} color="#64748b" />
                <Text style={styles.infoText}>
                  {usuarioData ? (usuarioData.nombre || usuarioData.usuario) : "Cargando..."}
                </Text>
              </View>
            </View>

            {mostrarPickerFecha && (
              <DateTimePicker
                value={fecha}
                mode="date"
                display="default"
                onChange={(event, selectedDate) => {
                  if (event.type === "set" && selectedDate) {
                    setFecha(selectedDate);
                  }
                  setMostrarPickerFecha(false);
                }}
              />
            )}
          </View>

    
          <View style={styles.formGroup}>
            <View style={styles.labelContainer}>
              <Ionicons name="cube-outline" size={18} color="#374151" />
              <Text style={styles.label}>Producto *</Text>
            </View>
            <View style={styles.pickerContainer}>
              {loadingProductos ? (
                <Text style={styles.loadingText}>Cargando productos...</Text>
              ) : (
                <Picker
                  selectedValue={formData.id_producto}
                  onValueChange={(itemValue) => {
                   
                    handleChange("id_producto", itemValue);
                  }}
                  style={styles.picker}
                  dropdownIconColor="#64748b"
                  mode="dropdown" 
                >
                  <Picker.Item
                    label="Selecciona un producto..."
                    value=""
                    color="#94a3b8"
                  />
                  {productos.map((producto) => (
                    <Picker.Item
                      key={producto.id_producto}
                      label={producto.nombre}
                      value={producto.id_producto.toString()}
                    />
                  ))}
                </Picker>
              )}
            </View>
            {formData.id_producto === "" && (
              <Text style={styles.errorText}>Debes seleccionar un producto</Text>
            )}
          </View>

        
          <View style={styles.formGroup}>
            <View style={styles.labelContainer}>
              <Ionicons name="swap-vertical" size={18} color="#374151" />
              <Text style={styles.label}>Tipo de Movimiento *</Text>
            </View>
            <View style={styles.tipoContainer}>
              {["Entrada", "Salida"].map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[
                    styles.tipoOption,
                    formData.tipo === t &&
                    (t === "Entrada" ? styles.tipoEntradaActive : styles.tipoSalidaActive),
                  ]}
                  onPress={() => handleChange("tipo", t)}
                >
                  <Ionicons
                    name={t === "Entrada" ? "arrow-down-circle" : "arrow-up-circle"}
                    size={20}
                    color={formData.tipo === t ? "#fff" : (t === "Entrada" ? "#16a34a" : "#dc2626")}
                  />
                  <Text style={[
                    styles.tipoOptionText,
                    formData.tipo === t && styles.tipoOptionTextActive
                  ]}>
                    {t}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

         
          <View style={styles.formGroup}>
            <View style={styles.labelContainer}>
              <Ionicons name="stats-chart" size={18} color="#374151" />
              <Text style={styles.label}>Cantidad *</Text>
            </View>
            <TextInput
              style={[
                styles.inputModern,
                formData.cantidad === "" && styles.inputError
              ]}
              placeholder="Cantidad de unidades"
              placeholderTextColor="#94a3b8"
              keyboardType="numeric"
              value={formData.cantidad}
              onChangeText={(text) => handleChange("cantidad", text.replace(/[^0-9]/g, ''))} 
            />
            {formData.cantidad === "" && (
              <Text style={styles.errorText}>Debes ingresar una cantidad</Text>
            )}
            {formData.cantidad && parseInt(formData.cantidad) <= 0 && (
              <Text style={styles.errorText}>La cantidad debe ser mayor a 0</Text>
            )}
          </View>

        
          <View style={styles.formGroup}>
            <View style={styles.labelContainer}>
              <Ionicons name="document-text-outline" size={18} color="#374151" />
              <Text style={styles.label}>Observación</Text>
            </View>
            <TextInput
              style={[styles.inputModern, styles.textArea]}
              placeholder="Detalles adicionales del movimiento (opcional)"
              placeholderTextColor="#94a3b8"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              value={formData.observacion}
              onChangeText={(text) => handleChange("observacion", text)}
            />
          </View>

         
          {(formData.id_producto || formData.cantidad) && (
            <View style={styles.summaryCard}>
              <Ionicons name="information-circle" size={20} color="#2563eb" />
              <View style={styles.summaryContent}>
                <Text style={styles.summaryTitle}>Resumen del Movimiento</Text>
                <Text style={styles.summaryText}>
                  {productoSeleccionado && `Producto: ${productoSeleccionado.nombre}`}
                  {formData.cantidad && ` • Cantidad: ${formData.cantidad}`}
                  {` • Tipo: ${formData.tipo}`}
                </Text>
              </View>
            </View>
          )}
        </View>
      </FormPanel>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },

 
  header: {
    backgroundColor: "#fff",
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  headerTitle: { fontSize: 22, fontWeight: "bold", color: "#1e293b" },
  headerSubtitle: { fontSize: 12, color: "#64748b", marginTop: 4 },


  statsFixed: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#f8fafc",
    paddingHorizontal: 6,
    marginBottom: 10,
    paddingTop: 30,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 8,
    marginHorizontal: 4,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  statIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  statTitle: { fontSize: 12, color: "#475569" },
  statValue: { fontSize: 18, fontWeight: "bold" },


  filterContainer: { padding: 16 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  input: { flex: 1, marginLeft: 8, color: "#334155" },
  filterButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  filterButton: {
    flex: 1,
    backgroundColor: "#e2e8f0",
    marginHorizontal: 4,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  filterText: { color: "#334155", fontWeight: "600" },

 
  list: { paddingHorizontal: 16, paddingBottom: 80 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  cardRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cardTitle: { fontSize: 16, fontWeight: "bold", color: "#1e293b" },
  cardText: { color: "#475569", marginTop: 4 },
  cardDate: { color: "#94a3b8", fontSize: 12, marginTop: 6 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },


  fab: {
    position: "absolute",
    bottom: 25,
    right: 25,
    backgroundColor: "#2563eb",
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },


  formContainer: {
    paddingBottom: 10,
  },
  formGroup: {
    marginBottom: 20,
  },
  labelContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 6,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: "#374151",
  },
  inputModern: {
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: "#e5e7eb",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: "#1f2937",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  inputError: {
    borderColor: "#dc2626",
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },

 
  infoCard: {
    backgroundColor: "#f8fafc",
    padding: 12,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: "#d1d5db",
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  infoText: {
    fontSize: 13,
    color: "#6b7280",
    fontWeight: "500",
  },


  tipoContainer: {
    flexDirection: "row",
    gap: 12,
  },
  tipoOption: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#e5e7eb",
    backgroundColor: "#f9fafb",
    gap: 8,
  },
  tipoEntradaActive: {
    backgroundColor: "#16a34a",
    borderColor: "#16a34a",
  },
  tipoSalidaActive: {
    backgroundColor: "#dc2626",
    borderColor: "#dc2626",
  },
  tipoOptionText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },
  tipoOptionTextActive: {
    color: "#fff",
  },


  summaryCard: {
    flexDirection: "row",
    backgroundColor: "#eff6ff",
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#2563eb",
    marginTop: 10,
  },
  summaryContent: {
    flex: 1,
    marginLeft: 12,
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1e40af",
    marginBottom: 4,
  },
  summaryText: {
    fontSize: 13,
    color: "#4b5563",
    lineHeight: 18,
  },

 
  pickerContainer: {
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: "#e5e7eb",
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  picker: {
    color: "#1f2937",
    fontSize: 16,
    height: 50,
  },

  
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 50,
  },
  loadingText: {
    textAlign: "center",
    color: "#94a3b8",
    paddingVertical: 12,
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 50,
  },
  emptyText: {
    color: "#94a3b8",
    fontSize: 16,
  },
  errorText: {
    color: "#dc2626",
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
});

export default Movimientos;