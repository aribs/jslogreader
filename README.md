# 📋 Log Viewer - Klogg Style

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![JavaScript](https://img.shields.io/badge/javascript-ES6+-yellow.svg)

Aplicación web moderna para visualización y análisis de logs con resaltado de sintaxis basada en la configuración de Klogg. Sin dependencias externas, lista para usar.

---

## ✨ Características

### Core Features
- 🎨 **Resaltado automático** de logs basado en patrones regex configurables
- 🔍 **Búsqueda en tiempo real** con navegación inteligente entre resultados
- 📊 **Estadísticas automáticas** de errores, warnings e información
- 📏 **Números de línea** opcionales y configurables
- 🔄 **Ajuste de líneas** para logs largos
- 🎯 **Drag & Drop** para carga rápida de archivos
- 🎛️ **Filtros activables/desactivables** para cada tipo de resaltado
- 🌙 **Interfaz oscura** optimizada para lectura prolongada de logs

### Ventajas
- ⚡ **Sin dependencias** - JavaScript vanilla puro
- 💾 **Sin backend** - Funciona completamente en el navegador
- 📱 **Responsive** - Adaptado para móviles y tablets
- 🚀 **Rendimiento optimizado** - Maneja archivos grandes eficientemente
- 🎨 **Personalizable** - Fácil configuración de patrones y colores

---

## 🎯 Resaltadores Incluidos

La aplicación viene preconfigurada con los siguientes resaltadores basados en Klogg:

| Resaltador | Patrón | Color | Tipo |
|------------|--------|-------|------|
| **Console Errors** | `CONSOLE ERROR`, `JS ERROR` | 🔴 Rojo (#e57373) | error |
| **Console Warnings** | `CONSOLE WARN` | 🟠 Naranja (#ffae6b) | warning |
| **Console Debug** | `CONSOLE DEBUG` | ⚪ Gris (#90a4ae) | debug |
| **Native Code** | `native code` | 🔵 Azul (#a6bff6) | info |
| **Console Log** | `CONSOLE LOG` | 🔵 Azul (#a6bff6) | info |
| **TlfBt** | `TlfBt` | 🟢 Verde (#47ff81) | success |

---

## 🚀 Inicio Rápido

### Instalación

1. **Clonar o descargar** el repositorio:
   ```bash
   git clone <tu-repositorio>
   cd logReader
   ```

2. **Abrir** el archivo `index.html` en tu navegador:
   ```bash
   # Opción 1: Abrir directamente
   open index.html  # macOS
   xdg-open index.html  # Linux
   start index.html  # Windows

   # Opción 2: Usar un servidor local (opcional)
   python -m http.server 8000
   # Luego abrir http://localhost:8000
   ```

### Uso Básico

1. **Cargar un archivo de log**:
   - Arrastra un archivo `.log` o `.txt` al área principal
   - O haz clic en el botón "Cargar Log"
   - Prueba con `example.log` incluido

2. **Visualizar logs**:
   - Los resaltados se aplican automáticamente
   - Las estadísticas se actualizan en el panel lateral

3. **Buscar texto**:
   - Escribe en el campo de búsqueda
   - Navega con los botones ⬆ ⬇
   - Presiona `Enter` para buscar

4. **Filtrar resaltadores**:
   - Usa los checkboxes del panel lateral
   - Activa/desactiva resaltadores según necesites

---

## 📁 Estructura del Proyecto

```
logReader/
├── 📄 index.html         # Interfaz principal de usuario
├── 📜 app.js            # Lógica de la aplicación y controladores
├── 🔧 highlighter.js    # Motor de resaltado con regex
├── ⚙️  config.js         # Configuración de resaltadores (desde Klogg)
├── 🎨 styles.css        # Estilos y tema oscuro
├── 📋 example.log       # Archivo de ejemplo para testing
├── 📖 README.md         # Este archivo
└── 🔒 .gitignore        # Configuración Git
```

### Descripción de Componentes

#### `config.js`
Configuración central convertida desde el formato `.conf` de Klogg. Define:
- Patrones de resaltado (regex)
- Colores de fondo y texto
- Tipos de mensaje (error, warning, info, etc.)

#### `highlighter.js`
Motor de resaltado que incluye:
- `LogHighlighter` - Clase para compilar y aplicar patrones regex
- `LogViewer` - Clase para gestionar la visualización y búsqueda

#### `app.js`
Aplicación principal con:
- Gestión de eventos de UI
- Carga de archivos (File API y Drag & Drop)
- Control de búsqueda y navegación
- Sistema de notificaciones

#### `styles.css`
Estilos completos con:
- Variables CSS para personalización
- Tema oscuro optimizado
- Diseño responsive
- Scrollbar personalizado

---

## 🎨 Personalización

### Añadir Nuevos Resaltadores

Edita `config.js` y añade un nuevo objeto al array `highlighters`:

```javascript
{
    id: 7,
    name: "Mi Resaltador Personalizado",
    pattern: "\\b(ERROR|FATAL)\\b",  // Regex pattern
    backColor: "#ff0000",             // Color de fondo (hex)
    foreColor: "#ffffff",             // Color de texto (hex)
    useRegex: true,                   // Usar expresión regular
    ignoreCase: true,                 // Ignorar mayúsculas/minúsculas
    enabled: true,                    // Activado por defecto
    type: "error"                     // Tipo: error, warning, info, debug, success
}
```

### Modificar Colores del Tema

Edita las variables CSS en `styles.css`:

```css
:root {
    --primary-color: #2196F3;      /* Color primario */
    --background: #1e1e1e;         /* Fondo principal */
    --surface: #252525;            /* Fondo de superficies */
    --text-primary: #e0e0e0;       /* Texto principal */
    /* ... más variables ... */
}
```

### Patrones Regex Comunes

```javascript
// Detectar IPs
pattern: "\\b(?:[0-9]{1,3}\\.){3}[0-9]{1,3}\\b"

// Detectar URLs
pattern: "https?://[^\\s]+"

// Detectar timestamps
pattern: "\\d{4}-\\d{2}-\\d{2}\\s\\d{2}:\\d{2}:\\d{2}"

// Detectar números de error
pattern: "\\b(ERR|ERROR)\\s*\\d+"

// Detectar niveles de log
pattern: "\\[(INFO|WARN|ERROR|DEBUG)\\]"
```

---

## ⚙️ Configuración Avanzada

### Importar Configuración desde Klogg

Si tienes un archivo `.conf` de Klogg, puedes convertirlo manualmente:

1. Localiza la sección `sets\1\HighlighterSet\highlighters`
2. Extrae los valores de cada highlighter:
   - `regexp` → `pattern`
   - `back_colour` → `backColor` (quitar prefijo `#ff`)
   - `fore_colour` → `foreColor` (quitar prefijo `#ff`)
   - `ignore_case` → `ignoreCase`
   - `use_regex` → `useRegex`

### Optimización para Archivos Grandes

Para archivos >50MB:

```javascript
// En highlighter.js, puedes ajustar el renderizado por lotes
// Modifica el método render() para usar requestAnimationFrame
render() {
    const BATCH_SIZE = 1000;  // Líneas por lote
    // ... implementar renderizado por lotes
}
```

---

## 🔧 Compatibilidad

### Navegadores Soportados

| Navegador | Versión Mínima |
|-----------|----------------|
| Chrome    | 60+ |
| Firefox   | 60+ |
| Safari    | 12+ |
| Edge      | 79+ |

### Requisitos

- ✅ JavaScript ES6+ habilitado
- ✅ File API soportada
- ✅ Drag and Drop API soportada
- ❌ No requiere Node.js
- ❌ No requiere npm/yarn
- ❌ No requiere servidor web

---

## ⌨️ Atajos de Teclado

| Atajo | Acción |
|-------|--------|
| `Enter` | Ejecutar búsqueda |
| `Esc` | Limpiar búsqueda (próximamente) |

---

## 📊 Rendimiento

### Capacidades

- **Archivos pequeños** (<1MB): Carga instantánea
- **Archivos medianos** (1-10MB): Carga < 1 segundo
- **Archivos grandes** (10-100MB): Carga < 5 segundos
- **Archivos muy grandes** (>100MB): Considera dividir el archivo

### Tips de Rendimiento

1. **Desactiva resaltadores innecesarios** - Reduce procesamiento regex
2. **Usa búsqueda específica** - En lugar de cargar todo el archivo
3. **Divide archivos grandes** - Usa `split` o `tail` en Linux:
   ```bash
   # Obtener las últimas 10000 líneas
   tail -n 10000 mi_log.log > log_reciente.log
   ```

---

## 🐛 Solución de Problemas

### El archivo no carga

- ✅ Verifica que el archivo sea `.log` o `.txt`
- ✅ Comprueba que el archivo no esté corrupto
- ✅ Intenta con el archivo `example.log` incluido

### Los resaltados no aparecen

- ✅ Verifica que los resaltadores estén activados (panel lateral)
- ✅ Comprueba que el patrón coincida con el contenido del log
- ✅ Revisa la configuración en `config.js`

### Búsqueda no funciona

- ✅ Asegúrate de haber cargado un archivo primero
- ✅ Verifica que el texto buscado exista en el log
- ✅ Prueba con búsquedas más simples

---

## 🤝 Contribuir

Las contribuciones son bienvenidas. Para cambios importantes:

1. Fork el proyecto
2. Crea una rama (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -m 'Añadir nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

---

## 📝 TODO / Roadmap

- [ ] Exportar logs filtrados
- [ ] Múltiples archivos en pestañas
- [ ] Modo claro/oscuro toggle
- [ ] Importador automático de config Klogg
- [ ] Bookmarks en líneas
- [ ] Filtrado por rango de fechas
- [ ] Exportar configuración
- [ ] PWA (Progressive Web App)

---

## 📄 Licencia

MIT License - Libre para uso personal y comercial.

---

## 👨‍💻 Autor

Creado con ❤️ basado en configuración de Klogg

---

## 🙏 Agradecimientos

- Inspirado en [Klogg](https://github.com/variar/klogg) - Log viewer original
- Basado en configuración de resaltado de SysStatus Logs

---

## 📞 Soporte

¿Problemas o preguntas? Abre un issue en el repositorio.

**¡Disfruta analizando tus logs!** 🚀
