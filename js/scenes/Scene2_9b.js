// ===== SCENE 2.9b: UZAY DANSI (Space Dance) =====
class Scene2_9b {
    constructor(game) {
        this.game = game;
        this.frame = 0;

        // States: 'intro', 'dancing', 'constellation', 'transition'
        this.state = 'intro';
        this.introTimer = 0;
        this.danceTimer = 0;
        this.constellationTimer = 0;

        // Stars background
        this.stars = [];
        for (let i = 0; i < 200; i++) {
            this.stars.push({
                x: Math.random() * 960,
                y: Math.random() * 540,
                size: 0.5 + Math.random() * 2,
                twinkleSpeed: 0.02 + Math.random() * 0.04,
                phase: Math.random() * Math.PI * 2,
            });
        }

        // Dance arrows (pattern to follow)
        this.arrowPattern = ['↑', '→', '↓', '←', '↑', '↑', '→', '↓', '←', '→', '↑', '←', '↓', '→'];
        this.arrowIndex = 0;
        this.currentArrow = null;
        this.arrowTimer = 0;
        this.arrowHitEffect = 0;
        this.score = 0;
        this.targetScore = 10;

        // Constellation stars (form as you dance correctly)
        this.constellationStars = [];
        this.constellationLines = [];

        // Couple rotation
        this.coupleAngle = 0;
        this.coupleScale = 1;

        // Nebula colors
        this.nebulaeAlpha = 0;

        // Transition
        this.transitionAlpha = 1;
        this.fadeIn = true;
        this.fadeOut = false;
        this.fadeOutAlpha = 0;

        audio.startMusic('scene2_9b');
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
            this.fadeOutAlpha += 0.012;
            if (this.fadeOutAlpha >= 1) { this.game.switchScene('scene2_9c'); }
            return;
        }

        // Twinkle stars
        this.stars.forEach(s => { s.phase += s.twinkleSpeed; });

        switch (this.state) {
            case 'intro':
                this.introTimer++;
                if (this.introTimer === 1) {
                    this.game.showDialogue('✨', 'Yıldızlar arasında dans! Ok tuşlarına göre dans et, takım yıldızı oluştur! 💫');
                }
                if (keys.space && !keys.spacePrev && this.introTimer > 60) {
                    this.game.hideDialogue();
                    this.state = 'dancing';
                    this.spawnArrow();
                }
                break;
            case 'dancing':
                this.updateDancing(keys);
                break;
            case 'constellation':
                this.updateConstellation(keys);
                break;
        }
    }

    spawnArrow() {
        if (this.arrowIndex < this.arrowPattern.length) {
            this.currentArrow = this.arrowPattern[this.arrowIndex];
            this.arrowTimer = 0;
        }
    }

    updateDancing(keys) {
        this.danceTimer++;
        this.arrowTimer++;
        this.coupleAngle += 0.01;

        if (this.arrowHitEffect > 0) this.arrowHitEffect--;

        // Check arrow input
        let hit = false;
        if (this.currentArrow) {
            if (this.currentArrow === '←' && keys.left && !keys.spacePrev) hit = true;
            if (this.currentArrow === '→' && keys.right) hit = true;
            if (this.currentArrow === '↑' && keys.up) hit = true;
            if (this.currentArrow === '↓' && keys.down) hit = true;
        }

        if (hit) {
            this.score++;
            this.arrowHitEffect = 15;
            this.arrowIndex++;
            audio.playCollect();

            // Add constellation star
            const angle = (this.arrowIndex / this.targetScore) * Math.PI * 2;
            const cx = 480 + Math.cos(angle) * 120;
            const cy = 270 + Math.sin(angle) * 80;
            const newStar = { x: cx, y: cy, alpha: 0 };
            this.constellationStars.push(newStar);

            // Add constellation line
            if (this.constellationStars.length > 1) {
                const prev = this.constellationStars[this.constellationStars.length - 2];
                this.constellationLines.push({ x1: prev.x, y1: prev.y, x2: cx, y2: cy, alpha: 0 });
            }

            particles.sparkle(cx, cy);

            if (this.score >= this.targetScore) {
                this.state = 'constellation';
                this.constellationTimer = 0;
                particles.colorExplosion(480, 270);
                audio.playKiss();
            } else {
                this.spawnArrow();
            }
        }

        // Timeout — miss
        if (this.arrowTimer > 120) {
            this.arrowIndex++;
            if (this.arrowIndex >= this.arrowPattern.length) this.arrowIndex = 0;
            this.spawnArrow();
        }
    }

    updateConstellation(keys) {
        this.constellationTimer++;

        // Animate constellation stars appearing
        this.constellationStars.forEach(s => { s.alpha = Math.min(1, s.alpha + 0.03); });
        this.constellationLines.forEach(l => { l.alpha = Math.min(1, l.alpha + 0.02); });
        this.nebulaeAlpha = Math.min(0.3, this.nebulaeAlpha + 0.005);

        if (this.constellationTimer === 1) {
            this.game.showDialogue('Yağmur 💜', 'Bak! Bizim takım yıldızımız! Sonsuza kadar seninle parlayacağız... 🌟❤️✨');
        }

        if (this.constellationTimer % 30 === 0 && this.constellationTimer < 200) {
            particles.floatingHearts(480, 270);
        }

        if (keys.space && !keys.spacePrev && this.constellationTimer > 120) {
            this.game.hideDialogue();
            this.fadeOut = true;
        }
    }

    draw(ctx) {
        const W = this.game.width;
        const H = this.game.height;

        // === SPACE BACKGROUND ===
        const spaceGrad = ctx.createRadialGradient(W / 2, H / 2, 50, W / 2, H / 2, 500);
        spaceGrad.addColorStop(0, '#0a0520');
        spaceGrad.addColorStop(0.5, '#0f0a25');
        spaceGrad.addColorStop(1, '#050210');
        ctx.fillStyle = spaceGrad;
        ctx.fillRect(0, 0, W, H);

        // Nebula effects
        if (this.nebulaeAlpha > 0 || this.state === 'dancing') {
            const nAlpha = this.state === 'constellation' ? this.nebulaeAlpha : 0.05;
            const neb1 = ctx.createRadialGradient(300, 200, 20, 300, 200, 200);
            neb1.addColorStop(0, `rgba(100, 30, 200, ${nAlpha})`);
            neb1.addColorStop(1, 'rgba(100, 30, 200, 0)');
            ctx.fillStyle = neb1;
            ctx.fillRect(0, 0, W, H);

            const neb2 = ctx.createRadialGradient(700, 350, 20, 700, 350, 180);
            neb2.addColorStop(0, `rgba(200, 50, 100, ${nAlpha * 0.7})`);
            neb2.addColorStop(1, 'rgba(200, 50, 100, 0)');
            ctx.fillStyle = neb2;
            ctx.fillRect(0, 0, W, H);
        }

        // === STARS ===
        this.stars.forEach(s => {
            const twinkle = 0.3 + Math.sin(s.phase) * 0.5 + 0.2;
            ctx.fillStyle = `rgba(255, 255, 255, ${twinkle})`;
            ctx.fillRect(s.x, s.y, s.size, s.size);
        });

        // === CONSTELLATION ===
        // Lines
        this.constellationLines.forEach(l => {
            ctx.strokeStyle = `rgba(255, 215, 0, ${l.alpha * 0.6})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(l.x1, l.y1);
            ctx.lineTo(l.x2, l.y2);
            ctx.stroke();
        });
        // Stars
        this.constellationStars.forEach(s => {
            // Glow
            const glow = ctx.createRadialGradient(s.x, s.y, 2, s.x, s.y, 15);
            glow.addColorStop(0, `rgba(255, 215, 0, ${s.alpha * 0.8})`);
            glow.addColorStop(1, `rgba(255, 215, 0, 0)`);
            ctx.fillStyle = glow;
            ctx.fillRect(s.x - 15, s.y - 15, 30, 30);
            // Star point
            ctx.fillStyle = `rgba(255, 255, 200, ${s.alpha})`;
            ctx.fillRect(s.x - 2, s.y - 2, 4, 4);
        });

        // Heart label on constellation
        if (this.state === 'constellation' && this.constellationTimer > 60) {
            ctx.fillStyle = `rgba(255, 200, 220, ${Math.min(1, (this.constellationTimer - 60) / 60)})`;
            ctx.font = '10px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.fillText('S ❤ Y', W / 2, 180);
            ctx.textAlign = 'left';
        }

        // === COSMIC DANCE FLOOR ===
        // Glowing circle floor
        const floorGrad = ctx.createRadialGradient(W / 2, H * 0.8, 10, W / 2, H * 0.8, 200);
        floorGrad.addColorStop(0, 'rgba(100, 60, 200, 0.15)');
        floorGrad.addColorStop(0.5, 'rgba(60, 30, 150, 0.08)');
        floorGrad.addColorStop(1, 'rgba(30, 10, 80, 0)');
        ctx.fillStyle = floorGrad;
        ctx.beginPath();
        ctx.ellipse(W / 2, H * 0.8, 200, 50, 0, 0, Math.PI * 2);
        ctx.fill();

        // === DANCING COUPLE ===
        ctx.save();
        ctx.translate(W / 2, H * 0.65);
        ctx.rotate(Math.sin(this.coupleAngle) * 0.05);
        const bobY = Math.sin(this.frame * 0.05) * 3;
        Sprites.drawSerdar(ctx, -30, bobY, this.frame, 1, 2.5);
        Sprites.drawYagmur(ctx, 20, bobY, this.frame, 2.5, 0.6);
        // Holding hands
        ctx.fillStyle = '#f0c8a0';
        ctx.fillRect(5, 38 + bobY, 15, 4);
        ctx.restore();

        // === CURRENT ARROW PROMPT ===
        if (this.state === 'dancing' && this.currentArrow) {
            const arrowAlpha = Math.min(1, this.arrowTimer / 20);
            const arrowScale = this.arrowHitEffect > 0 ? 1.3 : 1;

            ctx.save();
            ctx.translate(W / 2, 80);
            ctx.scale(arrowScale, arrowScale);
            // Background circle
            ctx.fillStyle = `rgba(100, 60, 200, ${arrowAlpha * 0.6})`;
            ctx.beginPath();
            ctx.arc(0, 0, 35, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = `rgba(200, 160, 255, ${arrowAlpha})`;
            ctx.lineWidth = 3;
            ctx.stroke();
            // Arrow text
            ctx.fillStyle = `rgba(255, 255, 255, ${arrowAlpha})`;
            ctx.font = '24px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(this.currentArrow, 0, 0);
            ctx.textAlign = 'left';
            ctx.textBaseline = 'alphabetic';
            ctx.restore();

            // Timer ring
            const timerProgress = 1 - (this.arrowTimer / 120);
            ctx.strokeStyle = `rgba(255, 215, 0, ${timerProgress})`;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(W / 2, 80, 40, -Math.PI / 2, -Math.PI / 2 + timerProgress * Math.PI * 2);
            ctx.stroke();
        }

        // === HUD ===
        ctx.fillStyle = 'rgba(15, 10, 30, 0.7)';
        ctx.fillRect(10, 10, 160, 36);
        ctx.strokeStyle = '#c44dff';
        ctx.lineWidth = 1;
        ctx.strokeRect(10, 10, 160, 36);
        ctx.fillStyle = '#ffc0cb';
        ctx.font = '10px "Press Start 2P"';
        ctx.fillText(`💫 ${this.score}/${this.targetScore}`, 20, 33);

        // Particles
        particles.draw(ctx);

        // Scene label
        ctx.fillStyle = 'rgba(200, 160, 230, 0.4)';
        ctx.font = '8px "Press Start 2P"';
        ctx.fillText('UZAY DANSI', 15, H - 10);

        // Transitions
        if (this.transitionAlpha > 0) {
            ctx.fillStyle = `rgba(0, 0, 0, ${this.transitionAlpha})`;
            ctx.fillRect(0, 0, W, H);
        }
        if (this.fadeOutAlpha > 0) {
            ctx.fillStyle = `rgba(0, 0, 0, ${this.fadeOutAlpha})`;
            ctx.fillRect(0, 0, W, H);
        }
    }
}
