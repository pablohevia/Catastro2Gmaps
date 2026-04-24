# Instrucciones de Instalación - Catastro a Google Maps v2.2.2

## ⚠️ Importante: Firefox requiere firma para instalaciones permanentes

Firefox por seguridad **NO permite** instalar extensiones locales sin firma digital. Tienes 3 opciones:

---

## ✅ OPCIÓN 1: Modo Desarrollo (Recomendada para pruebas)

Esta es la forma oficial y segura de usar extensiones locales.

### Pasos:

1. Abre Firefox
2. Escribe en la barra de direcciones: `about:debugging`
3. Haz clic en **"Este Firefox"** (o "This Firefox")
4. Haz clic en **"Cargar complemento temporal..."** (Load Temporary Add-on)
5. Navega a: `E:\GitHub\Catastro2Gmaps\src\manifest.json`
6. Haz clic **"Cargar"**

### Ventajas:

- ✅ Funciona inmediatamente
- ✅ No requiere firma
- ✅ Seguro para desarrollo

### Desventajas:

- ⚠️ La extensión se desinstala al cerrar Firefox
- ⚠️ No aparece en `about:addons` permanentemente

---

## 🔧 OPCIÓN 2: Desactivar verificación de firmas (SOLO DESARROLLO)

Si quieres instalar permanentemente desde `about:addons`, necesitas desactivar la verificación de firmas:

### Pasos:

1. Abre Firefox
2. Escribe en la barra: `about:config`
3. Acepta el aviso de riesgo
4. Busca: `security.revoke_cached_cert_validations`
5. Cambia a: `true`
6. Reinicia Firefox
7. Ve a `about:addons` → "+" → "Archivo complementos" → Selecciona el XPI

### ⚠️ Advertencia:

- Esto **desactiva la seguridad** de firmas de extensiones
- Solo usa en entorno local, NO en producción
- Firefox puede reinstaurar esta configuración en actualizaciones

---

## 🌐 OPCIÓN 3: Registro como desarrollador en AMO (Para producción)

1. Ve a https://addons.mozilla.org/users/
2. Regístrate con tu cuenta
3. Ve a https://addons.mozilla.org/developers/
4. Sube tu extensión para firma
5. Una vez firmada, distribuye el XPI

### Ventajas:

- ✅ Instalación permanente oficial
- ✅ Visible para todos los usuarios
- ✅ Seguro y verificado

---

## 🐛 PROBLEMA DE COORDENADAS UTM

**Síntoma:** 

- En huso 29 (Galicia) muestra coordenadas de huso 30 (Francia)
- En huso 30 funciona correctamente

**Causa:**
La extensión detecta la zona UTM por la posición del mapa, pero hay un desfase de aproximadamente 2° en la detección.

**Solución:**
La extensión necesita detectar la **zona UTM actual** antes de copiar/abrir en Google Maps. Se debe agregar lógica para:

1. Detectar la coordenada X del mapa en el sitio del Catastro
2. Calcular el huso UTM basado en la longitud
3. Usar la fórmula correcta de conversión para ese huso

**Archivo a modificar:** `src/content.js`

---

## 📦 Estado actual del XPI

- **Archivo:** `catastro2gmaps-v2.2.2.xpi`
- **Tamaño:** 9,083 bytes
- **Versión:** 2.2.2
- **Background:** `background.scripts` (compatible con Firefox actual)
- **Icono:** `icon.svg` (241 bytes - optimizado)
- **Permisos:** `activeTab`, `contextMenus`

---

## 🚀 Recomendación inmediata

1. **Usa la OPCIÓN 1 (Modo Desarrollo)** para pruebas
2. **Reporta el problema de coordenadas UTM** para que pueda ser corregido
3. Para uso permanente en producción, considera la **OPCIÓN 3 (AMO)**
