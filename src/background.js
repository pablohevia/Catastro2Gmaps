// background.js - Service worker para Catastro2Gmaps v2.2
// Sirve como puente de comunicación entre popup y content script

// Crear menú contextual al iniciar
chrome.runtime.onInstalled.addListener(() => {
  console.log('[Catastro2Gmaps v2.2.1] Creando menú contextual nativo...');

  // 3 opciones esenciales
  chrome.contextMenus.create({
    id: "copiar-utm",
    title: "📋 Copiar UTM",
    contexts: ["page"]
  });

  chrome.contextMenus.create({
    id: "copiar-geo",
    title: "🌍 Copiar lat/lon",
    contexts: ["page"]
  });

  chrome.contextMenus.create({
    id: "abrir-maps",
    title: "📍 Abrir en Google Maps",
    contexts: ["page"]
  });
});

// Manejar clics en el menú
chrome.contextMenus.onClicked.addListener((info, tab) => {
  console.log('[Catastro2Gmaps v2.2.1] Clic en menú nativo:', info.menuItemId, info.srcUrl);

  // Seguridad: verificar que es la misma pestaña
  if (tab.id !== tab.id) return;

  // Determinar la acción según el ID del menú
  if (info.menuItemId === 'copiar-utm') {
    // Enviar mensaje al content script para ejecutar acción de copiar UTM
    console.log('[Catastro2Gmaps v2.2.1] Enviando acción: copiar-utm');
    chrome.tabs.sendMessage(tab.id, { action: "ejecutarAccion", tipo: "copiar-utm" });
  } else if (info.menuItemId === 'copiar-geo') {
    // Enviar mensaje al content script para ejecutar acción de copiar lat/lon
    console.log('[Catastro2Gmaps v2.2.1] Enviando acción: copiar-geo');
    chrome.tabs.sendMessage(tab.id, { action: "ejecutarAccion", tipo: "copiar-geo" });
  } else if (info.menuItemId === 'abrir-maps') {
    // Enviar mensaje al content script para ejecutar acción de abrir Maps
    console.log('[Catastro2Gmaps v2.2.1] Enviando acción: abrir-maps');
    chrome.tabs.sendMessage(tab.id, { action: "ejecutarAccion", tipo: "abrir-maps" });
  }
});

// ============================================
// FUNCIONES PARA API DEL CATASTRO
// ============================================

/**
 * Obtiene el huso UTM de la parcela más cercana usando la API del Catastro
 * Solo se usa para determinar el huso, NO para el centroide
 */
function getHusoFromNearestParcel(x, y) {
  const baseUrl = 'http://ovc.catastro.meh.es/OVCServWeb/OVCWcfCallejero';
  const endpoint = '/COVCCoordenadas.svc/json/Consulta_RCCOOR_Distancia';
  const url = `${baseUrl}${endpoint}?CoorX=${x}&CoorY=${y}&SRS=EPSG:25830&Distancia=100`;
  
  return fetch(url)
    .then(r => r.json())
    .then(data => {
      const resultado = data.Consulta_RCCOOR_DistanciaResult;
      if (!resultado?.coordenadas?.coord?.length) {
        throw new Error('No se encontró parcela cercana');
      }
      
      // El SRS de la respuesta nos da el huso
      const srs = resultado.coordenadas.coord[0]?.geo?.srs;
      if (!srs) throw new Error('No se pudo determinar el huso');
      
      return srs; // Ej: "EPSG:25830"
    });
}

/**
 * Extrae el número de huso del SRS (ej: "EPSG:25830" → "30N")
 */
function extractHusoFromSRS(srs) {
  const match = srs.match(/EPSG:258(\d+)/);
  if (match) {
    const husoNum = parseInt(match[1]);
    return husoNum + 'N'; // Ej: "30N"
  }
  return '30N'; // Default
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'getCoordenadas') {
    // Forward al content script
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'getCoords' }, (response) => {
          sendResponse(response);
        });
      }
    });
    return true; // async response
  }
  
  // Obtener huso de parcela cercana vía API del Catastro
  if (message.action === 'getHusoFromNearestParcel') {
    getHusoFromNearestParcel(message.x, message.y)
      .then(srs => {
        const huso = extractHusoFromSRS(srs);
        sendResponse({ huso: huso, srs: srs });
      })
      .catch(err => {
        console.error('[Catastro2Gmaps] Error obteniendo huso:', err);
        sendResponse({ huso: null, error: err.message });
      });
    return true; // Async response
  }
});

console.log('[Catastro2Gmaps v2.2] Background listo');
