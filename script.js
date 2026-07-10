document.addEventListener('DOMContentLoaded', () => {
    const body = document.body;
    const themeToggle = document.getElementById('theme-toggle');
    const scrollProgress = document.getElementById('scroll-progress');
    const backToTop = document.getElementById('backToTop');
    const typingText = document.querySelector('.typing-text');
    const loadingScreen = document.getElementById('loading-screen');
    const savedTheme = localStorage.getItem('site-theme');

    if (savedTheme === 'dark') {
        body.classList.add('dark-mode');
    }

    updateThemeIcon();

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            body.classList.toggle('dark-mode');
            localStorage.setItem('site-theme', body.classList.contains('dark-mode') ? 'dark' : 'light');
            updateThemeIcon();
        });
    }

    if (window.AOS) {
        AOS.init({
            duration: 800,
            easing: 'ease-out-cubic',
            once: true,
            offset: 80
        });
    }

    if (window.Swiper) {
        new Swiper('.success-carousel', {
            loop: true,
            autoplay: {
                delay: 4500,
                disableOnInteraction: false
            },
            pagination: {
                el: '.swiper-pagination',
                clickable: true
            },
            navigation: {
                nextEl: '.swiper-button-next',
                prevEl: '.swiper-button-prev'
            },
            slidesPerView: 1,
            spaceBetween: 24,
            breakpoints: {
                768: { slidesPerView: 2 },
                1200: { slidesPerView: 3 }
            }
        });
    }

    document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach((element) => {
        if (window.bootstrap) {
            new bootstrap.Tooltip(element);
        }
    });

    if (typingText) {
        typeHeroTitle(typingText, 'Premium IT Training That Builds Real Careers');
    }

    const counterObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;

            animateCounter(entry.target);
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.45 });

    document.querySelectorAll('.stat-number').forEach((counter) => counterObserver.observe(counter));

    window.addEventListener('scroll', () => {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const progress = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;

        if (scrollProgress) {
            scrollProgress.style.width = `${progress}%`;
        }

        if (backToTop) {
            backToTop.classList.toggle('show', window.scrollY > 500);
        }
    }, { passive: true });

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    document.querySelectorAll('.navbar-nav .nav-link').forEach((link) => {
        link.addEventListener('click', () => {
            const nav = document.getElementById('navbarNav');
            if (nav && nav.classList.contains('show') && window.bootstrap) {
                bootstrap.Collapse.getOrCreateInstance(nav).hide();
            }
        });
    });

    document.querySelectorAll('form[data-netlify="true"]').forEach((form) => {
        form.addEventListener('submit', submitNetlifyForm);
    });

    document.querySelectorAll('.download-brochure').forEach((button) => {
        button.addEventListener('click', downloadBrochure);
    });

    if (loadingScreen) {
        loadingScreen.addEventListener('animationend', () => {
            loadingScreen.style.display = 'none';
        });
    }
});

function updateThemeIcon() {
    const icon = document.querySelector('#theme-toggle i');
    if (!icon) return;

    icon.className = document.body.classList.contains('dark-mode') ? 'fas fa-sun' : 'fas fa-moon';
}

function typeHeroTitle(target, text) {
    let index = 0;
    const speed = 42;

    function step() {
        target.textContent = text.slice(0, index);
        index += 1;

        if (index <= text.length) {
            window.setTimeout(step, speed);
        }
    }

    step();
}

function animateCounter(counter) {
    const target = Number(counter.dataset.target || 0);
    const duration = 1400;
    const startTime = performance.now();

    function frame(now) {
        const elapsed = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - elapsed, 3);
        counter.textContent = Math.round(target * eased).toLocaleString();

        if (elapsed < 1) {
            requestAnimationFrame(frame);
        }
    }

    requestAnimationFrame(frame);
}

async function submitNetlifyForm(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const button = form.querySelector('button[type="submit"]');
    const originalText = button ? button.innerHTML : '';

    setFormStatus(form, '', '');

    if (button) {
        button.disabled = true;
        button.innerHTML = 'Sending...';
    }

    try {
        const response = await fetch('/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams(new FormData(form)).toString()
        });

        if (!response.ok) {
            throw new Error('Form submission failed');
        }

        form.reset();
        setFormStatus(form, 'success', 'Thanks. Your message has been sent.');
    } catch (error) {
        setFormStatus(form, 'danger', 'Unable to send right now. Please try WhatsApp or email.');
    } finally {
        if (button) {
            button.disabled = false;
            button.innerHTML = originalText;
        }
    }
}

function setFormStatus(form, type, message) {
    let status = form.querySelector('.form-status');

    if (!message) {
        if (status) status.remove();
        return;
    }

    if (!status) {
        status = document.createElement('div');
        status.className = 'form-status';
        form.append(status);
    }

    status.className = `form-status alert alert-${type} mt-3 mb-0`;
    status.setAttribute('role', 'status');
    status.textContent = message;
}

function downloadBrochure() {
    const content = [
        'Karthick V - Premium IT Training',
        '',
        'Courses:',
        '- Linux Administration',
        '- Cybersecurity',
        '- SAP ABAP',
        '- SAP FICO',
        '',
        'Training includes live classes, labs, assignments, recordings, interview preparation, and placement guidance.',
        '',
        'Contact: karthick24o42004v@gmail.com',
        'WhatsApp: +91 8870461466'
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'it-training-brochure.txt';
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}
