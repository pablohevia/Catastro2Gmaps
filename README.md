# 🗺️ Catastro a Google Maps
✅ Mozilla Approved | 📦 v1.0

Extensión para Firefox que convierte coordenadas del Catastro español a Google Maps con un clic derecho, integrando la API oficial del Catastro para máxima precisión.

---

## ✨ Características

- ✅ **API del Catastro integrada**: Obtiene el huso UTM real desde la API oficial
- ✅ **Posición exacta**: Usa el punto del clic para Google Maps
- ✅ **Detección precisa de huso**: Consulta parcela cercana para determinar el SRS
- ✅ **Conversión automática**: UTM → Lat/Lon con el huso correcto
- ✅ **Menú contextual**: Opciones rápidas (clic derecho)
- ✅ **Fallback inteligente**: Si la API falla, usa detección local

---

## 🌐 Disponibilidad

- 📦 **Mozilla Add-ons**: [Catastro a Google Maps](https://addons.mozilla.org/addon/catastro-a-google-maps/) (Versión 1.0 - Aprobada)

---

## 🚀 Instalación

### Opción 1: Instalación Temporal (Desarrollo)

1. Abre Firefox y navega a `about:debugging`
2. Selecciona **"Este Firefox"**
3. Haz clic en **"Cargar complemento temporal..."**
4. Selecciona `src/manifest.json`
5. ¡Listo! Funciona inmediatamente

### Opción 2: Desde Mozilla Add-ons (Recomendado)

1. Abre https://addons.mozilla.org/addon/catastro-a-google-maps/
2. Haz clic en **"Añadir a Firefox"**
3. Confirma la instalación cuando se solicite

### Opción 3: Instalación Manual (XPI)

1. Descarga el archivo XPI desde GitHub releases
2. En Firefox: `about:addons` → Engranaje → "Instalar desde archivo"
3. Selecciona el XPI

**Nota**: Para instalación sin firma, usa Firefox Nightly o cambia `xpinstall.signatures.required` a `false` en `about:config`.

---

## 💡 Uso

1. Navega a [Sede Electrónica del Catastro](https://www1.sedecatastro.gob.es/Cartografia/mapa.aspx)
2. Haz **clic derecho** en cualquier punto del mapa
3. Selecciona **"Abrir en Google Maps"**

### Opciones del Menú

| Opción                       | Descripción                            |
| ---------------------------- | -------------------------------------- |
| 🗺️ **Abrir en Google Maps** | Abre la posición exacta en Google Maps |
| 📋 **Copiar coordenadas**    | Copia "lat,lon" al portapapeles        |
| 📋 **Copiar UTM**            | Copia coordenadas UTM al portapapeles  |

### ¿Cómo funciona?

1. **Clic derecho**: La extensión captura la posición exacta del cursor
2. **Consulta API**: Se consulta la API del Catastro para obtener el huso UTM de la parcela más cercana
3. **Conversión**: Se convierten las coordenadas del clic usando el huso oficial
4. **Resultado**: Se abre Google Maps con la posición exacta

---

## 🔧 Desarrollo

### Estructura del Proyecto

```
Catastro2Gmaps/
├── src/
│   ├── manifest.json      # Manifest V3 (v1.0)
│   ├── background.js      # Service worker (consulta API Catastro)
│   ├── content.js         # Script inyectado (nuevo flujo)
│   ├── popup.html         # Interfaz de usuario
│   ├── popup.js           # Lógica del popup
│   └── popup.css          # Estilos del popup
├── assets/
│   ├── icon.svg           # Icono fuente (SVG)
│   ├── icon-16x16.png    # Icono 16x16px
│   ├── icon-32x32.png    # Icono 32x32px
│   ├── icon-48x48.png    # Icono 48x48px
│   ├── icon-64x64.png    # Icono 64x64px
│   └── icon-128x128.png  # Icono 128x128px
├── catastro2gmaps-v1.0.xpi  # Archivo XPI compilado
├── .gitignore
├── LICENSE               # GPL v3
└── README.md             # Este archivo
```

### Empaquetar Nuevo XPI

```powershell
Compress-Archive -Path "src\manifest.json","src\popup.html","src\popup.js","src\content.js","src\background.js","src\popup.css","assets" -DestinationPath "catastro2gmaps-v1.0.xpi" -Force
```

---

## 📝 Historial de Versiones

### v1.0 (Inicial - Funcional)

- ✅ Integración con API del Catastro para huso UTM
- ✅ Nuevo flujo: posición del clic + huso de API
- ✅ Conversión precisa de coordenadas
- ✅ Fallback a detección local si API falla

---

## 📄 Licencia

Este proyecto está licenciado bajo la **GNU General Public License v3** - ver el archivo [LICENSE](LICENSE) para detalles.

---

## 🤝 Contribuir

Las contribuciones son bienvenidas:

1. Haz un fork del repositorio
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

---

## 📧 Contacto

Para preguntas, reportes de bugs o sugerencias:

- Abre un issue en el repositorio
