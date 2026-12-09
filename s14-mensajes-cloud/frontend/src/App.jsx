
import React, { useEffect, useState } from 'react';
const API = import.meta.env.VITE_API_URL;

export default function App() {
  const [texto, setTexto] = useState('');
  const [mensajes, setMensajes] = useState([]);
  const [estado, setEstado] = useState('');

  async function listar() {
    try {
      const respuesta = await fetch(`${API}/api/mensajes`);
      if (!respuesta.ok) throw new Error('No se pudo consultar la API');
      setMensajes(await respuesta.json());
      setEstado('Conectado');
    } catch (error) { setEstado(error.message); }
  }

  useEffect(() => { listar(); }, []);

  async function guardar(evento) {
    evento.preventDefault();
    if (!texto.trim()) return;
    try {
      const respuesta = await fetch(`${API}/api/mensajes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texto })
      });
      if (!respuesta.ok) throw new Error('No se pudo guardar');
      setTexto('');
      await listar();
    } catch (error) { setEstado(error.message); }
  }

  return <main style={{ maxWidth: 560, margin: '48px auto', fontFamily: 'Arial', padding: 20 }}>
    <h1>Mensajes en la nube</h1>
    <p>React (Vercel) → Express (Render) → MongoDB Atlas</p>
    <form onSubmit={guardar}>
      <input aria-label="Mensaje" value={texto} maxLength={100} onChange={e => setTexto(e.target.value)} />
      <button style={{ padding: 10 }} type="submit">Guardar</button>
    </form>
    <p role="status">Estado: {estado}</p>
    <ul>{mensajes.map(m => <li key={m._id}>{m.texto}</li>)}</ul>
  </main>;
}