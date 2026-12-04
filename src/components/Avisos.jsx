import { useEffect, useState } from 'react';

// Avisos propios de ScoutCars que reemplazan a alert() y confirm() del navegador.
// Uso:  mostrarAviso('Texto', 'exito' | 'error' | 'info')
//       if (await confirmar('¿Eliminar?')) { ... }

let abrirAviso = null;

export function mostrarAviso(mensaje, tipo = 'info') {
  if (!abrirAviso) {
    window.alert(mensaje);
    return Promise.resolve(true);
  }
  return new Promise((resolve) => abrirAviso({ mensaje, tipo, confirmacion: false, resolve }));
}

export function confirmar(mensaje) {
  if (!abrirAviso) return Promise.resolve(window.confirm(mensaje));
  return new Promise((resolve) => abrirAviso({ mensaje, tipo: 'pregunta', confirmacion: true, resolve }));
}

const ICONOS = { exito: '✅', error: '⚠️', info: '🚗', pregunta: '❓' };
const TITULOS = { exito: '¡Listo!', error: 'Atención', info: 'ScoutCars', pregunta: 'Confirmar acción' };

export function AvisosHost() {
  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    abrirAviso = setAviso;
    return () => { abrirAviso = null; };
  }, []);

  useEffect(() => {
    if (!aviso) return;
    const onKey = (e) => {
      if (e.key === 'Escape') cerrar(false);
      if (e.key === 'Enter') cerrar(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!aviso) return null;

  function cerrar(resultado) {
    aviso.resolve(resultado);
    setAviso(null);
  }

  return (
    <div className="aviso-fondo" onClick={() => cerrar(false)}>
      <div
        className={`aviso-caja aviso-${aviso.tipo}`}
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="aviso-encabezado">
          <span className="aviso-marca">ScoutCars</span>
        </div>
        <div className="aviso-cuerpo">
          <div className="aviso-icono">{ICONOS[aviso.tipo]}</div>
          <h5 className="aviso-titulo">{TITULOS[aviso.tipo]}</h5>
          <p className="aviso-mensaje">{aviso.mensaje}</p>
        </div>
        <div className="aviso-botones">
          {aviso.confirmacion && (
            <button className="btn btn-outline-secondary" onClick={() => cerrar(false)}>
              Cancelar
            </button>
          )}
          <button className="btn aviso-btn-aceptar" autoFocus onClick={() => cerrar(true)}>
            {aviso.confirmacion ? 'Sí, continuar' : 'Aceptar'}
          </button>
        </div>
      </div>
    </div>
  );
}
