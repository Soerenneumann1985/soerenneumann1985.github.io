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


// ==================== Matrix-Regen im Hero ====================
(function () {
    document.documentElement.classList.add('js');

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = document.getElementById('matrix');
    const hero = document.getElementById('home');
    if (!canvas || !hero) return;
    const ctx = canvas.getContext('2d');

    // Halbbreite Katakana, chinesische Zeichen und Ziffern wie im Film
    const glyphs = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン' +
        '无限飞行天空梦想未来数据云端电龙风光速自由0123456789';
    const chars = Array.from(glyphs);
    const fontSize = 18;
    let columns = 0;
    let drops = [];
    let width = 0;
    let height = 0;
    let running = false;
    let lastTick = 0;

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = hero.clientWidth;
        height = hero.clientHeight;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, width, height);
        columns = Math.ceil(width / fontSize);
        drops = Array.from({ length: columns }, () => Math.floor(Math.random() * -40));
    }

    function drawFrame() {
        // halbtransparentes Schwarz lässt die Spuren langsam verblassen
        ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
        ctx.fillRect(0, 0, width, height);
        ctx.font = fontSize + 'px "Courier New", monospace';

        for (let i = 0; i < columns; i++) {
            const y = drops[i] * fontSize;
            const ch = chars[Math.floor(Math.random() * chars.length)];
            // vorderstes Zeichen hell, der Rest grün
            ctx.fillStyle = Math.random() > 0.97 ? '#e8fff6' : '#00ff9c';
            ctx.fillText(ch, i * fontSize, y);
            if (y > height && Math.random() > 0.975) drops[i] = 0;
            drops[i]++;
        }
    }

    function loop(now) {
        if (!running) return;
        if (now - lastTick > 55) {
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
    window.addEventListener('resize', resize);

    if (reduceMotion) {
        // ein einziges ruhiges Standbild
        for (let i = 0; i < 40; i++) drawFrame();
    } else {
        // nur zeichnen, solange der Hero sichtbar und der Tab im Vordergrund ist
        new IntersectionObserver(entries => {
            entries[0].isIntersecting ? start() : stop();
        }).observe(hero);
        document.addEventListener('visibilitychange', () => {
            document.hidden ? stop() : start();
        });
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
