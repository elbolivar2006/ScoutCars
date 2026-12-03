describe('Módulo de Autenticación, Validaciones y Sesión JWT', () => {
  const validarRun = (run) => /^[0-9]{7,8}-[0-9Kk]$/.test(run.trim());
  const validarCorreo = (correo) =>
    /^[a-zA-Z0-9._%+-]+@(duoc\.cl|profesor\.duoc\.cl|gmail\.com)$/.test(correo.trim());

  const construirHeaderAuth = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('debe validar correctamente el formato de RUN chileno', () => {
    expect(validarRun('20123456-7')).toBeTrue();
    expect(validarRun('18765432-K')).toBeTrue();
    expect(validarRun('12345678')).toBeFalse();
    expect(validarRun('abc-1')).toBeFalse();
  });

  it('debe aceptar solo correos institucionales Duoc UC o Gmail', () => {
    expect(validarCorreo('estudiante@duoc.cl')).toBeTrue();
    expect(validarCorreo('docente@profesor.duoc.cl')).toBeTrue();
    expect(validarCorreo('cliente@gmail.com')).toBeTrue();
    expect(validarCorreo('usuario@dominio-invalido.org')).toBeFalse();
  });

  it('debe guardar y recuperar el token JWT y el rol del usuario', () => {
    const tokenMock = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.scoutcars';
    const usuarioMock = { nombre: 'Claudio', rol: 'ADMIN' };

    localStorage.setItem('token', tokenMock);
    localStorage.setItem('usuario', JSON.stringify(usuarioMock));

    expect(localStorage.getItem('token')).toBe(tokenMock);
    expect(JSON.parse(localStorage.getItem('usuario')).rol).toBe('ADMIN');
  });

  it('debe generar el header Authorization Bearer y limpiarlo al cerrar sesión', () => {
    localStorage.setItem('token', 'jwt-activo-123');
    expect(construirHeaderAuth()).toEqual({ Authorization: 'Bearer jwt-activo-123' });

    localStorage.removeItem('token');
    expect(construirHeaderAuth()).toEqual({});
  });
});