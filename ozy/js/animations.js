class Animations {
    constructor() {
        gsap.registerPlugin(ScrollTrigger);
        this.isEnabled = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        if (this.isEnabled) {
            this.initCursor();
            this.initMagneticButtons();
        }
    }

    initPreloader() {
        return new Promise((resolve) => {
            if (!this.isEnabled) {
                document.getElementById('preloader').style.display = 'none';
                resolve();
                return;
            }

            const preloader = document.getElementById('preloader');
            const bar = document.getElementById('progress-bar');
            const text = document.getElementById('progress-text');
            const initials = document.getElementById('preloader-initials');

            let progress = 0;
            const interval = setInterval(() => {
                progress += Math.floor(Math.random() * 10) + 5;
                if (progress >= 100) {
                    progress = 100;
                    clearInterval(interval);
                    
                    // Outro animation
                    const tl = gsap.timeline({ onComplete: () => {
                        preloader.style.display = 'none';
                        this.playHeroEntrance();
                        resolve();
                    }});
                    
                    tl.to(initials, { scale: 1.5, opacity: 0, duration: 0.5, ease: "power2.in" })
                      .to(preloader, { opacity: 0, duration: 0.5, ease: "power2.inOut" }, "-=0.2");
                }
                bar.style.width = `${progress}%`;
                text.innerText = `${progress}%`;
            }, 100);
        });
    }

    playHeroEntrance() {
        const tl = gsap.timeline();
        
        tl.fromTo("#hero-name", 
            { y: 50, opacity: 0, scale: 0.9 }, 
            { y: 0, opacity: 1, scale: 1, duration: 1, ease: "power3.out" }
        )
        .fromTo("#hero-title", 
            { y: 20, opacity: 0 }, 
            { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }, "-=0.6"
        )
        .fromTo("#hero-bio", 
            { y: 20, opacity: 0 }, 
            { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }, "-=0.6"
        )
        .fromTo(".hero-buttons", 
            { y: 20, opacity: 0 }, 
            { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }, "-=0.6"
        )
        .fromTo("#navbar", 
            { y: -100, opacity: 0 }, 
            { y: 0, opacity: 1, duration: 1, ease: "power3.out" }, "-=1"
        );
    }

    initScrollAnimations() {
        if (!this.isEnabled) return;

        // Kill existing triggers to avoid duplicate animations and leaks
        ScrollTrigger.getAll().forEach(trigger => trigger.kill());

        // Animate section cards
        gsap.utils.toArray('.section-card').forEach((card, i) => {
            gsap.from(card, {
                scrollTrigger: {
                    trigger: card,
                    start: "top 85%",
                    toggleActions: "play none none reverse"
                },
                y: 50,
                opacity: 0,
                duration: 0.6,
                ease: "power2.out",
                delay: i * 0.1
            });
        });

        // Setup generic reveals
        gsap.utils.toArray('.section-title').forEach(title => {
            gsap.from(title, {
                scrollTrigger: {
                    trigger: title,
                    start: "top 80%"
                },
                x: -30,
                opacity: 0,
                duration: 0.8,
                ease: "power2.out"
            });
        });

        // Setup fade-in elements (Timelines, Portfolio)
        gsap.utils.toArray('.fade-in').forEach(el => {
            gsap.to(el, {
                scrollTrigger: {
                    trigger: el,
                    start: "top 85%",
                    toggleActions: "play none none reverse"
                },
                y: 0,
                opacity: 1,
                duration: 0.6,
                ease: "power2.out"
            });
        });
    }

    initSkillBars() {
        if (!this.isEnabled) return;
        
        gsap.utils.toArray('.skill-bar-fill').forEach(bar => {
            const targetWidth = bar.getAttribute('data-width');
            gsap.to(bar, {
                scrollTrigger: {
                    trigger: bar,
                    start: "top 90%",
                },
                width: targetWidth,
                duration: 1.5,
                ease: "power3.out"
            });
        });
    }

    initCursor() {
        if (window.innerWidth < 768) return;

        const cursorDot = document.getElementById('custom-cursor');
        const cursorOutline = document.getElementById('custom-cursor-outline');
        
        document.body.classList.add('has-custom-cursor');
        cursorDot.style.opacity = 1;
        cursorOutline.style.opacity = 1;

        window.addEventListener('mousemove', (e) => {
            const posX = e.clientX;
            const posY = e.clientY;

            cursorDot.style.left = `${posX}px`;
            cursorDot.style.top = `${posY}px`;
            
            // Smoother outline follow
            cursorOutline.animate({
                left: `${posX}px`,
                top: `${posY}px`
            }, { duration: 500, fill: "forwards" });
        });

        // Hover effects via event delegation (works with dynamically loaded content)
        document.body.addEventListener('mouseover', (e) => {
            const el = e.target.closest('a, button, .section-card, .portfolio-item, .tilt-card');
            if (el) {
                cursorOutline.classList.add('hover');
            }
        });

        document.body.addEventListener('mouseout', (e) => {
            const el = e.target.closest('a, button, .section-card, .portfolio-item, .tilt-card');
            if (el) {
                cursorOutline.classList.remove('hover');
            }
        });
    }

    initMagneticButtons() {
        if (window.innerWidth < 768) return;

        // Use event delegation on document.body for mousemove on magnetic buttons
        document.body.addEventListener('mousemove', (e) => {
            const btn = e.target.closest('.magnetic');
            if (btn) {
                const rect = btn.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                
                gsap.to(btn, {
                    x: x * 0.3,
                    y: y * 0.3,
                    duration: 0.3,
                    ease: "power2.out"
                });
            }
        });

        // Use event delegation on document.body for mouseout / mouseleave of magnetic buttons
        document.body.addEventListener('mouseout', (e) => {
            const btn = e.target.closest('.magnetic');
            if (btn) {
                // Check if the cursor is actually leaving the boundary of the button
                const entering = e.relatedTarget;
                if (!entering || !btn.contains(entering)) {
                    gsap.to(btn, {
                        x: 0,
                        y: 0,
                        duration: 0.5,
                        ease: "elastic.out(1, 0.3)"
                    });
                }
            }
        });
    }
}
