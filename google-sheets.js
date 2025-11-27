const { google } = require('googleapis');

class GoogleSheetsService {
  constructor() {
    this.sheets = google.sheets({ version: 'v4' });
    this.auth = new google.auth.GoogleAuth({
      credentials: JSON.parse(process.env.GOOGLE_CREDENTIALS),
      scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
    });
  }

  async getResponseByNumber(number) {
    try {
      const authClient = await this.auth.getClient();
      const response = await this.sheets.spreadsheets.values.get({
        auth: authClient,
        spreadsheetId: process.env.GOOGLE_SHEET_ID,
        range: 'A1:C16', // Asegúrate de ajustar el rango según tu hoja
      });

      const rows = response.data.values;
      if (!rows || rows.length === 0) {
        return null;
      }

      // Buscar la fila que coincida con el número
      for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        if (row[0] == number) {
          return {
            text: row[1] || 'Respuesta no disponible',
            image: row[2] || null
          };
        }
      }
      
      return null;
    } catch (error) {
      console.error('Error al leer Google Sheets:', error);
      return null;
    }
  }

  async getWelcomeMessage() {
    try {
      const authClient = await this.auth.getClient();
      const response = await this.sheets.spreadsheets.values.get({
        auth: authClient,
        spreadsheetId: process.env.GOOGLE_SHEET_ID,
        range: 'E1:E2', // Mensaje de bienvenida en columna E
      });

      const rows = response.data.values;
      return rows && rows.length > 0 ? rows[0][0] : '¡Hola! Bienvenido. Por favor selecciona un número del 1 al 15:';
    } catch (error) {
      console.error('Error al leer mensaje de bienvenida:', error);
      return '¡Hola! Bienvenido. Por favor selecciona un número del 1 al 15:';
    }
  }
}

module.exports = GoogleSheetsService;