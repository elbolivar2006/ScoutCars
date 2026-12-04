import { useState, useEffect } from "react";
import { authApi, saveSession, catalogoApi } from "../services/api";
import { mostrarAviso } from "../components/Avisos";

const REGIONES_COMUNAS = {
  "Región Metropolitana de Santiago": ["Santiago", "San Miguel", "La Cisterna", "Providencia", "Las Condes", "Maipú", "Puente Alto"],
  "Región de Valparaíso": ["Valparaíso", "Viña del Mar", "Quilpué", "Villa Alemana"],
  "Región del Biobío": ["Concepción", "Talcahuano", "San Pedro de la Paz", "Los Ángeles"],
  "Región de La Araucanía": ["Temuco", "Padre Las Casas", "Villarrica"]
};

const REGEX_SOLO_LETRAS = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s'-]+$/;

function validarRunChileno(run) {
  const limpio = run.trim().toUpperCase();
  if (!/^[0-9]{7,8}[0-9K]$/.test(limpio)) return false;
  const cuerpo = limpio.slice(0, -1);
  const dv = limpio.slice(-1);
  let suma = 0;
  let multiplo = 2;
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += parseInt(cuerpo[i], 10) * multiplo;
    multiplo = multiplo < 7 ? multiplo + 1 : 2;
  }
  const resto = 11 - (suma % 11);
  const dvEsperado = resto === 11 ? "0" : resto === 10 ? "K" : String(resto);
  return dv === dvEsperado;
}

function Micuenta({ usuario = null, alIniciarSesion, alCerrarSesion }) {
  const [correoLogin, setCorreoLogin] = useState("");
  const [contrasenaLogin, setContrasenaLogin] = useState("");
  const [erroresLogin, setErroresLogin] = useState({});
  const [mensajeLoginError, setMensajeLoginError] = useState("");

  const [run, setRun] = useState("");
  const [nombre, setNombre] = useState("");
  const [apellidos, setApellidos] = useState("");
  const [telefono, setTelefono] = useState("");
  const [correoRegistro, setCorreoRegistro] = useState("");
  const [contrasenaRegistro, setContrasenaRegistro] = useState("");
  const [region, setRegion] = useState("Región Metropolitana de Santiago");
  const [comuna, setComuna] = useState("San Miguel");
  const [direccion, setDireccion] = useState("");
  const [erroresRegistro, setErroresRegistro] = useState({});
  const [mensajeRegistroError, setMensajeRegistroError] = useState("");

  const [misBoletas, setMisBoletas] = useState([]);

  useEffect(() => {
    if (usuario) {
      catalogoApi.misCompras()
        .then(setMisBoletas)
        .catch(() => setMisBoletas([]));
    }
  }, [usuario]);

  const handleRegionChange = (nuevaRegion) => {
    setRegion(nuevaRegion);
    const comunasDisponibles = REGIONES_COMUNAS[nuevaRegion] || [];
    setComuna(comunasDisponibles[0] || "");
  };

  async function validarLogin(e) {
    e.preventDefault();
    setMensajeLoginError("");
    const nuevosErrores = {};

    if (!correoLogin.trim()) {
      nuevosErrores.correo = "El correo es obligatorio";
    }
    if (!contrasenaLogin.trim()) {
      nuevosErrores.contrasena = "La contraseña es obligatoria";
    }

    setErroresLogin(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    try {
      const authData = await authApi.login(correoLogin, contrasenaLogin);
      saveSession(authData);
      if (alIniciarSesion) alIniciarSesion(authData);
    } catch (err) {
      setMensajeLoginError("Usuario o contraseña incorrectos");
    }
  }

  async function validarRegistro(e) {
    e.preventDefault();
    setMensajeRegistroError("");
    const nuevosErrores = {};
    const regexCorreo = /^[A-Za-z0-9._%+-]+@(duoc\.cl|profesor\.duoc\.cl|gmail\.com)$/i;

    if (!run.trim()) {
      nuevosErrores.run = "El RUN es obligatorio";
    } else if (!validarRunChileno(run)) {
      nuevosErrores.run = "RUN inválido (sin puntos ni guion, ej: 19011022K)";
    }

    if (!nombre.trim()) {
      nuevosErrores.nombre = "El nombre es obligatorio";
    } else if (!REGEX_SOLO_LETRAS.test(nombre.trim())) {
      nuevosErrores.nombre = "El nombre solo puede contener letras";
    }

    if (!apellidos.trim()) {
      nuevosErrores.apellidos = "Los apellidos son obligatorios";
    } else if (!REGEX_SOLO_LETRAS.test(apellidos.trim())) {
      nuevosErrores.apellidos = "Los apellidos solo pueden contener letras";
    }
    if (!telefono.trim()) nuevosErrores.telefono = "El teléfono es obligatorio";

    if (!correoRegistro.trim()) {
      nuevosErrores.correo = "El correo es obligatorio";
    } else if (!regexCorreo.test(correoRegistro)) {
      nuevosErrores.correo = "Solo se permiten correos @duoc.cl, @profesor.duoc.cl o @gmail.com";
    }

    if (!contrasenaRegistro.trim() || contrasenaRegistro.length < 4 || contrasenaRegistro.length > 20) {
      nuevosErrores.contrasena = "La contraseña debe tener entre 4 y 20 caracteres";
    }

    if (!direccion.trim()) {
      nuevosErrores.direccion = "La dirección es obligatoria";
    }

    setErroresRegistro(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    try {
      const authData = await authApi.register({
        run: run.trim().toUpperCase(),
        nombre: nombre.trim(),
        apellidos: apellidos.trim(),
        correo: correoRegistro.trim().toLowerCase(),
        password: contrasenaRegistro,
        telefono: telefono.trim(),
        region,
        comuna,
        direccion: direccion.trim()
      });
      saveSession(authData);
      mostrarAviso("¡Cuenta creada exitosamente! Sesión iniciada.", "exito");
      if (alIniciarSesion) alIniciarSesion(authData);
    } catch (err) {
      setMensajeRegistroError(err.message || "No se pudo completar el registro");
    }
  }

  // Vista de Perfil cuando el usuario ya inició sesión
  if (usuario) {
    return (
      <main className="container my-5">
        <div className="card shadow p-4 mb-4">
          <div className="d-flex justify-content-between align-items-center flex-wrap">
            <div>
              <h2 className="mb-1">👋 Hola, {usuario.nombre} {usuario.apellidos}</h2>
              <span className="badge bg-primary me-2">Rol: {usuario.rol}</span>
              <span className="text-muted">RUN: {usuario.run} | {usuario.correo}</span>
            </div>
            {alCerrarSesion && (
              <button className="btn btn-outline-danger mt-2 mt-md-0" onClick={alCerrarSesion}>
                Cerrar Sesión
              </button>
            )}
          </div>
          <hr />
          <p className="mb-0">
            <strong>Dirección de despacho:</strong> {usuario.direccion}, {usuario.comuna} ({usuario.region}) — Tel: {usuario.telefono}
          </p>
        </div>

        <div className="card shadow p-4">
          <h4 className="mb-3">🧾 Mi Historial de Compras (Boletas Emitidas)</h4>
          {misBoletas.length === 0 ? (
            <p className="text-muted">Aún no tienes compras registradas.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped align-middle">
                <thead className="table-dark">
                  <tr>
                    <th>N° Orden</th>
                    <th>Fecha</th>
                    <th>Dirección de Entrega</th>
                    <th>Estado</th>
                    <th>Total Pagado</th>
                  </tr>
                </thead>
                <tbody>
                  {misBoletas.map((b) => (
                    <tr key={b.id}>
                      <td className="fw-bold">{b.numeroOrden}</td>
                      <td>{new Date(b.fecha).toLocaleString('es-CL')}</td>
                      <td>{b.direccionEntrega}, {b.comuna}</td>
                      <td><span className="badge bg-success">{b.estado}</span></td>
                      <td className="fw-bold">${Number(b.total).toLocaleString('es-CL')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="container my-5">
      <div className="row justify-content-center g-4">
        {/* Iniciar sesión */}
        <div className="col-12 col-md-5">
          <div className="card h-100 shadow p-4 tarjeta-cuenta">
            <h2 className="text-center mb-4">Iniciar sesión</h2>

            {mensajeLoginError && (
              <div className="alert alert-danger">{mensajeLoginError}</div>
            )}

            <form onSubmit={validarLogin} noValidate>
              <div className="mb-3">
                <label htmlFor="login-correo" className="form-label">Correo electrónico</label>
                <input id="login-correo" autoComplete="email"
                  type="email"
                  className="form-control"
                  placeholder="Ingresa tu correo"
                  value={correoLogin}
                  onChange={(e) => setCorreoLogin(e.target.value)}
                />
                {erroresLogin.correo && <p className="text-danger small">{erroresLogin.correo}</p>}
              </div>

              <div className="mb-3">
                <label htmlFor="login-password" className="form-label">Contraseña</label>
                <input id="login-password" autoComplete="current-password"
                  type="password"
                  className="form-control"
                  placeholder="Ingresa tu contraseña"
                  value={contrasenaLogin}
                  onChange={(e) => setContrasenaLogin(e.target.value)}
                />
                {erroresLogin.contrasena && <p className="text-danger small">{erroresLogin.contrasena}</p>}
              </div>

              <button type="submit" className="btn btn-danger w-100">
                Iniciar sesión
              </button>
            </form>

            <div className="mt-4 p-3 bg-light rounded small text-dark">
              <strong>Cuentas de demostración:</strong>
              <ul className="mb-0 mt-1 ps-3">
                <li><strong>Admin:</strong> admin@duoc.cl / admin123</li>
                <li><strong>Vendedor:</strong> vendedor@duoc.cl / vend123</li>
                <li><strong>Cliente:</strong> cliente@gmail.com / clie123</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Registrarse */}
        <div className="col-12 col-md-7">
          <div className="card h-100 shadow p-4 tarjeta-cuenta">
            <h2 className="text-center mb-4">Registrarse</h2>

            {mensajeRegistroError && (
              <div className="alert alert-danger">{mensajeRegistroError}</div>
            )}

            <form onSubmit={validarRegistro} noValidate>
              <div className="row g-2">
                <div className="col-md-4 mb-2">
                  <label htmlFor="reg-run" className="form-label">RUN (sin puntos ni guion)</label>
                  <input id="reg-run" autoComplete="off"
                    type="text"
                    className="form-control"
                    placeholder="Ej: 19011022K"
                    value={run}
                    onChange={(e) => setRun(e.target.value)}
                  />
                  {erroresRegistro.run && <p className="text-danger small">{erroresRegistro.run}</p>}
                </div>

                <div className="col-md-4 mb-2">
                  <label htmlFor="reg-nombre" className="form-label">Nombre</label>
                  <input id="reg-nombre" autoComplete="given-name"
                    type="text"
                    className="form-control"
                    placeholder="Tu nombre"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                  />
                  {erroresRegistro.nombre && <p className="text-danger small">{erroresRegistro.nombre}</p>}
                </div>

                <div className="col-md-4 mb-2">
                  <label htmlFor="reg-apellidos" className="form-label">Apellidos</label>
                  <input id="reg-apellidos" autoComplete="family-name"
                    type="text"
                    className="form-control"
                    placeholder="Tus apellidos"
                    value={apellidos}
                    onChange={(e) => setApellidos(e.target.value)}
                  />
                  {erroresRegistro.apellidos && <p className="text-danger small">{erroresRegistro.apellidos}</p>}
                </div>
              </div>

              <div className="row g-2">
                <div className="col-md-6 mb-2">
                  <label htmlFor="reg-correo" className="form-label">Correo electrónico</label>
                  <input id="reg-correo" autoComplete="email"
                    type="email"
                    className="form-control"
                    placeholder="usuario@duoc.cl o @gmail.com"
                    value={correoRegistro}
                    onChange={(e) => setCorreoRegistro(e.target.value)}
                  />
                  {erroresRegistro.correo && <p className="text-danger small">{erroresRegistro.correo}</p>}
                </div>

                <div className="col-md-6 mb-2">
                  <label htmlFor="reg-telefono" className="form-label">Teléfono</label>
                  <input id="reg-telefono" autoComplete="tel"
                    type="tel"
                    className="form-control"
                    placeholder="Ej: 912345678"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                  />
                  {erroresRegistro.telefono && <p className="text-danger small">{erroresRegistro.telefono}</p>}
                </div>
              </div>

              <div className="row g-2">
                <div className="col-md-6 mb-2">
                  <label htmlFor="reg-region" className="form-label">Región</label>
                  <select id="reg-region" autoComplete="address-level1"
                    className="form-select"
                    value={region}
                    onChange={(e) => handleRegionChange(e.target.value)}
                  >
                    {Object.keys(REGIONES_COMUNAS).map((reg) => (
                      <option key={reg} value={reg}>{reg}</option>
                    ))}
                  </select>
                </div>

                <div className="col-md-6 mb-2">
                  <label htmlFor="reg-comuna" className="form-label">Comuna</label>
                  <select id="reg-comuna" autoComplete="address-level2"
                    className="form-select"
                    value={comuna}
                    onChange={(e) => setComuna(e.target.value)}
                  >
                    {(REGIONES_COMUNAS[region] || []).map((com) => (
                      <option key={com} value={com}>{com}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mb-2">
                <label htmlFor="reg-direccion" className="form-label">Dirección</label>
                <input id="reg-direccion" autoComplete="street-address"
                  type="text"
                  className="form-control"
                  placeholder="Calle, número y departamento"
                  value={direccion}
                  onChange={(e) => setDireccion(e.target.value)}
                />
                {erroresRegistro.direccion && <p className="text-danger small">{erroresRegistro.direccion}</p>}
              </div>

              <div className="mb-3">
                <label htmlFor="reg-password" className="form-label">Contraseña</label>
                <input id="reg-password" autoComplete="new-password"
                  type="password"
                  className="form-control"
                  placeholder="Entre 4 y 20 caracteres"
                  value={contrasenaRegistro}
                  onChange={(e) => setContrasenaRegistro(e.target.value)}
                />
                {erroresRegistro.contrasena && <p className="text-danger small">{erroresRegistro.contrasena}</p>}
              </div>

              <button type="submit" className="btn btn-danger w-100">
                Registrarse
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Micuenta;