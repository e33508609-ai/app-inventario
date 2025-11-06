// 📄 src/utils/generarReportePDF.js
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

/**
 * Genera un reporte PDF con las estadísticas del sistema.
 * @param {Object} stats - Datos de estadísticas del inventario
 */
export const generarReportePDF = async (stats) => {
  try {
    const fecha = new Date().toLocaleDateString('es-ES', { 
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
    });

    const html = `
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; color: #333; }
            h1 { text-align: center; color: #3b82f6; }
            h2 { color: #1e293b; border-bottom: 2px solid #3b82f6; padding-bottom: 4px; }
            .section { margin-bottom: 24px; }
            table { width: 100%; border-collapse: collapse; margin-top: 8px; }
            th, td { padding: 8px; border-bottom: 1px solid #ddd; text-align: left; font-size: 13px; }
            th { background-color: #f1f5f9; }
            .stat-card { background: #f9fafb; padding: 8px 12px; border-radius: 6px; margin-bottom: 6px; }
          </style>
        </head>
        <body>
          <h1>Reporte General</h1>
          <p><strong>Fecha:</strong> ${fecha}</p>

          <div class="section">
            <h2>Resumen General</h2>
            <div class="stat-card"><strong>Total de productos:</strong> ${stats.totalProductos}</div>
            <div class="stat-card"><strong>Total de categorías:</strong> ${stats.totalCategorias}</div>
            <div class="stat-card"><strong>Valor total inventario:</strong> $${stats.valorTotalInventario.toLocaleString()}</div>
            <div class="stat-card"><strong>Productos con bajo stock:</strong> ${stats.productosBajoStock}</div>
            <div class="stat-card"><strong>Movimientos de hoy:</strong> ${stats.movimientosHoy}</div>
          </div>

          <div class="section">
            <h2>Distribución por Categoría</h2>
            <table>
              <tr><th>Categoría</th><th>Cantidad</th></tr>
              ${Object.entries(stats.productosPorCategoria).map(
                ([categoria, cantidad]) => `
                  <tr><td>${categoria}</td><td>${cantidad}</td></tr>`
              ).join('')}
            </table>
          </div>

          <div class="section">
            <h2>Movimientos Recientes</h2>
            <table>
              <tr><th>ID</th><th>Producto</th><th>Tipo</th><th>Cantidad</th><th>Fecha</th></tr>
              ${stats.movimientosRecientes.map(m => `
                <tr>
                  <td>${m.id_movimiento || ''}</td>
                  <td>${m.nombre_producto || ''}</td>
                  <td>${m.tipo || ''}</td>
                  <td>${m.cantidad || ''}</td>
                  <td>${new Date(m.fecha).toLocaleDateString()}</td>
                </tr>
              `).join('')}
            </table>
          </div>

          <footer style="text-align:center; margin-top:40px; font-size:12px; color:#64748b;">
            Sistema de Inventario - Generado automáticamente
          </footer>
        </body>
      </html>
    `;

    const { uri } = await Print.printToFileAsync({ html });
  

    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: 'Compartir Reporte',
      UTI: 'com.adobe.pdf',
    });

  } catch (error) {
    console.error("❌ Error al generar PDF:", error);
  }
};
