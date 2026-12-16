export class BaseProvider {
    constructor(apiKey, model) {
        this.apiKey = apiKey;
        this.model = model;
    }
}

export class GeminiProvider extends BaseProvider {
    async sendMessage(messages) {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`;
        const formatted = messages.map(m => ({
            role: m.role === 'ai' ? 'model' : 'user',
            parts: [{ text: m.content }]
        }));
        const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: formatted })
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error.message);
        return data.candidates[0].content.parts[0].text;
    }
}

export class OpenRouterProvider extends BaseProvider {
    async sendMessage(messages) {
        const url = "https://openrouter.ai/api/v1/chat/completions";
        const formatted = messages.map(m => ({
            role: m.role === 'ai' ? 'assistant' : 'user',
            content: m.content
        }));
        const res = await fetch(url, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${this.apiKey}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ model: this.model, messages: formatted })
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error.message);
        return data.choices[0].message.content;
    }
}

export class HuggingFaceProvider extends BaseProvider {
    async sendMessage(messages) {
        // Menggunakan rute Chat Completions (OpenAI Compatible) untuk stabilitas
        const url = `https://api-inference.huggingface.co/models/${this.model}/v1/chat/completions`;
        const formatted = messages.map(m => ({
            role: m.role === 'ai' ? 'assistant' : 'user',
            content: m.content
        }));

        const res = await fetch(url, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${this.apiKey}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: this.model,
                messages: formatted,
                max_tokens: 800
            })
        });

        // Penanganan error eksplisit agar tidak sekadar melempar "Failed to fetch"
        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Hugging Face Error (${res.status}): ${errText}`);
        }

        const data = await res.json();
        if (data.error) throw new Error(data.error);
        return data.choices[0].message.content;
    }
}

export function getProviderInstance(providerName, config) {
    switch (providerName) {
        case 'gemini': return new GeminiProvider(config.apiKey, config.model);
        case 'openrouter': return new OpenRouterProvider(config.apiKey, config.model);
        case 'huggingface': return new HuggingFaceProvider(config.apiKey, config.model);
        default: throw new Error("Unknown provider");
    }
}