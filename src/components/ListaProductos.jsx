import React, { useState, useEffect } from 'react';
import Producto from './Producto';
import { catalogoApi } from '../services/api';

function ListaProductos({ onAddToCart, alAgregar }) {
  const manejarAgregar = onAddToCart || alAgregar;
  const [lista, setLista] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('TODAS');
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    Promise.all([
      catalogoApi.listarProductos(),
      catalogoApi.listarCategorias()
    ])
      .then(([prods, cats]) => {
        setLista(prods);
        setCategorias(cats);
      })
      .catch(() => {
        setLista(products);
      })
      .finally(() => setCargando(false));
  }, []);

  const productosFiltrados = lista.filter((item) => {
    const coincideNombre = item.Nombre.toLowerCase().includes(busqueda.toLowerCase());
    const coincideCat =
      categoriaSeleccionada === 'TODAS' ||
      item.categoria?.id === Number(categoriaSeleccionada);
    return coincideNombre && coincideCat;
  });

  return (
    <section className="container my-4" aria-label="Catálogo de autos a escala">
      {/* Barra de búsqueda y filtro por categoría */}
      <div className="row g-2 mb-4 align-items-center">
        <div className="col-md-6">
          <label htmlFor="buscar-producto" className="visually-hidden">Buscar modelo</label>
          <input
            id="buscar-producto"
            type="search"
            className="form-control"
            placeholder="Buscar modelo de auto a escala..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <div className="col-md-6">
          <label htmlFor="filtro-categoria" className="visually-hidden">Filtrar por categoría</label>
          <select
            id="filtro-categoria"
            className="form-select"
            value={categoriaSeleccionada}
            onChange={(e) => setCategoriaSeleccionada(e.target.value)}
          >
            <option value="TODAS">Todas las categorías</option>
            {categorias.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      {cargando ? (
        <div className="text-center py-5">
          <div className="spinner-border text-danger" role="status" />
          <p className="mt-2">Cargando catálogo desde el servidor...</p>
        </div>
      ) : (
        <div className="row">
          {productosFiltrados.map((item) => (
            <div key={item.id} className="col-md-4 mb-4">
              <div className="position-relative h-100">
                {item.categoria && (
                  <span className="badge bg-dark position-absolute top-0 start-0 m-2" style={{ zIndex: 2 }}>
                    {item.categoria.nombre}
                  </span>
                )}
                {item.stock !== undefined && (
                  <span
                    className={`badge position-absolute top-0 end-0 m-2 ${
                      item.stock === 0 ? 'bg-danger' : item.stockBajo ? 'bg-warning text-dark' : 'bg-success'
                    }`}
                    style={{ zIndex: 2 }}
                  >
                    {item.stock === 0 ? 'Sin stock' : `Stock: ${item.stock}`}
                  </span>
                )}
                <Producto producto={item} onAddToCart={manejarAgregar} />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default ListaProductos;

export const products = [
  { id: 1, Nombre: "BMW M3", Precio: 25000, img: 'src/assets/img/bmw_m3.jpg' },
  { id: 2, Nombre: "Formula 1", Precio: 25000, img: 'src/assets/img/formula 1.jpg' },
  { id: 4, Nombre: "Lamborghini", Precio: 25000, img: 'src/assets/img/Lamborghini.jpeg' },
  { id: 5, Nombre: "Ferrari F70", Precio: 35000, img: 'src/assets/img/Ferrari1.jpg' },
  { id: 6, Nombre: "BMW M2", Precio: 20000, img: 'src/assets/img/bmwm2.jpg' },
  { id: 7, Nombre: "Cadilla Escalade", Precio: 28000, img: 'src/assets/img/escalade.jpg' },
  { id: 8, Nombre: "FORD F150", Precio: 27000, img: 'src/assets/img/F150.jpg' },
  { id: 9, Nombre: "MERCEDES-BENZ CLE 53", Precio: 23000, img: 'src/assets/img/mercedesbenz.jpg' },
  { id: 10, Nombre: "BRABUS", Precio: 21000, img: 'src/assets/img/brabus.jpg' },
  { id: 11, Nombre: "PORSHE 911", Precio: 26500, img: 'src/assets/img/991.JPG' },
  { id: 12, Nombre: "bugatticentodieci", Precio: 40000, img: 'src/assets/img/bugatticentodieci.jpg' },
  { id: 13, Nombre: "CHEVROLET CAMARO", Precio: 15000, img: 'src/assets/img/camaro.jpg' }
];