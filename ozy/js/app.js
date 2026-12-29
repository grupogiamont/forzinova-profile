class App {
    constructor() {
        this.langManager = new LanguageManager();
        this.themeManager = new ThemeManager();
        this.navManager = new NavigationManager();
        this.animations = new Animations();
        this.modalManager = new ModalManager();
        this.data = {};
    }

    async init() {
        await this.langManager.init();
        await this.loadAllData();
        this.renderData();
        
        // Wait for preloader animation
        await this.animations.initPreloader();
        
        // Initialize heavy visual elements after preloader
        new ThreeScene();
        new ParticleSystem();
        
        this.animations.initScrollAnimations();
        this.animations.initSkillBars();

        // Listen for language changes to re-render data
        window.addEventListener('languageChanged', () => {
            this.renderData();
            // Re-initialize animations on the newly created elements
            this.animations.initScrollAnimations();
            this.animations.initSkillBars();
        });

        this.initViewToggle();
    }

    initViewToggle() {
        const toggleBtn = document.getElementById('view-toggle-btn');
        if(!toggleBtn) return;
        
        let isListView = false;
        toggleBtn.addEventListener('click', () => {
            isListView = !isListView;
            const slider = document.getElementById('certificates-container');
            const accordion = document.getElementById('certificates-accordion');
            const icon = document.getElementById('view-toggle-icon');
            const text = document.getElementById('view-toggle-text');
            const lang = this.langManager.currentLang;
            
            if (isListView) {
                slider.style.display = 'none';
                accordion.style.display = 'flex';
                icon.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>';
                text.innerText = lang === 'es' ? 'Ver en formato galería' : 'View gallery view';
            } else {
                slider.style.display = 'flex';
                accordion.style.display = 'none';
                icon.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>';
                text.innerText = lang === 'es' ? 'Ver en formato lista' : 'View list view';
            }
        });
    }

    async loadAllData() {
        const endpoints = ['profile', 'experience', 'education', 'portfolio', 'certificates', 'projects', 'clients'];
        try {
            const cacheBuster = new Date().getTime();
            const promises = endpoints.map(ep => fetch(`data/${ep}.json?t=${cacheBuster}`).then(res => res.json()));
            const results = await Promise.all(promises);
            
            endpoints.forEach((ep, index) => {
                this.data[ep] = results[index];
            });
        } catch (error) {
            console.error('Error loading JSON data:', error);
        }
    }

    renderData() {
        this.renderProfile();
        this.renderExperience();
        this.renderEducation();
        this.renderPortfolio();
        this.renderCertificates();
        this.renderProjects();
        this.renderClients();
        this.updatePlaceholders();
    }

    renderProfile() {
        const { profile } = this.data;
        if(!profile) return;
        const t = (key) => this.langManager.field(profile, key);

        document.getElementById('hero-name').innerText = profile.name;
        document.getElementById('hero-name').setAttribute('data-text', profile.name);
        document.getElementById('hero-title').innerText = profile.title;
        document.getElementById('hero-bio').innerText = t('shortBio');

        document.getElementById('about-text').innerText = t('aboutText');
    }

    renderExperience() {
        const { experience } = this.data;
        if(!experience) return;
        const container = document.getElementById('experience-timeline');
        container.innerHTML = '';
        const t = (obj, key) => this.langManager.field(obj, key);
        experience.forEach(exp => {
            let linksHtml = '';
            if (exp.links && exp.links.length > 0) {
                linksHtml = '<div class="timeline-links" style="margin-top: 0.8rem; display: flex; gap: 0.8rem; flex-wrap: wrap;">';
                exp.links.forEach(link => {
                    let icon = link.text.toLowerCase().includes('instagram') ? '📸' : '🔗';
                    linksHtml += `<a href="${link.url}" target="_blank" class="btn btn-outline btn-sm magnetic" style="padding: 0.3rem 0.6rem; font-size: 0.8rem;">${icon} ${t(link, 'text')}</a>`;
                });
                linksHtml += '</div>';
            }

            container.innerHTML += `
                <div class="timeline-item fade-in">
                    <div class="timeline-dot"></div>
                    <div class="timeline-year">${t(exp, 'year')}</div>
                    <h3 class="timeline-title">${t(exp, 'title')}</h3>
                    <div class="timeline-company">${exp.company} | ${t(exp, 'location')}</div>
                    <p style="color: var(--text-secondary);">${t(exp, 'description')}</p>
                    ${linksHtml}
                </div>
            `;
        });
    }

    renderEducation() {
        const { education } = this.data;
        if(!education) return;
        const container = document.getElementById('academic-timeline');
        container.innerHTML = '';
        const t = (obj, key) => this.langManager.field(obj, key);
        education.forEach(edu => {
            container.innerHTML += `
                <div class="timeline-item fade-in">
                    <div class="timeline-dot"></div>
                    <div class="timeline-year">${t(edu, 'year')}</div>
                    <h3 class="timeline-title">${t(edu, 'title')}</h3>
                    <div class="timeline-company">${t(edu, 'institution')}</div>
                    <p style="color: var(--text-secondary);">${t(edu, 'description')}</p>
                </div>
            `;
        });
    }

    renderPortfolio() {
        const { portfolio } = this.data;
        if(!portfolio) return;
        const container = document.getElementById('portfolio-grid');
        container.innerHTML = '';
        const t = (obj, key) => this.langManager.field(obj, key);
        portfolio.forEach((item, index) => {
            const card = document.createElement('div');
            card.className = 'portfolio-item fade-in';
            card.style.animationDelay = `${index * 0.1}s`;
            card.style.cursor = 'pointer';
            card.innerHTML = `
                <img src="${item.image}" alt="${t(item, 'title')}" class="portfolio-img">
                <div class="portfolio-overlay">
                    <div class="portfolio-category">${t(item, 'category')}</div>
                    <h3 class="portfolio-title">${t(item, 'title')}</h3>
                </div>
            `;
            card.addEventListener('click', () => {
                this.modalManager.openPortfolioItem(item);
            });
            container.appendChild(card);
        });
    }

    renderCertificates() {
        const { certificates } = this.data;
        if(!certificates) return;
        
        // Filter featured certificates for the slider
        const featuredKeywords = [
            "ethical hacker", 
            "junior cybersecurity analyst career path", 
            "ozain ciberseguridad",
            "english for it 1", 
            "english for it 2"
        ];
        
        // Fallback for "Ozain Ciberseguridad" if exact match isn't found, maybe just "Ciberseguridad" but limited
        const featuredCerts = certificates.filter(cert => {
            const lowerName = cert.name.toLowerCase();
            if (featuredKeywords.includes(lowerName)) return true;
            // Fuzzy match fallback for Ozain Ciberseguridad
            if (lowerName.includes("ozain") && lowerName.includes("ciberseguridad")) return true;
            return false;
        });

        // If none found by strict match, try looser match
        let sliderCerts = featuredCerts.length > 0 ? featuredCerts : certificates.slice(0, 5);

        // Render Slider
        const slider = document.getElementById('certificates-container');
        slider.innerHTML = '';
        const lang = this.langManager.currentLang;
        sliderCerts.forEach(cert => {
            const hasFile = cert.pdf && cert.pdf !== '#' && cert.pdf !== '';
            const isPdf = hasFile && cert.pdf.toLowerCase().endsWith('.pdf');
            const mediaHtml = hasFile 
                ? (isPdf 
                    ? `<iframe src="${cert.pdf}#toolbar=0&navpanes=0&scrollbar=0&view=Fit" style="width: 100%; height: 100%; border: none; pointer-events: none; overflow: hidden;" scrolling="no"></iframe>`
                    : `<img src="${cert.pdf}" alt="${cert.name}" style="width: 100%; height: 100%; object-fit: cover;">`)
                : `<img src="assets/images/cursosycertificados.jpg" alt="${cert.name}" style="width: 100%; height: 100%; object-fit: cover;">`;

            const viewLinkHtml = hasFile ? `
                <a href="${cert.pdf}" target="_blank" class="btn-text" style="font-size: 0.8rem; margin-top: 1rem;">
                    📄 ${lang === 'es' ? 'VER CERTIFICADO' : 'VIEW CERTIFICATE'}
                </a>
            ` : '';

            slider.innerHTML += `
                <div class="cert-card">
                    <div class="cert-img-container" style="background: #ffffff; overflow: hidden; display: flex; align-items: center; justify-content: center;">
                        ${mediaHtml}
                    </div>
                    <div class="cert-info">
                        <div class="cert-inst">${cert.institution} - ${cert.date}</div>
                        <h3 class="cert-title">${cert.name}</h3>
                        ${viewLinkHtml}
                    </div>
                </div>
            `;
        });

        // Render Accordion
        const accordion = document.getElementById('certificates-accordion');
        if(!accordion) return;
        accordion.innerHTML = '';

        const grouped = certificates.reduce((acc, cert) => {
            const inst = cert.institution || 'Varios';
            if(!acc[inst]) acc[inst] = [];
            acc[inst].push(cert);
            return acc;
        }, {});

        Object.keys(grouped).sort().forEach(inst => {
            const groupCerts = grouped[inst];
            const groupId = 'acc-' + inst.replace(/[^a-zA-Z0-9]/g, '');
            
            let contentHtml = groupCerts.map(cert => {
                const hasFile = cert.pdf && cert.pdf !== '#' && cert.pdf !== '';
                const btnHtml = hasFile
                    ? `<a href="${cert.pdf}" target="_blank" class="btn btn-outline btn-sm magnetic" style="padding: 0.3rem 0.8rem; font-size: 0.8rem;">${lang === 'es' ? 'Ver' : 'View'}</a>`
                    : `<span style="font-size: 0.8rem; color: var(--text-secondary); opacity: 0.5; padding: 0.3rem 0.8rem;">-</span>`;
                
                return `
                    <div class="accordion-item-row">
                        <div style="flex: 1; font-weight: 500;">${cert.name}</div>
                        ${btnHtml}
                    </div>
                `;
            }).join('');

            accordion.innerHTML += `
                <div class="accordion-group" id="${groupId}">
                    <div class="accordion-header" onclick="document.getElementById('${groupId}').classList.toggle('active')">
                        <h3 class="accordion-title">${inst} (${groupCerts.length})</h3>
                        <span class="accordion-icon">+</span>
                    </div>
                    <div class="accordion-content">
                        ${contentHtml}
                    </div>
                </div>
            `;
        });

        // Translate the toggle text dynamically
        const toggleText = document.getElementById('view-toggle-text');
        if (toggleText) {
            const isListView = document.getElementById('certificates-accordion').style.display === 'flex';
            if (isListView) {
                toggleText.innerText = lang === 'es' ? 'Ver en formato galería' : 'View gallery view';
            } else {
                toggleText.innerText = lang === 'es' ? 'Ver en formato lista' : 'View list view';
            }
        }
    }

    renderProjects() {
        const { projects } = this.data;
        if(!projects) return;
        const container = document.getElementById('projects-container');
        container.innerHTML = '';
        const btnText = this.langManager.locales['btn_view_project'] || 'VER CASO COMPLETO';
        const t = (obj, key) => this.langManager.field(obj, key);
        const detailsText = `👁️ ${btnText}`;

        projects.forEach((proj, index) => {
            const row = document.createElement('div');
            row.className = 'project-row fade-in';
            row.innerHTML = `
                <div class="project-info">
                    <h3>${proj.title}</h3>
                    <h4>${proj.subtitle}</h4>
                    <p class="project-desc">${t(proj, 'problem')}</p>
                    <button class="btn btn-outline btn-view-case" data-id="${index}">${btnText}</button>
                </div>
                <div class="project-visual" data-id="${index}">
                    <div class="project-image-wrapper">
                        <img src="${proj.thumbnail}" alt="${proj.title}" class="project-clickable">
                        <div class="project-overlay">
                            <div class="project-hover-icon">${detailsText}</div>
                        </div>
                    </div>
                </div>
            `;
            container.appendChild(row);
        });

        // Add event listeners for image clicks
        document.querySelectorAll('.project-clickable').forEach(img => {
            img.addEventListener('click', (e) => {
                const id = e.currentTarget.closest('.project-visual').getAttribute('data-id');
                this.modalManager.openProject(this.data.projects[id]);
            });
        });

        // Add event listeners for button clicks
        document.querySelectorAll('.btn-view-case').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.getAttribute('data-id');
                this.modalManager.openProject(this.data.projects[id]);
            });
        });
    }

    renderClients() {
        const { clients } = this.data;
        if(!clients) return;
        const container = document.getElementById('clients-container');
        if(!container) return;
        container.innerHTML = '';
        const t = (obj, key) => this.langManager.field(obj, key);

        clients.forEach(client => {
            let linksHtml = '';
            if (client.links && client.links.length > 0) {
                linksHtml = '<div class="timeline-links" style="margin-top: 1rem; display: flex; gap: 0.8rem; flex-wrap: wrap;">';
                client.links.forEach(link => {
                    linksHtml += `<a href="${link.url}" target="_blank" class="btn btn-outline btn-sm magnetic" style="padding: 0.3rem 0.6rem; font-size: 0.8rem;">${link.icon || '🔗'} ${t(link, 'text')}</a>`;
                });
                linksHtml += '</div>';
            }

            container.innerHTML += `
                <div class="client-card fade-in">
                    <h3 class="client-title" style="margin-bottom: 0.5rem; font-size: 1.4rem;">${client.name}</h3>
                    <p style="color: var(--text-secondary); line-height: 1.6;">${t(client, 'description')}</p>
                    ${linksHtml}
                </div>
            `;
        });
    }

    updatePlaceholders() {
        const { profile } = this.data;
        if(!profile) return;
        // Contact
        document.querySelector('#contact-email span').innerText = profile.email;
        document.querySelector('#contact-email').href = `mailto:${profile.email}`;
        
        // WhatsApp
        const cleanPhone = profile.phone.replace(/[^0-9]/g, '');
        document.querySelector('#contact-phone span').innerText = profile.phone;
        document.querySelector('#contact-phone').href = `https://wa.me/${cleanPhone}`;
        
        // Google Maps
        document.querySelector('#contact-location span').innerText = profile.location;
        document.querySelector('#contact-location').href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(profile.location)}`;
        document.querySelector('#contact-location').target = "_blank";
        
        document.querySelector('#contact-linkedin').href = profile.linkedin;
        document.querySelector('#contact-github').href = profile.github;

        // Share buttons (hero)
        this.updateShareButtons(profile);

        // Footer
        document.getElementById('footer-name').innerText = profile.name;
        document.getElementById('copyright-name').innerText = profile.name;
        document.getElementById('footer-title').innerText = profile.title;
    }

    updateShareButtons(profile) {
        const waBtn = document.getElementById('share-whatsapp');
        const emailBtn = document.getElementById('share-email');
        if (!waBtn || !emailBtn) return;

        const locales = this.langManager.locales;
        const shareUrl = window.location.href.split('#')[0].split('?')[0];
        const vars = { name: profile.name, title: profile.title, url: shareUrl };
        const fill = (tpl) => (tpl || '').replace(/\{(\w+)\}/g, (_, k) => vars[k] || '');

        const waTooltip = locales['share_whatsapp_tooltip'] || 'Share via WhatsApp';
        waBtn.href = `https://wa.me/?text=${encodeURIComponent(fill(locales['share_message']))}`;
        waBtn.title = waTooltip;
        waBtn.setAttribute('aria-label', waTooltip);

        const emailTooltip = locales['share_email_tooltip'] || 'Send by email';
        const subject = encodeURIComponent(fill(locales['share_email_subject']));
        const body = encodeURIComponent(fill(locales['share_email_body']));
        emailBtn.href = `mailto:?subject=${subject}&body=${body}`;
        emailBtn.title = emailTooltip;
        emailBtn.setAttribute('aria-label', emailTooltip);
    }
}

// Bootstrap
window.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
    window.app.init();
});
