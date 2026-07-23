// ===== SCENE 2.9: LA TOUR EIFFEL — THE KISS =====
class Scene2_9 {
    constructor(game) {
        this.game = game;
        this.frame = 0;

        // States: 'arrival', 'walking', 'kiss_prompt', 'kissing', 'floating'
        this.state = 'arrival';
        this.arrivalTimer = 0;
        this.walkTimer = 0;
        this.kissTimer = 0;
        this.floatTimer = 0;

        // Couple position
        this.coupleX = 100;
        this.coupleY = 380;
        this.coupleTargetX = this.game.width / 2 - 30;

        // Ground
        this.groundY = 420;

        // Paris buildings for background
        this.buildings = [];
        for (let i = 0; i < 20; i++) {
            this.buildings.push({
                x: i * 60 - 100,
                h: 40 + Math.random() * 80,
                w: 40 + Math.random() * 20,
                color: `hsl(${240 + Math.random() * 40}, ${20 + Math.random() * 20}%, ${15 + Math.random() * 15}%)`,
            });
        }

        // Stars
        this.stars = [];
        for (let i = 0; i < 60; i++) {
            this.stars.push({
                x: Math.random() * this.game.width,
                y: Math.random() * 200,
                size: 1 + Math.random(),
                twinkle: Math.random() * Math.PI * 2,
            });
        }

        // Float elements (for final transition)
        this.floatElements = [];

        // Transition
        this.transitionAlpha = 1;
        this.fadeIn = true;
        this.fadeOut = false;
        this.fadeOutAlpha = 0;

        // Kiss zoom
        this.kissBG_alpha = 0;
        this.kissZoom = 1;

        audio.startMusic('scene2_9');
    }

    update(keys) {
        this.frame++;
        particles.update();

        // Fade in
        if (this.fadeIn) {
            this.transitionAlpha -= 0.02;
            if (this.transitionAlpha <= 0) {
                this.transitionAlpha = 0;
                this.fadeIn = false;
            }
        }

        // Fade out to scene 3
        if (this.fadeOut) {
            this.fadeOutAlpha += 0.012;
            if (this.fadeOutAlpha >= 1) {
                this.game.switchScene('scene2_9b');
            }
            return;
        }

        switch (this.state) {
            case 'arrival':
                this.updateArrival(keys);
                break;
            case 'walking':
                this.updateWalking(keys);
                break;
            case 'kiss_prompt':
                this.updateKissPrompt(keys);
                break;
            case 'kissing':
                this.updateKissing(keys);
                break;
            case 'floating':
                this.updateFloating(keys);
                break;
        }
    }

    updateArrival(keys) {
        this.arrivalTimer++;

        if (this.arrivalTimer === 1) {
            this.game.showDialogue('✨', 'Paris\'tesin... Eyfel Kulesi önünde gün batımı. 🌅🗼');
        }

        if (keys.space && !keys.spacePrev && this.arrivalTimer > 60) {
            this.game.hideDialogue();
            this.state = 'walking';
            this.walkTimer = 0;
        }
    }

    updateWalking(keys) {
        this.walkTimer++;

        // Walk couple to center
        const dx = this.coupleTargetX - this.coupleX;
        if (Math.abs(dx) > 2) {
            this.coupleX += dx * 0.02;
        } else {
            this.coupleX = this.coupleTargetX;
            if (this.walkTimer > 60) {
                this.state = 'kiss_prompt';
                this.game.showDialogue('💜', 'Space: Öp 💋');
            }
        }
    }

    updateKissPrompt(keys) {
        // Continuous hearts
        if (this.frame % 50 === 0) {
            particles.floatingHearts(this.coupleX + 30, this.coupleY - 30);
        }

        if (keys.space && !keys.spacePrev) {
            this.game.hideDialogue();
            this.state = 'kissing';
            this.kissTimer = 0;
            audio.playKiss();
        }
    }

    updateKissing(keys) {
        this.kissTimer++;

        // Zoom in effect
        if (this.kissTimer < 60) {
            this.kissBG_alpha = Math.min(0.7, this.kissTimer / 60 * 0.7);
            this.kissZoom = 1 + this.kissTimer / 60 * 2;
        }

        // Sparkles everywhere
        if (this.kissTimer % 5 === 0) {
            particles.sparkle(
                this.game.width / 2 + (Math.random() - 0.5) * 200,
                this.game.height / 2 + (Math.random() - 0.5) * 100
            );
        }

        // Hearts
        if (this.kissTimer % 20 === 0) {
            particles.floatingHearts(
                this.game.width / 2 + (Math.random() - 0.5) * 100,
                this.game.height / 2 - 50
            );
        }

        if (this.kissTimer === 60) {
            this.game.showDialogue('💕', 'Dünyanın en güzel anı... Seni seviyorum, Yağmur.');
        }

        if (this.kissTimer > 150) {
            this.game.hideDialogue();
            this.state = 'floating';
            this.floatTimer = 0;
            // Start the main theme!
            audio.stopMusic();
            audio.startBgMusic();
            // Create float elements
            this.createFloatElements();
        }
    }

    createFloatElements() {
        // Ground chunks that will float up
        for (let i = 0; i < 15; i++) {
            this.floatElements.push({
                x: Math.random() * this.game.width,
                y: this.groundY + Math.random() * 50,
                w: 20 + Math.random() * 40,
                h: 10 + Math.random() * 20,
                vy: -0.3 - Math.random() * 0.5,
                rotation: 0,
                rotSpeed: (Math.random() - 0.5) * 0.02,
                color: ['#3d8a50', '#4a3830', '#6b5030', '#3a2820'][Math.floor(Math.random() * 4)],
            });
        }
    }

    updateFloating(keys) {
        this.floatTimer++;

        // Float ground elements
        this.floatElements.forEach(el => {
            el.y += el.vy;
            el.vy -= 0.003; // accelerate upward
            el.rotation += el.rotSpeed;
        });

        // Ground rises
        this.groundY += 0.3;

        // Couple floats up
        if (this.floatTimer > 30) {
            this.coupleY -= 0.5;
        }

        // Continuous sparkles
        if (this.floatTimer % 3 === 0) {
            particles.emit(
                this.coupleX + 30 + (Math.random() - 0.5) * 40,
                this.coupleY + 50,
                1, {
                spread: 2,
                baseVy: 1,
                life: 25,
                size: 2,
                colors: ['#ffd700', '#ff6b9d', '#c44dff'],
                gravity: 0.02,
            });
        }

        if (this.floatTimer === 1) {
            this.game.showDialogue('✨', 'Yer çekimi kayboluyor... Birlikte yüzüyorsunuz! 🌌');
        }

        // Transition to Scene 3
        if (this.floatTimer > 180) {
            this.game.hideDialogue();
            this.fadeOut = true;
        }
    }

    draw(ctx) {
        const W = this.game.width;
        const H = this.game.height;

        // === SUNSET SKY ===
        Sprites.drawSunset(ctx, 0, 0, W, H);

        // === STARS (appearing at top) ===
        this.stars.forEach(s => {
            const alpha = 0.3 + Math.sin(this.frame * 0.02 + s.twinkle) * 0.4;
            Sprites.drawStar(ctx, s.x, s.y, s.size, alpha);
        });

        // === PARIS BUILDINGS SILHOUETTE ===
        this.buildings.forEach(b => {
            ctx.fillStyle = b.color;
            ctx.fillRect(b.x, this.groundY - b.h, b.w, b.h);
            // Windows
            ctx.fillStyle = 'rgba(255, 220, 100, 0.5)';
            for (let wy = 10; wy < b.h - 10; wy += 12) {
                for (let wx = 5; wx < b.w - 5; wx += 10) {
                    if (Math.sin(b.x + wx + wy) > -0.3) {
                        ctx.fillRect(b.x + wx, this.groundY - b.h + wy, 5, 7);
                    }
                }
            }
        });

        // === EIFFEL TOWER ===
        Sprites.drawEiffelTower(ctx, W / 2, this.groundY, 1.2, this.frame);

        // === GROUND ===
        const groundGrad = ctx.createLinearGradient(0, this.groundY, 0, H);
        groundGrad.addColorStop(0, '#3d8a50');
        groundGrad.addColorStop(1, '#2a6b3a');
        ctx.fillStyle = groundGrad;
        ctx.fillRect(0, this.groundY, W, H - this.groundY + 50);

        // Path
        ctx.fillStyle = '#8a7a6a';
        ctx.fillRect(0, this.groundY + 5, W, 15);
        ctx.fillStyle = '#9a8a7a';
        ctx.fillRect(0, this.groundY + 5, W, 8);

        // Float elements
        this.floatElements.forEach(el => {
            ctx.save();
            ctx.translate(el.x + el.w / 2, el.y + el.h / 2);
            ctx.rotate(el.rotation);
            ctx.fillStyle = el.color;
            ctx.fillRect(-el.w / 2, -el.h / 2, el.w, el.h);
            ctx.restore();
        });

        // === COUPLE ===
        if (this.state !== 'kissing' || this.kissTimer < 30) {
            Sprites.drawSerdar(ctx, this.coupleX, this.coupleY,
                this.state === 'walking' ? Math.floor(this.walkTimer * 0.1) * 2 : 0, 1, 2.5);
            Sprites.drawYagmur(ctx, this.coupleX + 50, this.coupleY, this.frame, 2.5, 0.6);
            // Holding hands
            ctx.fillStyle = '#f0c8a0';
            ctx.fillRect(this.coupleX + 35, this.coupleY + 35, 18, 5);
        }

        // === KISS CLOSE-UP OVERLAY ===
        if (this.state === 'kissing' || (this.state === 'floating' && this.floatTimer < 30)) {
            ctx.fillStyle = `rgba(10, 5, 20, ${this.kissBG_alpha})`;
            ctx.fillRect(0, 0, W, H);

            // Close-up frame
            ctx.fillStyle = 'rgba(20, 10, 35, 0.95)';
            const fx = W / 2 - 120;
            const fy = H / 2 - 80;
            ctx.fillRect(fx, fy, 240, 160);
            ctx.strokeStyle = '#ff6b9d';
            ctx.lineWidth = 3;
            ctx.strokeRect(fx, fy, 240, 160);

            // Golden border glow
            const borderGlow = ctx.createLinearGradient(fx, fy, fx + 240, fy + 160);
            borderGlow.addColorStop(0, 'rgba(255, 215, 0, 0.3)');
            borderGlow.addColorStop(0.5, 'rgba(255, 107, 157, 0.3)');
            borderGlow.addColorStop(1, 'rgba(196, 77, 255, 0.3)');
            ctx.strokeStyle = borderGlow;
            ctx.lineWidth = 1;
            ctx.strokeRect(fx - 3, fy - 3, 246, 166);

            // Kiss animation inside frame
            Sprites.drawKissAnim(ctx, W / 2, H / 2, this.frame, 3);

            // Eiffel Tower sparkle behind (small, in frame)
            ctx.fillStyle = `rgba(255, 215, 0, ${0.3 + Math.sin(this.frame * 0.05) * 0.2})`;
            ctx.font = '30px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.fillText('✨', W / 2, fy + 20);
            ctx.textAlign = 'left';
        }

        // === KISS PROMPT ===
        if (this.state === 'kiss_prompt') {
            const pulse = 1 + Math.sin(this.frame * 0.1) * 0.1;
            ctx.save();
            ctx.translate(W / 2, this.coupleY - 60);
            ctx.scale(pulse, pulse);
            ctx.fillStyle = 'rgba(255, 107, 157, 0.9)';
            ctx.font = '14px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.fillText('Space: Öp 💋', 0, 0);
            ctx.textAlign = 'left';
            ctx.restore();
        }

        // Particles
        particles.draw(ctx);

        // Scene label
        ctx.fillStyle = 'rgba(200, 160, 230, 0.4)';
        ctx.font = '8px "Press Start 2P"';
        ctx.fillText('PARIS 🗼', 15, 25);

        // Transitions
        if (this.transitionAlpha > 0) {
            ctx.fillStyle = `rgba(255, 255, 255, ${this.transitionAlpha})`;
            ctx.fillRect(0, 0, W, H);
        }
        if (this.fadeOutAlpha > 0) {
            ctx.fillStyle = `rgba(255, 255, 255, ${this.fadeOutAlpha})`;
            ctx.fillRect(0, 0, W, H);
        }
    }
}
