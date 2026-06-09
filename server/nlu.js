// Simple NLU / Intent parser for Voice QA and AskMapController
module.exports = {
  parseIntent(text = '') {
    const t = String(text || '').trim();
    const lower = t.toLowerCase();
    const intent = { name: 'unknown', entities: {}, confidence: 0.6 };

    if (!t) return intent;

    // navigation intents
    if (/\b(go to|fly to|navigate to|take me to|goto)\b/.test(lower)) {
      intent.name = 'navigate';
      intent.confidence = 0.95;
      const m = lower.match(/(?:go to|fly to|navigate to|take me to|goto)\s+([\w\s'\-.,]+)/);
      if (m && m[1]) intent.entities.destination = m[1].trim();
      return intent;
    }

    // find / discovery POI intents
    if (/\b(find|near|around|nearby|show me)\b/.test(lower)) {
      intent.name = 'find_poi';
      intent.confidence = 0.9;
      const m = lower.match(/(?:find|near|around|nearby|show me)\s+([\w\s'\-]+)(?:\s+near\s+([\w\s'\-]+))?/);
      if (m && m[1]) {
        intent.entities.query = m[1].trim();
        if (m[2]) intent.entities.location = m[2].trim();
      }
      return intent;
    }

    // booking intents
    if (/\b(book|ticket|reserve|how to book)\b/.test(lower)) {
      intent.name = 'book_ticket';
      intent.confidence = 0.95;
      const m = lower.match(/(?:for|at|in)\s+([\w\s'\-]+)/);
      if (m && m[1]) intent.entities.target = m[1].trim();
      return intent;
    }

    // info intents
    if (/\b(history|who|what|when|where|how|why|status|open now|timing|schedule)\b/.test(lower)) {
      intent.name = 'ask_info';
      intent.confidence = 0.85;
      intent.entities.query = lower;
      return intent;
    }

    // fallback: small talk / greeting
    if (/\b(hi|hello|om namo|namo)\b/.test(lower)) {
      intent.name = 'greeting';
      intent.confidence = 0.9;
      return intent;
    }

      // play/recite intents
      if (/\b(play|recite|sing|chant|read|play me|paly|play the)\b/.test(lower)) {
        intent.name = 'play';
        intent.confidence = 0.98;
        const m = lower.match(/(?:play|recite|sing|chant|read|play me)\s+([\w\s'-]+)/);
        if (m && m[1]) intent.entities.item = m[1].trim();
        return intent;
      }

    return intent;
  }
};
