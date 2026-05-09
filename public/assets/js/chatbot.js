(function() {
    'use strict';

    const widgetHTML = `
    <div id="chatbot-widget">
        <div id="chatbot-window">
            <div id="chatbot-header">
                <div id="chatbot-header-left">
                    <div id="chatbot-avatar">🍽️</div>
                    <div>
                        <div id="chatbot-header-title">Menü Asistanı</div>
                        <div id="chatbot-header-subtitle">Size nasıl yardımcı olabilirim?</div>
                    </div>
                </div>
                <button id="chatbot-close-btn" title="Kapat">✕</button>
            </div>
            <div id="chatbot-messages"></div>
            <div id="chatbot-input-area">
                <textarea id="chatbot-input" rows="1" placeholder="Bir şey sorun..."></textarea>
                <button id="chatbot-send-btn" title="Gönder">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                         stroke="currentColor" stroke-width="2.5"
                         stroke-linecap="round" stroke-linejoin="round">
                        <line x1="22" y1="2" x2="11" y2="13"></line>
                        <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                    </svg>
                </button>
            </div>
        </div>
        <button id="chatbot-toggle-btn" title="Menü Asistanı">
            <span id="chatbot-badge"></span>
            💬
        </button>
    </div>`;

    document.body.insertAdjacentHTML('beforeend', widgetHTML);

    const toggleBtn = document.getElementById('chatbot-toggle-btn');
    const closeBtn = document.getElementById('chatbot-close-btn');
    const win = document.getElementById('chatbot-window');
    const messages = document.getElementById('chatbot-messages');
    const input = document.getElementById('chatbot-input');
    const sendBtn = document.getElementById('chatbot-send-btn');
    const badge = document.getElementById('chatbot-badge');

    let isOpen = false;
    let isLoading = false;
    let karsilamaGosterildi = false;

    function toggle() {
        isOpen = !isOpen;
        win.classList.toggle('chatbot-open', isOpen);
        toggleBtn.innerHTML = isOpen ? '<span style="font-size:22px">✕</span>' : '💬';
        if (isOpen) {
            badge.style.display = 'none';
            if (!karsilamaGosterildi) {
                karsilamaGosterildi = true;
                setTimeout(() => botMesaj(karsilamaMetni()), 300);
            }
            setTimeout(() => input.focus(), 350);
        }
    }

    function karsilamaMetni() {
        const metinler = {
            'Türkçe': 'Merhaba! 👋 Menü hakkında soru sorabilirsiniz.',
            'English': 'Hello! 👋 Feel free to ask anything about our menu!',
            'Français': 'Bonjour! 👋 Posez vos questions sur notre menu.',
            'Deutsch': 'Hallo! 👋 Stellen Sie Fragen zu unserer Speisekarte!',
            'Español': '¡Hola! 👋 Puedes preguntarme sobre el menú.',
            'العربية': 'مرحباً! 👋 يمكنك سؤالي عن القائمة.',
            'Русский': 'Привет! 👋 Задавайте вопросы о меню.',
            '中文': '你好! 👋 欢迎询问菜单相关问题！',
            '日本語': 'こんにちは! 👋 メニューについてどうぞ！',
            '한국어': '안녕하세요! 👋 메뉴에 대해 물어보세요!',
        };
        const dil = (typeof secilenDilAdi !== 'undefined') ? secilenDilAdi : 'Türkçe';
        return metinler[dil] || metinler['Türkçe'];
    }

    toggleBtn.addEventListener('click', toggle);
    closeBtn.addEventListener('click', toggle);

    function kullaniciMesaj(metin) {
        const div = document.createElement('div');
        div.className = 'chatbot-msg user';
        div.innerHTML = `<div class="chatbot-msg-bubble">${escapeHtml(metin)}</div>`;
        messages.appendChild(div);
        scroll();
    }

    function botMesaj(metin) {
        const div = document.createElement('div');
        div.className = 'chatbot-msg bot';
        const html = escapeHtml(metin)
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.+?)\*/g, '<em>$1</em>')
            .replace(/\n/g, '<br>');
        div.innerHTML = `<div class="chatbot-msg-bubble">${html}</div>`;
        messages.appendChild(div);
        scroll();
    }

    function yaziyorGoster() {
        const div = document.createElement('div');
        div.className = 'chatbot-msg bot';
        div.id = 'chatbot-typing';
        div.innerHTML = `<div class="chatbot-msg-bubble">
            <div class="chatbot-typing-dots"><span></span><span></span><span></span></div>
        </div>`;
        messages.appendChild(div);
        scroll();
    }

    function yaziyorKaldir() {
        const el = document.getElementById('chatbot-typing');
        if (el) el.remove();
    }

    function scroll() { messages.scrollTop = messages.scrollHeight; }

    function escapeHtml(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    async function gonder() {
        const soru = input.value.trim();
        if (!soru || isLoading) return;

        const dil = (typeof secilenDilAdi !== 'undefined') ? secilenDilAdi : 'Türkçe';
        const rid = (typeof restoranID !== 'undefined') ? restoranID : 0;

        kullaniciMesaj(soru);
        input.value = '';
        input.style.height = 'auto';
        isLoading = true;
        sendBtn.disabled = true;
        yaziyorGoster();

        try {
            const formData = new FormData();
            formData.append('soru', soru);
            formData.append('restoran_id', rid);
            formData.append('dil', dil);

            const res = await fetch('/chatbot/mesaj', { method: 'POST', body: formData });
            const data = await res.json();
            yaziyorKaldir();
            botMesaj(data.success ? data.cevap : 'Üzgünüm, şu an yanıt veremiyorum. 🙏');
        } catch (err) {
            yaziyorKaldir();
            botMesaj('Bağlantı hatası. Lütfen tekrar deneyin. 🙏');
        } finally {
            isLoading = false;
            sendBtn.disabled = false;
            input.focus();
        }
    }

    sendBtn.addEventListener('click', gonder);

    input.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault();
            gonder(); }
    });

    input.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = Math.min(this.scrollHeight, 90) + 'px';
    });

    setTimeout(() => { if (!isOpen) badge.style.display = 'block'; }, 3000);
})();