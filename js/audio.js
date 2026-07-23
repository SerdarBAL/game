// ===== AUDIO ENGINE (Web Audio API Synthesizer + MP3 Player) =====
class AudioEngine {
    constructor() {
        this.ctx = null;
        this.initialized = false;
        this.musicGain = null;
        this.sfxGain = null;
        this.currentMelody = null;

        // MP3 background music
        this.bgMusic = null;
        this.bgMusicLoaded = false;
        this.bgMusicPlaying = false;
    }

    init() {
        if (this.initialized) return;
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.musicGain = this.ctx.createGain();
            this.musicGain.gain.value = 0.15;
            this.musicGain.connect(this.ctx.destination);
            this.sfxGain = this.ctx.createGain();
            this.sfxGain.gain.value = 0.25;
            this.sfxGain.connect(this.ctx.destination);
            this.initialized = true;

            // Create the background music Audio element
            this.bgMusic = new Audio();
            this.bgMusic.loop = true;
            this.bgMusic.volume = 0.35;

            // Try to autoload from local path
            this.tryAutoloadMusic();
        } catch (e) {
            console.warn('Web Audio not available');
        }
    }

    // Attempt to load the mp3 from the known path
    tryAutoloadMusic() {
        if (!this.bgMusic) return;

        // Try the relative path first (same folder as index.html)
        this.bgMusic.src = 'assets/audio/New West - Those Eyes (Lyrics).mp3';
        this.bgMusic.load();

        this.bgMusic.addEventListener('canplaythrough', () => {
            this.bgMusicLoaded = true;
            // Hide the manual load button if it exists
            const btn = document.getElementById('music-load-btn');
            if (btn) btn.style.display = 'none';
            console.log('🎵 Music loaded successfully');
        }, { once: true });

        this.bgMusic.addEventListener('error', () => {
            console.log('🎵 Auto-load failed, showing manual load button');
            this.bgMusicLoaded = false;
            // Show the manual music load button
            const btn = document.getElementById('music-load-btn');
            if (btn) btn.style.display = 'flex';
        }, { once: true });
    }

    // Load music from user-selected file
    loadMusicFromFile(file) {
        if (!this.bgMusic) return;
        const url = URL.createObjectURL(file);
        this.bgMusic.src = url;
        this.bgMusic.load();
        this.bgMusicLoaded = true;
        // If bg music should be playing, start it
        if (this.bgMusicPlaying) {
            this.bgMusic.play().catch(() => { });
        }
        // Hide the button
        const btn = document.getElementById('music-load-btn');
        if (btn) btn.style.display = 'none';
        console.log('🎵 Music loaded from file picker');
    }

    // Start background MP3 music (call after Scene 1)
    startBgMusic() {
        if (!this.bgMusic) return;
        this.bgMusicPlaying = true;
        if (this.bgMusicLoaded) {
            this.bgMusic.play().catch(e => {
                console.warn('BG music play failed:', e.message);
            });
        }
        // Show loadbutton if music not loaded yet
        if (!this.bgMusicLoaded) {
            const btn = document.getElementById('music-load-btn');
            if (btn) btn.style.display = 'flex';
        }
    }

    // Stop background MP3 music
    stopBgMusic() {
        if (!this.bgMusic) return;
        this.bgMusicPlaying = false;
        this.bgMusic.pause();
    }

    // Fade out bg music for final scene
    fadeBgMusic(duration = 3000) {
        if (!this.bgMusic || !this.bgMusicPlaying) return;
        const startVol = this.bgMusic.volume;
        const steps = 30;
        const interval = duration / steps;
        let step = 0;
        const fade = setInterval(() => {
            step++;
            this.bgMusic.volume = Math.max(0, startVol * (1 - step / steps));
            if (step >= steps) {
                clearInterval(fade);
                this.bgMusic.pause();
                this.bgMusic.volume = startVol;
            }
        }, interval);
    }

    // Play a soft 8-bit note
    playNote(freq, duration, type = 'sine', gainNode = null) {
        if (!this.initialized) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.3, this.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
        osc.connect(g);
        g.connect(gainNode || this.sfxGain);
        osc.start(this.ctx.currentTime);
        osc.stop(this.ctx.currentTime + duration);
    }

    // Jump SFX
    playJump() {
        this.playNote(400, 0.12, 'sine');
        setTimeout(() => this.playNote(600, 0.08, 'sine'), 40);
    }

    // Collect SFX
    playCollect() {
        this.playNote(523, 0.1, 'sine');
        setTimeout(() => this.playNote(659, 0.1, 'sine'), 60);
        setTimeout(() => this.playNote(783, 0.15, 'sine'), 120);
    }

    // Interact SFX
    playInteract() {
        this.playNote(440, 0.15, 'triangle');
        setTimeout(() => this.playNote(554, 0.15, 'triangle'), 100);
    }

    // Paper plane SFX
    playPaperPlane() {
        for (let i = 0; i < 5; i++) {
            setTimeout(() => this.playNote(300 + i * 50, 0.08, 'sine'), i * 60);
        }
    }

    // Meow SFX
    playMeow() {
        this.playNote(600, 0.15, 'sine');
        setTimeout(() => this.playNote(800, 0.12, 'sine'), 80);
        setTimeout(() => this.playNote(700, 0.2, 'sine'), 160);
    }

    // Brush stroke SFX
    playBrushStroke() {
        if (!this.initialized) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(200, this.ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(150, this.ctx.currentTime + 0.3);
        g.gain.setValueAtTime(0.08, this.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.3);
    }

    // Cat purring SFX
    playPurr() {
        if (!this.initialized) return;
        for (let i = 0; i < 4; i++) {
            setTimeout(() => {
                this.playNote(80 + Math.random() * 20, 0.2, 'sine');
            }, i * 150);
        }
    }

    // Sizzle SFX
    playSizzle() {
        if (!this.initialized) return;
        const bufferSize = this.ctx.sampleRate * 0.5;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.15));
        }
        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        const g = this.ctx.createGain();
        g.gain.value = 0.06;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 3000;
        source.connect(filter);
        filter.connect(g);
        g.connect(this.sfxGain);
        source.start();
    }

    // Chop / ingredient placement SFX
    playChop() {
        this.playNote(300, 0.05, 'square');
        setTimeout(() => this.playNote(250, 0.08, 'square'), 30);
    }

    // Clue discovery SFX
    playClueFound() {
        this.playNote(440, 0.1, 'triangle');
        setTimeout(() => this.playNote(554, 0.1, 'triangle'), 80);
        setTimeout(() => this.playNote(659, 0.15, 'triangle'), 160);
        setTimeout(() => this.playNote(880, 0.2, 'triangle'), 240);
    }

    // Train rhythm SFX
    playTrainRhythm() {
        if (!this.initialized) return;
        if (this._trainInterval) return;
        this._trainInterval = setInterval(() => {
            this.playNote(100, 0.08, 'square');
            setTimeout(() => this.playNote(80, 0.06, 'square'), 150);
        }, 600);
    }

    stopTrainRhythm() {
        if (this._trainInterval) {
            clearInterval(this._trainInterval);
            this._trainInterval = null;
        }
    }

    // Kiss sparkle SFX
    playKiss() {
        this.playNote(523, 0.15, 'sine');
        setTimeout(() => this.playNote(659, 0.15, 'sine'), 100);
        setTimeout(() => this.playNote(784, 0.2, 'sine'), 200);
        setTimeout(() => this.playNote(1047, 0.3, 'sine'), 300);
        setTimeout(() => this.playNote(784, 0.2, 'sine'), 450);
        setTimeout(() => this.playNote(1047, 0.4, 'sine'), 550);
    }

    // Color explosion SFX
    playExplosion() {
        for (let i = 0; i < 8; i++) {
            setTimeout(() => this.playNote(200 + Math.random() * 600, 0.15, 'sine'), i * 80);
        }
    }

    // Ambient lo-fi melody loop (for scenes without bg music)
    startMusic(scene) {
        if (!this.initialized) return;
        this.stopMusic();

        const melodies = {
            scene1: [262, 294, 330, 392, 440, 392, 330, 294],
            scene2: [330, 392, 440, 494, 523, 494, 440, 392],
            scene2_5: [392, 440, 494, 523, 587, 523, 494, 440],
            scene2_5b: [330, 392, 494, 440, 523, 494, 392, 330],  // Café cozy warmth
            scene2_5c: [294, 330, 392, 440, 392, 330, 294, 262],  // Rainy melancholic
            scene2_5d: [330, 370, 440, 494, 440, 370, 330, 294],  // Warm book night
            scene2_6: [330, 440, 523, 440, 392, 523, 659, 523],  // Italian cheerful
            scene2_6b: [440, 523, 587, 659, 784, 659, 587, 523],  // Upbeat music night
            scene2_6c: [262, 294, 330, 262, 294, 330, 392, 330],  // Campfire nocturnal
            scene2_7: [220, 262, 294, 220, 247, 294, 330, 262],  // Mystery sleuth
            scene2_7b: [440, 523, 587, 523, 440, 392, 440, 494],  // Serene beach
            scene2_7c: [523, 587, 659, 784, 659, 587, 523, 440],  // Airy balloon flight
            scene2_8: [392, 440, 523, 587, 523, 440, 392, 330],  // French accordion
            scene2_8b: [494, 523, 587, 659, 587, 523, 494, 440],  // Paris streets
            scene2_8c: [330, 392, 440, 494, 523, 494, 440, 392],  // Flowing river
            scene2_9: [523, 659, 784, 880, 784, 659, 523, 440],  // Romantic Paris
            scene2_9b: [587, 659, 784, 880, 1047, 880, 784, 659], // Cosmic dance
            scene2_9c: [392, 440, 523, 587, 659, 587, 523, 440],  // Reflective album
            scene3: [523, 587, 659, 784, 880, 784, 659, 587],
        };

        const notes = melodies[scene] || melodies.scene1;
        let idx = 0;

        this.currentMelody = setInterval(() => {
            // If bg music is playing, skip synth melody
            if (this.bgMusicPlaying && this.bgMusicLoaded) return;

            const freq = notes[idx % notes.length];
            this.playNote(freq, 0.6, 'sine', this.musicGain);
            setTimeout(() => {
                this.playNote(freq * 1.5, 0.5, 'sine', this.musicGain);
            }, 200);
            idx++;
        }, 800);
    }

    stopMusic() {
        if (this.currentMelody) {
            clearInterval(this.currentMelody);
            this.currentMelody = null;
        }
    }
}

const audio = new AudioEngine();
