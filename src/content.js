// content.js - Extensión Catastro2Gmaps v2.2
// Funciona automáticamente en cualquier modo de coordenadas

console.log('Catastro2Gmaps v2.2: Inicializado');

// Variable global para coordenadas congeladas
let coordenadasCongeladas = null;

// ============================================
// 1. DETECTAR MODO ACTUAL
// ============================================
function getModoActual() {
  const el = document.getElementById('mouse-positionGPS');
  if (!el) return null;

  const texto = el.textContent.toLowerCase();
  if (texto.includes('utm')) return 'utm';
  if (texto.includes('geográficas') || texto.includes('geogr')) return 'geo';

  // Si no hay etiquetas, verificar valores numéricos
  const coords = getCoordenadas();
  if (coords) {
    // UTM: valores grandes (X ~266000, Y ~4820000)
    if (coords.valor1 > 100000 && coords.valor2 > 1000000) {
      console.log("[Catastro2Gmaps] Modo detectado:", 'utm');
      console.log("[Catastro2Gmaps] Valores para detección:", coords.valor1, coords.valor2);
      return 'utm';
    }
    // Geo: lat/lng pequeños (lat ~40, lng ~-3)
    if (coords.valor1 > -100 && coords.valor1 < 100 && coords.valor2 > -100 && coords.valor2 < 100) {
      console.log("[Catastro2Gmaps] Modo detectado:", 'geo');
      console.log("[Catastro2Gmaps] Valores para detección:", coords.valor1, coords.valor2);
      return 'geo';
    }
  }

  const modo = 'desconocido';
  console.log("[Catastro2Gmaps] Modo detectado:", modo);
  return modo;
}

// ============================================
// 2. FORZAR CAMBIO A GEOGRÁFICAS
// ============================================
async function forzarGeo() {
  try {
    console.log('[Catastro2Gmaps] forzarGeo() iniciada');

    // 1. Buscar directamente select con clase que contenga "coord" o "sist"
    const targetSelect = document.querySelector('select[class*="coord"], select[class*="sist"], select[class*="Coord"], select[class*="Sist"]');
    if (targetSelect) {
      console.log('[Catastro2Gmaps] Selector encontrado por clase, buscando opción Geográficas...');
      const options = targetSelect.querySelectorAll('option');
      for (const opt of options) {
        const text = opt.textContent.toLowerCase();
        if (text.includes('geográficas') || text.includes('etrs89') || text.includes('geogr')) {
          console.log('[Catastro2Gmaps] Opción Geográficas encontrada en selector');
          targetSelect.value = opt.value;
          targetSelect.dispatchEvent(new Event('change', { bubbles: true }));
          targetSelect.dispatchEvent(new Event('blur', { bubbles: true }));
          console.log('[Catastro2Gmaps] Cambio aplicado al dropdown');
          await new Promise(r => setTimeout(r, 500));
          return true;
        }
      }
    }

    // 2. Si no encuentra, buscar por texto que incluya "Geográficas" o "ETRS89"
    const allSelects = document.querySelectorAll('select');
    for (const sel of allSelects) {
      const options = sel.querySelectorAll('option');
      for (const opt of options) {
        const text = opt.textContent.toLowerCase();
        if (text.includes('geográficas') || text.includes('etrs89') || text.includes('geogr')) {
          console.log('[Catastro2Gmaps] Dropdown encontrado por texto, buscando opción Geográficas...');
          sel.value = opt.value;
          sel.dispatchEvent(new Event('change', { bubbles: true }));
          sel.dispatchEvent(new Event('blur', { bubbles: true }));
          console.log('[Catastro2Gmaps] Cambio aplicado al dropdown');
          await new Promise(r => setTimeout(r, 500));
          return true;
        }
      }
    }

    console.log('[Catastro2Gmaps] No se encontró selector de sistema de coordenadas');
    return false;
  } catch (e) {
    console.error('[Catastro2Gmaps] Error en forzarGeo():', e.message);
    return false;
  }
}

// ============================================
// 3. CONVERSIÓN UTM → LAT/LNG
// ============================================
function utmToLatLngSimplificado(x, y, zona) {
  // CORRECCIÓN: El meridiano central depende del huso detectado
  // Huso 29 = -9°, Huso 30 = -3°, Huso 31 = +3°
  let zonaNum;
  if (zona && zona.includes('29')) zonaNum = 29;
  else if (zona && zona.includes('30')) zonaNum = 30;
  else if (zona && zona.includes('31')) zonaNum = 31;
  else zonaNum = 30; // Default a 30N

  // Meridiano central: Huso N = (N-1)*6 - 180 + 3
  const lonOrigin = (zonaNum - 1) * 6 - 180 + 3;

  const a = 6378137;
  const e = 0.081819221;
  const ePrime2 = e*e / (1-e*e);
  const k0 = 0.9996;

  const E = x - 500000;
  const N = y;

  const M = N / k0;
  const mu = M / (a * (1 - e*e/4 - 3*e*e*e*e/64));

  const e1 = (1 - Math.sqrt(1 - e*e)) / (1 + Math.sqrt(1 - e*e));
  const phi1 = mu + (3*e1/2 - 27*e1*e1*e1/32) * Math.sin(2*mu)
    + (21*e1*e1/16 - 55*e1*e1*e1*e1/32) * Math.sin(4*mu);

  const N1 = a / Math.sqrt(1 - e*e*Math.sin(phi1)*Math.sin(phi1));
  const T1 = Math.tan(phi1) * Math.tan(phi1);
  const C1 = ePrime2 * Math.cos(phi1) * Math.cos(phi1);
  const R1 = a * (1 - e*e) / Math.pow(1 - e*e*Math.sin(phi1)*Math.sin(phi1), 1.5);
  
  // CORRECCIÓN: Usar el meridiano central correcto
  const D = E / (N1 * k0);

  let lat = phi1 - (N1 * Math.tan(phi1) / R1) * (
    D*D/2 - (5 + 3*T1 + 10*C1 - 4*C1*C1 - 9*ePrime2) * D*D*D*D/24
  );

  // CORRECCIÓN: La longitud se calcula desde el meridiano central
  let lng = (D - (1 + 2*T1 + C1) * D*D*D/6) / Math.cos(phi1);

  lat = lat * 180 / Math.PI;
  lng = lng * 180 / Math.PI + lonOrigin;

  return { lat, lng };
}

// Conversión inversa: lat/lng → UTM (aproximación para España)
function lngToUtm(lat, lng) {
  const a = 6378137;
  const e = 0.081819221;
  const ePrime2 = e*e / (1-e*e);
  const k0 = 0.9996;

  const latRad = lat * Math.PI / 180;
  const lonRad = lng * Math.PI / 180;

  const sinLat = Math.sin(latRad);
  const cosLat = Math.cos(latRad);
  const sinLat2 = sinLat * sinLat;
  const cosLat2 = cosLat * cosLat;
  const tanLat = Math.tan(latRad);
  const tanLat2 = tanLat * tanLat;

  const N = a / Math.sqrt(1 - e*e*sinLat2);
  const T = sinLat2 * tanLat2;
  const C = ePrime2 * cosLat2;
  const M = N * (1 - T) * (1 - T) / (2 + T) * (1 - (5 - T + 6*C) * T*T / 72);

  const zonaNum = Math.round((lonRad + Math.PI) / (Math.PI / 3));
  if (zonaNum === 1 || zonaNum === 32) zonaNum = 31;
  const lon0 = (zonaNum - 1) * 6 - 180 + 3;
  const lonDelta = (lonRad - lon0) * a;

  const nu = N * Math.sqrt(1 + C);
  const gamma = lonDelta / Math.cos(latRad) / nu;
  const gamma2 = gamma * gamma;

  const x = k0 * nu * Math.sin(gamma) - 500000;
  const y = k0 * (M + nu * (1 - T + C) * Math.tan(latRad) * (gamma2 / 2
    - (1 + 6*T + 3*C - 9*C*C) * gamma2 * gamma2 / 24
    + (5 + 28*T + 24*C + 6*C*C) * gamma2 * gamma2 * gamma2 / 720));

  return { x, y, zona: zonaNum + 'N' };
}

// ============================================
// 4. EXTRAER COORDENADAS
// ============================================
function extractCoordenadasGeograficas(texto) {
  const match = texto.match(/Lat:\s*([+-]?[\d.]+).*?Lon:\s*([+-]?[\d.]+)/i);
  if (match) {
    return {
      valor1: parseFloat(match[1]),
      valor2: parseFloat(match[2]),
      esGeograficas: true
    };
  }
  return null;
}

function extractCoordenadasUTM(texto) {
  const match = texto.match(/X:\s*([+-]?[\d.]+).*?Y:\s*([+-]?[\d.]+)/i);
  if (match) {
    return {
      valor1: parseFloat(match[1]),
      valor2: parseFloat(match[2]),
      esUTM: true
    };
  }
  return null;
}

function getCoordenadas() {
  const el = document.getElementById('mouse-positionGPS');
  if (!el) return null;

  const texto = el.textContent.trim();
  if (!texto) return null;

  const geo = extractCoordenadasGeograficas(texto);
  if (geo) return geo;

  const utm = extractCoordenadasUTM(texto);
  if (utm) return utm;

  const match = texto.match(/([+-]?[\d.]+)[,\s]+([+-]?[\d.]+)/);
  if (!match) return null;

  const val1 = parseFloat(match[1]);
  const val2 = parseFloat(match[2]);

  return { valor1: val1, valor2: val2, textoOriginal: texto };
}

function extractHuso(texto) {
  const match = texto.match(/Huso:\s*(\d+)/i);
  if (match) {
    return match[1];
  }
  return null;
}

function getCoordenadasProcesadas() {
  const coords = getCoordenadas();
  if (!coords) return null;

  const modo = getModoActual();

  if (modo === 'geo') {
    return {
      lat: coords.valor1,
      lng: coords.valor2,
      modo: 'geo',
      formato: 'decimal'
    };
  } else if (modo === 'utm') {
    // Detectar zona UTM REAL desde el sitio del Catastro (no asumir zona 30)
    let zona = detectarZonaUTM(coords.valor1, coords.valor2);
    
    const convertidas = utmToLatLngSimplificado(coords.valor1, coords.valor2, zona);
    return {
      lat: convertidas.lat,
      lng: convertidas.lng,
      modo: 'utm',
      zona: zona,
      utmX: coords.valor1,
      utmY: coords.valor2
    };
  }

  return null;
}

/**
 * Detecta el huso UTM leyendo directamente del DOM del Catastro.
 * 1. Prioridad: #DescSistCoordena (estático y fiable)
 * 2. Fallback: #mouse-positionGPS (dinámico)
 */
// Memoria persistente del último huso detectado (evita fallos por DOM vacío en el clic)
let ultimoHusoDetectado = '30N';

/**
 * Vigilante de fondo: Lee el huso cada segundo para mantener la memoria fresca.
 */
setInterval(() => {
  const fuentes = [
    document.getElementById('DescSistCoordena'),
    document.getElementById('mouse-positionGPS')
  ];
  for (const el of fuentes) {
    if (!el) continue;
    const texto = el.textContent.replace(/\s/g, ' ').trim();
    const match = texto.match(/Huso\s*:?\s*(\d+)/i);
    if (match) {
      ultimoHusoDetectado = match[1] + 'N';
      break;
    }
  }
}, 1000);

/**
 * Detecta el huso UTM con triple blindaje:
 * 1. Memoria persistente (Background Watcher)
 * 2. Lectura directa del DOM (Prioridad si está disponible)
 * 3. Detección por código de provincia (URL)
 */
function detectarZonaUTM(x, y) {
  // PASO 1: Intentar lectura directa del DOM (lo más fresco)
  const fuentes = [
    document.getElementById('DescSistCoordena'),
    document.getElementById('mouse-positionGPS'),
  ];

  for (const el of fuentes) {
    if (!el) continue;
    const texto = el.textContent.replace(/\s/g, ' ').trim();
    const match = texto.match(/Huso\s*:?\s*(\d+)/i);
    if (match) {
      ultimoHusoDetectado = match[1] + 'N';
      return ultimoHusoDetectado;
    }
  }

  // PASO 2: Si el DOM está vacío/mutando, usar la URL del Catastro
  // del=15 (A Coruña), 27 (Lugo), 32 (Ourense), 36 (Pontevedra) -> 29N
  // del=07 (Baleares), 08 (Barcelona), 17 (Girona), 25 (Lleida), 43 (Tarragona) -> 31N
  try {
    const params = new URLSearchParams(window.location.search);
    const del = params.get('del');
    if (del) {
      const d = parseInt(del, 10);
      if ([15, 27, 32, 36].includes(d)) return '29N';
      if ([7, 8, 17, 25, 43].includes(d)) return '31N';
      if ([35, 38].includes(d)) return '28N';
    }
  } catch (e) {
    console.error('[Catastro2Gmaps] Error leyendo URL:', e);
  }

  // PASO 3: Fallback a la memoria del último huso válido detectado
  console.log(`[Catastro2Gmaps] Usando memoria persistente: ${ultimoHusoDetectado}`);
  return ultimoHusoDetectado;
}

// ============================================
// INICIALIZACIÓN
// ============================================
var inicializado = false;

async function inicializar() {
  if (inicializado) return;
  inicializado = true;

  console.log('[Catastro2Gmaps] Esperando coordenadas...');

  for (var i = 0; i < 20; i++) {
    var el = document.getElementById('mouse-positionGPS');
    if (el) {
      console.log('[Catastro2Gmaps] Elemento encontrado');
      break;
    }
    await new Promise(function(r) { setTimeout(r, 500) });
  }

  var modo = getModoActual();
  console.log('[Catastro2Gmaps] Modo actual:', modo);
  if (modo === 'utm') {
    console.log('[Catastro2Gmaps] Modo UTM detectado, intentando cambiar a Geográficas...');
  }

  if (modo === 'utm') {
    var cambiado = await forzarGeo();

    if (cambiado) {
      await new Promise(function(r) { setTimeout(r, 1000) });
      var nuevoModo = getModoActual();
      console.log('[Catastro2Gmaps] Nuevo modo:', nuevoModo);
    }
  }
}

inicializar();

// Event listener para clic derecho - SOLO en el mapa
document.addEventListener('contextmenu', function(e) {
  var el = document.getElementById('mouse-positionGPS');
  
  if (!el) {
    console.warn('[Catastro2Gmaps] Sin elemento de coordenadas - No se puede mostrar el menú');
    return;
  }
  
  console.log('[Catastro2Gmaps] Elemento encontrado');
  
  var coords = getCoordenadas();
  if (!coords) {
    console.warn('[Catastro2Gmaps] Sin coordenadas disponibles');
    return;
  }
  
  console.log('[Catastro2Gmaps] Coordenadas extraídas: valor1=' + coords.valor1 + ', valor2=' + coords.valor2);
  console.log('[Catastro2Gmaps] Consultando API para huso...');
  
  // Consultar a background.js para obtener huso vía API (parcela cercana)
  chrome.runtime.sendMessage({
    action: 'getHusoFromNearestParcel',
    x: coords.valor1,
    y: coords.valor2
  }, function(response) {
    if (!response || !response.huso) {
      console.warn('[Catastro2Gmaps] No se pudo obtener huso de API, usando fallback');
      // Fallback: usar detección actual
      var husoFallback = detectarZonaUTM(coords.valor1, coords.valor2);
      procesarCoordenadasClic(coords, husoFallback);
      return;
    }
    
    console.log('[Catastro2Gmaps] Huso detectado vía API:', response.huso);
    procesarCoordenadasClic(coords, response.huso);
  });
  
  // Solo stopPropagation para evitar burbujes, permitir menú nativo de la extensión
  e.stopPropagation();
}, false);

// ============================================
// PROCESAR COORDENADAS DEL CLIC CON HUSO DE API
// ============================================

/**
 * Procesa las coordenadas del clic usando el huso obtenido de la API
 * @param {object} coords - Coordenadas del clic (valor1, valor2)
 * @param {string} huso - Huso UTM (ej: "30N")
 */
function procesarCoordenadasClic(coords, huso) {
  console.log('[Catastro2Gmaps] Procesando coordenadas del clic con huso:', huso);
  
  // Convertir usando el huso de la API (no el de detección local)
  const convertidas = utmToLatLngSimplificado(coords.valor1, coords.valor2, huso);
  
  // Congelar coordenadas del CLIC (no del centroide)
  coordenadasCongeladas = {
    lat: convertidas.lat,
    lng: convertidas.lng,
    modo: 'api-huso',
    huso: huso,
    utmX: coords.valor1,
    utmY: coords.valor2
  };
  
  console.log('[Catastro2Gmaps] Coordenadas congeladas (desde clic):', coordenadasCongeladas);
}

console.log('Catastro2Gmaps: Listo para usar');

// ============================================
// MENSAJES DESDE POPUP/BACKGROUND
// ============================================
chrome.runtime.onMessage.addListener(function(message, sender, sendResponse) {
  if (message.action === 'getCoords' || message.action === 'getCoordenadas') {
    var coords = getCoordenadasProcesadas();
    sendResponse({ coords: coords });
    return true;
  }

  if (message.action === 'openContextMenu') {
    // Esta función ya no se usa, pero la mantenemos por compatibilidad
    console.log("[Catastro2Gmaps] openContextMenu recibido (no utilizado en v2.2)");
    sendResponse({ success: true });
    return true;
  }

  if (message.action === 'ejecutarAccion') {
    try {
      console.log('[Catastro2Gmaps] Recibida acción:', message.tipo);
      console.log('[Catastro2Gmaps] Coordenadas congeladas:', coordenadasCongeladas);

      // Acción: copiar coordenadas UTM (formato del Catastro)
      if (message.tipo === 'copiar-utm') {
        if (coordenadasCongeladas && coordenadasCongeladas.utmX !== undefined && coordenadasCongeladas.utmY !== undefined) {
          const huso = coordenadasCongeladas.zona || '30N';
          const coordsUTM = `${coordenadasCongeladas.utmX.toFixed(0)}, ${coordenadasCongeladas.utmY.toFixed(0)} (Huso: ${huso})`;
          navigator.clipboard.writeText(coordsUTM)
            .then(() => console.log('[Catastro2Gmaps] Coordenadas UTM copiadas al portapapeles:', coordsUTM))
            .catch(err => console.error('[Catastro2Gmaps] Error al copiar:', err));
        } else {
          console.warn('[Catastro2Gmaps] No hay coordenadas UTM congeladas para copiar');
        }
        console.log(`[Catastro2Gmaps] Acción ejecutada: COPIAR-UTM con coords: ${coordenadasCongeladas?.utmX.toFixed(0)}, ${coordenadasCongeladas?.utmY.toFixed(0)}`);
      }
      // Acción: copiar coordenadas geográficas (lat,lon)
      else if (message.tipo === 'copiar-geo') {
        if (coordenadasCongeladas && coordenadasCongeladas.lat !== undefined && coordenadasCongeladas.lng !== undefined) {
          const coordsGeo = `${coordenadasCongeladas.lat.toFixed(6)}, ${coordenadasCongeladas.lng.toFixed(6)}`;
          navigator.clipboard.writeText(coordsGeo)
            .then(() => console.log('[Catastro2Gmaps] Coordenadas lat/lon copiadas al portapapeles:', coordsGeo))
            .catch(err => console.error('[Catastro2Gmaps] Error al copiar:', err));
        } else {
          console.warn('[Catastro2Gmaps] No hay coordenadas geográficas congeladas para copiar');
        }
        console.log(`[Catastro2Gmaps] Acción ejecutada: COPIAR-GEO con coords: ${coordenadasCongeladas?.lat.toFixed(6)}, ${coordenadasCongeladas?.lng.toFixed(6)}`);
      }
      // Acción: abrir Google Maps
      else if (message.tipo === 'abrir-maps') {
        if (coordenadasCongeladas && coordenadasCongeladas.lat !== undefined && coordenadasCongeladas.lng !== undefined) {
          const url = `https://www.google.com/maps/search/?api=1&query=${coordenadasCongeladas.lat},${coordenadasCongeladas.lng}`;
          window.open(url, '_blank');
          console.log('[Catastro2Gmaps] Google Maps abierto con coordenadas:', url);
        } else {
          console.warn('[Catastro2Gmaps] No hay coordenadas congeladas para abrir en Maps');
        }
        console.log(`[Catastro2Gmaps] Acción ejecutada: ABRIR-MAPS con coords: ${coordenadasCongeladas?.lat.toFixed(6)}, ${coordenadasCongeladas?.lng.toFixed(6)}`);
      }

      // Final del bloque ejecutarAccion - enviar respuesta de éxito
      sendResponse({ success: true });
      return true;
    } catch (e) {
      console.error('[Catastro2Gmaps] Error en ejecutarAccion:', e);
      sendResponse({ success: false, error: e.message });
      return true;
    }
  }

  return false;
});
