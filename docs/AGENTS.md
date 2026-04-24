# AGENTS.md

## Contexto del proyecto

Extensión Firefox para abrir coordenadas del Catastro español en Google Maps.

**Stack:** Extension browser (Firefox, Manifest V3)
**Repo:** Nuevo, sin código previo

## Instrucciones para OpenCode

1. Leer `PLAN.md` para ver los pasos de implementación
2. Ejecutar los pasos en orden
3. Tras completar cada paso, actualizar su estado a "para revisión"

## Estructura esperada

```
manifest.json     # Manifest V3
popup.html        # Interfaz usuario
popup.js          # Lógica popup
content.js        # Script inyectado en catastro
background.js     # Service worker
icons/            # Iconos extensión
README.md         # Instrucciones instalación
```

## Cosas importantes que agent no adivinaría

- **Sitio objetivo:** `https://www1.sedecatastro.gob.es/Cartografia/mapa.aspx`
- **DOM key:** `div#mouse-positionGPS` contiene las coordenadas
- **Mapa:** Leaflet, accesible via `map.getCenter()` si existe variable global
- **Coordenadas:** Por defecto ETRS89 (casi idéntico a WGS84)
- **Conversión UTM:** Solo necesaria si el usuario cambia a UTM manualmente

## Cómo testear

1. Cargar extensión en Firefox: `about:debugging` → This Firefox → Load Temporary Add-on
2. Navegar al Catastro
3. Clic en icono extensión → debe abrir Google Maps

## Plan activo

**Objetivo:** Rediseño de Arquitectura v2.2 (Menú Nativo + Congelación de Coordenadas)
**Fecha:** 2026-04-24
**Modelo que planificó:** Gemini 3 Flash

### Pasos

#### Paso 1 — Limpieza de content.js (Sub-Fase 1)
- **Estado:** pendiente
- **Archivo:** `e:/GitHub/Catastro2Gmaps/content.js`
- **Cambio:** editar
- **Descripción:** Eliminar funciones de menú custom (`mostrarMenu`, etc.), quitar el filtro de 200px y permitir el menú nativo (quitar preventDefault).
- **Ejecutado por:** —
- **Nota:** —

#### Paso 2 — Implementar "Coordenadas Congeladas" (Sub-Fase 1)
- **Estado:** pendiente
- **Archivo:** `e:/GitHub/Catastro2Gmaps/content.js`
- **Cambio:** editar
- **Descripción:** Crear variable global `coordenadasCongeladas` y capturar coords en el evento `contextmenu`.
- **Ejecutado por:** —
- **Nota:** —

#### Paso 3 — Refactor de background.js (Sub-Fase 2)
- **Estado:** pendiente
- **Archivo:** `e:/GitHub/Catastro2Gmaps/background.js`
- **Cambio:** editar
- **Descripción:** Simplificar menú a 2 opciones y orquestar el envío de mensajes `ejecutarAccion` al content script.
- **Ejecutado por:** —
- **Nota:** —

#### Paso 4 — Implementar Ejecución de Acciones (Sub-Fase 3)
- **Estado:** pendiente
- **Archivo:** `e:/GitHub/Catastro2Gmaps/content.js`
- **Cambio:** editar
- **Descripción:** Listener de mensajes para ejecutar "Copiar" o "Abrir Maps" usando las coordenadas congeladas.
- **Ejecutado por:** —
- **Nota:** —

#### Paso 5 — Actualizar Manifiesto y Versión (Sub-Fase 4)
- **Estado:** pendiente
- **Archivo:** `e:/GitHub/Catastro2Gmaps/manifest.json`
- **Cambio:** editar
- **Descripción:** Incrementar versión a 2.2.0 y asegurar permisos.
- **Ejecutado por:** —
- **Nota:** —

## Archivos creados

- `manifest.json` - Manifesto V3 de la extensión
- `popup.html` - Interfaz de usuario
- `popup.js` - Lógica del popup
- `content.js` - Script inyectado en el Catastro
- `background.js` - Service worker
- `README.md` - Instrucciones de instalación