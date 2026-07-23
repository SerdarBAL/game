// ===== MAIN GAME ENGINE =====
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        // Dimensions
        this.width = 960;
        this.height = 540;
        this.resize();

        // Input state
        this.keys = {
            left: false, right: false, up: false, down: false,
            space: false, spacePrev: false,
            interact: false, interactPrev: false,
            brush: false, brushPrev: false,
        };

        // Mouse state (for mini-games)
        this.mouse = { x: 0, y: 0, down: false, clicked: false };

        // Current scene
        this.currentScene = null;
        this.currentSceneName = '';
        this.running = false;

        // Pause state
        this.paused = false;
        this.pauseMenuIndex = 0; // 0=Resume, 1=Restart, 2=Quit
        this.pauseAnimFrame = 0;

        // Setup
        this.setupListeners();
    }

    resize() {
        // Fit to window maintaining aspect ratio
        const aspect = this.width / this.height;
        let cw = window.innerWidth;
        let ch = window.innerHeight;

        if (cw / ch > aspect) {
            cw = ch * aspect;
        } else {
            ch = cw / aspect;
        }

        this.canvas.width = this.width;
        this.canvas.height = this.height;
        this.canvas.style.width = Math.floor(cw) + 'px';
        this.canvas.style.height = Math.floor(ch) + 'px';
        this.canvas.style.position = 'absolute';
        this.canvas.style.left = Math.floor((window.innerWidth - cw) / 2) + 'px';
        this.canvas.style.top = Math.floor((window.innerHeight - ch) / 2) + 'px';

        // Crisp pixel rendering
        if (this.ctx) this.ctx.imageSmoothingEnabled = false;
    }

    setupListeners() {
        window.addEventListener('resize', () => this.resize());

        window.addEventListener('keydown', e => {
            // Pause toggle (works always when running)
            if (e.code === 'KeyP' || e.code === 'Escape') {
                if (this.running) {
                    this.togglePause();
                    e.preventDefault();
                    return;
                }
            }

            // When paused, only allow pause menu navigation
            if (this.paused) {
                switch (e.code) {
                    case 'ArrowUp': case 'KeyW':
                        this.pauseMenuIndex = (this.pauseMenuIndex - 1 + 3) % 3;
                        audio.playInteract();
                        break;
                    case 'ArrowDown': case 'KeyS':
                        this.pauseMenuIndex = (this.pauseMenuIndex + 1) % 3;
                        audio.playInteract();
                        break;
                    case 'Space': case 'Enter':
                        this.selectPauseOption();
                        break;
                }
                e.preventDefault();
                return;
            }

            switch (e.code) {
                case 'ArrowLeft': case 'KeyA': this.keys.left = true; break;
                case 'ArrowRight': case 'KeyD': this.keys.right = true; break;
                case 'ArrowUp': case 'KeyW': this.keys.up = true; break;
                case 'ArrowDown': case 'KeyS': this.keys.down = true; break;
                case 'Space': this.keys.space = true; e.preventDefault(); break;
                case 'KeyE': this.keys.interact = true; break;
                case 'KeyB': this.keys.brush = true; break;
            }
        });

        window.addEventListener('keyup', e => {
            if (this.paused) return;

            switch (e.code) {
                case 'ArrowLeft': case 'KeyA': this.keys.left = false; break;
                case 'ArrowRight': case 'KeyD': this.keys.right = false; break;
                case 'ArrowUp': case 'KeyW': this.keys.up = false; break;
                case 'ArrowDown': case 'KeyS': this.keys.down = false; break;
                case 'Space': this.keys.space = false; break;
                case 'KeyE': this.keys.interact = false; break;
                case 'KeyB': this.keys.brush = false; break;
            }
        });

        // Mouse events (for cooking & detective mini-games)
        this.canvas.addEventListener('mousemove', e => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.x = (e.clientX - rect.left) * (this.width / rect.width);
            this.mouse.y = (e.clientY - rect.top) * (this.height / rect.height);
        });
        this.canvas.addEventListener('mousedown', e => {
            if (this.paused) return;
            this.mouse.down = true;
            this.mouse.clicked = true;
        });
        this.canvas.addEventListener('mouseup', e => {
            this.mouse.down = false;
        });

        // Start button
        document.getElementById('start-btn').addEventListener('click', () => this.startGame());

        // Also start on Enter key in API input
        document.getElementById('api-key').addEventListener('keyup', e => {
            if (e.code === 'Enter') this.startGame();
        });
    }

    // ===== PAUSE SYSTEM =====
    togglePause() {
        this.paused = !this.paused;
        this.pauseMenuIndex = 0;
        this.pauseAnimFrame = 0;

        if (this.paused) {
            // Reset all keys to prevent stuck keys
            this.keys.left = false;
            this.keys.right = false;
            this.keys.up = false;
            this.keys.down = false;
            this.keys.space = false;
            this.keys.interact = false;
            this.keys.brush = false;
        }
    }

    selectPauseOption() {
        switch (this.pauseMenuIndex) {
            case 0: // Resume
                this.togglePause();
                break;
            case 1: // Restart current scene
                this.paused = false;
                this.restartScene();
                break;
            case 2: // Quit to start screen
                this.paused = false;
                this.quitToMenu();
                break;
        }
    }

    restartScene() {
        if (this.currentSceneName) {
            this.switchScene(this.currentSceneName);
        }
    }

    quitToMenu() {
        this.running = false;
        this.currentScene = null;
        this.currentSceneName = '';
        this.hideDialogue();
        particles.clear();
        document.getElementById('start-screen').classList.add('active');
    }

    drawPauseOverlay(ctx) {
        this.pauseAnimFrame++;
        const W = this.width;
        const H = this.height;

        // Dark overlay
        ctx.fillStyle = 'rgba(5, 2, 15, 0.75)';
        ctx.fillRect(0, 0, W, H);

        // Animated border glow
        const glowAlpha = 0.3 + Math.sin(this.pauseAnimFrame * 0.04) * 0.15;
        ctx.strokeStyle = `rgba(196, 77, 255, ${glowAlpha})`;
        ctx.lineWidth = 2;
        ctx.strokeRect(W / 2 - 180, H / 2 - 130, 360, 260);

        // Panel background
        const panelGrad = ctx.createLinearGradient(W / 2 - 180, H / 2 - 130, W / 2 + 180, H / 2 + 130);
        panelGrad.addColorStop(0, 'rgba(20, 10, 40, 0.92)');
        panelGrad.addColorStop(1, 'rgba(30, 15, 50, 0.92)');
        ctx.fillStyle = panelGrad;
        ctx.fillRect(W / 2 - 178, H / 2 - 128, 356, 256);

        // Inner glow border
        ctx.strokeStyle = 'rgba(255, 107, 157, 0.3)';
        ctx.lineWidth = 1;
        ctx.strokeRect(W / 2 - 170, H / 2 - 120, 340, 240);

        // Title
        ctx.fillStyle = '#ffc0cb';
        ctx.font = '14px "Press Start 2P"';
        ctx.textAlign = 'center';
        ctx.fillText('⏸️ DURAKLAT', W / 2, H / 2 - 90);

        // Scene name
        const sceneNames = {
            'scene1': 'Şair ve Okuyucu', 'scene2': 'Renklerin Patlaması', 'scene2_5': 'Yuva',
            'scene2_5b': 'Café Buluşması', 'scene2_5c': 'Yağmurda Yürüyüş', 'scene2_5d': 'Kitap Okuma',
            'scene2_6': 'Pizza Yapımı', 'scene2_6b': 'Müzik Gecesi', 'scene2_6c': 'Kamp Gecesi',
            'scene2_7': 'Dedektif', 'scene2_7b': 'Sahil Günbatımı', 'scene2_7c': 'Balon Uçuşu',
            'scene2_8': 'Tren Yolculuğu', 'scene2_8b': 'Paris Macerası', 'scene2_8c': 'Nehir Gezisi',
            'scene2_9': 'Eyfel Kulesi', 'scene2_9b': 'Uzay Dansı', 'scene2_9c': 'Anı Albümü',
            'scene3': 'Sonsuz Bahçe',
        };
        const displayName = sceneNames[this.currentSceneName] || this.currentSceneName;
        ctx.fillStyle = 'rgba(200, 160, 230, 0.6)';
        ctx.font = '8px "Press Start 2P"';
        ctx.fillText(`📍 ${displayName}`, W / 2, H / 2 - 65);

        // Menu options
        const options = [
            { text: '▶ Devam Et', icon: '🎮' },
            { text: '🔄 Sahneyi Yeniden Başlat', icon: '🔁' },
            { text: '🏠 Ana Menüye Dön', icon: '🚪' },
        ];

        options.forEach((opt, i) => {
            const y = H / 2 - 20 + i * 45;
            const isSelected = i === this.pauseMenuIndex;
            const bounce = isSelected ? Math.sin(this.pauseAnimFrame * 0.1) * 2 : 0;

            // Selection highlight
            if (isSelected) {
                ctx.fillStyle = 'rgba(196, 77, 255, 0.15)';
                ctx.fillRect(W / 2 - 140, y - 14 + bounce, 280, 32);
                ctx.strokeStyle = 'rgba(255, 107, 157, 0.6)';
                ctx.lineWidth = 1;
                ctx.strokeRect(W / 2 - 140, y - 14 + bounce, 280, 32);
            }

            // Text
            ctx.fillStyle = isSelected ? '#ff6b9d' : 'rgba(255, 192, 203, 0.5)';
            ctx.font = isSelected ? '10px "Press Start 2P"' : '9px "Press Start 2P"';
            ctx.fillText(opt.text, W / 2, y + 5 + bounce);
        });

        // Controls hint
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.font = '7px "Press Start 2P"';
        ctx.fillText('↑↓ Seç   Space/Enter Onayla   P/Esc Devam', W / 2, H / 2 + 115);

        ctx.textAlign = 'left';
    }

    // ===== GAME FLOW =====
    startGame() {
        if (this.running) return; // prevent double start

        // Init audio (requires user interaction)
        audio.init();

        // Get API key
        const apiKeyInput = document.getElementById('api-key');
        gemini.setApiKey(apiKeyInput.value);

        // Hide start screen
        document.getElementById('start-screen').classList.remove('active');

        // Start scene 1
        this.switchScene('scene1');
        this.running = true;
        this.loop();
    }

    switchScene(sceneName) {
        particles.clear();
        this.hideDialogue();
        this.currentSceneName = sceneName;

        switch (sceneName) {
            case 'scene1':
                this.currentScene = new Scene1(this);
                break;
            case 'scene2':
                this.currentScene = new Scene2(this);
                break;
            case 'scene2_5':
                this.currentScene = new Scene2_5(this);
                break;
            case 'scene2_5b':
                this.currentScene = new Scene2_5b(this);
                break;
            case 'scene2_5c':
                this.currentScene = new Scene2_5c(this);
                break;
            case 'scene2_5d':
                this.currentScene = new Scene2_5d(this);
                break;
            case 'scene2_6':
                this.currentScene = new Scene2_6(this);
                break;
            case 'scene2_6b':
                this.currentScene = new Scene2_6b(this);
                break;
            case 'scene2_6c':
                this.currentScene = new Scene2_6c(this);
                break;
            case 'scene2_7':
                this.currentScene = new Scene2_7(this);
                break;
            case 'scene2_7b':
                this.currentScene = new Scene2_7b(this);
                break;
            case 'scene2_7c':
                this.currentScene = new Scene2_7c(this);
                break;
            case 'scene2_8':
                this.currentScene = new Scene2_8(this);
                break;
            case 'scene2_8b':
                this.currentScene = new Scene2_8b(this);
                break;
            case 'scene2_8c':
                this.currentScene = new Scene2_8c(this);
                break;
            case 'scene2_9':
                this.currentScene = new Scene2_9(this);
                break;
            case 'scene2_9b':
                this.currentScene = new Scene2_9b(this);
                break;
            case 'scene2_9c':
                this.currentScene = new Scene2_9c(this);
                break;
            case 'scene3':
                this.currentScene = new Scene3(this);
                break;
        }
    }

    showDialogue(speaker, text) {
        const box = document.getElementById('dialogue-box');
        box.querySelector('.dialogue-speaker').textContent = speaker;
        box.querySelector('.dialogue-text').textContent = text;
        box.classList.add('active');
    }

    hideDialogue() {
        document.getElementById('dialogue-box').classList.remove('active');
    }

    loop() {
        if (!this.running) return;

        // Update (only when not paused)
        if (!this.paused && this.currentScene) {
            this.currentScene.update(this.keys);
        }

        // Store prev states
        this.keys.spacePrev = this.keys.space;
        this.keys.interactPrev = this.keys.interact;
        this.keys.brushPrev = this.keys.brush;
        this.mouse.clicked = false;

        // Draw
        this.ctx.clearRect(0, 0, this.width, this.height);
        if (this.currentScene) {
            this.currentScene.draw(this.ctx);
        }

        // Draw pause overlay on top
        if (this.paused) {
            this.drawPauseOverlay(this.ctx);
        }

        requestAnimationFrame(() => this.loop());
    }
}

// ===== LAUNCH =====
const game = new Game();
