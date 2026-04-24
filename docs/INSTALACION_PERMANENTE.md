# Instalación Permanente - Catastro2Gmaps v2.2.2

## Problema Detectado

El XPI solo funciona en `about:debugging` (modo temporal). Para instalación permanente, Firefox requiere:

1. ✅ **browser_specific_settings** con ID en manifest.json (AGREGADO)
2. ❌ **Firma digital** de Mozilla (requiere workaround)

## Soluciones para Instalación Permanente

### Opción A - Desactivar Verificación de Firma (Recomendada para Desarrollo)

**Ventajas**: Más segura que C, fácil de revertir
**Desventajas**: Requiere habilitar configuración insegura temporalmente

**Pasos**:
1. Abre Firefox
2. Navega a `about:config`
3. Busca: `xpinstall.signatures.required`
4. Cambia el valor a `false`
5. Confirma la advertencia de seguridad
6. Ahora puedes instalar el XPI permanentemente desde `about:debugging`

**Para revertir**: Cambia `xpinstall.signatures.required` a `true`

---

### Opción B - Instalar Directamente en el Perfil

**Ventajas**: No requiere cambiar configuración, más estable
**Desventajas**: Requiere cerrar Firefox, nombre de archivo específico

**Pasos**:
1. **Cierra Firefox completamente**
2. **Renombra el XPI**:
   ```
   catastro2gmaps-v2.2.2.xpi → catastro2gmaps@pablo.local.xpi
   ```
   (El nombre debe coincidir con el `gecko.id` del manifest.json)
3. **Obtén la ruta de tu perfil**:
   - Abre Firefox
   - Navega a `about:support`
   - Haz clic en "Abrir el directorio" (o "Open Folder") de tu perfil
4. **Mueve el XPI renombrado** a la carpeta `extensions/`:
   ```
   %APPDATA%\Mozilla\Firefox\Profiles\abc123.default\extensions\
   ```
5. **Reinicia Firefox**

---

### Opción C - Firefox Nightly/Developer Edition

**Ventajas**: No requiere configuración adicional
**Desventajas**: Versión diferente de Firefox, puede haber incompatibilidades

**Pasos**:
1. Descarga e instala [Firefox Nightly](https://www.mozilla.org/en-GB/firefox/nightly/)
2. Instala el XPI desde `about:debugging`
3. Funciona sin firma por defecto

---

## Estado Actual del Proyecto

### Archivos Modificados
- ✅ `manifest.json` - Agregado `browser_specific_settings` con ID `catastro2gmaps@pablo.local`
- ✅ `content.js` - Corregida detección zona UTM (X < 500k = huso 29)
- ✅ `content.js` - Corregido meridiano central (`lonOrigin = zonaNum * 6 - 183`)

### XPI Disponible
- **Nombre**: `catastro2gmaps-v2.2.2.xpi`
- **Tamaño**: 9,514 bytes
- **Ubicación**: `E:\GitHub\Catastro2Gmaps\`

---

## Problema Pendiente: Conversión UTM

La extensión detecta correctamente la zona UTM pero la conversión da coordenadas incorrectas:
- Asturias (debería ser ~43.5°N, -5.9°W) → Sale en Francia (Pau: 43.3°N, -0.4°W)

**Causa**: Los valores UTM que muestra el Catastro no coinciden con UTM estándar ETRS89

**Estado**: En investigación - requiere verificar qué sistema de coordenadas usa el Catastro

---

## Instrucciones de Uso

1. **Instalar** (ver opciones arriba)
2. **Navegar** a: `https://www1.sedecatastro.gob.es/Cartografia/mapa.aspx`
3. **Clic derecho** en cualquier punto del mapa
4. **Seleccionar**: "Abrir en Google Maps"
