import { useState, useEffect } from 'react';
import Encabezado from "./components/Encabezado";
import Navegacion from "./components/Navegacion";
import Inicio from "./paginas/Inicio";
import Productos from "./paginas/Productos";
import Micuenta from "./paginas/Micuenta";
import AgregarCarrito from "./components/AgregarCarrito";
import Admin from "./paginas/Admin";
import { getSession, clearSession, authApi } from "./services/api";
import 'bootstrap/dist/css/bootstrap.min.css';
import "./App.css";
import { AvisosHost, mostrarAviso } from "./components/Avisos";
import Footer from "./components/Footer";

function App() {
  const [vista, setVista] = useState(() => {
    return localStorage.getItem('vistaActual') || 'inicio';
  });

  const [usuario, setUsuario] = useState(() => {
    const sesion = getSession();
    return sesion ? sesion.usuario : null;
  });

  const [elementosCarrito, setElementosCarrito] = useState(() => {
    const guardado = localStorage.getItem('elementosCarrito');
    return guardado ? JSON.parse(guardado) : [];
  });

  // Verifica que el token siga vigente al recargar la página
  useEffect(() => {
    const sesion = getSession();
    if (sesion?.accessToken) {
      authApi.me()
        .then((userActualizado) => setUsuario(userActualizado))
        .catch(() => {
          clearSession();
          setUsuario(null);
        });
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('elementosCarrito', JSON.stringify(elementosCarrito));
  }, [elementosCarrito]);

  const cambiarVistaYGuardar = (nuevaVista) => {
    setVista(nuevaVista);
    localStorage.setItem('vistaActual', nuevaVista);
  };

  const manejarLoginExitoso = (authResponse) => {
    setUsuario(authResponse.usuario);
    if (authResponse.usuario.rol === 'ADMIN' || authResponse.usuario.rol === 'VENDEDOR') {
      cambiarVistaYGuardar('admin');
    } else {
      cambiarVistaYGuardar('productos');
    }
  };

  const manejarCerrarSesion = () => {
    clearSession();
    setUsuario(null);
    cambiarVistaYGuardar('inicio');
  };

  const manejarAgregarAlCarrito = (producto) => {
    if (producto.stock !== undefined && producto.stock <= 0) {
      mostrarAviso('Este vehículo está temporalmente sin stock.', 'error');
      return;
    }
    setElementosCarrito((prev) => {
      const existe = prev.find((item) => item.id === producto.id);
      if (existe) {
        if (producto.stock !== undefined && existe.cantidad + 1 > producto.stock) {
          mostrarAviso(`Solo hay ${producto.stock} unidades disponibles de ${producto.Nombre}.`, 'error');
          return prev;
        }
        return prev.map((item) =>
          item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item
        );
      }
      return [...prev, { ...producto, cantidad: 1 }];
    });
    mostrarAviso(`¡${producto.Nombre || producto.nombre} agregado al carrito!`, 'exito');
  };

  const manejarEliminarDelCarrito = (id) => {
    setElementosCarrito((prev) => prev.filter((item) => item.id !== id));
  };

  const manejarActualizarCantidad = (id, nuevaCantidad) => {
    if (nuevaCantidad < 1) return;
    setElementosCarrito((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          if (item.stock !== undefined && nuevaCantidad > item.stock) {
            mostrarAviso(`Stock máximo disponible: ${item.stock}`, 'error');
            return item;
          }
          return { ...item, cantidad: nuevaCantidad };
        }
        return item;
      })
    );
  };

  const manejarVaciarCarrito = () => setElementosCarrito([]);

  const totalItems = elementosCarrito.reduce((acc, item) => acc + item.cantidad, 0);

  return (
    <div>
      <AvisosHost />
      <Encabezado />
      <Navegacion 
        cambiarVista={cambiarVistaYGuardar} 
        vista={vista} 
        totalItems={totalItems}
        usuario={usuario}
        alCerrarSesion={manejarCerrarSesion}
      />

      {vista === 'inicio' && (
        <Inicio 
          alAgregar={manejarAgregarAlCarrito} 
          cambiarVista={cambiarVistaYGuardar} 
        />
      )}
      {vista === 'productos' && <Productos alAgregar={manejarAgregarAlCarrito} />}
      {vista === 'mi-cuenta' && (
        <Micuenta 
          usuario={usuario} 
          alIniciarSesion={manejarLoginExitoso} 
          alCerrarSesion={manejarCerrarSesion}
        />
      )}
      {vista === 'carrito' && (
        <AgregarCarrito
          elementosCarrito={elementosCarrito}
          alEliminarDelCarrito={manejarEliminarDelCarrito}
          alActualizarCantidad={manejarActualizarCantidad}
          alVaciarCarrito={manejarVaciarCarrito}
          alSeguirComprando={() => cambiarVistaYGuardar('productos')}
          usuario={usuario}
          irALogin={() => cambiarVistaYGuardar('mi-cuenta')}
        />
      )}
      {vista === 'admin' && (
        <Admin 
          elementosCarrito={elementosCarrito} 
          cambiarVista={cambiarVistaYGuardar}
          usuario={usuario}
        />
      )}
      <Footer cambiarVista={cambiarVistaYGuardar} />
    </div>
  );
}

export default App;