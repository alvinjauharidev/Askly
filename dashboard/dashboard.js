import { getAllConversations, getConversationById, saveConversation, clearAllConversations, getSettings } from '../background/storage.js';
import { getProviderInstance } from '../background/providers.js';

let currentConv = null;

document.addEventListener('DOMContentLoaded', async () => {
    await applyThemeSettings();
    await loadHistoryList();

    chrome.storage.onChanged.addListener((changes) => {
        if (changes.settings && changes.settings.newValue) {
            applyTheme(changes.settings.newValue.theme);
        }
    });

    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if (id) await selectConversation(id);

    document.getElementById('send-btn').addEventListener('click', sendMessage);
    document.getElementById('dashboard-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });

    document.getElementById('export-btn').addEventListener('click', exportData);
    document.getElementById('import-file').addEventListener('change', importData);
    document.getElementById('clear-btn').addEventListener('click', clearData);
});

async function applyThemeSettings() {
    const settings = await getSettings();
    applyTheme(settings.theme);
}

function applyTheme(theme) {
    if (theme === 'dark') document.body.setAttribute('data-theme', 'dark');
    else document.body.removeAttribute('data-theme');
}

async function exportData() {
    const convs = await getAllConversations();
    const blob = new Blob([JSON.stringify(convs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `contextual-ai-history-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function importData(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
        try {
            const data = JSON.parse(event.target.result);
            if (Array.isArray(data)) {
                for (const conv of data) await saveConversation(conv);
                alert("Import successful!");
                loadHistoryList();
            } else {
                alert("Invalid format.");
            }
        } catch (err) {
            alert("Error parsing file.");
        }
    };
    reader.readAsText(file);
    e.target.value = '';
}

async function clearData() {
    if (confirm("Are you sure you want to delete all history?")) {
        await clearAllConversations();
        document.getElementById('dashboard-chat-area').innerHTML = '';
        document.getElementById('chat-title').textContent = 'Select a session';
        document.getElementById('chat-url').textContent = '';
        document.getElementById('snippet-container').classList.add('hidden');
        document.getElementById('dashboard-input').disabled = true;
        document.getElementById('send-btn').disabled = true;
        currentConv = null;
        loadHistoryList();
    }
}

async function loadHistoryList() {
    const listEl = document.getElementById('history-list');
    const convs = await getAllConversations();
    listEl.innerHTML = '';
    convs.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    convs.forEach(c => {
        const item = document.createElement('div');
        item.className = 'history-item';
        item.textContent = c.title || 'Untitled Session';
        item.dataset.id = c.id;
        item.addEventListener('click', () => selectConversation(c.id));
        listEl.appendChild(item);
    });
}

async function selectConversation(id) {
    currentConv = await getConversationById(id);
    if (!currentConv) return;
    document.querySelectorAll('.history-item').forEach(el => el.classList.toggle('active', el.dataset.id == id));
    document.getElementById('chat-title').textContent = currentConv.title;
    const urlEl = document.getElementById('chat-url');
    urlEl.textContent = currentConv.url; urlEl.href = currentConv.url;
    const snippetEl = document.getElementById('snippet-container');
    if (currentConv.selectedText) {
        snippetEl.classList.remove('hidden'); document.getElementById('snippet-text').textContent = `"${currentConv.selectedText}"`;
    } else snippetEl.classList.add('hidden');
    renderMessages();
    document.getElementById('dashboard-input').disabled = false;
    document.getElementById('send-btn').disabled = false;
}

// FORMAT MARKDOWN DIMASUKKAN KE DASHBOARD
function formatMarkdown(text) {
    let html = text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/^[\*\-]\s+(.*)$/gm, '<li>$1</li>');
    html = html.replace(/(<li>.*<\/li>(?:\n<li>.*<\/li>)*)/g, '<ul>$1</ul>');
    html = html.split(/\n\n+/).map(p => { return p.startsWith('<ul>') ? p : `<p>${p.replace(/\n/g, '<br>')}</p>`; }).join('');
    return html;
}

function renderMessages() {
    const area = document.getElementById('dashboard-chat-area');
    area.innerHTML = '';
    if (!currentConv || !currentConv.messages) return;
    currentConv.messages.forEach(m => {
        const div = document.createElement('div');
        div.className = `message ${m.role === 'ai' ? 'ai' : 'user'}`;

        // RENDER DENGAN HTML JIKA AI
        if (m.role === 'ai') {
            div.innerHTML = formatMarkdown(m.content);
        } else {
            div.textContent = m.content.replace(/^Context:\n".*?"\n\nUser Request: /s, '');
        }
        area.appendChild(div);
    });
    area.scrollTop = area.scrollHeight;
}

async function sendMessage() {
    const input = document.getElementById('dashboard-input');
    const text = input.value.trim();
    if (!text || !currentConv) return;
    input.value = '';
    currentConv.messages.push({ role: 'user', content: text });
    renderMessages();
    try {
        const settings = await getSettings();
        const config = settings.providers[settings.defaultProvider];
        const provider = getProviderInstance(settings.defaultProvider, config);
        const responseText = await provider.sendMessage(currentConv.messages);
        currentConv.messages.push({ role: 'ai', content: responseText });
        currentConv.updatedAt = new Date().toISOString();
        await saveConversation(currentConv);
        renderMessages();
        loadHistoryList();
    } catch (e) {
        currentConv.messages.push({ role: 'ai', content: `Error: ${e.message}` });
        renderMessages();
    }
}