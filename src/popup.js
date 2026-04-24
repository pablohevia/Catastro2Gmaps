// popup.js - Lógica del popup Catastro2Gmaps v2.0

document.addEventListener('DOMContentLoaded', () => {
  // Elementos del DOM
  const coordsDisplay = document.getElementById('coords-display');
  const coordsModo = document.getElementById('coords-modo');
  const abrirMapsBtn = document.getElementById('abrir-maps');
  const copiarGeoBtn = document.getElementById('copiar-geo');
  const copiarUtmBtn = document.getElementById('copiar-utm');
  const statusEl = document.getElementById('status');
  
  let currentCoords = null;
  
  // Función para mostrar estado
  function showStatus(message, type) {
    statusEl.textContent = message;
    statusEl.className = 'status ' + type;
    setTimeout(() => {
      statusEl.className = 'status';
    }, 3000);
  }
  
  // Obtener coordenadas del content script
  async function obtenerCoordenadas() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (!tab || !tab.url.includes('sedecatastro.gob.es')) {
        coordsDisplay.textContent = '⚠️ Navega al Catastro';
        coordsModo.textContent = '';
        return null;
      }
      
      // Enviar mensaje al content script
      const response = await chrome.tabs.sendMessage(tab.id, { action: 'getCoordenadas' });
      
      if (!response || !response.coords) {
        coordsDisplay.textContent = '⚠️ Sin coordenadas';
        coordsModo.textContent = '';
        return null;
      }
      
      return response.coords;
    } catch (error) {
      console.error('Error obteniendo coords:', error);
      coordsDisplay.textContent = '⚠️ Error de conexión';
      coordsModo.textContent = '';
      return null;
    }
  }
  
  // Actualizar UI con coordenadas
  function actualizarUI(coords) {
    if (!coords) {
      coordsDisplay.textContent = '— Sin posición —';
      coordsModo.textContent = '';
      abrirMapsBtn.disabled = true;
      copiarGeoBtn.disabled = true;
      copiarUtmBtn.disabled = true;
      return;
    }
    
    currentCoords = coords;
    
    if (coords.modo === 'geo') {
      const texto = `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`;
      coordsDisplay.textContent = texto;
      coordsModo.textContent = '📍 Coordenadas Geográficas';
      abrirMapsBtn.disabled = false;
      copiarGeoBtn.disabled = false;
      copiarUtmBtn.disabled = true;
      copiarUtmBtn.style.display = 'none';
    } else {
      const texto = `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`;
      coordsDisplay.textContent = texto;
      coordsModo.textContent = `📍 Conversión automática (UTM zona ${coords.zona || '30N'})`;
      abrirMapsBtn.disabled = false;
      copiarGeoBtn.disabled = false;
      copiarUtmBtn.disabled = false;
      copiarUtmBtn.style.display = 'flex';
    }
  }
  
  // Evento: Abrir en Google Maps
  abrirMapsBtn.addEventListener('click', async () => {
    if (!currentCoords) {
      showStatus('No hay coordenadas', 'error');
      return;
    }
    
    const { lat, lng } = currentCoords;
    const url = `https://www.google.com/maps?q=${lat},${lng}`;
    chrome.tabs.create({ url, active: true });
    showStatus('🗺️ Abriendo Google Maps...', 'success');
  });
  
  // Evento: Copiar Geo
  copiarGeoBtn.addEventListener('click', async () => {
    if (!currentCoords) {
      showStatus('No hay coordenadas', 'error');
      return;
    }
    
    const texto = `${currentCoords.lat.toFixed(5)}, ${currentCoords.lng.toFixed(5)}`;
    await navigator.clipboard.writeText(texto);
    showStatus('📋 Coordenadas copiadas', 'success');
  });
  
  // Evento: Copiar UTM
  copiarUtmBtn.addEventListener('click', async () => {
    if (!currentCoords || !currentCoords.utmX) {
      showStatus('No hay coordenadas UTM', 'error');
      return;
    }
    
    const texto = `${currentCoords.utmX.toFixed(0)}, ${currentCoords.utmY.toFixed(0)}`;
    await navigator.clipboard.writeText(texto);
    showStatus('📋 Coordenadas UTM copiadas', 'success');
  });
  
  // Inicializar al abrir popup
  (async () => {
    const coords = await obtenerCoordenadas();
    actualizarUI(coords);
  })();
});