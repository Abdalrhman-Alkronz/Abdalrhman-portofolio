// ============================================================
// ai-chat-widget.js
// Abdalrhman Mohammed — AI Portfolio Assistant (isolated widget)
// Fully self-contained: drop this one file into any page and
// add <abdalrhman-ai-chat></abdalrhman-ai-chat> to the HTML.
// Does not read or modify anything else on the page.
// ============================================================

const AVATAR_DATA_URI = "assets/portrait-96.webp";
const FALLBACK = "The assistant is unavailable right now. Reach Abdalrhman on WhatsApp +20 104 067 0522 or at Alkrnz279@gmail.com.";

class AbdalrhmanAiChat extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.history = [];
    this.isSending = false;
    this.isOpen = false;
  }

  connectedCallback() {
    const avatarUrl = this.getAttribute("avatar") || AVATAR_DATA_URI;
    // 🔗 Point this at your deployed backend (see chat.js / README notes).
    // A relative path like "/api/chat" only works if the widget and the
    // API live on the exact same domain. Since this portfolio is hosted
    // on GitHub Pages (static only) and the API runs on Vercel, this
    // MUST be the full Vercel URL, e.g.:
    // "https://abdalrhman-chat-api.vercel.app/api/chat"
    const apiEndpoint = this.getAttribute("api") || "/api/chat";

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          --accent: #58f5c2;
          --accent-2: #55d8ff;
          --bg-deep: #0b0f19;
          --bg-panel: #10161f;
          --text: #edf5f2;
          --muted: #9aa8a6;
          --line: rgba(255,255,255,.1);
          all: initial;
          font-family: Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
        }

        * { box-sizing: border-box; }

        .widget-root {
          position: fixed;
          bottom: 20px;
          right: 20px;
          z-index: 999999;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 14px;
        }

        .chat-button {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          border: 2px solid rgba(88,245,194,.35);
          box-shadow: 0 10px 28px rgba(0,0,0,.4), 0 0 24px rgba(88,245,194,.18);
          cursor: pointer;
          overflow: hidden;
          transition: transform .25s ease, box-shadow .25s ease;
          background: var(--bg-panel);
          padding: 0;
          position: relative;
        }
        .chat-button:hover {
          transform: translateY(-3px) scale(1.05);
          box-shadow: 0 14px 34px rgba(0,0,0,.45), 0 0 30px rgba(88,245,194,.3);
        }
        .chat-button img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .chat-button.no-avatar { display: grid; place-items: center; color: var(--accent); font-weight: 800; font-size: 15px; }
        .chat-button.no-avatar::before { content: "AM"; }
        .chat-button .ping {
          position: absolute;
          top: -2px;
          right: -2px;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: var(--accent);
          border: 2px solid var(--bg-deep);
          box-shadow: 0 0 10px var(--accent);
        }

        .chat-box {
          width: 360px;
          max-width: calc(100vw - 48px);
          height: 500px;
          max-height: 72vh;
          background: linear-gradient(160deg, rgba(19,26,37,.98), rgba(9,13,20,.99));
          border: 1px solid var(--line);
          border-radius: 20px;
          box-shadow: 0 30px 80px rgba(0,0,0,.5), 0 0 60px rgba(88,245,194,.08);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          transform-origin: bottom right;
          transform: scale(.92) translateY(12px);
          opacity: 0;
          pointer-events: none;
          visibility: hidden;
          transition: transform .2s ease, opacity .2s ease, visibility .2s;
        }
        .chat-box.open {
          transform: scale(1) translateY(0);
          opacity: 1;
          pointer-events: auto;
          visibility: visible;
        }

        .chat-header {
          background: linear-gradient(135deg, rgba(88,245,194,.14), rgba(85,216,255,.06));
          border-bottom: 1px solid var(--line);
          color: var(--text);
          padding: 14px 16px;
          display: flex;
          align-items: center;
          gap: 12px;
          flex-shrink: 0;
        }
        .chat-header img {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          border: 2px solid rgba(88,245,194,.4);
          object-fit: cover;
        }
        .chat-header .info { flex: 1; min-width: 0; }
        .chat-header .info h4 {
          margin: 0; font-size: 14px; font-weight: 700; color: var(--text);
        }
        .chat-header .info p {
          margin: 2px 0 0; font-size: 11.5px; color: var(--accent);
          display: flex; align-items: center; gap: 5px;
        }
        .chat-header .info p::before {
          content: ""; width: 6px; height: 6px; border-radius: 50%;
          background: var(--accent); box-shadow: 0 0 8px var(--accent);
          flex-shrink: 0;
        }
        .close-btn {
          background: none; border: none; color: var(--muted);
          font-size: 18px; cursor: pointer; line-height: 1;
          width: 44px; height: 44px; border-radius: 8px;
          display: grid; place-items: center; transition: .2s;
        }
        .close-btn:hover { color: var(--text); background: rgba(255,255,255,.06); }

        .chat-messages {
          flex: 1;
          padding: 16px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .chat-messages::-webkit-scrollbar { width: 6px; }
        .chat-messages::-webkit-scrollbar-thumb { background: rgba(255,255,255,.12); border-radius: 10px; }

        .message {
          max-width: 82%;
          padding: 10px 13px;
          border-radius: 14px;
          font-size: 13.5px;
          line-height: 1.55;
          word-break: break-word;
          animation: pop .25s ease;
        }
        @keyframes pop {
          from { opacity: 0; transform: translateY(6px) scale(.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .message.bot {
          align-self: flex-start;
          background: rgba(255,255,255,.045);
          border: 1px solid var(--line);
          color: var(--text);
          border-bottom-left-radius: 3px;
        }
        .message.user {
          align-self: flex-end;
          background: linear-gradient(135deg, var(--accent), var(--accent-2));
          color: #06130f;
          font-weight: 600;
          border-bottom-right-radius: 3px;
        }

        .typing-dots {
          align-self: flex-start;
          display: flex;
          gap: 4px;
          padding: 12px 14px;
          background: rgba(255,255,255,.045);
          border: 1px solid var(--line);
          border-radius: 14px;
          border-bottom-left-radius: 3px;
        }
        .typing-dots span {
          width: 6px; height: 6px; border-radius: 50%;
          background: var(--muted);
          animation: bounce 1.2s infinite ease-in-out;
        }
        .typing-dots span:nth-child(2) { animation-delay: .15s; }
        .typing-dots span:nth-child(3) { animation-delay: .3s; }
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); opacity: .5; }
          30% { transform: translateY(-5px); opacity: 1; }
        }

        .chat-input-area {
          padding: 12px;
          background: rgba(255,255,255,.02);
          border-top: 1px solid var(--line);
          display: flex;
          gap: 8px;
          flex-shrink: 0;
        }
        .chat-input-area input {
          flex: 1;
          border: 1px solid var(--line);
          background: rgba(255,255,255,.04);
          color: var(--text);
          padding: 10px 14px;
          border-radius: 999px;
          outline: none;
          font-size: 16px;
          font-family: inherit;
          min-width: 0;
        }
        .chat-input-area input::placeholder { color: var(--muted); }
        .chat-input-area input:focus { border-color: rgba(88,245,194,.4); }
        .chat-input-area button {
          background: var(--accent);
          color: #07110e;
          border: none;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          cursor: pointer;
          font-weight: 800;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          transition: transform .2s, opacity .2s;
        }
        .chat-input-area button:hover:not(:disabled) { transform: scale(1.06); }
        .chat-input-area button:disabled { opacity: .5; cursor: not-allowed; }

        @media (max-width: 480px) {
          .widget-root { right: 16px; bottom: 16px; }
          .chat-box { width: calc(100vw - 32px); height: 65vh; }
        }
        @media (prefers-reduced-motion: reduce) {
          * { animation: none !important; transition: none !important; }
        }
      </style>

      <div class="widget-root">
        <div class="chat-box" id="chatBox" role="dialog" aria-label="AI assistant">
          <div class="chat-header">
            <img src="${avatarUrl}" alt="Abdalrhman Mohammed" onerror="this.style.visibility='hidden'">
            <div class="info">
              <h4>Abdalrhman Mohammed</h4>
              <p>AI assistant. Don't share patient or personal data.</p>
            </div>
            <button class="close-btn" id="closeBtn" aria-label="Close">✕</button>
          </div>
          <div class="chat-messages" id="chatMessages" role="log" aria-live="polite"></div>
          <div class="chat-input-area">
            <input type="text" id="userInput" aria-label="Your message" maxlength="1000" placeholder="Ask about my projects, skills..." />
            <button id="sendBtn" aria-label="Send">➤</button>
          </div>
        </div>

        <button class="chat-button" id="toggleBtn" aria-label="Ask the AI assistant" aria-expanded="false">
          <img src="${avatarUrl}" alt="Chat" onerror="this.parentElement.classList.add('no-avatar'); this.remove()">
          
        </button>
      </div>
    `;

    this.initEvents(apiEndpoint);
    this.appendMessage(
      "Hi! I'm Abdalrhman's AI assistant. Ask me anything about his skills, experience, or projects — أو اسألني بالعربي لو أسهل عليك 👋",
      "bot"
    );
  }

  initEvents(apiEndpoint) {
    const root = this.shadowRoot;
    const toggleBtn = root.getElementById("toggleBtn");
    const closeBtn = root.getElementById("closeBtn");
    const chatBox = root.getElementById("chatBox");
    const sendBtn = root.getElementById("sendBtn");
    const userInput = root.getElementById("userInput");

    const openChat = () => { chatBox.classList.add("open"); this.isOpen = true; toggleBtn.setAttribute("aria-expanded", "true"); setTimeout(() => userInput.focus(), 220); };
    const closeChat = () => { chatBox.classList.remove("open"); this.isOpen = false; toggleBtn.setAttribute("aria-expanded", "false"); };
    root.addEventListener("keydown", (e) => { if (e.key === "Escape" && this.isOpen) { closeChat(); toggleBtn.focus(); } });
    const toggleChat = () => (this.isOpen ? closeChat() : openChat());

    toggleBtn.addEventListener("click", toggleChat);
    closeBtn.addEventListener("click", closeChat);

    const sendMessage = async () => {
      const text = userInput.value.trim();
      if (!text || this.isSending) return;

      this.isSending = true;
      sendBtn.disabled = true;
      userInput.disabled = true;

      this.appendMessage(text, "user");
      userInput.value = "";

      const typingEl = this.showTyping();

      try {
        const response = await fetch(apiEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text, history: this.history }),
          signal: AbortSignal.timeout ? AbortSignal.timeout(28000) : undefined,
        });

        const data = await response.json();
        typingEl.remove();
        if (!data.reply) console.warn("[chat] API error", response.status, data);

        if (data.reply) {
          this.appendMessage(data.reply, "bot");
          this.history.push({ role: "user", content: text });
          this.history.push({ role: "assistant", content: data.reply });
          // Keep the context window light
          if (this.history.length > 12) this.history = this.history.slice(-12);
        } else {
          this.appendMessage(FALLBACK, "bot");
        }
      } catch (err) {
        typingEl.remove();
        console.warn("[chat] request failed", err);
        this.appendMessage(FALLBACK, "bot");
      } finally {
        this.isSending = false;
        sendBtn.disabled = false;
        userInput.disabled = false;
        userInput.focus();
      }
    };

    sendBtn.addEventListener("click", sendMessage);
    userInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !this.isSending) sendMessage();
    });
  }

  showTyping() {
    const root = this.shadowRoot;
    const chatMessages = root.getElementById("chatMessages");
    const el = document.createElement("div");
    el.className = "typing-dots";
    el.innerHTML = "<span></span><span></span><span></span>";
    chatMessages.appendChild(el);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return el;
  }

  appendMessage(text, className) {
    const root = this.shadowRoot;
    const chatMessages = root.getElementById("chatMessages");
    const msgDiv = document.createElement("div");
    msgDiv.className = `message ${className}`;
    msgDiv.innerText = text;
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return msgDiv;
  }
}

customElements.define("abdalrhman-ai-chat", AbdalrhmanAiChat);

