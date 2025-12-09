// Configuración de resaltadores basada en Klogg
// Convertida desde el formato .conf original

const HIGHLIGHTER_CONFIG = {
    // Quick color labels (para uso futuro)
    quickColors: [
        { name: "Color label 1", backColor: "#ffa1b7ff", foreColor: "#ff001e80" },
        { name: "Color label 2", backColor: "#ffffa1c6", foreColor: "#ff80005d" },
        { name: "Color label 3", backColor: "#ffacffa1", foreColor: "#ff0f8000" },
        { name: "Color label 4", backColor: "#ffffe8a1", foreColor: "#ff806000" },
        { name: "Color label 5", backColor: "#ffd2a1ff", foreColor: "#ff420080" },
        { name: "Color label 6", backColor: "#ffa1feff", foreColor: "#ff007f80" },
        { name: "Color label 7", backColor: "#ffa1dbff", foreColor: "#ff004e80" },
        { name: "Color label 8", backColor: "#ffa29ccf", foreColor: "#ff120080" },
        { name: "Color label 9", backColor: "#ffa0a0a4", foreColor: "#ff000000" }
    ],

    // Highlighter set principal: SysStatus Logs
    highlighters: [
        {
            id: 1,
            name: "Console Errors",
            pattern: "\\bCONSOLE (ERROR|JS ERROR)\\b",
            backColor: "#e57373",
            foreColor: "#000000",
            useRegex: true,
            ignoreCase: true,
            enabled: true,
            type: "error"
        },
        {
            id: 2,
            name: "Console Warnings",
            pattern: "\\b(CONSOLE WARN)\\b",
            backColor: "#ffae6b",
            foreColor: "#000000",
            useRegex: true,
            ignoreCase: false,
            enabled: true,
            type: "warning"
        },
        {
            id: 3,
            name: "Console Debug",
            pattern: "\\b(CONSOLE DEBUG)\\b",
            backColor: "#90a4ae",
            foreColor: "#000000",
            useRegex: true,
            ignoreCase: false,
            enabled: true,
            type: "debug"
        },
        {
            id: 4,
            name: "Native Code",
            pattern: "\\b(native code)\\b",
            backColor: "#a6bff6",
            foreColor: "#000000",
            useRegex: true,
            ignoreCase: true,
            enabled: true,
            type: "info"
        },
        {
            id: 5,
            name: "Console Log",
            pattern: "\\b(CONSOLE LOG)\\b",
            backColor: "#a6bff6",
            foreColor: "#000000",
            useRegex: true,
            ignoreCase: true,
            enabled: true,
            type: "info"
        },
        {
            id: 6,
            name: "TlfBt",
            pattern: "\\b(TlfBt)\\b",
            backColor: "#47ff81",
            foreColor: "#000000",
            useRegex: true,
            ignoreCase: false,
            enabled: true,
            type: "success"
        }
    ]
};

// Función helper para convertir colores ARGB a RGBA CSS
function argbToRgba(argb) {
    if (argb.startsWith('#ff')) {
        // Si el alpha es ff (opaco), simplemente quitar el prefijo
        return '#' + argb.substring(3);
    } else if (argb.startsWith('#')) {
        // Convertir ARGB a RGBA
        const a = argb.substring(1, 3);
        const r = argb.substring(3, 5);
        const g = argb.substring(5, 7);
        const b = argb.substring(7, 9);
        const alpha = parseInt(a, 16) / 255;
        return `rgba(${parseInt(r, 16)}, ${parseInt(g, 16)}, ${parseInt(b, 16)}, ${alpha.toFixed(2)})`;
    }
    return argb;
}

// Exportar configuración
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { HIGHLIGHTER_CONFIG, argbToRgba };
}
