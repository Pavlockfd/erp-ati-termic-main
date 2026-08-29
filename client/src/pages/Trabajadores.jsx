import { useState, useEffect } from 'react';
import { Users, Plus } from 'lucide-react';
import api from '../api/axios';
import Toast, { useToast } from '../components/Toast';
import Badge from '../components/Badge';

const FORM_VACIO = {
  rut: '',
  nombres: '',
  apellidos: '',
  especialidad_id: '',
  correo: '',
  telefono: ''
};

export default function Trabajadores() {
  const { toasts, addToast, removeToast } = useToast();
  const [trabajadores, setTrabajadores] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [form, setForm] = useState(FORM_VACIO);
  const [camposInvalidos, setCamposInvalidos] = useState({});
  const [errorRut, setErrorRut] = useState('');

  const cargarTrabajadores = () => {
    setLoading(true);
    api.get('/trabajador')
      .then(r => setTrabajadores(r.data.data))
      .catch(() => addToast('Error al cargar los trabajadores', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    cargarTrabajadores();
    api.get('/trabajador/especialidades')
      .then(r => setEspecialidades(r.data.data))
      .catch(() => addToast('Error al cargar especialidades', 'error'));
  }, []);

  const actualizarCampo = (campo, valor) => {
    setForm(prev => ({ ...prev, [campo]: valor }));
    setCamposInvalidos(prev => ({ ...prev, [campo]: false }));
    if (campo === 'rut') setErrorRut('');
  };

  const cancelarForm = () => {
    setForm(FORM_VACIO);
    setCamposInvalidos({});
    setErrorRut('');
    setMostrarForm(false);
  };

  const guardarTrabajador = () => {
    const obligatorios = ['rut', 'nombres', 'apellidos', 'especialidad_id'];
    const invalidos = {};
    obligatorios.forEach(campo => {
      if (!form[campo] || !form[campo].toString().trim()) invalidos[campo] = true;
    });

    if (Object.keys(invalidos).length > 0) {
      setCamposInvalidos(invalidos);
      addToast('Completa los campos obligatorios resaltados', 'error');
      return;
    }

    setGuardando(true);
    setErrorRut('');
    api.post('/trabajador', form)
      .then(() => {
        addToast('Expediente actualizado exitosamente', 'success');
        cancelarForm();
        cargarTrabajadores();
      })
      .catch(err => {
        const mensaje = err.response?.data?.error || 'Error al crear el expediente';
        setErrorRut(mensaje);
        setCamposInvalidos(prev => ({ ...prev, rut: true }));
        addToast(mensaje, 'error');
      })
      .finally(() => setGuardando(false));
  };

  const desactivarTrabajador = rut => {
    api.delete(`/trabajador/${rut}`)
      .then(() => {
        addToast('Trabajador desactivado', 'success');
        cargarTrabajadores();
      })
      .catch(() => addToast('Error al desactivar el trabajador', 'error'));
  };

  const inputStyle = campo => camposInvalidos[campo]
    ? { borderColor: 'var(--color-danger)' }
    : {};

  return (
    <div className="page-container">
      <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Users size={20} />
        Trabajadores
      </h1>

      <div style={{ marginBottom: 20 }}>
        {!mostrarForm && (
          <button className="btn btn-primary" onClick={() => setMostrarForm(true)}>
            <Plus size={15} />
            Nuevo Expediente
          </button>
        )}
      </div>

      {mostrarForm && (
        <div className="card" style={{ maxWidth: 640, marginBottom: 24 }}>
          <div className="form-grid-2" style={{ marginBottom: 16 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">RUT</label>
              <input
                type="text"
                className="form-input"
                placeholder="12345678-9"
                style={inputStyle('rut')}
                value={form.rut}
                onChange={e => actualizarCampo('rut', e.target.value)}
              />
              {errorRut && (
                <p style={{ color: 'var(--color-danger)', fontSize: 12, marginTop: 4 }}>{errorRut}</p>
              )}
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Especialidad Técnica</label>
              <select
                className="form-select"
                style={inputStyle('especialidad_id')}
                value={form.especialidad_id}
                onChange={e => actualizarCampo('especialidad_id', e.target.value)}
              >
                <option value="">Selecciona...</option>
                {especialidades.map(e => (
                  <option key={e.especialidad_id} value={e.especialidad_id}>{e.especialidad_nombre}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-grid-2" style={{ marginBottom: 16 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Nombres</label>
              <input
                type="text"
                className="form-input"
                style={inputStyle('nombres')}
                value={form.nombres}
                onChange={e => actualizarCampo('nombres', e.target.value)}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Apellidos</label>
              <input
                type="text"
                className="form-input"
                style={inputStyle('apellidos')}
                value={form.apellidos}
                onChange={e => actualizarCampo('apellidos', e.target.value)}
              />
            </div>
          </div>

          <div className="form-grid-2" style={{ marginBottom: 16 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Correo (opcional)</label>
              <input
                type="email"
                className="form-input"
                value={form.correo}
                onChange={e => actualizarCampo('correo', e.target.value)}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Teléfono (opcional)</label>
              <input
                type="text"
                className="form-input"
                value={form.telefono}
                onChange={e => actualizarCampo('telefono', e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-primary" onClick={guardarTrabajador} disabled={guardando}>
              {guardando ? 'Guardando...' : 'Guardar'}
            </button>
            <button className="btn btn-secondary" onClick={cancelarForm} disabled={guardando}>
              Cancelar
            </button>
          </div>
        </div>
      )}

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <p style={{ padding: 20, color: 'var(--color-text-muted)', fontSize: 13 }}>Cargando...</p>
        ) : trabajadores.length === 0 ? (
          <p style={{ padding: 20, color: 'var(--color-text-muted)', fontSize: 13, fontStyle: 'italic' }}>
            No hay trabajadores registrados
          </p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>RUT</th>
                  <th>Nombre Completo</th>
                  <th>Especialidad</th>
                  <th>Teléfono</th>
                  <th>Correo</th>
                  <th>Estado</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {trabajadores.map(t => (
                  <tr key={t.trabajador_rut}>
                    <td style={{ fontFamily: 'monospace', fontSize: 13 }}>{t.trabajador_rut}</td>
                    <td style={{ fontWeight: 600, fontSize: 13 }}>{t.trabajador_nombres} {t.trabajador_apellidos}</td>
                    <td style={{ fontSize: 13 }}>{t.Especialidad?.especialidad_nombre || '—'}</td>
                    <td style={{ fontSize: 13 }}>{t.trabajador_telefono || '—'}</td>
                    <td style={{ fontSize: 13 }}>{t.trabajador_correo || '—'}</td>
                    <td><Badge value={t.trabajador_activo ? 'Activo' : 'Inactivo'} /></td>
                    <td>
                      {t.trabajador_activo && (
                        <button
                          className="btn btn-danger"
                          style={{ padding: '5px 10px', fontSize: 12 }}
                          onClick={() => desactivarTrabajador(t.trabajador_rut)}
                        >
                          Desactivar
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Toast toasts={toasts} removeToast={removeToast} />
    </div>
  );
}
