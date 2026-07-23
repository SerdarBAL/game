// ===== SCENE 2.7c: BALON UÇUŞU (Hot Air Balloon Ride) =====
class Scene2_7c {
    constructor(game) {
        this.game = game;
        this.frame = 0;

        // States: 'rising', 'flying', 'romantic', 'transition'
        this.state = 'rising';
        this.risingTimer = 0;
        this.flyingTimer = 0;
        this.romanticTimer = 0;

        // Balloon position
        this.balloonX = 480;
        this.balloonY = 450;
        this.targetY = 180;
        this.sway = 0;

        // Landscape scroll
        this.scrollOffset = 0;

        // Clouds
        this.clouds = [];
        for (let i = 0; i < 10; i++) {
            this.clouds.push({
                x: Math.random() * 1200 - 100,
                y: 80 + Math.random() * 200,
                size: 30 + Math.random() * 50,
                speed: 0.3 + Math.random() * 0.5,
            });
        }

        // Birds
        this.birds = [];
        for (let i = 0; i < 8; i++) {
            this.birds.push({
                x: Math.random() * 960,
                y: 100 + Math.random() * 250,
                wingPhase: Math.random() * Math.PI * 2,
                speed: 1 + Math.random() * 1.5,
            });
        }

        // Hearts to collect while flying
        this.hearts = [];
        this.heartsCollected = 0;
        this.spawnTimer = 0;

        // Transition
        this.transitionAlpha = 1;
        this.fadeIn = true;
        this.fadeOut = false;
        this.fadeOutAlpha = 0;

        audio.startMusic('scene2_7c');
    }

    update(keys) {
        this.frame++;
        particles.update();

        // Fade
        if (this.fadeIn) {
            this.transitionAlpha -= 0.02;
            if (this.transitionAlpha <= 0) { this.transitionAlpha = 0; this.fadeIn = false; }
        }
        if (this.fadeOut) {
            this.fadeOutAlpha += 0.015;
            if (this.fadeOutAlpha >= 1) { this.game.switchScene('scene2_8'); }
            return;
        }

        // Balloon sway
        this.sway = Math.sin(this.frame * 0.02) * 8;

        // Clouds move
        this.clouds.forEach(c => {
            c.x -= c.speed;
            if (c.x < -100) c.x = 1060;
        });

        // Birds
        this.birds.forEach(b => {
            b.x -= b.speed;
            b.wingPhase += 0.1;
            if (b.x < -30) { b.x = 990; b.y = 100 + Math.random() * 250; }
        });

        switch (this.state) {
            case 'rising':
                this.risingTimer++;
                if (this.risingTimer === 1) {
                    this.game.showDialogue('Serdar 💙', 'Balon uçuşu! Gökyüzünde kalpleri topla! ← → ↑ ↓ 🎈❤️');
                }
                // Rise up
                this.balloonY -= 1.2;
                if (this.balloonY <= this.targetY) {
                    this.balloonY = this.targetY;
                    this.state = 'flying';
                    this.game.hideDialogue();
                }
                break;
            case 'flying':
                this.updateFlying(keys);
                break;
            case 'romantic':
                this.romanticTimer++;
                if (this.romanticTimer === 1) {
                    this.game.showDialogue('Yağmur 💜', 'Gökyüzünde seninle uçmak... Rüya gibi! Hayatım seninle uçuyor! 🎈💜');
                }
                if (this.romanticTimer % 25 === 0 && this.romanticTimer < 150) {
                    particles.floatingHearts(this.balloonX, this.balloonY - 20);
                }
                if (keys.space && !keys.spacePrev && this.romanticTimer > 100) {
                    this.game.hideDialogue();
                    this.fadeOut = true;
                }
                break;
        }

        // Scroll landscape
        this.scrollOffset += 0.8;
    }

    updateFlying(keys) {
        this.flyingTimer++;

        // Move balloon
        if (keys.left) this.balloonX -= 3;
        if (keys.right) this.balloonX += 3;
        if (keys.up) this.balloonY -= 2;
        if (keys.down) this.balloonY += 2;
        this.balloonX = Math.max(60, Math.min(900, this.balloonX));
        this.balloonY = Math.max(80, Math.min(380, this.balloonY));

        // Spawn hearts
        this.spawnTimer++;
        if (this.spawnTimer % 60 === 0) {
            this.hearts.push({
                x: 960 + Math.random() * 100,
                y: 100 + Math.random() * 280,
                size: 8,
            });
        }

        // Move hearts
        this.hearts.forEach(h => { h.x -= 1.5; });
        this.hearts = this.hearts.filter(h => h.x > -20);

        // Collect hearts
        this.hearts = this.hearts.filter(h => {
            if (Math.abs(h.x - this.balloonX) < 40 && Math.abs(h.y - this.balloonY) < 50) {
                this.heartsCollected++;
                audio.playCollect();
                particles.sparkle(h.x, h.y);
                return false;
            }
            return true;
        });

        // Win condition
        if (this.heartsCollected >= 10) {
            this.state = 'romantic';
            this.romanticTimer = 0;
            particles.colorExplosion(this.balloonX, this.balloonY);
        }
    }

    draw(ctx) {
        const W = this.game.width;
        const H = this.game.height;

        // === SKY GRADIENT ===
        const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
        skyGrad.addColorStop(0, '#4080c0');
        skyGrad.addColorStop(0.4, '#80b8e8');
        skyGrad.addColorStop(0.7, '#b0d8f0');
        skyGrad.addColorStop(1, '#d0e8f0');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, W, H);

        // Sun
        ctx.fillStyle = '#fff8d0';
        ctx.beginPath();
        ctx.arc(800, 80, 30, 0, Math.PI * 2);
        ctx.fill();
        const sunGlow = ctx.createRadialGradient(800, 80, 15, 800, 80, 80);
        sunGlow.addColorStop(0, 'rgba(255, 248, 200, 0.3)');
        sunGlow.addColorStop(1, 'rgba(255, 248, 200, 0)');
        ctx.fillStyle = sunGlow;
        ctx.fillRect(720, 0, 160, 160);

        // === CLOUDS ===
        this.clouds.forEach(c => {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
            ctx.beginPath();
            ctx.arc(c.x, c.y, c.size * 0.6, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath();
            ctx.arc(c.x + c.size * 0.5, c.y + 5, c.size * 0.5, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath();
            ctx.arc(c.x - c.size * 0.4, c.y + 3, c.size * 0.45, 0, Math.PI * 2); ctx.fill();
        });

        // === BIRDS ===
        ctx.strokeStyle = '#2a4060';
        ctx.lineWidth = 1.5;
        this.birds.forEach(b => {
            const w = Math.sin(b.wingPhase) * 5;
            ctx.beginPath();
            ctx.moveTo(b.x - 6, b.y + w);
            ctx.quadraticCurveTo(b.x, b.y - 3, b.x + 6, b.y + w);
            ctx.stroke();
        });

        // === LANDSCAPE BELOW ===
        // Far hills
        ctx.fillStyle = '#4a8050';
        for (let i = -1; i < 12; i++) {
            const hx = i * 100 - (this.scrollOffset * 0.3) % 100;
            ctx.beginPath();
            ctx.arc(hx + 50, H * 0.85, 80, Math.PI, 0);
            ctx.fill();
        }
        // Near hills
        ctx.fillStyle = '#3a7040';
        for (let i = -1; i < 14; i++) {
            const hx = i * 80 - (this.scrollOffset * 0.6) % 80;
            ctx.beginPath();
            ctx.arc(hx + 40, H * 0.9, 60, Math.PI, 0);
            ctx.fill();
        }
        // River
        ctx.fillStyle = '#4090c0';
        ctx.beginPath();
        ctx.moveTo(0, H * 0.88);
        for (let i = 0; i <= W; i += 20) {
            ctx.lineTo(i, H * 0.88 + Math.sin((i + this.scrollOffset) * 0.02) * 5);
        }
        ctx.lineTo(W, H);
        ctx.lineTo(0, H);
        ctx.fill();

        // === HEARTS ===
        this.hearts.forEach(h => {
            Sprites.drawHeart(ctx, h.x, h.y, h.size, '#ff6b9d', true);
        });

        // === HOT AIR BALLOON ===
        const bx = this.balloonX + this.sway;
        const by = this.balloonY;

        // Ropes
        ctx.strokeStyle = '#5a4a3a';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(bx - 25, by + 30); ctx.lineTo(bx - 12, by + 80);
        ctx.moveTo(bx + 25, by + 30); ctx.lineTo(bx + 12, by + 80);
        ctx.moveTo(bx - 15, by + 35); ctx.lineTo(bx - 8, by + 80);
        ctx.moveTo(bx + 15, by + 35); ctx.lineTo(bx + 8, by + 80);
        ctx.stroke();

        // Basket
        ctx.fillStyle = '#8b6914';
        ctx.fillRect(bx - 15, by + 78, 30, 20);
        ctx.fillStyle = '#a07818';
        for (let i = 0; i < 5; i++) {
            ctx.fillRect(bx - 14 + i * 6, by + 80, 5, 16);
        }

        // Balloon envelope
        const envelopeGrad = ctx.createRadialGradient(bx, by - 10, 5, bx, by - 10, 45);
        envelopeGrad.addColorStop(0, '#ff6b9d');
        envelopeGrad.addColorStop(0.5, '#c44dff');
        envelopeGrad.addColorStop(1, '#8030c0');
        ctx.fillStyle = envelopeGrad;
        ctx.beginPath();
        ctx.moveTo(bx, by + 35);
        ctx.bezierCurveTo(bx - 50, by + 10, bx - 45, by - 50, bx, by - 55);
        ctx.bezierCurveTo(bx + 45, by - 50, bx + 50, by + 10, bx, by + 35);
        ctx.fill();

        // Balloon stripes
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 2;
        for (let i = -2; i <= 2; i++) {
            ctx.beginPath();
            ctx.moveTo(bx + i * 12, by - 55);
            ctx.lineTo(bx + i * 15, by + 30);
            ctx.stroke();
        }

        // Heart on balloon
        Sprites.drawHeart(ctx, bx, by - 15, 10, '#fff', false);

        // Characters in basket
        ctx.save();
        ctx.beginPath();
        ctx.rect(bx - 14, by + 70, 28, 28);
        ctx.clip();
        Sprites.drawSerdar(ctx, bx - 12, by + 72, 0, 1, 1);
        Sprites.drawYagmur(ctx, bx + 2, by + 72, this.frame, 1, 0.4);
        ctx.restore();

        // === HUD ===
        ctx.fillStyle = 'rgba(15, 10, 30, 0.7)';
        ctx.fillRect(10, 10, 160, 36);
        ctx.strokeStyle = '#ff6b9d';
        ctx.lineWidth = 1;
        ctx.strokeRect(10, 10, 160, 36);
        ctx.fillStyle = '#ffc0cb';
        ctx.font = '10px "Press Start 2P"';
        ctx.fillText(`❤️ ${this.heartsCollected} / 10`, 20, 33);

        // Particles
        particles.draw(ctx);

        // Scene label
        ctx.fillStyle = 'rgba(200, 160, 230, 0.4)';
        ctx.font = '8px "Press Start 2P"';
        ctx.fillText('BALON UÇUŞU', 15, H - 10);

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
