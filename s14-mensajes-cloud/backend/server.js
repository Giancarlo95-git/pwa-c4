// Configurar los servidores DNS para Node.js
const dns = require('node:dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

// Cargar variables de entorno
require('dotenv').config();

// Importar las librerías
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const origenes = ['http://localhost:5173'];
if (process.env.FRONTEND_URL) origenes.push(process.env.FRONTEND_URL.replace(/\/$/, ''));
app.use(cors({ origin: origenes }));
app.use(express.json());

const Mensaje = mongoose.model('Mensaje', new mongoose.Schema({
  texto: { type: String, required: true, trim: true, maxlength: 100 }
}, { timestamps: true }));

// Endpoint 1: consultar mensajes.
app.get('/api/mensajes', async (_req, res) => {
  try {
    res.json(await Mensaje.find().sort({ createdAt: -1 }).limit(20));
  } catch (_error) {
    res.status(500).json({ error: 'No se pudieron consultar los mensajes' });
  }
});

// Endpoint 2: guardar un mensaje.
app.post('/api/mensajes', async (req, res) => {
  const texto = typeof req.body?.texto === 'string' ? req.body.texto.trim() : '';
  if (!texto || texto.length > 100) return res.status(400).json({ error: 'Escribe entre 1 y 100 caracteres' });
  try {
    res.status(201).json(await Mensaje.create({ texto }));
  } catch (_error) {
    res.status(500).json({ error: 'No se pudo guardar el mensaje' });
  }
});

async function iniciar() {
  if (!process.env.MONGODB_URI) throw new Error('Falta MONGODB_URI');
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB conectado');
  app.listen(process.env.PORT || 5000, '0.0.0.0', () => console.log('API lista'));
}
iniciar().catch(error => { console.error('Error de inicio:', error.message); process.exit(1); });