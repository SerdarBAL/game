// ===== SCENE 2.7: THE LITTLE DETECTIVE (POINT & CLICK) =====
class Scene2_7 {
    constructor(game) {
        this.game = game;
        this.frame = 0;

        // States: 'searching', 'found', 'transition'
        this.state = 'searching';
        this.foundTimer = 0;

        // Clue objects
        this.clues = [
            { type: 'book', x: 80, y: 280, w: 50, h: 60, found: false, message: 'Kitabın arasında sadece eski bir fotoğraf var... 📸' },
            { type: 'plant', x: 200, y: 250, w: 50, h: 60, found: false, message: 'Saksının arkasında bir not: "İpucu: Çekmecede!" 🌱' },
            { type: 'pilav', x: 400, y: 370, w: 60, h: 40, found: false, message: 'Pilav masumca uyuyor. Miyav? 😺' },
            { type: 'cushion', x: 600, y: 320, w: 50, h: 50, found: false, message: 'Yastığın altında bir şeker var! 🍬' },
            { type: 'drawer', x: 750, y: 300, w: 60, h: 55, found: false, message: null, isGoal: true },
        ];

        this.cluesFound = 0;
        this.requiredClues = 4; // Must find 4 other clues before drawer unlocks
        this.drawerUnlocked = false;
        this.ticketsRevealed = false;

        // Custom cursor
        this.cursorX = 480;
        this.cursorY = 270;

        // Transition
        this.transitionAlpha = 1;
        this.fadeIn = true;
        this.fadeOut = false;
        this.fadeOutAlpha = 0;

        // Hint
        this.showHint = true;
        this.hintTimer = 180;

        audio.startMusic('scene2_7');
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
                this.game.switchScene('scene2_7b');
            }
            return;
        }

        // Hint timer
        if (this.showHint) {
            this.hintTimer--;
            if (this.hintTimer <= 0) this.showHint = false;
        }

        // Cursor follows mouse
        this.cursorX = this.game.mouse.x;
        this.cursorY = this.game.mouse.y;

        switch (this.state) {
            case 'searching':
                this.updateSearching(keys);
                break;
            case 'found':
                this.updateFound(keys);
                break;
        }
    }

    updateSearching(keys) {
        const mouse = this.game.mouse;

        if (mouse.clicked) {
            // Check each clue
            for (const clue of this.clues) {
                if (clue.found) continue;

                const dx = mouse.x - (clue.x + clue.w / 2);
                const dy = mouse.y - (clue.y + clue.h / 2);
                if (Math.abs(dx) < clue.w / 2 + 10 && Math.abs(dy) < clue.h / 2 + 10) {
                    if (clue.isGoal) {
                        if (this.cluesFound >= this.requiredClues) {
                            // Drawer unlocked!
                            clue.found = true;
                            this.drawerUnlocked = true;
                            this.ticketsRevealed = true;
                            audio.playClueFound();
                            particles.colorExplosion(clue.x + clue.w / 2, clue.y + clue.h / 2);
                            this.game.showDialogue('✨', 'Çekmecede 2 tren bileti buldun! Paris\'e mi gidiyoruz?! 🎫🗼');
                            this.state = 'found';
                            this.foundTimer = 0;
                        } else {
                            this.game.showDialogue('🔒', `Çekmece kilitli! Daha fazla ipucu bul. (${this.cluesFound}/${this.requiredClues})`);
                            audio.playInteract();
                        }
                    } else {
                        clue.found = true;
                        this.cluesFound++;
                        audio.playClueFound();
                        particles.sparkle(clue.x + clue.w / 2, clue.y + clue.h / 2);
                        this.game.showDialogue('🔍', clue.message);
                    }
                    break;
                }
            }
        }
    }

    updateFound(keys) {
        this.foundTimer++;

        if (this.foundTimer % 40 === 0 && this.foundTimer < 200) {
            particles.floatingHearts(
                this.game.width / 2 + (Math.random() - 0.5) * 200,
                this.game.height / 2
            );
        }

        if (keys.space && !keys.spacePrev && this.foundTimer > 80) {
            this.game.hideDialogue();
            this.fadeOut = true;
        }
    }

    draw(ctx) {
        const W = this.game.width;
        const H = this.game.height;

        // === APARTMENT BACKGROUND ===
        // Wall
        const wallGrad = ctx.createLinearGradient(0, 0, 0, H * 0.75);
        wallGrad.addColorStop(0, '#3d2a4a');
        wallGrad.addColorStop(1, '#2a1a35');
        ctx.fillStyle = wallGrad;
        ctx.fillRect(0, 0, W, H * 0.75);

        // Floor
        ctx.fillStyle = '#3a2820';
        ctx.fillRect(0, H * 0.75, W, H * 0.25);
        ctx.fillStyle = '#4a3830';
        for (let i = 0; i < W; i += 80) {
            ctx.fillRect(i, H * 0.75, 78, H * 0.25);
        }

        // Baseboard
        ctx.fillStyle = '#2a1815';
        ctx.fillRect(0, H * 0.75 - 4, W, 6);

        // Window
        Sprites.drawWindow(ctx, 350, 120, 2.5, true);
        // Bookshelf
        Sprites.drawBookshelf(ctx, 30, 200, 2.5);
        // Sofa
        Sprites.drawSofa(ctx, 500, 310, 2.5);
        // Lamp
        Sprites.drawLamp(ctx, 870, 230, 2.5, true);

        // Mysterious dim overlay
        ctx.fillStyle = 'rgba(10, 5, 25, 0.4)';
        ctx.fillRect(0, 0, W, H);

        // Spotlight effect following cursor
        const spotGrad = ctx.createRadialGradient(this.cursorX, this.cursorY, 5, this.cursorX, this.cursorY, 120);
        spotGrad.addColorStop(0, 'rgba(255, 220, 100, 0.12)');
        spotGrad.addColorStop(1, 'rgba(255, 220, 100, 0)');
        ctx.fillStyle = spotGrad;
        ctx.fillRect(0, 0, W, H);

        // === DRAW CLUE OBJECTS ===
        this.clues.forEach(clue => {
            Sprites.drawClue(ctx, clue.x, clue.y, clue.type, 2.5, clue.found);

            // Hover highlight
            const dx = this.cursorX - (clue.x + clue.w / 2);
            const dy = this.cursorY - (clue.y + clue.h / 2);
            if (Math.abs(dx) < clue.w / 2 + 10 && Math.abs(dy) < clue.h / 2 + 10 && !clue.found) {
                ctx.strokeStyle = 'rgba(255, 215, 0, 0.6)';
                ctx.lineWidth = 2;
                ctx.strokeRect(clue.x - 5, clue.y - 5, clue.w + 10, clue.h + 10);
            }
        });

        // === TRAIN TICKETS (when revealed) ===
        if (this.ticketsRevealed) {
            Sprites.drawTrainTicket(ctx, this.clues[4].x - 10, this.clues[4].y - 40, 3);
        }

        // === MAGNIFYING GLASS CURSOR ===
        Sprites.drawMagnifyingGlass(ctx, this.cursorX, this.cursorY, 1.5);

        // Particles
        particles.draw(ctx);

        // === HUD ===
        ctx.fillStyle = 'rgba(15, 10, 30, 0.7)';
        ctx.fillRect(10, 10, 200, 36);
        ctx.strokeStyle = '#c44dff';
        ctx.lineWidth = 1;
        ctx.strokeRect(10, 10, 200, 36);
        ctx.fillStyle = '#ffc0cb';
        ctx.font = '10px "Press Start 2P"';
        ctx.fillText(`🔍 İpucu: ${this.cluesFound}/${this.requiredClues}`, 20, 33);

        // Hint
        if (this.showHint) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.font = '10px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.fillText('🕵️ Dedektif Modu — Nesneleri tıkla!', W / 2, 60);
            ctx.textAlign = 'left';
        }

        // Scene label
        ctx.fillStyle = 'rgba(200, 160, 230, 0.4)';
        ctx.font = '8px "Press Start 2P"';
        ctx.fillText('DEDEKTİF', 15, H - 10);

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
