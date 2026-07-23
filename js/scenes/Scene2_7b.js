// ===== SCENE 2.7b: SAHİL GÜNBATIMI (Beach Sunset) =====
class Scene2_7b {
    constructor(game) {
        this.game = game;
        this.frame = 0;

        // States: 'walking', 'writing', 'skipping', 'romantic', 'transition'
        this.state = 'walking';
        this.walkTimer = 0;
        this.romanticTimer = 0;

        // Couple position
        this.coupleX = 80;
        this.coupleY = 360;

        // Waves
        this.waves = [];
        for (let i = 0; i < 12; i++) {
            this.waves.push({ x: i * 90, phase: Math.random() * Math.PI * 2 });
        }

        // Seagulls
        this.seagulls = [];
        for (let i = 0; i < 5; i++) {
            this.seagulls.push({
                x: Math.random() * 1000,
                y: 40 + Math.random() * 80,
                wingPhase: Math.random() * Math.PI * 2,
                speed: 0.5 + Math.random() * 1,
            });
        }

        // Sand writing
        this.sandLetters = [];
        this.sandWriteTimer = 0;
        this.nameToWrite = 'S ❤ Y';
        this.writeIndex = 0;

        // Stone skipping
        this.stones = [];
        this.stonesSkipped = 0;
        this.stoneReady = true;

        // Scroll
        this.scrollOffset = 0;
        this.walkDir = 1;
        this.isWalking = false;

        // Transition
        this.transitionAlpha = 1;
        this.fadeIn = true;
        this.fadeOut = false;
        this.fadeOutAlpha = 0;

        audio.startMusic('scene2_7b');
    }

    update(keys) {
        this.frame++;
        particles.update();

        // Fade
        if (this.fadeIn) {
            this.transitionAlpha -= 0.025;
            if (this.transitionAlpha <= 0) { this.transitionAlpha = 0; this.fadeIn = false; }
        }
        if (this.fadeOut) {
            this.fadeOutAlpha += 0.015;
            if (this.fadeOutAlpha >= 1) { this.game.switchScene('scene2_7c'); }
            return;
        }

        // Waves
        this.waves.forEach(w => { w.phase += 0.02; });

        // Seagulls
        this.seagulls.forEach(s => {
            s.x += s.speed;
            s.wingPhase += 0.08;
            if (s.x > 1050) { s.x = -30; s.y = 40 + Math.random() * 80; }
        });

        switch (this.state) {
            case 'walking':
                this.walkTimer++;
                if (this.walkTimer === 1) {
                    this.game.showDialogue('🌅', 'Sahilde yürüyüş! ← → ile yürü, Space ile taş fırlat, E ile kuma yaz! 🐚');
                }
                if (this.walkTimer === 180) this.game.hideDialogue();

                // Move couple
                if (keys.left) { this.coupleX -= 2; this.walkDir = -1; this.isWalking = true; }
                else if (keys.right) { this.coupleX += 2; this.walkDir = 1; this.isWalking = true; }
                else { this.isWalking = false; }
                this.coupleX = Math.max(20, Math.min(880, this.coupleX));
                this.scrollOffset += 0.3;

                // Skip stones with Space
                if (keys.space && !keys.spacePrev && this.stoneReady) {
                    this.stoneReady = false;
                    this.stones.push({
                        x: this.coupleX + 40, y: 360,
                        vx: 5, vy: -3,
                        bounces: 0, maxBounces: 3 + Math.floor(Math.random() * 3),
                    });
                    this.stonesSkipped++;
                    audio.playJump();
                    setTimeout(() => { this.stoneReady = true; }, 1500);
                }

                // Write in sand with E
                if (keys.interact && !keys.interactPrev && this.writeIndex < this.nameToWrite.length) {
                    this.state = 'writing';
                    this.sandWriteTimer = 0;
                }

                // After enough walking + activities, trigger romantic
                if (this.walkTimer > 500 && this.stonesSkipped >= 2 && this.writeIndex >= this.nameToWrite.length) {
                    this.state = 'romantic';
                    this.romanticTimer = 0;
                }
                break;
            case 'writing':
                this.sandWriteTimer++;
                if (this.sandWriteTimer % 25 === 0) {
                    const char = this.nameToWrite[this.writeIndex];
                    this.sandLetters.push({
                        char: char,
                        x: this.coupleX + 20 + this.writeIndex * 25,
                        y: 402,
                    });
                    this.writeIndex++;
                    audio.playInteract();
                    if (this.writeIndex >= this.nameToWrite.length) {
                        this.state = 'walking';
                        particles.colorExplosion(this.coupleX + 60, 405);
                        this.game.showDialogue('Serdar 💙', '"S ❤ Y" — Sonsuz aşkımız kuma yazıldı! 🐚✨');
                        setTimeout(() => this.game.hideDialogue(), 3000);
                    }
                }
                break;
            case 'romantic':
                this.romanticTimer++;
                if (this.romanticTimer === 1) {
                    this.game.showDialogue('Yağmur 💜', 'Bu günbatımı... Seninle her an sonsuzluk gibi hissettiriyor. 🌅❤️');
                }
                if (this.romanticTimer % 30 === 0 && this.romanticTimer < 150) {
                    particles.floatingHearts(this.coupleX + 40, 340);
                }
                if (keys.space && !keys.spacePrev && this.romanticTimer > 100) {
                    this.game.hideDialogue();
                    this.fadeOut = true;
                }
                break;
        }

        // Animate stones
        this.stones.forEach(s => {
            s.x += s.vx;
            s.y += s.vy;
            s.vy += 0.15;
            if (s.y >= 355 && s.bounces < s.maxBounces) {
                s.vy = -2.5;
                s.bounces++;
                particles.sparkle(s.x, s.y);
            }
        });
        this.stones = this.stones.filter(s => s.x < 1050 && s.y < 500);
    }

    draw(ctx) {
        const W = this.game.width;
        const H = this.game.height;

        // === SUNSET SKY ===
        const skyGrad = ctx.createLinearGradient(0, 0, 0, H * 0.7);
        skyGrad.addColorStop(0, '#1a0a30');
        skyGrad.addColorStop(0.2, '#4a1560');
        skyGrad.addColorStop(0.4, '#c04080');
        skyGrad.addColorStop(0.7, '#f08050');
        skyGrad.addColorStop(1, '#ffd080');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, W, H);

        // Sun
        const sunGrad = ctx.createRadialGradient(W * 0.7, H * 0.28, 10, W * 0.7, H * 0.28, 60);
        sunGrad.addColorStop(0, '#ffe880');
        sunGrad.addColorStop(0.5, '#ffa050');
        sunGrad.addColorStop(1, 'rgba(255,160,80,0)');
        ctx.fillStyle = sunGrad;
        ctx.fillRect(W * 0.5, H * 0.1, W * 0.4, H * 0.4);

        // Sun disc
        ctx.fillStyle = '#ffe880';
        ctx.beginPath();
        ctx.arc(W * 0.7, H * 0.28, 25, 0, Math.PI * 2);
        ctx.fill();

        // Seagulls
        ctx.strokeStyle = '#2a1a30';
        ctx.lineWidth = 2;
        this.seagulls.forEach(s => {
            const wing = Math.sin(s.wingPhase) * 6;
            ctx.beginPath();
            ctx.moveTo(s.x - 8, s.y + wing);
            ctx.quadraticCurveTo(s.x, s.y - 3, s.x + 8, s.y + wing);
            ctx.stroke();
        });

        // === OCEAN ===
        ctx.fillStyle = '#2060a0';
        ctx.fillRect(0, H * 0.6, W, H * 0.15);
        // Wave overlay
        ctx.fillStyle = 'rgba(80, 160, 220, 0.5)';
        this.waves.forEach(w => {
            const wx = (w.x - this.scrollOffset * 0.5 + W) % W;
            const wy = H * 0.6 + Math.sin(w.phase) * 4;
            ctx.beginPath();
            ctx.arc(wx, wy, 45, Math.PI, 0);
            ctx.fill();
        });
        // Shore foam
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(0, H * 0.73, W, 4);

        // === BEACH / SAND ===
        const sandGrad = ctx.createLinearGradient(0, H * 0.74, 0, H);
        sandGrad.addColorStop(0, '#e8d4a0');
        sandGrad.addColorStop(1, '#d0b880');
        ctx.fillStyle = sandGrad;
        ctx.fillRect(0, H * 0.74, W, H * 0.26);

        // Sand texture
        ctx.fillStyle = 'rgba(200, 170, 120, 0.3)';
        for (let i = 0; i < 30; i++) {
            ctx.fillRect(
                (i * 37 + this.scrollOffset * 0.1) % W,
                H * 0.76 + (i * 13) % (H * 0.2),
                2, 2
            );
        }

        // === SAND WRITING ===
        this.sandLetters.forEach(l => {
            ctx.fillStyle = '#967850';
            ctx.font = '18px "Press Start 2P"';
            ctx.fillText(l.char, l.x, l.y);
        });

        // === STONES SKIPPING ===
        this.stones.forEach(s => {
            ctx.fillStyle = '#808080';
            ctx.beginPath();
            ctx.arc(s.x, s.y, 4, 0, Math.PI * 2);
            ctx.fill();
        });

        // === COUPLE ===
        Sprites.drawSerdar(ctx, this.coupleX, this.coupleY,
            this.isWalking ? Math.floor(this.frame * 0.12) * 2 : 0,
            this.walkDir, 2.5);
        Sprites.drawYagmur(ctx, this.coupleX + 40, this.coupleY, this.frame, 2.5, 0.6);

        // Particles
        particles.draw(ctx);

        // === HUD ===
        ctx.fillStyle = 'rgba(15, 10, 30, 0.6)';
        ctx.fillRect(W - 200, 10, 190, 36);
        ctx.strokeStyle = '#ffd080';
        ctx.lineWidth = 1;
        ctx.strokeRect(W - 200, 10, 190, 36);
        ctx.fillStyle = '#ffd080';
        ctx.font = '9px "Press Start 2P"';
        ctx.fillText(`🐚 Taş: ${this.stonesSkipped}  ✏️ ${this.writeIndex}/${this.nameToWrite.length}`, W - 190, 33);

        // Instruction hints
        if (this.state === 'walking' && this.walkTimer < 300) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.font = '8px "Press Start 2P"';
            ctx.fillText('Space: Taş fırlat   E: Kuma yaz', 20, H - 15);
        }

        // Scene label
        ctx.fillStyle = 'rgba(255, 200, 120, 0.4)';
        ctx.font = '8px "Press Start 2P"';
        ctx.fillText('SAHİL GÜNBATIMI', 15, 25);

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
