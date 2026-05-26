const BOARD_KEY    = 'ravro-board';
const SETTINGS_KEY = 'ravro-settings';

function loadSettings() {
  try {
    const s = localStorage.getItem(SETTINGS_KEY);
    return s ? JSON.parse(s) : {};
  } catch {
    return {};
  }
}

async function callAI({ systemPrompt, messages }) {
  const cfg = {
    provider: 'anthropic',
    anthropicModel: 'claude-sonnet-4-6',
    ollamaUrl: 'http://localhost:11434',
    ollamaModel: 'llama3.2',
    ...loadSettings(),
  };

  if (cfg.provider === 'anthropic') {
    if (!cfg.anthropicApiKey) {
      throw new Error('Anthropic API key not set. Open Settings (⚙) to add your key.');
    }
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': cfg.anthropicApiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-client-side-allow-origin': '1',
      },
      body: JSON.stringify({
        model: cfg.anthropicModel,
        max_tokens: 2048,
        system: systemPrompt,
        messages,
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `HTTP ${res.status}`);
    }
    const data = await res.json();
    return data.content[0].text;
  }

  if (cfg.provider === 'ollama') {
    const allMessages = systemPrompt
      ? [{ role: 'system', content: systemPrompt }, ...messages]
      : messages;
    const res = await fetch(`${cfg.ollamaUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: cfg.ollamaModel, messages: allMessages, stream: false }),
    });
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Ollama error ${res.status}: ${body}`);
    }
    const data = await res.json();
    return data.message.content;
  }

  throw new Error(`Unknown AI provider: ${cfg.provider}`);
}

export const webAPI = {
  board: {
    load: () => {
      try {
        const data = localStorage.getItem(BOARD_KEY);
        return Promise.resolve(data ? JSON.parse(data) : null);
      } catch {
        return Promise.resolve(null);
      }
    },
    save: (data) => {
      try { localStorage.setItem(BOARD_KEY, JSON.stringify(data)); } catch {}
      return Promise.resolve({ ok: true });
    },
  },

  settings: {
    get:  ()      => Promise.resolve(loadSettings()),
    set:  (data)  => {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(data));
      return Promise.resolve({ ok: true });
    },
  },

  ai: {
    complete: async (payload) => {
      try {
        const text = await callAI(payload);
        return { ok: true, text };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    },
  },
};
