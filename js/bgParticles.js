/**
 * IGNITE — Particle Network Background
 * Interactive canvas layer: glowing nodes + connecting lines.
 * Theme changes colour palette; burst() attracts particles to a point.
 */

const THEMES = {
    default:  { a:[157,124,54],  b:[199,178,132], c:[166,137,77]  },
    home:     { a:[157,124,54],  b:[199,178,132], c:[166,137,77]  },
    culture:  { a:[166,137,77],  b:[157,124,54],  c:[199,178,132] },
    timeline: { a:[138,101,32],  b:[157,124,54],  c:[166,137,77]  },
    games:    { a:[166,137,77],  b:[157,124,54],  c:[143,116,45]  },
    xo:       { a:[157,124,54],  b:[166,137,77],  c:[138,101,32]  },
};

class ParticleSystem {
    constructor() {
        this.canvas = document.getElementById('ig-canvas');
        if (!this.canvas) return;
        this.ctx   = this.canvas.getContext('2d');
        this.W     = 0;
        this.H     = 0;
        this.pts   = [];
        this.mouse = { x: -9999, y: -9999 };
        this.focus = null;           // { x, y, until }
        this.theme = 'default';

        this._resize();
        this._populate();
        this._loop();

        window.addEventListener('resize', () => {
            this._resize();
            this._populate();
        });

        document.addEventListener('mousemove', e => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });
    }

    /* ── Public API ───────────────────────────── */

    setTheme(name) {
        if (this.theme === name) return;
        this.theme = name in THEMES ? name : 'default';
        const cols = this._colors();
        this.pts.forEach((p, i) => {
            const [r, g, b] = cols[i % 3];
            p.tr = r; p.tg = g; p.tb = b;   // target colour (lerped in _loop)
        });
    }

    burst(x, y) {
        this.focus = { x, y, until: Date.now() + 1600 };
    }

    /* ── Private ──────────────────────────────── */

    _colors() {
        const t = THEMES[this.theme] || THEMES.default;
        return [t.a, t.b, t.c];
    }

    _resize() {
        this.W = this.canvas.width  = window.innerWidth;
        this.H = this.canvas.height = window.innerHeight;
    }

    _populate() {
        const n = Math.max(120, Math.min(200, Math.floor(this.W * this.H / 5500)));
        const cols = this._colors();
        this.pts = Array.from({ length: n }, (_, i) => {
            const [r, g, b] = cols[i % 3];
            return {
                x: Math.random() * this.W,
                y: Math.random() * this.H,
                vx: (Math.random() - 0.5) * 0.55,
                vy: (Math.random() - 0.5) * 0.55,
                r:  Math.random() * 1.8 + 1.2,
                cr: r, cg: g, cb: b,    // current colour
                tr: r, tg: g, tb: b,    // target colour
                alpha: Math.random() * 0.45 + 0.3,
            };
        });
    }

    _loop() {
        const { ctx, pts } = this;
        const W = this.W, H = this.H;
        const MAX_D = 180;
        const now   = Date.now();

        ctx.clearRect(0, 0, W, H);

        const focusOn = this.focus && now < this.focus.until;

        for (let i = 0; i < pts.length; i++) {
            const p = pts[i];

            /* ── Lerp colour toward target ── */
            p.cr += (p.tr - p.cr) * 0.012;
            p.cg += (p.tg - p.cg) * 0.012;
            p.cb += (p.tb - p.cb) * 0.012;

            /* ── Card focus: attract ── */
            if (focusOn) {
                const dx = this.focus.x - p.x;
                const dy = this.focus.y - p.y;
                const d  = Math.sqrt(dx*dx + dy*dy) || 1;
                if (d < 480) {
                    p.vx += (dx / d) * 0.06;
                    p.vy += (dy / d) * 0.06;
                }
            }

            /* ── Mouse: gentle repel ── */
            const mdx = this.mouse.x - p.x;
            const mdy = this.mouse.y - p.y;
            const md  = Math.sqrt(mdx*mdx + mdy*mdy) || 1;
            if (md < 110) {
                p.vx -= (mdx / md) * 0.032;
                p.vy -= (mdy / md) * 0.032;
            }

            /* ── Dampen + speed cap ── */
            p.vx *= 0.974;
            p.vy *= 0.974;
            const spd = Math.sqrt(p.vx*p.vx + p.vy*p.vy);
            if (spd > 1.5)  { p.vx *= 1.5/spd; p.vy *= 1.5/spd; }
            if (spd < 0.06 && !focusOn) {
                p.vx += (Math.random() - 0.5) * 0.1;
                p.vy += (Math.random() - 0.5) * 0.1;
            }

            p.x += p.vx;
            p.y += p.vy;

            /* ── Wrap edges ── */
            if (p.x < 0)  p.x += W;
            if (p.x > W)  p.x -= W;
            if (p.y < 0)  p.y += H;
            if (p.y > H)  p.y -= H;

            /* ── Connection lines ── */
            for (let j = i + 1; j < pts.length; j++) {
                const q  = pts[j];
                const dx = p.x - q.x;
                const dy = p.y - q.y;
                const d  = Math.sqrt(dx*dx + dy*dy);
                if (d < MAX_D) {
                    const a  = (1 - d / MAX_D) * 0.24;
                    const gr = ctx.createLinearGradient(p.x, p.y, q.x, q.y);
                    gr.addColorStop(0, `rgba(${p.cr|0},${p.cg|0},${p.cb|0},${a})`);
                    gr.addColorStop(1, `rgba(${q.cr|0},${q.cg|0},${q.cb|0},${a})`);
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(q.x, q.y);
                    ctx.strokeStyle = gr;
                    ctx.lineWidth   = 0.75;
                    ctx.stroke();
                }
            }

            /* ── Dot glow ── */
            const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
            grd.addColorStop(0,   `rgba(${p.cr|0},${p.cg|0},${p.cb|0},0.14)`);
            grd.addColorStop(1,   `rgba(${p.cr|0},${p.cg|0},${p.cb|0},0)`);
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2);
            ctx.fillStyle = grd;
            ctx.fill();

            /* ── Dot core ── */
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${p.cr|0},${p.cg|0},${p.cb|0},${p.alpha})`;
            ctx.fill();
        }

        requestAnimationFrame(() => this._loop());
    }
}

const particleSystem = new ParticleSystem();
export default particleSystem;
