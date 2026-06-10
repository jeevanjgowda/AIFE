document.addEventListener('DOMContentLoaded', () => {

    // === Navigation Elements ===
    const header = document.getElementById('header');
    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');

    // === Search & Filtering Elements ===
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.querySelector('.search-btn');
    const catFilters = document.querySelectorAll('.cat-filter');
    const tagPills = document.querySelectorAll('.tag-pill');
    const blogCards = document.querySelectorAll('.blog-card');
    const resultsCount = document.getElementById('results-count');
    const noResults = document.getElementById('no-results');
    const resetFiltersBtn = document.getElementById('reset-filters');

    // === Testimonial Elements ===
    const slides = document.querySelectorAll('.testimonial-slide');
    const dots = document.querySelectorAll('.slider-controls .dot');
    const prevBtn = document.querySelector('.slider-arrow.prev');
    const nextBtn = document.querySelector('.slider-arrow.next');

    // === Newsletter Elements ===
    const newsletterForm = document.getElementById('newsletter-form');
    const toast = document.getElementById('toast');
    const toastClose = document.getElementById('toast-close');

    // State Variables
    let currentCategory = 'all';
    let currentSearchQuery = '';
    let currentTag = '';
    let testimonialIndex = 0;
    let testimonialInterval;

    // ==========================================
    // 1. STICKY HEADER & MOBILE MENU
    // ==========================================
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.style.padding = '0.5rem 0';
            header.style.background = 'rgba(8, 8, 8, 0.95)';
        } else {
            header.style.padding = '0';
            header.style.background = 'rgba(8, 8, 8, 0.85)';
        }
    });

    mobileToggle.addEventListener('click', () => {
        navMenu.classList.toggle('show');
        mobileToggle.classList.toggle('active');
        
        // Animated mobile toggle icon bar changes
        const bars = mobileToggle.querySelectorAll('.bar');
        if (mobileToggle.classList.contains('active')) {
            bars[0].style.transform = 'rotate(-45deg) translate(-5px, 6px)';
            bars[1].style.opacity = '0';
            bars[2].style.transform = 'rotate(45deg) translate(-5px, -6px)';
        } else {
            bars[0].style.transform = 'none';
            bars[1].style.opacity = '1';
            bars[2].style.transform = 'none';
        }
    });

    // Close menu when link is clicked
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('show');
            mobileToggle.classList.remove('active');
            mobileToggle.querySelectorAll('.bar').forEach(bar => bar.style.transform = 'none');
            mobileToggle.querySelector('.bar:nth-child(2)').style.opacity = '1';
        });
    });

    // ==========================================
    // 2. SEARCH & FILTER LOGIC
    // ==========================================
    function filterArticles() {
        let visibleCount = 0;

        blogCards.forEach(card => {
            const cardCategory = card.getAttribute('data-category');
            const cardTags = card.getAttribute('data-tags').split(',');
            const cardTitle = card.querySelector('.card-title').textContent.toLowerCase();
            const cardText = card.querySelector('.card-text').textContent.toLowerCase();

            // Check category match
            const matchesCategory = (currentCategory === 'all' || cardCategory === currentCategory);

            // Check tag match
            const matchesTag = (!currentTag || cardTags.includes(currentTag));

            // Check search text match
            const matchesSearch = (!currentSearchQuery || 
                                   cardTitle.includes(currentSearchQuery) || 
                                   cardText.includes(currentSearchQuery));

            if (matchesCategory && matchesTag && matchesSearch) {
                card.style.display = 'flex';
                // Trigger quick reveal animation
                card.style.opacity = '0';
                card.style.transform = 'translateY(10px)';
                setTimeout(() => {
                    card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, 50);
                visibleCount++;
            } else {
                card.style.display = 'none';
            }
        });

        // Update counts and show/hide empty states
        resultsCount.textContent = `Showing ${visibleCount} article${visibleCount !== 1 ? 's' : ''}`;
        if (visibleCount === 0) {
            noResults.style.display = 'block';
        } else {
            noResults.style.display = 'none';
        }
    }

    // Category click handler
    catFilters.forEach(filter => {
        filter.addEventListener('click', (e) => {
            e.preventDefault();
            catFilters.forEach(f => f.classList.remove('active'));
            filter.classList.add('active');
            
            currentCategory = filter.getAttribute('data-cat');
            // Reset tag highlights when choosing a new category
            currentTag = '';
            tagPills.forEach(t => t.classList.remove('active'));

            filterArticles();
        });
    });

    // Search input handler
    searchInput.addEventListener('input', (e) => {
        currentSearchQuery = e.target.value.toLowerCase().trim();
        filterArticles();
    });

    // Search button helper click
    searchBtn.addEventListener('click', () => {
        searchInput.focus();
    });

    // Tag pills handler
    tagPills.forEach(tag => {
        tag.addEventListener('click', (e) => {
            e.preventDefault();
            
            if (tag.classList.contains('active')) {
                // Toggle off
                tag.classList.remove('active');
                currentTag = '';
            } else {
                // Toggle on
                tagPills.forEach(t => t.classList.remove('active'));
                tag.classList.add('active');
                currentTag = tag.getAttribute('data-tag');
            }

            filterArticles();
        });
    });

    // Reset Filters Button
    resetFiltersBtn.addEventListener('click', () => {
        searchInput.value = '';
        currentSearchQuery = '';
        currentCategory = 'all';
        currentTag = '';
        
        catFilters.forEach(f => {
            f.classList.remove('active');
            if (f.getAttribute('data-cat') === 'all') f.classList.add('active');
        });
        
        tagPills.forEach(t => t.classList.remove('active'));
        
        filterArticles();
    });

    // ==========================================
    // 3. TESTIMONIALS SLIDER
    // ==========================================
    function showTestimonial(index) {
        // Handle wrapping
        if (index >= slides.length) testimonialIndex = 0;
        else if (index < 0) testimonialIndex = slides.length - 1;
        else testimonialIndex = index;

        // Update active class on slides
        slides.forEach(slide => slide.classList.remove('active'));
        slides[testimonialIndex].classList.add('active');

        // Update active class on dots
        dots.forEach(dot => dot.classList.remove('active'));
        dots[testimonialIndex].classList.add('active');
    }

    function startTestimonialTimer() {
        clearInterval(testimonialInterval);
        testimonialInterval = setInterval(() => {
            showTestimonial(testimonialIndex + 1);
        }, 8000); // Auto change slide every 8 seconds
    }

    // Dot navigation
    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            const targetSlide = parseInt(dot.getAttribute('data-slide'));
            showTestimonial(targetSlide);
            startTestimonialTimer(); // Reset auto timer
        });
    });

    // Prev/Next Navigation
    prevBtn.addEventListener('click', () => {
        showTestimonial(testimonialIndex - 1);
        startTestimonialTimer();
    });

    nextBtn.addEventListener('click', () => {
        showTestimonial(testimonialIndex + 1);
        startTestimonialTimer();
    });

    // Initialize Testimonial Timer
    startTestimonialTimer();

    // ==========================================
    // 4. NEWSLETTER & TOAST NOTIFICATION
    // ==========================================
    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const emailInput = document.getElementById('newsletter-email');
        const email = emailInput.value.trim();

        if (email) {
            // Simulated Success Response
            showToast('Subscription Successful!', `We've added ${email} to the Power List.`);
            emailInput.value = '';
            document.getElementById('newsletter-consent').checked = false;
        }
    });

    function showToast(title, body) {
        toast.querySelector('.toast-title').textContent = title;
        toast.querySelector('.toast-body').textContent = body;
        
        toast.classList.add('show');

        // Auto hide toast after 5 seconds
        setTimeout(() => {
            toast.classList.remove('show');
        }, 5000);
    }

    toastClose.addEventListener('click', () => {
        toast.classList.remove('show');
    });

    // ==========================================
    // 5. SCROLL REVEAL EFFECTS
    // ==========================================
    const revealElements = document.querySelectorAll('.blog-card, .featured-card, .sidebar-widget, .testimonial-slider, .newsletter-container');
    
    const revealOnScroll = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.transition = 'opacity 0.8s ease, transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)';
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.05,
        rootMargin: '0px 0px -50px 0px'
    });

    // Set initial states for animations
    revealElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        revealOnScroll.observe(el);
    });

});
