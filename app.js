// Aplicación principal
class LogViewerApp {
    constructor() {
        this.loadFiltersFromStorage();
        this.highlighter = new LogHighlighter(this.config);
        this.viewer = new LogViewer('logViewer', this.highlighter);
        this.initializeUI();
        this.setupEventListeners();
        this.renderHighlightersList();
        this.editingFilterId = null;
    }

    loadFiltersFromStorage() {
        const savedFilters = localStorage.getItem('highlighter_config');
        if (savedFilters) {
            try {
                this.config = JSON.parse(savedFilters);
            } catch (e) {
                console.error('Error loading saved filters:', e);
                this.config = { ...HIGHLIGHTER_CONFIG };
            }
        } else {
            this.config = { ...HIGHLIGHTER_CONFIG };
        }
    }

    saveFiltersToStorage() {
        localStorage.setItem('highlighter_config', JSON.stringify(this.config));
    }

    initializeUI() {
        // Elementos del DOM
        this.elements = {
            logFileInput: document.getElementById('logFileInput'),
            clearBtn: document.getElementById('clearBtn'),
            searchInput: document.getElementById('searchInput'),
            searchBtn: document.getElementById('searchBtn'),
            prevBtn: document.getElementById('prevBtn'),
            nextBtn: document.getElementById('nextBtn'),
            searchStatus: document.getElementById('searchStatus'),
            lineNumbersCheckbox: document.getElementById('lineNumbersCheckbox'),
            wrapLinesCheckbox: document.getElementById('wrapLinesCheckbox'),
            showOnlyHighlightedCheckbox: document.getElementById('showOnlyHighlightedCheckbox'),
            highlightersList: document.getElementById('highlightersList'),
            // Modal elements
            addFilterBtn: document.getElementById('addFilterBtn'),
            filterModal: document.getElementById('filterModal'),
            modalTitle: document.getElementById('modalTitle'),
            closeModal: document.getElementById('closeModal'),
            cancelBtn: document.getElementById('cancelBtn'),
            filterForm: document.getElementById('filterForm'),
            filterName: document.getElementById('filterName'),
            filterPattern: document.getElementById('filterPattern'),
            filterBackColor: document.getElementById('filterBackColor'),
            filterForeColor: document.getElementById('filterForeColor'),
            filterType: document.getElementById('filterType'),
            filterIgnoreCase: document.getElementById('filterIgnoreCase'),
            filterEnabled: document.getElementById('filterEnabled')
        };
    }

    setupEventListeners() {
        // Cargar archivo
        this.elements.logFileInput.addEventListener('change', (e) => {
            this.handleFileSelect(e);
        });

        // Limpiar
        this.elements.clearBtn.addEventListener('click', () => {
            this.viewer.clear();
            this.elements.logFileInput.value = '';
            this.updateSearchUI(0);
        });

        // Búsqueda
        this.elements.searchInput.addEventListener('input', (e) => {
            this.handleSearch(e.target.value);
        });

        this.elements.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSearch(e.target.value);
            }
        });

        this.elements.searchBtn.addEventListener('click', () => {
            this.handleSearch(this.elements.searchInput.value);
        });

        this.elements.prevBtn.addEventListener('click', () => {
            this.viewer.prevMatch();
            this.updateSearchStatus();
        });

        this.elements.nextBtn.addEventListener('click', () => {
            this.viewer.nextMatch();
            this.updateSearchStatus();
        });

        // Opciones de visualización
        this.elements.lineNumbersCheckbox.addEventListener('change', (e) => {
            this.viewer.toggleLineNumbers(e.target.checked);
        });

        this.elements.wrapLinesCheckbox.addEventListener('change', (e) => {
            this.viewer.toggleWrapLines(e.target.checked);
        });

        this.elements.showOnlyHighlightedCheckbox.addEventListener('change', (e) => {
            this.viewer.toggleShowOnlyHighlighted(e.target.checked);
        });

        // Drag and drop
        const dropZone = document.getElementById('logViewer');

        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropZone.classList.add('drag-over');
        });

        dropZone.addEventListener('dragleave', (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropZone.classList.remove('drag-over');
        });

        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropZone.classList.remove('drag-over');

            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.loadFile(files[0]);
            }
        });

        // Modal de filtros
        this.elements.addFilterBtn.addEventListener('click', () => {
            this.openFilterModal();
        });

        this.elements.closeModal.addEventListener('click', () => {
            this.closeFilterModal();
        });

        this.elements.cancelBtn.addEventListener('click', () => {
            this.closeFilterModal();
        });

        this.elements.filterModal.addEventListener('click', (e) => {
            if (e.target === this.elements.filterModal) {
                this.closeFilterModal();
            }
        });

        this.elements.filterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveFilter();
        });
    }

    handleFileSelect(event) {
        const file = event.target.files[0];
        if (file) {
            this.loadFile(file);
        }
    }

    loadFile(file) {
        const reader = new FileReader();

        reader.onload = (e) => {
            const content = e.target.result;
            this.viewer.loadLog(content);
            this.showNotification(`Archivo cargado: ${file.name} (${this.formatFileSize(file.size)})`);
        };

        reader.onerror = (e) => {
            this.showNotification('Error al cargar el archivo', 'error');
        };

        reader.readAsText(file);
    }

    handleSearch(query) {
        const matchCount = this.viewer.search(query);
        this.updateSearchUI(matchCount);
    }

    updateSearchUI(matchCount) {
        this.elements.prevBtn.disabled = matchCount === 0;
        this.elements.nextBtn.disabled = matchCount === 0;

        if (matchCount > 0) {
            this.elements.searchStatus.textContent = `${this.viewer.currentMatchIndex + 1} de ${matchCount}`;
        } else if (this.elements.searchInput.value) {
            this.elements.searchStatus.textContent = 'Sin resultados';
        } else {
            this.elements.searchStatus.textContent = '';
        }
    }

    updateSearchStatus() {
        if (this.viewer.searchMatches.length > 0) {
            this.elements.searchStatus.textContent =
                `${this.viewer.currentMatchIndex + 1} de ${this.viewer.searchMatches.length}`;
        }
    }

    renderHighlightersList() {
        const container = this.elements.highlightersList;
        container.innerHTML = '';

        this.config.highlighters.forEach(highlighter => {
            const item = document.createElement('div');
            item.className = 'highlighter-item';

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.id = `highlighter-${highlighter.id}`;
            checkbox.checked = highlighter.enabled;
            checkbox.addEventListener('change', (e) => {
                this.toggleHighlighter(highlighter.id, e.target.checked);
            });

            const label = document.createElement('label');
            label.htmlFor = `highlighter-${highlighter.id}`;

            const colorIndicator = document.createElement('span');
            colorIndicator.className = 'color-indicator';
            colorIndicator.style.backgroundColor = highlighter.backColor;
            colorIndicator.style.borderColor = highlighter.foreColor;

            const name = document.createElement('span');
            name.className = 'highlighter-name';
            name.textContent = highlighter.name;

            label.appendChild(colorIndicator);
            label.appendChild(name);

            // Botones de acción
            const actions = document.createElement('div');
            actions.className = 'highlighter-actions';

            const editBtn = document.createElement('button');
            editBtn.className = 'btn-icon';
            editBtn.innerHTML = '✏️';
            editBtn.title = 'Editar';
            editBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.openFilterModal(highlighter);
            });

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'btn-icon';
            deleteBtn.innerHTML = '🗑️';
            deleteBtn.title = 'Eliminar';
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.deleteFilter(highlighter.id);
            });

            actions.appendChild(editBtn);
            actions.appendChild(deleteBtn);

            item.appendChild(checkbox);
            item.appendChild(label);
            item.appendChild(actions);
            container.appendChild(item);
        });
    }

    toggleHighlighter(id, enabled) {
        const highlighter = this.config.highlighters.find(h => h.id === id);
        if (highlighter) {
            highlighter.enabled = enabled;
            this.saveFiltersToStorage();
        }
        this.highlighter.toggleHighlighter(id, enabled);
        if (this.viewer.lines.length > 0) {
            this.viewer.render();
            // Reaplicar búsqueda si existe
            if (this.viewer.currentSearch) {
                this.handleSearch(this.viewer.currentSearch);
            }
        }
    }

    openFilterModal(filter = null) {
        this.editingFilterId = filter ? filter.id : null;

        if (filter) {
            // Modo edición
            this.elements.modalTitle.textContent = 'Editar Filtro';
            this.elements.filterName.value = filter.name;
            this.elements.filterPattern.value = filter.pattern;
            this.elements.filterBackColor.value = filter.backColor;
            this.elements.filterForeColor.value = filter.foreColor;
            this.elements.filterType.value = filter.type;
            this.elements.filterIgnoreCase.checked = filter.ignoreCase;
            this.elements.filterEnabled.checked = filter.enabled;
        } else {
            // Modo crear nuevo
            this.elements.modalTitle.textContent = 'Nuevo Filtro';
            this.elements.filterForm.reset();
        }

        this.elements.filterModal.style.display = 'block';
    }

    closeFilterModal() {
        this.elements.filterModal.style.display = 'none';
        this.elements.filterForm.reset();
        this.editingFilterId = null;
    }

    saveFilter() {
        const filterData = {
            name: this.elements.filterName.value,
            pattern: this.elements.filterPattern.value,
            backColor: this.elements.filterBackColor.value,
            foreColor: this.elements.filterForeColor.value,
            type: this.elements.filterType.value,
            ignoreCase: this.elements.filterIgnoreCase.checked,
            enabled: this.elements.filterEnabled.checked,
            useRegex: true
        };

        if (this.editingFilterId !== null) {
            // Editar filtro existente
            const index = this.config.highlighters.findIndex(h => h.id === this.editingFilterId);
            if (index !== -1) {
                this.config.highlighters[index] = {
                    ...this.config.highlighters[index],
                    ...filterData
                };
                this.showNotification('Filtro actualizado correctamente');
            }
        } else {
            // Crear nuevo filtro
            const newId = Math.max(...this.config.highlighters.map(h => h.id), 0) + 1;
            this.config.highlighters.push({
                id: newId,
                ...filterData
            });
            this.showNotification('Filtro creado correctamente');
        }

        this.saveFiltersToStorage();
        this.closeFilterModal();

        // Reiniciar el highlighter con la nueva configuración
        this.highlighter = new LogHighlighter(this.config);
        this.viewer.highlighter = this.highlighter;

        this.renderHighlightersList();

        // Re-renderizar si hay contenido cargado
        if (this.viewer.lines.length > 0) {
            this.viewer.render();
        }
    }

    deleteFilter(id) {
        if (confirm('¿Estás seguro de que quieres eliminar este filtro?')) {
            const index = this.config.highlighters.findIndex(h => h.id === id);
            if (index !== -1) {
                this.config.highlighters.splice(index, 1);
                this.saveFiltersToStorage();

                // Reiniciar el highlighter con la nueva configuración
                this.highlighter = new LogHighlighter(this.config);
                this.viewer.highlighter = this.highlighter;

                this.renderHighlightersList();

                // Re-renderizar si hay contenido cargado
                if (this.viewer.lines.length > 0) {
                    this.viewer.render();
                }

                this.showNotification('Filtro eliminado correctamente');
            }
        }
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.classList.add('show');
        }, 10);

        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.app = new LogViewerApp();
});
