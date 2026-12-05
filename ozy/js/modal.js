class ModalManager {
    constructor() {
        this.overlay = document.getElementById('modal-overlay');
        this.modal = document.getElementById('dynamic-modal');
        this.content = document.getElementById('modal-content');
        this.closeBtn = document.getElementById('modal-close');
        
        this.init();
    }

    init() {
        this.closeBtn.addEventListener('click', () => this.close());
        this.overlay.addEventListener('click', () => this.close());
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.modal.classList.contains('active')) {
                this.close();
            }
        });
    }

    open(htmlContent) {
        this.content.innerHTML = htmlContent;
        document.body.style.overflow = 'hidden';
        this.overlay.classList.add('active');
        this.modal.classList.add('active');
    }

    close() {
        document.body.style.overflow = '';
        this.overlay.classList.remove('active');
        this.modal.classList.remove('active');
        setTimeout(() => {
            if(!this.modal.classList.contains('active')){
                this.content.innerHTML = '';
            }
        }, 400); // match css transition
    }

    // Templates
    openProject(project) {
        const langManager = window.app && window.app.langManager ? window.app.langManager : null;
        const lang = langManager ? langManager.currentLang : 'es';
        const t = (key) => langManager ? langManager.field(project, key) : project[key];

        let architectureHtml = '';
        if (project.architecture) {
            architectureHtml = `
                <div style="margin-bottom: 3rem;">
                    <h4 style="color: var(--white); margin-bottom: 1.5rem;">${lang === 'es' ? 'MAPA DE ARQUITECTURA' : 'SYSTEM ARCHITECTURE MAP'}</h4>
                    <pre class="mermaid" style="background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.05); border-radius: 8px; padding: 1.5rem; display: flex; justify-content: center; overflow-x: auto; font-family: inherit;">
${t('architecture')}
                    </pre>
                </div>
            `;
        }

        const template = `
            <div class="project-modal">
                <h2 style="font-size: 2.5rem; color: var(--electric-blue); margin-bottom: 0.5rem;">${project.title}</h2>
                <p style="color: var(--text-secondary); font-size: 1.2rem; margin-bottom: 2rem;">${project.subtitle}</p>
                <img src="${project.cover}" style="width: 100%; border-radius: 12px; margin-bottom: 2rem; border: 1px solid rgba(255,255,255,0.1);" alt="${project.title}">

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-bottom: 2rem;">
                    <div>
                        <h4 style="color: var(--white); margin-bottom: 1rem;">${lang === 'es' ? 'PROBLEMA' : 'PROBLEM'}</h4>
                        <p style="color: var(--text-secondary);">${t('problem')}</p>
                    </div>
                    <div>
                        <h4 style="color: var(--white); margin-bottom: 1rem;">${lang === 'es' ? 'SOLUCIÓN' : 'SOLUTION'}</h4>
                        <p style="color: var(--text-secondary);">${t('solution')}</p>
                    </div>
                </div>

                <div style="margin-bottom: 2rem;">
                    <h4 style="color: var(--white); margin-bottom: 1rem;">${lang === 'es' ? 'TECNOLOGÍA' : 'TECHNOLOGY'}</h4>
                    <p style="color: var(--electric-blue);">${t('technology')}</p>
                </div>

                <div style="margin-bottom: 3rem;">
                    <h4 style="color: var(--white); margin-bottom: 1rem;">${lang === 'es' ? 'RESULTADOS' : 'RESULTS'}</h4>
                    <p style="color: var(--text-secondary);">${t('results')}</p>
                </div>

                ${architectureHtml}
                
                <div style="display: flex; gap: 1rem;">
                    <a href="${project.link}" target="_blank" class="btn btn-primary" style="padding: 0.8rem 2rem;">${lang === 'es' ? 'VER SITIO' : 'VISIT SITE'}</a>
                    ${project.github && project.github !== '#' ? `<a href="${project.github}" target="_blank" class="btn btn-outline" style="padding: 0.8rem 2rem;">GITHUB</a>` : ''}
                </div>
            </div>
        `;
        this.open(template);

        if (project.architecture && window.mermaid) {
            setTimeout(() => {
                try {
                    mermaid.run({
                        nodes: document.querySelectorAll('.mermaid')
                    });
                } catch(e) {
                    console.error("Mermaid run error:", e);
                }
            }, 50);
        }
    }

    openPortfolioItem(item) {
        const langManager = window.app && window.app.langManager ? window.app.langManager : null;
        const lang = langManager ? langManager.currentLang : 'es';
        const t = (key) => langManager ? langManager.field(item, key) : item[key];

        let techHtml = '';
        if (item.technologies && item.technologies.length > 0) {
            techHtml = item.technologies.map(tech => `<span class="tech-tag" style="background: rgba(0, 102, 255, 0.1); border: 1px solid rgba(0, 102, 255, 0.2); padding: 0.4rem 0.8rem; border-radius: 4px; font-size: 0.85rem; color: var(--electric-blue);">${tech}</span>`).join(' ');
        }

        const template = `
            <div class="project-modal">
                <h2 style="font-size: 2.5rem; color: var(--electric-blue); margin-bottom: 0.5rem;">${t('title')}</h2>
                <p style="color: var(--text-secondary); font-size: 1.2rem; margin-bottom: 2rem;">${t('category')}</p>
                <img src="${item.image}" style="width: 100%; border-radius: 12px; margin-bottom: 2rem; border: 1px solid rgba(255,255,255,0.1);" alt="${t('title')}">

                <div style="margin-bottom: 2rem;">
                    <h4 style="color: var(--white); margin-bottom: 1rem;">${lang === 'es' ? 'DESCRIPCIÓN' : 'DESCRIPTION'}</h4>
                    <p style="color: var(--text-secondary); line-height: 1.6; font-size: 1.1rem;">${t('description')}</p>
                </div>

                <div style="margin-bottom: 2rem;">
                    <h4 style="color: var(--white); margin-bottom: 1rem;">${lang === 'es' ? 'TECNOLOGÍA' : 'TECHNOLOGY'}</h4>
                    <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                        ${techHtml}
                    </div>
                </div>

                <div style="margin-bottom: 3rem;">
                    <h4 style="color: var(--white); margin-bottom: 1rem;">${lang === 'es' ? 'RESULTADOS' : 'RESULTS'}</h4>
                    <p style="color: var(--text-secondary); font-weight: 500;">${t('results')}</p>
                </div>

                <div style="display: flex; gap: 1rem;">
                    ${item.link && item.link !== '#' ? `<a href="${item.link}" target="_blank" class="btn btn-primary" style="padding: 0.8rem 2rem;">${lang === 'es' ? 'VER SITIO' : 'VISIT SITE'}</a>` : ''}
                    ${item.github && item.github !== '#' ? `<a href="${item.github}" target="_blank" class="btn btn-outline" style="padding: 0.8rem 2rem;">GITHUB</a>` : ''}
                </div>
            </div>
        `;
        this.open(template);
    }
}
