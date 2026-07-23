// ===== PROGRAMMATIC PIXEL ART SPRITE RENDERER =====

const Sprites = {
    // Draw Serdar (player) — casual stylish guy, dark hair, blue jacket
    drawSerdar(ctx, x, y, frame, direction, scale = 2) {
        ctx.save();
        const s = scale;
        if (direction < 0) {
            ctx.translate(x + 16 * s, y);
            ctx.scale(-1, 1);
            x = 0; y = 0;
        } else {
            ctx.translate(x, y);
            x = 0; y = 0;
        }

        const walkBob = (frame % 4 < 2) ? 0 : -1 * s;

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.fillRect(x + 3 * s, y + 23 * s, 10 * s, 2 * s);

        // Legs
        const legOffset = (frame % 4 < 2) ? 0 : s;
        ctx.fillStyle = '#2a2a3d'; // dark pants
        ctx.fillRect(x + 4 * s, y + 16 * s + walkBob, 3 * s, 6 * s);
        ctx.fillRect(x + 9 * s, y + 16 * s + walkBob, 3 * s, 6 * s);
        // Shoes
        ctx.fillStyle = '#4a3728';
        ctx.fillRect(x + 3 * s, y + 21 * s + walkBob, 4 * s, 2 * s);
        ctx.fillRect(x + 9 * s, y + 21 * s + walkBob + legOffset, 4 * s, 2 * s);

        // Body / Blue jacket
        ctx.fillStyle = '#3d6b9e';
        ctx.fillRect(x + 3 * s, y + 9 * s + walkBob, 10 * s, 8 * s);
        // Jacket collar
        ctx.fillStyle = '#2d5a8a';
        ctx.fillRect(x + 3 * s, y + 9 * s + walkBob, 10 * s, 2 * s);
        // Shirt underneath
        ctx.fillStyle = '#e8e0d0';
        ctx.fillRect(x + 6 * s, y + 10 * s + walkBob, 4 * s, 3 * s);

        // Arms
        ctx.fillStyle = '#3d6b9e';
        const armSwing = (frame % 4 < 2) ? 0 : s;
        ctx.fillRect(x + 1 * s, y + 10 * s + walkBob + armSwing, 2 * s, 6 * s);
        ctx.fillRect(x + 13 * s, y + 10 * s + walkBob - armSwing, 2 * s, 6 * s);
        // Hands
        ctx.fillStyle = '#f0c8a0';
        ctx.fillRect(x + 1 * s, y + 15 * s + walkBob + armSwing, 2 * s, 2 * s);
        ctx.fillRect(x + 13 * s, y + 15 * s + walkBob - armSwing, 2 * s, 2 * s);

        // Head
        ctx.fillStyle = '#f0c8a0'; // skin
        ctx.fillRect(x + 4 * s, y + 2 * s, 8 * s, 7 * s);

        // Hair (dark brown, styled)
        ctx.fillStyle = '#2a1a0a';
        ctx.fillRect(x + 3 * s, y + 1 * s, 10 * s, 3 * s);
        ctx.fillRect(x + 3 * s, y + 2 * s, 2 * s, 4 * s);
        ctx.fillRect(x + 11 * s, y + 2 * s, 2 * s, 3 * s);
        // Fringe
        ctx.fillRect(x + 4 * s, y + 3 * s, 3 * s, s);

        // Eyes
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(x + 5 * s, y + 5 * s, 2 * s, 2 * s);
        ctx.fillRect(x + 9 * s, y + 5 * s, 2 * s, 2 * s);
        // Eye shine
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x + 5 * s, y + 5 * s, s, s);
        ctx.fillRect(x + 9 * s, y + 5 * s, s, s);

        // Mouth (slight smile)
        ctx.fillStyle = '#c0756b';
        ctx.fillRect(x + 6 * s, y + 7 * s, 4 * s, s);

        ctx.restore();
    },

    // Draw Yağmur — artistic, lavender dress, long dark hair, magical glow
    drawYagmur(ctx, x, y, frame, scale = 2, glowIntensity = 1.0) {
        ctx.save();
        const s = scale;
        ctx.translate(x, y);
        x = 0; y = 0;

        const breathe = Math.sin(frame * 0.05) * s;

        // Magical glow aura
        if (glowIntensity > 0) {
            const gradient = ctx.createRadialGradient(
                8 * s, 12 * s, 2 * s,
                8 * s, 12 * s, 20 * s
            );
            gradient.addColorStop(0, `rgba(255, 215, 100, ${0.15 * glowIntensity})`);
            gradient.addColorStop(0.5, `rgba(200, 140, 255, ${0.08 * glowIntensity})`);
            gradient.addColorStop(1, 'rgba(200, 140, 255, 0)');
            ctx.fillStyle = gradient;
            ctx.fillRect(-8 * s, -6 * s, 32 * s, 36 * s);
        }

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.15)';
        ctx.fillRect(x + 2 * s, y + 23 * s, 12 * s, 2 * s);

        // Dress (lavender, flowing)
        ctx.fillStyle = '#b491d1';
        ctx.fillRect(x + 3 * s, y + 12 * s, 10 * s, 10 * s + breathe);
        // Dress flare
        ctx.fillRect(x + 2 * s, y + 18 * s, 12 * s, 4 * s + breathe);
        // Dress pattern - flowers
        ctx.fillStyle = '#d4aff5';
        ctx.fillRect(x + 5 * s, y + 14 * s, 2 * s, 2 * s);
        ctx.fillRect(x + 9 * s, y + 17 * s, 2 * s, 2 * s);
        ctx.fillRect(x + 6 * s, y + 20 * s, 2 * s, 2 * s);
        // Dress hem detail
        ctx.fillStyle = '#9a7bc0';
        ctx.fillRect(x + 2 * s, y + 21 * s + breathe, 12 * s, s);

        // Body
        ctx.fillStyle = '#c9a5e0';
        ctx.fillRect(x + 4 * s, y + 9 * s, 8 * s, 4 * s);

        // Arms
        ctx.fillStyle = '#f5d0b5'; // skin
        const armWave = Math.sin(frame * 0.08) * 2 * s;
        ctx.fillRect(x + 1 * s, y + 10 * s, 3 * s, 5 * s);
        ctx.fillRect(x + 12 * s, y + 10 * s + armWave, 3 * s, 5 * s);
        // Hands
        ctx.fillRect(x + 1 * s, y + 14 * s, 3 * s, 2 * s);
        ctx.fillRect(x + 12 * s, y + 14 * s + armWave, 3 * s, 2 * s);

        // Head
        ctx.fillStyle = '#f5d0b5';
        ctx.fillRect(x + 4 * s, y + 2 * s, 8 * s, 7 * s);

        // Hair (long, dark, wavy)
        ctx.fillStyle = '#1a0a22';
        // Top of hair
        ctx.fillRect(x + 3 * s, y + 0 * s, 10 * s, 4 * s);
        // Sides (long flowing)
        ctx.fillRect(x + 2 * s, y + 2 * s, 2 * s, 14 * s);
        ctx.fillRect(x + 12 * s, y + 2 * s, 2 * s, 14 * s);
        // Wave detail
        ctx.fillStyle = '#2a1535';
        ctx.fillRect(x + 2 * s, y + 8 * s, 2 * s, 2 * s);
        ctx.fillRect(x + 12 * s, y + 10 * s, 2 * s, 2 * s);
        ctx.fillRect(x + 1 * s, y + 14 * s, 2 * s, 3 * s);
        ctx.fillRect(x + 13 * s, y + 12 * s, 2 * s, 3 * s);

        // Flower pin
        ctx.fillStyle = '#ff8caf';
        ctx.fillRect(x + 11 * s, y + 1 * s, 3 * s, 2 * s);
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(x + 12 * s, y + 1 * s, s, s);

        // Eyes
        ctx.fillStyle = '#1a0a22';
        ctx.fillRect(x + 5 * s, y + 5 * s, 2 * s, 2 * s);
        ctx.fillRect(x + 9 * s, y + 5 * s, 2 * s, 2 * s);
        // Eye shine
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x + 6 * s, y + 5 * s, s, s);
        ctx.fillRect(x + 10 * s, y + 5 * s, s, s);
        // Eyelashes
        ctx.fillStyle = '#1a0a22';
        ctx.fillRect(x + 5 * s, y + 4 * s, 3 * s, s);
        ctx.fillRect(x + 9 * s, y + 4 * s, 3 * s, s);

        // Blush
        ctx.fillStyle = 'rgba(255, 150, 150, 0.4)';
        ctx.fillRect(x + 4 * s, y + 6 * s, 2 * s, s);
        ctx.fillRect(x + 10 * s, y + 6 * s, 2 * s, s);

        // Mouth (smile)
        ctx.fillStyle = '#d0707a';
        ctx.fillRect(x + 6 * s, y + 7 * s, 4 * s, s);
        ctx.fillStyle = '#e8919a';
        ctx.fillRect(x + 7 * s, y + 7 * s, 2 * s, s);

        ctx.restore();
    },

    // Draw Serdar and Yağmur holding hands (Scene 3)
    drawCouple(ctx, x, y, frame, scale = 2) {
        // Serdar on left
        this.drawSerdar(ctx, x, y, frame, 1, scale);
        // Yağmur on right, close
        this.drawYagmur(ctx, x + 20 * scale, y, frame, scale, 0.5);

        // Holding hands bridge
        const s = scale;
        ctx.fillStyle = '#f0c8a0';
        ctx.fillRect(x + 14 * s, y + 14 * s, 8 * s, 2 * s);
    },

    // Draw glowing scroll
    drawScroll(ctx, x, y, frame, scale = 2) {
        const s = scale;
        const glow = 0.5 + Math.sin(frame * 0.05) * 0.3;

        // Glow
        const gradient = ctx.createRadialGradient(x + 8 * s, y + 6 * s, 2 * s, x + 8 * s, y + 6 * s, 16 * s);
        gradient.addColorStop(0, `rgba(255, 215, 0, ${glow * 0.4})`);
        gradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(x - 8 * s, y - 8 * s, 32 * s, 28 * s);

        // Scroll body
        ctx.fillStyle = '#f5e6c8';
        ctx.fillRect(x + 2 * s, y, 12 * s, 12 * s);
        // Scroll rolls
        ctx.fillStyle = '#d4c4a0';
        ctx.fillRect(x + s, y - s, 14 * s, 2 * s);
        ctx.fillRect(x + s, y + 11 * s, 14 * s, 2 * s);
        // Handles
        ctx.fillStyle = '#8b6914';
        ctx.fillRect(x, y - s, 2 * s, 3 * s);
        ctx.fillRect(x + 14 * s, y - s, 2 * s, 3 * s);
        ctx.fillRect(x, y + 10 * s, 2 * s, 3 * s);
        ctx.fillRect(x + 14 * s, y + 10 * s, 2 * s, 3 * s);
        // Text lines
        ctx.fillStyle = '#5a4a2a';
        for (let i = 0; i < 4; i++) {
            ctx.fillRect(x + 4 * s, y + (2 + i * 2) * s, (8 - i) * s, s);
        }
    },

    // Draw paper plane
    drawPaperPlane(ctx, x, y, angle, scale = 2) {
        ctx.save();
        const s = scale;
        ctx.translate(x, y);
        ctx.rotate(angle);

        ctx.fillStyle = '#f0f0ff';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-8 * s, -4 * s);
        ctx.lineTo(-6 * s, 0);
        ctx.lineTo(-8 * s, 4 * s);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#d0d0e8';
        ctx.beginPath();
        ctx.moveTo(-6 * s, 0);
        ctx.lineTo(-8 * s, -4 * s);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill();

        // Trail sparkle
        ctx.fillStyle = 'rgba(255, 200, 100, 0.6)';
        ctx.fillRect(-10 * s, -s, 2 * s, 2 * s);
        ctx.fillRect(-14 * s, s, s, s);

        ctx.restore();
    },

    // Draw heart
    drawHeart(ctx, x, y, size, color = '#ff6b9d', glow = true) {
        if (glow) {
            const gradient = ctx.createRadialGradient(x, y, 0, x, y, size * 3);
            gradient.addColorStop(0, color + '44');
            gradient.addColorStop(1, color + '00');
            ctx.fillStyle = gradient;
            ctx.fillRect(x - size * 3, y - size * 3, size * 6, size * 6);
        }

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x, y + size * 0.3);
        ctx.bezierCurveTo(x, y - size * 0.5, x - size, y - size * 0.5, x - size, y + size * 0.1);
        ctx.bezierCurveTo(x - size, y + size * 0.6, x, y + size, x, y + size);
        ctx.bezierCurveTo(x, y + size, x + size, y + size * 0.6, x + size, y + size * 0.1);
        ctx.bezierCurveTo(x + size, y - size * 0.5, x, y - size * 0.5, x, y + size * 0.3);
        ctx.fill();
    },

    // Draw flower
    drawFlower(ctx, x, y, size, color) {
        const petalColors = ['#ff9dcf', '#ffc0cb', '#ffb3d9', '#ff8cc6', '#f5a0c0'];
        const c = color || petalColors[Math.floor(Math.random() * petalColors.length)];
        const s = size;
        // Petals
        for (let i = 0; i < 5; i++) {
            const angle = (i / 5) * Math.PI * 2;
            const px = x + Math.cos(angle) * s;
            const py = y + Math.sin(angle) * s;
            ctx.fillStyle = c;
            ctx.fillRect(px - s / 3, py - s / 3, s * 0.7, s * 0.7);
        }
        // Center
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(x - s / 4, y - s / 4, s / 2, s / 2);
    },

    // Draw moon
    drawMoon(ctx, x, y, radius) {
        // Outer glow
        const grad = ctx.createRadialGradient(x, y, radius * 0.5, x, y, radius * 3);
        grad.addColorStop(0, 'rgba(255, 243, 200, 0.3)');
        grad.addColorStop(0.5, 'rgba(255, 230, 150, 0.1)');
        grad.addColorStop(1, 'rgba(255, 230, 150, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, radius * 3, 0, Math.PI * 2);
        ctx.fill();

        // Moon body
        ctx.fillStyle = '#fff3c8';
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();

        // Craters
        ctx.fillStyle = '#efe0b0';
        ctx.beginPath();
        ctx.arc(x - radius * 0.3, y - radius * 0.2, radius * 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + radius * 0.25, y + radius * 0.3, radius * 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + radius * 0.1, y - radius * 0.4, radius * 0.08, 0, Math.PI * 2);
        ctx.fill();
    },

    // Draw star
    drawStar(ctx, x, y, size, alpha = 1) {
        ctx.fillStyle = `rgba(255, 255, 230, ${alpha})`;
        ctx.fillRect(x, y, size, size);
        ctx.fillStyle = `rgba(255, 255, 230, ${alpha * 0.5})`;
        ctx.fillRect(x - size, y, size, size);
        ctx.fillRect(x + size, y, size, size);
        ctx.fillRect(x, y - size, size, size);
        ctx.fillRect(x, y + size, size, size);
    },

    // Draw Pilav the cat - adorable fluffy tabby
    // state: 'sleeping', 'awake', 'floating'
    drawPilav(ctx, x, y, frame, scale = 2, state = 'sleeping') {
        ctx.save();
        const s = scale;
        ctx.translate(x, y);

        const tailWag = Math.sin(frame * 0.1) * 3 * s;

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.12)';
        ctx.fillRect(1 * s, 11 * s, 14 * s, 2 * s);

        if (state === 'sleeping') {
            // Sleeping: curled up ball
            // Body (orange tabby, round)
            ctx.fillStyle = '#e8a050';
            ctx.fillRect(2 * s, 5 * s, 12 * s, 7 * s);
            // Fur top curve
            ctx.fillRect(3 * s, 4 * s, 10 * s, 2 * s);
            // Stripes
            ctx.fillStyle = '#c07830';
            ctx.fillRect(4 * s, 5 * s, 2 * s, 5 * s);
            ctx.fillRect(8 * s, 5 * s, 2 * s, 5 * s);
            ctx.fillRect(12 * s, 6 * s, 2 * s, 4 * s);
            // Head (tucked)
            ctx.fillStyle = '#e8a050';
            ctx.fillRect(1 * s, 4 * s, 5 * s, 5 * s);
            // Ears
            ctx.fillStyle = '#d08a40';
            ctx.fillRect(1 * s, 3 * s, 2 * s, 2 * s);
            ctx.fillRect(4 * s, 3 * s, 2 * s, 2 * s);
            // Inner ears
            ctx.fillStyle = '#f0b8a0';
            ctx.fillRect(1 * s, 3 * s, s, s);
            ctx.fillRect(5 * s, 3 * s, s, s);
            // Closed eyes (lines)
            ctx.fillStyle = '#2a1a0a';
            ctx.fillRect(2 * s, 6 * s, 2 * s, s);
            // Nose
            ctx.fillStyle = '#ff8c8c';
            ctx.fillRect(3 * s, 7 * s, s, s);
            // Tail (curled around body)
            ctx.fillStyle = '#d08a40';
            ctx.fillRect(12 * s, 10 * s, 3 * s + tailWag * 0.3, 2 * s);
            ctx.fillRect(14 * s, 8 * s, 2 * s, 3 * s);
            // Paws
            ctx.fillStyle = '#f0d0a0';
            ctx.fillRect(1 * s, 9 * s, 2 * s, 2 * s);
        } else {
            // Awake: sitting up, alert
            // Body
            ctx.fillStyle = '#e8a050';
            ctx.fillRect(3 * s, 6 * s, 10 * s, 6 * s);
            // Chest lighter
            ctx.fillStyle = '#f0c880';
            ctx.fillRect(5 * s, 7 * s, 6 * s, 4 * s);
            // Stripes
            ctx.fillStyle = '#c07830';
            ctx.fillRect(4 * s, 7 * s, 2 * s, 4 * s);
            ctx.fillRect(10 * s, 7 * s, 2 * s, 4 * s);
            // Head
            ctx.fillStyle = '#e8a050';
            ctx.fillRect(3 * s, 1 * s, 10 * s, 6 * s);
            // Ears
            ctx.fillStyle = '#d08a40';
            ctx.fillRect(3 * s, 0, 3 * s, 2 * s);
            ctx.fillRect(10 * s, 0, 3 * s, 2 * s);
            // Inner ears
            ctx.fillStyle = '#f0b8a0';
            ctx.fillRect(4 * s, 0, s, s);
            ctx.fillRect(11 * s, 0, s, s);
            // Eyes (big, cute)
            ctx.fillStyle = '#2d6b2d'; // green eyes
            ctx.fillRect(4 * s, 3 * s, 3 * s, 2 * s);
            ctx.fillRect(9 * s, 3 * s, 3 * s, 2 * s);
            // Pupils
            ctx.fillStyle = '#1a1a1a';
            ctx.fillRect(5 * s, 3 * s, 2 * s, 2 * s);
            ctx.fillRect(10 * s, 3 * s, 2 * s, 2 * s);
            // Eye shine
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(5 * s, 3 * s, s, s);
            ctx.fillRect(10 * s, 3 * s, s, s);
            // Nose
            ctx.fillStyle = '#ff8c8c';
            ctx.fillRect(7 * s, 5 * s, 2 * s, s);
            // Mouth
            ctx.fillStyle = '#c07060';
            ctx.fillRect(6 * s, 6 * s, s, s);
            ctx.fillRect(9 * s, 6 * s, s, s);
            // Whiskers
            ctx.fillStyle = '#d0c0a0';
            ctx.fillRect(1 * s, 4 * s, 3 * s, s);
            ctx.fillRect(12 * s, 4 * s, 3 * s, s);
            ctx.fillRect(0, 5 * s, 3 * s, s);
            ctx.fillRect(13 * s, 5 * s, 3 * s, s);
            // Tail (wagging)
            ctx.fillStyle = '#d08a40';
            ctx.fillRect(12 * s, 9 * s, 2 * s, 2 * s);
            ctx.fillRect(13 * s, 7 * s + tailWag, 2 * s, 3 * s);
            // Paws
            ctx.fillStyle = '#f0d0a0';
            ctx.fillRect(3 * s, 11 * s, 3 * s, 2 * s);
            ctx.fillRect(10 * s, 11 * s, 3 * s, 2 * s);
        }

        ctx.restore();
    },

    // Draw sofa
    drawSofa(ctx, x, y, scale = 2) {
        const s = scale;
        // Back
        ctx.fillStyle = '#6b3a5a';
        ctx.fillRect(x, y, 60 * s, 5 * s);
        ctx.fillRect(x, y + 3 * s, 60 * s, 18 * s);
        // Back cushion detail
        ctx.fillStyle = '#7d4a6a';
        ctx.fillRect(x + 2 * s, y + 4 * s, 28 * s, 8 * s);
        ctx.fillRect(x + 32 * s, y + 4 * s, 26 * s, 8 * s);
        // Seat
        ctx.fillStyle = '#8a5070';
        ctx.fillRect(x + 2 * s, y + 14 * s, 56 * s, 10 * s);
        // Seat cushion lines
        ctx.fillStyle = '#7d4a6a';
        ctx.fillRect(x + 30 * s, y + 14 * s, s, 10 * s);
        // Arms
        ctx.fillStyle = '#5a2a4a';
        ctx.fillRect(x - 4 * s, y + 4 * s, 6 * s, 20 * s);
        ctx.fillRect(x + 58 * s, y + 4 * s, 6 * s, 20 * s);
        // Legs
        ctx.fillStyle = '#4a2030';
        ctx.fillRect(x, y + 24 * s, 3 * s, 4 * s);
        ctx.fillRect(x + 57 * s, y + 24 * s, 3 * s, 4 * s);
        // Pillow
        ctx.fillStyle = '#d4a0c0';
        ctx.fillRect(x + 6 * s, y + 10 * s, 14 * s, 10 * s);
        ctx.fillStyle = '#c490b0';
        ctx.fillRect(x + 8 * s, y + 12 * s, 10 * s, 6 * s);
    },

    // Draw floating cloud (for Pilav in Scene 3)
    drawCloud(ctx, x, y, scale = 1) {
        const s = scale;
        ctx.fillStyle = 'rgba(230, 220, 255, 0.8)';
        // Main body
        ctx.beginPath();
        ctx.arc(x, y, 12 * s, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath();
        ctx.arc(x - 10 * s, y + 2 * s, 9 * s, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath();
        ctx.arc(x + 10 * s, y + 2 * s, 9 * s, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath();
        ctx.arc(x + 5 * s, y - 4 * s, 8 * s, 0, Math.PI * 2); ctx.fill();
        // Bottom flat
        ctx.fillRect(x - 18 * s, y, 36 * s, 10 * s);
        // Highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.arc(x - 3 * s, y - 5 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
    },

    // Draw rug
    drawRug(ctx, x, y, scale = 2) {
        const s = scale;
        ctx.fillStyle = '#a05050';
        ctx.fillRect(x, y, 50 * s, 8 * s);
        // Pattern
        ctx.fillStyle = '#c06060';
        ctx.fillRect(x + 4 * s, y + 2 * s, 42 * s, 4 * s);
        // Fringe
        ctx.fillStyle = '#b05858';
        for (let i = 0; i < 8; i++) {
            ctx.fillRect(x + i * 6 * s + 2 * s, y + 8 * s, 2 * s, 2 * s);
        }
        // Pattern detail
        ctx.fillStyle = '#d8a070';
        ctx.fillRect(x + 10 * s, y + 3 * s, 4 * s, 2 * s);
        ctx.fillRect(x + 22 * s, y + 3 * s, 6 * s, 2 * s);
        ctx.fillRect(x + 36 * s, y + 3 * s, 4 * s, 2 * s);
    },

    // Draw lamp
    drawLamp(ctx, x, y, scale = 2, on = true) {
        const s = scale;
        // Glow
        if (on) {
            const grad = ctx.createRadialGradient(x + 5 * s, y - 4 * s, 2 * s, x + 5 * s, y - 4 * s, 30 * s);
            grad.addColorStop(0, 'rgba(255, 220, 150, 0.15)');
            grad.addColorStop(1, 'rgba(255, 220, 150, 0)');
            ctx.fillStyle = grad;
            ctx.fillRect(x - 25 * s, y - 34 * s, 60 * s, 60 * s);
        }
        // Stand
        ctx.fillStyle = '#5a4a3a';
        ctx.fillRect(x + 4 * s, y, 2 * s, 20 * s);
        // Base
        ctx.fillRect(x + 1 * s, y + 20 * s, 8 * s, 2 * s);
        // Shade
        ctx.fillStyle = on ? '#ffecc0' : '#a09080';
        ctx.fillRect(x, y - 8 * s, 10 * s, 8 * s);
        ctx.fillStyle = on ? '#ffe0a0' : '#908070';
        ctx.fillRect(x + s, y - 7 * s, 8 * s, 6 * s);
    },

    // Draw window
    drawWindow(ctx, x, y, scale = 2, nightSky = true) {
        const s = scale;
        // Frame
        ctx.fillStyle = '#6b5030';
        ctx.fillRect(x, y, 30 * s, 24 * s);
        // Glass
        if (nightSky) {
            const skyGrad = ctx.createLinearGradient(x, y, x, y + 24 * s);
            skyGrad.addColorStop(0, '#0a0a2a');
            skyGrad.addColorStop(1, '#1a1040');
            ctx.fillStyle = skyGrad;
        } else {
            ctx.fillStyle = '#a0c0e0';
        }
        ctx.fillRect(x + 2 * s, y + 2 * s, 12 * s, 20 * s);
        ctx.fillRect(x + 16 * s, y + 2 * s, 12 * s, 20 * s);
        // Divider
        ctx.fillStyle = '#6b5030';
        ctx.fillRect(x + 14 * s, y, 2 * s, 24 * s);
        ctx.fillRect(x, y + 11 * s, 30 * s, 2 * s);
        // Stars in window
        if (nightSky) {
            ctx.fillStyle = '#ffe0a0';
            ctx.fillRect(x + 5 * s, y + 4 * s, s, s);
            ctx.fillRect(x + 10 * s, y + 7 * s, s, s);
            ctx.fillRect(x + 20 * s, y + 3 * s, s, s);
            ctx.fillRect(x + 25 * s, y + 6 * s, s, s);
            ctx.fillRect(x + 18 * s, y + 14 * s, s, s);
            // Moon
            ctx.fillStyle = '#fff3d0';
            ctx.fillRect(x + 22 * s, y + 14 * s, 4 * s, 4 * s);
        }
        // Curtains
        ctx.fillStyle = 'rgba(180, 140, 200, 0.5)';
        ctx.fillRect(x - 2 * s, y, 4 * s, 26 * s);
        ctx.fillRect(x + 28 * s, y, 4 * s, 26 * s);
    },

    // Draw bookshelf
    drawBookshelf(ctx, x, y, scale = 2) {
        const s = scale;
        // Frame
        ctx.fillStyle = '#5a4020';
        ctx.fillRect(x, y, 20 * s, 30 * s);
        // Shelves
        ctx.fillRect(x, y + 9 * s, 20 * s, 2 * s);
        ctx.fillRect(x, y + 19 * s, 20 * s, 2 * s);
        // Books top shelf
        const colors = ['#c04040', '#4060a0', '#40a060', '#a06040', '#8040a0', '#a0a040'];
        for (let i = 0; i < 5; i++) {
            ctx.fillStyle = colors[i];
            ctx.fillRect(x + 2 * s + i * 3.5 * s, y + 1 * s, 3 * s, 8 * s);
        }
        // Books middle shelf
        for (let i = 0; i < 4; i++) {
            ctx.fillStyle = colors[i + 2];
            ctx.fillRect(x + 2 * s + i * 4 * s, y + 11 * s, 3 * s, 8 * s);
        }
        // Bottom shelf — plant
        ctx.fillStyle = '#6b4020';
        ctx.fillRect(x + 6 * s, y + 23 * s, 6 * s, 6 * s);
        ctx.fillStyle = '#40a060';
        ctx.fillRect(x + 5 * s, y + 21 * s, 3 * s, 3 * s);
        ctx.fillRect(x + 9 * s, y + 20 * s, 3 * s, 4 * s);
        ctx.fillRect(x + 7 * s, y + 19 * s, 4 * s, 3 * s);
    },

    // === NEW SPRITES FOR EXPANSION ===

    // Draw close-up hair brushing animation
    drawBrushHairAnim(ctx, x, y, frame, scale = 3) {
        const s = scale;
        // Yağmur's hair (large close-up, flowing)
        ctx.fillStyle = '#1a0a22';
        ctx.fillRect(x, y + 4 * s, 40 * s, 30 * s);
        // Hair wave detail
        ctx.fillStyle = '#2a1535';
        for (let i = 0; i < 6; i++) {
            const wy = y + (6 + i * 4) * s + Math.sin(frame * 0.08 + i) * 2 * s;
            ctx.fillRect(x + 2 * s, wy, 36 * s, 2 * s);
        }
        // Highlights
        ctx.fillStyle = '#3a2050';
        ctx.fillRect(x + 8 * s, y + 8 * s, 3 * s, 20 * s);
        ctx.fillRect(x + 20 * s, y + 10 * s, 2 * s, 18 * s);
        ctx.fillRect(x + 30 * s, y + 7 * s, 2 * s, 22 * s);
        // Head silhouette
        ctx.fillStyle = '#f5d0b5';
        ctx.fillRect(x + 10 * s, y, 20 * s, 12 * s);
        // Hair on top
        ctx.fillStyle = '#1a0a22';
        ctx.fillRect(x + 8 * s, y - 2 * s, 24 * s, 6 * s);
        // Brush (Serdar's hand holding brush)
        const brushX = x + 14 * s + Math.sin(frame * 0.12) * 6 * s;
        const brushY = y + 10 * s + Math.cos(frame * 0.12) * 3 * s;
        // Hand
        ctx.fillStyle = '#f0c8a0';
        ctx.fillRect(brushX, brushY - 3 * s, 5 * s, 5 * s);
        // Brush handle
        ctx.fillStyle = '#8b5e3c';
        ctx.fillRect(brushX + 1 * s, brushY + 2 * s, 3 * s, 10 * s);
        // Brush head
        ctx.fillStyle = '#d4a574';
        ctx.fillRect(brushX - 1 * s, brushY + 11 * s, 7 * s, 4 * s);
        // Bristles
        ctx.fillStyle = '#c09060';
        for (let i = 0; i < 5; i++) {
            ctx.fillRect(brushX + i * s, brushY + 15 * s, s, 3 * s);
        }
        // Sparkles from brushing
        if (frame % 8 < 4) {
            ctx.fillStyle = 'rgba(255, 220, 170, 0.7)';
            ctx.fillRect(brushX + 8 * s, brushY + 6 * s, 2 * s, 2 * s);
            ctx.fillRect(brushX - 4 * s, brushY + 10 * s, 2 * s, 2 * s);
        }
        // Flower pin
        ctx.fillStyle = '#ff8caf';
        ctx.fillRect(x + 28 * s, y + 2 * s, 4 * s, 3 * s);
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(x + 29 * s, y + 2 * s, 2 * s, 2 * s);
    },

    // Draw kitchen background
    drawKitchen(ctx, x, y, W, H, scale = 1) {
        const s = scale;
        // Wall tiles
        ctx.fillStyle = '#e8e0d0';
        ctx.fillRect(x, y, W, H * 0.7);
        // Tile pattern
        ctx.fillStyle = '#d8d0c0';
        for (let tx = 0; tx < W; tx += 30 * s) {
            for (let ty = 0; ty < H * 0.5; ty += 30 * s) {
                ctx.fillRect(x + tx, y + ty, 28 * s, 28 * s);
            }
        }
        // Counter
        ctx.fillStyle = '#8b7355';
        ctx.fillRect(x, y + H * 0.58, W, 8 * s);
        // Counter front
        ctx.fillStyle = '#6b5535';
        ctx.fillRect(x, y + H * 0.58 + 8 * s, W, H * 0.42 - 8 * s);
        // Counter details
        ctx.fillStyle = '#5a4528';
        for (let dx = 0; dx < W; dx += 60 * s) {
            ctx.fillRect(x + dx + 25 * s, y + H * 0.65, 10 * s, 3 * s);
        }
        // Floor
        ctx.fillStyle = '#a08060';
        ctx.fillRect(x, y + H * 0.88, W, H * 0.12);
        ctx.fillStyle = '#8a6a4a';
        for (let fx = 0; fx < W; fx += 40 * s) {
            ctx.fillRect(x + fx, y + H * 0.88, 38 * s, H * 0.12);
        }
    },

    // Draw fridge
    drawFridge(ctx, x, y, scale = 2, open = false) {
        const s = scale;
        // Body
        ctx.fillStyle = '#c0c8d0';
        ctx.fillRect(x, y, 30 * s, 50 * s);
        // Door line
        ctx.fillStyle = '#a0a8b0';
        ctx.fillRect(x, y + 20 * s, 30 * s, 2 * s);
        if (open) {
            // Open door effect - show interior
            ctx.fillStyle = '#e8f0ff';
            ctx.fillRect(x + 2 * s, y + 2 * s, 26 * s, 17 * s);
            // Shelves inside
            ctx.fillStyle = '#d0d8e0';
            ctx.fillRect(x + 2 * s, y + 8 * s, 26 * s, s);
            ctx.fillRect(x + 2 * s, y + 14 * s, 26 * s, s);
            // Light glow
            const glow = ctx.createRadialGradient(x + 15 * s, y + 10 * s, 2 * s, x + 15 * s, y + 10 * s, 20 * s);
            glow.addColorStop(0, 'rgba(200, 220, 255, 0.15)');
            glow.addColorStop(1, 'rgba(200, 220, 255, 0)');
            ctx.fillStyle = glow;
            ctx.fillRect(x - 5 * s, y - 5 * s, 40 * s, 30 * s);
        }
        // Handle
        ctx.fillStyle = '#808890';
        ctx.fillRect(x + 24 * s, y + 8 * s, 2 * s, 6 * s);
        ctx.fillRect(x + 24 * s, y + 28 * s, 2 * s, 6 * s);
        // Top
        ctx.fillStyle = '#b0b8c0';
        ctx.fillRect(x, y - 2 * s, 30 * s, 3 * s);
    },

    // Draw food ingredient icon
    drawIngredient(ctx, x, y, type, scale = 2, selected = false) {
        const s = scale;
        // Selection highlight
        if (selected) {
            ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
            ctx.fillRect(x - 2 * s, y - 2 * s, 14 * s, 14 * s);
            ctx.strokeStyle = '#ffd700';
            ctx.lineWidth = 2;
            ctx.strokeRect(x - 2 * s, y - 2 * s, 14 * s, 14 * s);
        }
        switch (type) {
            case 'cheese':
                ctx.fillStyle = '#ffd700';
                ctx.fillRect(x, y, 10 * s, 8 * s);
                ctx.fillStyle = '#ffaa00';
                ctx.fillRect(x + 2 * s, y + 2 * s, 2 * s, 2 * s);
                ctx.fillRect(x + 6 * s, y + 4 * s, 2 * s, 2 * s);
                break;
            case 'pepperoni':
                ctx.fillStyle = '#c03030';
                ctx.beginPath();
                ctx.arc(x + 5 * s, y + 5 * s, 5 * s, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#a02020';
                ctx.fillRect(x + 3 * s, y + 3 * s, 2 * s, s);
                ctx.fillRect(x + 6 * s, y + 5 * s, s, 2 * s);
                break;
            case 'mushroom':
                ctx.fillStyle = '#d4b896';
                ctx.fillRect(x + 3 * s, y + 4 * s, 4 * s, 6 * s);
                ctx.fillStyle = '#a08060';
                ctx.beginPath();
                ctx.arc(x + 5 * s, y + 4 * s, 5 * s, Math.PI, 0);
                ctx.fill();
                break;
            case 'pepper':
                ctx.fillStyle = '#40a040';
                ctx.fillRect(x + 1 * s, y + 2 * s, 3 * s, 7 * s);
                ctx.fillRect(x + 5 * s, y + 1 * s, 3 * s, 8 * s);
                ctx.fillStyle = '#308030';
                ctx.fillRect(x + 3 * s, y, 3 * s, 3 * s);
                break;
            case 'olive':
                ctx.fillStyle = '#2a2a2a';
                ctx.beginPath();
                ctx.arc(x + 5 * s, y + 5 * s, 4 * s, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#c03030';
                ctx.beginPath();
                ctx.arc(x + 5 * s, y + 5 * s, 2 * s, 0, Math.PI * 2);
                ctx.fill();
                break;
        }
    },

    // Draw heart-shaped pizza dough with toppings
    drawHeartPizza(ctx, x, y, scale = 3, toppings = []) {
        const s = scale;
        // Heart dough shape
        ctx.fillStyle = '#f0d8a0';
        ctx.beginPath();
        ctx.moveTo(x, y + 12 * s);
        ctx.bezierCurveTo(x, y - 4 * s, x - 20 * s, y - 4 * s, x - 20 * s, y + 6 * s);
        ctx.bezierCurveTo(x - 20 * s, y + 16 * s, x, y + 26 * s, x, y + 30 * s);
        ctx.bezierCurveTo(x, y + 26 * s, x + 20 * s, y + 16 * s, x + 20 * s, y + 6 * s);
        ctx.bezierCurveTo(x + 20 * s, y - 4 * s, x, y - 4 * s, x, y + 12 * s);
        ctx.fill();
        // Sauce
        ctx.fillStyle = 'rgba(200, 50, 30, 0.6)';
        ctx.beginPath();
        ctx.moveTo(x, y + 14 * s);
        ctx.bezierCurveTo(x, y, x - 16 * s, y, x - 16 * s, y + 8 * s);
        ctx.bezierCurveTo(x - 16 * s, y + 16 * s, x, y + 22 * s, x, y + 26 * s);
        ctx.bezierCurveTo(x, y + 22 * s, x + 16 * s, y + 16 * s, x + 16 * s, y + 8 * s);
        ctx.bezierCurveTo(x + 16 * s, y, x, y, x, y + 14 * s);
        ctx.fill();
        // Draw placed toppings
        toppings.forEach(t => {
            this.drawIngredient(ctx, t.x, t.y, t.type, s * 0.5);
        });
        // Crust edge highlight
        ctx.strokeStyle = '#d0b878';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, y + 12 * s);
        ctx.bezierCurveTo(x, y - 4 * s, x - 20 * s, y - 4 * s, x - 20 * s, y + 6 * s);
        ctx.bezierCurveTo(x - 20 * s, y + 16 * s, x, y + 26 * s, x, y + 30 * s);
        ctx.bezierCurveTo(x, y + 26 * s, x + 20 * s, y + 16 * s, x + 20 * s, y + 6 * s);
        ctx.bezierCurveTo(x + 20 * s, y - 4 * s, x, y - 4 * s, x, y + 12 * s);
        ctx.stroke();
    },

    // Draw oven
    drawOven(ctx, x, y, frame, scale = 2, baking = false) {
        const s = scale;
        // Body
        ctx.fillStyle = '#555';
        ctx.fillRect(x, y, 40 * s, 30 * s);
        // Door glass
        ctx.fillStyle = baking ? `rgba(255, ${150 + Math.sin(frame * 0.1) * 50}, 50, 0.8)` : '#333';
        ctx.fillRect(x + 4 * s, y + 4 * s, 32 * s, 18 * s);
        // Glow when baking
        if (baking) {
            const glow = ctx.createRadialGradient(x + 20 * s, y + 13 * s, 2 * s, x + 20 * s, y + 13 * s, 25 * s);
            glow.addColorStop(0, 'rgba(255, 180, 50, 0.25)');
            glow.addColorStop(1, 'rgba(255, 180, 50, 0)');
            ctx.fillStyle = glow;
            ctx.fillRect(x - 10 * s, y - 10 * s, 60 * s, 50 * s);
        }
        // Handle
        ctx.fillStyle = '#888';
        ctx.fillRect(x + 10 * s, y + 24 * s, 20 * s, 2 * s);
        // Knobs
        ctx.fillStyle = '#aaa';
        ctx.fillRect(x + 8 * s, y + 28 * s, 3 * s, 3 * s);
        ctx.fillRect(x + 18 * s, y + 28 * s, 3 * s, 3 * s);
        ctx.fillRect(x + 28 * s, y + 28 * s, 3 * s, 3 * s);
    },

    // Draw magnifying glass cursor
    drawMagnifyingGlass(ctx, x, y, scale = 2) {
        const s = scale;
        // Glass circle
        ctx.strokeStyle = '#c0a060';
        ctx.lineWidth = 3 * s;
        ctx.beginPath();
        ctx.arc(x, y, 8 * s, 0, Math.PI * 2);
        ctx.stroke();
        // Lens tint
        ctx.fillStyle = 'rgba(200, 220, 255, 0.2)';
        ctx.beginPath();
        ctx.arc(x, y, 7 * s, 0, Math.PI * 2);
        ctx.fill();
        // Shine
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.beginPath();
        ctx.arc(x - 3 * s, y - 3 * s, 2 * s, 0, Math.PI * 2);
        ctx.fill();
        // Handle
        ctx.fillStyle = '#8b6914';
        ctx.save();
        ctx.translate(x + 5 * s, y + 5 * s);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(0, 0, 3 * s, 12 * s);
        ctx.restore();
    },

    // Draw investigation clue objects
    drawClue(ctx, x, y, type, scale = 2, found = false) {
        const s = scale;
        if (found) {
            ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
            ctx.fillRect(x - 2 * s, y - 2 * s, 20 * s, 20 * s);
        }
        switch (type) {
            case 'book':
                ctx.fillStyle = '#c04040';
                ctx.fillRect(x, y, 12 * s, 16 * s);
                ctx.fillStyle = '#f0e0c0';
                ctx.fillRect(x + 2 * s, y + 2 * s, 8 * s, 12 * s);
                ctx.fillStyle = '#5a4a2a';
                for (let i = 0; i < 4; i++) {
                    ctx.fillRect(x + 3 * s, y + (3 + i * 2) * s, 6 * s, s);
                }
                break;
            case 'plant':
                ctx.fillStyle = '#6b4020';
                ctx.fillRect(x + 3 * s, y + 10 * s, 8 * s, 8 * s);
                ctx.fillStyle = '#40a060';
                ctx.fillRect(x + 2 * s, y + 4 * s, 4 * s, 7 * s);
                ctx.fillRect(x + 7 * s, y + 2 * s, 4 * s, 9 * s);
                ctx.fillRect(x + 4 * s, y, 5 * s, 6 * s);
                break;
            case 'pilav':
                // Small sleeping Pilav
                this.drawPilav(ctx, x, y + 4, 0, s * 0.8, 'sleeping');
                break;
            case 'cushion':
                ctx.fillStyle = '#d4a0c0';
                ctx.fillRect(x, y + 4 * s, 16 * s, 12 * s);
                ctx.fillStyle = '#c490b0';
                ctx.fillRect(x + 2 * s, y + 6 * s, 12 * s, 8 * s);
                ctx.fillStyle = '#b480a0';
                ctx.fillRect(x + 6 * s, y + 8 * s, 4 * s, 4 * s);
                break;
            case 'drawer':
                ctx.fillStyle = '#5a4020';
                ctx.fillRect(x, y, 20 * s, 16 * s);
                ctx.fillStyle = '#6b5030';
                ctx.fillRect(x + s, y + s, 18 * s, 6 * s);
                ctx.fillRect(x + s, y + 8 * s, 18 * s, 6 * s);
                ctx.fillStyle = '#c0a060';
                ctx.fillRect(x + 8 * s, y + 3 * s, 4 * s, 2 * s);
                ctx.fillRect(x + 8 * s, y + 10 * s, 4 * s, 2 * s);
                break;
        }
    },

    // Draw train tickets
    drawTrainTicket(ctx, x, y, scale = 2) {
        const s = scale;
        // Ticket 1
        ctx.fillStyle = '#f5e6c8';
        ctx.fillRect(x, y, 24 * s, 12 * s);
        ctx.fillStyle = '#c04040';
        ctx.fillRect(x, y, 24 * s, 3 * s);
        ctx.fillStyle = '#5a4a2a';
        ctx.font = `${4 * s}px "Press Start 2P"`;
        ctx.fillText('PARIS', x + 2 * s, y + 8 * s);
        // Ticket 2 (offset)
        ctx.fillStyle = '#f5e6c8';
        ctx.fillRect(x + 4 * s, y + 4 * s, 24 * s, 12 * s);
        ctx.fillStyle = '#c04040';
        ctx.fillRect(x + 4 * s, y + 4 * s, 24 * s, 3 * s);
        ctx.fillStyle = '#5a4a2a';
        ctx.fillText('PARIS', x + 6 * s, y + 12 * s);
        // Heart between tickets
        this.drawHeart(ctx, x + 14 * s, y + 2 * s, 4 * s, '#ff6b9d', false);
    },

    // Draw panoramic glass-dome train interior
    drawTrainWindow(ctx, x, y, W, H, scale = 1) {
        const s = scale;
        // Floor
        ctx.fillStyle = '#3a3035';
        ctx.fillRect(x, y + H * 0.78, W, H * 0.22);
        ctx.fillStyle = '#4a4045';
        for (let fx = 0; fx < W; fx += 35) {
            ctx.fillRect(x + fx, y + H * 0.78, 33, H * 0.22);
        }
        // Carpet runner down center
        ctx.fillStyle = '#6a3040';
        ctx.fillRect(x + W * 0.35, y + H * 0.78, W * 0.3, H * 0.22);

        // Curved glass dome ceiling frame — arches
        ctx.strokeStyle = '#8090a0';
        ctx.lineWidth = 4;
        for (let i = 0; i < 6; i++) {
            const ax = x + W * 0.08 + i * W * 0.17;
            ctx.beginPath();
            ctx.moveTo(ax, y + H * 0.72);
            ctx.quadraticCurveTo(ax + W * 0.085, y - H * 0.08, ax + W * 0.17, y + H * 0.72);
            ctx.stroke();
        }
        // Horizontal frame bars
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#7080908a';
        ctx.beginPath();
        ctx.moveTo(x + W * 0.06, y + H * 0.18);
        ctx.lineTo(x + W * 0.94, y + H * 0.18);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + W * 0.04, y + H * 0.45);
        ctx.lineTo(x + W * 0.96, y + H * 0.45);
        ctx.stroke();

        // Overhead lighting strip (warm LED)
        const ledGrad = ctx.createLinearGradient(x + W * 0.2, y + H * 0.02, x + W * 0.8, y + H * 0.02);
        ledGrad.addColorStop(0, 'rgba(255,220,160,0)');
        ledGrad.addColorStop(0.2, 'rgba(255,220,160,0.12)');
        ledGrad.addColorStop(0.5, 'rgba(255,220,160,0.2)');
        ledGrad.addColorStop(0.8, 'rgba(255,220,160,0.12)');
        ledGrad.addColorStop(1, 'rgba(255,220,160,0)');
        ctx.fillStyle = ledGrad;
        ctx.fillRect(x, y, W, H * 0.06);

        // Left row of seats
        ctx.fillStyle = '#3a3540';
        ctx.fillRect(x + W * 0.06, y + H * 0.72, W * 0.26, H * 0.12);
        ctx.fillStyle = '#4a4550';
        ctx.fillRect(x + W * 0.06, y + H * 0.65, W * 0.26, H * 0.08);
        // Seat headrest
        ctx.fillStyle = '#555060';
        ctx.fillRect(x + W * 0.06, y + H * 0.60, W * 0.26, H * 0.06);
        // Armrests
        ctx.fillStyle = '#4a4550';
        ctx.fillRect(x + W * 0.06, y + H * 0.72, W * 0.04, H * 0.10);
        ctx.fillRect(x + W * 0.18, y + H * 0.72, W * 0.04, H * 0.10);
        ctx.fillRect(x + W * 0.28, y + H * 0.72, W * 0.04, H * 0.10);

        // Right row of seats
        ctx.fillStyle = '#3a3540';
        ctx.fillRect(x + W * 0.68, y + H * 0.72, W * 0.26, H * 0.12);
        ctx.fillStyle = '#4a4550';
        ctx.fillRect(x + W * 0.68, y + H * 0.65, W * 0.26, H * 0.08);
        ctx.fillStyle = '#555060';
        ctx.fillRect(x + W * 0.68, y + H * 0.60, W * 0.26, H * 0.06);
        ctx.fillStyle = '#4a4550';
        ctx.fillRect(x + W * 0.68, y + H * 0.72, W * 0.04, H * 0.10);
        ctx.fillRect(x + W * 0.80, y + H * 0.72, W * 0.04, H * 0.10);
        ctx.fillRect(x + W * 0.90, y + H * 0.72, W * 0.04, H * 0.10);

        // Thin wall panels at the very bottom (below windows)
        ctx.fillStyle = '#60606a';
        ctx.fillRect(x, y + H * 0.70, W * 0.06, H * 0.14);
        ctx.fillRect(x + W * 0.94, y + H * 0.70, W * 0.06, H * 0.14);
    },

    // Draw scrolling countryside parallax layer
    drawCountryside(ctx, x, y, offset, W, H) {
        // Far layer - hills
        ctx.fillStyle = '#5a8a50';
        for (let i = 0; i < W + 200; i += 180) {
            const hx = x + i - (offset * 0.3) % 180;
            ctx.beginPath();
            ctx.arc(hx, y + H * 0.5, 100, Math.PI, 0);
            ctx.fill();
        }
        // Mid layer - trees
        ctx.fillStyle = '#3d7040';
        for (let i = 0; i < W + 100; i += 60) {
            const tx = x + i - (offset * 0.6) % 60;
            // Trunk
            ctx.fillStyle = '#6b4c2a';
            ctx.fillRect(tx + 8, y + H * 0.35, 4, 20);
            // Canopy
            ctx.fillStyle = '#3d7040';
            ctx.beginPath();
            ctx.arc(tx + 10, y + H * 0.32, 14, 0, Math.PI * 2);
            ctx.fill();
        }
        // Near layer - grass
        ctx.fillStyle = '#4aa86b';
        ctx.fillRect(x, y + H * 0.48, W, H * 0.1);
        // Fence posts
        ctx.fillStyle = '#8b7355';
        for (let i = 0; i < W + 40; i += 40) {
            const fx = x + i - (offset * 1.2) % 40;
            ctx.fillRect(fx, y + H * 0.42, 3, 14);
        }
        // Fence wire
        ctx.strokeStyle = '#8b7355';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y + H * 0.44);
        ctx.lineTo(x + W, y + H * 0.44);
        ctx.stroke();
    },

    // Draw European cityscape silhouette
    drawCityscape(ctx, x, y, offset, W, H) {
        // Buildings silhouette
        ctx.fillStyle = '#2a2040';
        const buildings = [40, 70, 50, 90, 60, 80, 45, 100, 55, 75, 65, 85];
        for (let i = 0; i < W + 80; i += 50) {
            const bx = x + i - (offset * 0.4) % 50;
            const bh = buildings[Math.floor(i / 50) % buildings.length];
            ctx.fillRect(bx, y + H * 0.5 - bh, 40, bh);
            // Windows
            ctx.fillStyle = 'rgba(255, 220, 100, 0.6)';
            for (let wy = 0; wy < bh - 15; wy += 15) {
                for (let wx = 5; wx < 35; wx += 10) {
                    if (Math.random() > 0.3) {
                        ctx.fillRect(bx + wx, y + H * 0.5 - bh + wy + 5, 5, 8);
                    }
                }
            }
            ctx.fillStyle = '#2a2040';
        }
        // Rooftops
        ctx.fillStyle = '#3a2a50';
        for (let i = 0; i < W + 80; i += 50) {
            const bx = x + i - (offset * 0.4) % 50;
            const bh = buildings[Math.floor(i / 50) % buildings.length];
            ctx.beginPath();
            ctx.moveTo(bx, y + H * 0.5 - bh);
            ctx.lineTo(bx + 20, y + H * 0.5 - bh - 10);
            ctx.lineTo(bx + 40, y + H * 0.5 - bh);
            ctx.fill();
        }
    },

    // Draw the Eiffel Tower
    drawEiffelTower(ctx, x, y, scale = 1, frame = 0) {
        const s = scale;
        // Base
        ctx.fillStyle = '#4a4040';
        ctx.beginPath();
        ctx.moveTo(x - 60 * s, y);
        ctx.lineTo(x - 20 * s, y - 120 * s);
        ctx.lineTo(x - 10 * s, y - 120 * s);
        ctx.lineTo(x - 40 * s, y);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x + 60 * s, y);
        ctx.lineTo(x + 20 * s, y - 120 * s);
        ctx.lineTo(x + 10 * s, y - 120 * s);
        ctx.lineTo(x + 40 * s, y);
        ctx.fill();
        // Mid section
        ctx.fillStyle = '#5a5050';
        ctx.beginPath();
        ctx.moveTo(x - 20 * s, y - 120 * s);
        ctx.lineTo(x - 8 * s, y - 220 * s);
        ctx.lineTo(x + 8 * s, y - 220 * s);
        ctx.lineTo(x + 20 * s, y - 120 * s);
        ctx.fill();
        // Top section
        ctx.fillStyle = '#6a6060';
        ctx.beginPath();
        ctx.moveTo(x - 8 * s, y - 220 * s);
        ctx.lineTo(x - 2 * s, y - 300 * s);
        ctx.lineTo(x + 2 * s, y - 300 * s);
        ctx.lineTo(x + 8 * s, y - 220 * s);
        ctx.fill();
        // Antenna
        ctx.fillStyle = '#7a7070';
        ctx.fillRect(x - 1 * s, y - 320 * s, 2 * s, 20 * s);
        // Platforms
        ctx.fillStyle = '#5a5050';
        ctx.fillRect(x - 25 * s, y - 120 * s, 50 * s, 5 * s);
        ctx.fillRect(x - 12 * s, y - 220 * s, 24 * s, 4 * s);
        ctx.fillRect(x - 6 * s, y - 280 * s, 12 * s, 3 * s);
        // Arch at base
        ctx.fillStyle = '#3a3030';
        ctx.beginPath();
        ctx.arc(x, y - 20 * s, 25 * s, Math.PI, 0);
        ctx.fill();
        // Clear arch interior
        ctx.fillStyle = 'rgba(0,0,0,0)';
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(x, y - 20 * s, 20 * s, Math.PI, 0);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        // Twinkling lights
        ctx.fillStyle = '#ffd700';
        for (let ly = -280; ly < 0; ly += 20) {
            for (let lx = -15; lx < 15; lx += 8) {
                const towerWidth = 60 * (1 - Math.abs(ly) / 300);
                if (Math.abs(lx) < towerWidth * 0.5) {
                    const twinkle = Math.sin(frame * 0.05 + lx * 0.3 + ly * 0.1) > 0.3;
                    if (twinkle) {
                        ctx.fillStyle = `rgba(255, 215, 0, ${0.5 + Math.sin(frame * 0.1 + lx + ly) * 0.3})`;
                        ctx.fillRect(x + lx * s, y + ly * s, 2 * s, 2 * s);
                    }
                }
            }
        }
    },

    // Draw sunset gradient
    drawSunset(ctx, x, y, w, h) {
        const grad = ctx.createLinearGradient(x, y, x, y + h);
        grad.addColorStop(0, '#1a0a30');
        grad.addColorStop(0.2, '#4a1560');
        grad.addColorStop(0.4, '#c04080');
        grad.addColorStop(0.6, '#f06040');
        grad.addColorStop(0.8, '#ffa040');
        grad.addColorStop(1, '#ffd080');
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, w, h);
    },

    // Draw romantic kiss close-up animation
    drawKissAnim(ctx, x, y, frame, scale = 3) {
        const s = scale;
        // Serdar face (left)
        ctx.fillStyle = '#f0c8a0';
        ctx.fillRect(x - 12 * s, y, 12 * s, 14 * s);
        // Hair
        ctx.fillStyle = '#2a1a0a';
        ctx.fillRect(x - 14 * s, y - 2 * s, 14 * s, 5 * s);
        ctx.fillRect(x - 14 * s, y + 1 * s, 3 * s, 6 * s);
        // Eye (closed)
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(x - 10 * s, y + 5 * s, 4 * s, s);
        // Yağmur face (right)
        ctx.fillStyle = '#f5d0b5';
        ctx.fillRect(x + 2 * s, y, 12 * s, 14 * s);
        // Hair
        ctx.fillStyle = '#1a0a22';
        ctx.fillRect(x + 2 * s, y - 2 * s, 14 * s, 5 * s);
        ctx.fillRect(x + 13 * s, y + 1 * s, 3 * s, 8 * s);
        // Hair flowing down
        ctx.fillRect(x + 14 * s, y + 6 * s, 3 * s, 8 * s);
        // Flower pin
        ctx.fillStyle = '#ff8caf';
        ctx.fillRect(x + 12 * s, y - 1 * s, 3 * s, 2 * s);
        // Eye (closed)
        ctx.fillStyle = '#1a0a22';
        ctx.fillRect(x + 6 * s, y + 5 * s, 4 * s, s);
        // Eyelashes
        ctx.fillRect(x + 5 * s, y + 4 * s, 5 * s, s);
        // Blush
        ctx.fillStyle = 'rgba(255, 130, 130, 0.5)';
        ctx.fillRect(x + 4 * s, y + 7 * s, 3 * s, 2 * s);
        ctx.fillRect(x - 8 * s, y + 7 * s, 3 * s, 2 * s);
        // Kiss contact (lips meeting)
        const kissOffset = Math.sin(frame * 0.08) * s;
        ctx.fillStyle = '#d0707a';
        ctx.fillRect(x - 2 * s + kissOffset, y + 9 * s, 2 * s, 2 * s);
        ctx.fillRect(x + 2 * s - kissOffset, y + 9 * s, 2 * s, 2 * s);
        // Hearts floating up
        const heartAlpha = 0.5 + Math.sin(frame * 0.06) * 0.3;
        ctx.globalAlpha = heartAlpha;
        this.drawHeart(ctx, x + Math.sin(frame * 0.04) * 10 * s, y - 15 * s - (frame % 60) * 0.3 * s, 4 * s, '#ff6b9d', false);
        this.drawHeart(ctx, x - 8 * s + Math.cos(frame * 0.05) * 6 * s, y - 20 * s - (frame % 80) * 0.2 * s, 3 * s, '#c44dff', false);
        this.drawHeart(ctx, x + 10 * s + Math.sin(frame * 0.03) * 8 * s, y - 10 * s - (frame % 70) * 0.25 * s, 3 * s, '#ff9dcf', false);
        ctx.globalAlpha = 1;
        // Sparkle particles
        if (frame % 6 < 3) {
            ctx.fillStyle = 'rgba(255, 215, 100, 0.8)';
            ctx.fillRect(x + Math.sin(frame * 0.15) * 15 * s, y - 5 * s, 2 * s, 2 * s);
            ctx.fillRect(x - Math.cos(frame * 0.12) * 12 * s, y + 3 * s, 2 * s, 2 * s);
        }
    },

    // Draw bookshelf
    drawBookshelf(ctx, x, y, scale = 2) {
        const s = scale;
        // Frame
        ctx.fillStyle = '#5a3a1a';
        ctx.fillRect(x, y, 30 * s, 50 * s);
        // Shelves
        ctx.fillStyle = '#7a5a3a';
        ctx.fillRect(x + 1 * s, y + 12 * s, 28 * s, 2 * s);
        ctx.fillRect(x + 1 * s, y + 26 * s, 28 * s, 2 * s);
        ctx.fillRect(x + 1 * s, y + 40 * s, 28 * s, 2 * s);
        // Books
        const bookColors = ['#c04040', '#4060a0', '#40a040', '#a06040', '#8040a0', '#c08040'];
        for (let shelf = 0; shelf < 3; shelf++) {
            let bx = x + 2 * s;
            const by = y + 2 * s + shelf * 14 * s;
            for (let i = 0; i < 5; i++) {
                const bw = (2 + Math.random()) * s;
                const bh = (7 + Math.random() * 3) * s;
                ctx.fillStyle = bookColors[(shelf * 5 + i) % bookColors.length];
                ctx.fillRect(bx, by + (10 * s - bh), bw, bh);
                bx += bw + 0.5 * s;
            }
        }
    },

    // Draw floor lamp
    drawLamp(ctx, x, y, scale = 2, on = false) {
        const s = scale;
        // Base
        ctx.fillStyle = '#4a4a50';
        ctx.fillRect(x - 5 * s, y + 30 * s, 10 * s, 3 * s);
        // Pole
        ctx.fillStyle = '#5a5a60';
        ctx.fillRect(x - 1 * s, y, 2 * s, 30 * s);
        // Shade
        ctx.fillStyle = on ? '#ffe8a0' : '#c0b090';
        ctx.beginPath();
        ctx.moveTo(x - 8 * s, y);
        ctx.lineTo(x + 8 * s, y);
        ctx.lineTo(x + 5 * s, y - 10 * s);
        ctx.lineTo(x - 5 * s, y - 10 * s);
        ctx.fill();
        // Light glow
        if (on) {
            const glow = ctx.createRadialGradient(x, y, 3 * s, x, y + 10 * s, 50 * s);
            glow.addColorStop(0, 'rgba(255, 220, 140, 0.15)');
            glow.addColorStop(1, 'rgba(255, 220, 140, 0)');
            ctx.fillStyle = glow;
            ctx.fillRect(x - 50 * s, y - 20 * s, 100 * s, 80 * s);
        }
    },

    // Draw rug
    drawRug(ctx, x, y, scale = 2) {
        const s = scale;
        // Rug body
        ctx.fillStyle = '#8b3a3a';
        ctx.fillRect(x, y, 60 * s, 15 * s);
        // Border pattern
        ctx.fillStyle = '#c0a050';
        ctx.fillRect(x + 2 * s, y + 1 * s, 56 * s, 2 * s);
        ctx.fillRect(x + 2 * s, y + 12 * s, 56 * s, 2 * s);
        ctx.fillRect(x + 2 * s, y + 1 * s, 2 * s, 13 * s);
        ctx.fillRect(x + 56 * s, y + 1 * s, 2 * s, 13 * s);
        // Inner pattern
        ctx.fillStyle = '#a05050';
        for (let i = 0; i < 5; i++) {
            ctx.fillRect(x + 8 * s + i * 10 * s, y + 5 * s, 6 * s, 5 * s);
        }
        // Fringes
        ctx.fillStyle = '#c0a050';
        for (let i = 0; i < 8; i++) {
            ctx.fillRect(x + i * 7.5 * s + 2 * s, y + 15 * s, 1 * s, 3 * s);
            ctx.fillRect(x + i * 7.5 * s + 2 * s, y - 3 * s, 1 * s, 3 * s);
        }
    },

    // Draw sofa / couch
    drawSofa(ctx, x, y, scale = 2) {
        const s = scale;
        // Back cushion
        ctx.fillStyle = '#6a3050';
        ctx.fillRect(x, y, 50 * s, 12 * s);
        // Seat cushion
        ctx.fillStyle = '#7a3a60';
        ctx.fillRect(x + 2 * s, y + 12 * s, 46 * s, 10 * s);
        // Armrests
        ctx.fillStyle = '#5a2540';
        ctx.fillRect(x - 3 * s, y + 4 * s, 5 * s, 18 * s);
        ctx.fillRect(x + 48 * s, y + 4 * s, 5 * s, 18 * s);
        // Cushion divider
        ctx.fillStyle = '#5a2a50';
        ctx.fillRect(x + 24 * s, y + 12 * s, 2 * s, 9 * s);
        // Legs
        ctx.fillStyle = '#3a2020';
        ctx.fillRect(x + 2 * s, y + 22 * s, 3 * s, 4 * s);
        ctx.fillRect(x + 45 * s, y + 22 * s, 3 * s, 4 * s);
        // Decorative pillows
        ctx.fillStyle = '#c08060';
        ctx.fillRect(x + 4 * s, y + 3 * s, 8 * s, 8 * s);
        ctx.fillStyle = '#60a0c0';
        ctx.fillRect(x + 38 * s, y + 3 * s, 8 * s, 8 * s);
    },
};
