  import React, { useState, useEffect, useCallback, useRef } from 'react';
  import {
     View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  RefreshControl,
  ActivityIndicator,
  Animated
  } from 'react-native';
  import { Ionicons } from '@expo/vector-icons';
  import { FormPanel, usePanel } from '../../../componentes/Panels/Panel';
  import { Dimensions } from 'react-native';
  import { ObtenerProductos } from '../../../Servicios/Productos/ObtenerProductoService';
  import { agregarProducto } from '../../../Servicios/Productos/AgregarProductosServices';
  import { ObtenerCategorias} from '../../../Servicios/Categorias/ObtenerCategoriaService';
  import ActualizarAutomatico  from '../../../componentes/Utils/actualizarAutomatico'
  import { obtenerUsuario } from '../../../Servicios/Login/ObtenerUsuarioService';
  import { Picker } from '@react-native-picker/picker';
import { useFocusEffect } from '@react-navigation/native';
import BotonImportarProductosExcel from '../../Buttons/BotonImportarProductosExcel';
  export const Productos = () => {
    const [productos, setProductos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [filteredProductos, setFilteredProductos] = useState([]);
    const [selectedCategoria, setSelectedCategoria] = useState('Todas');
    const { height: SCREEN_HEIGHT } = Dimensions.get('window');
    const [usuario_id, setUsuarioId] = useState(null);
    const [mostrarBotones, setMostrarBotones] = useState(true);
        const scrollY = useRef(new Animated.Value(0)).current;
    const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
    const timeoutRef = useRef(null);

    const [nuevoProducto, setNuevoProducto] = useState({
      nombre: '',
      descripcion: '',
      categoria: '',
      cantidad: '',
      precio_compra: '',
      precio_venta: ''
    });

    const [editarProducto, setEditarProducto] = useState(null);
    const [edicion, setEdicion] = useState(false);
    const [categorias, setCategorias] = useState([]);

    const panel = usePanel();

  useEffect(() => {
    if (mostrarBotones) {
      // Animación de entrada
      Animated.parallel([
        Animated.spring(fadeAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // Animación de salida
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 100,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [mostrarBotones]);

   const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    { useNativeDriver: false }
  );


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
  const actualizarCategorias = async () => {
    if (!usuario_id) return;
   
    const data = await ObtenerCategorias(usuario_id);
    setCategorias(data);
  };

 
  ActualizarAutomatico.on("categoriasActualizadas", actualizarCategorias);

  
  return () => {
    ActualizarAutomatico.off("categoriasActualizadas", actualizarCategorias);
  };
}, [usuario_id]);

    useEffect(() => {
  const loadUserData = async () => {
    try {
      const usuarioData = await obtenerUsuario();
      if (usuarioData && usuarioData.id_usuario) {
       
        setUsuarioId(usuarioData.id_usuario);
      } else {
        console.error("❌ No se pudo obtener el usuario_id en Productos");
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
   
    loadProductos();
  }
}, [usuario_id]);

 useEffect(() => {
  const loadCategorias = async () => {
    if (!usuario_id) return;
    
    try {
      const data = await ObtenerCategorias(usuario_id); 
      setCategorias(data);
    } catch (error) {
      console.error("❌ Error al obtener categorías:", error);
      Alert.alert("Error", "No se pudieron cargar las categorías");
    }
  };

  loadCategorias();
}, [usuario_id]);
    const abrirPanelEdicion = (producto) => {
      setEditarProducto(producto);
      setEdicion(true);

      setNuevoProducto({
        nombre: producto.nombre,
        descripcion: producto.descripcion,
        categoria: producto.categoria,
        cantidad: producto.cantidad.toString(),
        precio_compra: producto.precio_compra.toString(),
        precio_venta: producto.precio_venta.toString()
      });

      panel.open();
    };

    const abrirPanelNuevo = () => {
      setEditarProducto(null);
      setEdicion(false);
      setNuevoProducto({
        nombre: '',
        descripcion: '',
        categoria: '',
        cantidad: '',
        precio_compra: '',
        precio_venta: ''
      });
      panel.open();
    };

    useEffect(() => {
      loadProductos();
    }, []);

    useEffect(() => {
      filterProductos();
    }, [searchQuery, selectedCategoria, productos]);

 const loadProductos = async () => {
  if (!usuario_id) return; 
  
  setLoading(true);
  try {
    const data = await ObtenerProductos(usuario_id);
    setProductos(data);
  } catch (error) {
    Alert.alert('Error', 'No se pudieron cargar los productos');
    console.error('❌ Error al obtener productos:', error);
  } finally {
    setLoading(false);
    setRefreshing(false);
  }
};


useFocusEffect(
  useCallback(() => {
   
    if (usuario_id) {
      loadProductos();
    }
  }, [usuario_id])
);


    const filterProductos = () => {
      let filtered = productos;

      if (searchQuery) {
        filtered = filtered.filter((producto) =>
          producto.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
          producto.descripcion.toLowerCase().includes(searchQuery.toLowerCase()) ||
          producto.categoria.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }

      if (selectedCategoria !== 'Todas') {
        filtered = filtered.filter((producto) => producto.categoria === selectedCategoria);
      }

      setFilteredProductos(filtered);
    };

 const onRefresh = () => {
  setRefreshing(true);
  if (usuario_id) {
    loadProductos();
  } else {
    setRefreshing(false);
    Alert.alert("Error", "No se pudo identificar el usuario");
  }
};

    const getCategorias = () => {
      const categorias = [...new Set(productos.map((p) => p.categoria))];
      return ['Todas', ...categorias];
    };

    const getStockStatus = (cantidad) => {
      if (cantidad === 0) return { color: '#ef4444', text: 'Sin Stock' };
      if (cantidad < 10) return { color: '#f59e0b', text: 'Bajo Stock' };
      return { color: '#10b981', text: 'En Stock' };
    };

 const handleAgregarProducto = async () => {
 console.log('Nuevo producto:', nuevoProducto);
  if (!usuario_id) {
    Alert.alert('Error', 'No se pudo identificar el usuario');
    return;
  }

  if (!nuevoProducto.nombre || !nuevoProducto.cantidad || !nuevoProducto.precio_compra || !nuevoProducto.precio_venta) {
    Alert.alert('Error', 'Por favor completa los campos obligatorios');
    return;
  }

  try {
    if (edicion && editarProducto) {
     
      const productoActualizado = {
        ...editarProducto,
        nombre: nuevoProducto.nombre,
        descripcion: nuevoProducto.descripcion || '',
        categoria: nuevoProducto.categoria || 'General',
        cantidad: parseInt(nuevoProducto.cantidad),
        precio_compra: parseFloat(nuevoProducto.precio_compra),
        precio_venta: parseFloat(nuevoProducto.precio_venta)
      };

     
      setProductos(productos.map(p => p.id_producto === editarProducto.id_producto ? productoActualizado : p));
      Alert.alert('Éxito', 'Producto actualizado correctamente');
      ActualizarAutomatico.emit('actualizarMovimientos');
    } else {
     
      const nuevo = {
        nombre: nuevoProducto.nombre,
        descripcion: nuevoProducto.descripcion || '',
        categoria: nuevoProducto.categoria || 'General',
        cantidad: parseInt(nuevoProducto.cantidad),
        precio_compra: parseFloat(nuevoProducto.precio_compra),
        precio_venta: parseFloat(nuevoProducto.precio_venta),
        usuario_id: usuario_id
      };

      const agregado = await agregarProducto(nuevo);
      setProductos([...productos, { ...agregado, id_producto: agregado.id_producto }]);
      Alert.alert('Éxito', 'Producto agregado correctamente');
    }
  } catch (error) {
    Alert.alert('Error', error.message || 'Error al guardar el producto');
  }

  resetFormulario();
};

    const resetFormulario = () => {
      setNuevoProducto({
        nombre: '',
        descripcion: '',
        categoria: '',
        cantidad: '',
        precio_compra: '',
        precio_venta: ''
      });
      setEditarProducto(null);
      setEdicion(false);
      panel.close();
    };

  const ProductoCard = ({ producto }) => {
  const stockStatus = getStockStatus(producto.cantidad);

  return (
    <TouchableOpacity
      style={[
        styles.productoCard,
        stockStatus.text === 'Sin Stock' && { borderColor: '#ef4444', borderWidth: 2 },
        stockStatus.text === 'Bajo Stock' && { borderColor: '#facc15', borderWidth: 2 },
      ]}
    >
      <View style={styles.productoHeader}>
        <Text style={styles.productoNombre}>{producto.nombre}</Text>
        <View style={[styles.stockBadge, { backgroundColor: stockStatus.color }]}>
          <Text style={styles.stockText}>{stockStatus.text}</Text>
        </View>
      </View>

      <Text style={styles.productoDescripcion}>{producto.descripcion}</Text>

      <View style={styles.productoDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Categoría:</Text>
          <Text style={styles.detailValue}>{producto.categoria}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Cantidad:</Text>
          <Text style={[styles.detailValue, producto.cantidad < 10 && { color: stockStatus.color, fontWeight: 'bold' }]}>
            {producto.cantidad} unidades
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Precio Compra:</Text>
          <Text style={styles.detailValue}>${producto.precio_compra}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Precio Venta:</Text>
          <Text style={[styles.detailValue, styles.precioVenta]}>${producto.precio_venta}</Text>
        </View>
      </View>

      <View style={styles.productoActions}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => abrirPanelEdicion(producto)}>
          <Ionicons name="pencil" size={16} color="#3b82f6" />
          <Text style={styles.actionText}>Editar</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn}>
          <Ionicons name="trash" size={16} color="#ef4444" />
          <Text style={styles.actionText}>Eliminar</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text style={styles.loadingText}>Cargando productos...</Text>
        </View>
      );
    }

    return (
      <View style={styles.container}>
       
        <View style={styles.header}>
          <Text style={styles.title}>📦 Productos</Text>
          <Text style={styles.subtitle}>Gestiona tu inventario de productos</Text>
        </View>

        
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{productos.length}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>
              {productos.filter(p => p.cantidad < 10).length}
            </Text>
            <Text style={styles.statLabel}>Bajo Stock</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>
              {getCategorias().length - 1}
            </Text>
            <Text style={styles.statLabel}>Categorías</Text>
          </View>
        </View>

        
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Ionicons name="search" size={20} color="#64748b" />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar productos..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor="#64748b"
            />
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriasScroll}>
          {getCategorias().map((categoria, index) => (
  <TouchableOpacity
    key={`${categoria}-${index}`}
    style={[
      styles.categoriaBtn,
      selectedCategoria === categoria && styles.categoriaBtnActive
    ]}
    onPress={() => setSelectedCategoria(categoria)}
  >
    <Text
      style={[
        styles.categoriaText,
        selectedCategoria === categoria && styles.categoriaTextActive
      ]}
    >
      {categoria}
    </Text>
  </TouchableOpacity>
))}
          </ScrollView>
        </View>

       
        <ScrollView
         style={styles.productosList}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        onScroll={handleScroll}
        onScrollBeginDrag={handleScrollBegin}
        onScrollEndDrag={handleScrollEnd}
        onMomentumScrollBegin={handleScrollBegin}
        onMomentumScrollEnd={handleScrollEnd}
        scrollEventThrottle={16}
        >
          <View style={styles.resultsInfo}>
            <Text style={styles.resultsText}>
              {filteredProductos.length} producto{filteredProductos.length !== 1 ? 's' : ''} encontrado{filteredProductos.length !== 1 ? 's' : ''}
            </Text>
          </View>

        {filteredProductos.map((producto, index) => (
  <ProductoCard 
    key={producto.id_producto || `producto-${index}`} 
    producto={producto} 
  />
))}

          {filteredProductos.length === 0 && (
            <View style={styles.emptyState}>
              <Ionicons name="cube-outline" size={64} color="#d1d5db" />
              <Text style={styles.emptyStateTitle}>No se encontraron productos</Text>
              <Text style={styles.emptyStateText}>
                {searchQuery || selectedCategoria !== 'Todas'
                  ? 'Intenta con otros términos de búsqueda'
                  : 'No hay productos en el inventario'}
              </Text>
            </View>
          )}
        </ScrollView>

           <Animated.View 
        style={[
          
          {
            opacity: fadeAnim,
            transform: [
              {
                translateY: slideAnim
              }
            ]
          }
        ]}
      >
        <BotonImportarProductosExcel 
          usuario_id={usuario_id} 
          setProductos={setProductos} 
        />
      </Animated.View>

      <Animated.View
        style={[
          styles.fabContainer,
          {
            opacity: fadeAnim,
            transform: [
              {
                translateY: slideAnim
              }
            ]
          }
        ]}
      >
        <TouchableOpacity style={styles.fab} onPress={abrirPanelNuevo}>
          <Ionicons name="add" size={24} color="#ffffff" />
        </TouchableOpacity>
      </Animated.View>
          
      

       
        <FormPanel
          visible={panel.isVisible}
          onClose={resetFormulario}
          title={edicion ? 'Editar Producto' : 'Agregar Nuevo Producto'}
          onSubmit={handleAgregarProducto}
          height={SCREEN_HEIGHT}
        >
          
          <View style={panelStyles.form}>
            <View style={panelStyles.inputGroup}>
              <Text style={panelStyles.label}>Nombre del Producto *</Text>
              <TextInput
                style={panelStyles.input}
                placeholder="Ej: Laptop HP Pavilion"
                value={nuevoProducto.nombre}
                onChangeText={(text) => setNuevoProducto({ ...nuevoProducto, nombre: text })}
              />
            </View>

            <View style={panelStyles.inputGroup}>
              <Text style={panelStyles.label}>Descripción</Text>
              <TextInput
                style={[panelStyles.input, panelStyles.textArea]}
                placeholder="Descripción del producto..."
                value={nuevoProducto.descripcion}
                onChangeText={(text) => setNuevoProducto({ ...nuevoProducto, descripcion: text })}
                multiline
                numberOfLines={3}
              />
            </View>

      <View style={panelStyles.inputGroup}>
    <Text style={panelStyles.label}>Categoría</Text>
    <View style={panelStyles.pickerContainer}>
      <Picker
        selectedValue={nuevoProducto.categoria}
        onValueChange={(itemValue) =>
          setNuevoProducto({ ...nuevoProducto, categoria: itemValue })
        }
        style={panelStyles.picker}
      >
        <Picker.Item label="Seleccione una categoría" value="" />
        {categorias.map((cat, index) => (
          <Picker.Item
            key={cat.id_categoria || `cat-`}
            label={cat.nombre}
            value={cat.nombre}
          />
        ))}
      </Picker>
    </View>
  </View>

            <View style={panelStyles.row}>
              <View style={[panelStyles.inputGroup, panelStyles.halfInput]}>
                <Text style={panelStyles.label}>Cantidad *</Text>
                <TextInput
                  style={[panelStyles.input, edicion && { backgroundColor: '#f1f5f9', color: '#64748b' }]}
                  placeholder="0"
                  value={nuevoProducto.cantidad || ''}
                  onChangeText={(text) => setNuevoProducto({ ...nuevoProducto, cantidad: text })}
                  keyboardType="numeric"
                  editable={!edicion}
                />
              </View>

              <View style={[panelStyles.inputGroup, panelStyles.halfInput]}>
                <Text style={panelStyles.label}>Precio Compra *</Text>
                <TextInput
                  style={panelStyles.input}
                  placeholder="0.00"
                  value={nuevoProducto.precio_compra}
                  onChangeText={(text) => setNuevoProducto({ ...nuevoProducto, precio_compra: text })}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={panelStyles.inputGroup}>
              <Text style={panelStyles.label}>Precio Venta *</Text>
              <TextInput
                style={panelStyles.input}
                placeholder="0.00"
                value={nuevoProducto.precio_venta}
                onChangeText={(text) => setNuevoProducto({ ...nuevoProducto, precio_venta: text })}
                keyboardType="numeric"
              />
            </View>

            <Text style={panelStyles.requiredText}>* Campos obligatorios</Text>
          </View>
        </FormPanel>
      </View>
    );
  };
 
  const panelStyles = StyleSheet.create({
    form: {
      flex: 1,
    },
    inputGroup: {
      marginBottom: 16,
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    halfInput: {
      flex: 0.48,
    },
    label: {
      fontSize: 14,
      fontWeight: '600',
      color: '#374151',
      marginBottom: 6,
    },
    input: {
      borderWidth: 1,
      borderColor: '#d1d5db',
      borderRadius: 8,
      padding: 12,
      fontSize: 16,
      backgroundColor: '#ffffff',
    },
    textArea: {
      height: 80,
      textAlignVertical: 'top',
    },
    requiredText: {
      fontSize: 12,
      color: '#6b7280',
      fontStyle: 'italic',
      marginTop: 8,
    },
  });

 
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#f8fafc',
      paddingTop: 35,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#f8fafc',
    },
    loadingText: {
      marginTop: 16,
      fontSize: 16,
      color: '#64748b',
    },
    header: {
      padding: 20,
      backgroundColor: '#ffffff',
      borderBottomWidth: 1,
      borderBottomColor: '#e2e8f0',
    },
    title: {
      fontSize: 28,
      fontWeight: 'bold',
      color: '#1e293b',
    },
    subtitle: {
      fontSize: 16,
      color: '#64748b',
      marginTop: 4,
    },
    statsContainer: {
      flexDirection: 'row',
      padding: 16,
      backgroundColor: '#ffffff',
      marginHorizontal: 16,
      marginTop: 16,
      borderRadius: 12,
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 3,
      elevation: 3,
    },
    statItem: {
      flex: 1,
      alignItems: 'center',
    },
    statNumber: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#1e293b',
    },
    statLabel: {
      fontSize: 12,
      color: '#64748b',
      marginTop: 4,
    },
    searchContainer: {
      padding: 16,
      backgroundColor: '#ffffff',
      marginHorizontal: 16,
      marginTop: 16,
      borderRadius: 12,
    },
    searchInputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#f8fafc',
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 8,
      marginBottom: 12,
    },
    searchInput: {
      flex: 1,
      marginLeft: 8,
      fontSize: 16,
      color: '#1e293b',
    },
    categoriasScroll: {
      maxHeight: 40,
    },
    categoriaBtn: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      backgroundColor: '#f1f5f9',
      borderRadius: 20,
      marginRight: 8,
    },
    categoriaBtnActive: {
      backgroundColor: '#3b82f6',
    },
    categoriaText: {
      fontSize: 14,
      color: '#64748b',
      fontWeight: '500',
    },
    categoriaTextActive: {
      color: '#ffffff',
    },
    productosList: {
      flex: 1,
      padding: 16,
    },
    resultsInfo: {
      marginBottom: 16,
    },
    resultsText: {
      fontSize: 14,
      color: '#64748b',
    },
    productoCard: {
      backgroundColor: '#ffffff',
      padding: 16,
      borderRadius: 12,
      marginBottom: 12,
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 3,
      elevation: 3,
      borderWidth: 1,
  borderColor: '#e2e8f0',
    },
    productoHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 8,
    },
    productoNombre: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#1e293b',
      flex: 1,
      marginRight: 8,
    },
    stockBadge: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
    },
    stockText: {
      fontSize: 12,
      color: '#ffffff',
      fontWeight: '500',
    },
    productoDescripcion: {
      fontSize: 14,
      color: '#64748b',
      marginBottom: 12,
      lineHeight: 20,
    },
    productoDetails: {
      marginBottom: 12,
    },
    detailRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    detailLabel: {
      fontSize: 14,
      color: '#64748b',
      fontWeight: '500',
    },
    detailValue: {
      fontSize: 14,
      color: '#1e293b',
      fontWeight: '500',
    },
    precioVenta: {
      color: '#10b981',
      fontWeight: 'bold',
    },
    productoActions: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      borderTopWidth: 1,
      borderTopColor: '#f1f5f9',
      paddingTop: 12,
    },
    actionBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 6,
    },
    actionText: {
      fontSize: 12,
      marginLeft: 4,
      fontWeight: '500',
    },
    emptyState: {
      alignItems: 'center',
      justifyContent: 'center',
      padding: 40,
    },
    emptyStateTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#374151',
      marginTop: 16,
      marginBottom: 8,
    },
    emptyStateText: {
      fontSize: 14,
      color: '#64748b',
      textAlign: 'center',
      lineHeight: 20,
    },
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
      editInfo: {
      marginTop: 16,
      padding: 12,
      backgroundColor: '#f0f9ff',
      borderRadius: 8,
      borderLeftWidth: 4,
      borderLeftColor: '#3b82f6',
    },
    editInfoText: {
      fontSize: 14,
      color: '#1e40af',
      fontWeight: '500',
    },
    pickerContainer: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    backgroundColor: '#ffffff',
  },
  picker: {
    height: 50,
    width: '100%',
  },


  fabContainer: {
    position: 'absolute',
    bottom: 25,
    right: 25,
  },

  fab: {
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

  });

  export default Productos;