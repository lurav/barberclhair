/* ═══ FX Pack — Barber c l'hair ═══ */
(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

    // Nettoyage d'un éventuel ancien drapeau de session
    try { sessionStorage.removeItem('fxIntro'); } catch (_) {}

    // Onde au clic sur les boutons, créneaux et filtres (sur click pour ne jamais freiner le scroll tactile)
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.btn, .slot-btn:not(:disabled), .service-quick-pill, .gallery-filter-btn');
        if (!btn || reduced) return;
        const r = btn.getBoundingClientRect();
        const s = Math.max(r.width, r.height);
        const cx = e.clientX || (r.left + r.width / 2);
        const cy = e.clientY || (r.top + r.height / 2);
        const rip = document.createElement('span');
        rip.className = 'fx-ripple';
        rip.style.cssText = `width:${s}px;height:${s}px;left:${cx - r.left - s / 2}px;top:${cy - r.top - s / 2}px`;
        btn.appendChild(rip);
        setTimeout(() => rip.remove(), 650);
    });

    // Poussière dorée dans le hero (en pause hors écran ou onglet caché)
    const hero = document.querySelector('.hero');
    if (hero && !reduced) {
        const cv = document.createElement('canvas');
        cv.className = 'fx-dust';
        cv.setAttribute('aria-hidden', 'true');
        hero.prepend(cv);
        const ctx = cv.getContext('2d');
        const dpr = Math.min(devicePixelRatio || 1, 2);
        let W, H, parts = [], visible = true;
        const color = getComputedStyle(document.documentElement).getPropertyValue('--accent-gold-light').trim() || '#f3d27a';
        const resize = () => {
            W = hero.offsetWidth; H = hero.offsetHeight;
            cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const n = Math.round(Math.min(60, W / 20));
            parts = Array.from({ length: n }, () => ({
                x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.8 + .4,
                vy: -(Math.random() * .35 + .1), vx: (Math.random() - .5) * .2, a: Math.random() * Math.PI * 2
            }));
        };
        resize(); addEventListener('resize', resize, { passive: true });
        new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(hero);
        const loop = () => {
            if (visible && !document.hidden) {
                ctx.clearRect(0, 0, W, H);
                ctx.fillStyle = color;
                for (const p of parts) {
                    p.y += p.vy; p.x += p.vx + Math.sin(p.a += .01) * .15;
                    if (p.y < -5) { p.y = H + 5; p.x = Math.random() * W; }
                    ctx.globalAlpha = .25 + Math.sin(p.a * 2) * .2 + .2;
                    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
                }
            }
            requestAnimationFrame(loop);
        };
        loop();
    }

    // Barre de progression de scroll unifiée (CSS scroll-driven si supporté, sinon JS)
    const bar = document.createElement('div');
    bar.className = 'fx-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    const hasScrollTimeline = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('animation-timeline: scroll()');
    if (!hasScrollTimeline && !reduced) {
        let ticking = false;
        const updateBar = () => {
            const max = document.documentElement.scrollHeight - innerHeight;
            bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
            ticking = false;
        };
        addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(updateBar); } }, { passive: true });
        updateBar();
    }

    // Compteurs animés (entiers, décimaux et suffixes : 10+, 5k+, 4.8★)
    const counters = document.querySelectorAll('.stat-num');
    const animateCount = (el) => {
        const m = el.textContent.trim().match(/^(\d+(?:\.\d+)?)(.*)$/);
        if (!m || reduced) return;
        const target = parseFloat(m[1]);
        const decimals = m[1].includes('.') ? m[1].split('.')[1].length : 0;
        const suffix = m[2] || '';
        const dur = 1200, t0 = performance.now();
        const step = (t) => {
            const p = Math.min((t - t0) / dur, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            const val = target * eased;
            el.textContent = (decimals ? val.toFixed(decimals) : Math.round(val)) + suffix;
            if (p < 1) requestAnimationFrame(step);
            else el.textContent = m[1] + suffix;
        };
        requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) { animateCount(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.45 });
    counters.forEach(c => io.observe(c));

    if (reduced || !finePointer) return;

    // Micro-parallaxe souris dans le Hero (desktop uniquement)
    if (hero) {
        let hRaf = null;
        hero.addEventListener('pointermove', (e) => {
            if (hRaf) return;
            hRaf = requestAnimationFrame(() => {
                const r = hero.getBoundingClientRect();
                const nx = (e.clientX - r.left) / r.width - 0.5;
                const ny = (e.clientY - r.top) / r.height - 0.5;
                hero.style.setProperty('--hero-mx', `${(-nx * 14).toFixed(1)}px`);
                hero.style.setProperty('--hero-my', `${(-ny * 10).toFixed(1)}px`);
                hRaf = null;
            });
        }, { passive: true });
        hero.addEventListener('pointerleave', () => {
            hero.style.setProperty('--hero-mx', '0px');
            hero.style.setProperty('--hero-my', '0px');
        });
    }

    // Spot lumineux subtil sur les cartes de prestations & produits (sans inclinaison brusque)
    document.querySelectorAll('.service-card, .product-card').forEach(card => {
        card.addEventListener('pointermove', (e) => {
            const r = card.getBoundingClientRect();
            const x = ((e.clientX - r.left) / r.width) * 100;
            const y = ((e.clientY - r.top) / r.height) * 100;
            card.style.setProperty('--mx', `${x.toFixed(1)}%`);
            card.style.setProperty('--my', `${y.toFixed(1)}%`);
        }, { passive: true });
    });

    // Boutons magnétiques (hero & accents)
    document.querySelectorAll('.hero-btns .btn, .btn-accent').forEach(btn => {
        btn.addEventListener('pointermove', (e) => {
            const r = btn.getBoundingClientRect();
            const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
            btn.style.transform = `translate(${(dx * 0.16).toFixed(1)}px, ${(dy * 0.24).toFixed(1)}px)`;
        });
        btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
})();
