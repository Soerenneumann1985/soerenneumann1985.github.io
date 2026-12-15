// ==================== Mobile Navigation ====================
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');

if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
        const isOpen = navMenu.classList.toggle('open');
        navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('open');
            navToggle.setAttribute('aria-expanded', 'false');
        });
    });
}

// ==================== Smooth Scrolling ====================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// ==================== Aktiver Menüpunkt beim Scrollen ====================
const navLinks = document.querySelectorAll('.nav-menu a');
const sections = [...navLinks]
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

if (sections.length) {
    const visibleRatios = new Map();

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            visibleRatios.set(entry.target, entry.isIntersecting ? entry.intersectionRatio : 0);
        });

        let current = null;
        let best = 0;
        visibleRatios.forEach((ratio, section) => {
            if (ratio > best) {
                best = ratio;
                current = section;
            }
        });

        if (current) {
            const id = current.getAttribute('id');
            navLinks.forEach(link => {
                link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
            });
        }
    }, { rootMargin: '-40% 0px -55% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] });

    sections.forEach(section => sectionObserver.observe(section));
}

// ==================== Gallery Lightbox ====================
const galleryItems = document.querySelectorAll('.gallery-item');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
const closeBtn = document.querySelector('.close');

const galleryData = [
    { src: 'assets/Screenshot 2026-08-17 095822.jpg', caption: 'Wälder & Landschaft' },
    { src: 'assets/Screenshot 2026-08-17 095928.jpg', caption: 'Weitwinkel Perspektive' },
    { src: 'assets/Screenshot 2026-08-17 100027.jpg', caption: 'Naturaufnahmen' },
    { src: 'assets/Screenshot 2026-08-17 095425.jpg', caption: 'Drohnen Perspektive' },
    { src: 'assets/Screenshot 2026-08-17 095537.jpg', caption: 'Luftbilder' },
    { src: 'assets/Screenshot 2026-08-17 095655.jpg', caption: 'Landschaften' },
    { src: 'assets/Screenshot 2026-08-17 095758.jpg', caption: 'Panorama-Aufnahmen' }
];

galleryItems.forEach((item, index) => {
    item.addEventListener('click', () => {
        if (index < galleryData.length) {
            const data = galleryData[index];
            lightboxImg.src = data.src;
            lightboxCaption.textContent = data.caption;
            lightbox.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }
    });
});

function closeLightbox() {
    lightbox.style.display = 'none';
    document.body.style.overflow = 'auto';
}

closeBtn.addEventListener('click', closeLightbox);

lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.style.display === 'flex') closeLightbox();
});

// ==================== Contact Form ====================
const contactForm = document.querySelector('.contact-form');
contactForm.addEventListener('submit', (e) => {
    const name = contactForm.querySelector('input[type="text"]').value;
    const email = contactForm.querySelector('input[type="email"]').value;
    const message = contactForm.querySelector('textarea').value;

    if (!(name && email && message)) {
        e.preventDefault();
        alert('Bitte füllen Sie alle Felder aus.');
    }
    // Ansonsten normal absenden -> öffnet das E-Mail-Programm (mailto)
});


// ==================== Matrix-Regen über die ganze Seite ====================
(function () {
    document.documentElement.classList.add('js');

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = document.getElementById('matrix');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Katakana, chinesische Zeichen und Ziffern wie im Film
    const glyphs = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン' +
        '无限飞行天空梦想未来数据云端电龙风光速自由0123456789';
    const chars = Array.from(glyphs);
    const small = window.innerWidth < 700;
    const fontSize = small ? 20 : 18;
    const frameMs = small ? 80 : 55; // auf dem Handy seltener zeichnen
    let columns = 0;
    let drops = [];
    let width = 0;
    let height = 0;
    let running = false;
    let lastTick = 0;

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        columns = Math.ceil(width / fontSize);
        // auf dem Handy nur jede zweite Spalte, das spart Rechenzeit
        drops = Array.from({ length: columns }, (_, i) => (small && i % 2) ? null : Math.floor(Math.random() * -40));
    }

    function drawFrame() {
        // Spuren verblassen lassen, ohne den Hintergrund zu übermalen
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
        ctx.fillRect(0, 0, width, height);
        ctx.globalCompositeOperation = 'source-over';
        ctx.font = fontSize + 'px "Courier New", monospace';

        for (let i = 0; i < columns; i++) {
            if (drops[i] === null) continue;
            const y = drops[i] * fontSize;
            const ch = chars[Math.floor(Math.random() * chars.length)];
            ctx.fillStyle = Math.random() > 0.97 ? '#e8fff6' : '#00ff9c';
            ctx.fillText(ch, i * fontSize, y);
            if (y > height && Math.random() > 0.975) drops[i] = 0;
            drops[i]++;
        }
    }

    function loop(now) {
        if (!running) return;
        if (now - lastTick > frameMs) {
            lastTick = now;
            drawFrame();
        }
        requestAnimationFrame(loop);
    }

    function start() {
        if (running || reduceMotion) return;
        running = true;
        requestAnimationFrame(loop);
    }

    function stop() { running = false; }

    resize();
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(resize, 150);
    });

    if (reduceMotion) {
        for (let i = 0; i < 40; i++) drawFrame(); // ein ruhiges Standbild
    } else {
        start();
        document.addEventListener('visibilitychange', () => {
            document.hidden ? stop() : start();
        });
    }

    // ---- Scroll-Fortschritt, Drohnen-Parallax ----
    const bar = document.getElementById('scrollProgress');
    const drone = document.querySelector('.drone-icon');
    let ticking = false;
    function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? window.scrollY / max : 0) + ')';
            if (drone && !reduceMotion && window.scrollY < 900) {
                drone.style.translate = '0 ' + (window.scrollY * 0.12) + 'px';
            }
            ticking = false;
        });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // ---- Kennzahlen hochzählen ----
    const nums = document.querySelectorAll('.stat-num');
    function countUp(el) {
        const target = Number(el.dataset.count);
        if (reduceMotion) { el.textContent = target; return; }
        const t0 = performance.now();
        const dur = 1400;
        (function tick(now) {
            const p = Math.min((now - t0) / dur, 1);
            el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
            if (p < 1) requestAnimationFrame(tick);
        })(t0);
    }
    if ('IntersectionObserver' in window) {
        const co = new IntersectionObserver((entries, obs) => {
            entries.forEach(e => { if (e.isIntersecting) { countUp(e.target); obs.unobserve(e.target); } });
        }, { threshold: 0.6 });
        nums.forEach(n => co.observe(n));
    } else {
        nums.forEach(n => { n.textContent = n.dataset.count; });
    }

    // ---- Tipp-Zeile: "Wake up, Neo..." ----
    const typed = document.getElementById('matrixTyped');
    if (typed) {
        const lines = ['Wake up, Neo…', 'Follow the white drone.', 'Knock, knock, Neo.'];
        if (reduceMotion) {
            typed.textContent = lines[0];
        } else {
            let line = 0;
            let pos = 0;
            const step = () => {
                if (pos <= lines[line].length) {
                    typed.textContent = lines[line].slice(0, pos++);
                    setTimeout(step, 85);
                } else {
                    setTimeout(() => { pos = 0; line = (line + 1) % lines.length; step(); }, 2200);
                }
            };
            step();
        }
    }

    // ---- Karten beim Scrollen einblenden ----
    const items = document.querySelectorAll('.spec-card, .gallery-item, .feature');
    items.forEach((el, i) => {
        el.classList.add('reveal');
        el.style.transitionDelay = (i % 4) * 90 + 'ms';
    });
    if (reduceMotion || !('IntersectionObserver' in window)) {
        items.forEach(el => el.classList.add('visible'));
    } else {
        const io = new IntersectionObserver((entries, obs) => {
            entries.forEach(e => {
                if (e.isIntersecting) {
                    e.target.classList.add('visible');
                    obs.unobserve(e.target);
                }
            });
        }, { threshold: 0.15 });
        items.forEach(el => io.observe(el));
    }
})();


// ==================== YouTube erst nach Klick laden ====================
(function () {
    const frame = document.getElementById('videoFrame');
    const button = document.getElementById('videoPlay');
    if (!frame || !button) return;
    button.addEventListener('click', (e) => {
        if (e.target.closest('a')) return; // Datenschutz-Link normal öffnen
        const iframe = document.createElement('iframe');
        iframe.src = 'https://www.youtube-nocookie.com/embed/' + frame.dataset.videoId + '?autoplay=1&rel=0';
        iframe.title = frame.dataset.title;
        iframe.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
        iframe.allowFullscreen = true;
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        button.remove();
        frame.appendChild(iframe);
    });
})();
