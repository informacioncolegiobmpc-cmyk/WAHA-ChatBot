// verify-env.js
require('dotenv').config();

console.log('🔍 Verificación detallada del entorno...\n');

// Verificar GOOGLE_SHEET_ID
console.log('1. GOOGLE_SHEET_ID:');
if (process.env.GOOGLE_SHEET_ID) {
  console.log('   ✅ Presente:', process.env.GOOGLE_SHEET_ID);
} else {
  console.log('   ❌ Faltante');
}

// Verificar GOOGLE_CREDENTIALS
console.log('\n2. GOOGLE_CREDENTIALS:');
if (process.env.GOOGLE_CREDENTIALS) {
  console.log('   ✅ Presente');
  console.log('   Longitud:', process.env.GOOGLE_CREDENTIALS.length, 'caracteres');
  
  // Verificar formato básico
  if (process.env.GOOGLE_CREDENTIALS.startsWith('{') && process.env.GOOGLE_CREDENTIALS.endsWith('}')) {
    console.log('   ✅ Formato JSON básico correcto');
  } else {
    console.log('   ❌ Formato JSON incorrecto - debe empezar con { y terminar con }');
  }
  
  // Verificar si tiene comillas escapadas
  if (process.env.GOOGLE_CREDENTIALS.includes('\\"')) {
    console.log('   ❌ Tiene comillas escapadas (\\") - esto es incorrecto');
  } else {
    console.log('   ✅ Sin comillas escapadas');
  }
  
  // Intentar parsear
  try {
    const creds = JSON.parse(process.env.GOOGLE_CREDENTIALS);
    console.log('   ✅ JSON parseado correctamente');
    console.log('   📧 Client Email:', creds.client_email);
    console.log('   🔐 Private Key inicia con:', creds.private_key.substring(0, 30));
  } catch (e) {
    console.log('   ❌ Error parseando JSON:', e.message);
    console.log('   Primeros 200 caracteres:');
    console.log('   ', process.env.GOOGLE_CREDENTIALS.substring(0, 200));
  }
} else {
  console.log('   ❌ Faltante');
}

console.log('\n3. Otras variables:');
console.log('   WAHA_URL:', process.env.WAHA_URL || 'No definido');
console.log('   PORT:', process.env.PORT || 'No definido');