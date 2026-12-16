import { getSettings, saveConversation } from './storage.js';
import { getProviderInstance } from './providers.js';

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'askAI') {
        handleAIRequest(request).then(sendResponse).catch(err => {
            sendResponse({ error: err.message });
        });
        return true;
    }
    if (request.action === 'openNewTabChat') {
        saveConversation(request.conversation).then((id) => {
            const url = chrome.runtime.getURL(`dashboard/dashboard.html?id=${id}`);
            chrome.tabs.create({ url });
            sendResponse({ success: true });
        }).catch(err => sendResponse({ error: err.message }));
        return true;
    }
});

chrome.action.onClicked.addListener(() => {
    chrome.runtime.openOptionsPage();
});

async function handleAIRequest({ context, query, messages, currentUrl, conversationId }) {
    const settings = await getSettings();
    const config = settings.providers[settings.defaultProvider];

    if (!config || !config.apiKey) {
        throw new Error("API key not configured. Please open settings.");
    }

    const provider = getProviderInstance(settings.defaultProvider, config);

    // query sudah mengandung konteks yang disisipkan oleh content.js jika konteks berubah
    let fullMessages = [...messages, { role: 'user', content: query }];

    const responseText = await provider.sendMessage(fullMessages);

    // Simpan ke IndexedDB dengan referensi URL
    const convToSave = {
        id: conversationId || Date.now(),
        url: currentUrl || 'unknown',
        title: context ? context.substring(0, 40) + '...' : 'Chat Session',
        selectedText: context || '', // Update ke konteks terbaru
        provider: settings.defaultProvider,
        model: config.model,
        messages: [
            ...messages,
            { role: 'user', content: query },
            { role: 'ai', content: responseText }
        ],
        updatedAt: new Date().toISOString()
    };

    await saveConversation(convToSave);

    return { response: responseText, conversationId: convToSave.id };
}