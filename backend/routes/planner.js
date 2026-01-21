const express = require('express');
const router = express.Router();
const plannerModel = require('../models/planner');

// Get all projects
router.get('/projects', (req, res) => {
    const projects = plannerModel.projects.getAll();
    res.json(projects);
});

// Get project by ID
router.get('/projects/:id', (req, res) => {
    const project = plannerModel.projects.getById(req.params.id);
    if (project) {
        res.json(project);
    } else {
        res.status(404).json({ message: 'Project not found' });
    }
});

// Create new project
router.post('/projects', (req, res) => {
    const newProject = plannerModel.projects.create(req.body);
    if (newProject) {
        res.status(201).json(newProject);
    } else {
        res.status(500).json({ message: 'Error creating project' });
    }
});

// Update project
router.put('/projects/:id', (req, res) => {
    const updatedProject = plannerModel.projects.update(req.params.id, req.body);
    if (updatedProject) {
        res.json(updatedProject);
    } else {
        res.status(404).json({ message: 'Project not found or error updating' });
    }
});

// Delete project
router.delete('/projects/:id', (req, res) => {
    const success = plannerModel.projects.delete(req.params.id);
    if (success) {
        res.json({ message: 'Project deleted successfully' });
    } else {
        res.status(404).json({ message: 'Project not found or error deleting' });
    }
});

// Delete all projects
router.delete('/projects', (req, res) => {
    const success = plannerModel.projects.clearAll();
    if (success) {
        res.json({ message: 'All projects deleted successfully' });
    } else {
        res.status(500).json({ message: 'Error deleting all projects' });
    }
});

// Get all components
router.get('/components', (req, res) => {
    const components = plannerModel.components.getAll();
    res.json(components);
});

// Get components by category
router.get('/components/category/:category', (req, res) => {
    const components = plannerModel.components.getByCategory(req.params.category);
    res.json(components);
});

// Get component by ID
router.get('/components/:id', (req, res) => {
    const component = plannerModel.components.getById(req.params.id);
    if (component) {
        res.json(component);
    } else {
        res.status(404).json({ message: 'Component not found' });
    }
});

// Create new component
router.post('/components', (req, res) => {
    const newComponent = plannerModel.components.create(req.body);
    if (newComponent) {
        res.status(201).json(newComponent);
    } else {
        res.status(500).json({ message: 'Error creating component' });
    }
});

// Update component
router.put('/components/:id', (req, res) => {
    const updatedComponent = plannerModel.components.update(req.params.id, req.body);
    if (updatedComponent) {
        res.json(updatedComponent);
    } else {
        res.status(404).json({ message: 'Component not found or error updating' });
    }
});

// Delete component
router.delete('/components/:id', (req, res) => {
    const success = plannerModel.components.delete(req.params.id);
    if (success) {
        res.json({ message: 'Component deleted successfully' });
    } else {
        res.status(404).json({ message: 'Component not found or error deleting' });
    }
});

module.exports = router;