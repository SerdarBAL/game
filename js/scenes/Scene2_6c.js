// ===== SCENE 2.6c: KAMP GECESİ (Camping Night) =====
class Scene2_6c {
    constructor(game) {
        this.game = game;
        this.frame = 0;

        // States: 'intro', 'campfire', 'stargazing', 'marshmallow', 'romantic', 'transition'
        this.state = 'intro';
        this.introTimer = 0;
        this.campfireTimer = 0;
        this.stargazeTimer = 0;
        this.marshmallowTimer = 0;
        this.romanticTimer = 0;

        // Stars
        this.stars = [];
        for (let i = 0; i < 150; i++) {
            this.stars.push({
                x: Math.random() * 960,
                y: Math.random() * 300,
                size: 0.5 + Math.random() * 2,
                twinklePhase: Math.random() * Math.PI * 2,
                speed: 0.02 + Math.random() * 0.03,
            });
        }

        // Shooting stars
        this.shootingStars = [];
        this.shootingStarTimer = 0;

        // Fireflies
        this.fireflies = [];
        for (let i = 0; i < 15; i++) {
            this.fireflies.push({
                x: 100 + Math.random() * 800,
                y: 200 + Math.random() * 200,
                phase: Math.random() * Math.PI * 2,
                speed: 0.3 + Math.random() * 0.5,
                radius: 30 + Math.random() * 50,
                cx: 100 + Math.random() * 800,
                cy: 200 + Math.random() * 200,
            });
        }

        // Fire particles
        this.fireParticles = [];

        // Marshmallow
        this.marshmallowRotation = 0;
        this.marshmallowColor = 0; // 0=white, 1=golden, 2=perfect
        this.marshmallowDone = false;

        // Constellations found
        this.constellationsFound = 0;
        this.constellationTargets = [
            { x: 200, y: 80, name: 'Büyük Ayı', found: false },
            { x: 500, y: 50, name: 'Küçük Ayı', found: false },
            { x: 750, y: 100, name: 'Kalp ★', found: false },
        ];

        // Transition
        this.transitionAlpha = 1;
        this.fadeIn = true;
        this.fadeOut = false;
        this.fadeOutAlpha = 0;

        audio.startMusic('scene2_6c');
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
            if (this.fadeOutAlpha >= 1) { this.game.switchScene('scene2_7'); }
            return;
        }

        // Stars twinkle
        this.stars.forEach(s => { s.twinklePhase += s.speed; });

        // Fireflies
        this.fireflies.forEach(f => {
            f.phase += 0.02;
            f.x = f.cx + Math.cos(f.phase * f.speed) * f.radius;
            f.y = f.cy + Math.sin(f.phase * f.speed * 0.7) * (f.radius * 0.5);
        });

        // Fire particles
        if (this.frame % 3 === 0) {
            this.fireParticles.push({
                x: 480 + (Math.random() - 0.5) * 30,
                y: 380,
                vy: -1 - Math.random() * 2,
                vx: (Math.random() - 0.5) * 0.5,
                life: 30 + Math.random() * 20,
                size: 3 + Math.random() * 4,
            });
        }
        this.fireParticles.forEach(p => {
            p.x += p.vx; p.y += p.vy; p.life--; p.size *= 0.97;
        });
        this.fireParticles = this.fireParticles.filter(p => p.life > 0);

        // Shooting stars
        this.shootingStarTimer++;
        if (this.shootingStarTimer % 200 === 0) {
            this.shootingStars.push({
                x: Math.random() * 600 + 100,
                y: Math.random() * 80 + 20,
                vx: 4 + Math.random() * 3,
                vy: 1.5 + Math.random(),
                life: 40,
            });
        }
        this.shootingStars.forEach(s => { s.x += s.vx; s.y += s.vy; s.life--; });
        this.shootingStars = this.shootingStars.filter(s => s.life > 0);

        switch (this.state) {
            case 'intro':
                this.introTimer++;
                if (this.introTimer === 1) {
                    this.game.showDialogue('Serdar 💙', 'Kamp gecesi! Ateşin başında yıldızları izleyelim ⛺🌟');
                }
                if (keys.space && !keys.spacePrev && this.introTimer > 60) {
                    this.game.hideDialogue();
                    this.state = 'stargazing';
                    this.game.showDialogue('✨', 'Yıldız kümelerine tıkla! 3 takım yıldızı bul! ⭐');
                }
                break;
            case 'stargazing':
                this.updateStargazing(keys);
                break;
            case 'marshmallow':
                this.updateMarshmallow(keys);
                break;
            case 'romantic':
                this.romanticTimer++;
                if (this.romanticTimer === 1) {
                    this.game.showDialogue('Yağmur 💜', 'Bu gece muhteşem... Yıldızlar, ateş, marshmallow ve sen. Mükemmel! ⛺❤️');
                }
                if (this.romanticTimer % 30 === 0 && this.romanticTimer < 150) {
                    particles.floatingHearts(480, 340);
                }
                if (keys.space && !keys.spacePrev && this.romanticTimer > 100) {
                    this.game.hideDialogue();
                    this.fadeOut = true;
                }
                break;
        }
    }

    updateStargazing(keys) {
        this.stargazeTimer++;
        if (this.stargazeTimer > 60) this.game.hideDialogue();

        const mouse = this.game.mouse;
        if (mouse.clicked) {
            this.constellationTargets.forEach(c => {
                if (!c.found && Math.abs(mouse.x - c.x) < 50 && Math.abs(mouse.y - c.y) < 50) {
                    c.found = true;
                    this.constellationsFound++;
                    audio.playClueFound();
                    particles.sparkle(c.x, c.y);

                    if (this.constellationsFound === 3) {
                        this.state = 'marshmallow';
                        this.marshmallowTimer = 0;
                        this.game.showDialogue('✨', 'Harika! Şimdi marshmallow kızartalım! Space ile çevir, doğru zamanda E ile al! 🍡');
                    }
                }
            });
        }
    }

    updateMarshmallow(keys) {
        this.marshmallowTimer++;
        if (this.marshmallowTimer > 120) this.game.hideDialogue();

        // Rotate marshmallow
        if (keys.space) {
            this.marshmallowRotation += 0.05;
            this.marshmallowColor += 0.005;
        }

        // Perfect golden zone: 0.6 - 0.8
        if (keys.interact && !keys.interactPrev && !this.marshmallowDone) {
            this.marshmallowDone = true;
            if (this.marshmallowColor >= 0.5 && this.marshmallowColor <= 0.9) {
                audio.playCollect();
                particles.colorExplosion(480, 360);
                this.game.showDialogue('Serdar 💙', 'Mükemmel kızarmış marshmallow! İkimize de! 🍡✨');
            } else {
                audio.playInteract();
                this.game.showDialogue('Serdar 💙', 'Biraz yanmış ama olsun, seninle her şey güzel! 🍡');
            }
            setTimeout(() => {
                this.game.hideDialogue();
                this.state = 'romantic';
                this.romanticTimer = 0;
            }, 2500);
        }
    }

    draw(ctx) {
        const W = this.game.width;
        const H = this.game.height;

        // === NIGHT SKY ===
        const skyGrad = ctx.createLinearGradient(0, 0, 0, H * 0.65);
        skyGrad.addColorStop(0, '#050520');
        skyGrad.addColorStop(0.5, '#0a0a35');
        skyGrad.addColorStop(1, '#1a1540');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, W, H * 0.65);

        // Milky Way band
        const milkyGrad = ctx.createLinearGradient(0, 80, W, 200);
        milkyGrad.addColorStop(0, 'rgba(100, 80, 180, 0)');
        milkyGrad.addColorStop(0.3, 'rgba(120, 100, 200, 0.06)');
        milkyGrad.addColorStop(0.5, 'rgba(150, 120, 220, 0.08)');
        milkyGrad.addColorStop(0.7, 'rgba(120, 100, 200, 0.06)');
        milkyGrad.addColorStop(1, 'rgba(100, 80, 180, 0)');
        ctx.fillStyle = milkyGrad;
        ctx.fillRect(0, 30, W, 200);

        // Stars
        this.stars.forEach(s => {
            const brightness = 0.3 + Math.sin(s.twinklePhase) * 0.5 + 0.2;
            ctx.fillStyle = `rgba(255, 255, 230, ${brightness})`;
            ctx.fillRect(s.x, s.y, s.size, s.size);
        });

        // Shooting stars
        this.shootingStars.forEach(s => {
            const alpha = s.life / 40;
            ctx.strokeStyle = `rgba(255, 255, 200, ${alpha})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(s.x, s.y);
            ctx.lineTo(s.x - s.vx * 5, s.y - s.vy * 5);
            ctx.stroke();
        });

        // Constellation markers
        this.constellationTargets.forEach(c => {
            if (c.found) {
                // Draw constellation glow
                ctx.fillStyle = 'rgba(255, 215, 0, 0.2)';
                ctx.beginPath();
                ctx.arc(c.x, c.y, 35, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#ffd700';
                ctx.font = '8px "Press Start 2P"';
                ctx.textAlign = 'center';
                ctx.fillText(c.name, c.x, c.y + 45);
                ctx.textAlign = 'left';
            } else if (this.state === 'stargazing') {
                // Subtle hint glow
                ctx.fillStyle = `rgba(255, 255, 200, ${0.05 + Math.sin(this.frame * 0.05) * 0.03})`;
                ctx.beginPath();
                ctx.arc(c.x, c.y, 30, 0, Math.PI * 2);
                ctx.fill();
            }
        });

        // === GROUND ===
        // Hill silhouette
        ctx.fillStyle = '#0a1520';
        ctx.beginPath();
        ctx.moveTo(0, H * 0.65);
        for (let i = 0; i <= W; i += 50) {
            ctx.lineTo(i, H * 0.65 - Math.sin(i * 0.005) * 20 - 10);
        }
        ctx.lineTo(W, H);
        ctx.lineTo(0, H);
        ctx.fill();

        // Trees silhouette
        ctx.fillStyle = '#05101a';
        for (let i = 0; i < 15; i++) {
            const tx = i * 70 + 20;
            const th = 40 + Math.sin(i * 1.2) * 20;
            ctx.beginPath();
            ctx.moveTo(tx - 15, H * 0.64);
            ctx.lineTo(tx, H * 0.64 - th);
            ctx.lineTo(tx + 15, H * 0.64);
            ctx.fill();
        }

        // Grass
        ctx.fillStyle = '#152530';
        ctx.fillRect(0, H * 0.75, W, H * 0.25);

        // === TENT ===
        ctx.fillStyle = '#c04040';
        ctx.beginPath();
        ctx.moveTo(250, H * 0.75);
        ctx.lineTo(310, H * 0.5);
        ctx.lineTo(370, H * 0.75);
        ctx.fill();
        ctx.fillStyle = '#a03030';
        ctx.beginPath();
        ctx.moveTo(310, H * 0.5);
        ctx.lineTo(370, H * 0.75);
        ctx.lineTo(310, H * 0.72);
        ctx.fill();
        // Tent opening
        ctx.fillStyle = '#1a1525';
        ctx.beginPath();
        ctx.moveTo(290, H * 0.75);
        ctx.lineTo(310, H * 0.58);
        ctx.lineTo(330, H * 0.75);
        ctx.fill();

        // === CAMPFIRE ===
        // Log ring
        ctx.fillStyle = '#4a3020';
        ctx.fillRect(460, H * 0.76, 40, 8);
        ctx.fillRect(455, H * 0.78, 50, 6);
        // Fire
        this.fireParticles.forEach(p => {
            const t = 1 - p.life / 50;
            const r = 255;
            const g = Math.floor(150 - t * 100);
            const b = Math.floor(30 - t * 30);
            const a = (p.life / 50) * 0.8;
            ctx.fillStyle = `rgba(${r},${g},${b},${a})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        });
        // Core fire glow
        const coreGlow = ctx.createRadialGradient(480, H * 0.74, 5, 480, H * 0.74, 60);
        coreGlow.addColorStop(0, 'rgba(255, 200, 80, 0.3)');
        coreGlow.addColorStop(1, 'rgba(255, 150, 30, 0)');
        ctx.fillStyle = coreGlow;
        ctx.fillRect(420, H * 0.6, 120, 120);

        // === FIREFLIES ===
        this.fireflies.forEach(f => {
            const glow = 0.3 + Math.sin(f.phase * 2) * 0.4 + 0.3;
            ctx.fillStyle = `rgba(180, 255, 100, ${glow * 0.5})`;
            ctx.beginPath();
            ctx.arc(f.x, f.y, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = `rgba(200, 255, 150, ${glow})`;
            ctx.fillRect(f.x - 1, f.y - 1, 3, 3);
        });

        // === COUPLE sitting by fire ===
        Sprites.drawSerdar(ctx, 540, H * 0.58, 0, -1, 2.5);
        Sprites.drawYagmur(ctx, 590, H * 0.58, this.frame, 2.5, 0.4);

        // === MARSHMALLOW (during marshmallow state) ===
        if (this.state === 'marshmallow') {
            // Stick
            ctx.fillStyle = '#6b4020';
            ctx.save();
            ctx.translate(560, H * 0.65);
            ctx.rotate(-0.5 + this.marshmallowRotation);
            ctx.fillRect(0, 0, 3, 50);
            // Marshmallow on stick
            const mColor = this.marshmallowColor;
            const r = Math.min(255, 240 + mColor * 50);
            const g = Math.max(100, 240 - mColor * 200);
            const b = Math.max(50, 220 - mColor * 250);
            ctx.fillStyle = `rgb(${r},${g},${b})`;
            ctx.fillRect(-5, 48, 13, 12);
            ctx.restore();

            // Progress bar
            ctx.fillStyle = 'rgba(0,0,0,0.5)';
            ctx.fillRect(W / 2 - 80, H - 40, 160, 16);
            const ratio = Math.min(1, this.marshmallowColor);
            const barColor = ratio >= 0.5 && ratio <= 0.9 ? '#4a4' : ratio > 0.9 ? '#a44' : '#aaa';
            ctx.fillStyle = barColor;
            ctx.fillRect(W / 2 - 78, H - 38, 156 * ratio, 12);
            ctx.fillStyle = '#fff';
            ctx.font = '7px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.fillText('Space: Çevir   E: Al!', W / 2, H - 48);
            ctx.textAlign = 'left';
        }

        // === HUD ===
        if (this.state === 'stargazing') {
            ctx.fillStyle = 'rgba(15, 10, 30, 0.7)';
            ctx.fillRect(10, 10, 200, 36);
            ctx.strokeStyle = '#ffd700';
            ctx.lineWidth = 1;
            ctx.strokeRect(10, 10, 200, 36);
            ctx.fillStyle = '#ffd700';
            ctx.font = '10px "Press Start 2P"';
            ctx.fillText(`⭐ ${this.constellationsFound}/3 takım yıldız`, 20, 33);
        }

        // Particles
        particles.draw(ctx);

        // Scene label
        ctx.fillStyle = 'rgba(180, 255, 100, 0.4)';
        ctx.font = '8px "Press Start 2P"';
        ctx.fillText('KAMP GECESİ', 15, 25);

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
