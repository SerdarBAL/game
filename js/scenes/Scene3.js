// ===== SCENE 3: THE ENDLESS GARDEN =====
class Scene3 {
    constructor(game) {
        this.game = game;
        this.frame = 0;

        // Couple position (flying together)
        this.couple = {
            x: game.width / 2 - 30,
            y: game.height - 120,
            vx: 0, vy: 0,
            width: 60, height: 50,
        };

        // State: 'intro', 'flying', 'ending', 'final'
        this.state = 'intro';
        this.introTimer = 0;
        this.endingTimer = 0;

        // Hearts to collect
        this.loveReasons = [
            'Gülüşün 😊',
            'Zekan 🧠',
            'Yazdıkların ✍️',
            'Sıcaklığın 🌞',
            'Gözlerin 👀',
            'Neşen 🎵',
            'Sabrın 🌸',
            'Sevgin ❤️',
            'Cesarettin 🦋',
            'Varlığın 🌙',
        ];

        this.hearts = [];
        this.collectedHearts = 0;
        this.requiredHearts = 8;
        this.spawnHearts();

        // Floating text bubbles
        this.textBubbles = [];

        // Moon
        this.moonY = -100;
        this.moonTargetY = 80;
        this.moonRadius = 50;

        // Camera
        this.camera = { y: 0 };

        // Garden background elements
        this.gardenElements = [];
        this.generateGarden();

        // Stars
        this.stars = [];
        for (let i = 0; i < 80; i++) {
            this.stars.push({
                x: Math.random() * game.width,
                y: -2000 + Math.random() * 3000,
                size: 1 + Math.random() * 2,
                twinkle: Math.random() * Math.PI * 2,
            });
        }

        // Pilav floating on a cloud!
        this.pilav = {
            offsetX: 80,  // offset from couple
            offsetY: -40,
            cloudBob: 0,
            starX: 0,
            starY: 0,
            chasingStarAngle: 0,
        };

        // Transition
        this.transitionAlpha = 1; // fade in
        this.fadeIn = true;

        audio.startMusic('scene3');
    }

    spawnHearts() {
        for (let i = 0; i < this.requiredHearts + 4; i++) {
            this.hearts.push({
                x: 60 + Math.random() * (this.game.width - 120),
                y: this.game.height - 200 - i * 120 - Math.random() * 80,
                collected: false,
                size: 12 + Math.random() * 4,
                bobOffset: Math.random() * Math.PI * 2,
                color: ['#ff6b9d', '#ff9dcf', '#c44dff', '#ff4488'][Math.floor(Math.random() * 4)],
                reasonIdx: i % this.loveReasons.length,
            });
        }
    }

    generateGarden() {
        // Trees, bushes, flowers at various heights
        for (let i = 0; i < 30; i++) {
            this.gardenElements.push({
                type: ['tree', 'bush', 'flower_cluster'][Math.floor(Math.random() * 3)],
                x: Math.random() * this.game.width,
                y: this.game.height - 50 - i * 100 - Math.random() * 60,
                size: 10 + Math.random() * 20,
                color: ['#2d8a4e', '#4aa86b', '#6bc48a', '#3d9960'][Math.floor(Math.random() * 4)],
            });
        }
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

        switch (this.state) {
            case 'intro':
                this.introTimer++;
                // Show intro message
                if (this.introTimer === 1) {
                    this.game.showDialogue('✨', 'Antigravity Modu aktif! Ok tuşları ve Space ile birlikte uçun, kalpleri toplayın!');
                }
                if (keys.space && !keys.spacePrev && this.introTimer > 30) {
                    this.game.hideDialogue();
                    this.state = 'flying';
                }
                break;

            case 'flying':
                this.updateFlying(keys);
                break;

            case 'ending':
                this.updateEnding();
                break;

            case 'final':
                // Show final screen
                break;
        }
    }

    updateFlying(keys) {
        // Antigravity controls
        const thrustPower = 0.35;
        const maxSpeed = 5;
        const friction = 0.97;

        if (keys.left) this.couple.vx -= thrustPower;
        if (keys.right) this.couple.vx += thrustPower;
        if (keys.up || keys.space) this.couple.vy -= thrustPower;
        if (keys.down) this.couple.vy += thrustPower;

        // Light upward drift
        this.couple.vy -= 0.05;

        // Clamp speed
        this.couple.vx = Math.max(-maxSpeed, Math.min(maxSpeed, this.couple.vx));
        this.couple.vy = Math.max(-maxSpeed, Math.min(maxSpeed, this.couple.vy));

        // Friction
        this.couple.vx *= friction;
        this.couple.vy *= friction;

        // Move
        this.couple.x += this.couple.vx;
        this.couple.y += this.couple.vy;

        // Bounds
        this.couple.x = Math.max(10, Math.min(this.game.width - this.couple.width - 10, this.couple.x));

        // Sparkle trail
        if (this.frame % 3 === 0) {
            particles.emit(
                this.couple.x + this.couple.width / 2,
                this.couple.y + this.couple.height,
                1, {
                spread: 2,
                baseVy: 1,
                life: 25,
                size: 2,
                colors: ['#ffd700', '#ff6b9d', '#c44dff', '#a5d8ff'],
                gravity: 0.02,
            }
            );
        }

        // Camera follows couple
        const targetCamY = this.couple.y - this.game.height / 2;
        this.camera.y += (targetCamY - this.camera.y) * 0.06;

        // Heart collection
        this.hearts.forEach(h => {
            if (h.collected) return;
            const dx = (this.couple.x + this.couple.width / 2) - h.x;
            const dy = (this.couple.y + this.couple.height / 2) - h.y;
            if (Math.sqrt(dx * dx + dy * dy) < 40) {
                h.collected = true;
                this.collectedHearts++;
                audio.playCollect();
                particles.sparkle(h.x, h.y);
                particles.floatingHearts(h.x, h.y);

                // Add text bubble
                this.textBubbles.push({
                    text: this.loveReasons[h.reasonIdx],
                    x: h.x,
                    y: h.y,
                    life: 150,
                    maxLife: 150,
                });

                // Check win
                if (this.collectedHearts >= this.requiredHearts) {
                    setTimeout(() => {
                        this.state = 'ending';
                    }, 1500);
                }
            }
        });

        // Update text bubbles
        this.textBubbles.forEach(b => {
            b.y -= 0.3;
            b.life--;
        });
        this.textBubbles = this.textBubbles.filter(b => b.life > 0);
    }

    updateEnding() {
        this.endingTimer++;

        // Couple flies up to the moon
        const targetY = this.moonTargetY + this.moonRadius + 60;
        this.couple.vy = -2;
        this.couple.y += this.couple.vy;
        this.couple.x += (this.game.width / 2 - 30 - this.couple.x) * 0.03;

        // Camera follows
        const targetCamY = this.couple.y - this.game.height / 2;
        this.camera.y += (targetCamY - this.camera.y) * 0.04;

        // Continuous sparkle
        if (this.frame % 2 === 0) {
            particles.emit(
                this.couple.x + this.couple.width / 2,
                this.couple.y + this.couple.height,
                2, {
                spread: 4,
                life: 40,
                size: 3,
                colors: ['#ffd700', '#ff6b9d', '#c44dff'],
                gravity: 0.02,
            }
            );
        }

        // Pilav chases a floating star during ending
        this.pilav.chasingStarAngle += 0.03;
        this.pilav.starX = Math.cos(this.pilav.chasingStarAngle) * 30;
        this.pilav.starY = Math.sin(this.pilav.chasingStarAngle) * 15 - 50;

        // When couple reaches the moon
        if (this.couple.y < this.camera.y - 200 || this.endingTimer > 400) {
            this.state = 'final';
            audio.stopMusic();
            audio.fadeBgMusic(3000);

            // Play final chord
            if (audio.initialized) {
                audio.playNote(262, 2, 'sine', audio.musicGain);
                audio.playNote(330, 2, 'sine', audio.musicGain);
                audio.playNote(392, 2, 'sine', audio.musicGain);
            }

            // Show final screen
            document.getElementById('final-screen').classList.add('active');
        }
    }

    draw(ctx) {
        const W = this.game.width;
        const H = this.game.height;
        const cy = this.camera.y;

        // === SKY GRADIENT ===
        const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
        // Sky color changes based on height (higher = darker/more space-like)
        const heightFactor = Math.min(1, Math.max(0, -cy / 1500));
        const r1 = Math.floor(25 - heightFactor * 15);
        const g1 = Math.floor(15 - heightFactor * 10);
        const b1 = Math.floor(45 + heightFactor * 10);
        skyGrad.addColorStop(0, `rgb(${r1}, ${g1}, ${b1})`);
        skyGrad.addColorStop(0.5, `rgb(${r1 + 20}, ${g1 + 15}, ${b1 + 15})`);
        skyGrad.addColorStop(1, `rgb(${r1 + 10}, ${g1 + 25}, ${b1 + 10})`);
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, W, H);

        // === STARS ===
        this.stars.forEach(s => {
            const sy = s.y - cy * 0.2;
            if (sy > -10 && sy < H + 10) {
                const alpha = 0.3 + Math.sin(this.frame * 0.02 + s.twinkle) * 0.4;
                Sprites.drawStar(ctx, s.x, sy, s.size, alpha);
            }
        });

        // === MOON ===
        const moonScreenY = this.moonTargetY - cy * 0.15;
        if (moonScreenY > -this.moonRadius * 4 && moonScreenY < H + this.moonRadius * 4) {
            Sprites.drawMoon(ctx, W / 2, moonScreenY, this.moonRadius);
        }

        // === GARDEN ELEMENTS ===
        this.gardenElements.forEach(el => {
            const ey = el.y - cy;
            if (ey > -50 && ey < H + 50) {
                ctx.fillStyle = el.color;
                if (el.type === 'tree') {
                    // Trunk
                    ctx.fillStyle = '#6b4c2a';
                    ctx.fillRect(el.x + el.size / 2 - 3, ey, 6, el.size);
                    // Canopy
                    ctx.fillStyle = el.color;
                    ctx.beginPath();
                    ctx.arc(el.x + el.size / 2, ey - el.size / 3, el.size / 2, 0, Math.PI * 2);
                    ctx.fill();
                } else if (el.type === 'bush') {
                    ctx.fillStyle = el.color;
                    ctx.beginPath();
                    ctx.arc(el.x, ey, el.size / 3, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.beginPath();
                    ctx.arc(el.x + el.size / 3, ey - 3, el.size / 3, 0, Math.PI * 2);
                    ctx.fill();
                } else {
                    Sprites.drawFlower(ctx, el.x, ey, el.size / 3, el.color);
                }
            }
        });

        // === GROUND (at bottom) ===
        const groundY = this.game.height - 30 - cy;
        if (groundY < H + 50) {
            // Grass gradient
            const grassGrad = ctx.createLinearGradient(0, groundY, 0, groundY + 100);
            grassGrad.addColorStop(0, '#3d8a50');
            grassGrad.addColorStop(1, '#2a6b3a');
            ctx.fillStyle = grassGrad;
            ctx.fillRect(0, groundY, W, 200);

            // Grass blades
            ctx.fillStyle = '#4aa86b';
            for (let i = 0; i < W; i += 8) {
                const h = 5 + Math.sin(i * 0.1 + this.frame * 0.03) * 3;
                ctx.fillRect(i, groundY - h, 3, h);
            }

            // Ground flowers
            for (let i = 0; i < W; i += 40) {
                const fx = i + 10 + Math.sin(i) * 5;
                Sprites.drawFlower(ctx, fx, groundY - 3, 4,
                    ['#ff9dcf', '#ffc0cb', '#ffe5a0', '#d4b3ff'][i % 4]);
            }
        }

        // === HEARTS ===
        this.hearts.forEach(h => {
            if (h.collected) return;
            const hy = h.y - cy;
            if (hy > -30 && hy < H + 30) {
                const bob = Math.sin(this.frame * 0.04 + h.bobOffset) * 8;
                Sprites.drawHeart(ctx, h.x, hy + bob, h.size, h.color);
            }
        });

        // === COUPLE ===
        const coupleScreenY = this.couple.y - cy;
        Sprites.drawCouple(ctx, this.couple.x, coupleScreenY, this.frame, 2.5);

        // Trail glow behind couple
        const trailGrad = ctx.createRadialGradient(
            this.couple.x + this.couple.width / 2, coupleScreenY + this.couple.height / 2,
            5, this.couple.x + this.couple.width / 2, coupleScreenY + this.couple.height / 2, 40
        );
        trailGrad.addColorStop(0, 'rgba(255, 215, 100, 0.15)');
        trailGrad.addColorStop(1, 'rgba(255, 215, 100, 0)');
        ctx.fillStyle = trailGrad;
        ctx.beginPath();
        ctx.arc(this.couple.x + this.couple.width / 2, coupleScreenY + this.couple.height / 2, 40, 0, Math.PI * 2);
        ctx.fill();

        // === PILAV ON A CLOUD ===
        const pilavCloudBob = Math.sin(this.frame * 0.03) * 6;
        const pilavX = this.couple.x + this.pilav.offsetX;
        const pilavY = coupleScreenY + this.pilav.offsetY + pilavCloudBob;

        // Cloud
        Sprites.drawCloud(ctx, pilavX + 15, pilavY + 18, 1.8);

        // Pilav sleeping on the cloud
        Sprites.drawPilav(ctx, pilavX, pilavY - 5, this.frame, 2, 'sleeping');

        // Floating star that Pilav dreams about (during ending, Pilav "chases" it)
        if (this.state === 'ending') {
            const starX = pilavX + 15 + this.pilav.starX;
            const starY = pilavY + this.pilav.starY;
            Sprites.drawStar(ctx, starX, starY, 4, 0.8 + Math.sin(this.frame * 0.1) * 0.2);
            // Pilav awake and looking at star
            Sprites.drawPilav(ctx, pilavX, pilavY - 5, this.frame, 2, 'awake');
        }

        // === TEXT BUBBLES ===
        this.textBubbles.forEach(b => {
            const by = b.y - cy;
            const alpha = b.life / b.maxLife;
            ctx.globalAlpha = alpha;

            // Bubble background
            ctx.fillStyle = 'rgba(30, 15, 50, 0.85)';
            const metrics = ctx.measureText ? 200 : 200;
            ctx.font = '12px "Press Start 2P"';
            const tw = ctx.measureText(b.text).width;
            const bx = b.x - tw / 2 - 12;
            const bWidth = tw + 24;

            // Rounded rect
            ctx.beginPath();
            const rad = 10;
            ctx.moveTo(bx + rad, by - 16);
            ctx.lineTo(bx + bWidth - rad, by - 16);
            ctx.quadraticCurveTo(bx + bWidth, by - 16, bx + bWidth, by - 16 + rad);
            ctx.lineTo(bx + bWidth, by + 12 - rad);
            ctx.quadraticCurveTo(bx + bWidth, by + 12, bx + bWidth - rad, by + 12);
            ctx.lineTo(bx + rad, by + 12);
            ctx.quadraticCurveTo(bx, by + 12, bx, by + 12 - rad);
            ctx.lineTo(bx, by - 16 + rad);
            ctx.quadraticCurveTo(bx, by - 16, bx + rad, by - 16);
            ctx.fill();

            // Border
            ctx.strokeStyle = '#ff6b9d';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Text
            ctx.fillStyle = '#ffc0cb';
            ctx.textAlign = 'center';
            ctx.fillText(b.text, b.x, by + 2);
            ctx.textAlign = 'left';

            ctx.globalAlpha = 1;
        });

        // Particles
        particles.draw(ctx);

        // === HUD ===
        // Heart counter
        ctx.fillStyle = 'rgba(15, 10, 30, 0.7)';
        ctx.fillRect(W - 180, 10, 170, 36);
        ctx.strokeStyle = '#ff6b9d';
        ctx.lineWidth = 1;
        ctx.strokeRect(W - 180, 10, 170, 36);

        Sprites.drawHeart(ctx, W - 165, 22, 10, '#ff6b9d', false);
        ctx.fillStyle = '#ffc0cb';
        ctx.font = '12px "Press Start 2P"';
        ctx.fillText(`${this.collectedHearts} / ${this.requiredHearts}`, W - 145, 33);

        // === FADE ===
        if (this.transitionAlpha > 0) {
            ctx.fillStyle = `rgba(255, 255, 255, ${this.transitionAlpha})`;
            ctx.fillRect(0, 0, W, H);
        }
    }
}
