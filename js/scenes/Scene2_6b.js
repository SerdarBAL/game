// ===== SCENE 2.6b: MÜZİK GECESİ (Music Night) =====
class Scene2_6b {
    constructor(game) {
        this.game = game;
        this.frame = 0;

        // States: 'intro', 'playing', 'success', 'transition'
        this.state = 'intro';
        this.introTimer = 0;
        this.successTimer = 0;

        // Rhythm game
        this.notes = [];
        this.noteSpeed = 2.5;
        this.spawnTimer = 0;
        this.score = 0;
        this.targetScore = 12;
        this.combo = 0;
        this.maxCombo = 0;
        this.missFlash = 0;
        this.hitFlash = 0;

        // Hit zones — 4 lanes (← ↑ ↓ →)
        this.lanes = [
            { key: 'left', x: 340, label: '←', color: '#ff6b9d' },
            { key: 'up', x: 410, label: '↑', color: '#c44dff' },
            { key: 'down', x: 480, label: '↓', color: '#a5d8ff' },
            { key: 'right', x: 550, label: '→', color: '#ffd700' },
        ];
        this.hitLineY = 420;

        // Beat pattern (which lane, will be spawned in sequence)
        this.beatPattern = [0, 2, 1, 3, 0, 1, 2, 3, 1, 0, 3, 2, 0, 2, 1, 3, 2, 0, 1, 3];
        this.beatIndex = 0;

        // Pilav dance
        this.pilavDanceFrame = 0;

        // Transition
        this.transitionAlpha = 1;
        this.fadeIn = true;
        this.fadeOut = false;
        this.fadeOutAlpha = 0;

        audio.startMusic('scene2_6b');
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
            if (this.fadeOutAlpha >= 1) { this.game.switchScene('scene2_6c'); }
            return;
        }

        if (this.missFlash > 0) this.missFlash--;
        if (this.hitFlash > 0) this.hitFlash--;

        switch (this.state) {
            case 'intro':
                this.introTimer++;
                if (this.introTimer === 1) {
                    this.game.showDialogue('🎵', 'Müzik gecesi! Notalar geldiğinde ok tuşlarına bas! ← ↑ ↓ →');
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
        // Spawn notes
        this.spawnTimer++;
        if (this.spawnTimer % 40 === 0 && this.beatIndex < this.beatPattern.length) {
            const lane = this.beatPattern[this.beatIndex];
            this.notes.push({
                lane: lane,
                x: this.lanes[lane].x,
                y: -20,
                hit: false,
                missed: false,
            });
            this.beatIndex++;
        }

        // Move notes down
        this.notes.forEach(n => { n.y += this.noteSpeed; });

        // Check for hits
        this.lanes.forEach((lane, i) => {
            const pressed = (i === 0 && keys.left && !keys.spacePrev) ||
                (i === 1 && keys.up) ||
                (i === 2 && keys.down) ||
                (i === 3 && keys.right);

            if (pressed) {
                // Find closest note in this lane near hit zone
                let bestNote = null;
                let bestDist = Infinity;
                this.notes.forEach(n => {
                    if (n.lane === i && !n.hit && !n.missed) {
                        const dist = Math.abs(n.y - this.hitLineY);
                        if (dist < 30 && dist < bestDist) {
                            bestDist = dist;
                            bestNote = n;
                        }
                    }
                });
                if (bestNote) {
                    bestNote.hit = true;
                    this.score++;
                    this.combo++;
                    this.maxCombo = Math.max(this.maxCombo, this.combo);
                    this.hitFlash = 10;
                    audio.playCollect();
                    particles.sparkle(this.lanes[i].x + 15, this.hitLineY);
                }
            }
        });

        // Miss notes that fall past
        this.notes.forEach(n => {
            if (!n.hit && !n.missed && n.y > this.hitLineY + 40) {
                n.missed = true;
                this.combo = 0;
                this.missFlash = 10;
            }
        });

        // Clean up old notes
        this.notes = this.notes.filter(n => n.y < 500 && !n.hit);

        // Pilav dances
        this.pilavDanceFrame += 0.05;

        // Check win
        if (this.score >= this.targetScore) {
            this.state = 'success';
            this.successTimer = 0;
            particles.colorExplosion(this.game.width / 2, this.game.height / 2);
            audio.playClueFound();
        }
    }

    updateSuccess(keys) {
        this.successTimer++;
        if (this.successTimer === 1) {
            this.game.showDialogue('Yağmur 💜', `Harika müzik! ${this.maxCombo} combo! Birlikte her şey daha güzel 🎵❤️`);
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

        // === ROOM BACKGROUND ===
        const wallGrad = ctx.createLinearGradient(0, 0, 0, H * 0.8);
        wallGrad.addColorStop(0, '#2a1535');
        wallGrad.addColorStop(1, '#1e1025');
        ctx.fillStyle = wallGrad;
        ctx.fillRect(0, 0, W, H * 0.8);

        // Floor
        ctx.fillStyle = '#3a2820';
        ctx.fillRect(0, H * 0.8, W, H * 0.2);
        ctx.fillStyle = '#4a3830';
        for (let i = 0; i < W; i += 80) {
            ctx.fillRect(i, H * 0.8, 78, H * 0.2);
        }

        // Colored ambient lights
        const colors = ['rgba(255,100,150,0.06)', 'rgba(100,150,255,0.06)', 'rgba(200,100,255,0.06)'];
        colors.forEach((c, i) => {
            const grad = ctx.createRadialGradient(200 + i * 250, H * 0.3, 10, 200 + i * 250, H * 0.3, 200);
            grad.addColorStop(0, c);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, W, H);
        });

        // Vinyl record decoration on wall
        ctx.fillStyle = '#1a1a2e';
        ctx.beginPath();
        ctx.arc(150, 120, 35, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(150, 120, 8, 0, Math.PI * 2); ctx.fill();

        // Bookshelf
        Sprites.drawBookshelf(ctx, 30, 200, 2.5);
        // Lamp
        Sprites.drawLamp(ctx, 850, 250, 2.5, true);

        // === PILAV DANCING ===
        const pilavBob = Math.sin(this.pilavDanceFrame * 3) * 5;
        Sprites.drawPilav(ctx, 780, H * 0.68 + pilavBob, this.frame, 2.5, 'awake');

        // === CHARACTERS (seated with instruments) ===
        Sprites.drawSerdar(ctx, 100, H * 0.58, 0, 1, 2.5);
        Sprites.drawYagmur(ctx, 680, H * 0.58, this.frame, 2.5, 0.6);

        // Guitar near Serdar
        ctx.fillStyle = '#8b5e3c';
        ctx.fillRect(160, H * 0.62, 6, 40);
        ctx.fillStyle = '#c49060';
        ctx.beginPath();
        ctx.ellipse(163, H * 0.72, 15, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#4a3020';
        ctx.beginPath();
        ctx.arc(163, H * 0.72, 4, 0, Math.PI * 2); ctx.fill();

        // === RHYTHM GAME LANES ===
        if (this.state === 'playing') {
            // Lane backgrounds
            this.lanes.forEach(lane => {
                ctx.fillStyle = 'rgba(30, 15, 50, 0.5)';
                ctx.fillRect(lane.x, 50, 40, H - 130);
            });

            // Hit line
            ctx.fillStyle = this.hitFlash > 0 ? 'rgba(255, 215, 0, 0.8)' :
                this.missFlash > 0 ? 'rgba(255, 50, 50, 0.6)' : 'rgba(255, 255, 255, 0.3)';
            ctx.fillRect(330, this.hitLineY, 270, 4);

            // Hit zone indicators
            this.lanes.forEach(lane => {
                ctx.fillStyle = lane.color + '40';
                ctx.fillRect(lane.x, this.hitLineY - 15, 40, 30);
                ctx.strokeStyle = lane.color;
                ctx.lineWidth = 2;
                ctx.strokeRect(lane.x, this.hitLineY - 15, 40, 30);

                // Key label
                ctx.fillStyle = lane.color;
                ctx.font = '14px "Press Start 2P"';
                ctx.textAlign = 'center';
                ctx.fillText(lane.label, lane.x + 20, this.hitLineY + 55);
                ctx.textAlign = 'left';
            });

            // Notes
            this.notes.forEach(n => {
                if (n.hit || n.missed) return;
                const lane = this.lanes[n.lane];
                ctx.fillStyle = lane.color;
                ctx.fillRect(n.x + 5, n.y, 30, 15);
                ctx.fillStyle = lane.color + '80';
                ctx.fillRect(n.x + 8, n.y + 3, 24, 9);
                // Music note symbol
                ctx.fillStyle = '#fff';
                ctx.font = '10px "Press Start 2P"';
                ctx.fillText('♪', n.x + 12, n.y + 13);
            });
        }

        // === HUD ===
        ctx.fillStyle = 'rgba(15, 10, 30, 0.7)';
        ctx.fillRect(10, 10, 180, 50);
        ctx.strokeStyle = '#c44dff';
        ctx.lineWidth = 1;
        ctx.strokeRect(10, 10, 180, 50);
        ctx.fillStyle = '#ffc0cb';
        ctx.font = '10px "Press Start 2P"';
        ctx.fillText(`🎵 ${this.score}/${this.targetScore}`, 20, 30);
        ctx.fillStyle = '#ffd700';
        ctx.fillText(`Combo: ${this.combo}`, 20, 50);

        // Particles
        particles.draw(ctx);

        // Scene label
        ctx.fillStyle = 'rgba(200, 160, 230, 0.4)';
        ctx.font = '8px "Press Start 2P"';
        ctx.fillText('MÜZİK GECESİ', 15, H - 10);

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
