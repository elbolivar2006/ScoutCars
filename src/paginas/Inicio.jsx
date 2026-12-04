import React from 'react';
import { products } from '../components/ListaProductos';
import Producto from '../components/Producto';

function Inicio({ alAgregar, cambiarVista }) {
  const destacados = products.slice(0, 4);

  return (
    <main>
      {/* Banner Superior Horizontal */}
     <section
    className="text-dark text-center py-3 mb-2"
    style={{ backgroundColor: '#ffffff' }}
    >
        <div className="container">
          <h1 className="titulo titulo-inicio fw-bold mb-3">
              Encuentra tu próximo auto de colección.
          </h1>
          <button 
            className="btn btn-scoutcars btn-lg mt-2"
            onClick={() => cambiarVista && cambiarVista('productos')}
          >
            Explorar catálogo completo
          </button>
        </div>
      </section>


{/* 4 Productos Destacados */}
      <section className="container mb-5" aria-labelledby="titulo-destacados">
        <div className="contdestacados">
          <h2 id="titulo-destacados" className="titulo-destacados h3 mb-4">
            Productos Destacados
          </h2>

          <div className="row">
            {destacados.map((item) => (
              <div key={item.id} className="col-md-3 mb-4">
                <Producto
                  producto={item}
                  onAddToCart={alAgregar}
                />
              </div>
            ))}
          </div>
      </div>
    </section>
</main>
);
}


export default Inicio;