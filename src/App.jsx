import React, { useState, useRef } from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

const App = () => {
  const [paso, setPaso] = useState(1);
  const [datos, setDatos] = useState({
    cliente: '',
    proyecto: 'EDIFICIO HERRERA',
    fecha: new Date().toLocaleDateString('es-PY'),
  });

  const [items, setItems] = useState([
    { id: 1, descripcion: '', unidad: 'un', cantidad: 1, precio: 0 }
  ]);

  const facturaRef = useRef();

  // --- Lógica de Negocio ---
  const agregarFila = () => {
    setItems([...items, { id: Date.now(), descripcion: '', unidad: 'un', cantidad: 1, precio: 0 }]);
  };

  const eliminarFila = (id) => {
    if (items.length > 1) setItems(items.filter(item => item.id !== id));
  };

  const actualizarItem = (id, campo, valor) => {
    setItems(items.map(item => item.id === id ? { ...item, [campo]: valor } : item));
  };

  const subtotal = items.reduce((acc, item) => acc + (item.cantidad * item.precio), 0);
  const iva = subtotal * 0.10;
  const totalGeneral = subtotal + iva;

  // --- Generación de PDF (Limpia) ---
  const generarPDF = async () => {
    const elemento = facturaRef.current;
    try {
      const canvas = await html2canvas(elemento, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",
        width: 800,
        windowWidth: 800
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Presupuesto_${datos.cliente || 'Obra'}.pdf`);
    } catch (e) {
      alert("Error al crear el PDF. Verifica los datos.");
    }
  };

  return (
    <div className="container-main">
      <style>{`
        .container-main { font-family: 'Segoe UI', Arial, sans-serif; background: #f4f7f6; min-height: 100 screen; color: #333; padding: 20px; }
        .card { background: white; max-width: 600px; margin: 20px auto; padding: 30px; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); }
        .stepper { display: flex; justify-content: space-around; max-width: 400px; margin: 0 auto 30px; }
        .step { width: 35px; height: 35px; border-radius: 50%; background: #ddd; display: flex; align-items: center; justify-content: center; font-weight: bold; color: white; }
        .step.active { background: #2c3e50; }
        
        input, select { width: 100%; padding: 12px; margin: 8px 0; border: 1px solid #ccc; border-radius: 6px; box-sizing: border-box; font-size: 16px; }
        label { font-size: 12px; font-weight: bold; text-transform: uppercase; color: #7f8c8d; }
        
        .btn { width: 100%; padding: 15px; border: none; border-radius: 6px; font-weight: bold; cursor: pointer; font-size: 14px; margin-top: 10px; transition: 0.3s; }
        .btn-primary { background: #2c3e50; color: white; }
        .btn-next { background: #27ae60; color: white; }
        .btn-add { background: transparent; border: 2px dashed #bdc3c7; color: #7f8c8d; margin-bottom: 20px; }
        .btn-back { background: #ecf0f1; color: #7f8c8d; width: 48%; }
        .btn-download { background: #e67e22; color: white; font-size: 18px; }

        .item-row { background: #f9f9f9; padding: 15px; border-radius: 8px; margin-bottom: 15px; position: relative; border: 1px solid #eee; }
        .btn-del { position: absolute; top: 10px; right: 10px; color: #e74c3c; background: none; border: none; cursor: pointer; font-size: 18px; }

        /* Estilos del PDF */
        #pdf-area { background: white; width: 800px; padding: 50px; color: #000; margin: 0 auto; border: 1px solid #ddd; }
        .pdf-header { border-bottom: 3px solid #000; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: center; }
        .pdf-table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        .pdf-table th { border-bottom: 2px solid #000; padding: 12px; text-align: left; font-size: 12px; text-transform: uppercase; }
        .pdf-table td { padding: 12px; border-bottom: 1px solid #eee; font-size: 14px; }
        .pdf-total-box { margin-left: auto; width: 250px; margin-top: 30px; }
        .total-row { display: flex; justify-content: space-between; padding: 5px 0; }
        .total-final { background: #000; color: white; padding: 8px; margin-top: 10px; font-weight: bold; font-size: 20px; }

        @media (max-width: 600px) {
          .card { padding: 15px; }
          .btn-back { width: 100%; }
        }
      `}</style>

      {/* INDICADOR DE PASOS */}
      <div className="stepper">
        <div className={`step ${paso >= 1 ? 'active' : ''}`}>1</div>
        <div className={`step ${paso >= 2 ? 'active' : ''}`}>2</div>
        <div className={`step ${paso >= 3 ? 'active' : ''}`}>3</div>
      </div>

      {/* PASO 1: DATOS CLIENTE */}
      {paso === 1 && (
        <div className="card">
          <h2 style={{marginTop: 0}}>Datos de Obra</h2>
          <label>Cliente / Empresa</label>
          <input type="text" value={datos.cliente} onChange={(e) => setDatos({...datos, cliente: e.target.value})} placeholder="Ej: Juan Pérez" />
          
          <label>Proyecto</label>
          <input type="text" value={datos.proyecto} onChange={(e) => setDatos({...datos, proyecto: e.target.value})} />
          
          <button className="btn btn-next" onClick={() => setPaso(2)}>Siguiente Paso →</button>
        </div>
      )}

      {/* PASO 2: CARGA DE ITEMS */}
      {paso === 2 && (
        <div className="card" style={{maxWidth: '800px'}}>
          <h2>Conceptos del Presupuesto</h2>
          {items.map((item) => (
            <div key={item.id} className="item-row">
              <button className="btn-del" onClick={() => eliminarFila(item.id)}>✕</button>
              <label>Descripción del servicio o material</label>
              <input type="text" value={item.descripcion} onChange={(e) => actualizarItem(item.id, 'descripcion', e.target.value)} />
              
              <div style={{display: 'flex', gap: '10px'}}>
                <div style={{flex: 1}}>
                  <label>Unidad</label>
                  <select value={item.unidad} onChange={(e) => actualizarItem(item.id, 'unidad', e.target.value)}>
                    <option value="un">un</option>
                    <option value="m2">m²</option>
                    <option value="ml">ml</option>
                  </select>
                </div>
                <div style={{flex: 1}}>
                  <label>Cantidad</label>
                  <input type="number" value={item.cantidad} onChange={(e) => actualizarItem(item.id, 'cantidad', parseFloat(e.target.value) || 0)} />
                </div>
                <div style={{flex: 2}}>
                  <label>Precio Unitario (Gs)</label>
                  <input type="number" value={item.precio} onChange={(e) => actualizarItem(item.id, 'precio', parseFloat(e.target.value) || 0)} />
                </div>
              </div>
            </div>
          ))}
          <button className="btn btn-add" onClick={agregarFila}>+ Agregar concepto</button>
          
          <div style={{display: 'flex', justifyContent: 'space-between'}}>
            <button className="btn btn-back" onClick={() => setPaso(1)}>← Atrás</button>
            <button className="btn btn-next" style={{width: '48%'}} onClick={() => setPaso(3)}>Vista Previa →</button>
          </div>
        </div>
      )}

      {/* PASO 3: VISTA PREVIA Y PDF */}
      {paso === 3 && (
        <div style={{textAlign: 'center'}}>
          <div style={{maxWidth: '800px', margin: '0 auto 20px', display: 'flex', gap: '10px'}}>
            <button className="btn btn-back" onClick={() => setPaso(2)}>← Editar Datos</button>
            <button className="btn btn-download" onClick={generarPDF}>📥 Descargar PDF Ahora</button>
          </div>

          <div id="pdf-area" ref={facturaRef}>
            <div className="pdf-header">
              <div style={{textAlign: 'left'}}>
                {/* INSERTAMOS EL LOGO AQUÍ */}
                <img src="/logo.jpeg" alt="Logo Empresa" className="pdf-logo" />
                
              </div>
              
              <div style={{textAlign: 'right', marginTop: '10px'}}>
                <p style={{margin: '2px 0'}}><b>Fecha:</b> {datos.fecha}</p>
                <p style={{margin: '2px 0'}}><b>Proyecto:</b> {datos.proyecto}</p>
              </div>
            </div>

           
            
            <div style={{textAlign: 'left', marginBottom: '40px'}}>
              <label style={{display: 'block', color: '#999'}}>Cliente:</label>
              <span style={{fontSize: '20px', fontWeight: 'bold'}}>{datos.cliente || '...................................................'}</span>
            </div>

            <table className="pdf-table">
              <thead>
                <tr>
                  <th>Descripción</th>
                  <th style={{textAlign: 'center'}}>Cant.</th>
                  <th style={{textAlign: 'center'}}>Unid.</th>
                  <th style={{textAlign: 'right'}}>Precio</th>
                  <th style={{textAlign: 'right'}}>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item.id}>
                    <td style={{fontWeight: 'bold'}}>{item.descripcion || 'Sin descripción'}</td>
                    <td style={{textAlign: 'center'}}>{item.cantidad}</td>
                    <td style={{textAlign: 'center'}}>{item.unidad}</td>
                    <td style={{textAlign: 'right'}}>{item.precio.toLocaleString('es-PY')}</td>
                    <td style={{textAlign: 'right', fontWeight: 'bold'}}>{(item.cantidad * item.precio).toLocaleString('es-PY')}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="pdf-total-box">
              <div className="total-row">
                <span>Subtotal:</span>
                <span>{subtotal.toLocaleString('es-PY')}</span>
              </div>
              <div className="total-row" style={{borderBottom: '1px solid #eee', paddingBottom: '10px'}}>
                <span>IVA (10%):</span>
                <span>{iva.toLocaleString('es-PY')}</span>
              </div>
              <div className="total-final">
                <span>TOTAL:</span>
                <span>{totalGeneral.toLocaleString('es-PY')} Gs.</span>
              </div>
            </div>

            <div style={{marginTop: '100px', borderTop: '1px solid #eee', paddingTop: '20px', fontSize: '10px', color: '#999', textAlign: 'center'}}>
              <p>Validez del presupuesto: 15 días. Sujeto a verificación de medidas en obra.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;