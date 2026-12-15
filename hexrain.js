// Waben-Regen: kleine blaue Sechsecke fallen dezent über jede Seite.
// Ein einziges festes Canvas hinter dem Inhalt, wenig Wabenzahl und gedrosselte
// Bildrate halten die Seite schnell, auch auf dem Handy.
(function () {
    'use strict';
    if (document.getElementById('hexRain')) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = window.innerWidth < 700;
    const COUNT = small ? 12 : 26;
    const FRAME_MS = small ? 50 : 33; // ca. 20 bzw. 30 Bilder pro Sekunde

    const canvas = document.createElement('canvas');
    canvas.id = 'hexRain';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;' +
        'z-index:0;pointer-events:none;opacity:' + (small ? '0.45' : '0.55') + ';';
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');

    let width = 0;
    let height = 0;
    let hexes = [];
    let running = false;
    let last = 0;

    function makeHex(startAnywhere) {
        const size = 6 + Math.random() * 14;
        return {
            x: Math.random() * width,
            y: startAnywhere ? Math.random() * height : -size * 2 - Math.random() * height * 0.3,
            size: size,
            speed: 18 + Math.random() * 42,       // Pixel pro Sekunde
            sway: 6 + Math.random() * 14,         // seitliches Pendeln
            phase: Math.random() * Math.PI * 2,
            alpha: 0.25 + Math.random() * 0.55,
            filled: Math.random() > 0.55
        };
    }

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        hexes = Array.from({ length: COUNT }, () => makeHex(true));
    }

    function hexPath(x, y, r) {
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const a = Math.PI / 3 * i + Math.PI / 6;
            const px = x + r * Math.cos(a);
            const py = y + r * Math.sin(a);
            i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.closePath();
    }

    function draw(dt, t) {
        ctx.clearRect(0, 0, width, height);
        ctx.lineWidth = 1.2;
        for (const h of hexes) {
            h.y += h.speed * dt;
            if (h.y - h.size > height) Object.assign(h, makeHex(false), { x: Math.random() * width });
            const x = h.x + Math.sin(t / 1400 + h.phase) * h.sway;
            hexPath(x, h.y, h.size);
            if (h.filled) {
                ctx.fillStyle = 'rgba(59,130,246,' + (h.alpha * 0.35) + ')';
                ctx.fill();
            }
            ctx.strokeStyle = 'rgba(96,165,250,' + h.alpha + ')';
            ctx.stroke();
        }
    }

    function loop(now) {
        if (!running) return;
        const elapsed = now - last;
        if (elapsed >= FRAME_MS) {
            draw(Math.min(elapsed, 100) / 1000, now);
            last = now;
        }
        requestAnimationFrame(loop);
    }

    function start() {
        if (running || reduceMotion) return;
        running = true;
        last = performance.now();
        requestAnimationFrame(loop);
    }

    resize();
    let timer;
    window.addEventListener('resize', () => {
        clearTimeout(timer);
        timer = setTimeout(() => { resize(); if (reduceMotion) draw(0, 0); }, 200);
    });

    if (reduceMotion) {
        draw(0, 0); // ruhiges Standbild statt Bewegung
    } else {
        start();
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) { running = false; } else { start(); }
        });
    }
})();
