const fs = require('fs');
const path = require('path');

// Ensure data directory exists
const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

// Define file paths
const plannerProjectsFile = path.join(dataDir, 'planner_projects.json');
const plannerComponentsFile = path.join(dataDir, 'planner_components.json');

// Initialize files if they don't exist
if (!fs.existsSync(plannerProjectsFile)) {
    fs.writeFileSync(plannerProjectsFile, JSON.stringify([]));
}

if (!fs.existsSync(plannerComponentsFile)) {
    fs.writeFileSync(plannerComponentsFile, JSON.stringify([]));
}

// Helper functions for file operations
const readFile = (filePath) => {
    try {
        const data = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error(`Error reading file ${filePath}:`, error);
        return [];
    }
};

const writeFile = (filePath, data) => {
    try {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error(`Error writing to file ${filePath}:`, error);
        return false;
    }
};

// Planner Projects CRUD operations
const projects = {
    getAll: () => {
        return readFile(plannerProjectsFile);
    },
    
    getById: (id) => {
        const projects = readFile(plannerProjectsFile);
        return projects.find(project => project.id === id) || null;
    },
    
    create: (projectData) => {
        const projects = readFile(plannerProjectsFile);
        const newProject = {
            id: Date.now().toString(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            ...projectData
        };
        
        projects.push(newProject);
        if (writeFile(plannerProjectsFile, projects)) {
            return newProject;
        }
        return null;
    },
    
    update: (id, projectData) => {
        const projects = readFile(plannerProjectsFile);
        const index = projects.findIndex(project => project.id === id);
        
        if (index !== -1) {
            const updatedProject = {
                ...projects[index],
                ...projectData,
                updatedAt: new Date().toISOString()
            };
            
            projects[index] = updatedProject;
            if (writeFile(plannerProjectsFile, projects)) {
                return updatedProject;
            }
        }
        return null;
    },
    
    delete: (id) => {
        const projects = readFile(plannerProjectsFile);
        const filteredProjects = projects.filter(project => project.id !== id);
        
        if (projects.length !== filteredProjects.length) {
            return writeFile(plannerProjectsFile, filteredProjects);
        }
        return false;
    },

    clearAll: () => {
        return writeFile(plannerProjectsFile, []);
    }
};

// Planner Components CRUD operations
const components = {
    getAll: () => {
        return readFile(plannerComponentsFile);
    },
    
    getByCategory: (category) => {
        const components = readFile(plannerComponentsFile);
        return components.filter(component => component.category === category);
    },
    
    getById: (id) => {
        const components = readFile(plannerComponentsFile);
        return components.find(component => component.id === id) || null;
    },
    
    create: (componentData) => {
        const components = readFile(plannerComponentsFile);
        const newComponent = {
            id: Date.now().toString(),
            createdAt: new Date().toISOString(),
            ...componentData
        };
        
        components.push(newComponent);
        if (writeFile(plannerComponentsFile, components)) {
            return newComponent;
        }
        return null;
    },
    
    update: (id, componentData) => {
        const components = readFile(plannerComponentsFile);
        const index = components.findIndex(component => component.id === id);
        
        if (index !== -1) {
            const updatedComponent = {
                ...components[index],
                ...componentData
            };
            
            components[index] = updatedComponent;
            if (writeFile(plannerComponentsFile, components)) {
                return updatedComponent;
            }
        }
        return null;
    },
    
    delete: (id) => {
        const components = readFile(plannerComponentsFile);
        const filteredComponents = components.filter(component => component.id !== id);
        
        if (components.length !== filteredComponents.length) {
            return writeFile(plannerComponentsFile, filteredComponents);
        }
        return false;
    }
};

// Initialize with some default components if empty
const initializeDefaultComponents = () => {
    const existingComponents = readFile(plannerComponentsFile);
    
    if (existingComponents.length === 0) {
        const defaultComponents = [
            {
                id: '1',
                name: 'Solar Panel 250W',
                category: 'solar',
                description: 'Standard 250W solar panel for residential use',
                specs: {
                    power: 250,
                    voltage: 24,
                    dimensions: '1650 x 992 x 40 mm',
                    weight: 19.5
                },
                price: 180,
                image: 'solar-panel-250w.jpg'
            },
            {
                id: '2',
                name: 'Wind Turbine 1kW',
                category: 'wind',
                description: 'Small wind turbine for residential off-grid systems',
                specs: {
                    power: 1000,
                    cutInSpeed: 2.5,
                    ratedSpeed: 11,
                    dimensions: '1.8m rotor diameter',
                    weight: 35
                },
                price: 1200,
                image: 'wind-turbine-1kw.jpg'
            },
            {
                id: '3',
                name: 'Lithium Battery 5kWh',
                category: 'storage',
                description: 'Lithium-ion battery for energy storage',
                specs: {
                    capacity: 5000,
                    voltage: 48,
                    dimensions: '600 x 500 x 200 mm',
                    weight: 55,
                    cycles: 4000
                },
                price: 2500,
                image: 'lithium-battery-5kwh.jpg'
            },
            {
                id: '4',
                name: 'Hybrid Inverter 5kW',
                category: 'inverter',
                description: 'Hybrid inverter for solar and battery systems',
                specs: {
                    power: 5000,
                    inputVoltage: '48V DC',
                    outputVoltage: '230V AC',
                    dimensions: '650 x 400 x 200 mm',
                    weight: 25
                },
                price: 1800,
                image: 'hybrid-inverter-5kw.jpg'
            }
        ];
        
        writeFile(plannerComponentsFile, defaultComponents);
    }
};

// Initialize default components
initializeDefaultComponents();

module.exports = {
    projects,
    components
};