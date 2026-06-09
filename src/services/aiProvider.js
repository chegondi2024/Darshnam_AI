// Frontend AI provider wrapper — communicates with the server proxy endpoints
// Supports three modes: 'auto' (default), 'external', 'local'
export async function callAI({ prompt, context = '', mode = 'auto', signal = null, sector = 'tirupati', history = [] } = {}) {
    if (!prompt) throw new Error('Missing prompt');

    try {
        const astroProfile = localStorage.getItem('darshanam_astro_profile');
        if (astroProfile) {
            const parsed = JSON.parse(astroProfile);
            if (parsed.rasi || parsed.nakshatra) {
                const astroContext = `USER ASTROLOGICAL PROFILE:
Rasi (Zodiac): ${parsed.rasi || 'Unknown'}
Nakshatra (Birth Star): ${parsed.nakshatra || 'Unknown'}
Use this profile to personalize your responses. Suggest auspicious timings, specific shrines, or mantras relevant to this astrological profile if applicable.`;
                context = context ? `${context}\n\n${astroContext}` : astroContext;
            }
        }
    } catch(e) {}

    // If mode is auto, ask server which providers are available
    let chosen = mode;
    try {
        if (mode === 'auto') {
            const h = await fetch('/api/ai-health', { signal }).then(r => r.json()).catch(() => ({}));
            // prefer external if any configured (including Gemini)
            if (h && (h.gemini?.present || h.groq?.present || h.samba?.present || h.openai?.present)) chosen = 'external';
            else chosen = 'local';
        }

        // RAG-mode: try local RAG server first, then fallback to local rules, then external
        if (chosen === 'rag') {
            try {
                const resp = await fetch('/api/rag/query', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: prompt, top_k: 5, sector }), signal });
                if (resp.ok) {
                    const json = await resp.json();
                    return { provider: 'rag', raw: normalizeResponse(json) };
                }
                console.warn('[callAI] RAG server returned non-OK:', resp.status);
            } catch (err) {
                if (err.name === 'AbortError') throw err;
                console.warn('[callAI] RAG query failed, will fallback:', err.message || err);
            }

            // fallback to local rule-based responder
            try {
                const respLocal = await fetch('/api/ai/local', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt, sector }), signal });
                if (respLocal.ok) {
                    const json = await respLocal.json();
                    return { provider: 'local', raw: normalizeResponse(json) };
                }
            } catch (e) {
                if (e.name === 'AbortError') throw e;
                console.warn('[callAI] local fallback failed:', e.message || e);
            }

            // final fallback to external if available
            const externalAvailable = await isExternalAvailable();
            if (externalAvailable) {
                const respExt = await fetch('/api/ai/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt, context, sector }), signal });
                if (respExt.ok) {
                    const json = await respExt.json();
                    return { provider: 'external', raw: normalizeResponse(json) };
                }
            }

            throw new Error('RAG/local/external all failed');
        }

        if (chosen === 'external') {
            try {
                // Pass full history array so Gemini/Groq have conversation context
                const historyPayload = (history || []).slice(-20); // last 20 turns
                const resp = await fetch('/api/ai/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt, context, sector, history: historyPayload }), signal });
                if (resp.ok) {
                    const json = await resp.json();
                    return { provider: 'external', raw: normalizeResponse(json) };
                }
                const status = resp.status;
                if (status === 501) {
                    console.warn('[callAI] 501: All AI providers offline. Falling back to LOCAL.');
                } else {
                    console.warn(`[callAI] External AI error: ${status}. Falling back to LOCAL.`);
                }
            } catch (extError) {
                if (extError.name === 'AbortError') throw extError;
                console.warn('[callAI] External AI network failure. Falling back to LOCAL.', extError);
            }
            
            // Automatic Fallback to Local
            const respLocal = await fetch('/api/ai/local', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt, sector }), signal });
            if (!respLocal.ok) throw new Error(`Local AI also failed: ${respLocal.status}`);
            const jsonLocal = await respLocal.json();
            return { provider: 'local', raw: normalizeResponse(jsonLocal), fallback: true };
        }

        // local
        const resp = await fetch('/api/ai/local', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt, sector }), signal });
        if (!resp.ok) throw new Error(`Local AI error: ${resp.status}`);
        const json = await resp.json();
        return { provider: 'local', raw: normalizeResponse(json) };
    } catch (e) {
        if (e.name === 'AbortError') throw e;
        console.error('[callAI] failure', e);
        throw e;
    }
}

/**
 * Normalizes various provider response formats into a standard object 
 * that the frontend (App.jsx) expects: { explanation, answer, map_commands, ... }
 */
function normalizeResponse(body) {
    if (!body) return { explanation: 'No response body' };

    // If it's already a flat local rule response with 'answer', return it
    if (body.answer) return body;

    // Handle nested proxy data { provider, ok, data: { choices: [...] } }
    const data = body.data || body;
    let text = '';

    // Handle Gemini candidates format
    try {
        if (data.candidates && data.candidates[0]) {
            const geminiText = data.candidates[0]?.content?.parts?.[0]?.text;
            if (geminiText) {
                try {
                    const parsed = JSON.parse(geminiText);
                    if (typeof parsed === 'object') {
                        if (!parsed.explanation && parsed.answer) parsed.explanation = parsed.answer;
                        return parsed;
                    }
                } catch (_) {}
                return { explanation: geminiText, content: geminiText, answer: geminiText };
            }
        }
    } catch (e) {}

    try {
        if (data.choices && data.choices[0]) {
            text = data.choices[0].message?.content || data.choices[0].text || '';
        } else if (data.output && Array.isArray(data.output)) {
            text = data.output[0].content || '';
        } else if (data.generated_text) {
            text = data.generated_text;
        } else if (typeof data === 'string') {
            text = data;
        } else if (data.message) {
            text = data.message;
        }
    } catch (e) {
        text = '';
    }

    if (text) {
        // Try to parse JSON from the model output (for map commands)
        try {
            const parsed = JSON.parse(text);
            if (typeof parsed === 'object') {
                // Ensure it has an explanation field for the UI
                if (!parsed.explanation && parsed.answer) parsed.explanation = parsed.answer;
                return parsed;
            }
        } catch (e) {
            // try to extract the first JSON object in the text
            const m = text.match(/\{[\s\S]*\}/);
            if (m) {
                try { 
                    const parsed = JSON.parse(m[0]);
                    if (!parsed.explanation && parsed.answer) parsed.explanation = parsed.answer;
                    return parsed;
                } catch (_) { /* fallthrough */ }
            }
            // no JSON found — return a normalized response with explanation
            return { explanation: text, content: text, answer: text };
        }
    }

    return body;
}

export async function isExternalAvailable() {
    try {
        const h = await fetch('/api/ai-health').then(r => r.json()).catch(() => null);
        return !!(h && (h.gemini?.present || h.groq?.present || h.samba?.present || h.openai?.present));
    } catch {
        return false;
    }
}

// Streamed responses via server streaming proxy. Calls `onChunk` for each chunk received.
export async function callAIStream({ prompt, context = '', sector = 'tirupati', onChunk = null, history = [] } = {}) {
    if (!prompt) throw new Error('Missing prompt');

    try {
        const astroProfile = localStorage.getItem('darshanam_astro_profile');
        if (astroProfile) {
            const parsed = JSON.parse(astroProfile);
            if (parsed.rasi || parsed.nakshatra) {
                const astroContext = `USER ASTROLOGICAL PROFILE:
Rasi (Zodiac): ${parsed.rasi || 'Unknown'}
Nakshatra (Birth Star): ${parsed.nakshatra || 'Unknown'}
Use this profile to personalize your responses. Suggest auspicious timings, specific shrines, or mantras relevant to this astrological profile if applicable.`;
                context = context ? `${context}\n\n${astroContext}` : astroContext;
            }
        }
    } catch(e) {}

    const resp = await fetch('/api/ai/stream', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt, context, sector, history }), signal: null });
    if (!resp.ok) {
        const body = await resp.text().catch(() => null);
        throw new Error(`Stream proxy error: ${resp.status} ${body || ''}`);
    }

    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let accumulated = '';
    const processChunk = (chunkText) => {
        buffer += chunkText;
        // Split by SSE double-newline which OpenAI uses between events
        const parts = buffer.split('\n\n');
        // Keep last partial in buffer
        buffer = parts.pop() || '';
        for (const part of parts) {
            // Each part may have multiple lines; consider lines starting with 'data:'
            const lines = part.split('\n');
            for (const line of lines) {
                const trimmed = line.trim();
                if (!trimmed) continue;
                if (!trimmed.startsWith('data:')) continue;
                const payload = trimmed.replace(/^data:\s*/, '');
                if (payload === '[DONE]') {
                    // end marker
                    return { done: true };
                }
                try {
                    const json = JSON.parse(payload);
                    // delta content variations
                    const choices = json.choices || [];
                    // Handle local NLU stream chunk format
                    if (json.chunk) {
                        accumulated += json.chunk;
                        if (typeof onChunk === 'function') {
                            try { onChunk(json.chunk); } catch (e) { /* ignore callback errors */ }
                        }
                    }
                    for (const ch of choices) {
                        const delta = ch.delta || ch;
                        const content = delta.content || (ch.message && ch.message.content) || ch.text || '';
                        if (content) {
                            accumulated += content;
                            if (typeof onChunk === 'function') {
                                try { onChunk(content); } catch (e) { /* ignore callback errors */ }
                            }
                        }
                    }
                } catch (e) {
                    // non-JSON payload, forward raw
                    accumulated += payload;
                    if (typeof onChunk === 'function') {
                        try { onChunk(payload); } catch (err) { /* ignore */ }
                    }
                }
            }
        }
        return { done: false };
    };

    let finished = false;
    while (!finished) {
        const { value, done } = await reader.read();
        if (value) {
            const chunk = decoder.decode(value, { stream: true });
            const result = processChunk(chunk);
            if (result && result.done) { finished = true; break; }
        }
        if (done) break;
    }

    // If any residual buffer contains a JSON object, try to parse it
    if (buffer) {
        const m = buffer.match(/data:\s*(\{[\s\S]*\})/);
        if (m) {
            try {
                const json = JSON.parse(m[1]);
                const choices = json.choices || [];
                for (const ch of choices) {
                    const content = ch.delta?.content || (ch.message && ch.message.content) || ch.text || '';
                    if (content) {
                        accumulated += content;
                        if (typeof onChunk === 'function') onChunk(content);
                    }
                }
            } catch (e) { /* ignore */ }
        }
    }

    return accumulated;
}

export function isGroqEnabled() {
    return !!(import.meta.env && import.meta.env.VITE_GROQ_API_KEY);
}

export async function callGroqAi({ systemPrompt = '', userContext = '', userPrompt = '' } = {}) {
    const payload = { prompt: userPrompt, context: systemPrompt + '\n' + (userContext || '') };
    const resp = await fetch('/api/ai/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (!resp.ok) throw new Error(`Groq proxy error: ${resp.status}`);
    const body = await resp.json();
    return normalizeResponse(body);
}
