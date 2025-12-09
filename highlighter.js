// Motor de resaltado de logs
class LogHighlighter {
    constructor(config) {
        this.config = config;
        this.compiledPatterns = this.compilePatterns();
    }

    compilePatterns() {
        return this.config.highlighters
            .filter(h => h.enabled)
            .map(highlighter => {
                try {
                    const flags = highlighter.ignoreCase ? 'gi' : 'g';
                    return {
                        ...highlighter,
                        regex: new RegExp(highlighter.pattern, flags)
                    };
                } catch (e) {
                    console.error(`Error compilando patrón para ${highlighter.name}:`, e);
                    return null;
                }
            })
            .filter(h => h !== null);
    }

    highlightLine(line, lineNumber) {
        if (!line.trim()) {
            return { html: '&nbsp;', matches: [] };
        }

        let matches = [];
        let segments = [{ text: line, highlighted: false }];

        // Procesar cada highlighter
        for (const highlighter of this.compiledPatterns) {
            const newSegments = [];

            for (const segment of segments) {
                if (segment.highlighted) {
                    newSegments.push(segment);
                    continue;
                }

                const text = segment.text;
                highlighter.regex.lastIndex = 0;
                let match;
                let lastIndex = 0;
                const localMatches = [];

                while ((match = highlighter.regex.exec(text)) !== null) {
                    localMatches.push(match);
                }

                if (localMatches.length === 0) {
                    newSegments.push(segment);
                    continue;
                }

                // Registrar el match para estadísticas
                matches.push({
                    highlighter: highlighter,
                    count: localMatches.length
                });

                for (const match of localMatches) {
                    if (match.index > lastIndex) {
                        newSegments.push({
                            text: text.substring(lastIndex, match.index),
                            highlighted: false
                        });
                    }

                    newSegments.push({
                        text: match[0],
                        highlighted: true,
                        highlighter: highlighter
                    });

                    lastIndex = match.index + match[0].length;
                }

                if (lastIndex < text.length) {
                    newSegments.push({
                        text: text.substring(lastIndex),
                        highlighted: false
                    });
                }
            }

            segments = newSegments;
        }

        // Construir HTML
        const html = segments.map(segment => {
            const escaped = this.escapeHtml(segment.text);
            if (segment.highlighted) {
                const style = `background-color: ${segment.highlighter.backColor}; color: ${segment.highlighter.foreColor};`;
                return `<mark class="highlight highlight-${segment.highlighter.type}" style="${style}">${escaped}</mark>`;
            }
            return escaped;
        }).join('');

        return { html, matches };
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    updateConfig(config) {
        this.config = config;
        this.compiledPatterns = this.compilePatterns();
    }

    toggleHighlighter(id, enabled) {
        const highlighter = this.config.highlighters.find(h => h.id === id);
        if (highlighter) {
            highlighter.enabled = enabled;
            this.compiledPatterns = this.compilePatterns();
        }
    }
}

// Clase para manejar el visor de logs
class LogViewer {
    constructor(containerId, highlighter) {
        this.container = document.getElementById(containerId);
        this.highlighter = highlighter;
        this.lines = [];
        this.currentSearch = null;
        this.searchMatches = [];
        this.currentMatchIndex = -1;
        this.showLineNumbers = true;
        this.wrapLines = false;
        this.showOnlyHighlighted = false;
        this.stats = {
            total: 0,
            errors: 0,
            warnings: 0,
            info: 0
        };
    }

    loadLog(content) {
        this.lines = content.split('\n');
        this.stats = {
            total: this.lines.length,
            errors: 0,
            warnings: 0,
            info: 0
        };
        this.render();
    }

    render() {
        this.container.innerHTML = '';
        const fragment = document.createDocumentFragment();

        this.lines.forEach((line, index) => {
            const { html, matches } = this.highlighter.highlightLine(line, index + 1);

            // Si showOnlyHighlighted está activo, saltar líneas sin matches
            if (this.showOnlyHighlighted && matches.length === 0) {
                return;
            }

            const lineDiv = document.createElement('div');
            lineDiv.className = 'log-line';
            lineDiv.dataset.lineNumber = index + 1;

            // Actualizar estadísticas
            matches.forEach(match => {
                if (match.highlighter.type === 'error') {
                    this.stats.errors += match.count;
                } else if (match.highlighter.type === 'warning') {
                    this.stats.warnings += match.count;
                } else if (match.highlighter.type === 'info') {
                    this.stats.info += match.count;
                }
            });

            if (this.showLineNumbers) {
                const lineNum = document.createElement('span');
                lineNum.className = 'line-number';
                lineNum.textContent = index + 1;
                lineDiv.appendChild(lineNum);
            }

            const lineContent = document.createElement('span');
            lineContent.className = 'line-content';
            lineContent.innerHTML = html || '&nbsp;';
            lineDiv.appendChild(lineContent);

            fragment.appendChild(lineDiv);
        });

        this.container.appendChild(fragment);
        this.updateStats();
    }

    search(query) {
        if (!query) {
            this.clearSearch();
            return;
        }

        this.currentSearch = query;
        this.searchMatches = [];

        const regex = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');

        document.querySelectorAll('.log-line').forEach((lineDiv, index) => {
            const lineContent = lineDiv.querySelector('.line-content');
            const text = this.lines[index];

            if (regex.test(text)) {
                this.searchMatches.push(index);
                lineDiv.classList.add('search-match');
            } else {
                lineDiv.classList.remove('search-match');
            }
        });

        if (this.searchMatches.length > 0) {
            this.currentMatchIndex = 0;
            this.highlightCurrentMatch();
        }

        return this.searchMatches.length;
    }

    nextMatch() {
        if (this.searchMatches.length === 0) return;
        this.currentMatchIndex = (this.currentMatchIndex + 1) % this.searchMatches.length;
        this.highlightCurrentMatch();
    }

    prevMatch() {
        if (this.searchMatches.length === 0) return;
        this.currentMatchIndex = (this.currentMatchIndex - 1 + this.searchMatches.length) % this.searchMatches.length;
        this.highlightCurrentMatch();
    }

    highlightCurrentMatch() {
        document.querySelectorAll('.log-line').forEach(line => {
            line.classList.remove('current-match');
        });

        if (this.currentMatchIndex >= 0 && this.currentMatchIndex < this.searchMatches.length) {
            const lineIndex = this.searchMatches[this.currentMatchIndex];
            const lineDiv = this.container.children[lineIndex];
            if (lineDiv) {
                lineDiv.classList.add('current-match');
                lineDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    }

    clearSearch() {
        this.currentSearch = null;
        this.searchMatches = [];
        this.currentMatchIndex = -1;
        document.querySelectorAll('.log-line').forEach(line => {
            line.classList.remove('search-match', 'current-match');
        });
    }

    toggleLineNumbers(show) {
        this.showLineNumbers = show;
        this.container.classList.toggle('hide-line-numbers', !show);
    }

    toggleWrapLines(wrap) {
        this.wrapLines = wrap;
        this.container.classList.toggle('wrap-lines', wrap);
    }

    toggleShowOnlyHighlighted(show) {
        this.showOnlyHighlighted = show;
        this.render();
    }

    clear() {
        this.lines = [];
        this.container.innerHTML = '<div class="empty-state"><p>📁 Carga un archivo de log para comenzar</p><p class="hint">Arrastra un archivo aquí o usa el botón "Cargar Log"</p></div>';
        this.clearSearch();
        this.stats = { total: 0, errors: 0, warnings: 0, info: 0 };
        this.updateStats();
    }

    updateStats() {
        document.getElementById('totalLines').textContent = this.stats.total;
        document.getElementById('errorCount').textContent = this.stats.errors;
        document.getElementById('warnCount').textContent = this.stats.warnings;
        document.getElementById('infoCount').textContent = this.stats.info;
    }
}
