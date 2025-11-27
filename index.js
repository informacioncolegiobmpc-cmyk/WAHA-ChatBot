require('dotenv').config();
const express = require('express');
const axios = require('axios');
const GoogleSheetsService = require('./google-sheets');

const app = express();
const PORT = process.env.PORT || 3002;
const WAHA_URL = process.env.WAHA_URL || 'http://localhost:3001';

app.use(express.json());

const sheetsService = new GoogleSheetsService();

// Saludos comunes para detectar
const saludos = [
  'hola', 'holi', 'holis', 'buenos días', 'buenas tardes', 'buenas noches',
  'hello', 'hi', 'hey', 'qué tal', 'como estas', 'cómo estás', 'saludos',
  'buen día', 'buenas', 'alo', 'diga', 'presente'
];

// Función para enviar mensajes a través de WAHA
async function sendMessage(to, text, imageUrl = null) {
  try {
    let response;
    
    if (imageUrl) {
      // Enviar mensaje con imagen
      response = await axios.post(`${WAHA_URL}/api/sendImage`, {
        chatId: to,
        image: imageUrl,
        caption: text
      });
    } else {
      // Enviar mensaje de texto
      response = await axios.post(`${WAHA_URL}/api/sendText`, {
        chatId: to,
        text: text
      });
    }
    
    console.log('Mensaje enviado:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error enviando mensaje:', error.response?.data || error.message);
    throw error;
  }
}

// Webhook para recibir mensajes de WAHA
app.post('/webhook', async (req, res) => {
  try {
    console.log('Webhook recibido:', JSON.stringify(req.body, null, 2));
    
    const { from, text, body, type, chatId } = req.body;
    
    // Usar chatId si está disponible, sino usar from
    const sender = chatId || from;
    const messageText = (text || body || '').toString().toLowerCase().trim();
    
    if (!sender) {
      return res.status(400).json({ error: 'No se pudo identificar el remitente' });
    }

    // Verificar si es un saludo
    const esSaludo = saludos.some(saludo => 
      messageText.includes(saludo.toLowerCase())
    );

    if (esSaludo) {
      const welcomeMessage = await sheetsService.getWelcomeMessage();
      await sendMessage(sender, welcomeMessage);
    }
    // Verificar si es un número del 1 al 15
    else if (/^([1-9]|1[0-5])$/.test(messageText)) {
      const numero = parseInt(messageText);
      const respuesta = await sheetsService.getResponseByNumber(numero);
      
      if (respuesta) {
        await sendMessage(sender, respuesta.text, respuesta.image);
      } else {
        await sendMessage(sender, `Lo siento, no encontré una respuesta para el número ${numero}.`);
      }
    }
    // Mensaje no reconocido
    else {
      await sendMessage(sender, 'Por favor, envía un saludo o selecciona un número del 1 al 15.');
    }

    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Error en webhook:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Endpoint de salud para verificar que el servidor está funcionando
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    message: 'Chatbot funcionando correctamente',
    timestamp: new Date().toISOString()
  });
});

// Endpoint principal
app.get('/', (req, res) => {
  res.json({ 
    message: 'WhatsApp Bot con Google Sheets',
    status: 'running'
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
  console.log(`📱 WAHA URL: ${WAHA_URL}`);
  console.log(`📊 Google Sheet ID: ${process.env.GOOGLE_SHEET_ID}`);
});