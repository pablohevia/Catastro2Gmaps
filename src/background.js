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
});

console.log('[Catastro2Gmaps v2.2] Background listo');
