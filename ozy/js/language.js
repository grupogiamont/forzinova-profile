class LanguageManager {
    constructor() {
        this.langBtn = document.getElementById('lang-toggle');
        this.langText = document.getElementById('lang-text');
        this.currentLang = localStorage.getItem('lang') || 'es';
        this.locales = {};
    }

    async init() {
        await this.loadTranslations();
        this.applyTranslations();
        this.updateBtnText();
        
        this.langBtn.addEventListener('click', () => this.toggleLanguage());
    }

    async loadTranslations() {
        try {
            const res = await fetch(`locales/${this.currentLang}.json`);
            this.locales = await res.json();
        } catch (error) {
            console.error('Error loading translations:', error);
        }
    }

    applyTranslations() {
        const elements = document.querySelectorAll('[data-i18n]');
        elements.forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (this.locales[key]) {
                el.textContent = this.locales[key];
            }
        });

        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            if (this.locales[key]) {
                el.setAttribute('placeholder', this.locales[key]);
            }
        });

        document.querySelectorAll('[data-i18n-alt]').forEach(el => {
            const key = el.getAttribute('data-i18n-alt');
            if (this.locales[key]) {
                el.setAttribute('alt', this.locales[key]);
            }
        });
    }

    updateBtnText() {
        this.langText.textContent = this.currentLang === 'es' ? 'Inglés' : 'Español';
    }

    // Returns obj[key + '_en'] when the current language is English and that
    // field exists; otherwise falls back to the base (Spanish) obj[key].
    field(obj, key) {
        if (!obj) return '';
        if (this.currentLang === 'en') {
            const enKey = `${key}_en`;
            if (obj[enKey] !== undefined && obj[enKey] !== null && obj[enKey] !== '') {
                return obj[enKey];
            }
        }
        return obj[key];
    }

    async toggleLanguage() {
        this.currentLang = this.currentLang === 'es' ? 'en' : 'es';
        localStorage.setItem('lang', this.currentLang);
        await this.loadTranslations();
        this.applyTranslations();
        this.updateBtnText();
        
        // Dispara evento para que otros componentes recarguen datos JSON si es necesario
        window.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang: this.currentLang } }));
    }
}

// Inicializado por app.js
