// ===== SCENE 2.8b: PARİS MACERASI (Paris Adventure) =====
class Scene2_8b {
    constructor(game) {
        this.game = game;
        this.frame = 0;

        // States: 'exploring', 'bakery', 'photo', 'transition'
        this.state = 'exploring';
        this.exploreTimer = 0;

        // Couple position (point & click)
        this.coupleX = 100;
        this.coupleY = 370;
        this.targetX = 100;
        this.moving = false;

        // Paris locations
        this.locations = [
            { name: 'Boulangerie', x: 150, y: 300, w: 130, h: 120, visited: false, icon: '🥐' },
            { name: 'Artiste', x: 400, y: 280, w: 100, h: 110, visited: false, icon: '🎨' },
            { name: 'Café de Flore', x: 650, y: 310, w: 120, h: 100, visited: false, icon: '☕' },
            { name: 'Photo Spot', x: 850, y: 260, w: 80, h: 120, visited: false, icon: '📸' },
        ];

        // Photos taken
        this.photos = [];
        this.currentInteraction = null;
        this.dialogueTimer = 0;

        // Transition
        this.transitionAlpha = 1;
        this.fadeIn = true;
        this.fadeOut = false;
        this.fadeOutAlpha = 0;

        audio.startMusic('scene2_8b');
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
            if (this.fadeOutAlpha >= 1) { this.game.switchScene('scene2_8c'); }
            return;
        }

        switch (this.state) {
            case 'exploring':
                this.updateExploring(keys);
                break;
            case 'bakery':
            case 'photo':
                this.dialogueTimer++;
                if (keys.space && !keys.spacePrev && this.dialogueTimer > 80) {
                    this.game.hideDialogue();
                    this.state = 'exploring';

                    // Check if all visited
                    if (this.locations.every(l => l.visited)) {
                        this.game.showDialogue('Yağmur 💜', 'Paris\'te harika bir gün! Artık Eyfel Kulemize gidelim mi? 🗼❤️');
                        this.state = 'transition';
                    }
                }
                break;
            case 'transition':
                this.dialogueTimer++;
                if (keys.space && !keys.spacePrev && this.dialogueTimer > 60) {
                    this.game.hideDialogue();
                    this.fadeOut = true;
                }
                break;
        }

        // Move couple toward target
        if (this.moving) {
            const dx = this.targetX - this.coupleX;
            if (Math.abs(dx) > 3) {
                this.coupleX += Math.sign(dx) * 2.5;
            } else {
                this.coupleX = this.targetX;
                this.moving = false;

                // Check location arrival
                if (this.currentInteraction) {
                    this.visitLocation(this.currentInteraction);
                    this.currentInteraction = null;
                }
            }
        }
    }

    updateExploring(keys) {
        this.exploreTimer++;
        const mouse = this.game.mouse;

        if (this.exploreTimer === 1) {
            this.game.showDialogue('✨', 'Paris sokaklarında keşfe çık! Mekanlara tıkla! 🗼🥐');
        }
        if (this.exploreTimer === 180) this.game.hideDialogue();

        // Click to move / interact
        if (mouse.clicked) {
            // Check if clicking a location
            let clickedLoc = null;
            this.locations.forEach(l => {
                if (mouse.x > l.x && mouse.x < l.x + l.w &&
                    mouse.y > l.y && mouse.y < l.y + l.h) {
                    clickedLoc = l;
                }
            });

            if (clickedLoc && !clickedLoc.visited) {
                this.targetX = clickedLoc.x + clickedLoc.w / 2 - 30;
                this.moving = true;
                this.currentInteraction = clickedLoc;
            } else {
                // Just move
                this.targetX = Math.max(20, Math.min(880, mouse.x - 30));
                this.moving = true;
            }
        }
    }

    visitLocation(loc) {
        loc.visited = true;
        this.dialogueTimer = 0;
        audio.playCollect();
        particles.sparkle(loc.x + loc.w / 2, loc.y);

        const dialogues = {
            'Boulangerie': ['Serdar 💙', 'Croissant ve pain au chocolat! Yağmur, hangisini istersin? 🥐'],
            'Artiste': ['Yağmur 💜', 'Bak! Bu ressam bizi çiziyor! Çok romantik! 🎨✨'],
            'Café de Flore': ['Serdar 💙', 'Hemingway burada yazarmış. Ben de senin için bir şeyler yazayım ☕📝'],
            'Photo Spot': ['Yağmur 💜', 'Selfie zamanı! Montmartre\'dan harika görünüyor! 📸💜'],
        };

        const d = dialogues[loc.name];
        if (d) {
            this.game.showDialogue(d[0], d[1]);
            this.state = loc.name === 'Photo Spot' ? 'photo' : 'bakery';
        }

        this.photos.push({ name: loc.name, icon: loc.icon });
    }

    draw(ctx) {
        const W = this.game.width;
        const H = this.game.height;

        // === PARIS SKY ===
        const skyGrad = ctx.createLinearGradient(0, 0, 0, H * 0.5);
        skyGrad.addColorStop(0, '#a0c8e8');
        skyGrad.addColorStop(1, '#c8e0f0');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, W, H * 0.5);

        // Distant buildings + rooftops
        ctx.fillStyle = '#c4b8a8';
        for (let i = 0; i < 12; i++) {
            const bx = i * 85;
            const bh = 60 + Math.sin(i * 0.8) * 30;
            ctx.fillRect(bx, H * 0.45 - bh, 80, bh);
            // Chimney
            ctx.fillStyle = '#a09888';
            ctx.fillRect(bx + 20, H * 0.45 - bh - 12, 8, 12);
            ctx.fillStyle = '#c4b8a8';
            // Mansard roof
            ctx.fillStyle = '#607080';
            ctx.beginPath();
            ctx.moveTo(bx, H * 0.45 - bh);
            ctx.lineTo(bx + 40, H * 0.45 - bh - 15);
            ctx.lineTo(bx + 80, H * 0.45 - bh);
            ctx.fill();
            ctx.fillStyle = '#c4b8a8';
        }

        // === COBBLESTONE STREET ===
        ctx.fillStyle = '#8a7a68';
        ctx.fillRect(0, H * 0.75, W, H * 0.25);
        // Cobblestones
        ctx.fillStyle = '#9a8a78';
        for (let cy = 0; cy < H * 0.25; cy += 12) {
            for (let cx = (cy % 24 === 0 ? 0 : 7); cx < W; cx += 14) {
                ctx.fillRect(cx, H * 0.75 + cy, 12, 10);
            }
        }

        // Sidewalk
        ctx.fillStyle = '#b8a898';
        ctx.fillRect(0, H * 0.73, W, H * 0.04);

        // === BUILDINGS (foreground with doors) ===
        this.locations.forEach(l => {
            // Building
            ctx.fillStyle = l.visited ? '#d4c8b0' : '#e0d4c0';
            ctx.fillRect(l.x, l.y, l.w, l.h);

            // Door
            ctx.fillStyle = '#6b5030';
            ctx.fillRect(l.x + l.w / 2 - 12, l.y + l.h - 40, 24, 40);
            // Door handle
            ctx.fillStyle = '#c0a060';
            ctx.fillRect(l.x + l.w / 2 + 6, l.y + l.h - 20, 3, 3);

            // Window
            ctx.fillStyle = '#a0c8e0';
            ctx.fillRect(l.x + 10, l.y + 15, 18, 22);
            ctx.fillRect(l.x + l.w - 28, l.y + 15, 18, 22);
            // Window dividers
            ctx.fillStyle = '#d0c0a8';
            ctx.fillRect(l.x + 18, l.y + 15, 2, 22);
            ctx.fillRect(l.x + l.w - 20, l.y + 15, 2, 22);

            // Awning
            const awningColor = l.name === 'Boulangerie' ? '#c04040' :
                l.name === 'Artiste' ? '#4080a0' :
                    l.name === 'Café de Flore' ? '#40a040' : '#a06040';
            ctx.fillStyle = awningColor;
            ctx.fillRect(l.x - 5, l.y - 8, l.w + 10, 12);
            // Scalloped edge
            for (let sx = l.x - 5; sx < l.x + l.w + 5; sx += 12) {
                ctx.beginPath();
                ctx.arc(sx + 6, l.y + 4, 6, 0, Math.PI);
                ctx.fill();
            }

            // Sign
            ctx.fillStyle = '#ffe8c8';
            ctx.fillRect(l.x + 5, l.y - 5, l.w - 10, 14);
            ctx.fillStyle = '#4a3020';
            ctx.font = '7px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.fillText(l.name, l.x + l.w / 2, l.y + 6);
            ctx.textAlign = 'left';

            // Icon bubble if not visited
            if (!l.visited) {
                ctx.font = '20px serif';
                ctx.fillText(l.icon, l.x + l.w / 2 - 10, l.y - 15);
                // Glow
                ctx.fillStyle = 'rgba(255, 215, 0, 0.15)';
                ctx.beginPath();
                ctx.arc(l.x + l.w / 2, l.y + l.h / 2, l.w / 2, 0, Math.PI * 2);
                ctx.fill();
            } else {
                // Checkmark
                ctx.fillStyle = '#40a060';
                ctx.font = '14px "Press Start 2P"';
                ctx.fillText('✓', l.x + l.w / 2 - 5, l.y - 12);
            }
        });

        // Street lamp
        ctx.fillStyle = '#3a3a40';
        ctx.fillRect(340, 280, 4, 100);
        ctx.fillStyle = '#ffe880';
        ctx.beginPath();
        ctx.arc(342, 278, 10, 0, Math.PI * 2);
        ctx.fill();
        const lampGlow = ctx.createRadialGradient(342, 278, 3, 342, 278, 40);
        lampGlow.addColorStop(0, 'rgba(255, 232, 128, 0.15)');
        lampGlow.addColorStop(1, 'rgba(255, 232, 128, 0)');
        ctx.fillStyle = lampGlow;
        ctx.fillRect(302, 238, 80, 80);

        // === COUPLE ===
        const walkAnim = this.moving ? Math.floor(this.frame * 0.15) * 2 : 0;
        const dir = this.targetX > this.coupleX ? 1 : -1;
        Sprites.drawSerdar(ctx, this.coupleX, this.coupleY, walkAnim, dir, 2.5);
        Sprites.drawYagmur(ctx, this.coupleX + 40, this.coupleY, this.frame, 2.5, 0.5);

        // Particles
        particles.draw(ctx);

        // === PHOTO COLLECTION ===
        if (this.photos.length > 0) {
            ctx.fillStyle = 'rgba(15, 10, 30, 0.7)';
            ctx.fillRect(10, 10, this.photos.length * 50 + 20, 45);
            ctx.strokeStyle = '#ffd700';
            ctx.lineWidth = 1;
            ctx.strokeRect(10, 10, this.photos.length * 50 + 20, 45);
            this.photos.forEach((p, i) => {
                ctx.font = '20px serif';
                ctx.fillText(p.icon, 20 + i * 50, 42);
            });
        }

        // Progress text
        const visited = this.locations.filter(l => l.visited).length;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.font = '8px "Press Start 2P"';
        ctx.fillText(`${visited}/${this.locations.length} keşfedildi`, W - 160, H - 10);

        // Scene label
        ctx.fillStyle = 'rgba(200, 160, 230, 0.4)';
        ctx.font = '8px "Press Start 2P"';
        ctx.fillText('PARİS MACERASI', 15, H - 10);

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
