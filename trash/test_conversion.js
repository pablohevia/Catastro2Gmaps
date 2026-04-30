// Script para testear la conversión de coordenadas
// Copia este código en content.js para testear manualmente

async function testConversion() {
  console.log('====== TEST DE CONVERSIÓN ======');
  
  // Esperar a que el elemento de coordenadas aparezca
  for (let i = 0; i < 30; i++) {
    const el = document.getElementById('mouse-positionGPS');
    if (el) {
      console.log('[INFO] Elemento encontrado');
      break;
    }
    await new Promise(r => setTimeout(r, 500));
  }
  
  if (!el) {
    console.log('[ERROR] Elemento no encontrado');
    return;
  }
  
  // Obtener coordenadas
  const coords = getCoordenadas();
  if (!coords) {
    console.log('[ERROR] No se pudieron obtener coordenadas');
    return;
  }
  
  console.log('[COORDENADAS] X:', coords.valor1, 'Y:', coords.valor2);
  console.log('[COORDENADAS] Huso detectado:', detectarZonaUTM(coords.valor1, coords.valor2));
  
  // Convertir
  const zona = detectarZonaUTM(coords.valor1, coords.valor2);
  const result = utmToLatLngSimplificado(coords.valor1, coords.valor2, zona);
  
  console.log('[RESULTADO] Lat:', result.lat, 'Lng:', result.lng);
  console.log('[RESULTADO] Huso:', zona);
  
  // Mostrar en mapa
  console.log('[MAPA] Abrir Google Maps:', `https://www.google.com/maps?q=${result.lat},${result.lng}`);
  
  // Guardar para análisis
  const data = {
    x: coords.valor1,
    y: coords.valor2,
    zona: zona,
    lat: result.lat,
    lng: result.lng
  };
  
  // Guardar en archivo
  const fs = await import('fs');
  fs.writeFileSync('C:\\temp\\catastro_coords.json', JSON.stringify(data, null, 2));
  console.log('[INFO] Datos guardados en C:\\temp\\catastro_coords.json');
}

// Funciones necesarias
function getCoordenadas() {
  const el = document.getElementById('mouse-positionGPS');
  if (!el) return null;

  const texto = el.textContent.trim();
  if (!texto) return null;

  const match = texto.match(/([+-]?[\d.]+)[,\s]+([+-]?[\d.]+)/);
  if (!match) return null;

  const val1 = parseFloat(match[1]);
  const val2 = parseFloat(match[2]);

  return { valor1: val1, valor2: val2, textoOriginal: texto };
}

let ultimoHusoDetectado = '30N';

function detectarZonaUTM(x, y) {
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

  try {
    const params = new URLSearchParams(window.location.search);
    const del = params.get('del');
    if (del) {
      const d = parseInt(del, 10);
      if ([15, 27, 32, 36].includes(d)) return '29N';
      if ([7, 8, 17, 25, 43].includes(d)) return '31N';
      if ([35, 38].includes(d)) return '28N';
    }
  } catch (e) {}

  return ultimoHusoDetectado;
}

function utmToLatLngSimplificado(x, y, zona) {
  let zonaNum;
  if (zona && zona.includes('29')) zonaNum = 29;
  else if (zona && zona.includes('30')) zonaNum = 30;
  else zonaNum = 31;

  const lonOrigin = zonaNum * 6 - 183;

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
  const D = E / (N1 * k0);

  let lat = phi1 - (N1 * Math.tan(phi1) / R1) * (
    D*D/2 - (5 + 3*T1 + 10*C1 - 4*C1*C1 - 9*ePrime2) * D*D*D*D/24
  );

  let lng = (D - (1 + 2*T1 + C1) * D*D*D/6) / Math.cos(phi1);

  lat = lat * 180 / Math.PI;
  lng = lng * 180 / Math.PI + lonOrigin;

  return { lat, lng };
}

// Ejecutar al cargar
console.log('[TEST] Script de conversión cargado. Mueve el mouse sobre un punto en Asturias y pulsa F12 para ver los resultados.');
