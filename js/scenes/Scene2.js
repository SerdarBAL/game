// ===== SCENE 2: THE CONNECTION =====
class Scene2 {
    constructor(game) {
        this.game = game;
        this.frame = 0;

        // State
        this.state = 'colorBurst'; // 'colorBurst', 'bridge', 'walking', 'dialogue', 'transition'
        this.colorBurstTimer = 0;
        this.colorBurstDone = false;
        this.saturation = 0; // 0 to 1

        // Bridge
        this.bridgeProgress = 0; // 0 to 1
        this.bridgeX = 400;
        this.bridgeY = 300;
        this.bridgeWidth = 300;

        // Characters walking toward each other
        this.serdarX = 200;
        this.serdarTargetX = 480;
        this.yagmurX = 800;
        this.yagmurTargetX = 560;
        this.charY = 252;
        this.walkFrame = 0;

        // Platforms (same as scene 1 but colorful)
        this.platforms = [
            { x: 0, y: 300, w: 350, h: 24 },
            { x: 350, y: 300, w: 400, h: 24 },  // bridge area
            { x: 700, y: 300, w: 350, h: 24 },
        ];

        // Flowers that bloom
        this.flowers = [];
        this.flowerSpawnTimer = 0;

        // Dialogue
        this.dialogueShown = false;
        this.dialogueText = '';
        this.dialogueLoading = false;

        // Stars / background
        this.stars = [];
        for (let i = 0; i < 40; i++) {
            this.stars.push({
                x: Math.random() * 1100,
                y: Math.random() * 250,
                size: 1 + Math.random() * 2,
                twinkle: Math.random() * Math.PI * 2,
            });
        }

        // Transition
        this.transitionAlpha = 0;

        // Start dramatic color burst
        setTimeout(() => {
            audio.playExplosion();
            particles.colorExplosion(this.game.width / 2, this.game.height / 2);
        }, 300);

        audio.startMusic('scene2');
    }

    update(keys) {
        this.frame++;
        particles.update();

        switch (this.state) {
            case 'colorBurst':
                this.colorBurstTimer++;
                this.saturation = Math.min(1, this.colorBurstTimer / 120);

                // Spawn flowers during burst
                if (this.frame % 8 === 0 && this.flowers.length < 25) {
                    this.flowers.push({
                        x: Math.random() * this.game.width,
                        y: 270 + Math.random() * 26,
                        size: 3 + Math.random() * 4,
                        color: ['#ff9dcf', '#ffc0cb', '#d4b3ff', '#a5d8ff', '#ffe5a0'][Math.floor(Math.random() * 5)],
                        scale: 0,
                    });
                }

                // Animate flower growth
                this.flowers.forEach(f => {
                    f.scale = Math.min(1, f.scale + 0.02);
                });

                if (this.colorBurstTimer > 150) {
                    this.state = 'bridge';
                }
                break;

            case 'bridge':
                this.bridgeProgress = Math.min(1, this.bridgeProgress + 0.015);
                if (this.bridgeProgress >= 1) {
                    this.state = 'walking';
                }
                break;

            case 'walking':
                this.walkFrame += 0.15;
                const walkSpeed = 1.5;

                if (this.serdarX < this.serdarTargetX) {
                    this.serdarX += walkSpeed;
                }
                if (this.yagmurX > this.yagmurTargetX) {
                    this.yagmurX -= walkSpeed;
                }

                // Sparkle trail while walking
                if (this.frame % 6 === 0) {
                    particles.emit(this.serdarX + 16, this.charY + 40, 1, {
                        spread: 1, life: 20, size: 2,
                        colors: ['#ffd700', '#ff6b9d'],
                    });
                    particles.emit(this.yagmurX + 16, this.charY + 40, 1, {
                        spread: 1, life: 20, size: 2,
                        colors: ['#c44dff', '#ffd700'],
                    });
                }

                if (Math.abs(this.serdarX - this.serdarTargetX) < 5 &&
                    Math.abs(this.yagmurX - this.yagmurTargetX) < 5) {
                    this.state = 'dialogue';
                    particles.floatingHearts(this.game.width / 2, this.charY);
                    this.startDialogue();
                }
                break;

            case 'dialogue':
                if (keys.space && !keys.spacePrev && this.dialogueShown && !this.dialogueLoading) {
                    this.game.hideDialogue();
                    this.state = 'transition';
                }
                // Continuous heart particles
                if (this.frame % 30 === 0) {
                    particles.floatingHearts(this.game.width / 2, this.charY);
                }
                break;

            case 'transition':
                this.transitionAlpha += 0.012;
                if (this.transitionAlpha >= 1) {
                    this.game.switchScene('scene2_5');
                }
                break;
        }
    }

    async startDialogue() {
        this.dialogueLoading = true;
        this.game.showDialogue('Yağmur', '...');

        const text = await gemini.generateDialogue();
        this.dialogueText = text;
        this.game.showDialogue('Yağmur 💜', text);
        this.dialogueShown = true;
        this.dialogueLoading = false;
    }

    draw(ctx) {
        const W = this.game.width;
        const H = this.game.height;

        // === BACKGROUND ===
        // Gradient sky - transitions from grey to colorful
        const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
        if (this.saturation < 1) {
            const r = Math.floor(20 + 30 * this.saturation);
            const g = Math.floor(18 + 15 * this.saturation);
            const b = Math.floor(30 + 40 * this.saturation);
            bgGrad.addColorStop(0, `rgb(${r}, ${g}, ${b})`);
            bgGrad.addColorStop(0.5, `rgb(${r + 15}, ${g + 10}, ${b + 20})`);
            bgGrad.addColorStop(1, `rgb(${r + 10}, ${g + 5}, ${b + 15})`);
        } else {
            bgGrad.addColorStop(0, '#1a0f2e');
            bgGrad.addColorStop(0.4, '#2d1b4e');
            bgGrad.addColorStop(1, '#1e1235');
        }
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        // Stars
        this.stars.forEach(s => {
            const alpha = (0.3 + Math.sin(this.frame * 0.03 + s.twinkle) * 0.3) * this.saturation;
            Sprites.drawStar(ctx, s.x, s.y, s.size, alpha);
        });

        // Warm background particles when colorful
        if (this.saturation > 0.5) {
            for (let i = 0; i < 5; i++) {
                const px = (this.frame * 0.3 + i * 200) % W;
                const py = 100 + Math.sin(this.frame * 0.01 + i) * 50;
                ctx.fillStyle = `rgba(255, 200, 150, ${0.05 * this.saturation})`;
                ctx.beginPath();
                ctx.arc(px, py, 30 + Math.sin(this.frame * 0.02 + i) * 10, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // === PLATFORMS ===
        this.platforms.forEach((p, idx) => {
            const hue = this.saturation > 0.5 ? [0, 0, 0][idx] : 0;
            const lightness = 15 + 10 * this.saturation;
            ctx.fillStyle = this.saturation > 0.5
                ? `hsl(${270 + idx * 20}, ${30 * this.saturation}%, ${lightness}%)`
                : `rgb(${40}, ${38}, ${48})`;
            ctx.fillRect(p.x, p.y, p.w, p.h);

            // Platform top highlight
            ctx.fillStyle = this.saturation > 0.5
                ? `rgba(200, 140, 255, ${0.3 * this.saturation})`
                : 'rgba(60, 58, 70, 0.5)';
            ctx.fillRect(p.x, p.y, p.w, 3);
        });

        // === BRIDGE ===
        if (this.state !== 'colorBurst') {
            const bw = this.bridgeWidth * this.bridgeProgress;
            const bx = this.bridgeX + (this.bridgeWidth - bw) / 2;

            // Bridge glow
            ctx.fillStyle = `rgba(255, 215, 100, ${0.15 * this.bridgeProgress})`;
            ctx.fillRect(bx - 10, this.bridgeY - 10, bw + 20, 44);

            // Bridge
            ctx.fillStyle = '#8b6914';
            ctx.fillRect(bx, this.bridgeY, bw, 24);
            // Bridge planks
            ctx.fillStyle = '#a07d28';
            const plankCount = Math.floor(bw / 20);
            for (let i = 0; i < plankCount; i++) {
                ctx.fillRect(bx + i * 20, this.bridgeY + 2, 18, 20);
            }
            // Bridge rails
            ctx.fillStyle = '#6b4c0a';
            ctx.fillRect(bx, this.bridgeY - 2, bw, 3);
        }

        // === FLOWERS ===
        this.flowers.forEach(f => {
            if (f.scale > 0) {
                ctx.save();
                ctx.translate(f.x, f.y);
                ctx.scale(f.scale, f.scale);
                Sprites.drawFlower(ctx, 0, 0, f.size, f.color);
                ctx.restore();
            }
        });

        // === CHARACTERS ===
        // Serdar
        Sprites.drawSerdar(ctx, this.serdarX, this.charY,
            Math.floor(this.walkFrame) * 2, 1, 2.5);

        // Yağmur
        Sprites.drawYagmur(ctx, this.yagmurX, this.charY, this.frame, 2.5, this.saturation);

        // Heart between them when close
        if (this.state === 'dialogue' || this.state === 'transition') {
            const heartX = (this.serdarX + this.yagmurX) / 2 + 16;
            const heartY = this.charY - 20 + Math.sin(this.frame * 0.05) * 5;
            Sprites.drawHeart(ctx, heartX, heartY, 10 + Math.sin(this.frame * 0.08) * 2, '#ff6b9d');
        }

        // Particles
        particles.draw(ctx);

        // === TRANSITION ===
        if (this.state === 'transition') {
            ctx.fillStyle = `rgba(255, 255, 255, ${this.transitionAlpha})`;
            ctx.fillRect(0, 0, W, H);
        }
    }
}
