/**
 * ============================================================
 * SCRIPT.JS - NexusFlow Landing Page Interactivity
 * Handles navigation, animations, scroll effects, and counters
 * ============================================================
 */

document.addEventListener('DOMContentLoaded', () => {
    // ===================== DOM ELEMENT REFERENCES =====================
    const header      = document.getElementById('header');
    const navToggle   = document.getElementById('navToggle');
    const navMenu     = document.getElementById('navMenu');
    const navLinks    = document.querySelectorAll('.nav__link');
    const backToTop   = document.getElementById('backToTop');
    const yearSpan    = document.getElementById('currentYear');
    const fadeElements = document.querySelectorAll('.fade-in');
    const statNumbers = document.querySelectorAll('.stat-item__number');

    // Create mobile overlay element and append to body
    const overlay = document.createElement('div');
    overlay.classList.add('nav__overlay');
    document.body.appendChild(overlay);

    // ===================== SET CURRENT YEAR =====================
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }

    // ===================== MOBILE MENU TOGGLE =====================
    /**
     * Opens or closes the mobile navigation menu.
     * Toggles CSS classes and updates ARIA attributes for accessibility.
     */
    function toggleMobileMenu() {
        const isOpen = navMenu.classList.contains('nav__menu--open');

        if (isOpen) {
            closeMobileMenu();
        } else {
            openMobileMenu();
        }
    }

    function openMobileMenu() {
        navMenu.classList.add('nav__menu--open');
        navToggle.classList.add('nav__toggle--active');
        overlay.classList.add('nav__overlay--visible');
        navToggle.setAttribute('aria-expanded', 'true');
        document.body.classList.add('no-scroll');
    }

    function closeMobileMenu() {
        navMenu.classList.remove('nav__menu--open');
        navToggle.classList.remove('nav__toggle--active');
        overlay.classList.remove('nav__overlay--visible');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('no-scroll');
    }

    // Event listeners for mobile menu
    navToggle.addEventListener('click', toggleMobileMenu);
    overlay.addEventListener('click', closeMobileMenu);

    // Close mobile menu when a navigation link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            closeMobileMenu();
        });
    });

    // Close mobile menu on Escape key press
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeMobileMenu();
        }
    });

    // ===================== HEADER SCROLL EFFECT =====================
    /**
     * Adds a "scrolled" class to the header when the user scrolls
     * past a threshold, creating a visual distinction.
     */
    let lastScrollY = 0;
    let ticking = false;

    function handleHeaderScroll() {
        const scrollY = window.scrollY;

        // Add/remove scrolled class
        if (scrollY > 50) {
            header.classList.add('header--scrolled');
        } else {
            header.classList.remove('header--scrolled');
        }

        // Show/hide back-to-top button
        if (scrollY > 400) {
            backToTop.classList.add('back-to-top--visible');
        } else {
            backToTop.classList.remove('back-to-top--visible');
        }

        lastScrollY = scrollY;
        ticking = false;
    }

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(handleHeaderScroll);
            ticking = true;
        }
    }, { passive: true });

    // ===================== BACK TO TOP BUTTON =====================
    backToTop.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // ===================== ACTIVE NAV LINK ON SCROLL =====================
    /**
     * Highlights the navigation link corresponding to the section
     * currently visible in the viewport.
     */
    const sections = document.querySelectorAll('section[id]');

    function highlightActiveLink() {
        const scrollY = window.scrollY + 200; // Offset for header height

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                highlightActiveLink();
            });
        }
    }, { passive: true });

    // ===================== FADE-IN SCROLL ANIMATIONS =====================
    /**
     * Uses IntersectionObserver to detect when elements with the
     * 'fade-in' class enter the viewport, then triggers the animation.
     */
    const fadeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in--visible');
                // Unobserve after animation to improve performance
                fadeObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,   // Trigger when 10% of element is visible
        rootMargin: '0px 0px -50px 0px' // Slight offset from bottom
    });

    fadeElements.forEach(el => {
        fadeObserver.observe(el);
    });

    // ===================== STAT COUNTER ANIMATION =====================
    /**
     * Animates stat numbers from 0 to their target value when
     * they enter the viewport. Uses easeOutQuad for smooth counting.
     */
    let statsAnimated = false;

    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !statsAnimated) {
                statsAnimated = true;
                animateCounters();
                statsObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.3
    });

    // Observe the stats section
    const statsSection = document.getElementById('stats');
    if (statsSection) {
        statsObserver.observe(statsSection);
    }

    function animateCounters() {
        statNumbers.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-target'), 10);
            const duration = 2000; // 2 seconds
            const startTime = performance.now();

            function updateCounter(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);

                // Ease-out quad function for smooth deceleration
                const easeOut = 1 - (1 - progress) * (1 - progress);
                const currentValue = Math.floor(easeOut * target);

                counter.textContent = currentValue.toLocaleString();

                if (progress < 1) {
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.textContent = target.toLocaleString();
                }
            }

            requestAnimationFrame(updateCounter);
        });
    }

    // ===================== SMOOTH SCROLL FOR NAV LINKS =====================
    /**
     * Ensures smooth scrolling works for all anchor links,
     * with proper offset for the fixed header.
     */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                const headerOffset = parseInt(
                    getComputedStyle(document.documentElement)
                        .getPropertyValue('--header-height'), 10
                ) || 64;

                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.scrollY - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ===================== INITIALIZE =====================
    // Run header scroll handler on load in case page is already scrolled
    handleHeaderScroll();
    highlightActiveLink();
});