// Main Application Entry Point

import Controller from './modules/controller.js';

document.addEventListener('DOMContentLoaded', () => {
    const app = new Controller();
    app.init();
});
