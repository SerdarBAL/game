// ===== SCENE 2.5b: CAFÉ BULUŞMASI (First Date) =====
class Scene2_5b {
    constructor(game) {
        this.game = game;
        this.frame = 0;

        // States: 'intro', 'playing', 'success', 'transition'
        this.state = 'intro';
        this.introTimer = 0;
        this.successTimer = 0;

        // Word puzzle
        this.words = ['Gözlerinde', 'kayboldum', 'seni', 'seviyorum', 'sonsuza', 'dek'];
        this.fallingWords = [];
        this.collectedWords = [];
        this.wordSlots = [];
        this.targetPoem = ['Gözlerinde', 'kayboldum', 'seni', 'seviyorum'];
        this.poemComplete = false;
        this.spawnTimer = 0;
        this.wordSpeed = 1.2;

        // Café ambiance
        this.steamParticles = [];
        this.warmGlow = 0;

        // Transition
        this.transitionAlpha = 1;
        this.fadeIn = true;
        this.fadeOut = false;
        this.fadeOutAlpha = 0;

        audio.startMusic('scene2_5b');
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
                this.game.switchScene('scene2_5c');
            }
            return;
        }

        // Steam from coffee cups
        if (this.frame % 15 === 0) {
            this.steamParticles.push({
                x: 200 + Math.random() * 20, y: 340,
                vy: -0.5 - Math.random() * 0.3, life: 40, alpha: 0.4,
            });
            this.steamParticles.push({
                x: 720 + Math.random() * 20, y: 340,
                vy: -0.5 - Math.random() * 0.3, life: 40, alpha: 0.4,
            });
        }
        this.steamParticles.forEach(s => { s.y += s.vy; s.life--; s.alpha -= 0.01; });
        this.steamParticles = this.steamParticles.filter(s => s.life > 0);

        switch (this.state) {
            case 'intro':
                this.introTimer++;
                if (this.introTimer === 1) {
                    this.game.showDialogue('✨', 'Kafede buluşma! Düşen kelimelerden bir şiir oluştur. Tıkla ve topla! 📝☕');
                }
                if (keys.space && !keys.spacePrev && this.introTimer > 60) {
                    this.game.hideDialogue();
                    this.state = 'playing';
                }
                break;
            case 'playing':
                this.updatePlaying(keys);
                break;
            case 'success':
                this.updateSuccess(keys);
                break;
        }
    }

    updatePlaying(keys) {
        const mouse = this.game.mouse;

        // Spawn falling words
        this.spawnTimer++;
        if (this.spawnTimer % 90 === 0 && this.fallingWords.length < 4) {
            const available = this.words.filter(w =>
                !this.collectedWords.includes(w) &&
                !this.fallingWords.some(fw => fw.text === w)
            );
            if (available.length > 0) {
                const word = available[Math.floor(Math.random() * available.length)];
                this.fallingWords.push({
                    text: word,
                    x: 100 + Math.random() * 700,
                    y: -20,
                    vy: this.wordSpeed,
                    width: word.length * 12 + 20,
                });
            }
        }

        // Move falling words
        this.fallingWords.forEach(w => { w.y += w.vy; });
        // Remove words that fall off screen
        this.fallingWords = this.fallingWords.filter(w => w.y < 500);

        // Click to collect
        if (mouse.clicked) {
            for (let i = this.fallingWords.length - 1; i >= 0; i--) {
                const w = this.fallingWords[i];
                if (Math.abs(mouse.x - (w.x + w.width / 2)) < w.width / 2 + 10 &&
                    Math.abs(mouse.y - w.y) < 20) {
                    this.collectedWords.push(w.text);
                    this.fallingWords.splice(i, 1);
                    audio.playCollect();
                    particles.sparkle(w.x + w.width / 2, w.y);
                    break;
                }
            }
        }

        // Check if poem is complete
        if (this.targetPoem.every(w => this.collectedWords.includes(w))) {
            this.poemComplete = true;
            this.state = 'success';
            this.successTimer = 0;
            audio.playClueFound();
            particles.colorExplosion(this.game.width / 2, this.game.height / 2);
        }
    }

    updateSuccess(keys) {
        this.successTimer++;

        if (this.successTimer === 1) {
            this.game.showDialogue('Yağmur 💜', '"Gözlerinde kayboldum, seni seviyorum..." Bu şiir muhteşem! ❤️');
        }

        if (this.successTimer % 40 === 0 && this.successTimer < 200) {
            particles.floatingHearts(this.game.width / 2, 300);
        }

        if (keys.space && !keys.spacePrev && this.successTimer > 100) {
            this.game.hideDialogue();
            this.fadeOut = true;
        }
    }

    draw(ctx) {
        const W = this.game.width;
        const H = this.game.height;

        // === CAFÉ BACKGROUND ===
        // Wall
        const wallGrad = ctx.createLinearGradient(0, 0, 0, H * 0.7);
        wallGrad.addColorStop(0, '#5a3a2a');
        wallGrad.addColorStop(1, '#4a2a1a');
        ctx.fillStyle = wallGrad;
        ctx.fillRect(0, 0, W, H * 0.7);

        // Brick detail
        ctx.fillStyle = '#6a4030';
        for (let by = 0; by < H * 0.6; by += 20) {
            for (let bx = (by % 40 === 0 ? 0 : 15); bx < W; bx += 30) {
                ctx.fillRect(bx, by, 28, 18);
            }
        }

        // Floor
        ctx.fillStyle = '#6b5540';
        ctx.fillRect(0, H * 0.7, W, H * 0.3);
        ctx.fillStyle = '#7a6550';
        for (let fx = 0; fx < W; fx += 60) {
            ctx.fillRect(fx, H * 0.7, 58, H * 0.3);
        }

        // Warm ambient light
        const warmGrad = ctx.createRadialGradient(W / 2, H * 0.3, 20, W / 2, H * 0.3, 400);
        warmGrad.addColorStop(0, 'rgba(255, 200, 120, 0.1)');
        warmGrad.addColorStop(1, 'rgba(255, 200, 120, 0)');
        ctx.fillStyle = warmGrad;
        ctx.fillRect(0, 0, W, H);

        // Table
        ctx.fillStyle = '#6b4020';
        ctx.fillRect(W * 0.15, H * 0.58, W * 0.7, 8);
        ctx.fillRect(W * 0.15, H * 0.58 + 8, W * 0.7, 40);
        ctx.fillStyle = '#7a5030';
        ctx.fillRect(W * 0.16, H * 0.58 + 10, W * 0.68, 36);
        // Table legs
        ctx.fillStyle = '#5a3010';
        ctx.fillRect(W * 0.2, H * 0.58 + 48, 8, 50);
        ctx.fillRect(W * 0.78, H * 0.58 + 48, 8, 50);

        // Coffee cups
        ctx.fillStyle = '#f5f0e8';
        ctx.fillRect(195, 335, 30, 20);
        ctx.fillStyle = '#e0d8c8';
        ctx.fillRect(198, 335, 24, 15);
        ctx.fillStyle = '#6b3010';
        ctx.fillRect(200, 338, 20, 8);
        ctx.fillRect(715, 335, 30, 20);
        ctx.fillStyle = '#e0d8c8';
        ctx.fillRect(718, 335, 24, 15);
        ctx.fillStyle = '#6b3010';
        ctx.fillRect(720, 338, 20, 8);

        // Steam
        this.steamParticles.forEach(s => {
            ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha})`;
            ctx.beginPath();
            ctx.arc(s.x, s.y, 3, 0, Math.PI * 2);
            ctx.fill();
        });

        // Hanging lights
        for (let i = 0; i < 4; i++) {
            const lx = W * 0.15 + i * W * 0.23;
            ctx.strokeStyle = '#888';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(lx, 0);
            ctx.lineTo(lx, 50);
            ctx.stroke();
            const glow = ctx.createRadialGradient(lx, 55, 3, lx, 55, 40);
            glow.addColorStop(0, 'rgba(255, 220, 150, 0.3)');
            glow.addColorStop(1, 'rgba(255, 220, 150, 0)');
            ctx.fillStyle = glow;
            ctx.fillRect(lx - 40, 15, 80, 80);
            ctx.fillStyle = '#ffd080';
            ctx.fillRect(lx - 6, 48, 12, 10);
        }

        // Characters
        Sprites.drawSerdar(ctx, W * 0.25, H * 0.43, 0, 1, 2.5);
        Sprites.drawYagmur(ctx, W * 0.60, H * 0.43, this.frame, 2.5, 0.5);

        // Napkin with pen (where poem is written)
        ctx.fillStyle = '#fff8e8';
        ctx.fillRect(W * 0.42, H * 0.59 + 10, 80, 30);
        ctx.fillStyle = '#333';
        ctx.fillRect(W * 0.42 + 82, H * 0.59 + 12, 3, 25);
        ctx.fillStyle = '#2060a0';
        ctx.fillRect(W * 0.42 + 82, H * 0.59 + 12, 3, 5);

        // === FALLING WORDS ===
        this.fallingWords.forEach(w => {
            ctx.fillStyle = 'rgba(30, 15, 50, 0.85)';
            ctx.fillRect(w.x - 5, w.y - 12, w.width, 28);
            ctx.strokeStyle = '#c44dff';
            ctx.lineWidth = 1;
            ctx.strokeRect(w.x - 5, w.y - 12, w.width, 28);
            ctx.fillStyle = '#ffc0cb';
            ctx.font = '11px "Press Start 2P"';
            ctx.fillText(w.text, w.x, w.y + 5);
        });

        // === COLLECTED WORDS PANEL ===
        if (this.collectedWords.length > 0) {
            ctx.fillStyle = 'rgba(15, 10, 30, 0.8)';
            ctx.fillRect(W / 2 - 200, 10, 400, 40);
            ctx.strokeStyle = '#ff6b9d';
            ctx.lineWidth = 1;
            ctx.strokeRect(W / 2 - 200, 10, 400, 40);
            ctx.fillStyle = '#ffc0cb';
            ctx.font = '10px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.fillText(this.collectedWords.join(' '), W / 2, 35);
            ctx.textAlign = 'left';
        }

        // === SUCCESS overlay ===
        if (this.state === 'success') {
            // Napkin shows the poem
            ctx.fillStyle = 'rgba(255, 248, 232, 0.95)';
            ctx.fillRect(W / 2 - 120, H / 2 - 60, 240, 80);
            ctx.strokeStyle = '#c44dff';
            ctx.lineWidth = 2;
            ctx.strokeRect(W / 2 - 120, H / 2 - 60, 240, 80);
            ctx.fillStyle = '#2a1a35';
            ctx.font = '9px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.fillText('Gözlerinde kayboldum', W / 2, H / 2 - 30);
            ctx.fillText('seni seviyorum ❤️', W / 2, H / 2 - 5);
            ctx.textAlign = 'left';
        }

        // Particles
        particles.draw(ctx);

        // Scene label
        ctx.fillStyle = 'rgba(200, 160, 230, 0.4)';
        ctx.font = '8px "Press Start 2P"';
        ctx.fillText('CAFÉ', 15, 25);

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
