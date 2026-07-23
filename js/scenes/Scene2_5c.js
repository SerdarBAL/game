// ===== SCENE 2.5c: YAĞMURDA YÜRÜYÜŞ (Walking in the Rain) =====
class Scene2_5c {
    constructor(game) {
        this.game = game;
        this.frame = 0;

        // States: 'walking', 'romantic', 'transition'
        this.state = 'walking';
        this.walkTimer = 0;
        this.romanticTimer = 0;

        // Couple position
        this.coupleX = 100;
        this.coupleY = 355;
        this.coupleSpeed = 2;
        this.walkDir = 1;
        this.isWalking = false;

        // Rain
        this.raindrops = [];
        for (let i = 0; i < 120; i++) {
            this.raindrops.push({
                x: Math.random() * 1000,
                y: Math.random() * 550,
                speed: 4 + Math.random() * 4,
                length: 8 + Math.random() * 12,
            });
        }

        // Flowers that bloom from caught rain
        this.flowers = [];
        this.flowersCollected = 0;
        this.requiredFlowers = 8;

        // Puddles
        this.puddles = [];
        for (let i = 0; i < 6; i++) {
            this.puddles.push({
                x: 100 + Math.random() * 750,
                y: 418 + Math.random() * 10,
                w: 30 + Math.random() * 40,
            });
        }

        // Scroll offset
        this.scrollOffset = 0;

        // Transition
        this.transitionAlpha = 1;
        this.fadeIn = true;
        this.fadeOut = false;
        this.fadeOutAlpha = 0;

        audio.startMusic('scene2_5c');
    }

    update(keys) {
        this.frame++;
        particles.update();

        // Fade in
        if (this.fadeIn) {
            this.transitionAlpha -= 0.025;
            if (this.transitionAlpha <= 0) {
                this.transitionAlpha = 0;
                this.fadeIn = false;
            }
        }

        // Fade out
        if (this.fadeOut) {
            this.fadeOutAlpha += 0.015;
            if (this.fadeOutAlpha >= 1) {
                this.game.switchScene('scene2_5d');
            }
            return;
        }

        // Rain animation
        this.raindrops.forEach(r => {
            r.y += r.speed;
            r.x -= 1;
            if (r.y > 440) {
                r.y = -10;
                r.x = Math.random() * 1100;
            }
            if (r.x < -10) r.x = 1000;
        });

        switch (this.state) {
            case 'walking':
                this.updateWalking(keys);
                break;
            case 'romantic':
                this.updateRomantic(keys);
                break;
        }
    }

    updateWalking(keys) {
        this.walkTimer++;

        if (this.walkTimer === 1) {
            this.game.showDialogue('☔', 'Yağmurda birlikte yürüyün! Yağmur damlalarını yakalayın — çiçeğe dönüşür! 🌧️🌸');
        }
        if (this.walkTimer === 120) this.game.hideDialogue();

        // Move couple
        if (keys.left) { this.coupleX -= this.coupleSpeed; this.walkDir = -1; this.isWalking = true; }
        else if (keys.right) { this.coupleX += this.coupleSpeed; this.walkDir = 1; this.isWalking = true; }
        else { this.isWalking = false; }
        this.coupleX = Math.max(20, Math.min(880, this.coupleX));

        // Scroll background
        this.scrollOffset += 0.5;

        // Check raindrop collision with umbrella area
        const umbrellaLeft = this.coupleX - 10;
        const umbrellaRight = this.coupleX + 80;
        const umbrellaTop = this.coupleY - 40;

        this.raindrops.forEach(r => {
            if (r.x > umbrellaLeft && r.x < umbrellaRight &&
                r.y > umbrellaTop && r.y < umbrellaTop + 15) {
                // Caught by umbrella — make flower
                r.y = -20;
                r.x = Math.random() * 1100;
                this.flowersCollected++;
                audio.playCollect();

                this.flowers.push({
                    x: this.coupleX + 30 + (Math.random() - 0.5) * 60,
                    y: 415,
                    size: 3 + Math.random() * 3,
                    color: ['#ff9dcf', '#ffc0cb', '#d4b3ff', '#a5d8ff', '#ffe5a0'][Math.floor(Math.random() * 5)],
                    scale: 0,
                });
            }
        });

        // Animate flower growth
        this.flowers.forEach(f => { f.scale = Math.min(1, f.scale + 0.03); });

        // Check win
        if (this.flowersCollected >= this.requiredFlowers) {
            this.state = 'romantic';
            this.romanticTimer = 0;
            particles.colorExplosion(this.game.width / 2, this.game.height / 2);
        }
    }

    updateRomantic(keys) {
        this.romanticTimer++;

        if (this.romanticTimer === 1) {
            this.game.showDialogue('Yağmur 💜', 'Yağmur yağdığında seninle yürümek... Dünyanın en güzel hissi. 🌧️❤️');
        }

        if (this.romanticTimer % 30 === 0 && this.romanticTimer < 180) {
            particles.floatingHearts(this.coupleX + 40, this.coupleY - 20);
        }

        if (keys.space && !keys.spacePrev && this.romanticTimer > 100) {
            this.game.hideDialogue();
            this.fadeOut = true;
        }
    }

    draw(ctx) {
        const W = this.game.width;
        const H = this.game.height;

        // === SKY (rainy, moody purple-blue) ===
        const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
        skyGrad.addColorStop(0, '#1a1535');
        skyGrad.addColorStop(0.5, '#2a2050');
        skyGrad.addColorStop(1, '#35254a');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, W, H);

        // Clouds
        ctx.fillStyle = 'rgba(80, 70, 100, 0.6)';
        for (let i = 0; i < 8; i++) {
            const cx = (i * 160 - this.scrollOffset * 0.2) % (W + 200) - 60;
            ctx.beginPath();
            ctx.arc(cx, 40 + i * 5, 50, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath();
            ctx.arc(cx + 40, 35 + i * 5, 40, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath();
            ctx.arc(cx - 30, 45 + i * 5, 35, 0, Math.PI * 2); ctx.fill();
        }

        // City silhouette in background
        ctx.fillStyle = '#1a1530';
        for (let i = 0; i < 20; i++) {
            const bx = (i * 55 - this.scrollOffset * 0.3) % (W + 100) - 50;
            const bh = 50 + Math.sin(i * 1.5) * 40 + 30;
            ctx.fillRect(bx, 420 - bh - 100, 45, bh + 100);
            // Dim windows
            ctx.fillStyle = 'rgba(255, 220, 100, 0.2)';
            for (let wy = 0; wy < bh; wy += 15) {
                ctx.fillRect(bx + 5, 420 - bh + wy - 95, 5, 7);
                ctx.fillRect(bx + 20, 420 - bh + wy - 95, 5, 7);
                ctx.fillRect(bx + 35, 420 - bh + wy - 95, 5, 7);
            }
            ctx.fillStyle = '#1a1530';
        }

        // Street
        ctx.fillStyle = '#2a2535';
        ctx.fillRect(0, 420, W, H - 420);
        ctx.fillStyle = '#35304a';
        ctx.fillRect(0, 420, W, 5);

        // Puddles with reflections
        this.puddles.forEach(p => {
            const px = (p.x - this.scrollOffset * 0.5 + W) % W;
            ctx.fillStyle = 'rgba(100, 120, 180, 0.3)';
            ctx.beginPath();
            ctx.ellipse(px, p.y, p.w / 2, 4, 0, 0, Math.PI * 2);
            ctx.fill();
            // Ripple effect
            if (this.frame % 60 < 30) {
                ctx.strokeStyle = 'rgba(150, 170, 220, 0.2)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.ellipse(px, p.y, p.w / 3 + (this.frame % 30), 2 + (this.frame % 30) * 0.1, 0, 0, Math.PI * 2);
                ctx.stroke();
            }
        });

        // === RAIN ===
        ctx.strokeStyle = 'rgba(180, 200, 240, 0.4)';
        ctx.lineWidth = 1;
        this.raindrops.forEach(r => {
            ctx.beginPath();
            ctx.moveTo(r.x, r.y);
            ctx.lineTo(r.x - 2, r.y + r.length);
            ctx.stroke();
        });

        // === FLOWERS (bloomed from rain) ===
        this.flowers.forEach(f => {
            if (f.scale > 0) {
                ctx.save();
                ctx.translate(f.x, f.y);
                ctx.scale(f.scale, f.scale);
                Sprites.drawFlower(ctx, 0, 0, f.size, f.color);
                ctx.restore();
            }
        });

        // === UMBRELLA ===
        const umbX = this.coupleX + 30;
        const umbY = this.coupleY - 40;
        // Umbrella canopy
        ctx.fillStyle = '#c44dff';
        ctx.beginPath();
        ctx.arc(umbX, umbY, 45, Math.PI, 0);
        ctx.fill();
        // Umbrella scallops
        ctx.fillStyle = '#a030d0';
        for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.arc(umbX - 30 + i * 20, umbY, 12, Math.PI, 0);
            ctx.fill();
        }
        // Umbrella pole
        ctx.fillStyle = '#5a3a2a';
        ctx.fillRect(umbX - 1, umbY, 3, 55);
        // Handle
        ctx.strokeStyle = '#5a3a2a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(umbX + 5, umbY + 55, 6, 0, Math.PI);
        ctx.stroke();

        // === COUPLE ===
        Sprites.drawSerdar(ctx, this.coupleX, this.coupleY,
            this.isWalking ? Math.floor(this.frame * 0.15) * 2 : 0,
            this.walkDir, 2.5);
        Sprites.drawYagmur(ctx, this.coupleX + 40, this.coupleY, this.frame, 2.5, 0.6);

        // Particles
        particles.draw(ctx);

        // === HUD ===
        ctx.fillStyle = 'rgba(15, 10, 30, 0.7)';
        ctx.fillRect(W - 200, 10, 190, 36);
        ctx.strokeStyle = '#a5d8ff';
        ctx.lineWidth = 1;
        ctx.strokeRect(W - 200, 10, 190, 36);
        ctx.fillStyle = '#a5d8ff';
        ctx.font = '10px "Press Start 2P"';
        ctx.fillText(`🌸 ${this.flowersCollected} / ${this.requiredFlowers}`, W - 185, 33);

        // Scene label
        ctx.fillStyle = 'rgba(200, 160, 230, 0.4)';
        ctx.font = '8px "Press Start 2P"';
        ctx.fillText('YAĞMUR', 15, 25);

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
