// ===== GEMINI API SERVICE =====
class GeminiService {
    constructor() {
        this.apiKey = '';
        this.model = 'gemini-2.0-flash';
        this.baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models/';
    }

    setApiKey(key) {
        this.apiKey = key.trim();
    }

    hasKey() {
        return this.apiKey.length > 10;
    }

    async generate(prompt, fallback) {
        if (!this.hasKey()) return fallback;

        try {
            const url = `${this.baseUrl}${this.model}:generateContent?key=${this.apiKey}`;
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: {
                        temperature: 0.9,
                        maxOutputTokens: 300,
                    }
                })
            });

            if (!res.ok) throw new Error(`API Error: ${res.status}`);

            const data = await res.json();
            const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
            return text ? text.trim() : fallback;
        } catch (e) {
            console.warn('Gemini API error, using fallback:', e.message);
            return fallback;
        }
    }

    async generatePoem() {
        const prompt = `Sen romantik bir Türk şairsin. Sevgiline kısa, 4 satırlık romantik bir şiir yaz. 
Şiir sıcak, samimi ve duygusal olmalı. Sadece şiiri yaz, başka bir şey yazma. Türkçe yaz.
Konu: İlk bakışta aşk, kalpte açan çiçekler, sonsuza kadar sürecek bir sevgi.`;

        const fallback = `Gözlerinde kayboldum bir an,
Kalbimde açtı bin gül birden.
Sen benim şiirimsin, her satırımda saklı,
Seninle sonsuza dek, bu aşk hiç bitmeden.`;

        return this.generate(prompt, fallback);
    }

    async generateDialogue() {
        const prompt = `Sen Yağmur adında romantik, şair ruhlu bir kızsın. Sevgilin Serdar sana ilk mesajını attı ve hayatın değişti. 
Serdar'a sevgiyle cevap ver. 2-3 cümle yaz. Samimi, sıcak ve duygusal ol. Türkçe yaz.
İlk mesajın her şeyi nasıl değiştirdiğinden, onunla tanışmanın en güzel şey olduğundan bahset.
Sadece konuşma metnini yaz, tırnak işareti kullanma.`;

        const fallback = `O mesajı gördüğüm an kalbim durdu sanki... Biliyorsun, hayatımda çok şey değişti ama hiçbiri senin o ilk mesajın kadar güzel değildi. Sen benim en güzel tesadüfümsün, Serdar.`;

        return this.generate(prompt, fallback);
    }

    async generateEndingMessage() {
        const prompt = `Sen romantik bir anlatıcısın. Serdar ve Yağmur adlı iki sevgilinin sonsuza kadar sürecek aşkını anlatan 1-2 cümlelik çok kısa, duygusal bir final mesajı yaz. Türkçe yaz. Sadece mesajı yaz.`;

        const fallback = `Ve böylece, iki kalp sonsuza dek birleşti — tıpkı yıldızlar gibi, karanlıkta bile birbirini bulan...`;

        return this.generate(prompt, fallback);
    }
}

const gemini = new GeminiService();
