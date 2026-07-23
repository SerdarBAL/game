// ===== SCENE 2.5d: KİTAP OKUMA (Book Reading Night) =====
class Scene2_5d {
    constructor(game) {
        this.game = game;
        this.frame = 0;

        // States: 'intro', 'reading', 'puzzle', 'success', 'transition'
        this.state = 'intro';
        this.introTimer = 0;
        this.readingTimer = 0;
        this.successTimer = 0;

        // Word search puzzle
        this.gridSize = 6;
        this.grid = [];
        this.hiddenWords = ['AŞK', 'KALBİM', 'SEN'];
        this.foundWords = [];
        this.selectedCells = [];
        this.gridX = 320;
        this.gridY = 120;
        this.cellSize = 40;

        this.generateGrid();

        // Floating dust / warm particles
        this.dustMotes = [];
        for (let i = 0; i < 20; i++) {
            this.dustMotes.push({
                x: Math.random() * 960,
                y: Math.random() * 540,
                vx: (Math.random() - 0.5) * 0.3,
                vy: -0.2 - Math.random() * 0.2,
                size: 1 + Math.random() * 2,
                alpha: 0.2 + Math.random() * 0.3,
            });
        }

        // Page turn effect
        this.pageTurn = 0;

        // Transition
        this.transitionAlpha = 1;
        this.fadeIn = true;
        this.fadeOut = false;
        this.fadeOutAlpha = 0;

        audio.startMusic('scene2_5d');
    }

    generateGrid() {
        // Fill grid with random Turkish letters
        const letters = 'ABCDEFGHIJKLMNOPQRSTUVYZÇŞĞÜÖİ';
        this.grid = [];
        for (let r = 0; r < this.gridSize; r++) {
            const row = [];
            for (let c = 0; c < this.gridSize; c++) {
                row.push(letters[Math.floor(Math.random() * letters.length)]);
            }
            this.grid.push(row);
        }
        // Place hidden words
        // AŞK at row 1 horizontally
        this.grid[1][1] = 'A'; this.grid[1][2] = 'Ş'; this.grid[1][3] = 'K';
        // KALBİM at row 3 horizontally
        this.grid[3][0] = 'K'; this.grid[3][1] = 'A'; this.grid[3][2] = 'L';
        this.grid[3][3] = 'B'; this.grid[3][4] = 'İ'; this.grid[3][5] = 'M';
        // SEN at column 5 vertically
        this.grid[0][5] = 'S'; this.grid[1][5] = 'E'; this.grid[2][5] = 'N';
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
            if (this.fadeOutAlpha >= 1) { this.game.switchScene('scene2_6'); }
            return;
        }

        // Dust motes
        this.dustMotes.forEach(d => {
            d.x += d.vx; d.y += d.vy;
            if (d.y < -5) { d.y = 550; d.x = Math.random() * 960; }
            if (d.x < -5 || d.x > 965) d.vx *= -1;
        });

        switch (this.state) {
            case 'intro':
                this.introTimer++;
                if (this.introTimer === 1) {
                    this.game.showDialogue('Serdar 💙', 'Birlikte kitap okuyalım! İçinde gizli kelimeler var... 📖');
                }
                if (keys.space && !keys.spacePrev && this.introTimer > 60) {
                    this.game.hideDialogue();
                    this.state = 'puzzle';
                }
                break;
            case 'puzzle':
                this.updatePuzzle(keys);
                break;
            case 'success':
                this.successTimer++;
                if (this.successTimer === 1) {
                    this.game.showDialogue('Yağmur 💜', 'AŞK, KALBİM, SEN... Kitabın en güzel kelimeleri! 📖❤️');
                }
                if (this.successTimer % 30 === 0 && this.successTimer < 150) {
                    particles.floatingHearts(this.game.width / 2, 300);
                }
                if (keys.space && !keys.spacePrev && this.successTimer > 100) {
                    this.game.hideDialogue();
                    this.fadeOut = true;
                }
                break;
        }
    }

    updatePuzzle(keys) {
        const mouse = this.game.mouse;
        if (mouse.clicked) {
            // Check grid click
            const col = Math.floor((mouse.x - this.gridX) / this.cellSize);
            const row = Math.floor((mouse.y - this.gridY) / this.cellSize);

            if (row >= 0 && row < this.gridSize && col >= 0 && col < this.gridSize) {
                this.selectedCells.push({ r: row, c: col });
                audio.playInteract();

                // Check words
                this.checkWords();
            }
        }

        // Clear selection with right-click or after 6 clicks
        if (this.selectedCells.length > 6) {
            this.selectedCells = [];
        }
    }

    checkWords() {
        const sel = this.selectedCells;
        const word = sel.map(s => this.grid[s.r][s.c]).join('');

        this.hiddenWords.forEach(hw => {
            if (word.includes(hw) && !this.foundWords.includes(hw)) {
                this.foundWords.push(hw);
                audio.playClueFound();
                particles.colorExplosion(this.gridX + this.gridSize * this.cellSize / 2, this.gridY + this.gridSize * this.cellSize / 2);
                this.selectedCells = [];
            }
        });

        if (this.foundWords.length === this.hiddenWords.length) {
            this.state = 'success';
            this.successTimer = 0;
        }
    }

    draw(ctx) {
        const W = this.game.width;
        const H = this.game.height;

        // === WARM ROOM BACKGROUND ===
        const wallGrad = ctx.createLinearGradient(0, 0, 0, H);
        wallGrad.addColorStop(0, '#3a2520');
        wallGrad.addColorStop(1, '#2a1a15');
        ctx.fillStyle = wallGrad;
        ctx.fillRect(0, 0, W, H);

        // Floor
        ctx.fillStyle = '#4a3530';
        ctx.fillRect(0, H * 0.82, W, H * 0.18);

        // Warm fireplace glow
        const fireGrad = ctx.createRadialGradient(150, H * 0.65, 10, 150, H * 0.65, 200);
        fireGrad.addColorStop(0, 'rgba(255, 150, 50, 0.15)');
        fireGrad.addColorStop(0.5, 'rgba(255, 100, 30, 0.05)');
        fireGrad.addColorStop(1, 'rgba(255, 100, 30, 0)');
        ctx.fillStyle = fireGrad;
        ctx.fillRect(0, 0, W, H);

        // Fireplace
        ctx.fillStyle = '#3a2a1a';
        ctx.fillRect(80, H * 0.5, 140, H * 0.32);
        ctx.fillStyle = '#2a1a0a';
        ctx.fillRect(95, H * 0.55, 110, H * 0.27);
        // Fire
        const fireIntensity = 0.7 + Math.sin(this.frame * 0.15) * 0.3;
        ctx.fillStyle = `rgba(255, ${100 + fireIntensity * 100}, 30, ${fireIntensity})`;
        ctx.beginPath();
        ctx.moveTo(120, H * 0.78);
        ctx.quadraticCurveTo(150, H * 0.58 + Math.sin(this.frame * 0.1) * 10, 180, H * 0.78);
        ctx.fill();
        ctx.fillStyle = `rgba(255, 200, 50, ${fireIntensity * 0.6})`;
        ctx.beginPath();
        ctx.moveTo(135, H * 0.78);
        ctx.quadraticCurveTo(150, H * 0.64 + Math.sin(this.frame * 0.13) * 8, 165, H * 0.78);
        ctx.fill();

        // Bookshelves
        Sprites.drawBookshelf(ctx, 750, 50, 3);
        Sprites.drawBookshelf(ctx, 830, 80, 2.5);

        // Lamp
        Sprites.drawLamp(ctx, 700, 300, 2.5, true);

        // Rug
        Sprites.drawRug(ctx, W * 0.3, H * 0.82, 3);

        // Dust motes
        this.dustMotes.forEach(d => {
            ctx.fillStyle = `rgba(255, 220, 160, ${d.alpha})`;
            ctx.fillRect(d.x, d.y, d.size, d.size);
        });

        // Characters on sofa
        Sprites.drawSofa(ctx, W * 0.3, H * 0.56, 3);
        Sprites.drawSerdar(ctx, W * 0.34, H * 0.44, 0, 1, 2.5);
        Sprites.drawYagmur(ctx, W * 0.52, H * 0.44, this.frame, 2.5, 0.4);

        // Big open book between them
        ctx.fillStyle = '#f5e8c8';
        ctx.fillRect(W * 0.42, H * 0.56, 60, 40);
        ctx.fillRect(W * 0.42 + 62, H * 0.56, 60, 40);
        ctx.fillStyle = '#5a3a20';
        ctx.fillRect(W * 0.42 + 60, H * 0.54, 4, 44);
        // Page text lines
        ctx.fillStyle = '#c0a880';
        for (let i = 0; i < 5; i++) {
            ctx.fillRect(W * 0.42 + 5, H * 0.58 + i * 6, 50, 2);
            ctx.fillRect(W * 0.42 + 67, H * 0.58 + i * 6, 50, 2);
        }

        // === WORD SEARCH GRID ===
        if (this.state === 'puzzle' || this.state === 'success') {
            // Grid background
            ctx.fillStyle = 'rgba(245, 232, 200, 0.92)';
            ctx.fillRect(this.gridX - 10, this.gridY - 30, this.gridSize * this.cellSize + 20, this.gridSize * this.cellSize + 50);
            ctx.strokeStyle = '#8b6914';
            ctx.lineWidth = 2;
            ctx.strokeRect(this.gridX - 10, this.gridY - 30, this.gridSize * this.cellSize + 20, this.gridSize * this.cellSize + 50);

            // Title
            ctx.fillStyle = '#5a3a20';
            ctx.font = '10px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.fillText('Kelime Bul!', this.gridX + this.gridSize * this.cellSize / 2, this.gridY - 12);
            ctx.textAlign = 'left';

            // Grid cells
            for (let r = 0; r < this.gridSize; r++) {
                for (let c = 0; c < this.gridSize; c++) {
                    const cx = this.gridX + c * this.cellSize;
                    const cy = this.gridY + r * this.cellSize;

                    // Check if cell is part of found word
                    let isFound = false;
                    if (this.foundWords.includes('AŞK') && r === 1 && c >= 1 && c <= 3) isFound = true;
                    if (this.foundWords.includes('KALBİM') && r === 3) isFound = true;
                    if (this.foundWords.includes('SEN') && c === 5 && r <= 2) isFound = true;

                    // Check if selected
                    const isSelected = this.selectedCells.some(s => s.r === r && s.c === c);

                    // Background
                    ctx.fillStyle = isFound ? 'rgba(255, 107, 157, 0.3)' :
                        isSelected ? 'rgba(196, 77, 255, 0.2)' : 'rgba(255, 248, 220, 1)';
                    ctx.fillRect(cx, cy, this.cellSize - 2, this.cellSize - 2);

                    ctx.strokeStyle = isFound ? '#ff6b9d' : '#d0b878';
                    ctx.lineWidth = 1;
                    ctx.strokeRect(cx, cy, this.cellSize - 2, this.cellSize - 2);

                    // Letter
                    ctx.fillStyle = isFound ? '#c04080' : '#3a2a1a';
                    ctx.font = '14px "Press Start 2P"';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(this.grid[r][c], cx + this.cellSize / 2 - 1, cy + this.cellSize / 2);
                }
            }
            ctx.textAlign = 'left';
            ctx.textBaseline = 'alphabetic';

            // Word list on side
            ctx.fillStyle = 'rgba(30, 15, 50, 0.8)';
            ctx.fillRect(this.gridX + this.gridSize * this.cellSize + 20, this.gridY, 120, 100);
            ctx.strokeStyle = '#c44dff';
            ctx.lineWidth = 1;
            ctx.strokeRect(this.gridX + this.gridSize * this.cellSize + 20, this.gridY, 120, 100);

            this.hiddenWords.forEach((w, i) => {
                const found = this.foundWords.includes(w);
                ctx.fillStyle = found ? '#ff6b9d' : '#ffc0cb';
                ctx.font = '10px "Press Start 2P"';
                ctx.fillText(`${found ? '✓' : '○'} ${w}`, this.gridX + this.gridSize * this.cellSize + 30, this.gridY + 25 + i * 30);
            });
        }

        // Particles
        particles.draw(ctx);

        // Scene label
        ctx.fillStyle = 'rgba(255, 200, 120, 0.4)';
        ctx.font = '8px "Press Start 2P"';
        ctx.fillText('KİTAP OKUMA', 15, 25);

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
