// config.js - Configuration globale
const CONFIG = {
    API_BASE_URL: process.env.API_URL || 'http://localhost:3000/api',
    APP_NAME: 'Task Manager',
    VERSION: '1.0.0'
};

// Configuration du bouton (si nécessaire)
document.addEventListener('DOMContentLoaded', () => {
    const addBtn = document.getElementById('add-btn');
    if (addBtn) {
        addBtn.disabled = false;
        addBtn.textContent = 'Add Task';
    }
    
    console.log(`${CONFIG.APP_NAME} v${CONFIG.VERSION} loaded`);
});