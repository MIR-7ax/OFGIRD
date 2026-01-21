// Planner.js - JavaScript for the Energy System Planner

document.addEventListener('DOMContentLoaded', function() {
    // State management
    let currentProject = {
        components: [],
        totalPower: 0,
        totalStorage: 0,
        totalCost: 0,
        dailyOutput: 0
    };
    
    // DOM Elements
    const componentList = document.querySelector('.component-list');
    const workspaceCanvas = document.getElementById('workspace-canvas');
    const projectForm = document.getElementById('project-form');
    const projectNameInput = document.getElementById('project-name');
    const projectLocationInput = document.getElementById('project-location');
    const projectDescriptionInput = document.getElementById('project-description');
    
    // Stats Elements
    const totalPowerEl = document.getElementById('total-power');
    const totalStorageEl = document.getElementById('total-storage');
    const totalCostEl = document.getElementById('total-cost');
    const dailyOutputEl = document.getElementById('daily-output');
    
    // Buttons
    const newProjectBtn = document.getElementById('new-project-btn');
    const saveProjectBtn = document.getElementById('save-project-btn');
    const submitProjectBtn = document.getElementById('submit-project-btn');
    const cancelProjectBtn = document.getElementById('cancel-project-btn');
    const clearWorkspaceBtn = document.getElementById('clear-workspace-btn');
    
    // Tab Elements
    const plannerTabs = document.querySelectorAll('.planner-tab');
    
    // Initialize - Load components from API
    function init() {
        loadComponents();
        setupEventListeners();
    }
    
    // Load components from the API
    function loadComponents() {
        fetch('http://localhost:3000/api/planner/components')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to load components');
                }
                return response.json();
            })
            .then(components => {
                // Group components by category
                const componentsByCategory = {};
                
                components.forEach(component => {
                    if (!componentsByCategory[component.category]) {
                        componentsByCategory[component.category] = [];
                    }
                    componentsByCategory[component.category].push(component);
                });
                
                // Render components by category
                Object.keys(componentsByCategory).forEach(category => {
                    renderComponentCategory(category, componentsByCategory[category]);
                });
            })
            .catch(error => {
                console.error('Error loading components:', error);
                // Use fallback components
                const fallbackComponents = [
                    { id: "1", name: "Solar Panel 250W", category: "solar", price: 180, specs: { power: 250 } },
                    { id: "2", name: "Wind Turbine 1kW", category: "wind", price: 1200, specs: { power: 1000 } },
                    { id: "3", name: "Lithium Battery 5kWh", category: "storage", price: 2500, specs: { capacity: 5000 } },
                    { id: "4", name: "Hybrid Inverter 5kW", category: "inverter", price: 1800, specs: { power: 5000 } }
                ];
                
                // Group fallback components by category
                const componentsByCategory = {};
                fallbackComponents.forEach(component => {
                    if (!componentsByCategory[component.category]) {
                        componentsByCategory[component.category] = [];
                    }
                    componentsByCategory[component.category].push(component);
                });
                
                // Render components by category
                Object.keys(componentsByCategory).forEach(category => {
                    renderComponentCategory(category, componentsByCategory[category]);
                });
            });
    }
    
    // Render a component category
    function renderComponentCategory(category, components) {
        // Map database categories to HTML IDs
        const categoryMap = {
            'solar': 'solar-panels',
            'wind': 'wind-turbines',
            'storage': 'batteries',
            'inverter': 'inverters'
        };
        
        // Find the category container using the mapped ID
        const mappedCategory = categoryMap[category] || category;
        let categoryContainer = document.getElementById(`${mappedCategory}-components`);
        
        if (!categoryContainer) {
            // If we need to create a new category that doesn't exist in the HTML
            const categorySection = document.createElement('div');
            categorySection.className = 'component-category';
            
            // Create category title with appropriate icon
            const iconClass = getCategoryIcon(category);
            categorySection.innerHTML = `
                <h3 class="category-title"><i class="${iconClass}"></i> ${capitalizeFirstLetter(category)}</h3>
                <div class="component-items" id="${category}-components"></div>
            `;
            
            componentList.appendChild(categorySection);
            categoryContainer = document.getElementById(`${category}-components`);
        }
        
        // Clear existing components
        categoryContainer.innerHTML = '';
        
        // Add components to the category
        components.forEach(component => {
            const componentElement = document.createElement('div');
            componentElement.className = 'component-item';
            componentElement.setAttribute('data-id', component.id);
            componentElement.innerHTML = `
                <div class="component-info">
                    <div class="component-name">${component.name}</div>
                    <div class="component-specs">${component.specs}</div>
                </div>
                <div class="component-price">$${component.price.toFixed(2)}</div>
            `;
            
            // Add click event to add component to workspace
            componentElement.addEventListener('click', () => addComponentToWorkspace(component));
            
            categoryContainer.appendChild(componentElement);
        });
    }
    
    // Add a component to the workspace
    function addComponentToWorkspace(component) {
        // Remove empty state if needed
        if (workspaceCanvas.classList.contains('empty')) {
            workspaceCanvas.innerHTML = '';
            workspaceCanvas.classList.remove('empty');
        }
        
        // Create component element
        const componentElement = document.createElement('div');
        componentElement.className = 'selected-component';
        componentElement.setAttribute('data-id', component.id);
        componentElement.innerHTML = `
            <div class="component-name">${component.name}</div>
            <div class="component-specs">${component.specs}</div>
            <div class="component-price">$${component.price.toFixed(2)}</div>
            <button class="remove-component-btn"><i class="fas fa-times"></i></button>
        `;
        
        // Add to workspace
        workspaceCanvas.appendChild(componentElement);
        
        // Add to current project
        currentProject.components.push(component);
        
        // Update summary stats
        updateSummaryStats();
    }
    
    // Remove a component from the workspace
    function removeComponentFromWorkspace(componentElement) {
        const componentId = componentElement.getAttribute('data-id');
        
        // Remove from DOM
        componentElement.remove();
        
        // Remove from current project
        currentProject.components = currentProject.components.filter(comp => comp.id.toString() !== componentId);
        
        // Update summary stats
        updateSummaryStats();
        
        // Check if workspace is empty
        if (workspaceCanvas.children.length === 0) {
            resetWorkspace();
        }
    }
    
    // Reset workspace to empty state
    function resetWorkspace() {
        workspaceCanvas.innerHTML = `
            <i class="fas fa-plus-circle"></i>
            <p>Drag and drop components from the left panel to start designing your energy system</p>
        `;
        workspaceCanvas.classList.add('empty');
        
        // Reset current project
        currentProject = {
            components: [],
            totalPower: 0,
            totalStorage: 0,
            totalCost: 0,
            dailyOutput: 0
        };
        
        // Reset summary stats
        updateSummaryStats();
    }
    
    // Update summary statistics based on selected components
    function updateSummaryStats() {
        // Calculate totals
        let totalPower = 0;
        let totalStorage = 0;
        let totalCost = 0;
        
        currentProject.components.forEach(component => {
            totalCost += component.price;
            
            // Calculate power and storage based on component type
            if (component.category === 'solar' || component.category === 'wind') {
                totalPower += component.power || 0;
            }
            
            if (component.category === 'battery') {
                totalStorage += component.capacity || 0;
            }
        });
        
        // Estimate daily output (simplified calculation)
        const dailyOutput = totalPower * 0.2; // Assuming 5 hours of equivalent full power per day
        
        // Update current project
        currentProject.totalPower = totalPower;
        currentProject.totalStorage = totalStorage;
        currentProject.totalCost = totalCost;
        currentProject.dailyOutput = dailyOutput;
        
        // Update UI
        totalPowerEl.textContent = `${totalPower} W`;
        totalStorageEl.textContent = `${totalStorage.toFixed(1)} kWh`;
        totalCostEl.textContent = `$${totalCost.toFixed(2)}`;
        dailyOutputEl.textContent = `${dailyOutput.toFixed(1)} kWh`;
    }
    
    // Save current project to the API
    function saveProject() {
        const name = projectNameInput.value.trim();
        const location = projectLocationInput.value.trim();
        const description = projectDescriptionInput.value.trim();
        
        if (!name) {
            alert('Please enter a project name');
            return;
        }
        
        // Create project data
        const projectData = {
            name,
            location,
            description,
            components: currentProject.components.map(comp => comp.id),
            totalPower: currentProject.totalPower,
            totalStorage: currentProject.totalStorage,
            totalCost: currentProject.totalCost,
            dailyOutput: currentProject.dailyOutput,
            createdAt: new Date().toISOString()
        };
        
        // Send to API (use relative path to work on any port)
        fetch('/api/planner/projects', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(projectData)
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to save project');
            }
            return response.json();
        })
        .then(data => {
            alert('Project saved successfully!');
            projectForm.classList.remove('active');
            resetProjectForm();
            
            // Could switch to projects tab
            // switchTab('projects');
        })
        .catch(error => {
            console.error('Error saving project:', error);
            alert('Error saving project. Please try again.');
        });
    }
    
    // Reset the project form
    function resetProjectForm() {
        projectNameInput.value = '';
        projectLocationInput.value = '';
        projectDescriptionInput.value = '';
    }
    
    // Switch between tabs
    function switchTab(tabName) {
        // Update tab UI
        plannerTabs.forEach(tab => {
            if (tab.getAttribute('data-tab') === tabName) {
                tab.classList.add('active');
            } else {
                tab.classList.remove('active');
            }
        });
        
        // Handle tab content switching (would be implemented in a full version)
    }
    
    // Setup all event listeners
    function setupEventListeners() {
        // Tab switching
        plannerTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const tabName = tab.getAttribute('data-tab');
                switchTab(tabName);
            });
        });
        
        // New project button
        newProjectBtn.addEventListener('click', () => {
            resetWorkspace();
            resetProjectForm();
        });
        
        // Save project button
        saveProjectBtn.addEventListener('click', () => {
            projectForm.classList.add('active');
        });
        
        // Submit project button
        submitProjectBtn.addEventListener('click', saveProject);
        
        // Cancel project button
        cancelProjectBtn.addEventListener('click', () => {
            projectForm.classList.remove('active');
        });
        
        // Clear workspace button
        clearWorkspaceBtn.addEventListener('click', resetWorkspace);
        
        // Event delegation for removing components
        workspaceCanvas.addEventListener('click', (e) => {
            if (e.target.classList.contains('fa-times') || e.target.classList.contains('remove-component-btn')) {
                const componentElement = e.target.closest('.selected-component');
                if (componentElement) {
                    removeComponentFromWorkspace(componentElement);
                }
            }
        });
    }
    
    // Helper function to get icon class for component category
    function getCategoryIcon(category) {
        const icons = {
            'solar': 'fas fa-solar-panel',
            'wind': 'fas fa-wind',
            'battery': 'fas fa-car-battery',
            'inverter': 'fas fa-exchange-alt',
            'controller': 'fas fa-sliders-h',
            'accessory': 'fas fa-plug'
        };
        
        return icons[category] || 'fas fa-cog';
    }
    
    // Helper function to capitalize first letter
    function capitalizeFirstLetter(string) {
        return string.charAt(0).toUpperCase() + string.slice(1);
    }
    
    // Initialize the planner
    init();
});