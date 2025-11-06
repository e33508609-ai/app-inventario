import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  Dimensions,
  RefreshControl
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ObtenerProductos } from '../../../Servicios/Productos/ObtenerProductoService';
import { ObtenerMovimientos } from '../../../Servicios/Movimientos/ObtenerMovimientosService';
import { obtenerUsuario } from '../../../Servicios/Login/ObtenerUsuarioService';
import { generarReportePDF } from '../../Utils/GenerarReporte';
const { width } = Dimensions.get('window');

export const Home = () => {
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);
  const [usuario_id, setUsuarioId] = useState(null);
  const [stats, setStats] = useState({
    totalProductos: 0,
    totalCategorias: 0,
    valorTotalInventario: 0,
    productosBajoStock: 0,
    movimientosHoy: 0,
    productosPorCategoria: {},
    movimientosRecientes: []
  });

  useEffect(() => {
    const loadUserData = async () => {
      try {
        const usuarioData = await obtenerUsuario();
        if (usuarioData && usuarioData.id_usuario) {
         
          setUsuarioId(usuarioData.id_usuario);
        } else {
         
        }
      } catch (error) {
        console.error("❌ Error al cargar datos del usuario:", error);
      }
    };

    loadUserData();
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (usuario_id) {
        
        loadStats();
      }
    }, [usuario_id])
  );

  const loadStats = async () => {
    if (!usuario_id) return;
    
    try {
     
      const productos = await ObtenerProductos(usuario_id);
      const movimientos = await ObtenerMovimientos(usuario_id);

      const totalProductos = productos.length;
      const categorias = [...new Set(productos.map(p => p.categoria || 'Sin categoría'))];
      const valorTotalInventario = productos.reduce(
        (sum, p) => sum + (p.cantidad * (p.precio_compra || 0)),
        0
      );
      const productosBajoStock = productos.filter(p => p.cantidad < 10).length;

      const hoy = new Date().toISOString().split('T')[0];
      const movimientosHoy = movimientos.filter(m => m.fecha && m.fecha.startsWith(hoy)).length;

      const productosPorCategoria = {};
      productos.forEach(p => {
        const categoria = p.categoria || 'Sin categoría';
        productosPorCategoria[categoria] = (productosPorCategoria[categoria] || 0) + 1;
      });

      const movimientosRecientes = movimientos
        .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
        .slice(0, 5);

      setStats({
        totalProductos,
        totalCategorias: categorias.length,
        valorTotalInventario,
        productosBajoStock,
        movimientosHoy,
        productosPorCategoria,
        movimientosRecientes,
      });
    } catch (error) {
      console.error('❌ Error al cargar estadísticas:', error);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    if (usuario_id) {
      loadStats();
    }
    setTimeout(() => setRefreshing(false), 1000);
  };

  const StatCard = ({ title, value, subtitle, icon, color, onPress }) => (
    <TouchableOpacity 
      style={[styles.statCard, { borderLeftColor: color }]} 
      onPress={onPress}
    >
      <View style={styles.statContent}>
        <View style={styles.statTextContainer}>
          <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
            {value}
          </Text>
          <Text style={styles.statTitle} numberOfLines={1}>{title}</Text>
          {subtitle && <Text style={styles.statSubtitle} numberOfLines={1}>{subtitle}</Text>}
        </View>
        <View style={[styles.statIcon, { backgroundColor: color }]}>
          <Ionicons name={icon} size={20} color="#fff" />
        </View>
      </View>
    </TouchableOpacity>
  );

  const ReportButton = ({ onPress }) => (
    <TouchableOpacity style={styles.reportButton} onPress={onPress}>
      <Ionicons name="document-text-outline" size={18} color="#fff" />
      <Text style={styles.reportButtonText}>Ver Reportes</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>¡Bienvenido!</Text>
            <Text style={styles.date}>{new Date().toLocaleDateString('es-ES', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}</Text>
          </View>
          <TouchableOpacity style={styles.notificationBtn}>
            <Ionicons name="notifications-outline" size={24} color="#374151" />
          </TouchableOpacity>
        </View>

        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Resumen General</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statsRow}>
              <StatCard
                title="Total Productos"
                value={stats.totalProductos}
                subtitle={`${stats.totalCategorias} categorías`}
                icon="cube-outline"
                color="#3b82f6"
                onPress={() => navigation.navigate('Productos')}
              />
              <StatCard
                title="Valor Inventario"
                value={`$${stats.valorTotalInventario.toLocaleString()}`}
                subtitle="Valor total"
                icon="trending-up-outline"
                color="#10b981"
                onPress={() => navigation.navigate('Finanzas')}
              />
            </View>
            <View style={styles.statsRow}>
              <StatCard
                title="Bajo Stock"
                value={stats.productosBajoStock}
                subtitle="Necesitan atención"
                icon="warning-outline"
                color="#ef4444"
                onPress={() => navigation.navigate('Alertas')}
              />
              <StatCard
                title="Movimientos Hoy"
                value={stats.movimientosHoy}
                subtitle="Actividad reciente"
                icon="swap-vertical-outline"
                color="#f59e0b"
                onPress={() => navigation.navigate('Movimientos')}
              />
            </View>
          </View>
        </View>

        <View style={styles.reportSection}>
          <ReportButton onPress={() => generarReportePDF(stats)} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Distribución por Categoría</Text>
          <View style={styles.categories}>
            {Object.entries(stats.productosPorCategoria).map(([categoria, cantidad]) => (
              <View key={categoria} style={styles.categoryItem}>
                <View style={styles.categoryHeader}>
                  <Text style={styles.categoryName} numberOfLines={1}>{categoria}</Text>
                  <Text style={styles.categoryCount} numberOfLines={1}>{cantidad} productos</Text>
                </View>
                <View style={styles.progressBar}>
                  <View 
                    style={[
                      styles.progressFill,
                      { 
                        width: `${(cantidad / stats.totalProductos) * 100}%`,
                        backgroundColor: getCategoryColor(categoria)
                      }
                    ]} 
                  />
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Movimientos Recientes</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Movimientos')}>
              <Text style={styles.seeAllText}>Ver todos</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.movements}>
            {stats.movimientosRecientes.map((movimiento) => (
              <View key={movimiento.id_movimiento || movimiento.id || Math.random()} style={styles.movementItem}>
                <View style={[
                  styles.movementType,
                  { backgroundColor: movimiento.tipo === 'entrada' ? '#10b981' : '#ef4444' }
                ]}>
                  <Ionicons 
                    name={movimiento.tipo === 'entrada' ? 'arrow-down' : 'arrow-up'} 
                    size={14} 
                    color="#fff" 
                  />
                </View>
                <View style={styles.movementInfo}>
                  <Text style={styles.movementProduct} numberOfLines={1}>
                    Producto #{movimiento.id_producto}
                  </Text>
                  <Text style={styles.movementDetails} numberOfLines={1}>
                    {movimiento.cantidad} unidades • {movimiento.usuario}
                  </Text>
                </View>
                <Text style={styles.movementDate} numberOfLines={1}>
                  {new Date(movimiento.fecha).toLocaleDateString()}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const getCategoryColor = (categoria) => {
  const colors = {
    'Tecnología': '#3b82f6',
    'Mobiliario': '#10b981',
    'Electrónicos': '#f59e0b',
    'Oficina': '#8b5cf6',
    'Default': '#6b7280'
  };
  return colors[categoria] || colors.Default;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    paddingTop: 50,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  date: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  notificationBtn: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
  },
  statsSection: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
  },
  statsGrid: {
    marginTop: 8,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  statCard: {
    width: (width - 64) / 2,
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  statContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  statTextContainer: {
    flex: 1,
    marginRight: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 4,
    minHeight: 24,
  },
  statTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  statSubtitle: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  reportSection: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  reportButton: {
    backgroundColor: '#8b5cf6',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reportButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 8,
  },
  section: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  seeAllText: {
    fontSize: 14,
    color: '#3b82f6',
    fontWeight: '500',
  },
  categories: {
    marginTop: 8,
  },
  categoryItem: {
    marginBottom: 16,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    flex: 1,
  },
  categoryCount: {
    fontSize: 12,
    color: '#64748b',
    marginLeft: 8,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#f1f5f9',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  movements: {
    marginTop: 8,
  },
  movementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  movementType: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    flexShrink: 0,
  },
  movementInfo: {
    flex: 1,
    marginRight: 8,
  },
  movementProduct: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 2,
  },
  movementDetails: {
    fontSize: 12,
    color: '#64748b',
  },
  movementDate: {
    fontSize: 11,
    color: '#64748b',
    flexShrink: 0,
  },
});

export default Home;