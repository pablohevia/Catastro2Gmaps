# 🗺️ Catastro a Google Maps

<div align="center">

**Extensión Firefox para convertir automáticamente coordenadas del Catastro español a Google Maps**

[![Versión](https://img.shields.io/badge/version-2.2.2-blue)]()
[![Licencia](https://img.shields.io/badge/license-MIT-green)]()

</div>

---

## 📋 Descripción

Esta extensión de Firefox facilita la conversión de coordenadas del **Catastro español** (Sede Electrónica del Catastro) a **Google Maps**. 

### Características principales

- ✅ **Conversión automática** de coordenadas UTM a latitud/longitud
- ✅ **Detección automática** de zona UTM (husos 29N, 30N, 31N)
- ✅ **Menú contextual** con opciones rápidas (clic derecho en el mapa)
- ✅ **Botones** para copiar coordenadas y abrir en Google Maps/Google Earth
- ✅ **Funcionamiento en tiempo real** al mover el cursor sobre el mapa del Catastro

---

## 🚀 Instalación

### Opción 1: Instalación Temporal (Recomendada para Desarrollo)

1. Abre Firefox y navega a `about:debugging`
2. En el panel izquierdo, selecciona **"Este Firefox"**
3. Haz clic en **"Cargar complemento temporal..."**
4. Selecciona el archivo `manifest.json` de este repositorio
5. La extensión se instalará temporalmente y funcionará inmediatamente

### Opción 2: Instalación Permanente (Requiere configuración adicional)

**Nota:** Firefox requiere firmar las extensiones para instalación permanente. Sigue una de estas opciones:

#### Método A: Desactivar verificación de firma (Recomendado para desarrollo)

1. Abre Firefox y navega a `about:config`
2. Busca la entrada `xpinstall.signatures.required`
3. Cambia su valor a `false`
4. Confirma la advertencia de seguridad
5. Ahora puedes instalar el XPI permanentemente desde `about:debugging`

#### Método B: Instalar directamente en el perfil

1. **Cierra Firefox completamente**
2. **Renombra** el archivo `catastro2gmaps-v2.2.2.xpi` a `catastro2gmaps@pablo.local.xpi`
3. Abre `about:support` y haz clic en **"Abrir el directorio"** de tu perfil
4. Mueve el archivo renombrado a la carpeta `extensions/`
5. Reinicia Firefox

#### Método C: Usar Firefox Nightly/Developer Edition

Estas versiones permiten instalar extensiones sin firmar por defecto:

1. Descarga e instala [Firefox Nightly](https://www.mozilla.org/en-GB/firefox/nightly/)
2. Instala el XPI desde `about:debugging`
3. Funciona sin configuración adicional

---

## 💡 Uso

### Menú Contextual (Clic Derecho)

1. Navega a [https://www1.sedecatastro.gob.es/Cartografia/mapa.aspx](https://www1.sedecatastro.gob.es/Cartografia/mapa.aspx)
2. Haz **clic derecho** en cualquier punto del mapa del Catastro
3. Selecciona **"Abrir en Google Maps"** desde el menú

### Opciones Disponibles

| Opción                       | Descripción                                      |
| ---------------------------- | ------------------------------------------------ |
| 🗺️ **Abrir en Google Maps** | Abre las coordenadas directamente en Google Maps |
| 🌍 **Abrir en Google Earth** | Abre las coordenadas en Google Earth             |
| 📋 **Copiar Lat**            | Copia solo la latitud al portapapeles            |
| 📋 **Copiar Lng**            | Copia solo la longitud al portapapeles           |
| 📋 **Copiar Geo**            | Copia "lat,lng" al portapapeles                  |
| 📋 **Copiar UTM**            | Copia las coordenadas UTM al portapapeles        |

### Funcionamiento Automático

La extensión detecta automáticamente el sistema de coordenadas actual:

- **UTM (ETRS89)**: Convierte automáticamente a latitud/longitud
- **Geográficas (ETRS89)**: Usa las coordenadas directamente

---

## 🔧 Desarrollo

### Estructura del Proyecto

```
Catastro2Gmaps/
├── src/
│   ├── manifest.json      # Manifesto Manifest V3
│   ├── background.js      # Service worker (orquestación)
│   ├── content.js         # Script inyectado en el Catastro
│   ├── popup.html         # Interfaz de usuario
│   ├── popup.js           # Lógica del popup
│   └── popup.css          # Estilos del popup
├── assets/
│   └── icon.svg           # Iconos de la extensión (241 bytes optimizado)
├── docs/
│   ├── README.md          # Documentación principal
│   ├── AGENTS.md          # Instrucciones para agentes de IA
│   ├── INSTALACION.md     # Guía de instalación básica
│   └── INSTALACION_PERMANENTE.md  # Guía de instalación permanente
└── catastro2gmaps-v2.2.2.xpi  # Archivo XPI compilado
```

### Archivos Clave

- **`manifest.json`**: Configuración de la extensión (Manifest V3)
  
     - Incluye `browser_specific_settings` para instalación permanente
     - Permisos: `activeTab`, `contextMenus`, `host_permissions`

- **`content.js`**: Script inyectado en el sitio del Catastro
  
     - Detecta coordenadas del elemento `mouse-positionGPS`
     - Implementa detección automática de zona UTM
     - Convierte coordenadas UTM a latitud/longitud

- **`background.js`**: Service worker que orquesta acciones
  
     - Gestiona menús contextuales personalizados
     - Ejecuta acciones (copiar, abrir Maps/Earth)

- **`popup.html/js/css`**: Interfaz de usuario del popup
  
     - Muestra coordenadas actuales
     - Botones para copiar y abrir en servicios externos

### Construir el XPI

El XPI ya está incluido en el repositorio (`catastro2gmaps-v2.2.2.xpi`). Para regenerarlo manualmente:

```powershell
# Usar Python
python build-xpi.py

# O usar PowerShell
Compress-Archive -Path src\manifest.json,src\popup.html,src\popup.js,src\content.js,src\background.js,src\popup.css,assets\icon.svg -DestinationPath catastro2gmaps-VERSION.xpi -Force
```

---

## 🐛 Solución de Problemas

### La extensión no funciona

1. **Verifica que está cargada**: Abre `about:addons` y busca "Catastro a Google Maps"
2. **Reinicia Firefox**: Cierra y abre completamente el navegador
3. **Verifica permisos**: Asegúrate de que el sitio del Catastro está en la lista de permisos habilitados
4. **Actualiza el XPI**: Si usas instalación permanente, recarga la extensión desde `about:addons` → "Recargar"

### Coordenadas incorrectas

- Verifica que estás en el **sitio oficial** del Catastro: `https://www1.sedecatastro.gob.es/Cartografia/mapa.aspx`
- Asegúrate de que el sitio no tenga un **modo UTM personalizado** activado
- Relee la extensión y prueba de nuevo en un punto conocido

### Instalación permanente fallida

- Verifica que `xpinstall.signatures.required` esté configurado correctamente en `about:config`
- Asegúrate de que el nombre del archivo coincida con el `gecko.id` del manifest.json
- Intenta con Firefox Nightly si el problema persiste

---

## 📝 Historial de Versiones

### v2.2.2 (Actual)

- ✅ Corregida detección automática de zona UTM basada en valor X
- ✅ Corregido cálculo del meridiano central para conversión UTM
- ✅ Agregado `browser_specific_settings` para instalación permanente
- ✅ Optimizado icono SVG (80% reducción de tamaño)

### v2.2.1

- Mejoras en la detección del elemento de coordenadas
- Corrección de errores en la conversión para huso 29

### v2.2.0

- Rediseño de arquitectura: Menú Nativo + Congelación de Coordenadas
- Implementación de detección automática de zona UTM

---

## 📄 Licencia

Este proyecto está licenciado bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

---

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Haz un fork del repositorio
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

---

## 📧 Contacto

Para preguntas, reportes de bugs o sugerencias:

- Abre un issue en el repositorio
- Envía un correo electrónico

---

<div align="center">

**Hecho con ❤️ para facilitar el trabajo con el Catastro español**

</div>
