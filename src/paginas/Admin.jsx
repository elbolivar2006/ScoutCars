import React, { useState, useEffect } from 'react';
import { catalogoApi, authApi } from '../services/api';
import 'bootstrap/dist/css/bootstrap.min.css';
import { mostrarAviso, confirmar } from '../components/Avisos';

export default function Admin({ cambiarVista, usuario = null }) {
  const [tab, setTab] = useState('productos');
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [boletas, setBoletas] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  // Formulario de Productos (Solo ADMIN)
  const [formProd, setFormProd] = useState({
    id: null,
    codigo: '',
    Nombre: '',
    descripcion: '',
    Precio: '',
    stock: 10,
    stockCritico: 3,
    img: 'src/assets/img/bmw_m3.jpg',
    categoriaId: ''
  });
  const [isEditingProd, setIsEditingProd] = useState(false);

  // Formulario de Usuarios (Solo ADMIN)
  const [formUser, setFormUser] = useState({
    id: null,
    run: '',
    nombre: '',
    apellidos: '',
    correo: '',
    password: '',
    telefono: '',
    region: 'Región Metropolitana de Santiago',
    comuna: 'San Miguel',
    direccion: '',
    rol: 'VENDEDOR'
  });
  const [isEditingUser, setIsEditingUser] = useState(false);

  const esAdmin = usuario?.rol === 'ADMIN';
  const esVendedor = usuario?.rol === 'VENDEDOR';

  const cargarDatos = async () => {
    try {
      const [prods, cats, bols] = await Promise.all([
        catalogoApi.listarProductos(),
        catalogoApi.listarCategorias(),
        catalogoApi.listarBoletas()
      ]);
      setProductos(prods);
      setCategorias(cats);
      setBoletas(bols);
      if (cats.length > 0 && !formProd.categoriaId) {
        setFormProd((prev) => ({ ...prev, categoriaId: cats[0].id }));
      }

      if (esAdmin) {
        const users = await authApi.listarUsuarios();
        setUsuarios(users);
      }
    } catch (err) {
      console.error('Error cargando datos del panel:', err);
    }
  };

  useEffect(() => {
    if (esAdmin || esVendedor) {
      cargarDatos();
    }
  }, [usuario]);

  if (!usuario || (!esAdmin && !esVendedor)) {
    return (
      <div className="container my-5">
        <div className="alert alert-danger text-center p-4 shadow">
          <h4>⛔ Acceso Restringido</h4>
          <p>Debes iniciar sesión con una cuenta de <strong>Administrador</strong> o <strong>Vendedor</strong> para acceder a este módulo.</p>
          <button className="btn btn-dark" onClick={() => cambiarVista('mi-cuenta')}>
            Ir a Iniciar Sesión
          </button>
        </div>
      </div>
    );
  }

  // Handlers CRUD Productos
  const handleProdSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        codigo: formProd.codigo,
        nombre: formProd.Nombre,
        descripcion: formProd.descripcion,
        precio: Number(formProd.Precio),
        stock: Number(formProd.stock),
        stockCritico: Number(formProd.stockCritico),
        img: formProd.img,
        categoriaId: Number(formProd.categoriaId)
      };

      if (isEditingProd) {
        await catalogoApi.actualizarProducto(formProd.id, payload);
        setIsEditingProd(false);
      } else {
        await catalogoApi.crearProducto(payload);
      }

      setFormProd({
        id: null,
        codigo: '',
        Nombre: '',
        descripcion: '',
        Precio: '',
        stock: 10,
        stockCritico: 3,
        img: 'src/assets/img/bmw_m3.jpg',
        categoriaId: categorias[0]?.id || ''
      });
      cargarDatos();
    } catch (err) {
      mostrarAviso(err.message, 'error');
    }
  };

  const handleEditProd = (prod) => {
    setFormProd({
      id: prod.id,
      codigo: prod.codigo || '',
      Nombre: prod.Nombre,
      descripcion: prod.descripcion || '',
      Precio: prod.Precio,
      stock: prod.stock ?? 0,
      stockCritico: prod.stockCritico ?? 3,
      img: prod.img || '',
      categoriaId: prod.categoria?.id || categorias[0]?.id || ''
    });
    setIsEditingProd(true);
  };

  const handleDeleteProd = async (id) => {
    if (!(await confirmar('¿Eliminar este vehículo de la base de datos?'))) return;
    try {
      await catalogoApi.eliminarProducto(id);
      cargarDatos();
    } catch (err) {
      mostrarAviso(err.message, 'error');
    }
  };

  // Handlers CRUD Usuarios
  const handleUserSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditingUser) {
        await authApi.actualizarUsuario(formUser.id, formUser);
        setIsEditingUser(false);
      } else {
        await authApi.crearUsuario(formUser);
      }
      setFormUser({
        id: null, run: '', nombre: '', apellidos: '', correo: '', password: '',
        telefono: '', region: 'Región Metropolitana de Santiago', comuna: 'San Miguel',
        direccion: '', rol: 'VENDEDOR'
      });
      cargarDatos();
    } catch (err) {
      mostrarAviso(err.message, 'error');
    }
  };

  const handleEditUser = (u) => {
    setFormUser({ ...u, password: '' });
    setIsEditingUser(true);
  };

  const handleDeleteUser = async (id) => {
    if (!(await confirmar('¿Eliminar este usuario del sistema?'))) return;
    try {
      await authApi.eliminarUsuario(id);
      cargarDatos();
    } catch (err) {
      mostrarAviso(err.message, 'error');
    }
  };

  const productosFiltrados = productos.filter((p) =>
    p.Nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.codigo && p.codigo.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const productosCriticos = productos.filter((p) => p.stockBajo);
  const totalVentasReales = boletas.reduce((acc, b) => acc + Number(b.total), 0);

  return (
    <div className="container-fluid bg-light min-vh-100 py-4 text-dark">
      <div className="row">
        {/* Sidebar */}
        <nav className="col-md-3 col-lg-2 d-md-block bg-dark text-white rounded p-3 mb-4">
          <h4 className="text-center py-2 text-uppercase fw-bold text-warning">
            {esAdmin ? 'ScoutCars Admin' : 'Panel Vendedor'}
          </h4>
          <p className="text-center small text-light mb-2">
            {usuario.nombre} ({usuario.rol})
          </p>
          <hr className="bg-secondary" />
          <ul className="nav flex-column">
            <li className="nav-item mb-2">
              <button
                onClick={() => setTab('productos')}
                className={`nav-link text-white border-0 text-start w-100 rounded ${tab === 'productos' ? 'bg-primary' : 'bg-transparent'}`}
              >
                🚗 Catálogo e Inventario
              </button>
            </li>
            <li className="nav-item mb-2">
              <button
                onClick={() => setTab('boletas')}
                className={`nav-link text-white border-0 text-start w-100 rounded ${tab === 'boletas' ? 'bg-primary' : 'bg-transparent'}`}
              >
                🧾 Órdenes y Boletas ({boletas.length})
              </button>
            </li>
            {esAdmin && (
              <li className="nav-item mb-2">
                <button
                  onClick={() => setTab('usuarios')}
                  className={`nav-link text-white border-0 text-start w-100 rounded ${tab === 'usuarios' ? 'bg-primary' : 'bg-transparent'}`}
                >
                  👥 Usuarios y Roles ({usuarios.length})
                </button>
              </li>
            )}
          </ul>
        </nav>

        {/* Contenido Principal */}
        <main className="col-md-9 ms-sm-auto col-lg-10 px-md-4">
          <div className="d-flex justify-content-between align-items-center pt-3 pb-2 mb-3 border-bottom">
            <h1 className="h2 fw-bold">Panel de Gestión — ScoutCars</h1>
          </div>

          {/* Tarjetas Resumen */}
          <div className="row text-white mb-4">
            <div className="col-md-4 mb-3">
              <div className="card bg-success p-3 shadow-sm border-0">
                <h5>Ventas Totales Confirmadas</h5>
                <h3>${totalVentasReales.toLocaleString('es-CL')}</h3>
              </div>
            </div>
            <div className="col-md-4 mb-3">
              <div className="card bg-primary p-3 shadow-sm border-0">
                <h5>Órdenes Emitidas</h5>
                <h3>{boletas.length}</h3>
              </div>
            </div>
            <div className="col-md-4 mb-3">
              <div className="card bg-danger p-3 shadow-sm border-0">
                <h5>Alertas Stock Crítico</h5>
                <h3>{productosCriticos.length} modelos</h3>
              </div>
            </div>
          </div>

          {/* Alerta visual de Stock Crítico */}
          {productosCriticos.length > 0 && (
            <div className="alert alert-warning shadow-sm">
              <strong>⚠️ Alerta de Stock Crítico:</strong> Los siguientes modelos tienen stock igual o inferior al mínimo:{" "}
              {productosCriticos.map((p) => `${p.Nombre} (${p.stock} unid.)`).join(", ")}.
            </div>
          )}

          {/* TAB 1: PRODUCTOS */}
          {tab === 'productos' && (
            <>
              {esAdmin && (
                <div className="card shadow-sm mb-4 border-0">
                  <div className="card-header bg-dark text-white">
                    <h5 className="mb-0">{isEditingProd ? '✏️ Editar Vehículo' : '➕ Agregar Nuevo Auto al Catálogo'}</h5>
                  </div>
                  <div className="card-body">
                    <form onSubmit={handleProdSubmit} className="row g-3">
                      <div className="col-md-2">
                        <label htmlFor="prod-codigo" className="form-label">Código</label>
                        <input id="prod-codigo" autoComplete="off" type="text" className="form-control" placeholder="SC013" value={formProd.codigo} onChange={(e) => setFormProd({ ...formProd, codigo: e.target.value })} required minLength={3} />
                      </div>
                      <div className="col-md-4">
                        <label htmlFor="prod-nombre" className="form-label">Nombre / Modelo</label>
                        <input id="prod-nombre" autoComplete="off" type="text" className="form-control" value={formProd.Nombre} onChange={(e) => setFormProd({ ...formProd, Nombre: e.target.value })} required />
                      </div>
                      <div className="col-md-3">
                        <label htmlFor="prod-categoria" className="form-label">Categoría</label>
                        <select id="prod-categoria" className="form-select" value={formProd.categoriaId} onChange={(e) => setFormProd({ ...formProd, categoriaId: e.target.value })} required>
                          {categorias.map((c) => (
                            <option key={c.id} value={c.id}>{c.nombre}</option>
                          ))}
                        </select>
                      </div>
                      <div className="col-md-3">
                        <label htmlFor="prod-precio" className="form-label">Precio ($)</label>
                        <input id="prod-precio" autoComplete="off" type="number" className="form-control" value={formProd.Precio} onChange={(e) => setFormProd({ ...formProd, Precio: e.target.value })} required min={0} />
                      </div>
                      <div className="col-md-2">
                        <label htmlFor="prod-stock" className="form-label">Stock</label>
                        <input id="prod-stock" autoComplete="off" type="number" className="form-control" value={formProd.stock} onChange={(e) => setFormProd({ ...formProd, stock: e.target.value })} required min={0} />
                      </div>
                      <div className="col-md-2">
                        <label htmlFor="prod-stock-critico" className="form-label">Stock Crítico</label>
                        <input id="prod-stock-critico" autoComplete="off" type="number" className="form-control" value={formProd.stockCritico} onChange={(e) => setFormProd({ ...formProd, stockCritico: e.target.value })} required min={0} />
                      </div>
                      <div className="col-md-4">
                        <label htmlFor="prod-img" className="form-label">Imagen</label>
                        <input id="prod-img" autoComplete="off" type="text" className="form-control" value={formProd.img} onChange={(e) => setFormProd({ ...formProd, img: e.target.value })} />
                      </div>
                      <div className="col-md-4">
                        <label htmlFor="prod-descripcion" className="form-label">Descripción</label>
                        <input id="prod-descripcion" autoComplete="off" type="text" className="form-control" value={formProd.descripcion} onChange={(e) => setFormProd({ ...formProd, descripcion: e.target.value })} />
                      </div>
                      <div className="col-12 text-end">
                        {isEditingProd && (
                          <button type="button" className="btn btn-secondary me-2" onClick={() => setIsEditingProd(false)}>
                            Cancelar
                          </button>
                        )}
                        <button type="submit" className="btn btn-success px-4">
                          {isEditingProd ? 'Actualizar Vehículo' : 'Guardar Vehículo'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              <div className="card shadow-sm border-0">
                <div className="card-header bg-white d-flex justify-content-between align-items-center py-3">
                  <h5 className="mb-0 fw-bold">Inventario de Autos a Escala</h5>
                  <input
                    type="search"
                    aria-label="Buscar vehículo por nombre o código"
                    className="form-control w-25"
                    placeholder="Buscar por nombre o código..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="card-body p-0">
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-dark">
                        <tr>
                          <th>Código</th>
                          <th>Imagen</th>
                          <th>Modelo</th>
                          <th>Categoría</th>
                          <th>Precio</th>
                          <th>Stock</th>
                          {esAdmin && <th className="text-center">Acciones</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {productosFiltrados.map((prod) => (
                          <tr key={prod.id} className={prod.stockBajo ? 'table-warning' : ''}>
                            <td><code>{prod.codigo}</code></td>
                            <td>
                              <img src={prod.img} alt={prod.Nombre} style={{ width: '50px', height: '40px', objectFit: 'cover' }} className="rounded" />
                            </td>
                            <td className="fw-bold">{prod.Nombre}</td>
                            <td>{prod.categoria?.nombre || 'Sin categoría'}</td>
                            <td>${Number(prod.Precio).toLocaleString('es-CL')}</td>
                            <td>
                              <span className={`badge ${prod.stockBajo ? 'bg-danger' : 'bg-success'}`}>
                                {prod.stock} unid. {prod.stockBajo && '(Crítico)'}
                              </span>
                            </td>
                            {esAdmin && (
                              <td className="text-center">
                                <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleEditProd(prod)}>✏️ Editar</button>
                                <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteProd(prod.id)}>🗑️ Eliminar</button>
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* TAB 2: ÓRDENES Y BOLETAS (ADMIN y VENDEDOR) */}
          {tab === 'boletas' && (
            <div className="card shadow-sm border-0">
              <div className="card-header bg-dark text-white">
                <h5 className="mb-0">🧾 Historial General de Órdenes / Boletas Emitidas</h5>
              </div>
              <div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table table-striped align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>N° Orden</th>
                        <th>Fecha</th>
                        <th>Cliente</th>
                        <th>Dirección</th>
                        <th>Detalle</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {boletas.length === 0 ? (
                        <tr><td colSpan="6" className="text-center py-4 text-muted">No hay boletas registradas aún.</td></tr>
                      ) : (
                        boletas.map((b) => (
                          <tr key={b.id}>
                            <td className="fw-bold">{b.numeroOrden}</td>
                            <td>{new Date(b.fecha).toLocaleString('es-CL')}</td>
                            <td>{b.usuarioNombre}<br /><small className="text-muted">{b.usuarioCorreo}</small></td>
                            <td>{b.direccionEntrega}, {b.comuna}</td>
                            <td>
                              <ul className="mb-0 ps-3 small">
                                {b.detalles?.map((d) => (
                                  <li key={d.id}>{d.cantidad}x {d.producto?.Nombre}</li>
                                ))}
                              </ul>
                            </td>
                            <td className="fw-bold text-success">${Number(b.total).toLocaleString('es-CL')}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: USUARIOS Y ROLES (Solo ADMIN) */}
          {tab === 'usuarios' && esAdmin && (
            <>
              <div className="card shadow-sm mb-4 border-0">
                <div className="card-header bg-dark text-white">
                  <h5 className="mb-0">{isEditingUser ? '✏️ Editar Usuario' : '➕ Crear Usuario con Rol'}</h5>
                </div>
                <div className="card-body">
                  <form onSubmit={handleUserSubmit} className="row g-3">
                    <div className="col-md-3">
                      <label htmlFor="user-run" className="form-label">RUN</label>
                      <input id="user-run" autoComplete="off" type="text" className="form-control" value={formUser.run} onChange={(e) => setFormUser({ ...formUser, run: e.target.value })} required />
                    </div>
                    <div className="col-md-3">
                      <label htmlFor="user-nombre" className="form-label">Nombre</label>
                      <input id="user-nombre" autoComplete="off" type="text" className="form-control" value={formUser.nombre} onChange={(e) => setFormUser({ ...formUser, nombre: e.target.value })} required />
                    </div>
                    <div className="col-md-3">
                      <label htmlFor="user-apellidos" className="form-label">Apellidos</label>
                      <input id="user-apellidos" autoComplete="off" type="text" className="form-control" value={formUser.apellidos} onChange={(e) => setFormUser({ ...formUser, apellidos: e.target.value })} required />
                    </div>
                    <div className="col-md-3">
                      <label htmlFor="user-rol" className="form-label">Rol</label>
                      <select id="user-rol" className="form-select" value={formUser.rol} onChange={(e) => setFormUser({ ...formUser, rol: e.target.value })}>
                        <option value="ADMIN">ADMIN</option>
                        <option value="VENDEDOR">VENDEDOR</option>
                        <option value="CLIENTE">CLIENTE</option>
                      </select>
                    </div>
                    <div className="col-md-4">
                      <label htmlFor="user-correo" className="form-label">Correo (@duoc.cl / @gmail.com)</label>
                      <input id="user-correo" autoComplete="off" type="email" className="form-control" value={formUser.correo} onChange={(e) => setFormUser({ ...formUser, correo: e.target.value })} required />
                    </div>
                    <div className="col-md-4">
                      <label htmlFor="user-password" className="form-label">Contraseña {isEditingUser && '(dejar vacío para mantener)'}</label>
                      <input id="user-password" autoComplete="new-password" type="password" className="form-control" value={formUser.password} onChange={(e) => setFormUser({ ...formUser, password: e.target.value })} required={!isEditingUser} />
                    </div>
                    <div className="col-md-4">
                      <label htmlFor="user-direccion" className="form-label">Dirección</label>
                      <input id="user-direccion" autoComplete="off" type="text" className="form-control" value={formUser.direccion} onChange={(e) => setFormUser({ ...formUser, direccion: e.target.value })} required />
                    </div>
                    <div className="col-12 text-end">
                      {isEditingUser && (
                        <button type="button" className="btn btn-secondary me-2" onClick={() => setIsEditingUser(false)}>Cancelar</button>
                      )}
                      <button type="submit" className="btn btn-success px-4">{isEditingUser ? 'Actualizar Usuario' : 'Crear Usuario'}</button>
                    </div>
                  </form>
                </div>
              </div>

              <div className="card shadow-sm border-0">
                <div className="card-header bg-white py-3">
                  <h5 className="mb-0 fw-bold">Usuarios Registrados</h5>
                </div>
                <div className="card-body p-0">
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-dark">
                        <tr>
                          <th>RUN</th>
                          <th>Nombre Completo</th>
                          <th>Correo</th>
                          <th>Rol</th>
                          <th className="text-center">Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {usuarios.map((u) => (
                          <tr key={u.id}>
                            <td>{u.run}</td>
                            <td className="fw-bold">{u.nombre} {u.apellidos}</td>
                            <td>{u.correo}</td>
                            <td>
                              <span className={`badge ${u.rol === 'ADMIN' ? 'bg-danger' : u.rol === 'VENDEDOR' ? 'bg-warning text-dark' : 'bg-info text-dark'}`}>
                                {u.rol}
                              </span>
                            </td>
                            <td className="text-center">
                              <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleEditUser(u)}>✏️ Editar</button>
                              <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteUser(u.id)}>🗑️ Eliminar</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}