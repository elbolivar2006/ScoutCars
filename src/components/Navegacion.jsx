import React from 'react';

function Navegacion({ cambiarVista, vista, totalItems = 0, usuario = null, alCerrarSesion }) {
  const puedeVerPanel = usuario && (usuario.rol === 'ADMIN' || usuario.rol === 'VENDEDOR');

  return (
    <nav className="navegacion d-flex flex-wrap align-items-center justify-content-center gap-2">
      <a 
        href="#inicio" 
        onClick={(e) => { e.preventDefault(); cambiarVista('inicio'); }}
        className={vista === 'inicio' ? 'active' : ''}
      >
        Inicio
      </a>

      <a 
        href="#productos" 
        onClick={(e) => { e.preventDefault(); cambiarVista('productos'); }}
        className={vista === 'productos' ? 'active' : ''}
      >
        Productos
      </a>

      <a 
        href="#mi-cuenta" 
        onClick={(e) => { e.preventDefault(); cambiarVista('mi-cuenta'); }}
        className={vista === 'mi-cuenta' ? 'active' : ''}
      >
        {usuario ? `👤 ${usuario.nombre} (${usuario.rol})` : 'Mi Cuenta'}
      </a>

      <a 
        href="#carrito" 
        onClick={(e) => { e.preventDefault(); cambiarVista('carrito'); }}
        className={vista === 'carrito' ? 'active' : ''}
      >
        🛒 Carrito {totalItems > 0 && <span className="badge bg-danger ms-1">{totalItems}</span>}
      </a>

      {puedeVerPanel && (
        <a 
          href="#admin" 
          onClick={(e) => { e.preventDefault(); cambiarVista('admin'); }}
          className={vista === 'admin' ? 'active text-warning fw-bold' : 'text-warning'}
        >
          {usuario.rol === 'ADMIN' ? '⚙️ Admin' : '📋 Panel Ventas'}
        </a>
      )}

      {usuario && alCerrarSesion && (
        <button 
          type="button" 
          onClick={alCerrarSesion}
          className="btn btn-sm btn-outline-light ms-2"
        >
          Cerrar Sesión
        </button>
      )}
    </nav>
  );
}

export default Navegacion;