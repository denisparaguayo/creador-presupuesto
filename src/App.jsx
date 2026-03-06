import React, { useState, useRef } from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

const App = () => {
	const [paso, setPaso] = useState(1);
	const [datos, setDatos] = useState({
		cliente: '',
		proyecto: '',
		fecha: new Date().toLocaleDateString('es-PY'),
	});

	const [items, setItems] = useState([
		{ id: 1, descripcion: '', unidad: 'un', cantidad: 1, precio: 0 },
	]);

	const facturaRef = useRef();

	// --- Lógica de Negocio ---
	const agregarFila = () => {
		setItems([
			...items,
			{ id: Date.now(), descripcion: '', unidad: 'un', cantidad: 1, precio: 0 },
		]);
	};

	const eliminarFila = (id) => {
		if (items.length > 1) setItems(items.filter((item) => item.id !== id));
	};

	const actualizarItem = (id, campo, valor) => {
		setItems(
			items.map((item) => (item.id === id ? { ...item, [campo]: valor } : item))
		);
	};

	const subtotal = items.reduce(
		(acc, item) => acc + item.cantidad * item.precio,
		0
	);
	const iva = subtotal * 0.1;
	const totalGeneral = subtotal + iva;

	// --- Generación de PDF (Limpia) ---
	const generarPDF = async () => {
		const elemento = facturaRef.current;
		try {
			const canvas = await html2canvas(elemento, {
				scale: 2,
				useCORS: true,
				allowTaint: true,
				backgroundColor: '#ffffff',
				width: 800,
				windowWidth: 800,
			});

			const imgData = canvas.toDataURL('image/png');
			const pdf = new jsPDF('p', 'mm', 'a4');
			const pdfWidth = pdf.internal.pageSize.getWidth();
			const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

			pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
			pdf.save(`Presupuesto_${datos.cliente || 'Obra'}.pdf`);
		} catch (e) {
			alert('Error al crear el PDF. Verifica los datos.');
		}
	};

	return (
		<div className="container-main">
			{/* INDICADOR DE PASOS */}
			<div className="stepper">
				<div className={`step ${paso >= 1 ? 'active' : ''}`}>1</div>
				<div className={`step ${paso >= 2 ? 'active' : ''}`}>2</div>
				<div className={`step ${paso >= 3 ? 'active' : ''}`}>3</div>
			</div>

			{/* PASO 1: DATOS CLIENTE */}
			{paso === 1 && (
				<div className="card">
					<h2 style={{ marginTop: 0 }}>Datos de Obra</h2>
					<label>Cliente / Empresa</label>
					<input
						type="text"
						value={datos.cliente}
						onChange={(e) => setDatos({ ...datos, cliente: e.target.value })}
						placeholder="Ej: Juan Pérez"
					/>

					<label>Proyecto</label>
					<input
						type="text"
						value={datos.proyecto}
						onChange={(e) => setDatos({ ...datos, proyecto: e.target.value })}
						placeholder="Ej: Edificio Las Palmas - Remodelación"
					/>

					<button className="btn btn-next" onClick={() => setPaso(2)}>
						Siguiente Paso →
					</button>
				</div>
			)}

			{/* PASO 2: CARGA DE ITEMS */}
			{paso === 2 && (
				<div className="card" style={{ maxWidth: '800px' }}>
					<h2 style={{ marginBottom: 10, textAlign: 'center' }}>
						Conceptos del Presupuesto
					</h2>
					{items.map((item) => (
						<div key={item.id} className="item-row">
							<button className="btn-del" onClick={() => eliminarFila(item.id)}>
								✕
							</button>
							<label>Descripción del servicio o material</label>
							<input
								type="text"
								value={item.descripcion}
								onChange={(e) =>
									actualizarItem(item.id, 'descripcion', e.target.value)
								}
							/>

							<div style={{ display: 'flex', gap: '10px' }}>
								<div style={{ flex: 1 }}>
									<label>Unidad</label>
									<select
										value={item.unidad}
										onChange={(e) =>
											actualizarItem(item.id, 'unidad', e.target.value)
										}>
										<option value="un">unidad</option>
										<option value="m2">m²</option>
										<option value="ml">ml </option>
									</select>
								</div>
								<div style={{ flex: 1 }}>
									<label>Cantidad</label>
									<input
										type="number"
										value={item.cantidad}
										onChange={(e) =>
											actualizarItem(
												item.id,
												'cantidad',
												parseFloat(e.target.value) || 0
											)
										}
									/>
								</div>
								<div style={{ flex: 2 }}>
									<label>Precio Unitario (Gs)</label>
									<input
										type="number"
										value={item.precio}
										onChange={(e) =>
											actualizarItem(
												item.id,
												'precio',
												parseFloat(e.target.value) || 0
											)
										}
									/>
								</div>
							</div>
						</div>
					))}
					<button className="btn btn-add" onClick={agregarFila}>
						+ Agregar Mas Items
					</button>

					<div style={{ display: 'flex', justifyContent: 'space-between' }}>
						<button className="btn btn-back" onClick={() => setPaso(1)}>
							← Atrás
						</button>
						<button
							className="btn btn-next"
							style={{ width: '48%' }}
							onClick={() => setPaso(3)}>
							Vista Previa →
						</button>
					</div>
				</div>
			)}

			{/* PASO 3: VISTA PREVIA Y PDF */}
			{paso === 3 && (
				<div style={{ textAlign: 'center' }}>
					<div
						style={{
							maxWidth: '800px',
							margin: '0 auto 20px',
							display: 'flex',
							gap: '10px',
						}}>
						<button className="btn btn-back" onClick={() => setPaso(2)}>
							← Editar Datos
						</button>
						<button className="btn btn-download" onClick={generarPDF}>
							📥 Descargar PDF Ahora
						</button>
					</div>

					<div id="pdf-area" ref={facturaRef}>
						<div className="pdf-header">
							<div style={{ textAlign: 'left' }}>
								{/* LOGO */}
								<img src="/logo.jpeg" alt="Logo Empresa" className="pdf-logo" />

								{/* NÚMERO DE TELÉFONO ESTILIZADO */}
								<span className="tel-presupuesto">Cel: 0986 670 614</span>
							</div>

							<div style={{ textAlign: 'right', marginTop: '10px' }}>
								<p style={{ margin: '2px 0' }}>
									<b>Fecha:</b> {datos.fecha}
								</p>
								<p style={{ margin: '2px 0' }}>
									<b>Proyecto:</b> {datos.proyecto}
								</p>
							</div>
						</div>

						<div style={{ textAlign: 'left', marginBottom: '30px' }}>
							<label style={{ display: 'block', color: '#999' }}>
								Cliente:{' '}
								<span style={{ fontSize: '16px', fontWeight: 'bold' }}>
									{datos.cliente ||
										'...................................................'}
								</span>
							</label>
						</div>

						<table className="pdf-table">
							<thead>
								<tr>
									<th>Descripción</th>
									<th style={{ textAlign: 'center' }}>Cant.</th>
									<th style={{ textAlign: 'center' }}>Unid.</th>
									<th style={{ textAlign: 'right' }}>Precio</th>
									<th style={{ textAlign: 'right' }}>Subtotal</th>
								</tr>
							</thead>
							<tbody>
								{items.map((item) => (
									<tr key={item.id}>
										<td style={{ fontWeight: 'bold' }}>
											{item.descripcion || 'Sin descripción'}
										</td>
										<td style={{ textAlign: 'center' }}>{item.cantidad}</td>
										<td style={{ textAlign: 'center' }}>{item.unidad}</td>
										<td style={{ textAlign: 'right' }}>
											{item.precio.toLocaleString('es-PY')}
										</td>
										<td style={{ textAlign: 'right', fontWeight: 'bold' }}>
											{(item.cantidad * item.precio).toLocaleString('es-PY')}
										</td>
									</tr>
								))}
							</tbody>
						</table>

						<div className="pdf-total-box">
							<div className="total-row">
								<span>Subtotal:</span>
								<span>{subtotal.toLocaleString('es-PY')}</span>
							</div>
							<div
								className="total-row"
								style={{
									borderBottom: '1px solid #eee',
									paddingBottom: '10px',
								}}>
								<span>IVA (10%):</span>
								<span>{iva.toLocaleString('es-PY')}</span>
							</div>
							<div className="total-final">
								<span>TOTAL: </span>
								<span>{totalGeneral.toLocaleString('es-PY')} Gs.</span>
							</div>
						</div>

						<div
							style={{
								marginTop: '100px',
								borderTop: '1px solid #eee',
								paddingTop: '20px',
								fontSize: '10px',
								color: '#999',
								textAlign: 'center',
							}}>
							<p>
								Validez del presupuesto: 15 días. Sujeto a verificación de
								medidas en obra.
							</p>
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

export default App;
