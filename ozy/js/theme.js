class ThemeManager {
    constructor() {
        this.themeBtn = document.getElementById('theme-toggle');
        this.currentTheme = localStorage.getItem('theme') || 'dark';
        this.init();
    }

    init() {
        this.applyTheme(this.currentTheme);
        this.themeBtn.addEventListener('click', () => this.toggleTheme());
    }

    applyTheme(theme) {
        if (theme === 'light') {
            document.body.classList.remove('dark-mode');
            document.body.classList.add('light-mode');
            this.themeBtn.innerHTML = '<span class="icon-sun">☀️</span>';
        } else {
            document.body.classList.remove('light-mode');
            document.body.classList.add('dark-mode');
            this.themeBtn.innerHTML = '<span class="icon-moon">🌙</span>';
        }
        localStorage.setItem('theme', theme);
        this.currentTheme = theme;
        
        // Dispara un evento personalizado para que las partículas/3D se ajusten si es necesario
        window.dispatchEvent(new CustomEvent('themeChanged', { detail: { theme } }));
    }

    toggleTheme() {
        const newTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
        this.applyTheme(newTheme);
    }
}

// Inicializado por app.js
