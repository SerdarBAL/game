// ===== SCENE 2.8: THE PARIS JOURNEY (CINEMATIC) =====
class Scene2_8 {
    constructor(game) {
        this.game = game;
        this.frame = 0;

        // States: 'boarding', 'riding', 'arriving', 'transition'
        this.state = 'boarding';
        this.boardingTimer = 0;
        this.ridingTimer = 0;
        this.arrivingTimer = 0;

        // Parallax scroll offset
        this.scrollOffset = 0;
        this.scrollSpeed = 2;

        // Landscape transition (0 = countryside, 1 = city)
        this.landscapeProgress = 0;

        // Train shake for realism
        this.shake = { x: 0, y: 0 };

        // Transition
        this.transitionAlpha = 1;
        this.fadeIn = true;
        this.fadeOut = false;
        this.fadeOutAlpha = 0;

        audio.startMusic('scene2_8');
        audio.playTrainRhythm();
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

        // Fade out
        if (this.fadeOut) {
            this.fadeOutAlpha += 0.015;
            if (this.fadeOutAlpha >= 1) {
                audio.stopTrainRhythm();
                this.game.switchScene('scene2_8b');
            }
            return;
        }

        // Train shake
        this.shake.x = Math.sin(this.frame * 0.3) * 0.5;
        this.shake.y = Math.cos(this.frame * 0.4) * 0.3;

        switch (this.state) {
            case 'boarding':
                this.updateBoarding(keys);
                break;
            case 'riding':
                this.updateRiding(keys);
                break;
            case 'arriving':
                this.updateArriving(keys);
                break;
        }
    }

    updateBoarding(keys) {
        this.boardingTimer++;

        if (this.boardingTimer === 1) {
            this.game.showDialogue('✨', 'Tren biletiyle Paris yolculuğu başlıyor! 🚂🎫');
        }

        if (keys.space && !keys.spacePrev && this.boardingTimer > 80) {
            this.game.hideDialogue();
            this.state = 'riding';
        }
    }

    updateRiding(keys) {
        this.ridingTimer++;

        // Scroll the landscape
        this.scrollOffset += this.scrollSpeed;

        // Gradually transition from countryside to city
        if (this.ridingTimer > 200) {
            this.landscapeProgress = Math.min(1, (this.ridingTimer - 200) / 300);
        }

        // Speed up as we approach the city
        this.scrollSpeed = 2 + this.landscapeProgress * 2;

        // Dialogue at key moments
        if (this.ridingTimer === 60) {
            this.game.showDialogue('Yağmur 💜', 'Pencereden dışarı bak... Ne kadar güzel! 🌿');
        }
        if (this.ridingTimer === 200) {
            this.game.hideDialogue();
        }
        if (this.ridingTimer === 350) {
            this.game.showDialogue('Serdar 💙', 'Şehir görünmeye başladı... Paris yaklaşıyor! 🏙️');
        }
        if (this.ridingTimer === 450) {
            this.game.hideDialogue();
        }

        // Auto-transition after enough riding
        if (this.ridingTimer > 500) {
            this.state = 'arriving';
            this.arrivingTimer = 0;
        }
    }

    updateArriving(keys) {
        this.arrivingTimer++;

        // Slow down train
        this.scrollSpeed = Math.max(0, this.scrollSpeed - 0.02);
        this.scrollOffset += this.scrollSpeed;

        if (this.arrivingTimer === 1) {
            this.game.showDialogue('🗼', 'Paris, Fransa 🇫🇷 — Hoş geldiniz!');
        }

        if (keys.space && !keys.spacePrev && this.arrivingTimer > 80) {
            this.game.hideDialogue();
            audio.stopTrainRhythm();
            this.fadeOut = true;
        }
    }

    draw(ctx) {
        const W = this.game.width;
        const H = this.game.height;

        ctx.save();
        ctx.translate(this.shake.x, this.shake.y);

        // === SKY through window ===
        // Sunset gradient at the top — visible through the window area
        const skyH = H * 0.68;
        const winX = W * 0.04;
        const winY = H * 0.03;
        const winW = W * 0.92;
        const winH = H * 0.68;

        // Sky
        ctx.save();
        ctx.beginPath();
        ctx.rect(winX, winY, winW, winH);
        ctx.clip();

        // Sky gradient based on time of day
        const skyGrad = ctx.createLinearGradient(0, winY, 0, winY + winH);
        const sunset = this.landscapeProgress;
        if (sunset < 0.5) {
            skyGrad.addColorStop(0, '#87CEEB');
            skyGrad.addColorStop(1, '#B0E0E6');
        } else {
            skyGrad.addColorStop(0, `rgb(${30 + sunset * 40}, ${20 + sunset * 20}, ${60 + sunset * 40})`);
            skyGrad.addColorStop(0.5, `rgb(${180 + sunset * 30}, ${80 + sunset * 40}, ${60 + sunset * 30})`);
            skyGrad.addColorStop(1, `rgb(${255}, ${180 - sunset * 50}, ${80})`);
        }
        ctx.fillStyle = skyGrad;
        ctx.fillRect(winX, winY, winW, winH);

        // Clouds
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        for (let i = 0; i < 5; i++) {
            const cx = winX + (i * 200 - this.scrollOffset * 0.1) % (winW + 100);
            const cy = winY + 20 + i * 15;
            ctx.beginPath();
            ctx.arc(cx, cy, 15, 0, Math.PI * 2);
            ctx.arc(cx + 15, cy - 5, 12, 0, Math.PI * 2);
            ctx.arc(cx + 30, cy, 14, 0, Math.PI * 2);
            ctx.fill();
        }

        // Countryside or city based on progress
        if (this.landscapeProgress < 0.7) {
            Sprites.drawCountryside(ctx, winX, winY, this.scrollOffset, winW, winH);
        }
        if (this.landscapeProgress > 0.3) {
            ctx.globalAlpha = Math.min(1, (this.landscapeProgress - 0.3) / 0.4);
            Sprites.drawCityscape(ctx, winX, winY, this.scrollOffset, winW, winH);
            ctx.globalAlpha = 1;
        }

        ctx.restore();

        // === TRAIN INTERIOR ===
        Sprites.drawTrainWindow(ctx, 0, 0, W, H);

        // === COUPLE SITTING ON SEAT (left row) ===
        const seatY = H * 0.58;
        Sprites.drawSerdar(ctx, W * 0.10, seatY, 0, 1, 2.5);
        Sprites.drawYagmur(ctx, W * 0.22, seatY, this.frame, 2.5, 0.4);

        // Tickets on small table between seats (during boarding)
        if (this.state === 'boarding') {
            Sprites.drawTrainTicket(ctx, W * 0.44, H * 0.65, 1.5);
        }

        // Couple holding hands
        ctx.fillStyle = '#f0c8a0';
        ctx.fillRect(W * 0.10 + 35, seatY + 35, W * 0.12 - 10, 5);

        ctx.restore();

        // Particles
        particles.draw(ctx);

        // State-specific text overlays
        if (this.state === 'arriving') {
            // Big arrival text
            const alpha = Math.min(1, this.arrivingTimer / 60);
            ctx.globalAlpha = alpha;
            ctx.fillStyle = 'rgba(15, 10, 30, 0.7)';
            ctx.fillRect(W / 2 - 180, H / 2 - 40, 360, 60);
            ctx.strokeStyle = '#ffd700';
            ctx.lineWidth = 2;
            ctx.strokeRect(W / 2 - 180, H / 2 - 40, 360, 60);
            ctx.fillStyle = '#ffd700';
            ctx.font = '16px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.fillText('🗼 PARIS, FRANCE 🇫🇷', W / 2, H / 2);
            ctx.textAlign = 'left';
            ctx.globalAlpha = 1;
        }

        // Scene label
        ctx.fillStyle = 'rgba(200, 160, 230, 0.4)';
        ctx.font = '8px "Press Start 2P"';
        ctx.fillText('TREN YOLCULUĞU', 15, 25);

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
