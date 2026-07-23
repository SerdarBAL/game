// ===== SCENE 2.5: YUVA (Home) =====
class Scene2_5 {
    constructor(game) {
        this.game = game;
        this.frame = 0;
        this.brushTimer = 0;
        this.brushSfxTimer = 0;

        // Player
        this.player = {
            x: 80, y: 340,
            vx: 0, vy: 0,
            width: 32, height: 48,
            onGround: false,
            direction: 1,
            walkFrame: 0,
        };

        // State: 'exploring', 'petting', 'sitting', 'brushing', 'romantic', 'transition'
        this.state = 'exploring';

        // Pilav the cat
        this.pilav = {
            x: 380, y: 380,  // on the rug
            state: 'sleeping',  // 'sleeping', 'awake'
            petted: false,
            heartBubble: { active: false, y: 0, alpha: 0 },
        };

        // Yağmur sitting on sofa
        this.yagmurX = 580;
        this.yagmurY = 302;

        // Sofa position
        this.sofaX = 500;
        this.sofaY = 310;

        // Room floor
        this.floorY = 395;

        // Interactables
        this.canPetPilav = false;
        this.canSitSofa = false;
        this.sitting = false;
        this.sittingTimer = 0;
        this.romanticTimer = 0;

        // Transition
        this.transitionAlpha = 1;
        this.fadeIn = true;
        this.fadeOut = false;
        this.fadeOutAlpha = 0;

        // Room warmth particles
        this.dustMotes = [];
        for (let i = 0; i < 12; i++) {
            this.dustMotes.push({
                x: 100 + Math.random() * 700,
                y: 100 + Math.random() * 250,
                size: 1 + Math.random(),
                speed: 0.1 + Math.random() * 0.2,
                alpha: 0.1 + Math.random() * 0.15,
                drift: Math.random() * Math.PI * 2,
            });
        }

        // Hint
        this.showHint = true;
        this.hintTimer = 180;

        // Start bg music after Scene 2
        audio.startBgMusic();
        audio.startMusic('scene2_5');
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
                this.game.switchScene('scene2_5b');
            }
            return;
        }

        // Hint timer
        if (this.showHint) {
            this.hintTimer--;
            if (this.hintTimer <= 0) this.showHint = false;
        }

        // Dust motes
        this.dustMotes.forEach(d => {
            d.y -= d.speed;
            d.x += Math.sin(this.frame * 0.01 + d.drift) * 0.2;
            if (d.y < 80) {
                d.y = 400;
                d.x = 100 + Math.random() * 700;
            }
        });

        // Pilav heart bubble
        if (this.pilav.heartBubble.active) {
            this.pilav.heartBubble.y -= 0.5;
            this.pilav.heartBubble.alpha -= 0.008;
            if (this.pilav.heartBubble.alpha <= 0) {
                this.pilav.heartBubble.active = false;
            }
        }

        switch (this.state) {
            case 'exploring':
                this.updateExploring(keys);
                break;
            case 'petting':
                this.updatePetting(keys);
                break;
            case 'sitting':
                this.updateSitting(keys);
                break;
            case 'brushing':
                this.updateBrushing(keys);
                break;
            case 'romantic':
                this.updateRomantic(keys);
                break;
        }
    }

    updateExploring(keys) {
        const speed = 3;
        const gravity = 0.5;

        if (keys.left) {
            this.player.vx = -speed;
            this.player.direction = -1;
            this.player.walkFrame += 0.15;
        } else if (keys.right) {
            this.player.vx = speed;
            this.player.direction = 1;
            this.player.walkFrame += 0.15;
        } else {
            this.player.vx = 0;
            this.player.walkFrame = 0;
        }

        // Physics
        this.player.vy += gravity;
        this.player.x += this.player.vx;
        this.player.y += this.player.vy;

        // Floor
        if (this.player.y + this.player.height > this.floorY) {
            this.player.y = this.floorY - this.player.height;
            this.player.vy = 0;
            this.player.onGround = true;
        }

        // Bounds
        this.player.x = Math.max(20, Math.min(900, this.player.x));

        // Pet Pilav check
        const pilavDist = Math.abs(this.player.x - this.pilav.x);
        this.canPetPilav = pilavDist < 60 && !this.pilav.petted;

        if (this.canPetPilav && keys.interact && !keys.interactPrev) {
            this.state = 'petting';
            this.pilav.state = 'awake';
            this.pilav.petted = true;
            audio.playMeow();
            audio.playInteract();
            this.pilav.heartBubble = {
                active: true,
                y: this.pilav.y - 30,
                alpha: 1,
            };
            particles.sparkle(this.pilav.x + 15, this.pilav.y);
        }

        // Sit on sofa check
        const sofaDist = Math.abs(this.player.x - (this.sofaX + 60));
        this.canSitSofa = sofaDist < 80 && this.player.y < this.sofaY + 40;

        if (this.canSitSofa && keys.interact && !keys.interactPrev && this.pilav.petted) {
            this.state = 'sitting';
            this.sitting = true;
            this.player.x = this.sofaX + 72;
            this.player.y = this.sofaY - 12;
            audio.playInteract();
        }
    }

    updatePetting(keys) {
        // Brief pause after petting
        this.sittingTimer++;
        if (this.sittingTimer > 60) {
            this.state = 'exploring';
            this.sittingTimer = 0;
            this.game.showDialogue('Pilav 🐱', 'Miyav! *mutlu kedi sesleri* 😺');
        }
        if (keys.space && !keys.spacePrev && this.sittingTimer > 30) {
            this.state = 'exploring';
            this.sittingTimer = 0;
            this.game.hideDialogue();
        }
    }

    updateSitting(keys) {
        this.sittingTimer++;

        if (this.sittingTimer === 1) {
            this.game.showDialogue('✨', 'Birlikte oturuyorsunuz... Her şey çok huzurlu. (B: Saçlarını Tara)');
        }

        // Brush hair option
        if (this.game.keys.brush && this.sittingTimer > 30) {
            this.game.hideDialogue();
            this.state = 'brushing';
            this.brushTimer = 0;
            this.brushSfxTimer = 0;
            audio.playBrushStroke();
            return;
        }

        if (keys.space && !keys.spacePrev && this.sittingTimer > 60) {
            this.game.hideDialogue();
            this.state = 'romantic';
            this.romanticTimer = 0;
        }
    }

    updateBrushing(keys) {
        this.brushTimer++;

        if (this.brushTimer === 1) {
            this.game.showDialogue('💜', 'Serdar, Yağmur\'un saçlarını nazikçe tarıyor...');
        }

        // Periodic brush stroke SFX
        this.brushSfxTimer++;
        if (this.brushSfxTimer % 40 === 0) {
            audio.playBrushStroke();
        }
        if (this.brushSfxTimer === 60) {
            audio.playPurr();
        }

        // Continuous sparkles
        if (this.brushTimer % 20 === 0) {
            particles.sparkle(
                this.sofaX + 90,
                this.sofaY - 20
            );
        }

        if (this.brushTimer > 180 || (keys.space && !keys.spacePrev && this.brushTimer > 60)) {
            this.game.hideDialogue();
            this.game.showDialogue('Yağmur 💜', 'Mmm... Çok güzel hissettiriyor. ❤️');
            this.state = 'sitting';
            this.sittingTimer = 30;
            this.brushTimer = 0;
        }
    }

    updateRomantic(keys) {
        this.romanticTimer++;

        if (this.romanticTimer === 1) {
            this.game.showDialogue('Yağmur 💜', 'Bu anları seninle yaşamak... Hayallerimin ötesinde. Balkona çıkalım mı?');
            particles.floatingHearts(
                (this.player.x + this.yagmurX) / 2,
                this.player.y - 20
            );
        }

        // Continuous hearts
        if (this.romanticTimer % 40 === 0) {
            particles.floatingHearts(
                (this.player.x + this.yagmurX) / 2,
                this.player.y - 10
            );
        }

        if (keys.space && !keys.spacePrev && this.romanticTimer > 80) {
            this.game.hideDialogue();
            this.fadeOut = true;
        }
    }

    draw(ctx) {
        const W = this.game.width;
        const H = this.game.height;

        // === ROOM BACKGROUND ===
        // Wall
        const wallGrad = ctx.createLinearGradient(0, 0, 0, this.floorY);
        wallGrad.addColorStop(0, '#3d2a4a');
        wallGrad.addColorStop(1, '#2a1a35');
        ctx.fillStyle = wallGrad;
        ctx.fillRect(0, 0, W, this.floorY);

        // Warm ambient light from lamp
        const warmGrad = ctx.createRadialGradient(800, 280, 20, 800, 280, 300);
        warmGrad.addColorStop(0, 'rgba(255, 200, 120, 0.08)');
        warmGrad.addColorStop(1, 'rgba(255, 200, 120, 0)');
        ctx.fillStyle = warmGrad;
        ctx.fillRect(0, 0, W, H);

        // Floor
        ctx.fillStyle = '#3a2820';
        ctx.fillRect(0, this.floorY, W, H - this.floorY);
        // Floor boards
        ctx.fillStyle = '#4a3830';
        for (let i = 0; i < W; i += 80) {
            ctx.fillRect(i, this.floorY, 78, H - this.floorY);
        }
        ctx.fillStyle = '#352218';
        for (let i = 0; i < W; i += 80) {
            ctx.fillRect(i + 78, this.floorY, 2, H - this.floorY);
        }

        // Baseboard
        ctx.fillStyle = '#2a1815';
        ctx.fillRect(0, this.floorY - 4, W, 6);

        // === FURNITURE ===
        // Window (left side)
        Sprites.drawWindow(ctx, 120, 180, 2.5, true);

        // Bookshelf (far left)
        Sprites.drawBookshelf(ctx, 30, 230, 2.5);

        // Rug
        Sprites.drawRug(ctx, 300, this.floorY + 2, 2.5);

        // Sofa
        Sprites.drawSofa(ctx, this.sofaX, this.sofaY, 2.5);

        // Lamp (right side)
        Sprites.drawLamp(ctx, 820, 260, 2.5, true);

        // === PILAV THE CAT ===
        Sprites.drawPilav(ctx, this.pilav.x, this.pilav.y, this.frame, 2.5, this.pilav.state);

        // Pilav heart bubble
        if (this.pilav.heartBubble.active) {
            ctx.globalAlpha = this.pilav.heartBubble.alpha;
            Sprites.drawHeart(ctx, this.pilav.x + 15, this.pilav.heartBubble.y, 8, '#ff6b9d', false);
            ctx.globalAlpha = 1;
        }

        // Interaction hint for Pilav
        if (this.canPetPilav && this.state === 'exploring') {
            ctx.fillStyle = 'rgba(255, 200, 100, 0.9)';
            ctx.font = '10px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.fillText('E: Pilav\'ı Sevdir', this.pilav.x + 15, this.pilav.y - 20);
            ctx.textAlign = 'left';
        }

        // === YAĞMUR on sofa ===
        if (!this.sitting) {
            Sprites.drawYagmur(ctx, this.yagmurX, this.yagmurY, this.frame, 2.5, 0.6);
        } else {
            // Yağmur close to Serdar on sofa
            Sprites.drawYagmur(ctx, this.sofaX + 100, this.sofaY - 12, this.frame, 2.5, 0.6);
        }

        // Interaction hint for sofa
        if (this.canSitSofa && this.state === 'exploring' && this.pilav.petted) {
            ctx.fillStyle = 'rgba(200, 140, 255, 0.9)';
            ctx.font = '10px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.fillText('E: Otur', this.sofaX + 60, this.sofaY - 30);
            ctx.textAlign = 'left';
        }

        // === SERDAR ===
        if (!this.sitting) {
            Sprites.drawSerdar(ctx, this.player.x, this.player.y,
                Math.floor(this.player.walkFrame) * 2, this.player.direction, 2.5);
        } else {
            // Serdar sitting on sofa
            Sprites.drawSerdar(ctx, this.player.x, this.player.y, 0, 1, 2.5);
        }

        // === DUST MOTES (warm atmosphere) ===
        this.dustMotes.forEach(d => {
            ctx.fillStyle = `rgba(255, 220, 170, ${d.alpha})`;
            ctx.fillRect(d.x, d.y, d.size, d.size);
        });

        // Heart between couple when sitting
        if (this.state === 'romantic' || this.state === 'sitting') {
            const hx = this.sitting ? this.sofaX + 90 : (this.player.x + this.yagmurX) / 2;
            const hy = (this.sitting ? this.sofaY - 40 : this.player.y - 20) + Math.sin(this.frame * 0.05) * 5;
            Sprites.drawHeart(ctx, hx, hy, 8 + Math.sin(this.frame * 0.08) * 2, '#ff6b9d');
        }

        // === BRUSH HAIR CLOSE-UP OVERLAY ===
        if (this.state === 'brushing') {
            // Dim background
            ctx.fillStyle = 'rgba(20, 10, 30, 0.6)';
            ctx.fillRect(0, 0, W, H);
            // Close-up frame
            ctx.fillStyle = 'rgba(30, 15, 50, 0.95)';
            const fx = W / 2 - 150;
            const fy = H / 2 - 120;
            ctx.fillRect(fx, fy, 300, 240);
            ctx.strokeStyle = '#c44dff';
            ctx.lineWidth = 2;
            ctx.strokeRect(fx, fy, 300, 240);
            // Draw the brush hair animation inside the frame
            Sprites.drawBrushHairAnim(ctx, fx + 30, fy + 20, this.frame, 2);
        }

        // Particles
        particles.draw(ctx);

        // === HINTS ===
        if (this.showHint && this.state === 'exploring') {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.font = '10px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.fillText('🏠 Yuva — Evinize hoş geldiniz!', W / 2, 30);
            ctx.fillText('Pilav\'ı sev, sonra kanepeye otur', W / 2, 50);
            ctx.textAlign = 'left';
        }

        // Scene label
        ctx.fillStyle = 'rgba(200, 160, 230, 0.4)';
        ctx.font = '8px "Press Start 2P"';
        ctx.fillText('YUVA', 15, 25);

        // === TRANSITIONS ===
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
