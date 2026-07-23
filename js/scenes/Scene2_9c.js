// ===== SCENE 2.9c: ANI ALBÜMÜ (Memory Album) =====
class Scene2_9c {
    constructor(game) {
        this.game = game;
        this.frame = 0;

        // States: 'opening', 'viewing', 'closing', 'transition'
        this.state = 'opening';
        this.openTimer = 0;
        this.viewTimer = 0;
        this.closeTimer = 0;
        this.currentPage = 0;

        // Photo album pages — memories from each scene
        this.pages = [
            { title: 'İlk Bakış', scene: 'Şair ve Okuyucu', emoji: '📖', color: '#4a3060', desc: 'Bir kitap, bir bakış, her şeyin başlangıcı...' },
            { title: 'Renkler', scene: 'Renklerin Patlaması', emoji: '🎨', color: '#c04080', desc: 'Dünya renklendiğinde seninle aydınlandı' },
            { title: 'Yuva', scene: 'Ev, Pilav, Huzur', emoji: '🐱', color: '#6a4080', desc: 'Pilav ile üçümüzün sıcak yuvası' },
            { title: 'Kahve', scene: 'Café Buluşması', emoji: '☕', color: '#5a3a2a', desc: 'İlk defa gözlerinde kaybolduğum an' },
            { title: 'Yağmur', scene: 'Yağmurda Yürüyüş', emoji: '🌧️', color: '#2a2050', desc: 'Bir şemsiye altında iki kalp' },
            { title: 'Kitap', scene: 'Kitap Gecesi', emoji: '📚', color: '#3a2520', desc: 'Kelimelerde saklı aşkımızı bulduk' },
            { title: 'Pizza', scene: 'Aşk Pizzası', emoji: '🍕', color: '#c04040', desc: 'Kalp şeklinde, sevgiyle yapıldı' },
            { title: 'Müzik', scene: 'Müzik Gecesi', emoji: '🎵', color: '#2a1535', desc: 'Notalarla dans eden ruhlarımız' },
            { title: 'Kamp', scene: 'Yıldızlı Gece', emoji: '⛺', color: '#0a1520', desc: 'Ateşin başında sonsuz yıldızlar' },
            { title: 'Dedektif', scene: 'Bilet Keşfi', emoji: '🔍', color: '#1a1530', desc: 'Paris biletleri! Macera başlıyor!' },
            { title: 'Sahil', scene: 'Günbatımı', emoji: '🌅', color: '#c04080', desc: 'Kuma yazılan isimler, sonsuz deniz' },
            { title: 'Balon', scene: 'Gökyüzünde', emoji: '🎈', color: '#4080c0', desc: 'Bulutların üstünde kalpler topladık' },
            { title: 'Tren', scene: 'Paris Yolculuğu', emoji: '🚂', color: '#4a3a2a', desc: 'Cam kubbeden izlediğimiz manzara' },
            { title: 'Paris', scene: 'Montmartre', emoji: '🗼', color: '#a0c8e8', desc: 'Croissant, ressamlar ve sokak cafe\'leri' },
            { title: 'Seine', scene: 'Nehir Gezisi', emoji: '🚤', color: '#1a2040', desc: 'Yüzen fenerler, Paris ışıkları' },
            { title: 'Öpücük', scene: 'Eyfel de Aşk', emoji: '💋', color: '#4a1560', desc: 'Gökyüzü altında ilk öpücüğümüz' },
            { title: 'Dans', scene: 'Uzay Dansı', emoji: '💫', color: '#0a0520', desc: 'Yıldızlar arasında takım yıldızımız' },
        ];

        // Album book animation
        this.bookOpenProgress = 0;

        // Floating sparkles around current photo
        this.photoSparkles = [];

        // Transition
        this.transitionAlpha = 1;
        this.fadeIn = true;
        this.fadeOut = false;
        this.fadeOutAlpha = 0;

        audio.startMusic('scene2_9c');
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
            this.fadeOutAlpha += 0.01;
            if (this.fadeOutAlpha >= 1) { this.game.switchScene('scene3'); }
            return;
        }

        // Photo sparkles
        if (this.frame % 10 === 0 && this.state === 'viewing') {
            this.photoSparkles.push({
                x: 280 + Math.random() * 400,
                y: 80 + Math.random() * 350,
                vx: (Math.random() - 0.5) * 0.5,
                vy: -0.3 - Math.random() * 0.3,
                life: 40,
                size: 1 + Math.random() * 2,
            });
        }
        this.photoSparkles.forEach(s => {
            s.x += s.vx; s.y += s.vy; s.life--;
        });
        this.photoSparkles = this.photoSparkles.filter(s => s.life > 0);

        switch (this.state) {
            case 'opening':
                this.openTimer++;
                this.bookOpenProgress = Math.min(1, this.openTimer / 60);
                if (this.openTimer === 1) {
                    this.game.showDialogue('✨', 'Anı Albümümüz... Her sayfa bir hatıra! ← → ile çevir, Space ile devam et 📸');
                }
                if (this.bookOpenProgress >= 1) {
                    this.game.hideDialogue();
                    this.state = 'viewing';
                    this.viewTimer = 0;
                }
                break;
            case 'viewing':
                this.viewTimer++;
                // Navigate pages
                if (keys.right && !keys.spacePrev && this.viewTimer > 20) {
                    this.currentPage = Math.min(this.pages.length - 1, this.currentPage + 1);
                    this.viewTimer = 0;
                    audio.playInteract();
                }
                if (keys.left && this.viewTimer > 20) {
                    this.currentPage = Math.max(0, this.currentPage - 1);
                    this.viewTimer = 0;
                    audio.playInteract();
                }
                // Last page — transition
                if (this.currentPage === this.pages.length - 1 && keys.space && !keys.spacePrev && this.viewTimer > 30) {
                    this.state = 'closing';
                    this.closeTimer = 0;
                    this.game.showDialogue('Yağmur 💜', 'Her anımız bir hazine... Sonsuz bahçemize hazır mısın? 🌸❤️✨');
                }
                break;
            case 'closing':
                this.closeTimer++;
                if (this.closeTimer % 20 === 0 && this.closeTimer < 100) {
                    particles.floatingHearts(480, 270);
                }
                if (keys.space && !keys.spacePrev && this.closeTimer > 80) {
                    this.game.hideDialogue();
                    this.fadeOut = true;
                }
                break;
        }
    }

    draw(ctx) {
        const W = this.game.width;
        const H = this.game.height;

        // === DREAMY BACKGROUND ===
        const bgGrad = ctx.createRadialGradient(W / 2, H / 2, 50, W / 2, H / 2, 500);
        bgGrad.addColorStop(0, '#1a1030');
        bgGrad.addColorStop(0.5, '#150a28');
        bgGrad.addColorStop(1, '#0a0520');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        // Soft nebula glow
        const neb = ctx.createRadialGradient(300, 300, 20, 300, 300, 300);
        neb.addColorStop(0, 'rgba(100, 50, 150, 0.08)');
        neb.addColorStop(1, 'rgba(100, 50, 150, 0)');
        ctx.fillStyle = neb;
        ctx.fillRect(0, 0, W, H);

        // Floating stars
        for (let i = 0; i < 60; i++) {
            const sx = (i * 17 + this.frame * 0.1) % W;
            const sy = (i * 11 + 7) % H;
            const brightness = 0.2 + Math.sin(this.frame * 0.03 + i) * 0.3;
            ctx.fillStyle = `rgba(255, 255, 230, ${brightness})`;
            ctx.fillRect(sx, sy, 1.5, 1.5);
        }

        // === ALBUM BOOK ===
        const albumCX = W / 2;
        const albumCY = H / 2;
        const openAngle = this.bookOpenProgress * 1;

        // Book shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(albumCX - 200, albumCY - 170, 400, 360);

        // Left page (previous)
        ctx.fillStyle = '#f5e8c8';
        ctx.fillRect(albumCX - 195, albumCY - 165, 190, 350);
        // Page stitching
        ctx.fillStyle = '#d0b878';
        ctx.fillRect(albumCX - 5, albumCY - 165, 5, 350);

        // Right page (current)
        ctx.fillStyle = '#f8f0d8';
        ctx.fillRect(albumCX + 5, albumCY - 165, 190, 350);

        if (this.state === 'viewing' || this.state === 'closing') {
            const page = this.pages[this.currentPage];

            // === LEFT PAGE: Photo ===
            // Photo frame
            ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
            ctx.fillRect(albumCX - 180, albumCY - 140, 160, 160);

            // Photo "image" (colored block with scene representation)
            const photoGrad = ctx.createLinearGradient(albumCX - 178, albumCY - 138, albumCX - 178, albumCY + 18);
            photoGrad.addColorStop(0, page.color);
            photoGrad.addColorStop(1, '#2a1a35');
            ctx.fillStyle = photoGrad;
            ctx.fillRect(albumCX - 178, albumCY - 138, 156, 156);

            // Emoji as scene icon
            ctx.font = '40px serif';
            ctx.textAlign = 'center';
            ctx.fillText(page.emoji, albumCX - 100, albumCY - 40);

            // Photo border
            ctx.strokeStyle = '#d0b878';
            ctx.lineWidth = 2;
            ctx.strokeRect(albumCX - 180, albumCY - 140, 160, 160);

            // Left page text
            ctx.fillStyle = '#4a3020';
            ctx.font = '8px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.fillText(page.scene, albumCX - 100, albumCY + 40);
            ctx.textAlign = 'left';

            // Date
            ctx.fillStyle = '#8a7050';
            ctx.font = '7px "Press Start 2P"';
            ctx.fillText('2025 ❤️ 2026', albumCX - 175, albumCY + 150);

            // === RIGHT PAGE: Description ===
            ctx.fillStyle = '#4a3020';
            ctx.font = '12px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.fillText(page.title, albumCX + 100, albumCY - 120);

            // Description text (word wrapped)
            ctx.font = '8px "Press Start 2P"';
            ctx.fillStyle = '#5a4030';
            const words = page.desc.split(' ');
            let line = '';
            let ly = albumCY - 80;
            words.forEach(w => {
                const test = line + w + ' ';
                if (test.length > 20) {
                    ctx.fillText(line, albumCX + 100, ly);
                    line = w + ' ';
                    ly += 18;
                } else {
                    line = test;
                }
            });
            ctx.fillText(line, albumCX + 100, ly);
            ctx.textAlign = 'left';

            // Decorative hearts on right page
            ctx.globalAlpha = 0.15;
            Sprites.drawHeart(ctx, albumCX + 50, albumCY + 60, 15, '#ff6b9d', false);
            Sprites.drawHeart(ctx, albumCX + 140, albumCY + 80, 10, '#c44dff', false);
            ctx.globalAlpha = 1;

            // Page number
            ctx.fillStyle = '#a09080';
            ctx.font = '7px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.fillText(`${this.currentPage + 1} / ${this.pages.length}`, albumCX + 100, albumCY + 160);
            ctx.textAlign = 'left';

            // Navigation arrows
            if (this.currentPage > 0) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
                ctx.font = '16px "Press Start 2P"';
                ctx.fillText('◀', albumCX - 230, albumCY);
            }
            if (this.currentPage < this.pages.length - 1) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
                ctx.font = '16px "Press Start 2P"';
                ctx.fillText('▶', albumCX + 210, albumCY);
            }

            // "press space" on last page
            if (this.currentPage === this.pages.length - 1) {
                ctx.fillStyle = `rgba(255, 200, 220, ${0.5 + Math.sin(this.frame * 0.05) * 0.3})`;
                ctx.font = '8px "Press Start 2P"';
                ctx.textAlign = 'center';
                ctx.fillText('Space: Sonsuz Bahçeye...', albumCX, albumCY + 200);
                ctx.textAlign = 'left';
            }
        }

        // Photo sparkles
        this.photoSparkles.forEach(s => {
            const alpha = (s.life / 40) * 0.5;
            ctx.fillStyle = `rgba(255, 215, 150, ${alpha})`;
            ctx.fillRect(s.x, s.y, s.size, s.size);
        });

        // Particles
        particles.draw(ctx);

        // Scene label
        ctx.fillStyle = 'rgba(255, 200, 220, 0.4)';
        ctx.font = '8px "Press Start 2P"';
        ctx.fillText('ANI ALBÜMÜ', 15, 25);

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
