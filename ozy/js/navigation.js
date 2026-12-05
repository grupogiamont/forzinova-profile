class NavigationManager {
    constructor() {
        this.navbar = document.getElementById('navbar');
        this.mobileBtn = document.getElementById('mobile-menu-btn');
        this.mobileMenu = document.getElementById('mobile-menu');
        this.navLinks = document.querySelectorAll('.nav-link');
        this.sections = document.querySelectorAll('section');
        this.backToTopBtn = document.getElementById('back-to-top');
        
        this.init();
    }

    init() {
        // Sticky Nav & Scroll Spy
        window.addEventListener('scroll', () => {
            this.handleScroll();
        });

        // Mobile Menu
        this.mobileBtn.addEventListener('click', () => this.toggleMobileMenu());

        // Smooth Scroll
        this.navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);
                const targetEl = document.getElementById(targetId);
                if (targetEl) {
                    if (this.mobileMenu.classList.contains('active')) {
                        this.toggleMobileMenu();
                    }
                    const offset = 80;
                    const bodyRect = document.body.getBoundingClientRect().top;
                    const elementRect = targetEl.getBoundingClientRect().top;
                    const elementPosition = elementRect - bodyRect;
                    const offsetPosition = elementPosition - offset;

                    window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });

        if (this.backToTopBtn) {
            this.backToTopBtn.addEventListener('click', () => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        }
        
        this.buildMobileMenu();
    }

    buildMobileMenu() {
        // Clone desktop links to mobile menu
        const linksContainer = document.querySelector('.nav-links').cloneNode(true);
        linksContainer.style.display = 'flex';
        linksContainer.style.flexDirection = 'column';
        linksContainer.style.alignItems = 'center';
        
        // Add click events to new mobile links
        const mobileLinks = linksContainer.querySelectorAll('.nav-link');
        mobileLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);
                const targetEl = document.getElementById(targetId);
                this.toggleMobileMenu();
                if (targetEl) {
                    window.scrollTo({
                        top: targetEl.offsetTop - 80,
                        behavior: 'smooth'
                    });
                }
            });
        });
        
        this.mobileMenu.appendChild(linksContainer);
    }

    toggleMobileMenu() {
        this.mobileBtn.classList.toggle('active');
        this.mobileMenu.classList.toggle('active');
        document.body.style.overflow = this.mobileMenu.classList.contains('active') ? 'hidden' : '';
    }

    handleScroll() {
        // Navbar glass effect on scroll
        if (window.scrollY > 50) {
            this.navbar.style.background = document.body.classList.contains('light-mode') 
                ? 'rgba(245, 248, 252, 0.9)' 
                : 'rgba(5, 11, 20, 0.9)';
            this.navbar.style.boxShadow = '0 4px 30px rgba(0, 0, 0, 0.1)';
        } else {
            this.navbar.style.background = document.body.classList.contains('light-mode') 
                ? 'rgba(245, 248, 252, 0.5)' 
                : 'rgba(5, 11, 20, 0.5)';
            this.navbar.style.boxShadow = 'none';
        }

        // Scroll Spy
        let current = '';
        const scrollY = window.pageYOffset;
        
        this.sections.forEach(section => {
            const sectionHeight = section.offsetHeight;
            const sectionTop = section.offsetTop - 150;
            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });

        // Add special case for hero/home
        if (scrollY < 300) current = 'hero';

        this.navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').substring(1) === current) {
                link.classList.add('active');
            }
        });
    }
}
