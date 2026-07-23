// ===== SCENE 2.8c: SEINE RIVER CRUISE =====
class Scene2_8c {
    constructor(game) {
        this.game = game;
        this.frame = 0;

        // States: 'boarding', 'cruising', 'romantic'
        this.state = 'boarding';
        this.boardingTimer = 0;
        this.cruisingTimer = 0;
        this.romanticTimer = 0;

        // Scroll offset for river movement
        this.scrollOffset = 0;

        // Boat rocking
        this.boatRock = 0;

        // 4 landmarks along the river
        this.landmarks = [
            { name: 'Notre-Dame', x: 400, passed: false },
            { name: 'Louvre', x: 900, passed: false },
            { name: "Musée d'Orsay", x: 1400, passed: false },
            { name: 'Eiffel', x: 1900, passed: false },
        ];
        this.landmarksPassed = 0;
        this.dialogueCooldown = 0;

        // Water sparkles
        this.sparkles = [];

        // Floating lanterns
        this.lanterns = [];
        for (let i = 0; i < 6; i++) {
            this.lanterns.push({
                x: 100 + i * 160,
                y: 60 + Math.random() * 40,
                phase: Math.random() * Math.PI * 2,
            });
        }

        // Transition
        this.transitionAlpha = 1;
        this.fadeIn = true;
        this.fadeOut = false;
        this.fadeOutAlpha = 0;

        audio.startMusic('scene2_8c');
    }

    update(keys) {
        this.frame++;
        particles.update();

        if (this.fadeIn) {
            this.transitionAlpha -= 0.02;
            if (this.transitionAlpha <= 0) {
                this.transitionAlpha = 0;
                this.fadeIn = false;
            }
        }

        if (this.fadeOut) {
            this.fadeOutAlpha += 0.012;
            if (this.fadeOutAlpha >= 1) {
                this.game.switchScene('scene2_9');
            }
            return;
        }

        this.boatRock = Math.sin(this.frame * 0.03) * 3;

        if (this.frame % 8 === 0) {
            this.sparkles.push({
                x: Math.random() * 960,
                y: 320 + Math.random() * 100,
                life: 30 + Math.random() * 20,
                size: 1 + Math.random() * 2,
            });
        }
        this.sparkles.forEach(s => { s.life--; });
        this.sparkles = this.sparkles.filter(s => s.life > 0);

        this.lanterns.forEach(l => {
            l.phase += 0.01;
            l.x -= 0.3;
            if (l.x < -20) l.x = 980;
        });

        switch (this.state) {
            case 'boarding':
                this.boardingTimer++;
                if (this.boardingTimer === 1) {
                    this.game.showDialogue('Serdar 💙', 'Seine Nehri\'nde tekne gezisi! Paris ışıklarını izleyelim 🚤🌙');
                }
                if (keys.space && !keys.spacePrev && this.boardingTimer > 60) {
                    this.game.hideDialogue();
                    this.state = 'cruising';
                }
                break;
            case 'cruising':
                this.updateCruising(keys);
                break;
            case 'romantic':
                this.romanticTimer++;
                if (this.romanticTimer === 1) {
                    this.game.showDialogue('Yağmur 💜', 'Seine\'de gece... Işıklar, su sesleri ve sen. Paris\'in en güzel gecesi! 🌙💜');
                }
                if (this.romanticTimer % 25 === 0 && this.romanticTimer < 150) {
                    particles.floatingHearts(480, 280);
                }
                if (keys.space && !keys.spacePrev && this.romanticTimer > 100) {
                    this.game.hideDialogue();
                    this.fadeOut = true;
                }
                break;
        }
    }

    updateCruising(keys) {
        this.cruisingTimer++;
        this.scrollOffset += 1.2;

        // Landmark dialogue cooldown
        if (this.dialogueCooldown > 0) this.dialogueCooldown--;

        this.landmarks.forEach(l => {
            const screenX = l.x - this.scrollOffset * 0.8;
            // Wide window: 200-500 range so landmarks are not missed
            if (!l.passed && screenX < 500 && screenX > 200) {
                l.passed = true;
                this.landmarksPassed++;
                audio.playCollect();
                particles.sparkle(480, 200);

                const dialogues = {
                    'Notre-Dame': ['✨', 'Notre-Dame! Gotik mimarinin harikası! 🏰'],
                    'Louvre': ['✨', 'Louvre Müzesi! Mona Lisa buradan selam veriyor! 🖼️'],
                    "Musée d'Orsay": ['✨', 'Orsay Müzesi! İmpresyonist sanatın evi! 🎨'],
                    'Eiffel': ['✨', 'Eyfel Kulesi ışıl ışıl parlıyor! Muhteşem! 🗼✨'],
                };
                const d = dialogues[l.name];
                if (d) this.game.showDialogue(d[0], d[1]);
                setTimeout(() => this.game.hideDialogue(), 3000);
            }
        });

        // After all 4 landmarks passed, transition to romantic state
        if (this.landmarksPassed >= 4 && this.cruisingTimer > 200) {
            this.state = 'romantic';
            this.romanticTimer = 0;
            this.game.hideDialogue();
        }
    }

    draw(ctx) {
        const W = this.game.width;
        const H = this.game.height;

        // === NIGHT SKY ===
        const skyGrad = ctx.createLinearGradient(0, 0, 0, H * 0.5);
        skyGrad.addColorStop(0, '#0a0a2e');
        skyGrad.addColorStop(1, '#1a1a4e');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, W, H);

        // Stars
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        for (let i = 0; i < 50; i++) {
            const sx = (i * 137 + 23) % W;
            const sy = (i * 97 + 11) % (H * 0.35);
            const twinkle = 0.3 + 0.7 * Math.abs(Math.sin(this.frame * 0.02 + i));
            ctx.globalAlpha = twinkle * 0.6;
            ctx.fillRect(sx, sy, 2, 2);
        }
        ctx.globalAlpha = 1;

        // Moon
        ctx.fillStyle = '#fffbe0';
        ctx.beginPath();
        ctx.arc(W - 100, 60, 25, 0, Math.PI * 2);
        ctx.fill();
        const moonGlow = ctx.createRadialGradient(W - 100, 60, 10, W - 100, 60, 60);
        moonGlow.addColorStop(0, 'rgba(255, 251, 224, 0.15)');
        moonGlow.addColorStop(1, 'rgba(255, 251, 224, 0)');
        ctx.fillStyle = moonGlow;
        ctx.fillRect(W - 160, 0, 120, 120);

        // === DISTANT BUILDINGS (Paris skyline) ===
        ctx.fillStyle = '#15153a';
        for (let i = 0; i < 20; i++) {
            const bx = (i * 55 - this.scrollOffset * 0.15) % (W + 100) - 50;
            const bh = 40 + Math.sin(i * 1.3) * 25;
            ctx.fillRect(bx, H * 0.38 - bh, 45, bh + 10);
        }

        // Eiffel Tower silhouette (distant)
        ctx.fillStyle = '#1a1a40';
        const eiffelX = (750 - this.scrollOffset * 0.1) % (W + 200);
        ctx.beginPath();
        ctx.moveTo(eiffelX - 15, H * 0.38);
        ctx.lineTo(eiffelX, H * 0.38 - 90);
        ctx.lineTo(eiffelX + 15, H * 0.38);
        ctx.fill();

        // === RIVERBANKS ===
        ctx.fillStyle = '#2a3a28';
        ctx.fillRect(0, H * 0.38, W, 15);

        // === RIVER (Seine) ===
        const riverGrad = ctx.createLinearGradient(0, H * 0.40, 0, H * 0.85);
        riverGrad.addColorStop(0, '#0c1530');
        riverGrad.addColorStop(0.5, '#101840');
        riverGrad.addColorStop(1, '#0a1028');
        ctx.fillStyle = riverGrad;
        ctx.fillRect(0, H * 0.40, W, H * 0.45);

        // River reflections (city lights)
        for (let i = 0; i < 12; i++) {
            const rx = (i * 85 - this.scrollOffset * 0.3) % (W + 50) - 25;
            const ry = H * 0.45 + Math.sin(this.frame * 0.05 + i) * 5;
            const rGrad = ctx.createLinearGradient(rx, ry, rx, ry + 60);
            rGrad.addColorStop(0, 'rgba(255, 200, 80, 0.15)');
            rGrad.addColorStop(1, 'rgba(255, 200, 80, 0)');
            ctx.fillStyle = rGrad;
            ctx.fillRect(rx, ry, 4, 60);
        }

        // Water sparkles
        this.sparkles.forEach(s => {
            ctx.fillStyle = `rgba(200, 220, 255, ${s.life / 50})`;
            ctx.fillRect(s.x, s.y + Math.sin(this.frame * 0.05 + s.x) * 3, s.size, s.size);
        });

        // === LANDMARKS (as buildings on the bank) ===
        this.landmarks.forEach(l => {
            const screenX = l.x - this.scrollOffset * 0.8;
            if (screenX > -100 && screenX < W + 100) {
                // Building silhouette
                ctx.fillStyle = l.passed ? '#3a2a5a' : '#2a1a4a';
                const lh = l.name === 'Eiffel' ? 80 : 50;
                const lw = l.name === 'Eiffel' ? 30 : 60;

                if (l.name === 'Eiffel') {
                    // Eiffel tower shape
                    ctx.beginPath();
                    ctx.moveTo(screenX - 20, H * 0.38);
                    ctx.lineTo(screenX, H * 0.38 - lh);
                    ctx.lineTo(screenX + 20, H * 0.38);
                    ctx.fill();
                } else {
                    ctx.fillRect(screenX - lw / 2, H * 0.38 - lh, lw, lh);
                }

                // Landmark label
                if (l.passed) {
                    ctx.fillStyle = '#ffd700';
                } else {
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
                }
                ctx.font = '8px "Press Start 2P"';
                ctx.textAlign = 'center';
                ctx.fillText(l.name, screenX, H * 0.38 - lh - 8);
                ctx.textAlign = 'left';

                // Glow if passed
                if (l.passed) {
                    ctx.fillStyle = 'rgba(255, 215, 0, 0.08)';
                    ctx.beginPath();
                    ctx.arc(screenX, H * 0.38 - lh / 2, 40, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        });

        // === FLOATING LANTERNS ===
        this.lanterns.forEach(l => {
            const ly = l.y + Math.sin(l.phase) * 8;
            // Lantern glow
            const lGlow = ctx.createRadialGradient(l.x, ly, 2, l.x, ly, 15);
            lGlow.addColorStop(0, 'rgba(255, 180, 50, 0.4)');
            lGlow.addColorStop(1, 'rgba(255, 180, 50, 0)');
            ctx.fillStyle = lGlow;
            ctx.fillRect(l.x - 15, ly - 15, 30, 30);
            // Lantern body
            ctx.fillStyle = '#ff9030';
            ctx.fillRect(l.x - 3, ly - 4, 6, 8);
            ctx.fillStyle = '#ffb060';
            ctx.fillRect(l.x - 2, ly - 2, 4, 4);
        });

        // === BOAT ===
        const boatX = W * 0.35;
        const boatY = H * 0.62 + this.boatRock;

        // Boat body
        ctx.fillStyle = '#4a3020';
        ctx.beginPath();
        ctx.moveTo(boatX - 60, boatY);
        ctx.lineTo(boatX - 70, boatY + 20);
        ctx.lineTo(boatX + 70, boatY + 20);
        ctx.lineTo(boatX + 60, boatY);
        ctx.closePath();
        ctx.fill();

        // Boat deck
        ctx.fillStyle = '#5a4030';
        ctx.fillRect(boatX - 55, boatY - 2, 110, 5);

        // Boat railing
        ctx.strokeStyle = '#8a7060';
        ctx.lineWidth = 1;
        for (let i = -50; i <= 50; i += 15) {
            ctx.beginPath();
            ctx.moveTo(boatX + i, boatY - 2);
            ctx.lineTo(boatX + i, boatY - 10);
            ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(boatX - 50, boatY - 10);
        ctx.lineTo(boatX + 50, boatY - 10);
        ctx.stroke();

        // Couple on boat
        Sprites.drawSerdar(ctx, boatX - 25, boatY - 35, 0, 1, 2);
        Sprites.drawYagmur(ctx, boatX + 5, boatY - 35, this.frame, 2, 0.4);

        // Water ripples under boat
        ctx.strokeStyle = 'rgba(150, 180, 220, 0.2)';
        ctx.lineWidth = 1;
        for (let r = 0; r < 3; r++) {
            const ry = boatY + 22 + r * 6;
            ctx.beginPath();
            for (let rx = boatX - 80; rx < boatX + 80; rx += 5) {
                const wave = Math.sin((rx + this.frame * 2) * 0.05) * 2;
                if (rx === boatX - 80) {
                    ctx.moveTo(rx, ry + wave);
                } else {
                    ctx.lineTo(rx, ry + wave);
                }
            }
            ctx.stroke();
        }

        // Bottom riverbank
        ctx.fillStyle = '#2a3a28';
        ctx.fillRect(0, H * 0.85, W, H * 0.15);

        // Particles
        particles.draw(ctx);

        // === HUD: Landmarks passed ===
        ctx.fillStyle = 'rgba(15, 10, 30, 0.7)';
        ctx.fillRect(10, 10, 220, 36);
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 1;
        ctx.strokeRect(10, 10, 220, 36);
        ctx.fillStyle = '#ffd700';
        ctx.font = '9px "Press Start 2P"';
        ctx.fillText(`🏛️ ${this.landmarksPassed}/4 Landmark`, 20, 33);

        // Scene label
        ctx.fillStyle = 'rgba(200, 160, 230, 0.4)';
        ctx.font = '8px "Press Start 2P"';
        ctx.fillText('SEİNE GEZİSİ', 15, H - 10);

        // Transitions
        if (this.transitionAlpha > 0) {
            ctx.fillStyle = `rgba(0, 0, 30, ${this.transitionAlpha})`;
            ctx.fillRect(0, 0, W, H);
        }
        if (this.fadeOutAlpha > 0) {
            ctx.fillStyle = `rgba(0, 0, 30, ${this.fadeOutAlpha})`;
            ctx.fillRect(0, 0, W, H);
        }
    }
}