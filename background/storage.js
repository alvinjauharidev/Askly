export const DEFAULT_SETTINGS = {
    defaultProvider: 'gemini',
    theme: 'light', // KUNCI: Konfigurasi default tema
    providers: {
        gemini: { apiKey: '', model: 'gemini-2.5-flash' },
        openrouter: { apiKey: '', model: 'openrouter/free' },
        huggingface: { apiKey: '', model: 'meta-llama/Llama-3.2-3B-Instruct' }
    }
};

export async function getSettings() {
    return new Promise(resolve => {
        chrome.storage.local.get(['settings'], (result) => {
            resolve(result.settings || DEFAULT_SETTINGS);
        });
    });
}

const DB_NAME = 'ContextualAIDB';
const STORE_NAME = 'conversations';
const DB_VERSION = 1;

export function openDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                const store = db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
                store.createIndex('url', 'url', { unique: false });
            }
        };
    });
}

export async function saveConversation(conversation) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.put(conversation);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

export async function getConversationsByUrl(url) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const index = store.index('url');
        const request = index.getAll(url);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

export async function getAllConversations() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

export async function getConversationById(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.get(Number(id));
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// KUNCI: Fungsi baru untuk menghapus riwayat
export async function clearAllConversations() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.clear();
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
}