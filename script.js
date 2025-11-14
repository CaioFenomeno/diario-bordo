/* script.js - Diário de Bordo */

// Chave no localStorage
const STORAGE_KEY = 'diarioEntries_v1';

// Elementos DOM
const entryForm = document.getElementById('entryForm');
const titleInput = document.getElementById('title');
const descInput = document.getElementById('description');
const dateInput = document.getElementById('date');
const entriesList = document.getElementById('entriesList');
const emptyState = document.getElementById('emptyState');
const installBtn = document.getElementById('installBtn');

let deferredPrompt = null;

// Carregar entradas do localStorage
function loadEntries() {
    const raw = localStorage.getItem(STORAGE_KEY);
    try {
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        console.error('Erro ao parse storage:', e);
        return [];
    }
}

// Salvar array no localStorage
function saveEntries(entries) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

// Renderizar a lista
function renderEntries() {
    const entries = loadEntries();
    entriesList.innerHTML = '';
    if (!entries.length) {
        emptyState.style.display = 'block';
        return;
    }    
    emptyState.style.display = 'none';

    // Ordena por data decrescente (mais recentes primeiro)
    entries.sort((a, b) => new Date(b.date) - new Date(a.date));

    for (const entry of entries) {
        const el = document.createElement('div');
        el.className = 'entry';
        el.innerHTML = `
            <h3>${escapeHtml(entry.title)}</h3>
            <p>${escapeHtml(entry.description)}</p>
            <div class="meta">${formatDate(entry.date)}</div>
            <button class="del-btn"  data-id="${entry.id}" title="Remover">Limpar</button>
        `;
        entriesList.appendChild(el);
    }

    // Adiciona eventos de remoção
    entriesList.querySelectorAll('.del-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.currentTarget.dataset.id;
            removeEntry(id);
        });
    });
}

// Adicionar nova entrada
function  addEntry({title, description, date}) {
    const entries = loadEntries();
    const newEntry = {
        id: Date.now().toString(),
        title,
        description,
        date
    };
    entries.push(newEntry);
    saveEntries(entries);
    renderEntries();
}

// Remover por ID
function removeEntry(id) {
    const entries = loadEntries().filter(e => e.id !== id);
    saveEntries(entries);
    renderEntries();
}

// Form submit
entryForm.addEventListener('submit', (ev) => {
    const  title = titleInput.value.trim();
    const description = descInput.value.trim();
    const date = dateInput.value;

    if (!title || !description || !date) {
        alert('Por favor, preencha todos os campos.');
        return;
    }

    addEntry({title, description, date});
    entryForm.reset();
    });

    //Utilitários
function formatDate(d) {
    try {
        const dt = new Date(d);
        return dt.toLocaleDateString('pt-BR', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
        return d;
    }
}

function escapeHtml(str) {
    return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

}

// Registrar service worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', async () => {
        try {
            await navigator.serviceWorker.register('service-worker.js');
            console.log('Service Worker registrado com sucesso.');
        } catch (err) {
            console.error('Falha ao registrar o Service Worker:', err);
        }
    });
}

//beforeinstallprompt - capturar e mostrar botão
window.addEventListener('appinstalled', (evt) => {
    console.log('App instalado com sucesso.', evt);
});

// Inicializa data do input como hoje por padrão
(function setDefaultDate() {
    const today = new Date().toISOString().slice(0,10);
    dateInput.value = today;
})();

// Captura o evento de instalação
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installBtn.style.display = 'block'; // Mostra botão

    installBtn.addEventListener('click', async () => {
        installBtn.style.display = 'none';
        deferredPrompt.prompt();
        const result = await deferredPrompt.userChoice;
        console.log('Resultado da instalação:', result);
        deferredPrompt = null;
    });
});

// Render inicial
renderEntries();