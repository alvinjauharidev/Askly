document.addEventListener('DOMContentLoaded', restoreOptions);
document.getElementById('saveBtn').addEventListener('click', saveOptions);

function applyTheme(theme) {
    if (theme === 'dark') document.body.setAttribute('data-theme', 'dark');
    else document.body.removeAttribute('data-theme');
}

function saveOptions() {
    const settings = {
        theme: document.getElementById('themeSelector').value,
        defaultProvider: document.getElementById('defaultProvider').value,
        providers: {
            gemini: { apiKey: document.getElementById('gemini-key').value, model: document.getElementById('gemini-model').value || 'gemini-2.5-flash' },
            openrouter: { apiKey: document.getElementById('openrouter-key').value, model: document.getElementById('openrouter-model').value || 'openrouter/free' },
            huggingface: { apiKey: document.getElementById('hf-key').value, model: document.getElementById('hf-model').value || 'meta-llama/Llama-3.2-3B-Instruct' }
        }
    };

    chrome.storage.local.set({ settings }, () => {
        applyTheme(settings.theme);
        const status = document.getElementById('status');
        status.textContent = 'Settings saved successfully.';
        setTimeout(() => status.textContent = '', 2000);
    });
}

function restoreOptions() {
    chrome.storage.local.get(['settings'], (result) => {
        if (!result.settings) return;
        const s = result.settings;
        document.getElementById('themeSelector').value = s.theme || 'light';
        applyTheme(s.theme);

        document.getElementById('defaultProvider').value = s.defaultProvider;
        document.getElementById('gemini-key').value = s.providers.gemini.apiKey;
        document.getElementById('gemini-model').value = s.providers.gemini.model;
        document.getElementById('openrouter-key').value = s.providers.openrouter.apiKey;
        document.getElementById('openrouter-model').value = s.providers.openrouter.model;
        document.getElementById('hf-key').value = s.providers.huggingface.apiKey;
        document.getElementById('hf-model').value = s.providers.huggingface.model;
    });
}