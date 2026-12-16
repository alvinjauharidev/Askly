class ContextualAIUI {
    constructor() {
        this.selectedText = "";
        this.lastUsedContext = "";
        this.messages = [];
        this.conversationId = null;
        this.theme = 'light';
        this.initDOM();
        this.loadTheme();
        this.attachListeners();

        chrome.storage.onChanged.addListener((changes) => {
            if (changes.settings && changes.settings.newValue) {
                this.applyTheme(changes.settings.newValue.theme);
            }
        });
    }

    initDOM() {
        this.container = document.createElement('div');
        this.container.id = 'ctx-ai-root';
        this.container.style.position = 'absolute';
        this.container.style.zIndex = '2147483647';
        this.container.style.top = '0';
        this.container.style.left = '0';
        this.container.style.width = '100%';
        this.container.style.pointerEvents = 'none';

        this.shadow = this.container.attachShadow({ mode: 'open' });

        const style = document.createElement('link');
        style.rel = 'stylesheet';
        style.href = chrome.runtime.getURL('content/ui.css');
        this.shadow.appendChild(style);

        this.wrapper = document.createElement('div');
        this.wrapper.style.position = 'relative';
        this.wrapper.style.pointerEvents = 'auto';
        this.shadow.appendChild(this.wrapper);

        document.body.appendChild(this.container);
    }

    loadTheme() {
        chrome.storage.local.get(['settings'], (res) => {
            if (res.settings && res.settings.theme) {
                this.applyTheme(res.settings.theme);
            }
        });
    }

    applyTheme(themeName) {
        this.theme = themeName || 'light';
        if (this.theme === 'dark') {
            this.shadow.host.setAttribute('data-theme', 'dark');
        } else {
            this.shadow.host.removeAttribute('data-theme');
        }
    }

    attachListeners() {
        document.addEventListener('mouseup', (e) => this.handleSelection(e));
        document.addEventListener('mousedown', (e) => {
            if (e.composedPath().includes(this.container)) return;
            const panel = this.shadow.querySelector('.ai-panel');
            const bubble = this.shadow.querySelector('.ai-bubble');
        });
    }

    handleSelection(e) {
        if (e.composedPath().includes(this.container)) return;
        const selection = window.getSelection();
        const text = selection.toString().trim();
        if (text.length > 0 && this.selectedText !== text) {
            this.selectedText = text;
            const snippet = this.shadow.querySelector('.context-snippet');
            if (snippet) snippet.textContent = `"${this.selectedText.substring(0, 80)}..."`;
            const range = selection.getRangeAt(0);
            const rect = range.getBoundingClientRect();
            const bubbleX = rect.left + (rect.width / 2) + window.scrollX - 16;
            const bubbleY = rect.bottom + window.scrollY + 10;
            this.showBubble(bubbleX, bubbleY);
        }
    }

    showBubble(x, y) {
        const safeX = Math.max(10, Math.min(x, window.innerWidth - 42 + window.scrollX));
        const safeY = Math.max(10, Math.min(y, document.body.scrollHeight - 42));
        if (!this.shadow.querySelector('.ai-panel')) {
            this.wrapper.innerHTML = `<button class="ai-bubble" style="left: ${safeX}px; top: ${safeY}px;">✦</button>`;
            this.shadow.querySelector('.ai-bubble').addEventListener('click', (e) => {
                e.stopPropagation();
                this.openPanel(safeX, safeY);
            });
        }
    }

    openPanel(bubbleX, bubbleY) {
        const panelWidth = 380; // PANEL LEBIH LEBAR (sebelumnya 320)
        const panelHeight = 450;

        let panelX = bubbleX;
        if (panelX + panelWidth > window.innerWidth + window.scrollX) panelX = (window.innerWidth + window.scrollX) - panelWidth - 20;
        let panelY = bubbleY + 40;
        const viewportBottomY = window.scrollY + window.innerHeight;
        if (panelY + panelHeight > viewportBottomY) {
            panelY = bubbleY - panelHeight - 10;
            if (panelY < window.scrollY) panelY = window.scrollY + 20;
        }

        this.wrapper.innerHTML = `
            <div class="ai-panel" style="left: ${panelX}px; top: ${panelY}px;">
                <div class="panel-header" id="panel-drag-handle">
                    <span>✦ Ask AI</span>
                    <div class="panel-actions">
                        <button class="newtab-btn" title="Open in New Tab" id="open-newtab">⇱</button>
                        <span class="close-btn">×</span>
                    </div>
                </div>
                <div class="context-snippet">"${this.selectedText.substring(0, 80)}..."</div>
                <div class="quick-actions">
                    <button data-action="Explain">Explain</button>
                    <button data-action="Summarize">Summarize</button>
                    <button data-action="Translate">Translate</button>
                    <button data-action="Rewrite">Rewrite</button>
                </div>
                <div class="chat-area"></div>
                <div class="input-area">
                    <input type="text" placeholder="Ask anything..." class="chat-input" />
                </div>
            </div>
        `;
        this.initDragging();
        this.renderExistingMessages();
        this.shadow.querySelector('.close-btn').addEventListener('click', () => { this.wrapper.innerHTML = ''; });
        this.shadow.querySelector('#open-newtab').addEventListener('click', () => {
            const conv = { id: this.conversationId || Date.now(), url: window.location.href, title: this.selectedText.substring(0, 40) + '...', selectedText: this.selectedText, messages: this.messages, updatedAt: new Date().toISOString() };
            chrome.runtime.sendMessage({ action: 'openNewTabChat', conversation: conv });
        });
        this.shadow.querySelectorAll('.quick-actions button').forEach(btn => {
            btn.addEventListener('click', (e) => this.sendRequest(e.target.dataset.action));
        });
        const input = this.shadow.querySelector('.chat-input');
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && input.value.trim()) {
                this.sendRequest(input.value.trim());
                input.value = '';
            }
        });
    }

    renderExistingMessages() {
        const chatArea = this.shadow.querySelector('.chat-area');
        if (!chatArea) return;
        chatArea.innerHTML = '';
        this.messages.forEach(m => {
            const msg = document.createElement('div');
            msg.className = `message ${m.role === 'ai' ? 'ai' : 'user'}`;
            if (m.role === 'ai') msg.innerHTML = this.formatMarkdown(m.content);
            else msg.textContent = m.content.replace(/^Context:\n".*?"\n\nUser Request: /s, '');
            chatArea.appendChild(msg);
        });
        chatArea.scrollTop = chatArea.scrollHeight;
    }

    initDragging() {
        const panel = this.shadow.querySelector('.ai-panel');
        const handle = this.shadow.querySelector('#panel-drag-handle');
        let isDragging = false; let startX, startY, initialLeft, initialTop;
        handle.addEventListener('mousedown', (e) => {
            isDragging = true; startX = e.clientX; startY = e.clientY;
            initialLeft = panel.offsetLeft; initialTop = panel.offsetTop; e.preventDefault();
        });
        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            panel.style.left = `${initialLeft + (e.clientX - startX)}px`;
            panel.style.top = `${initialTop + (e.clientY - startY)}px`;
        });
        document.addEventListener('mouseup', () => { isDragging = false; });
    }

    formatMarkdown(text) {
        let html = text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
        html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        html = html.replace(/^[\*\-]\s+(.*)$/gm, '<li>$1</li>');
        html = html.replace(/(<li>.*<\/li>(?:\n<li>.*<\/li>)*)/g, '<ul>$1</ul>');
        html = html.split(/\n\n+/).map(p => { return p.startsWith('<ul>') ? p : `<p>${p.replace(/\n/g, '<br>')}</p>`; }).join('');
        return html;
    }

    addMessage(text, isAI) {
        const chatArea = this.shadow.querySelector('.chat-area');
        if (!chatArea) return;
        const msg = document.createElement('div');
        msg.className = `message ${isAI ? 'ai' : 'user'}`;
        if (isAI) msg.innerHTML = this.formatMarkdown(text);
        else msg.textContent = text;
        chatArea.appendChild(msg);
        chatArea.scrollTop = chatArea.scrollHeight;
    }

    async sendRequest(query) {
        this.addMessage(query, false);
        this.addMessage("Thinking...", true);
        let finalQuery = query;
        if (this.selectedText && this.selectedText !== this.lastUsedContext) {
            finalQuery = `Context:\n"${this.selectedText}"\n\nUser Request: ${query}`;
            this.lastUsedContext = this.selectedText;
        }
        try {
            const res = await new Promise((resolve) => {
                chrome.runtime.sendMessage({ action: 'askAI', context: this.selectedText, query: finalQuery, messages: this.messages, currentUrl: window.location.href, conversationId: this.conversationId }, resolve);
            });
            const chatArea = this.shadow.querySelector('.chat-area');
            if (chatArea && chatArea.lastChild) chatArea.lastChild.remove();
            if (res.error) this.addMessage(`Error: ${res.error}`, true);
            else {
                this.addMessage(res.response, true);
                this.messages.push({ role: 'user', content: finalQuery });
                this.messages.push({ role: 'ai', content: res.response });
                if (res.conversationId) this.conversationId = res.conversationId;
            }
        } catch (e) { this.addMessage("Connection error.", true); }
    }
}
new ContextualAIUI();