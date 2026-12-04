function Footer({ cambiarVista }) {
  const ir = (vista) => (e) => {
    e.preventDefault();
    if (cambiarVista) cambiarVista(vista);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="pie-scoutcars mt-5">
      <div className="container py-4">
        <div className="row g-4">
          <section className="col-12 col-md-4" aria-labelledby="pie-sobre">
            <h2 id="pie-sobre" className="pie-titulo">ScoutCars</h2>
            <p className="mb-0">
              Tienda online de autos a escala y coleccionables. Modelos 1:18 y 1:24
              de marcas deportivas, hiperdeportivos, SUV y muscle cars.
            </p>
          </section>

          <nav className="col-6 col-md-4" aria-labelledby="pie-navegacion">
            <h2 id="pie-navegacion" className="pie-titulo">Navegación</h2>
            <ul className="list-unstyled mb-0">
              <li><a href="#inicio" onClick={ir('inicio')}>Inicio</a></li>
              <li><a href="#productos" onClick={ir('productos')}>Productos</a></li>
              <li><a href="#mi-cuenta" onClick={ir('mi-cuenta')}>Mi Cuenta</a></li>
              <li><a href="#carrito" onClick={ir('carrito')}>Carrito</a></li>
            </ul>
          </nav>

          <section className="col-6 col-md-4" aria-labelledby="pie-contacto">
            <h2 id="pie-contacto" className="pie-titulo">Contacto</h2>
            <address className="mb-0">
              ScoutCars SpA<br />
              Gran Avenida 4500, San Miguel, Santiago<br />
              <a href="mailto:contacto@scoutcars.cl">contacto@scoutcars.cl</a>
            </address>
          </section>
        </div>

        <hr className="pie-separador" />
        <p className="text-center small mb-0">
          © {new Date().getFullYear()} ScoutCars — Proyecto académico DSY1104 Desarrollo Fullstack II, Duoc UC.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
