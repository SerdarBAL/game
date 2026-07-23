// ===== PARTICLE SYSTEM =====
class Particle {
    constructor(x, y, options = {}) {
        this.x = x;
        this.y = y;
        this.vx = options.vx || (Math.random() - 0.5) * 2;
        this.vy = options.vy || (Math.random() - 0.5) * 2;
        this.life = options.life || 60;
        this.maxLife = this.life;
        this.size = options.size || 2;
        this.color = options.color || '#ffd700';
        this.type = options.type || 'square'; // 'square', 'circle', 'heart', 'flower'
        this.gravity = options.gravity || 0;
        this.friction = options.friction || 0.98;
        this.fadeOut = options.fadeOut !== false;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity;
        this.vx *= this.friction;
        this.vy *= this.friction;
        this.life--;
    }

    draw(ctx) {
        const alpha = this.fadeOut ? (this.life / this.maxLife) : 1;
        if (alpha <= 0) return;

        ctx.globalAlpha = alpha;
        if (this.type === 'heart') {
            Sprites.drawHeart(ctx, this.x, this.y, this.size, this.color, false);
        } else if (this.type === 'flower') {
            Sprites.drawFlower(ctx, this.x, this.y, this.size, this.color);
        } else if (this.type === 'circle') {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.fillStyle = this.color;
            ctx.fillRect(this.x, this.y, this.size, this.size);
        }
        ctx.globalAlpha = 1;
    }

    isDead() {
        return this.life <= 0;
    }
}

class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    emit(x, y, count, options = {}) {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(x, y, {
                vx: (Math.random() - 0.5) * (options.spread || 4),
                vy: (Math.random() - 0.5) * (options.spread || 4) + (options.baseVy || 0),
                life: (options.life || 40) + Math.random() * 20,
                size: (options.size || 3) + Math.random() * 2,
                color: options.colors ? options.colors[Math.floor(Math.random() * options.colors.length)] : (options.color || '#ffd700'),
                type: options.type || 'square',
                gravity: options.gravity || 0,
                friction: options.friction || 0.98,
                fadeOut: options.fadeOut !== false,
            }));
        }
    }

    // Sparkle burst (for collect effects)
    sparkle(x, y) {
        this.emit(x, y, 12, {
            spread: 5,
            life: 30,
            size: 2,
            colors: ['#ffd700', '#ff6b9d', '#c44dff', '#fff'],
        });
    }

    // Color explosion (Scene 2 transition)
    colorExplosion(x, y) {
        this.emit(x, y, 60, {
            spread: 12,
            life: 80,
            size: 4,
            colors: ['#ff9dcf', '#a5d8ff', '#b5e8b5', '#ffe5a0', '#d4b3ff', '#ffb3b3'],
            type: 'circle',
            gravity: 0.02,
        });
    }

    // Floating hearts
    floatingHearts(x, y) {
        this.emit(x, y, 5, {
            spread: 2,
            baseVy: -1.5,
            life: 60,
            size: 6,
            colors: ['#ff6b9d', '#ff9dcf', '#c44dff'],
            type: 'heart',
            gravity: -0.01,
        });
    }

    // Flower bloom effect
    flowerBloom(x, y) {
        this.emit(x, y, 8, {
            spread: 6,
            life: 100,
            size: 5,
            colors: ['#ff9dcf', '#ffc0cb', '#d4b3ff', '#a5d8ff'],
            type: 'flower',
            gravity: 0.03,
            friction: 0.96,
        });
    }

    update() {
        this.particles = this.particles.filter(p => {
            p.update();
            return !p.isDead();
        });
    }

    draw(ctx) {
        this.particles.forEach(p => p.draw(ctx));
    }

    clear() {
        this.particles = [];
    }
}

const particles = new ParticleSystem();
