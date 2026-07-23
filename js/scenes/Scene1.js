// ===== SCENE 1: THE MONOCHROME WEB (Substack) =====
class Scene1 {
    constructor(game) {
        this.game = game;
        this.frame = 0;

        // Player state
        this.player = {
            x: 80, y: 300,
            vx: 0, vy: 0,
            width: 32, height: 48,
            onGround: false,
            direction: 1,
            walkFrame: 0,
        };

        // Platforms (article sheets)
        this.platforms = [
            { x: 0, y: 420, w: 300, h: 30, text: 'blog yazısı...' },
            { x: 250, y: 360, w: 180, h: 24, text: 'düşünceler...' },
            { x: 480, y: 320, w: 200, h: 24, text: 'hikaye...' },
            { x: 400, y: 250, w: 160, h: 24, text: 'anılar...' },
            { x: 600, y: 200, w: 160, h: 24, text: 'şiirler...' },
            { x: 750, y: 280, w: 180, h: 24, text: 'denemeler...' },
            { x: 900, y: 350, w: 200, h: 28, text: 'yazılar...' },
            { x: 1050, y: 280, w: 160, h: 24, text: 'mektuplar...' },
            { x: 1200, y: 200, w: 180, h: 24, text: '' },
        ];

        // Scroll (Yağmur's poem)
        this.scroll = { x: 1250, y: 150, collected: false };

        // Yağmur position (on a high ledge)
        this.yagmurPos = { x: 1500, y: 100 };
        this.yagmurPlatform = { x: 1420, y: 160, w: 200, h: 28, text: '' };

        // Paper plane state
        this.paperPlane = {
            active: false,
            x: 0, y: 0,
            vx: 0, vy: 0,
            launched: false,
            hit: false,
        };

        // State machine
        this.state = 'playing'; // 'playing', 'poem', 'aiming', 'flying', 'hit', 'transition'
        this.poemShown = false;
        this.poemText = '';
        this.loading = false;

        // Camera
        this.camera = { x: 0, y: 0 };

        // Stars background
        this.stars = [];
        for (let i = 0; i < 60; i++) {
            this.stars.push({
                x: Math.random() * 2000,
                y: Math.random() * 500,
                size: 1 + Math.random() * 2,
                twinkle: Math.random() * Math.PI * 2,
            });
        }

        // Floating text particles
        this.floatingTexts = [];
        for (let i = 0; i < 15; i++) {
            this.floatingTexts.push({
                x: 200 + Math.random() * 1400,
                y: Math.random() * 400,
                char: ['a', 'b', 'c', 'ş', 'ğ', 'ü', 'ö', 'ı', '.', ',', '...'][Math.floor(Math.random() * 11)],
                speed: 0.2 + Math.random() * 0.5,
                alpha: 0.1 + Math.random() * 0.2,
            });
        }

        // Light beam source
        this.lightX = 1300;
        this.lightY = 50;

        // Transition
        this.transitionAlpha = 0;

        // Hint
        this.showHint = true;
        this.hintTimer = 180;

        audio.startMusic('scene1');
    }

    update(keys) {
        this.frame++;

        if (this.state === 'transition') {
            this.transitionAlpha += 0.015;
            if (this.transitionAlpha >= 1) {
                this.game.switchScene('scene2');
            }
            return;
        }

        if (this.state === 'poem' || this.state === 'hit') {
            if (keys.space && !keys.spacePrev) {
                if (this.state === 'poem') {
                    document.getElementById('poem-box').classList.remove('active');
                    this.state = 'aiming';
                } else if (this.state === 'hit') {
                    this.state = 'transition';
                }
            }
            return;
        }

        // Hint timer
        if (this.showHint) {
            this.hintTimer--;
            if (this.hintTimer <= 0) this.showHint = false;
        }

        if (this.state === 'aiming' || this.state === 'flying') {
            this.updatePaperPlane(keys);
            return;
        }

        // Player movement
        const speed = 3.5;
        const gravity = 0.5;
        const jumpForce = -10;

        if (keys.left) {
            this.player.vx = -speed;
            this.player.direction = -1;
            this.player.walkFrame += 0.15;
        } else if (keys.right) {
            this.player.vx = speed;
            this.player.direction = 1;
            this.player.walkFrame += 0.15;
        } else {
            this.player.vx = 0;
            this.player.walkFrame = 0;
        }

        if (keys.space && this.player.onGround) {
            this.player.vy = jumpForce;
            this.player.onGround = false;
            audio.playJump();
        }

        // Physics
        this.player.vy += gravity;
        this.player.x += this.player.vx;
        this.player.y += this.player.vy;

        // Platform collision
        this.player.onGround = false;
        const allPlatforms = [...this.platforms, this.yagmurPlatform];
        for (const p of allPlatforms) {
            if (this.player.x + this.player.width > p.x &&
                this.player.x < p.x + p.w &&
                this.player.y + this.player.height > p.y &&
                this.player.y + this.player.height < p.y + p.h + 10 &&
                this.player.vy >= 0) {
                this.player.y = p.y - this.player.height;
                this.player.vy = 0;
                this.player.onGround = true;
            }
        }

        // Floor
        if (this.player.y > 460) {
            this.player.y = 300;
            this.player.x = 80;
            this.player.vy = 0;
        }

        // Scroll interaction
        if (!this.scroll.collected && keys.interact) {
            const dx = this.player.x - this.scroll.x;
            const dy = this.player.y - this.scroll.y;
            if (Math.abs(dx) < 60 && Math.abs(dy) < 60) {
                this.interactWithScroll();
            }
        }

        // Camera follow
        const targetCamX = this.player.x - this.game.width / 3;
        this.camera.x += (targetCamX - this.camera.x) * 0.08;
        this.camera.x = Math.max(0, Math.min(this.camera.x, 1200));

        // Floating text particles
        this.floatingTexts.forEach(t => {
            t.y -= t.speed;
            if (t.y < -20) {
                t.y = 500;
                t.x = 200 + Math.random() * 1400;
            }
        });

        particles.update();
    }

    async interactWithScroll() {
        this.scroll.collected = true;
        this.state = 'poem';
        this.loading = true;
        audio.playInteract();

        particles.sparkle(this.scroll.x + 16, this.scroll.y + 12);

        // Show poem box
        const poemBox = document.getElementById('poem-box');
        const poemText = poemBox.querySelector('.poem-text');
        poemText.textContent = 'Şiir okunuyor...';
        poemBox.classList.add('active');

        // Generate poem
        this.poemText = await gemini.generatePoem();
        poemText.textContent = this.poemText;
        this.loading = false;
    }

    updatePaperPlane(keys) {
        if (this.state === 'aiming') {
            // Show aiming UI, launch on space
            if (keys.space && !keys.spacePrev) {
                this.paperPlane.active = true;
                this.paperPlane.x = this.player.x + 16;
                this.paperPlane.y = this.player.y + 10;

                const dx = this.yagmurPos.x - this.paperPlane.x;
                const dy = this.yagmurPos.y - this.paperPlane.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                this.paperPlane.vx = (dx / dist) * 6;
                this.paperPlane.vy = (dy / dist) * 6;
                this.paperPlane.launched = true;
                this.state = 'flying';
                audio.playPaperPlane();
            }
            return;
        }

        // Flying state
        if (this.paperPlane.launched) {
            this.paperPlane.x += this.paperPlane.vx;
            this.paperPlane.y += this.paperPlane.vy;

            // Sparkle trail
            if (this.frame % 3 === 0) {
                particles.emit(this.paperPlane.x, this.paperPlane.y, 1, {
                    spread: 1,
                    life: 20,
                    size: 2,
                    colors: ['#ffd700', '#fff'],
                });
            }

            // Check hit
            const dx = this.paperPlane.x - this.yagmurPos.x;
            const dy = this.paperPlane.y - this.yagmurPos.y;
            if (Math.sqrt(dx * dx + dy * dy) < 50) {
                this.paperPlane.hit = true;
                this.paperPlane.launched = false;
                this.state = 'hit';
                audio.playExplosion();
                particles.colorExplosion(this.yagmurPos.x, this.yagmurPos.y);
                particles.floatingHearts(this.yagmurPos.x, this.yagmurPos.y);

                // Show dialogue
                this.game.showDialogue('Yağmur', '💌 Mesajını aldım... Kalbim hızla atmaya başladı!');
            }
        }

        particles.update();
    }

    draw(ctx) {
        const W = this.game.width;
        const H = this.game.height;
        const cx = this.camera.x;

        // === BACKGROUND (Monochrome gradient) ===
        const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
        bgGrad.addColorStop(0, '#15131a');
        bgGrad.addColorStop(0.5, '#1a1825');
        bgGrad.addColorStop(1, '#201e2a');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        // Stars
        this.stars.forEach(s => {
            const alpha = 0.3 + Math.sin(this.frame * 0.03 + s.twinkle) * 0.3;
            Sprites.drawStar(ctx, s.x - cx * 0.3, s.y, s.size, alpha);
        });

        // Floating text chars
        ctx.font = '12px "Press Start 2P"';
        this.floatingTexts.forEach(t => {
            ctx.fillStyle = `rgba(100, 90, 120, ${t.alpha})`;
            ctx.fillText(t.char, t.x - cx * 0.5, t.y);
        });

        // Light beam from upper right
        if (!this.scroll.collected) {
            const lightGrad = ctx.createRadialGradient(
                this.lightX - cx, this.lightY, 10,
                this.lightX - cx, this.lightY, 300
            );
            lightGrad.addColorStop(0, 'rgba(255, 215, 100, 0.15)');
            lightGrad.addColorStop(0.5, 'rgba(255, 215, 100, 0.05)');
            lightGrad.addColorStop(1, 'rgba(255, 215, 100, 0)');
            ctx.fillStyle = lightGrad;
            ctx.fillRect(0, 0, W, H);
        }

        // === PLATFORMS ===
        const allPlatforms = [...this.platforms, this.yagmurPlatform];
        allPlatforms.forEach(p => {
            const px = p.x - cx;
            if (px > -p.w && px < W + p.w) {
                // Paper/article look
                ctx.fillStyle = '#2a2838';
                ctx.fillRect(px, p.y, p.w, p.h);
                // Border
                ctx.strokeStyle = '#3d3a4a';
                ctx.lineWidth = 1;
                ctx.strokeRect(px + 0.5, p.y + 0.5, p.w - 1, p.h - 1);
                // Text on platform
                if (p.text) {
                    ctx.fillStyle = '#4a4660';
                    ctx.font = '8px "Press Start 2P"';
                    ctx.fillText(p.text, px + 8, p.y + 16);
                }
                // Subtle paper lines
                ctx.fillStyle = '#353348';
                for (let i = 0; i < 3; i++) {
                    ctx.fillRect(px + 6, p.y + 4 + i * 6, p.w - 12, 1);
                }
            }
        });

        // === SCROLL ===
        if (!this.scroll.collected) {
            Sprites.drawScroll(ctx, this.scroll.x - cx, this.scroll.y, this.frame);

            // Interaction hint
            const dist = Math.sqrt(
                Math.pow(this.player.x - this.scroll.x, 2) +
                Math.pow(this.player.y - this.scroll.y, 2)
            );
            if (dist < 80) {
                ctx.fillStyle = 'rgba(255, 215, 0, 0.8)';
                ctx.font = '10px "Press Start 2P"';
                ctx.textAlign = 'center';
                ctx.fillText('E: Oku', this.scroll.x - cx + 16, this.scroll.y - 15);
                ctx.textAlign = 'left';
            }
        }

        // === YAĞMUR (on ledge) ===
        Sprites.drawYagmur(ctx, this.yagmurPos.x - cx, this.yagmurPos.y, this.frame, 2.5);

        // === SERDAR (player) ===
        Sprites.drawSerdar(ctx, this.player.x - cx, this.player.y,
            Math.floor(this.player.walkFrame) * 2, this.player.direction);

        // === PAPER PLANE ===
        if (this.paperPlane.active && this.paperPlane.launched) {
            const angle = Math.atan2(this.paperPlane.vy, this.paperPlane.vx);
            Sprites.drawPaperPlane(ctx, this.paperPlane.x - cx, this.paperPlane.y, angle, 2.5);
        }

        // === AIMING UI ===
        if (this.state === 'aiming') {
            // Dotted line from player to Yağmur
            ctx.setLineDash([6, 6]);
            ctx.strokeStyle = 'rgba(255, 215, 0, 0.5)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(this.player.x - cx + 16, this.player.y + 10);
            ctx.lineTo(this.yagmurPos.x - cx + 16, this.yagmurPos.y + 20);
            ctx.stroke();
            ctx.setLineDash([]);

            // Instruction
            ctx.fillStyle = '#ffd700';
            ctx.font = '11px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.fillText('✉️ Space: Kağıt Uçağı Gönder!', W / 2, 50);
            ctx.textAlign = 'left';
        }

        // Particles
        particles.draw(ctx);

        // === HINT ===
        if (this.showHint && this.state === 'playing') {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.font = '10px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.fillText('🎮 Ok tuşları ile hareket et, Space ile zıpla', W / 2, 30);
            ctx.fillText('➡️ Işığın kaynağını bul...', W / 2, 50);
            ctx.textAlign = 'left';
        }

        // === GREY FILTER (monochrome effect) ===
        if (!this.scroll.collected) {
            ctx.fillStyle = 'rgba(20, 18, 30, 0.15)';
            ctx.fillRect(0, 0, W, H);
        }

        // === TRANSITION ===
        if (this.state === 'transition') {
            ctx.fillStyle = `rgba(255, 255, 255, ${this.transitionAlpha})`;
            ctx.fillRect(0, 0, W, H);
        }
    }
}
