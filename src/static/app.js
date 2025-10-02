class DependencyAnalyzer {
    constructor() {
        this.selectedTables = new Set();
        this.currentDatabase = null;
        this.analysisResult = null;
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadDatabases();
    }

    bindEvents() {
        // Database selection
        document.getElementById('database-select').addEventListener('change', (e) => {
            this.currentDatabase = e.target.value;
            this.toggleButton('load-tables-btn', !!this.currentDatabase);
        });

        // Load tables button
        document.getElementById('load-tables-btn').addEventListener('click', () => {
            this.loadTables();
        });

        // Table search
        document.getElementById('table-search').addEventListener('input', (e) => {
            this.filterTables(e.target.value);
        });

        // Analyze button
        document.getElementById('analyze-btn').addEventListener('click', () => {
            this.analyzeDependencies();
        });

        // Tab navigation
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Export button
        document.getElementById('export-json-btn').addEventListener('click', () => {
            this.exportResults();
        });

        // New analysis button
        document.getElementById('new-analysis-btn').addEventListener('click', () => {
            this.resetAnalysis();
        });

        // Object filters
        document.getElementById('object-type-filter').addEventListener('change', () => {
            this.filterObjects();
        });

        document.getElementById('object-schema-filter').addEventListener('change', () => {
            this.filterObjects();
        });
    }

    async loadDatabases() {
        try {
            const response = await fetch('/api/databases');
            const result = await response.json();

            // Handle new API response format
            if (result.status !== 'success') {
                throw new Error(result.message || 'Error loading databases');
            }

            const select = document.getElementById('database-select');
            select.innerHTML = '<option value="">Seleccionar base de datos...</option>';

            // Access databases from the data object
            const databases = result.data.databases || [];
            databases.forEach(db => {
                const option = document.createElement('option');
                option.value = db;
                option.textContent = db;
                select.appendChild(option);
            });
        } catch (error) {
            this.showError('Error al cargar las bases de datos');
            console.error(error);
        }
    }

    async loadTables() {
        if (!this.currentDatabase) return;

        this.showButtonLoading('load-tables-btn', true);

        try {
            const response = await fetch(`/api/tables/${this.currentDatabase}`);
            const result = await response.json();

            // Handle new API response format
            if (result.status !== 'success') {
                throw new Error(result.message || 'Error loading tables');
            }

            // Access tables from the data object
            const tables = result.data.tables || [];
            this.renderTables(tables);
            this.showStep('step-tables');

        } catch (error) {
            this.showError('Error al cargar las tablas');
            console.error(error);
        } finally {
            this.showButtonLoading('load-tables-btn', false);
        }
    }

    renderTables(tables) {
        const container = document.getElementById('tables-list');
        container.innerHTML = '';

        tables.forEach(table => {
            const tableElement = this.createTableElement(table);
            container.appendChild(tableElement);
        });
    }

    createTableElement(table) {
        const element = document.createElement('div');
        element.className = 'table-item';
        element.dataset.fullName = table.full_name;
        element.dataset.schema = table.schema;
        element.dataset.name = table.name;

        element.innerHTML = `
            <div class="table-schema">${table.schema}</div>
            <div class="table-name">${table.name}</div>
        `;

        element.addEventListener('click', () => {
            this.toggleTableSelection(table.full_name, element);
        });

        return element;
    }

    toggleTableSelection(fullName, element) {
        if (this.selectedTables.has(fullName)) {
            this.selectedTables.delete(fullName);
            element.classList.remove('selected');
        } else {
            this.selectedTables.add(fullName);
            element.classList.add('selected');
        }

        this.updateSelectedTablesList();
        this.toggleButton('analyze-btn', this.selectedTables.size > 0);
    }

    updateSelectedTablesList() {
        const container = document.getElementById('selected-tables-list');
        const countElement = document.getElementById('selected-count');

        countElement.textContent = this.selectedTables.size;
        container.innerHTML = '';

        this.selectedTables.forEach(tableName => {
            const tag = document.createElement('div');
            tag.className = 'selected-tag';
            tag.innerHTML = `
                ${tableName}
                <button class="remove-btn" onclick="analyzer.removeSelectedTable('${tableName}')">
                    <i class="fas fa-times"></i>
                </button>
            `;
            container.appendChild(tag);
        });
    }

    removeSelectedTable(tableName) {
        this.selectedTables.delete(tableName);
        this.updateSelectedTablesList();

        // Update visual state of table item
        const tableElement = document.querySelector(`[data-full-name="${tableName}"]`);
        if (tableElement) {
            tableElement.classList.remove('selected');
        }

        this.toggleButton('analyze-btn', this.selectedTables.size > 0);
    }

    filterTables(searchTerm) {
        const tables = document.querySelectorAll('.table-item');
        const term = searchTerm.toLowerCase();

        tables.forEach(table => {
            const schema = table.dataset.schema.toLowerCase();
            const name = table.dataset.name.toLowerCase();
            const fullName = table.dataset.fullName.toLowerCase();

            const matches = schema.includes(term) || name.includes(term) || fullName.includes(term);
            table.style.display = matches ? 'block' : 'none';
        });
    }

    async analyzeDependencies() {
        if (this.selectedTables.size === 0) return;

        this.showStep('step-results');
        this.showAnalysisLoading(true);
        this.showButtonLoading('analyze-btn', true);

        try {
            const response = await fetch('/api/analyze-dependencies', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    tables: Array.from(this.selectedTables),
                    database: this.currentDatabase
                })
            });

            const result = await response.json();

            // Handle new API response format
            if (result.status !== 'success') {
                throw new Error(result.message || 'Error analyzing dependencies');
            }

            // Store the analysis result from the data object
            this.analysisResult = result.data;

            await this.animateCounters(result.data);
            this.renderResults(result.data);

        } catch (error) {
            this.showError('Error al analizar las dependencias');
            console.error(error);
        } finally {
            this.showButtonLoading('analyze-btn', false);
            this.showAnalysisLoading(false);
        }
    }

    async animateCounters(result) {
        const totalObjects = result.all_objects.length;
        const totalDependencies = result.dependencies.length;
        const totalSchemas = new Set(result.all_objects.map(obj => obj.schema)).size;

        await Promise.all([
            this.animateCounter('total-objects', totalObjects),
            this.animateCounter('total-dependencies', totalDependencies),
            this.animateCounter('total-schemas', totalSchemas)
        ]);
    }

    animateCounter(elementId, targetValue, duration = 2000) {
        return new Promise(resolve => {
            const element = document.getElementById(elementId);
            const startValue = 0;
            const increment = targetValue / (duration / 16);
            let currentValue = startValue;

            const timer = setInterval(() => {
                currentValue += increment;
                if (currentValue >= targetValue) {
                    currentValue = targetValue;
                    clearInterval(timer);
                    resolve();
                }
                element.textContent = Math.floor(currentValue);
            }, 16);
        });
    }

    renderResults(result) {
        this.renderOverview(result);
        this.renderObjectsList(result);
        this.renderDependenciesList(result);
        this.renderGraph(result);
        this.populateFilters(result);

        document.getElementById('action-buttons').style.display = 'flex';

        // Re-bind tab events after rendering to ensure elements exist
        this.bindTabEvents();
    }

    bindTabEvents() {
        // Remove existing listeners first to avoid duplicates
        document.querySelectorAll('.tab-btn').forEach(btn => {
            const newBtn = btn.cloneNode(true);
            btn.parentNode.replaceChild(newBtn, btn);
        });

        // Add fresh event listeners
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const tabName = e.target.closest('.tab-btn').dataset.tab;
                if (tabName) {
                    this.switchTab(tabName);
                }
            });
        });
    }

    renderOverview(result) {
        // Objects by type
        const objectsByType = {};
        result.all_objects.forEach(obj => {
            objectsByType[obj.type] = (objectsByType[obj.type] || 0) + 1;
        });

        this.renderBreakdown('objects-by-type', objectsByType);

        // Objects by schema
        const objectsBySchema = {};
        result.all_objects.forEach(obj => {
            objectsBySchema[obj.schema] = (objectsBySchema[obj.schema] || 0) + 1;
        });

        this.renderBreakdown('objects-by-schema', objectsBySchema);

        // Dependency types
        const dependencyTypes = {};
        result.dependencies.forEach(dep => {
            dependencyTypes[dep.dependency_type] = (dependencyTypes[dep.dependency_type] || 0) + 1;
        });

        this.renderBreakdown('dependency-types', dependencyTypes);

        // Critical objects
        this.renderCriticalObjects(result.impact_report.critical_objects);
    }

    renderBreakdown(containerId, data) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';

        Object.entries(data)
            .sort(([,a], [,b]) => b - a)
            .forEach(([key, value]) => {
                const item = document.createElement('div');
                item.className = 'breakdown-item';
                item.innerHTML = `
                    <span class="breakdown-label">${key}</span>
                    <span class="breakdown-count">${value}</span>
                `;
                container.appendChild(item);
            });
    }

    renderCriticalObjects(criticalObjects) {
        const container = document.getElementById('critical-objects');
        container.innerHTML = '';

        criticalObjects.slice(0, 5).forEach(([objectName, connections]) => {
            const item = document.createElement('div');
            item.className = 'critical-item';
            item.innerHTML = `
                <span>${objectName}</span>
                <span>${connections} conexiones</span>
            `;
            container.appendChild(item);
        });
    }

    renderObjectsList(result) {
        const container = document.getElementById('objects-list');
        container.innerHTML = '';

        result.all_objects.forEach(obj => {
            const card = document.createElement('div');
            card.className = `object-card type-${obj.type.toLowerCase()}`;
            card.dataset.type = obj.type;
            card.dataset.schema = obj.schema;

            card.innerHTML = `
                <div class="object-header">
                    <div>
                        <div class="object-name">${obj.full_name}</div>
                        <div class="object-schema">${obj.schema}</div>
                    </div>
                    <div class="object-type">${obj.type}</div>
                </div>
            `;

            container.appendChild(card);
        });
    }

    renderDependenciesList(result) {
        const container = document.getElementById('dependencies-list');
        container.innerHTML = '';

        result.dependencies.forEach(dep => {
            const card = document.createElement('div');
            card.className = 'dependency-card';

            card.innerHTML = `
                <div class="dependency-flow">
                    <div class="dependency-object">${dep.source.full_name}</div>
                    <div class="dependency-arrow">
                        <i class="fas fa-arrow-right"></i>
                    </div>
                    <div class="dependency-object">${dep.target.full_name}</div>
                    <div class="dependency-type">${dep.dependency_type}</div>
                </div>
            `;

            container.appendChild(card);
        });
    }

    renderGraph(result) {
        const container = document.getElementById('dependency-graph');
        container.innerHTML = '';

        // Add debug classes temporarily
        container.parentElement.classList.add('debug');
        container.classList.add('debug');

        // Check if we have data
        if (!result.graph || !result.graph.nodes || result.graph.nodes.length === 0) {
            container.innerHTML = '<div style="display: flex; align-items: center; justify-content: center; height: 600px; color: #7f8c8d; font-size: 18px; font-weight: 500;">No hay datos para mostrar en el gráfico</div>';
            return;
        }

        // Force dimensions if needed
        if (container.clientWidth === 0) {
            container.style.width = '100%';
            container.style.minWidth = '800px';
        }

        // D3.js graph implementation
        const width = Math.max(container.clientWidth, 800);
        const height = 600;

        const svg = d3.select(container)
            .append('svg')
            .attr('width', width)
            .attr('height', height)
            .style('background', '#fafbfc')
        // Create force simulation
        const simulation = d3.forceSimulation()
            .force('link', d3.forceLink().id(d => d.id).distance(150))
            .force('charge', d3.forceManyBody().strength(-400))
            .force('center', d3.forceCenter(width / 2, height / 2))
            .force('collision', d3.forceCollide().radius(20));

        // Prepare data for D3 - ensure we have proper copies
        const nodes = result.graph.nodes.map(node => ({
            id: node.id,
            label: node.label,
            type: node.type,
            schema: node.schema,
            color: node.color,
            name: node.name
        }));

        const links = result.graph.edges.map(edge => ({
            source: edge.from,
            target: edge.to,
            type: edge.type,
            label: edge.label
        }));


        // Create arrow markers for directed edges
        svg.append('defs').append('marker')
            .attr('id', 'arrowhead')
            .attr('viewBox', '0 -5 10 10')
            .attr('refX', 18)
            .attr('refY', 0)
            .attr('markerWidth', 6)
            .attr('markerHeight', 6)
            .attr('orient', 'auto')
            .append('path')
            .attr('d', 'M0,-5L10,0L0,5')
            .attr('fill', '#999');

        // Create links
        const link = svg.append('g')
            .attr('class', 'links')
            .selectAll('line')
            .data(links)
            .join('line')
            .attr('stroke', '#999')
            .attr('stroke-opacity', 0.8)
            .attr('stroke-width', 2)
            .attr('marker-end', 'url(#arrowhead)');

        // Create nodes
        const node = svg.append('g')
            .attr('class', 'nodes')
            .selectAll('circle')
            .data(nodes)
            .join('circle')
            .attr('r', 12)
            .attr('fill', d => d.color)
            .attr('stroke', '#fff')
            .attr('stroke-width', 3)
            .style('cursor', 'pointer')
            .call(this.drag(simulation));

        // Add labels
        const labels = svg.append('g')
            .attr('class', 'labels')
            .selectAll('text')
            .data(nodes)
            .join('text')
            .text(d => d.name || d.label.split('.')[1] || d.label)
            .attr('font-size', 11)
            .attr('font-weight', 500)
            .attr('text-anchor', 'middle')
            .attr('dy', -18)
            .attr('fill', '#2c3e50')
            .style('pointer-events', 'none');

        // Add tooltips
        node.append('title')
            .text(d => `${d.label}\nTipo: ${d.type}\nEsquema: ${d.schema}`);

        // Add hover effects
        node
            .on('mouseover', function(event, d) {
                d3.select(this)
                    .transition()
                    .duration(200)
                    .attr('r', 16)
                    .attr('stroke-width', 4);

                // Highlight connected links
                link
                    .style('stroke-opacity', l =>
                        (l.source.id === d.id || l.target.id === d.id) ? 1 : 0.2
                    )
                    .style('stroke-width', l =>
                        (l.source.id === d.id || l.target.id === d.id) ? 3 : 2
                    );
            })
            .on('mouseout', function(event, d) {
                d3.select(this)
                    .transition()
                    .duration(200)
                    .attr('r', 12)
                    .attr('stroke-width', 3);

                // Reset links
                link
                    .style('stroke-opacity', 0.8)
                    .style('stroke-width', 2);
            });

        // Update positions on tick
        simulation.nodes(nodes).on('tick', () => {
            link
                .attr('x1', d => d.source.x)
                .attr('y1', d => d.source.y)
                .attr('x2', d => d.target.x)
                .attr('y2', d => d.target.y);

            node
                .attr('cx', d => {
                    d.x = Math.max(20, Math.min(width - 20, d.x));
                    return d.x;
                })
                .attr('cy', d => {
                    d.y = Math.max(20, Math.min(height - 20, d.y));
                    return d.y;
                });

            labels
                .attr('x', d => d.x)
                .attr('y', d => d.y);
        });

        // Start simulation
        simulation.force('link').links(links);
        simulation.alpha(1).restart();

        // Add legend
        this.addGraphLegend(svg, width, height);
    }

    drag(simulation) {
        function dragstarted(event) {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            event.subject.fx = event.subject.x;
            event.subject.fy = event.subject.y;
        }

        function dragged(event) {
            event.subject.fx = event.x;
            event.subject.fy = event.y;
        }

        function dragended(event) {
            if (!event.active) simulation.alphaTarget(0);
            event.subject.fx = null;
            event.subject.fy = null;
        }

        return d3.drag()
            .on('start', dragstarted)
            .on('drag', dragged)
            .on('end', dragended);
    }

    addGraphLegend(svg, width, height) {
        const legend = svg.append('g')
            .attr('class', 'legend')
            .attr('transform', `translate(20, ${height - 120})`);

        const legendData = [
            { type: 'TABLE', color: '#FF6B6B', label: 'Tablas' },
            { type: 'VIEW', color: '#4ECDC4', label: 'Vistas' },
            { type: 'PROCEDURE', color: '#45B7D1', label: 'Procedimientos' },
            { type: 'FUNCTION', color: '#96CEB4', label: 'Funciones' },
            { type: 'TRIGGER', color: '#FECA57', label: 'Triggers' }
        ];

        legendData.forEach((item, index) => {
            const legendItem = legend.append('g')
                .attr('transform', `translate(0, ${index * 20})`);

            legendItem.append('circle')
                .attr('r', 6)
                .attr('fill', item.color)
                .attr('stroke', '#fff')
                .attr('stroke-width', 2);

            legendItem.append('text')
                .attr('x', 15)
                .attr('y', 4)
                .text(item.label)
                .attr('font-size', 10)
                .attr('fill', '#2c3e50');
        });
    }

    populateFilters(result) {
        // Object type filter
        const typeFilter = document.getElementById('object-type-filter');
        const types = [...new Set(result.all_objects.map(obj => obj.type))];

        typeFilter.innerHTML = '<option value="">Todos los tipos</option>';
        types.forEach(type => {
            const option = document.createElement('option');
            option.value = type;
            option.textContent = type;
            typeFilter.appendChild(option);
        });

        // Schema filter
        const schemaFilter = document.getElementById('object-schema-filter');
        const schemas = [...new Set(result.all_objects.map(obj => obj.schema))];

        schemaFilter.innerHTML = '<option value="">Todos los esquemas</option>';
        schemas.forEach(schema => {
            const option = document.createElement('option');
            option.value = schema;
            option.textContent = schema;
            schemaFilter.appendChild(option);
        });
    }

    filterObjects() {
        const typeFilter = document.getElementById('object-type-filter').value;
        const schemaFilter = document.getElementById('object-schema-filter').value;
        const objects = document.querySelectorAll('.object-card');

        objects.forEach(obj => {
            const matchesType = !typeFilter || obj.dataset.type === typeFilter;
            const matchesSchema = !schemaFilter || obj.dataset.schema === schemaFilter;

            obj.style.display = matchesType && matchesSchema ? 'block' : 'none';
        });
    }

    switchTab(tabName) {
        // Validate that tabName exists
        if (!tabName) {
            console.warn('switchTab called with empty tabName');
            return;
        }

        // Update buttons - with safety check
        const tabButtons = document.querySelectorAll('.tab-btn');
        if (tabButtons.length === 0) {
            console.warn('No tab buttons found');
            return;
        }

        tabButtons.forEach(btn => {
            btn.classList.remove('active');
        });

        // Find and activate the target tab button - with safety check
        const targetTabBtn = document.querySelector(`[data-tab="${tabName}"]`);
        if (!targetTabBtn) {
            console.warn(`Tab button with data-tab="${tabName}" not found`);
            return;
        }
        targetTabBtn.classList.add('active');

        // Update content - with safety check
        const tabPanes = document.querySelectorAll('.tab-pane');
        if (tabPanes.length === 0) {
            console.warn('No tab panes found');
            return;
        }

        tabPanes.forEach(pane => {
            pane.classList.remove('active');
        });

        // Find and activate the target tab pane - with safety check
        const targetTabPane = document.getElementById(`tab-${tabName}`);
        if (!targetTabPane) {
            console.warn(`Tab pane with id="tab-${tabName}" not found`);
            return;
        }
        targetTabPane.classList.add('active');
    }

    showStep(stepId) {
        document.querySelectorAll('.step-section').forEach(section => {
            section.style.display = 'none';
        });
        document.getElementById(stepId).style.display = 'block';

        // Smooth scroll to step
        document.getElementById(stepId).scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }

    showButtonLoading(buttonId, isLoading) {
        const button = document.getElementById(buttonId);
        const text = button.querySelector('.btn-text');
        const loader = button.querySelector('.btn-loader');

        if (isLoading) {
            text.style.display = 'none';
            loader.style.display = 'flex';
            button.disabled = true;
        } else {
            text.style.display = 'inline';
            loader.style.display = 'none';
            button.disabled = false;
        }
    }

    showAnalysisLoading(isLoading) {
        const loadingElement = document.getElementById('analysis-loading');
        const resultsElement = document.getElementById('results-content');

        if (isLoading) {
            loadingElement.style.display = 'block';
            resultsElement.style.display = 'none';
        } else {
            loadingElement.style.display = 'none';
            resultsElement.style.display = 'block';
        }
    }

    toggleButton(buttonId, enabled) {
        const button = document.getElementById(buttonId);
        button.disabled = !enabled;
    }

    exportResults() {
        if (!this.analysisResult) return;

        const dataStr = JSON.stringify(this.analysisResult, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `dependency-analysis-${new Date().toISOString().slice(0, 10)}.json`;
        link.click();

        URL.revokeObjectURL(url);
    }

    resetAnalysis() {
        this.selectedTables.clear();
        this.analysisResult = null;
        this.currentDatabase = null;

        // Reset form
        document.getElementById('database-select').value = '';
        document.getElementById('table-search').value = '';

        // Reset UI
        this.showStep('step-database');
        this.updateSelectedTablesList();
        this.toggleButton('load-tables-btn', false);
        this.toggleButton('analyze-btn', false);

        // Clear results
        document.getElementById('results-content').style.display = 'none';
        document.getElementById('action-buttons').style.display = 'none';
    }

    showError(message) {
        // Simple error display - you can enhance this with a toast/modal
        alert(message);
    }
}

// Initialize the application
const analyzer = new DependencyAnalyzer();

// Make analyzer globally available for onclick handlers
window.analyzer = analyzer;
