import React, { useState, useEffect } from "react";
import { 
  View, 
  Text, 
  TouchableOpacity, 
  TextInput, 
  StyleSheet, 
  Alert, 
  Dimensions,
  FlatList,
  ActivityIndicator 
} from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { agregarCategoria } from "../../../Servicios/Categorias/AgregarCategoriaService";
import { ObtenerCategorias } from "../../../Servicios/Categorias/ObtenerCategoriaService";
import { actualizarCategoria } from "../../../Servicios/Categorias/ActualizarCategoriaService";
import { eliminarCategoria } from "../../../Servicios/Categorias/EliminarCategoriaService";
import { FormPanel, usePanel } from "../../../componentes/Panels/Panel";
import { obtenerUsuario } from "../../../Servicios/Login/ObtenerUsuarioService";
import ActualizarAutomatico  from "../../../componentes/Utils/actualizarAutomatico"

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export const Categoria = () => {
  const { isVisible, open, close } = usePanel();
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [editando, setEditando] = useState(false);
  const [categoriaEditando, setCategoriaEditando] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [usuario_id, setUsuarioId] = useState(null);

useEffect(() => {
  const loadUserData = async () => {
    try {
      const usuarioData = await obtenerUsuario();
      if (usuarioData && usuarioData.id_usuario) {
      
        setUsuarioId(usuarioData.id_usuario);
      } else {
        console.error("❌ No se pudo obtener el usuario_id");
        Alert.alert("Error", "No se pudo identificar el usuario");
      }
    } catch (error) {
      console.error("❌ Error al cargar datos del usuario:", error);
    }
  };

  loadUserData();
}, []);

useEffect(() => {
  if (usuario_id) {
   
    cargarCategorias();
  }
}, [usuario_id]);

const cargarCategorias = async () => {
  if (!usuario_id) return; 
  
  try {
    setLoading(true);
   
    const data = await ObtenerCategorias(usuario_id); 
   
    setCategorias(data);
  } catch (error) {
    console.error("Error cargando categorías:", error);
    Alert.alert("Error", error.message || "No se pudieron cargar las categorías");
  } finally {
    setLoading(false);
    setRefreshing(false);
  }
};
const handleRefresh = () => {
  setRefreshing(true);
  if (usuario_id) {
    cargarCategorias();
  } else {
    setRefreshing(false);
    Alert.alert("Error", "No se pudo identificar el usuario");
  }
};
  const abrirFormularioEdicion = (categoria) => {
   
 
    
    setCategoriaEditando(categoria);
    setNombre(categoria.nombre);
    setDescripcion(categoria.descripcion || "");
    setEditando(true);
    open();
  };

  const abrirFormularioNuevo = () => {
    setEditando(false);
    setCategoriaEditando(null);
    setNombre("");
    setDescripcion("");
    open();
  };

  const cerrarFormulario = () => {
    setEditando(false);
    setCategoriaEditando(null);
    setNombre("");
    setDescripcion("");
    setGuardando(false);
    close();
  };


  const obtenerIdCategoria = (categoria) => {
   
    return categoria.id_categoria || categoria.id || categoria.ID || categoria.categoria_id;
  };

const handleGuardar = async () => {
  if (!nombre.trim()) {
    Alert.alert("Error", "El nombre es obligatorio");
    return;
  }


  if (!usuario_id) {
    Alert.alert("Error", "No se pudo identificar el usuario");
    return;
  }

  if (guardando) return;
  setGuardando(true);

  try {
    let respuesta;
    
    if (editando && categoriaEditando) {
    
    } else {
     
  
      respuesta = await agregarCategoria({ 
        nombre, 
        descripcion,
        usuario_id: usuario_id
      });
      Alert.alert("Éxito", respuesta.mensaje || "Categoría agregada correctamente");
    }

    ActualizarAutomatico.emit("categoriasActualizadas");
    
    await cargarCategorias();
    cerrarFormulario();
    
  } catch (error) {
    console.error("❌ Error guardando categoría:", error);
    Alert.alert("Error", error.message || "No se pudo guardar la categoría");
  } finally {
    setGuardando(false);
  }
};
  const handleEliminar = (categoria) => {
    const idCategoria = obtenerIdCategoria(categoria);
    
    if (!idCategoria) {
      Alert.alert("Error", "No se pudo obtener el ID de la categoría");
      return;
    }

    Alert.alert(
      "Eliminar Categoría",
      `¿Estás seguro de que quieres eliminar la categoría "${categoria.nombre}"?`,
      [
        {
          text: "Cancelar",
          style: "cancel"
        },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => confirmarEliminar(categoria)
        }
      ]
    );
  };

  const confirmarEliminar = async (categoria) => {
    try {
      const idCategoria = obtenerIdCategoria(categoria);
     
      
      if (!idCategoria) {
        throw new Error("No se pudo obtener el ID de la categoría");
      }

      await eliminarCategoria(idCategoria);
      Alert.alert("Éxito", "Categoría eliminada correctamente");
      await cargarCategorias();
    } catch (error) {
      console.error("❌ Error eliminando categoría:", error);
      Alert.alert("Error", error.message || "No se pudo eliminar la categoría");
    }
  };

 
  const renderCategoria = ({ item }) => {
    const idCategoria = obtenerIdCategoria(item);
    
    return (
      <View style={styles.categoriaCard}>
        <View style={styles.categoriaContent}>
          <View style={styles.categoriaInfo}>
            <View style={styles.categoriaHeader}>
              <Text style={styles.categoriaNombre} numberOfLines={1}>
                {item.nombre}
              </Text>
             
            </View>
            {item.descripcion && (
              <Text style={styles.categoriaDescripcion} numberOfLines={2}>
                {item.descripcion}
              </Text>
            )}
            {/* Debug info */}
            <Text style={styles.debugId}>
              ID: {idCategoria || "No encontrado"} | 
              id_categoria: {item.id_categoria} | 
              id: {item.id}
            </Text>
          </View>
          
          <View style={styles.accionesContainer}>
            <TouchableOpacity 
              style={[styles.botonAccion, styles.botonEditar]}
              onPress={() => abrirFormularioEdicion(item)}
            >
              <Ionicons name="pencil" size={18} color="#3b82f6" />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.botonAccion, styles.botonEliminar]}
              onPress={() => handleEliminar(item)}
            >
              <Ionicons name="trash" size={18} color="#ef4444" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const ListaVacia = () => (
    <View style={styles.listaVacia}>
      <Text style={styles.listaVaciaText}>
        No hay categorías registradas
      </Text>
      <Text style={styles.listaVaciaSubtext}>
        Presiona el botón + para agregar una nueva categoría
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Categorías</Text>

      <TouchableOpacity 
        style={styles.floatingButton}
        onPress={abrirFormularioNuevo}
        activeOpacity={0.8}
      >
        <Text style={styles.plusIcon}>+</Text>
      </TouchableOpacity>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text style={styles.loadingText}>Cargando categorías...</Text>
        </View>
      ) : (
        <FlatList
          data={categorias}
          renderItem={renderCategoria}
          keyExtractor={(item) => obtenerIdCategoria(item) ? obtenerIdCategoria(item).toString() : Math.random().toString()}
          contentContainerStyle={styles.listaContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={ListaVacia}
          refreshing={refreshing}
          onRefresh={handleRefresh}
        />
      )}

      <FormPanel
        visible={isVisible}
        onClose={cerrarFormulario}
        title={editando ? "Editar Categoría" : "Nueva Categoría"}
        onSubmit={handleGuardar}
        height={SCREEN_HEIGHT * 0.85}
        disabled={guardando}
        submitText={guardando ? "Guardando..." : (editando ? "Actualizar" : "Guardar")}
      >
        <View>
          <Text style={styles.label}>Nombre</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej: Electrónicos"
            value={nombre}
            onChangeText={setNombre}
            returnKeyType="next"
            editable={!guardando}
          />

          <Text style={styles.label}>Descripción</Text>
          <TextInput
            style={[styles.input, styles.textarea]}
            placeholder="Describe la categoría..."
            value={descripcion}
            onChangeText={setDescripcion}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            editable={!guardando}
          />

          {editando && categoriaEditando && (
            <View style={styles.debugContainer}>
              <Text style={styles.debugText}>
                Editando: ID={obtenerIdCategoria(categoriaEditando)} | 
                id_categoria={categoriaEditando.id_categoria} | 
                id={categoriaEditando.id}
              </Text>
            </View>
          )}
        </View>
      </FormPanel>
    </View>
  );
};

// Estilos (igual que antes)
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  titulo: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 20,
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#64748b",
  },
  listaContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  categoriaCard: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: "#3b82f6",
  },
  categoriaContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  categoriaInfo: {
    flex: 1,
    marginRight: 12,
  },
  categoriaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoriaNombre: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1e293b",
    flex: 1,
    marginRight: 12,
  },
  categoriaBadge: {
    backgroundColor: "#3b82f6",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    minWidth: 24,
  },
  categoriaBadgeText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "600",
    textAlign: 'center',
  },
  categoriaDescripcion: {
    fontSize: 14,
    color: "#64748b",
    lineHeight: 20,
  },
  debugId: {
    fontSize: 10,
    color: "#94a3b8",
    marginTop: 4,
    fontStyle: 'italic',
  },
  accionesContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  botonAccion: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  botonEditar: {
    borderColor: "#3b82f6",
    backgroundColor: "#eff6ff",
  },
  botonEliminar: {
    borderColor: "#ef4444",
    backgroundColor: "#fef2f2",
  },
  listaVacia: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  listaVaciaText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#475569",
    textAlign: 'center',
    marginBottom: 8,
  },
  listaVaciaSubtext: {
    fontSize: 14,
    color: "#94a3b8",
    textAlign: 'center',
    lineHeight: 20,
  },
  debugContainer: {
    backgroundColor: "#f1f5f9",
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  debugText: {
    fontSize: 12,
    color: "#64748b",
    fontStyle: 'italic',
  },
  floatingButton: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    backgroundColor: "#3b82f6",
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 1000,
  },
  plusIcon: {
    color: "#ffffff",
    fontSize: 28,
    fontWeight: "300",
    marginTop: -2,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  textarea: {
    textAlignVertical: "top",
    height: 120,
    paddingTop: 16,
  },
});

export default Categoria;