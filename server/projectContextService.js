const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.join(__dirname, '..');

const DOC_FILES = [
   'README.md',
   'PROJECT_DOC_SUMMARY.md',
   'PROJECT_DOCUMENTATION.md',
   'README_DEVELOPER.md',
   'ROAD_TRIP_PLANNER_MVP.md',
   'AI_Tourism_Ideas.md',
   path.join('docs', 'SiriShortcuts.md')
];

let cachedSnippets = null;
let cachedAt = 0;
const CACHE_TTL_MS = 5 * 60 * 1000;

function tokenize(text) {
   return String(text || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean)
      .filter(t => t.length > 2);
}

function buildSnippetsFromFile(relativePath, content) {
   const source = relativePath.replace(/\\/g, '/');
   const sections = String(content || '')
      .split(/\n\s*\n/g)
      .map(s => s.trim())
      .filter(Boolean)
      .filter(s => s.length > 40);

   return sections.map((text, idx) => ({
      id: `${source}#${idx}`,
      source,
      text: text.slice(0, 900),
      terms: tokenize(text)
   }));
}

function loadProjectSnippets() {
   const now = Date.now();
   if (cachedSnippets && (now - cachedAt) < CACHE_TTL_MS) {
      return cachedSnippets;
   }

   const all = [];
   for (const file of DOC_FILES) {
      const abs = path.join(PROJECT_ROOT, file);
      if (!fs.existsSync(abs)) continue;
      try {
         const raw = fs.readFileSync(abs, 'utf8');
         const snippets = buildSnippetsFromFile(file, raw);
         all.push(...snippets);
      } catch (_) {
         // Ignore read failures so chat still works.
      }
   }

   cachedSnippets = all;
   cachedAt = now;
   return all;
}

function buildProjectKnowledgeContext(query, opts = {}) {
   const { maxSnippets = 6, maxChars = 3600 } = opts;
   const snippets = loadProjectSnippets();
   if (!snippets.length) return '';

   const qTerms = tokenize(query);
   const qSet = new Set(qTerms);

   const scored = snippets
      .map(s => {
         let score = 0;
         for (const term of s.terms) {
            if (qSet.has(term)) score += 1;
         }
         // Slight preference for core docs.
         if (s.source === 'README.md') score += 0.5;
         if (s.source === 'PROJECT_DOC_SUMMARY.md') score += 0.5;
         return { ...s, score };
      })
      .sort((a, b) => b.score - a.score);

   let top = scored.filter(s => s.score > 0).slice(0, maxSnippets);
   if (!top.length) {
      top = scored.slice(0, Math.min(3, maxSnippets));
   }

   const lines = ['Project Knowledge Excerpts:'];
   let used = lines[0].length;
   for (const s of top) {
      const block = `- [${s.source}] ${s.text}`;
      if (used + block.length > maxChars) break;
      lines.push(block);
      used += block.length;
   }

   return lines.join('\n');
}

function buildProjectFeatureSummary() {
   const snippets = loadProjectSnippets();
   if (!snippets.length) {
      return 'Project feature data is not available right now.';
   }

   const scored = snippets
      .map(s => {
         const t = String(s.text || '').toLowerCase();
         let score = 0;
         if (t.includes('feature')) score += 3;
         if (t.includes('ai')) score += 2;
         if (t.includes('dashboard')) score += 2;
         if (t.includes('map')) score += 2;
         if (t.includes('wait')) score += 2;
         if (t.includes('route')) score += 1;
         if (t.includes('chatbot')) score += 2;
         if (t.includes('landing')) score += 1;
         if (s.source === 'README.md') score += 1;
         if (s.source === 'PROJECT_DOC_SUMMARY.md') score += 1;
         return { ...s, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);

   const bullets = [];
   for (const item of scored) {
      const lines = String(item.text || '')
         .split(/\n+/)
         .map(x => x.trim())
         .filter(Boolean)
         .filter(x => x.length > 20)
         .slice(0, 2);

      for (const line of lines) {
         const clean = line.replace(/^[-*\d.\s]+/, '').trim();
         if (!clean) continue;
         if (bullets.some(b => b.toLowerCase() === clean.toLowerCase())) continue;
         bullets.push(clean);
         if (bullets.length >= 8) break;
      }
      if (bullets.length >= 8) break;
   }

   if (!bullets.length) {
      return 'This project includes AI-powered pilgrimage assistance, live temple status dashboards, intelligent routing, and map-based planning tools.';
   }

   return `Top project features:\n${bullets.map(b => `- ${b}`).join('\n')}`;
}

module.exports = {
   buildProjectKnowledgeContext,
   buildProjectFeatureSummary
};
