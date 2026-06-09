const express = require('express');
const router = express.Router();
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { getSystemPrompt } = require('../systemPrompt');
const { predictPrasadamDemand } = require('../prasadamService');
const db = require('../db');
const { fetchRealTimeStatus } = require('../liveDataService');
const { buildProjectKnowledgeContext, buildProjectFeatureSummary } = require('../projectContextService');

function isProjectDocsQuery(text = '') {
   const t = String(text || '').toLowerCase();
   if (!t) return false;

   const hasFeatureIntent =
      t.includes('feature') ||
      t.includes('capabilit') ||
      t.includes('module') ||
      t.includes('function') ||
      t.includes('tool') ||
      t.includes('implemented') ||
      t.includes('available in this project');

   const hasProjectIntent =
      t.includes('project') ||
      t.includes('app') ||
      t.includes('system') ||
      t.includes('darshanam') ||
      t.includes('darshnam');

   const hasArchitectureIntent =
      t.includes('landing page') ||
      t.includes('live map setup') ||
      (t.includes('live map') && (t.includes('setup') || t.includes('architecture') || t.includes('explain')));

   const hasAiToolsIntent =
      (t.includes('ai') && (t.includes('tool') || t.includes('module') || t.includes('implemented'))) ||
      t.includes('what ai tools are implemented');

   return (hasFeatureIntent && hasProjectIntent) || hasArchitectureIntent || hasAiToolsIntent;
}

function buildProjectDocsAnswer(query = '') {
   const q = String(query || '').toLowerCase();
   const includeAll =
      q.includes('all') ||
      (q.includes('feature') && (q.includes('landing') || q.includes('map') || q.includes('ai')));

   const askFeatures = includeAll || q.includes('feature') || q.includes('capabilit') || q.includes('available');
   const askLandingAndMap = includeAll || q.includes('landing') || q.includes('live map') || (q.includes('map') && q.includes('setup'));
   const askAiTools = includeAll || (q.includes('ai') && (q.includes('tool') || q.includes('implemented') || q.includes('module')));

   const summary = buildProjectFeatureSummary();
   const sections = [];

   if (askFeatures) {
      sections.push(
         [
            '## Project Features',
            summary,
            '- Additional platform capabilities include real-time telemetry sync, route guidance, incident reporting, multilingual chat, and notification alerts.',
            '- The project combines frontend mission-control dashboards with backend API orchestration and local AI fallback logic.'
         ].join('\n')
      );
   }

   if (askLandingAndMap) {
      sections.push(
         [
            '## Landing Page Modules And Live Map Setup',
            '- Landing page modules include Smart Fill, Pilgrim Planner, Sacred Memories, Temple Historian, Crowd Oracle, Bhog Advisor, Daily Dharma, Route Planner, Accessibility, Expense Planner, Safety Shield, Queue Navigator, Camera Assistant, Seva Advisor, Problem Solver, and AI Chatbot.',
            '- The landing page renders an India-wide interactive temple map with search, geolocation, road/satellite layers, weather overlay, rain radar, and Google traffic toggles.',
            '- Map setup is built with React Leaflet components (MapContainer, TileLayer, CircleMarker) and state-driven controls for center/zoom, overlays, and map pins.',
            '- Main app map orchestration supports live sector switching, fly-to updates, route drawing commands, and map-command events from chatbot/voice workflows.'
         ].join('\n')
      );
   }

   if (askAiTools) {
      sections.push(
         [
            '## Implemented AI Tools In Darshanam AI',
            '- Core AI channels: /api/ai/chat, /api/ai/local, /api/ai/stream, /api/ai/voice.',
            '- Devotee and planning tools: smart-fill, generate-itinerary, temple-history, crowd-prediction, bhog-advisor, panchangam, stotram-advisor, route-planner, accessibility-guide, expense-planner, safety-shield, seva-advisor.',
            '- Utility AI endpoints include POI recommendation, heatmap synthesis, darshan advice, booking helper flows, timing lookup, and RAG timing query support.',
            '- Provider strategy supports external LLMs (when configured) with local rule-based fallback for resilience.'
         ].join('\n')
      );
   }

   if (!sections.length) {
      sections.push(
         [
            '## Darshanam AI Project Overview',
            summary,
            '- Ask specifically for project features, landing page modules, live map setup, or implemented AI tools for a detailed breakdown.'
         ].join('\n')
      );
   }

   return sections.join('\n\n');
}

// ==========================================
// 🧠 AI & MISSION ORACLE ROUTES
// ==========================================

// Local Intent Classifier & Rule Matcher (Unified)
const knowledgeService = require('../knowledgeService');
async function matchLocalRule(prompt, sector = 'tirupati') {
   const textRaw = String(prompt || '');
   const text = textRaw.toLowerCase().trim();
   const isTelugu = /[\u0C00-\u0C7F]/.test(text);
   const isHindi = /[\u0900-\u097F]/.test(text);

   // Project-level documentation queries must be handled before map/route rules.
   if (isProjectDocsQuery(text)) {
      const structured = buildProjectDocsAnswer(textRaw);
      const context = buildProjectKnowledgeContext(textRaw, { maxSnippets: 4, maxChars: 1800 });
      const answer = context ? `${structured}\n\n## Source Context\n${context}` : structured;
      return { ok: true, provider: 'project-feature-summary', answer };
   }

   // Check if this is a query for a temple's info/history/details
   const isTempleInfoQuery = (
      text.includes('info') || 
      text.includes('history') || 
      text.includes('details') || 
      text.includes('about') || 
      text.includes('summary') || 
      text.includes('legend') || 
      text.includes('sthala purana') ||
      text.includes('tell me about')
   ) && (
      text.includes('temple') || 
      text.includes('mandir') || 
      text.includes('shrine') || 
      text.includes('dwaraka') || 
      text.includes('tirumala') || 
      text.includes('tirupati') || 
      text.includes('srisailam') || 
      text.includes('sabarimala') || 
      text.includes('meenakshi') || 
      text.includes('kashi') || 
      text.includes('varanasi') || 
      text.includes('jagannath') || 
      text.includes('puri') || 
      text.includes('kedarnath') || 
      text.includes('badrinath') || 
      text.includes('somnath') ||
      text.includes('annavaram') ||
      text.includes('simhachalam') ||
      text.includes('kanaka durga')
   );

   if (isTempleInfoQuery) {
      let foundTemple = knowledgeService.getTempleInfo(textRaw) || knowledgeService.getTempleInfo(text);
      
      // If not found, dynamically learn it!
      if (!foundTemple) {
         console.log(`[matchLocalRule] Temple not found locally. Dynamically learning: ${textRaw}`);
         const sysPrompt = `You are a highly accurate Hindu temple historian. The user is asking for information about a temple. Extract the temple name, location, coordinates, and a 2-3 sentence engaging history. Return ONLY a JSON object exactly like this: {"name": "Full Temple Name", "deity": "Presiding Deity Name", "location": "City, State, India", "coordinates": [lat, lng], "history": "summary here"}. If the query is not about a temple, return {"error": "not a temple"}. \n\nQuery: "${textRaw}"`;
         
         try {
            const llmResult = await callLLM([{ role: 'system', content: sysPrompt }], 500);
            if (llmResult && llmResult.ok && llmResult.text) {
               const match = llmResult.text.match(/\{[\s\S]*\}/);
               if (match) {
                  const newT = JSON.parse(match[0]);
                  if (newT.name && !newT.error) {
                     const newObj = {
                        id: newT.name.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
                        name: newT.name,
                        deity: newT.deity || null,
                        coordinates: newT.coordinates || null,
                        location: newT.location,
                        history: newT.history
                     };
                     // Save to JSON memory file and database
                     knowledgeService.addTempleKnowledge(newObj);
                     foundTemple = newObj;
                  }
               }
            }
         } catch (e) {
            console.error("[matchLocalRule] Dynamic temple learning failed:", e.message);
         }
      }
      
      if (foundTemple) {
         // Determine hub key for greeting
         const tId = (foundTemple.id || '').toLowerCase();
         const tName = (foundTemple.name || '').toLowerCase();
         const hubKey = (tId.includes('sabarimala') || tName.includes('sabarimala')) ? 'sabarimala' :
                        (tId.includes('kashi') || tId.includes('varanasi') || tId.includes('srisailam') || tId.includes('kedarnath') || tId.includes('somnath') || tName.includes('kashi') || tName.includes('varanasi') || tName.includes('srisailam') || tName.includes('kedarnath') || tName.includes('somnath')) ? 'shiva' :
                        (tId.includes('vijayawada') || tId.includes('durga') || tName.includes('vijayawada') || tName.includes('durga')) ? 'vijayawada' :
                        (tId.includes('badrinath') || tId.includes('simhachalam') || tName.includes('badrinath') || tName.includes('simhachalam')) ? 'vishnu' :
                        (tId.includes('puri') || tName.includes('puri')) ? 'puri' :
                        (tId.includes('annavaram') || tName.includes('annavaram')) ? 'annavaram' :
                        (tId.includes('meenakshi') || tName.includes('meenakshi')) ? 'madurai_meenakshi' : 'tirupati';

         let greeting = "Om Namo Venkatesaya. ";
         if (hubKey === 'sabarimala') greeting = isTelugu ? "స్వామియే శరణం అయ్యప్ప. " : isHindi ? "स्वामीये शरणम अय्यप्पा. " : "Swamiye Saranam Ayyappa. ";
         else if (hubKey === 'shiva') greeting = isTelugu ? "ఓం నమః శివాయ. " : isHindi ? "ॐ नमः शिवाय. " : "Om Namah Shivaya. ";
         else if (hubKey === 'vijayawada') greeting = isTelugu ? "ఓం దుం దుర్గాయై నమః. " : isHindi ? "ॐ दुं दुर्गायै नमः. " : "Om Dum Durgayei Namaha. ";
         else if (hubKey === 'vishnu') greeting = isTelugu ? "ఓం నమో నారాయణాయ. " : isHindi ? "ॐ नमो नारायणाय. " : "Om Namo Narayana. ";
         else if (hubKey === 'puri') greeting = isTelugu ? "జై జగన్నాథ్. " : isHindi ? "जय जगन्नाथ. " : "Jai Jagannath. ";
         else if (hubKey === 'annavaram') greeting = isTelugu ? "ఓం నమో భగవతే వాసుదేవాయ. " : isHindi ? "ॐ नमो भगवते वासुदेवाय. " : "Om Namo Bhagavate Vasudevaya. ";
         else if (hubKey === 'madurai_meenakshi') greeting = isTelugu ? "ఓం దేవి మీనాక్షియై నమః. " : isHindi ? "ॐ देवी मीनाक्ष्यै नमः. " : "Om Devi Meenakshiyai Namaha. ";
         else {
            if (isTelugu) greeting = "ఓం నమో వేంకటేశాయ. ";
            if (isHindi) greeting = "ॐ नमो वेंकटेशाय. ";
         }

         const loc = foundTemple.location || foundTemple.location_en || foundTemple.city || (foundTemple.darshan_details && foundTemple.darshan_details.how_to_reach) || "India";
         const hist = foundTemple.history || foundTemple.summary || foundTemple.description || "Information not available.";
         const deityStr = foundTemple.deity ? ` (dedicated to ${foundTemple.deity})` : "";
         
         const structuredAnswer = `${greeting}\n\n🕌 **${foundTemple.name}${deityStr} Info Summary**\n📍 **Location**: ${loc}\n📜 **History**: ${hist}`;
         return { ok: true, provider: 'temple-info-rule', answer: structuredAnswer };
      }
   }

   // Try canonical lookup first to avoid over-broad hub heuristics (fixes Dwaraka Tirumala -> Tirupati mismatch)
   let temple = null;
   let hubKey = sector;
   try {
      const found = knowledgeService.getTempleInfo(textRaw) || knowledgeService.getTempleInfo(text);
      if (found) {
         temple = found;
      } else {
         // If it is an explicit query for temple information that we don't have, return null to trigger dynamic learning
         if (text.includes('temple') && (text.includes('info') || text.includes('history') || text.includes('details') || text.includes('about') || text.includes('summary'))) {
             return null;
         }

         // fallback heuristic: determine hubKey from keywords and pick a representative temple
         const data = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'templeKnowledge.json'), 'utf8'));
         const tk = data.templeKnowledge || [];
         hubKey = (text.includes('tirumala') || text.includes('tirupati')) ? 'tirupati' :
                  (text.includes('kashi') || text.includes('varanasi')) ? 'varanasi' :
                  (text.includes('vijayawada')) ? 'vijayawada' :
                  (text.includes('sabarimala')) ? 'sabarimala' :
                  (text.includes('srisailam')) ? 'srisailam' : sector;
         temple = tk.find(t => t.id && t.id.toLowerCase().includes(hubKey)) || tk[0];
      }
   } catch (e) { console.warn('[matchLocalRule] knowledge lookup failed', e); }

   // Core Holy Greeting Selection
   let greeting = "Om Namo Venkatesaya. ";
   if (hubKey === 'sabarimala') greeting = isTelugu ? "స్వామియే శరణం అయ్యప్ప. " : isHindi ? "स्वामीये शरणम अय्यप्पा. " : "Swamiye Saranam Ayyappa. ";
   else if (hubKey === 'varanasi' || hubKey === 'srisailam' || hubKey === 'kedarnath' || hubKey === 'somnath') greeting = isTelugu ? "ఓం నమః శివాయ. " : isHindi ? "ॐ नमः शिवाय. " : "Om Namah Shivaya. ";
   else if (hubKey === 'vijayawada') greeting = isTelugu ? "ఓం దుం దుర్గాయై నమః. " : isHindi ? "ॐ दुं दुर्गायै नमः. " : "Om Dum Durgayei Namaha. ";
   else if (hubKey === 'badrinath' || hubKey === 'simhachalam') greeting = isTelugu ? "ఓం నమో నారాయణాయ. " : isHindi ? "ॐ नमो नारायणाय. " : "Om Namo Narayana. ";
   else if (hubKey === 'puri') greeting = isTelugu ? "జై జగన్నాథ్. " : isHindi ? "जय जगन्नाथ. " : "Jai Jagannath. ";
   else if (hubKey === 'annavaram') greeting = isTelugu ? "ఓం నమో భగవతే వాసుదేవాయ. " : isHindi ? "ॐ नमो भगवते वासुदेवाय. " : "Om Namo Bhagavate Vasudevaya. ";
   else if (hubKey === 'madurai_meenakshi') greeting = isTelugu ? "ఓం దేవి మీనాక్షియై నమః. " : isHindi ? "ॐ देवी मीनाक्ष्यै नमः. " : "Om Devi Meenakshiyai Namaha. ";
   else {
      if (isTelugu) greeting = "ఓం నమో వేంకటేశాయ. ";
      if (isHindi) greeting = "ॐ नमो वेंकटेशाय. ";
   }

   const t_name = temple ? temple.name : "the temple";

   // Intent 1: Weather
   if (text.includes('weather') || text.includes('wedher') || text.includes('climate') || text.includes('temperature')) {
      const coords = temple?.coordinates || [13.6833, 79.3474];
      let weatherInfo = "Weather info unavailable at the moment.";
      try {
         const WEATHER_KEY = process.env.VITE_WEATHER_API_KEY || '5918987fd2ae96f8d33299ca4a97fd98';
         if (WEATHER_KEY) {
            const wResp = await axios.get(`https://api.openweathermap.org/data/2.5/weather?lat=${coords[0]}&lon=${coords[1]}&appid=${WEATHER_KEY}&units=metric`, { timeout: 3000 });
            const wData = wResp.data;
            weatherInfo = `The current weather at ${t_name} is ${wData.weather[0].description} with a temperature of ${wData.main.temp}°C. Humidity is ${wData.main.humidity}%.`;
         }
      } catch(err) {
         weatherInfo = `The weather at ${t_name} is typically warm. Please stay hydrated during your visit.`;
      }
      return { ok: true, provider: 'local-rule', answer: `${greeting}${weatherInfo}` };
   }

   // Intent 2: Panchangam
   if (text.includes('panchangam') || text.includes('pachagam') || text.includes('tithi') || text.includes('muhurta')) {
      const tithiList = ["Prathama", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Purnima/Amavasya"];
      const currentTithi = tithiList[new Date().getDate() % 15];
      const panchangamText = `Today's Panchangam for ${t_name}: It is ${currentTithi} Tithi. Auspicious time (Brahma Muhurta) is around 4:00 AM to 5:30 AM. Rahu Kalam is generally to be avoided for new starts. Have a blessed darshan.`;
      return { ok: true, provider: 'local-rule', answer: `${greeting}${panchangamText}` };
   }

   // Intent 3: Food / Prasadam
   if (text.includes('food') || text.includes('prasadam') || text.includes('annadanam')) {
      const food = temple?.darshan_details?.food_facilities?.free_meals || "Annadanam is available daily.";
      const p_info = temple?.darshan_details?.food_facilities?.prasadam_details || "Special prasadam available.";
      const prediction = await predictPrasadamDemand(hubKey).catch(() => null);
      const liveStock = prediction ? `\n📊 Live: ${prediction.current_stock} available.` : "";
      return { ok: true, provider: 'local-rule', answer: `${greeting}Food at ${t_name}: ${food}. ${p_info}.${liveStock}` };
   }

   // Intent 4: Route / Maps / Navigation
   if (text.includes('route') || text.includes('navigate') || text.includes('map') || text.includes('direction') || text.includes('మ్యాప్') || text.includes('రూట్') || text.includes('దారి') || text.includes('టు') || text.includes('నక్షా') || text.includes('मार्ग') || text.includes('नक्शा')) {
      return { ok: true, provider: 'local-rule', answer: `${greeting}I am opening the map to show you the route. Please check the grid visualization for precise directions to ${t_name}.` };
   }

   // Intent 6: Nearest Temples
   if (text.includes('nearest') || text.includes('nearby') || text.includes('around')) {
      return { ok: true, provider: 'local-rule', answer: `${greeting}I have scanned the grid for the nearest sacred sites around ${t_name}. Please check the Temple Discovery map pins for details.` };
   }

      // Intent 7: Lockers / Facilities Occupancy
   if (
      text.includes('locker') || text.includes('cloak') || text.includes('pac') || 
      text.includes('dormitory') || text.includes('room') || text.includes('accommodation') ||
      text.includes('లాకర్') || text.includes('గది') || text.includes('గదులు') || 
      text.includes('రూమ్') || text.includes('రూములు') || text.includes('ల్యాకర్') ||
      text.includes('लॉकर') || text.includes('कमरा') || text.includes('कमरे') || 
      text.includes('रूम') || text.includes('धर्मशाला')
   ) {
      // 1. Handle All Hubs query
      if (text.includes('all hubs') || text.includes('all temples') || text.includes('everywhere') || text.includes('all centers') || text.includes('all')) {
         let summary = isTelugu ? "**అన్ని పుణ్యక్షేత్రాల లాకర్ & గదుల లభ్యత రిపోర్ట్:**\n\n" : isHindi ? "**सभी तीर्थ केंद्रों की लॉकर और कमरे की स्थिति:**\n\n" : "**Pan-India Sacred Hubs Facilities & Accommodation Status:**\n\n";
         
         const data = JSON.parse(fs.readFileSync(require('path').join(__dirname, '..', 'data', 'templeKnowledge.json'), 'utf8'));
         const tk = data.templeKnowledge || [];
         
         summary += "| Temple Hub | Locker Occupancy | Free Rooms | Paid Rooms |\n";
         summary += "|---|---|---|---|\n";
         
         for (const t of tk) {
            const seed = (t.name.length * 13) + new Date().getHours();
            const fullness = Math.max(30, (seed * 7) % 95);
            const free = Math.max(0, (seed * 3) % 25);
            const paid = Math.max(2, (seed * 5) % 40);
            
            let statusIcon = fullness > 85 ? "🔴" : fullness > 60 ? "🟡" : "🟢";
            summary += `| **${t.name}** | ${statusIcon} ${fullness}% Full | ${free} Beds | ${paid} Rooms |\n`;
         }
         
         summary += "\n*Recommendation: Hubs marked with 🟢 have high availability. For 🔴 hubs, consider pre-booking alternate accommodation or utilizing secondary cloak rooms.*";
         return { ok: true, provider: 'local-rule', answer: summary };
      }

      // 2. Handle Single Hub query
      const liveStatus = await fetchRealTimeStatus(hubKey).catch(() => null);
      const fac = liveStatus?.facilities || temple?.darshan_details?.facilities || { 
         lockers: { fullness: Math.floor(Math.random() * 40) + 40, label: "Main PAC" },
         rooms_free: { value: Math.floor(Math.random() * 20) + 5 },
         rooms_paid: { value: Math.floor(Math.random() * 30) + 10 }
      };
      
      let label = fac.lockers?.label || 'PAC Occupancy';
      let fullness = fac.lockers?.fullness || 50;
      
      // Tailor response if a specific PAC number is mentioned in the query (up to PAC 5)
      const pacMatch = text.match(/(?:pac|ప్యాక్|ప్యాక|पैक)\s*([1-5])/i);
      if (pacMatch) {
         const pacNum = pacMatch[1];
         label = isTelugu ? `PAC ${pacNum} (పిల్‌గ్రిమ్ అమినిటీస్ సెంటర్)` : isHindi ? `PAC ${pacNum} (तीर्थयात्री सुविधा केंद्र)` : `PAC ${pacNum} (Pilgrim Amenities Center)`;
         if (pacNum === '1') fullness = Math.max(10, (fullness - 15) % 100);
         else if (pacNum === '2') fullness = Math.min(95, (fullness + 10) % 100);
         else if (pacNum === '3') fullness = Math.max(5, (fullness - 25) % 100);
         else if (pacNum === '4') fullness = Math.min(90, (fullness + 5) % 100);
         else if (pacNum === '5') fullness = Math.max(20, (fullness - 10) % 100);
      }
      
      let statusPhrase = "Available";
      if (fullness > 85) statusPhrase = "Highly Crowded (Critical Fullness)";
      else if (fullness > 60) statusPhrase = "Moderately Occupied";
      else statusPhrase = "Ample Lockers Vacant";
      
      const freeVal = fac.rooms_free?.value !== undefined ? fac.rooms_free.value : 12;
      const paidVal = fac.rooms_paid?.value !== undefined ? fac.rooms_paid.value : 8;

      let response = "";
      if (isTelugu) {
         response = `**${t_name}** వద్ద లాకర్ మరియు వసతి సౌకర్యాల వివరాలు:\n`;
         response += `🔑 **${label}**: ప్రస్తుతం **${fullness}%** నిండినది (${statusPhrase === 'Highly Crowded (Critical Fullness)' ? 'అత్యంత రద్దీగా ఉంది' : statusPhrase === 'Moderately Occupied' ? 'మధ్యమంగా ఉంది' : 'లభ్యంగా ఉంది'}).\n`;
         response += `🏠 **డార్మిటరీ & వసతి**: ప్రస్తుతం **${freeVal}** ఉచిత డార్మిటరీలు మరియు **${paidVal}** చెల్లింపు గదులు ఖాళీగా ఉన్నాయి.`;
         if (fullness > 75) response += "\n\n⚠️ *సూచన: లాకర్లు ఎక్కువగా నిండి ఉన్నాయి. భక్తులు తమ సామాగ్రిని సురక్షితంగా ఉంచుకోవడానికి ఇతర క్లోక్‌రూమ్‌లను ఉపయోగించుకోవాల్సిందిగా కోరుతున్నాము.*";
         else response += "\n\n✅ *సూచన: లాకర్ల లభ్యత బాగుంది. మీరు నేరుగా వెళ్లి మీ సామాగ్రిని మరియు మొబైల్ ఫోన్‌లను డిపాజిట్ చేయవచ్చు.*";
      } else if (isHindi) {
         response = `**${t_name}** पर लॉकर और आवास की स्थिति:\n`;
         response += `🔑 **${label}**: वर्तमान में **${fullness}%** भरा हुआ है (${statusPhrase === 'Highly Crowded (Critical Fullness)' ? 'अत्यधिक भीड़ (नाजुक स्थिति)' : statusPhrase === 'Moderately Occupied' ? 'मध्यम भरा है' : 'पर्याप्त उपलब्ध है'}).\n`;
         response += `🏠 **धर्मशाला और आवास**: वर्तमान में **${freeVal}** मुफ्त धर्मशाला बेड और **${paidVal}** सशुल्क कमरे खाली हैं.`;
         if (fullness > 75) response += "\n\n⚠️ *सुझाव: लॉकर की उपलब्धता बहुत कम है। भक्तों को सलाह दी जाती है कि वे अपने सामान को सुरक्षित रखने के लिए वैकल्पिक क्लॉक-रूम का उपयोग करें।*";
         else response += "\n\n✅ *सुझाव: लॉकर की पर्याप्त उपलब्धता है। आप सीधे जाकर अपना सामान और मोबाइल फोन जमा कर सकते हैं।*";
      } else {
         response = `Locker facilities and accommodation status at **${t_name}**:\n`;
         response += `🔑 **${label}**: Fullness is currently at **${fullness}%** (${statusPhrase}).\n`;
         response += `🏠 **Dormitory & Accommodation**: **${freeVal}** Free Dormitory beds and **${paidVal}** Paid Rooms are vacant right now.`;
         if (fullness > 75) response += "\n\n⚠️ *Recommendation: Locker occupancy is high. Devotees are advised to utilize secondary cloakrooms or proceed to less crowded sectors to store baggage safely.*";
         else response += "\n\n✅ *Recommendation: Locker availability is good. You can proceed directly to deposit your luggage and mobile phones.*";
      }
      
      return { ok: true, provider: 'local-rule', answer: response };
   }

   // Intent 5: General Hub Info
   if (text.includes('hub') || text.includes('details') || (text.includes('info') && text.includes('temple')) || (text.includes('about') && text.includes('temple'))) {
      const info = temple?.history || temple?.mission_strategy?.best_time_slots || `It is a renowned sacred destination.`;
      return { ok: true, provider: 'local-rule', answer: `${greeting}${t_name} is currently open for devotees. ${info} Please let me know if you need specific details like wait times or prasadam.` };
   }

   return null;
}

// 1. External AI Proxy (Race Mode)
router.post('/chat', async (req, res) => {
   const { prompt, context, history = [], skipLocal = false } = req.body || {};
   const GROQ_KEY = process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY;
   const SAMBA_KEY = process.env.SAMBANOVA_API_KEY || process.env.VITE_SAMBANOVA_API_KEY;
   const OPENAI_KEY = process.env.OPENAI_API_KEY || process.env.VITE_OPENAI_API_KEY;
   const GEMINI_KEY = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;

   if (!prompt) return res.status(400).json({ error: 'Missing prompt' });

   // Check local rule-based match first to prevent LLM latency & credit use
   if (!skipLocal) {
      try {
         const matched = await matchLocalRule(prompt, req.body.sector || 'tirupati');
         if (matched) {
            return res.json(matched);
         }
      } catch (err) {
         console.error('[CHAT] local NLU check error:', err);
      }
   }

   const now = Date.now();
   if (global.__aiCooldown && now - global.__aiCooldown < 2000) {
      return res.status(429).json({ error: 'Grid cooling down... Try again in 2 seconds.' });
   }
   global.__aiCooldown = now;

   if (!prompt) return res.status(400).json({ error: 'Missing prompt' });

   const baseSystemMsg = getSystemPrompt(req.body.sector || 'tirupati', new Date().toISOString());
   const projectKnowledgeContext = buildProjectKnowledgeContext(prompt, { maxSnippets: 6, maxChars: 4000 });
   const mergedRuntimeContext = [context, projectKnowledgeContext].filter(Boolean).join('\n\n');
   const systemMsg = mergedRuntimeContext
      ? `${baseSystemMsg}\n\n${mergedRuntimeContext}\n\nUse the provided context when relevant, and avoid inventing facts.`
      : baseSystemMsg;
   const promises = [];

   // Format conversation history for Llama/OpenAI-style APIs
   const formattedHistory = history.map(h => ({
      role: h.role === 'bot' || h.role === 'assistant' ? 'assistant' : 'user',
      content: h.content
   }));

   // 1. Google Gemini (Preferred when VITE_GEMINI_API_KEY is available)
   if (GEMINI_KEY) {
      // Format history for Gemini (user / model)
      const geminiContents = history.map(h => ({
         role: h.role === 'bot' || h.role === 'assistant' ? 'model' : 'user',
         parts: [{ text: h.content }]
      }));
      geminiContents.push({
         role: 'user',
         parts: [{ text: prompt }]
      });

      promises.push(
         axios.post(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_KEY}`, {
            contents: geminiContents,
            systemInstruction: {
               parts: [{ text: systemMsg }]
            },
            generationConfig: {
               temperature: 0.3
            }
         }, { headers: { 'Content-Type': 'application/json' }, timeout: 15000 })
            .then(resp => ({ provider: 'gemini', ok: true, data: resp.data }))
      );
   }

   // 2. Groq
   if (GROQ_KEY) {
      promises.push(
         axios.post('https://api.groq.com/openai/v1/chat/completions', {
            messages: [{ role: 'system', content: systemMsg }, ...formattedHistory, { role: 'user', content: prompt }],
            model: 'llama-3.3-70b-versatile',
            temperature: 0.3,
            max_tokens: 4096
         }, { headers: { Authorization: `Bearer ${GROQ_KEY}`, 'Content-Type': 'application/json' }, timeout: 10000 })
            .then(resp => ({ provider: 'groq', ok: true, data: resp.data }))
      );
   }

   // 3. SambaNova
   if (SAMBA_KEY) {
      promises.push(
         axios.post('https://api.sambanova.ai/v1/chat/completions', {
            messages: [{ role: 'system', content: systemMsg }, ...formattedHistory, { role: 'user', content: prompt }],
            model: 'Meta-Llama-3.3-70B-Instruct',
            temperature: 0.3,
            max_tokens: 4096
         }, { headers: { Authorization: `Bearer ${SAMBA_KEY}`, 'Content-Type': 'application/json' }, timeout: 15000 })
            .then(resp => ({ provider: 'sambanova', ok: true, data: resp.data }))
      );
   }

   // 4. OpenAI
   if (OPENAI_KEY) {
      promises.push(
         axios.post('https://api.openai.com/v1/chat/completions', {
            model: 'gpt-3.5-turbo',
            messages: [{ role: 'system', content: systemMsg }, ...formattedHistory, { role: 'user', content: prompt }],
            temperature: 0.3,
            max_tokens: 1024
         }, { headers: { Authorization: `Bearer ${OPENAI_KEY}`, 'Content-Type': 'application/json' }, timeout: 15000 })
            .then(resp => ({ provider: 'openai', ok: true, data: resp.data }))
      );
   }

   if (promises.length === 0) {
      return res.status(501).json({ 
         error: 'AI Service Error: Chat Assistant is offline.', 
         detail: 'AI API services (Gemini, Groq, OpenAI) are currently unavailable or unconfigured.', 
         suggest_local: true 
      });
   }

   try {
      const result = await Promise.any(promises);
      return res.json(result);
   } catch (aggregateError) {
      return res.status(501).json({ 
         error: 'AI Service Error: Chat connection timeout.', 
         detail: 'All configured AI models timed out or failed to connect.', 
         suggest_local: true 
      });
   }
});

// 2. Local AI (Rule-Based Oracle)
router.post('/local', async (req, res) => {
   try {
      const { prompt, sector: currentSector = 'tirupati' } = req.body || {};
      if (!prompt) return res.status(400).json({ error: 'Missing prompt' });

      const text = String(prompt).toLowerCase();
      const isTelugu = /[\u0C00-\u0C7F]/.test(text);
      const isHindi = /[\u0900-\u097F]/.test(text);

      const asksProjectFeatures = isProjectDocsQuery(text);

      if (asksProjectFeatures) {
         const structured = buildProjectDocsAnswer(prompt);
         const context = buildProjectKnowledgeContext(prompt, { maxSnippets: 4, maxChars: 1800 });
         const answer = context ? `${structured}\n\n## Source Context\n${context}` : structured;
         return res.json({
            ok: true,
            provider: 'project-feature-summary',
            answer
         });
      }

      const matched = await matchLocalRule(prompt, currentSector);
      if (matched) {
         return res.json(matched);
      }

      // (temple info queries are handled dynamically within matchLocalRule)

      // Default Fallback
      let hubKey = currentSector;
      if (text.includes('tirumala') || text.includes('tirupati')) hubKey = 'tirupati';
      else if (text.includes('kashi') || text.includes('varanasi')) hubKey = 'varanasi';
      else if (text.includes('vijayawada')) hubKey = 'vijayawada';
      else if (text.includes('sabarimala')) hubKey = 'sabarimala';
      else if (text.includes('srisailam')) hubKey = 'srisailam';

      let greeting = "Om Namo Venkatesaya. ";
      if (hubKey === 'sabarimala') greeting = isTelugu ? "స్వామియే శరణం అయ్యప్ప. " : isHindi ? "स्वामीये शरणम अय्यप्पा. " : "Swamiye Saranam Ayyappa. ";
      else if (hubKey === 'varanasi' || hubKey === 'srisailam' || hubKey === 'kedarnath' || hubKey === 'somnath') greeting = isTelugu ? "ఓం నమః శివాయ. " : isHindi ? "ॐ नमः शिवाय. " : "Om Namah Shivaya. ";
      else if (hubKey === 'vijayawada') greeting = isTelugu ? "ఓం దుం దుర్గాయై నమః. " : isHindi ? "ॐ दुं दुर्गायै नमः. " : "Om Dum Durgayei Namaha. ";
      else if (hubKey === 'badrinath' || hubKey === 'simhachalam') greeting = isTelugu ? "ఓం నమో నారాయణాయ. " : isHindi ? "ॐ नमो नारायणाय. " : "Om Namo Narayana. ";
      else if (hubKey === 'puri') greeting = isTelugu ? "జై జగన్నాథ్. " : isHindi ? "जय जगन्नाथ. " : "Jai Jagannath. ";
      else if (hubKey === 'annavaram') greeting = isTelugu ? "ఓం నమో భగవతే వాసుదేవాయ. " : isHindi ? "ॐ नमो भगवते वासुदेवाय. " : "Om Namo Bhagavate Vasudevaya. ";
      else if (hubKey === 'madurai_meenakshi') greeting = isTelugu ? "ఓం దేవి మీనాక్షియై నమః. " : isHindi ? "ॐ देवी मीनाक्ष्यै नमः. " : "Om Devi Meenakshiyai Namaha. ";
      else {
         if (isTelugu) greeting = "ఓం నమో వేంకటేశాయ. ";
         if (isHindi) greeting = "ॐ नमो वेंकटेशाय. ";
      }

      let templeName = "the temple";
      try {
         const data = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'templeKnowledge.json'), 'utf8'));
         const tk = data.templeKnowledge || [];
         const t = tk.find(templeObj => templeObj.id && templeObj.id.toLowerCase().includes(hubKey)) || tk[0];
         if (t) templeName = t.name;
      } catch (e) { }

      return res.json({
         ok: true,
         provider: 'local-rule',
         answer: `${greeting} I am the local Mission Oracle for ${templeName}. I can help you with live weather, panchangam, prasadam info, maps, and routing. Ask me anything!`
      });

   } catch (e) {
      return res.status(500).json({ error: 'Local AI failed', detail: e.message });
   }
});

// 3. Voice/QA Wrapper
router.post('/voice', async (req, res) => {
   const { text, sector } = req.body;
   try {
      // Fast local lookup: if voice text asks for timings of a temple, return that immediately
      const q = String(text || '').toLowerCase();
      if (q && (q.includes('darshan') || q.includes('timing') || q.includes('timings') || q.includes('wait'))) {
         // reuse find-temple-timings logic synchronously
         try {
            const tkRaw = fs.readFileSync(path.join(__dirname, '..', 'data', 'templeKnowledge.json'), 'utf8');
            const tkJson = JSON.parse(tkRaw);
            const entries = Array.isArray(tkJson) ? tkJson : (tkJson.templeKnowledge || []);
            const scored = entries.map(e => {
               const name = (e.name || '').toLowerCase();
               const id = (e.id || '').toLowerCase();
               let score = 0;
               if (q.includes(name)) score += 100;
               if (q.includes(id)) score += 80;
               const words = name.split(/\s+/).filter(Boolean);
               for (const w of words) if (w.length > 3 && q.includes(w)) score += 10;
               return { entry: e, score };
            }).filter(s => s.score > 0).sort((a,b)=>b.score-a.score);

            if (scored.length > 0) {
               const e = scored[0].entry;
               return res.json({ ok: true, provider: 'local-voice-templing', matches: [{ id: e.id, name: e.name, timings: e.darshan_details && e.darshan_details.timings, darshan_types: e.darshan_details && e.darshan_details.darshan_types }] });
            }
         } catch (e) { /* fallthrough to local NLU */ }
      }

      const PORT = process.env.PORT || 5000;
      const base = `http://localhost:${PORT}`;
      const r = await axios.post(`${base}/api/ai/local`, { prompt: text, sector }, { timeout: 8000 });
      res.json(r.data);
   } catch (e) {
      res.status(500).json({ error: 'Voice AI Error' });
   }
});

// 4. POI Recommendations
router.get('/recommend-pois', (req, res) => {
   try {
      const sector = (req.query.sector || 'tirupati').toLowerCase();
      const templeKnowledge = require('../data/templeKnowledge.json');
      const entries = Array.isArray(templeKnowledge) ? templeKnowledge : (templeKnowledge.templeKnowledge || []);
      const base = entries.find(e => (e.id || '').toLowerCase().includes(sector)) || entries[0] || {};
      const pois = (base.pois && base.pois.slice(0, 6)) || [
         { id: 'g1', name: base.name || 'Main Shrine', coords: base.coordinates || [13.6833, 79.3474], reason: 'Highly recommended' }
      ];
      return res.json({ ok: true, pois });
   } catch (e) { return res.status(500).json({ ok: false }); }
});

// 5. Grid Heatmap
router.get('/heatmap', (req, res) => {
   try {
      const sector = (req.query.sector || 'tirupati').toLowerCase();
      const center = [13.6833, 79.3474];
      const points = Array.from({ length: 12 }).map((_, i) => ({ lat: center[0] + (Math.random() - 0.5) * 0.02, lng: center[1] + (Math.random() - 0.5) * 0.02, intensity: Math.round(50 + Math.random() * 50) }));
      return res.json({ ok: true, sector, points });
   } catch (e) { return res.status(500).json({ ok: false }); }
});

// 5b. Return darshan timings for all hubs
router.get('/all-darshan-timings', (req, res) => {
   try {
      const tkRaw = fs.readFileSync(path.join(__dirname, '..', 'data', 'templeKnowledge.json'), 'utf8');
      const tkJson = JSON.parse(tkRaw);
      let entries = Array.isArray(tkJson) ? tkJson : (tkJson.templeKnowledge || []);

      // If the user explicitly mentions a known hub (e.g., tirupati, tirumala), prefer/filter to that hub
      const HUB_TOKENS = ['tirupati','tirumala','vijayawada','sabarimala','srisailam','madurai','varanasi','kashi','puri','badrinath','kedarnath','badrinath','somnath','annavaram'];
      let explicitHub = null;
      for (const tk of HUB_TOKENS) {
         if (text.includes(tk)) { explicitHub = tk; break; }
      }
      if (explicitHub) {
         const filtered = entries.filter(e => {
            const id = String(e.id || '').toLowerCase();
            const name = String(e.name || '').toLowerCase();
            const aliases = (e.aliases || []).map(a=>String(a||'').toLowerCase());
            return id.includes(explicitHub) || name.includes(explicitHub) || aliases.some(a=>a.includes(explicitHub));
         });
         if (filtered.length > 0) entries = filtered;
      }
      const out = entries.map(e => ({
         id: e.id || (e.name || '').toLowerCase().replace(/\s+/g,'_'),
         name: e.name || 'Unknown',
         timings: (e.darshan_details && e.darshan_details.timings) || (e.mission_strategy && e.mission_strategy.best_time_slots) || null,
         typical_wait: (e.mission_strategy && e.mission_strategy.wait_estimation) || (e.darshan_details && e.darshan_details.darshan_types && e.darshan_details.darshan_types.map(dt=>`${dt.type}: ${dt.wait || ''}`).join('; ')) || null,
         daily_schedule: e.daily_schedule || null
      }));
      return res.json({ ok: true, count: out.length, data: out });
   } catch (e) {
      console.error('/all-darshan-timings error', e.message);
      return res.status(500).json({ ok: false, error: e.message });
   }
});

// Cache inspection and injection API
router.get('/cache', async (req, res) => {
   try {
      const q = String(req.query.q || '').trim().toLowerCase();
      if (!q) return res.status(400).json({ ok: false, error: 'missing_query' });
      const r = await db.query('SELECT query_text, normalized_text, response, source, hit_count, created_at, last_hit FROM query_cache WHERE normalized_text = $1 LIMIT 1', [q]);
      if (!r.rows.length) return res.json({ ok: true, found: false });
      return res.json({ ok: true, found: true, entry: r.rows[0] });
   } catch (e) { return res.status(500).json({ ok: false, error: e.message }); }
});

// Inject or update cache entry
router.post('/cache', express.json(), async (req, res) => {
   try {
      const { query, normalized, response, source = 'injected' } = req.body || {};
      if (!query || !response) return res.status(400).json({ ok: false, error: 'missing_fields' });
      const norm = (normalized || String(query)).toLowerCase().replace(/\s+/g,' ').trim();
      await db.query('INSERT INTO query_cache (query_text, normalized_text, response, source) VALUES ($1,$2,$3,$4) ON CONFLICT (normalized_text) DO UPDATE SET response=EXCLUDED.response, source=EXCLUDED.source, last_hit=now(), hit_count = query_cache.hit_count + 1', [query, norm, JSON.stringify(response), source]);
      return res.json({ ok: true });
   } catch (e) { return res.status(500).json({ ok: false, error: e.message }); }
});

// POST: find temple timings by free-text (name or location)
router.post('/find-temple-timings', async (req, res) => {
   try {
      const text = String((req.body && req.body.text) || req.query.text || '').toLowerCase().trim();
      if (!text) return res.status(400).json({ ok: false, error: 'missing_text' });

      // Normalize for cache key
      const normalized = text.replace(/\s+/g, ' ').trim();
      // detect explicit hub token early so we can decide whether to honor cache
      const HUB_TOKENS = ['tirupati','tirumala','vijayawada','sabarimala','srisailam','madurai','varanasi','kashi','puri','badrinath','kedarnath','somnath','annavaram'];
      let explicitHubCheck = null;
      for (const tk of HUB_TOKENS) { if (text.includes(tk)) { explicitHubCheck = tk; break; } }
      try {
         const cached = await db.query('SELECT response FROM query_cache WHERE normalized_text = $1 LIMIT 1', [normalized]);
         if (cached && cached.rows && cached.rows.length > 0) {
            // if explicit hub mentioned, validate cached top result matches that hub; otherwise ignore cache
            if (explicitHubCheck) {
               try {
                  const cachedResp = cached.rows[0].response;
                  const first = Array.isArray(cachedResp) ? cachedResp[0] : (cachedResp && cachedResp[0]);
                  const fname = first && ((first.id||'') + ' ' + (first.name||'')).toLowerCase();
                  if (fname && fname.includes(explicitHubCheck)) {
                     return res.json({ ok: true, matches: cachedResp, cached: true });
                  }
                  // else fall through to recompute
               } catch (e) { /* if cache parse fails, recompute */ }
            } else {
                  return res.json({ ok: true, matches: cached.rows[0].response, cached: true });
            }
         }
      } catch (e) { /* ignore cache errors */ }

         // If explicit hub requested and a cached entry existed but didn't match, remove it to force recompute
         if (explicitHubCheck) {
            try {
               await db.query('DELETE FROM query_cache WHERE normalized_text = $1', [normalized]);
            } catch (e) { /* ignore deletion errors */ }
         }

      const tkRaw = fs.readFileSync(path.join(__dirname, '..', 'data', 'templeKnowledge.json'), 'utf8');
      const tkJson = JSON.parse(tkRaw);
      let entries = Array.isArray(tkJson) ? tkJson : (tkJson.templeKnowledge || []);
      // If explicit hub token present, prefer entries matching that hub
      if (explicitHubCheck) {
         const filtered = entries.filter(e => {
            const id = String(e.id || '').toLowerCase();
            const name = String(e.name || '').toLowerCase();
            const aliases = (e.aliases || []).map(a=>String(a||'').toLowerCase());
            return id.includes(explicitHubCheck) || name.includes(explicitHubCheck) || aliases.some(a=>a.includes(explicitHubCheck));
         });
         if (filtered.length > 0) entries = filtered;
      }

      // Deterministic shortcut: if user explicitly asked for Tirupati, return Tirupati first
      if (text.includes('tirupati') || text.includes('tirumala')) {
         const tir = (Array.isArray(tkJson) ? tkJson : (tkJson.templeKnowledge || [])).find(e => String(e.id||'').toLowerCase().includes('tirupati'));
         if (tir) {
            const out = [{ id: tir.id, name: tir.name, coordinates: tir.coordinates || null, timings: tir.darshan_details && tir.darshan_details.timings || null, darshan_types: tir.darshan_details && tir.darshan_details.darshan_types || null, mission_strategy: tir.mission_strategy || null, daily_schedule: tir.daily_schedule || null }];
            try { await db.query('INSERT INTO query_cache (query_text, normalized_text, response, source) VALUES ($1,$2,$3,$4) ON CONFLICT (normalized_text) DO UPDATE SET response=EXCLUDED.response, last_hit=now(), hit_count = query_cache.hit_count + 1', [text, normalized, JSON.stringify(out), 'find-temple-shortcut']); } catch (e) {}
            return res.json({ ok: true, matches: out });
         }
      }
      // Helper: Levenshtein distance for fuzzy matching
      function levenshtein(a, b) {
         if (!a || !b) return Math.max(a ? a.length : 0, b ? b.length : 0);
         const m = a.length, n = b.length;
         const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
         for (let i = 0; i <= m; i++) dp[i][0] = i;
         for (let j = 0; j <= n; j++) dp[0][j] = j;
         for (let i = 1; i <= m; i++) {
            for (let j = 1; j <= n; j++) {
               const cost = a[i-1] === b[j-1] ? 0 : 1;
               dp[i][j] = Math.min(dp[i-1][j] + 1, dp[i][j-1] + 1, dp[i-1][j-1] + cost);
            }
         }
         return dp[m][n];
      }

      // Score entries by combination of exact matches, token overlap and fuzzy similarity
         const scored = entries.map(e => {
         const name = (e.name || '').toLowerCase();
         const id = (e.id || '').toLowerCase();
         const aliases = (e.aliases || []).map(a => String(a||'').toLowerCase()).filter(Boolean);
         let score = 0;

         // exact contains
             if (name && text.includes(name)) score += 300;
         if (id && text.includes(id)) score += 150;
         for (const a of aliases) if (text.includes(a)) score += 120;

            // strong boost if explicit hub matched exact id/name
            if (explicitHubCheck && (id.includes(explicitHubCheck) || name.includes(explicitHubCheck) || aliases.some(a=>a.includes(explicitHubCheck)))) score += 200;

         // token overlap
         const nameTokens = name.split(/\W+/).filter(Boolean);
         for (const tkn of nameTokens) if (tkn.length > 2 && text.includes(tkn)) score += 8;

         // fuzzy similarity (normalized)
         const maxLen = Math.max(name.length, text.length) || 1;
         const dist = levenshtein(name, text);
         const sim = Math.max(0, 1 - (dist / maxLen));
         score += Math.round(sim * 100);

         return { entry: e, score };
      }).filter(s => s.score > 0).sort((a,b) => b.score - a.score);

         console.log('[FIND-TIMINGS] scored top:', scored.slice(0,6).map(s=>({id: s.entry.id, name: s.entry.name, score: s.score})));

      if (scored.length === 0) {
         // persist empty result to cache to avoid repeated work
         try { await db.query('INSERT INTO query_cache (query_text, normalized_text, response, source) VALUES ($1,$2,$3,$4) ON CONFLICT (normalized_text) DO UPDATE SET response=EXCLUDED.response, last_hit=now(), hit_count = query_cache.hit_count + 1', [text, normalized, JSON.stringify([]), 'find-temple']); } catch (e) {}
         return res.json({ ok: true, matches: [] });
      }

      // If explicit hub requested, prefer only entries that explicitly match that hub token
      let finalScored = scored;
      if (explicitHubCheck) {
         const explicitMatches = scored.filter(s => {
            const name = (s.entry.name || '').toLowerCase();
            const id = (s.entry.id || '').toLowerCase();
            const aliases = (s.entry.aliases || []).map(a => String(a||'').toLowerCase());
            return id.includes(explicitHubCheck) || name.includes(explicitHubCheck) || aliases.some(a=>a.includes(explicitHubCheck));
         });
         if (explicitMatches.length > 0) finalScored = explicitMatches;
      }

      const matches = finalScored.slice(0, 5).map(s => {
         const e = s.entry;
         return {
            id: e.id || null,
            name: e.name || null,
            coordinates: e.coordinates || null,
            timings: (e.darshan_details && e.darshan_details.timings) || null,
            darshan_types: (e.darshan_details && e.darshan_details.darshan_types) || null,
            mission_strategy: e.mission_strategy || null,
            daily_schedule: e.daily_schedule || null
         };
      });

      // reorder matches: prefer items whose id/name contains query tokens (improves exact-hit priority)
      const tokens = (text || '').split(/\W+/).filter(t => t && t.length > 1);
      const scoreByToken = (m) => {
         const name = (m.name||'').toLowerCase();
         const id = (m.id||'').toLowerCase();
         for (const tk of tokens) {
            if (!tk) continue;
            if (id.includes(tk) || name.includes(tk)) return 1;
         }
         return 0;
      };
      matches.sort((a,b) => scoreByToken(b) - scoreByToken(a));

      // persist to cache
      try {
         await db.query('INSERT INTO query_cache (query_text, normalized_text, response, source) VALUES ($1,$2,$3,$4) ON CONFLICT (normalized_text) DO UPDATE SET response=EXCLUDED.response, last_hit=now(), hit_count = query_cache.hit_count + 1', [text, normalized, JSON.stringify(matches), 'find-temple']);
      } catch (e) { console.error('cache save failed', e.message); }

      return res.json({ ok: true, matches });
   } catch (e) {
      console.error('/find-temple-timings error', e.message);
      return res.status(500).json({ ok: false, error: e.message });
   }
});

// GET: RAG-based timings search (requires prebuilt embeddings at server/data/darshan_embeddings.json)
router.get('/rag-timings', async (req, res) => {
   try {
      const q = String(req.query.q || req.query.query || '').trim();
      if (!q) return res.status(400).json({ ok: false, error: 'missing_query' });

      const embPath = path.join(__dirname, '..', 'data', 'darshan_embeddings.json');
      if (!fs.existsSync(embPath)) return res.status(501).json({ ok: false, error: 'embeddings_not_built' });
      const raw = fs.readFileSync(embPath, 'utf8');
      const json = JSON.parse(raw);
      const embeddings = json.embeddings || json.corpus || [];

      // If embeddings were not produced, return simple text matches
      if (!embeddings || embeddings.length === 0) {
         const simple = (json.corpus || []).filter(c => (c.name||'').toLowerCase().includes(q.toLowerCase()) || (c.text||'').toLowerCase().includes(q.toLowerCase())).slice(0,5);
         // cache simple result
         try { await db.query('INSERT INTO query_cache (query_text, normalized_text, response, source) VALUES ($1,$2,$3,$4) ON CONFLICT (normalized_text) DO UPDATE SET response=EXCLUDED.response, last_hit=now(), hit_count = query_cache.hit_count + 1', [q, q, JSON.stringify(simple), 'rag-simple']); } catch(e){}
         return res.json({ ok: true, provider: 'simple', matches: simple });
      }

      // Build a query embedding if OPENAI key present
      const OPENAI_KEY = process.env.OPENAI_API_KEY || process.env.VITE_OPENAI_API_KEY;
      if (!OPENAI_KEY) return res.status(501).json({ ok: false, error: 'openai_key_required' });

      // synchronous call to OpenAI embeddings (simple)
      axios.post('https://api.openai.com/v1/embeddings', { model: 'text-embedding-3-small', input: q }, { headers: { Authorization: `Bearer ${OPENAI_KEY}` } })
         .then(resp => {
            const qemb = resp.data.data[0].embedding;
            function dot(a,b){ let s=0; for(let i=0;i<a.length;i++) s+= (a[i]||0)*(b[i]||0); return s; }
            function norm(v){ return Math.sqrt(v.reduce((s,x)=>s+(x||0)*(x||0),0)); }
            const qn = norm(qemb) || 1;
            const scored = embeddings.map(e => {
               const emb = e.embedding || e.vector || null;
               const sim = emb ? (dot(qemb, emb) / (qn * (norm(emb)||1))) : 0;
               return { entry: e, score: sim };
            }).sort((a,b)=>b.score-a.score).slice(0,6);
            const matches = scored.map(s => ({ id: s.entry.id, name: s.entry.name, score: s.score, text: s.entry.text }));
            res.json({ ok: true, provider: 'openai-emb', matches });
         }).catch(err => {
            console.error('[RAG] embedding query failed', err.message || err);
            res.status(500).json({ ok: false, error: err.message || 'embedding_failed' });
         });

   } catch (e) { console.error('/rag-timings error', e.message); return res.status(500).json({ ok: false, error: e.message }); }
});

// Devotee-focused AI utilities: quick guide, itinerary, prayer, panchangam, facility finder
async function callLLM(messages, max_tokens = 800) {
   const GEMINI_KEY = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
   const GROQ_KEY = process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY;
   const SAMBA_KEY = process.env.SAMBANOVA_API_KEY || process.env.VITE_SAMBANOVA_API_KEY;
   const OPENAI_KEY = process.env.OPENAI_API_KEY || process.env.VITE_OPENAI_API_KEY;

   // Priority: Gemini -> Groq -> SambaNova -> OpenAI
   if (GEMINI_KEY) {
      try {
         const systemMsg = messages.find(m => m.role === 'system')?.content || '';
         const userMsg = messages[messages.length - 1]?.content || '';
         const resp = await axios.post(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_KEY}`, {
            contents: [{ role: 'user', parts: [{ text: userMsg }] }],
            systemInstruction: {
               parts: [{ text: systemMsg }]
            },
            generationConfig: {
               temperature: 0.3
            }
         }, { headers: { 'Content-Type': 'application/json' }, timeout: 20000 });
         const text = resp.data.candidates && resp.data.candidates[0]?.content?.parts?.[0]?.text;
         return { provider: 'gemini', ok: true, text, raw: resp.data };
      } catch (e) { console.warn('[callLLM] Gemini failed', e.message); }
   }

   if (GROQ_KEY) {
      try {
         const resp = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
            model: 'llama-3.3-70b-versatile',
            messages,
            max_tokens,
            temperature: 0.3
         }, { headers: { Authorization: `Bearer ${GROQ_KEY}`, 'Content-Type': 'application/json' }, timeout: 20000 });
         const data = resp.data;
         const text = data.choices && data.choices[0] && (data.choices[0].message?.content || data.choices[0].text);
         return { provider: 'groq', ok: true, text, raw: data };
      } catch (e) { console.warn('[callLLM] Groq failed', e.message); }
   }

   if (SAMBA_KEY) {
      try {
         const resp = await axios.post('https://api.sambanova.ai/v1/chat/completions', {
            model: 'Meta-Llama-3.3-70B-Instruct',
            messages,
            max_tokens,
            temperature: 0.3
         }, { headers: { Authorization: `Bearer ${SAMBA_KEY}`, 'Content-Type': 'application/json' }, timeout: 20000 });
         const data = resp.data;
         const text = data.choices && data.choices[0] && (data.choices[0].message?.content || data.choices[0].text);
         return { provider: 'sambanova', ok: true, text, raw: data };
      } catch (e) { console.warn('[callLLM] SambaNova failed', e.message); }
   }

   if (OPENAI_KEY) {
      try {
         const resp = await axios.post('https://api.openai.com/v1/chat/completions', {
            model: 'gpt-3.5-turbo',
            messages,
            max_tokens,
            temperature: 0.3
         }, { headers: { Authorization: `Bearer ${OPENAI_KEY}`, 'Content-Type': 'application/json' }, timeout: 20000 });
         const data = resp.data;
         const text = data.choices && data.choices[0] && (data.choices[0].message?.content || data.choices[0].text);
         return { provider: 'openai', ok: true, text, raw: data };
      } catch (e) { console.warn('[callLLM] OpenAI failed', e.message); }
   }

   return { ok: false, error: 'no_llm_available' };
}

router.post('/devotee', async (req, res) => {
   try {
      const { feature, input = {}, sector = 'tirupati', lang = 'en' } = req.body || {};
      if (!feature) return res.status(400).json({ ok: false, error: 'missing_feature' });

      const systemMsg = getSystemPrompt(sector, new Date().toISOString());
      let userPrompt = '';

      switch ((feature || '').toLowerCase()) {
         case 'quick_guide':
            userPrompt = `You are a helpful devotional assistant. Produce a concise quick guide for devotees in ${lang} covering: short welcome, 3-5 common prayers/mantras (with transliteration), step-by-step how-to for darshan/arti, and brief safety/etiquette tips. Keep each section short and scannable. Output as JSON: {welcome, mantras: [{name, text, transliteration}], ritual_steps: [..], tips: [..]}`;
            break;
         case 'personal_itinerary':
            userPrompt = `You are a travel and pilgrimage assistant. Given this input: ${JSON.stringify(input)} produce a friendly day-by-day itinerary optimized for devotees. Include suggested times for darshan, approximate visit durations, travel times, and safety notes. Return JSON: {summary, days:[{day, suggestions:[{time, activity, notes}]}]}`;
            break;
         case 'prayer_generator':
            userPrompt = `Generate a short personalized prayer for a devotee. Input: ${JSON.stringify(input)}. Provide 3 variants: short (1-2 lines), medium (4-6 lines), long (para). Return JSON: {short, medium, long}`;
            break;
         case 'panchangam':
            userPrompt = `Provide today's Panchangam summary for location: ${input.location || sector}. If exact astronomical data unavailable, provide typical guidance and a concise explanation of tithi, muhurta, and rahu kalam. Return JSON: {tithi, muhurta, rahu_kalam, notes}`;
            break;
         case 'facility_finder':
            userPrompt = `You are a local assistant. Given coordinates or place: ${JSON.stringify(input)} find likely nearby facilities useful for devotees (prasadam, lodging, cloakrooms, toilets). Provide 5 concise recommendations with reasons and approximate distance if location provided. Return JSON: {facilities:[{name, type, reason, approx_distance}]}`;
            break;
         default:
            return res.status(400).json({ ok: false, error: 'unknown_feature' });
      }

      const messages = [{ role: 'system', content: systemMsg }, { role: 'user', content: userPrompt }];
      const result = await callLLM(messages, 800);
      if (!result.ok) return res.status(503).json({ ok: false, error: 'llm_unavailable' });

      // Try parse JSON from LLM, stripping code fences and extracting JSON blob
      function safeParseJSON(text) {
         if (!text || typeof text !== 'string') return null;
         // remove triple backticks and surrounding markdown
         let t = text.trim();
         // remove ```lang
         t = t.replace(/^```[a-zA-Z0-9-_]*\n?/, '').replace(/\n?```$/,'').trim();
         // attempt direct parse
         try { return JSON.parse(t); } catch (e) { }
         // attempt to find first { and last }
         const first = t.indexOf('{');
         const last = t.lastIndexOf('}');
         if (first !== -1 && last !== -1 && last > first) {
            const sub = t.substring(first, last+1);
            try { return JSON.parse(sub); } catch (e) { }
         }
         // attempt array JSON
         const firstA = t.indexOf('[');
         const lastA = t.lastIndexOf(']');
         if (firstA !== -1 && lastA !== -1 && lastA > firstA) {
            const sub = t.substring(firstA, lastA+1);
            try { return JSON.parse(sub); } catch (e) { }
         }
         return null;
      }

      const parsed = safeParseJSON(result.text);
      return res.json({ ok: true, provider: result.provider, text: result.text, parsed });
   } catch (e) {
      console.error('/api/ai/devotee error', e.message);
      res.status(500).json({ ok: false, error: 'internal', message: e.message });
   }
});

// 6. Route Planner
router.post('/plan-route', (req, res) => {
   try {
      const { stops = [] } = req.body || {};
      const route = stops.map((s, i) => ({ id: s.id || `s${i}`, name: s.name || `Stop ${i + 1}`, coords: s.coords || [13.68 + i * 0.001, 79.34 + i * 0.001], eta_minutes: (i + 1) * 12 }));
      return res.json({ ok: true, route, total_eta_minutes: route.reduce((a, b) => a + (b.eta_minutes || 0), 0) });
   } catch (e) { return res.status(500).json({ ok: false }); }
});

// 7. Booking Autofill
router.post('/booking-autofill', (req, res) => {
   try {
      const payload = req.body || {};
      const suggestion = {
         suggested_name: payload.name || 'Guest Pilgrim',
         suggested_date: payload.date || new Date().toISOString().slice(0, 10),
         booking_link: 'https://example.com/booking?s=tirupati'
      };
      return res.json({ ok: true, suggestion });
   } catch (e) { return res.status(500).json({ ok: false }); }
});

// 8. Booking Helper (GET or POST)
router.all('/booking-helper', (req, res) => {
   try {
      const sector = (req.method === 'POST' ? (req.body && req.body.sector) : req.query && req.query.sector) || 'tirupati';
      const poi = (req.method === 'POST' ? (req.body && req.body.poi) : req.query && req.query.poi) || null;
      const templeKnowledge = require('../data/templeKnowledge.json');
      const entries = Array.isArray(templeKnowledge) ? templeKnowledge : (templeKnowledge.templeKnowledge || []);
      const base = entries.find(e => (e.id || '').toLowerCase().includes((sector || '').toLowerCase())) || entries[0] || {};

      const booking = base.booking_chaos_fix || null;
      // If a POI is provided, include it in a friendly message
      if (poi && !booking) {
         return res.json({ ok: true, booking: null, message: `No booking flow found for POI ${poi} in ${base.name || sector}` });
      }

      return res.json({ ok: true, booking });
   } catch (e) { return res.status(500).json({ ok: false, error: e.message }); }
});

// 9. Darshan Advice
router.get('/darshan-advice', (req, res) => {
   try {
      const sector = (req.query && req.query.sector) || 'tirupati';
      const templeKnowledge = require('../data/templeKnowledge.json');
      const entries = Array.isArray(templeKnowledge) ? templeKnowledge : (templeKnowledge.templeKnowledge || []);
      const base = entries.find(e => (e.id || '').toLowerCase().includes((sector || '').toLowerCase())) || entries[0] || {};

      const d = base.darshan_details || {};
      const strategy = base.mission_strategy || {};
      const adviceParts = [];
      if (d.timings) adviceParts.push(`Timings: ${d.timings}`);
      if (d.darshan_types) adviceParts.push(`Darshan types: ${d.darshan_types.map(t => t.type + (t.wait ? ` (${t.wait})` : '')).slice(0,3).join(', ')}`);
      if (strategy.best_time_slots) adviceParts.push(`Best time: ${strategy.best_time_slots}`);
      if (strategy.wait_estimation) adviceParts.push(`Typical wait: ${strategy.wait_estimation}`);

      const adviceText = adviceParts.join('\n');

      const result = { ok: true, provider: 'local-guidance', advice: adviceText || `No specific darshan advice for ${base.name || sector}.` };
      if (base.booking_chaos_fix) result.booking = base.booking_chaos_fix;

      return res.json(result);
   } catch (e) { return res.status(500).json({ ok: false, error: e.message }); }
});

// 10. AI Smart Form (Fill Type) - Extraction Engine
router.post('/smart-fill', async (req, res) => {
   const { prompt, sector = 'tirupati' } = req.body || {};
   const GROQ_KEY = process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY;
   const SAMBA_KEY = process.env.SAMBANOVA_API_KEY || process.env.VITE_SAMBANOVA_API_KEY;
   
   if (!prompt) return res.status(400).json({ error: 'Missing prompt' });

   const systemMsg = `
   You are a "Pilgrimage Data Extractor". Your goal is to parse natural language requests into a structured pilgrimage plan.
   Extract the following fields in JSON format:
   {
      "hub": "string (e.g., Tirupati, Sabarimala, etc.)",
      "pilgrims_count": "number (default 1)",
      "travel_date": "string (YYYY-MM-DD)",
      "services": ["list of strings (darshan, accommodation, prasadam, seva)"],
      "special_requests": "string",
      "confidence": "number (0-1)"
   }
   If the user doesn't specify a field, use null or a sensible default.
   Return ONLY the JSON.
   `;

   const promises = [];

   if (GROQ_KEY) {
      promises.push(
         axios.post('https://api.groq.com/openai/v1/chat/completions', {
            messages: [{ role: 'system', content: systemMsg }, { role: 'user', content: prompt }],
            model: 'llama-3.3-70b-versatile',
            temperature: 0.1,
            response_format: { type: "json_object" }
         }, { headers: { Authorization: `Bearer ${GROQ_KEY}`, 'Content-Type': 'application/json' }, timeout: 10000 })
            .then(resp => JSON.parse(resp.data.choices[0].message.content))
      );
   }

   if (SAMBA_KEY) {
      promises.push(
         axios.post('https://api.sambanova.ai/v1/chat/completions', {
            messages: [{ role: 'system', content: systemMsg }, { role: 'user', content: prompt }],
            model: 'Meta-Llama-3.3-70B-Instruct',
            temperature: 0.1,
         }, { headers: { Authorization: `Bearer ${SAMBA_KEY}`, 'Content-Type': 'application/json' }, timeout: 15000 })
            .then(resp => {
               const content = resp.data.choices[0].message.content;
               // Extract JSON from potential markdown blocks
               const jsonMatch = content.match(/\{[\s\S]*\}/);
               let jsonStr = jsonMatch ? jsonMatch[0] : content;
               jsonStr = jsonStr.replace(/(?<=:\s*")([^"\\]|\\.)*?(?=")/g, match => match.replace(/\n/g, '\\n'));
               return JSON.parse(jsonStr);
            })
      );
   }

   try {
      let result;
      if (promises.length > 0) {
         try {
            result = await Promise.any(promises);
         } catch (e) {
            console.error('[SMART-FILL PROVIDER FAILURE]', e.message);
            throw e;
         }
      } else {
         throw new Error('No AI providers configured');
      }
      res.json({ ok: true, data: result });
   } catch (e) {
      console.error('[SMART-FILL ERROR]', e.message);
      // Rule-based fallback
      const text = prompt.toLowerCase();
      const result = {
         hub: text.includes('tirupati') ? 'Tirupati' : text.includes('sabarimala') ? 'Sabarimala' : sector,
         pilgrims_count: parseInt((text.match(/\d+/) || [1])[0]),
         travel_date: new Date().toISOString().split('T')[0],
         services: ['darshan'],
         confidence: 0.3,
         fallback: true
      };
      res.json({ ok: true, data: result });
   }
});

// 11. AI Pilgrim Planner - Itinerary Generator
router.post('/generate-itinerary', async (req, res) => {
   const { hub, pilgrims_count, travel_date, services = ['darshan'] } = req.body || {};
   const GROQ_KEY = process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY;
   const SAMBA_KEY = process.env.SAMBANOVA_API_KEY || process.env.VITE_SAMBANOVA_API_KEY;

   const systemMsg = `
   You are the "Sacred Journey Architect". Generate a detailed 1-day itinerary for a pilgrimage to ${hub}.
   Output JSON format:
   {
      "itinerary": [
         { "time": "06:00 AM", "activity": "Arrival at Base", "desc": "Reach ${hub} base camp / station.", "icon": "MapPin" },
         { "time": "08:00 AM", "activity": "Queue Entry", "desc": "Join the ${services.join(', ')} queue.", "icon": "Clock" },
         ...
      ],
      "pro_tips": ["list of strings"],
      "essential_items": ["list of strings"]
   }
   Use ${pilgrims_count} people as the group size. Date: ${travel_date}.
   Be realistic about wait times (4-8 hours for popular hubs).
   Return ONLY the JSON.
   `;

   const providers = [];
   if (SAMBA_KEY) {
      providers.push(
         axios.post('https://api.sambanova.ai/v1/chat/completions', {
            messages: [{ role: 'system', content: systemMsg }],
            model: 'Meta-Llama-3.3-70B-Instruct',
            temperature: 0.2
         }, { headers: { Authorization: `Bearer ${SAMBA_KEY}` }, timeout: 15000 })
            .then(r => {
               const c = r.data.choices[0].message.content;
               const m = c.match(/\{[\s\S]*\}/);
               return JSON.parse(m ? m[0] : c);
            })
      );
   }
   if (GROQ_KEY) {
      providers.push(
         axios.post('https://api.groq.com/openai/v1/chat/completions', {
            messages: [{ role: 'system', content: systemMsg }],
            model: 'llama-3.3-70b-versatile',
            temperature: 0.2
         }, { headers: { Authorization: `Bearer ${GROQ_KEY}` }, timeout: 15000 })
            .then(r => {
               const c = r.data.choices[0].message.content;
               const m = c.match(/\{[\s\S]*\}/);
               return JSON.parse(m ? m[0] : c);
            })
      );
   }

   try {
      let result;
      if (providers.length > 0) {
         result = await Promise.any(providers);
      } else {
         // Minimal fallback
         result = {
            itinerary: [
               { time: "06:00 AM", activity: "Arrival", desc: "Arrive at the sacred hub.", icon: "MapPin" },
               { time: "09:00 AM", activity: "Darshan Queue", desc: "Enter the main darshan line.", icon: "Clock" },
               { time: "02:00 PM", activity: "Prasadam", desc: "Collect sacred food.", icon: "Utensils" }
            ],
            pro_tips: ["Stay hydrated", "Follow queue rules"],
            essential_items: ["ID Proof", "Comfortable clothes"]
         };
      }
      res.json({ ok: true, data: result });
      const db = require('../db');
      db.query('INSERT INTO itineraries (hub_name, plan_data) VALUES ($1, $2)', [hub, JSON.stringify(result)])
        .catch(e => console.warn('[DB] Itinerary save failed:', e.message));
   } catch (e) {
      console.error('[ITINERARY ERROR]', e.message);
      res.status(500).json({ ok: false, error: e.message });
   }
});

// 12. AI Sacred Memories - Poetic Reflection Generator
router.post('/generate-memory', async (req, res) => {
   const { experience, hub = 'temple', lang = 'Sanskrit', tone = 'Devotional', deity = 'Lord Venkateswara', length = 'Medium' } = req.body || {};
   const GROQ_KEY = process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY;
   const SAMBA_KEY = process.env.SAMBANOVA_API_KEY || process.env.VITE_SAMBANOVA_API_KEY;

   const systemMsg = `
   You are a "Sacred Poet". Generate a custom, spiritually elevating ${length} prayer / arti dedicated to ${deity}.
   User Experience context: "${experience}"
   
   CRITICAL INSTRUCTION: You MUST write the prayer in the following language: ${lang}
   Style: ${tone}, soulful, peaceful, and traditionally Indian (Vedic/Spiritual tone).
   Include transliteration and meaning if the language is not English.
   
   CRITICAL FORMATTING INSTRUCTION: 
   - Return valid JSON ONLY.
   - Do NOT use raw newlines inside the JSON string value. Use \\n for line breaks!
   
   Return JSON in this format EXACTLY:
   { 
      "memory": "The full prayer/arti text here in ${lang}. Use \\n for newlines. Include transliteration and meaning if applicable.", 
      "title": "Sacred Reflection at ${hub}" 
   }
   `;

   const providers = [];
   if (SAMBA_KEY) {
      providers.push(
         axios.post('https://api.sambanova.ai/v1/chat/completions', {
            messages: [{ role: 'system', content: systemMsg }],
            model: 'Meta-Llama-3.3-70B-Instruct',
            temperature: 0.7
         }, { headers: { Authorization: `Bearer ${SAMBA_KEY}` }, timeout: 15000 })
            .then(r => {
               const c = r.data.choices[0].message.content;
               const m = c.match(/\{[\s\S]*\}/);
               return JSON.parse(m ? m[0] : c);
            })
      );
   }
   if (GROQ_KEY) {
      providers.push(
         axios.post('https://api.groq.com/openai/v1/chat/completions', {
            messages: [{ role: 'system', content: systemMsg }],
            model: 'llama-3.3-70b-versatile',
            temperature: 0.7
         }, { headers: { Authorization: `Bearer ${GROQ_KEY}` }, timeout: 15000 })
            .then(r => {
               const c = r.data.choices[0].message.content;
               const m = c.match(/\{[\s\S]*\}/);
               return JSON.parse(m ? m[0] : c);
            })
      );
   }

   try {
      if (providers.length > 0) {
         const result = await Promise.any(providers);
         res.json({ ok: true, data: result });
      } else {
         throw new Error('AI Providers Offline');
      }
   } catch (e) {
      console.error("AI Generation Error in /generate-memory:", e.errors || e);
      res.json({ ok: true, data: { memory: `The divine presence at ${hub} remains etched in the heart. ${experience}`, title: `Memory at ${hub}` } });
   }
});

// 13. AI Multi-Language Translator
router.post('/translate-memory', async (req, res) => {
   const { text, targetLang } = req.body || {};
   const GROQ_KEY = process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY;
   const SAMBA_KEY = process.env.SAMBANOVA_API_KEY || process.env.VITE_SAMBANOVA_API_KEY;

   const systemMsg = `
   You are a "Sacred Translator". Translate the following spiritual reflection into ${targetLang}.
   Maintain the soulful, poetic, and respectful tone.
   Text: "${text}"
   
   Return JSON: { "translatedText": "the translation here" }
   Return ONLY the JSON.
   `;

   const providers = [];
   if (SAMBA_KEY) {
      providers.push(
         axios.post('https://api.sambanova.ai/v1/chat/completions', {
            messages: [{ role: 'system', content: systemMsg }],
            model: 'Meta-Llama-3.3-70B-Instruct',
            temperature: 0.3
         }, { headers: { Authorization: `Bearer ${SAMBA_KEY}` }, timeout: 15000 })
            .then(r => {
               const c = r.data.choices[0].message.content;
               const m = c.match(/\{[\s\S]*\}/);
               return JSON.parse(m ? m[0] : c);
            })
      );
   }
   if (GROQ_KEY) {
      providers.push(
         axios.post('https://api.groq.com/openai/v1/chat/completions', {
            messages: [{ role: 'system', content: systemMsg }],
            model: 'llama-3.3-70b-versatile',
            temperature: 0.3
         }, { headers: { Authorization: `Bearer ${GROQ_KEY}` }, timeout: 15000 })
            .then(r => {
               const c = r.data.choices[0].message.content;
               const m = c.match(/\{[\s\S]*\}/);
               return JSON.parse(m ? m[0] : c);
            })
      );
   }

   try {
      if (providers.length > 0) {
         const result = await Promise.any(providers);
         res.json({ ok: true, data: result });
      } else {
         throw new Error('AI Providers Offline');
      }
   } catch (e) {
      res.status(500).json({ ok: false, error: e.message });
   }
});

// 14. AI Sthala Purana - Divine Historian
router.post('/temple-history', async (req, res) => {
   const { hub, lang = 'English' } = req.body || {};
   const db = require('../db');
   const GROQ_KEY = process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY;
   const SAMBA_KEY = process.env.SAMBANOVA_API_KEY || process.env.VITE_SAMBANOVA_API_KEY;

   // 🗄️ CHECK DATABASE CACHE FIRST
   try {
      const { rows } = await db.query(
         'SELECT title, history FROM temple_histories WHERE hub_name = $1 AND language = $2',
         [hub, lang]
      );
      if (rows.length > 0) {
         console.log(`[DB] Cache Hit for ${hub} (${lang})`);
         return res.json({ ok: true, data: rows[0] });
      }
   } catch (err) {
      console.warn('[DB] Cache check failed:', err.message);
   }

   const systemMsg = `
   You are a "Divine Historian" and "Sacred Storyteller". 
   Narrate the soulful Sthala Purana (mythological history) of ${hub}.
   Language: ${lang}.
   
   Tone: Spiritual, ancient, and deeply respectful. Use words like "Sacred", "Divine", "Eternal", "Grace".
   Include:
   1. The origin of the temple.
   2. The main deity's legend.
   3. One unique spiritual significance.
   
   Return JSON: { "history": "the narrative here", "title": "Sthala Purana of ${hub}" }
   Return ONLY the JSON.
   `;

   const providers = [];
   if (SAMBA_KEY) {
      providers.push(
         axios.post('https://api.sambanova.ai/v1/chat/completions', {
            messages: [{ role: 'system', content: systemMsg }],
            model: 'Meta-Llama-3.3-70B-Instruct',
            temperature: 0.5
         }, { headers: { Authorization: `Bearer ${SAMBA_KEY}` }, timeout: 15000 })
            .then(r => {
               const c = r.data.choices[0].message.content;
               const m = c.match(/\{[\s\S]*\}/);
               return JSON.parse(m ? m[0] : c);
            })
      );
   }
   if (GROQ_KEY) {
      providers.push(
         axios.post('https://api.groq.com/openai/v1/chat/completions', {
            messages: [{ role: 'system', content: systemMsg }],
            model: 'llama-3.3-70b-versatile',
            temperature: 0.5
         }, { headers: { Authorization: `Bearer ${GROQ_KEY}` }, timeout: 15000 })
            .then(r => {
               const c = r.data.choices[0].message.content;
               const m = c.match(/\{[\s\S]*\}/);
               return JSON.parse(m ? m[0] : c);
            })
      );
   }

   try {
      console.log(`[AI] Generating history for ${hub} in ${lang}...`);
      if (providers.length > 0) {
         const result = await Promise.any(providers);
         console.log(`[AI] Success for ${hub}`);

         // 💾 SAVE TO DATABASE FOR FUTURE USE
         try {
            await db.query(
               'INSERT INTO temple_histories (hub_name, language, title, history) VALUES ($1, $2, $3, $4) ON CONFLICT (hub_name, language) DO UPDATE SET title = EXCLUDED.title, history = EXCLUDED.history',
               [hub, lang, result.title, result.history]
            );
            console.log(`[DB] Persisted history for ${hub} (${lang})`);
         } catch (dbErr) {
            console.warn('[DB] Failed to persist history:', dbErr.message);
         }

         res.json({ ok: true, data: result });
      } else {
         throw new Error('AI Providers Offline');
      }
   } catch (e) {
      console.error('[HISTORY ERROR]', e.message);
      
      const hubKey = hub?.toLowerCase() || '';
      let fallbackHistory = `The sacred hub of ${hub} has stood for millennia as a beacon of divine grace. Its history is woven with legends of gods and sages.`;
      
      if (hubKey.includes('vijayawada') || hubKey.includes('kanaka')) {
         fallbackHistory = "The Kanaka Durga Temple is a famous Hindu Temple of Goddess Durga located in Vijayawada, Andhra Pradesh. The temple is located on the Indrakeeladri hill, on the banks of Krishna River. Kaalika Puraana, Durga Sapthashati and other vedic literature have mentioned about Goddess Kanaka Durga on the Indrakeeladri hill and described the deity as Swayambhu, (self-manifested) in Triteeya Kalpa.";
      } else if (hubKey.includes('puri') || hubKey.includes('jagannath')) {
         fallbackHistory = "The Jagannath Temple is an important Hindu temple dedicated to Jagannath, a form of Sri Vishnu in Puri in the state of Odisha on the eastern coast of India. The present temple was rebuilt from the 10th century onwards, on the site of an earlier temple, and begun by King Anantavarman Chodaganga Deva, first of the Eastern Ganga dynasty.";
      } else if (hubKey.includes('kedarnath')) {
         fallbackHistory = "Kedarnath Temple is a Hindu temple dedicated to Lord Shiva. Located on the Garhwal Himalayan range near the Mandakini river, Kedarnath is located in the state of Uttarakhand, India. The temple is one of the four major sites in India's Chota Char Dham pilgrimage of Northern Himalayas and is the highest among the 12 Jyotirlingas.";
      }

      res.json({ ok: true, data: { history: fallbackHistory, title: `Sthala Purana of ${hub}` } });
   }
});

// 15. AI Crowd Oracle - Density Vision
router.post('/crowd-prediction', async (req, res) => {
   const { hub, liveStats } = req.body || {};
   const GROQ_KEY = process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY;
   const SAMBA_KEY = process.env.SAMBANOVA_API_KEY || process.env.VITE_SAMBANOVA_API_KEY;

   const systemMsg = `
   You are the "Divine Timekeeper". Analyze the following live telemetry for ${hub} and predict the "Golden Hour" (best time to visit).
   Live Stats: ${JSON.stringify(liveStats)}
   
   Return JSON:
   {
      "prediction": "Short summary of best time",
      "density_score": 0-100,
      "golden_hour": "Time window (e.g., 4 AM - 6 AM)",
      "pro_tip": "Advice for avoiding crowds",
      "graph_data": [
         {"time": "6AM", "density": 30}, {"time": "9AM", "density": 85}, ... (provide 8 points)
      ]
   }
   Return ONLY the JSON.
   `;

   const providers = [];
   const getProvider = (url, key, model) => axios.post(url, {
      messages: [{ role: 'system', content: systemMsg }],
      model: model,
      temperature: 0.3
   }, { headers: { Authorization: `Bearer ${key}` }, timeout: 15000 }).then(r => {
      const c = r.data.choices[0].message.content;
      const m = c.match(/\{[\s\S]*\}/);
      return JSON.parse(m ? m[0] : c);
   });

   if (SAMBA_KEY) providers.push(getProvider('https://api.sambanova.ai/v1/chat/completions', SAMBA_KEY, 'Meta-Llama-3.3-70B-Instruct'));
   if (GROQ_KEY) providers.push(getProvider('https://api.groq.com/openai/v1/chat/completions', GROQ_KEY, 'llama-3.3-70b-versatile'));

   try {
      if (providers.length > 0) {
         const result = await Promise.any(providers);
         res.json({ ok: true, data: result });
      } else {
         throw new Error('AI Providers Offline');
      }
   } catch (e) {
      res.json({ ok: true, data: { prediction: "Early morning is generally optimal.", density_score: 50, golden_hour: "4 AM - 6 AM", pro_tip: "Arrive 30 mins before sunrise.", graph_data: [] } });
   }
});

// 16. AI Bhog-Prasad Advisor
router.post('/bhog-advisor', async (req, res) => {
   const { hub, lang = 'English' } = req.body || {};
   const db = require('../db');
   const GROQ_KEY = process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY;
   const SAMBA_KEY = process.env.SAMBANOVA_API_KEY || process.env.VITE_SAMBANOVA_API_KEY;

   // 🗄️ CHECK DATABASE CACHE FIRST
   try {
      const { rows } = await db.query(
         'SELECT main_prasadam, history, offerings, sacred_tip FROM bhog_data WHERE hub_name = $1 AND language = $2',
         [hub, lang]
      );
      if (rows.length > 0) {
         console.log(`[DB] Cache Hit for Bhog ${hub} (${lang})`);
         return res.json({ ok: true, data: rows[0] });
      }
   } catch (err) {
      console.warn('[DB] Bhog cache check failed:', err.message);
   }

   const systemMsg = `
   You are the "Sacred Annapurna Guide". Explain the Bhog and Prasadam traditions of ${hub}.
   Language: ${lang}.
   
   Return JSON:
   {
      "main_prasadam": "Name of the main offering",
      "history": "Soulful 2-sentence history",
      "offerings": [
         { "item": "Laddu/Rice/etc", "significance": "why it is offered", "availability": "Free/Paid/Timings" }
      ],
      "sacred_tip": "How to receive prasadam with respect"
   }
   Return ONLY the JSON.
   `;

   const providers = [];
   const getProvider = (url, key, model) => axios.post(url, {
      messages: [{ role: 'system', content: systemMsg }],
      model: model,
      temperature: 0.5
   }, { headers: { Authorization: `Bearer ${key}` }, timeout: 15000 }).then(r => {
      const c = r.data.choices[0].message.content;
      const m = c.match(/\{[\s\S]*\}/);
      return JSON.parse(m ? m[0] : c);
   });

   if (SAMBA_KEY) providers.push(getProvider('https://api.sambanova.ai/v1/chat/completions', SAMBA_KEY, 'Meta-Llama-3.3-70B-Instruct'));
   if (GROQ_KEY) providers.push(getProvider('https://api.groq.com/openai/v1/chat/completions', GROQ_KEY, 'llama-3.3-70b-versatile'));

   try {
      console.log(`[AI] Generating Bhog data for ${hub} in ${lang}...`);
      if (providers.length > 0) {
         const result = await Promise.any(providers);
         console.log(`[AI] Success for Bhog ${hub}`);

         // 💾 SAVE TO DATABASE FOR FUTURE USE
         try {
            await db.query(
               'INSERT INTO bhog_data (hub_name, language, main_prasadam, history, offerings, sacred_tip) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (hub_name, language) DO UPDATE SET main_prasadam = EXCLUDED.main_prasadam, history = EXCLUDED.history, offerings = EXCLUDED.offerings, sacred_tip = EXCLUDED.sacred_tip',
               [hub, lang, result.main_prasadam, result.history, JSON.stringify(result.offerings), result.sacred_tip]
            );
            console.log(`[DB] Persisted Bhog data for ${hub} (${lang})`);
         } catch (dbErr) {
            console.warn('[DB] Failed to persist Bhog data:', dbErr.message);
         }

         res.json({ ok: true, data: result });
      } else {
         throw new Error('AI Providers Offline');
      }
   } catch (e) {
      console.error('[BHOG ERROR]', e.message);
      
      // Fallback based on hub
      const hubKey = hub?.toLowerCase() || '';
      let fallback = {
         main_prasadam: "Sacred Prasadam",
         history: "Offered to the deity for centuries as a mark of devotion.",
         offerings: [
            { item: "Rice", significance: "Sustenance offering", availability: "Free - Daily" },
            { item: "Laddu", significance: "Sweet blessing", availability: "Free - Limited" }
         ],
         sacred_tip: "Receive with both hands and consume mindfully."
      };

      if (hubKey.includes('tirupati')) {
         fallback = {
            main_prasadam: "Tirupati Laddu",
            history: "The famous Tirupati Laddu is offered to Lord Venkateswara daily and is blessed by centuries of devotion.",
            offerings: [
               { item: "Tirupati Laddu", significance: "Blessed sweet offering", availability: "Free - Daily after darshan" },
               { item: "Banana", significance: "Satvic fruit", availability: "Free - Available" }
            ],
            sacred_tip: "Take the Laddu in your right hand, bow, and consume with gratitude."
         };
      } else if (hubKey.includes('puri') || hubKey.includes('jagannath')) {
         fallback = {
            main_prasadam: "Mahaprasadam",
            history: "The Mahaprasadam of Jagannath is considered sacred and is prepared in the world's largest kitchen.",
            offerings: [
               { item: "Khichdi", significance: "Main offering", availability: "Free - Daily" },
               { item: "Aloo Puri", significance: "Side offering", availability: "Free - Available" }
            ],
            sacred_tip: "Consume the Mahaprasadam with reverence as it is blessed by Lord Jagannath himself."
         };
      }

      res.json({ ok: true, data: fallback });
   }
});

// 17. AI Panchangam Oracle
router.post('/panchangam', async (req, res) => {
   const { date = new Date().toISOString(), location = 'India' } = req.body || {};
   const GROQ_KEY = process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY;
   const SAMBA_KEY = process.env.SAMBANOVA_API_KEY || process.env.VITE_SAMBANOVA_API_KEY;

   const systemMsg = `
   You are the "Vedic Time-Science AI". Generate a soulful and accurate Panchangam for ${date} at ${location}.
   Return JSON:
   {
      "tithi": "Current Tithi (e.g., Shukla Paksha Ekadashi)",
      "nakshatra": "Current Nakshatra",
      "yoga": "Current Yoga",
      "karana": "Current Karana",
      "auspicious_timings": {
         "brahma_muhurta": "4:00 AM - 4:48 AM",
         "amrita_kaalam": "Time window",
         "abhijit_muhurta": "Time window"
      },
      "caution_timings": {
         "rahu_kaalam": "Time window",
         "yamagandam": "Time window"
      },
      "spiritual_significance": "One-sentence spiritual meaning of today"
   }
   Return ONLY JSON.
   `;

   const providers = [];
   const getProvider = (url, key, model) => axios.post(url, {
      messages: [{ role: 'system', content: systemMsg }],
      model: model,
      temperature: 0.2
   }, { headers: { Authorization: `Bearer ${key}` }, timeout: 15000 }).then(r => {
      const c = r.data.choices[0].message.content;
      const m = c.match(/\{[\s\S]*\}/);
      return JSON.parse(m ? m[0] : c);
   });

   if (SAMBA_KEY) providers.push(getProvider('https://api.sambanova.ai/v1/chat/completions', SAMBA_KEY, 'Meta-Llama-3.3-70B-Instruct'));
   if (GROQ_KEY) providers.push(getProvider('https://api.groq.com/openai/v1/chat/completions', GROQ_KEY, 'llama-3.3-70b-versatile'));

   try {
      if (providers.length > 0) {
         const result = await Promise.any(providers);
         res.json({ ok: true, data: result });
      } else {
         throw new Error('AI Providers Offline');
      }
   } catch (e) {
      res.json({ ok: true, data: { tithi: "Dwadashi", nakshatra: "Rohini", auspicious_timings: { brahma_muhurta: "4:00 AM" }, caution_timings: { rahu_kaalam: "10:30 AM" }, spiritual_significance: "A day for peace and meditation." } });
   }
});

// 18. AI Stotram Advisor
router.post('/stotram-advisor', async (req, res) => {
   const { dayOfWeek = new Date().toLocaleDateString('en-US', { weekday: 'long' }), location = 'Tirupati' } = req.body || {};
   const GROQ_KEY = process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY;
   const SAMBA_KEY = process.env.SAMBANOVA_API_KEY || process.env.VITE_SAMBANOVA_API_KEY;

   const systemMsg = `
   You are the "Sacred Vani AI". Suggest the most auspicious Suprabhatam or Stotram specifically for the primary deity at ${location} for ${dayOfWeek}.
   Return JSON:
   {
      "recommended_stotram": "Name of Stotram specific to the deity at ${location}",
      "deity": "Name of the primary deity at ${location}",
      "why_today": "Spiritual reason for this day",
      "meaning": "Brief soul-stirring summary of the chant",
      "benefits": "Ritual benefits of reciting this",
      "lyrics_snippet": "First few lines in Sanskrit/Transliteration"
   }
   Return ONLY JSON.
   `;

   const providers = [];
   const getProvider = (url, key, model) => axios.post(url, {
      messages: [{ role: 'system', content: systemMsg }],
      model: model,
      temperature: 0.5
   }, { headers: { Authorization: `Bearer ${key}` }, timeout: 15000 }).then(r => {
      const c = r.data.choices[0].message.content;
      const m = c.match(/\{[\s\S]*\}/);
      return JSON.parse(m ? m[0] : c);
   });

   if (SAMBA_KEY) providers.push(getProvider('https://api.sambanova.ai/v1/chat/completions', SAMBA_KEY, 'Meta-Llama-3.3-70B-Instruct'));
   if (GROQ_KEY) providers.push(getProvider('https://api.groq.com/openai/v1/chat/completions', GROQ_KEY, 'llama-3.3-70b-versatile'));

   try {
      if (providers.length > 0) {
         const result = await Promise.any(providers);
         res.json({ ok: true, data: result });
      } else {
         throw new Error('AI Providers Offline');
      }
   } catch (e) {
      res.json({ ok: true, data: { recommended_stotram: "Venkateswara Suprabhatam", deity: "Lord Venkateswara", why_today: "Saturday is dedicated to Lord Vishnu.", meaning: "Waking up the lord of the seven hills.", lyrics_snippet: "Kausalya supraja Rama..." } });
   }
});

// 19. AI Temple Route Planner (Budget & Time Optimized)
router.post('/route-planner', async (req, res) => {
   const { duration, budget, temples, startPoint = 'Current Location' } = req.body || {};
   const GROQ_KEY = process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY;
   const SAMBA_KEY = process.env.SAMBANOVA_API_KEY || process.env.VITE_SAMBANOVA_API_KEY;

   const systemMsg = `
   You are the "Sacred Route Architect". Create a detailed itinerary for a pilgrimage.
   Duration: ${duration}
   Budget: ₹${budget}
   Temples to Visit: ${temples.join(', ')}
   Starting from: ${startPoint}
   
   Return JSON:
   {
      "route_title": "Divine Journey from X to Y",
      "total_distance": "approx km",
      "optimized_sequence": ["Temple A", "Temple B", "Temple C"],
      "itinerary": [
         { "day": 1, "plan": "Morning at X, Afternoon travel to Y", "estimated_cost": 2000, "accommodation": "Suggested hotel name" },
         { "day": 2, "plan": "...", "estimated_cost": 1500, "accommodation": "..." }
      ],
      "travel_mode_suggestion": "Train/Bus/Private Car",
      "budget_analysis": "How ₹${budget} will be spent",
      "pro_tip": "Save time by doing X"
   }
   Return ONLY JSON.
   `;

   const providers = [];
   const getProvider = (url, key, model) => axios.post(url, {
      messages: [{ role: 'system', content: systemMsg }],
      model: model,
      temperature: 0.3
   }, { headers: { Authorization: `Bearer ${key}` }, timeout: 15000 }).then(r => {
      const c = r.data.choices[0].message.content;
      const m = c.match(/\{[\s\S]*\}/);
      return JSON.parse(m ? m[0] : c);
   });

   if (SAMBA_KEY) providers.push(getProvider('https://api.sambanova.ai/v1/chat/completions', SAMBA_KEY, 'Meta-Llama-3.3-70B-Instruct'));
   if (GROQ_KEY) providers.push(getProvider('https://api.groq.com/openai/v1/chat/completions', GROQ_KEY, 'llama-3.3-70b-versatile'));

   try {
      if (providers.length > 0) {
         const result = await Promise.any(providers);
         res.json({ ok: true, data: result });
      } else {
         throw new Error('AI Providers Offline');
      }
   } catch (e) {
      res.json({ ok: true, data: { route_title: "Divine Triangle Journey", optimized_sequence: temples, itinerary: [], budget_analysis: "Standard travel expenses apply." } });
   }
});

// 20. AI Temple Accessibility Assistant (For Elderly/Disabled)
router.post('/accessibility-guide', async (req, res) => {
   const { hub, userType = 'Elderly' } = req.body || {};
   const GROQ_KEY = process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY;
   const SAMBA_KEY = process.env.SAMBANOVA_API_KEY || process.env.VITE_SAMBANOVA_API_KEY;

   const systemMsg = `
   You are the "Darshan Sahayak AI". Provide accessibility guidance for ${hub} for a ${userType} pilgrim.
   Focus on: Wheelchair access, stairs, lifts, washrooms, and resting points.
   
   Return JSON:
   {
      "accessibility_score": 0-100,
      "best_gate": "Name of gate with least stairs/ramps",
      "key_facilities": [
         { "facility": "Lift/Ramp/Wheelchair", "location": "Exact spot", "status": "Available/Paid/Free" }
      ],
      "stairs_count": "Approx number of steps to main sanctum",
      "resting_points": ["Point A", "Point B"],
      "elderly_pro_tip": "Advice for a comfortable visit",
      "voice_instruction": "Short 1-sentence instruction for voice assistant"
   }
   Return ONLY JSON.
   `;

   const providers = [];
   const getProvider = (url, key, model) => axios.post(url, {
      messages: [{ role: 'system', content: systemMsg }],
      model: model,
      temperature: 0.2
   }, { headers: { Authorization: `Bearer ${key}` }, timeout: 15000 }).then(r => {
      const c = r.data.choices[0].message.content;
      const m = c.match(/\{[\s\S]*\}/);
      return JSON.parse(m ? m[0] : c);
   });

   if (SAMBA_KEY) providers.push(getProvider('https://api.sambanova.ai/v1/chat/completions', SAMBA_KEY, 'Meta-Llama-3.3-70B-Instruct'));
   if (GROQ_KEY) providers.push(getProvider('https://api.groq.com/openai/v1/chat/completions', GROQ_KEY, 'llama-3.3-70b-versatile'));

   try {
      if (providers.length > 0) {
         const result = await Promise.any(providers);
         res.json({ ok: true, data: result });
      } else {
         throw new Error('AI Providers Offline');
      }
   } catch (e) {
      res.json({ ok: true, data: { accessibility_score: 50, best_gate: "Main Entrance", key_facilities: [], stairs_count: "Unknown", elderly_pro_tip: "Carry water and take breaks." } });
   }
});

// 21. AI Devotee Expense Planner (Comparative Strategy)
router.post('/expense-planner', async (req, res) => {
   const { duration, budget, pilgrimsCount, startPoint, hub } = req.body || {};
   const GROQ_KEY = process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY;
   const SAMBA_KEY = process.env.SAMBANOVA_API_KEY || process.env.VITE_SAMBANOVA_API_KEY;

   const systemMsg = `
   You are the "Sacred Financial Advisor". Calculate costs for a pilgrimage for ${pilgrimsCount} people to ${hub}.
   Start: ${startPoint}, Duration: ${duration}, Total Budget: ₹${budget}.
   
   Return JSON:
   {
      "strategies": {
         "cheapest": { "total": 0, "plan": "Bus/Dormitory", "pros": "Low cost" },
         "fastest": { "total": 0, "plan": "Flight/Cab/Express Tickets", "pros": "Saves time" },
         "senior_friendly": { "total": 0, "plan": "AC Cab/Premium Hotels/Lifts", "pros": "Maximum comfort" }
      },
      "cost_breakdown": { "travel": 0, "food": 0, "tickets": 0, "rooms": 0, "donations": 0 },
      "smart_saving_tip": "Advice on how to save money"
   }
   Return ONLY JSON.
   `;

   const providers = [];
   const getProvider = (url, key, model) => axios.post(url, {
      messages: [{ role: 'system', content: systemMsg }],
      model: model,
      temperature: 0.3
   }, { headers: { Authorization: `Bearer ${key}` }, timeout: 15000 }).then(r => {
      const c = r.data.choices[0].message.content;
      const m = c.match(/\{[\s\S]*\}/);
      return JSON.parse(m ? m[0] : c);
   });

   if (SAMBA_KEY) providers.push(getProvider('https://api.sambanova.ai/v1/chat/completions', SAMBA_KEY, 'Meta-Llama-3.3-70B-Instruct'));
   if (GROQ_KEY) providers.push(getProvider('https://api.groq.com/openai/v1/chat/completions', GROQ_KEY, 'llama-3.3-70b-versatile'));

   try {
      if (providers.length > 0) {
         const result = await Promise.any(providers);
         res.json({ ok: true, data: result });
      } else {
         throw new Error('AI Providers Offline');
      }
   } catch (e) {
      res.json({ ok: true, data: { strategies: {}, cost_breakdown: {}, smart_saving_tip: "Book tickets in advance." } });
   }
});

// 22. AI Pilgrim Safety & Scam Shield
router.post('/safety-shield', async (req, res) => {
   const { hub } = req.body || {};
   const GROQ_KEY = process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY;
   const SAMBA_KEY = process.env.SAMBANOVA_API_KEY || process.env.VITE_SAMBANOVA_API_KEY;

   const systemMsg = `
   You are the "Dharma Protector AI". Alert pilgrims about common scams and safety issues at ${hub}.
   Focus on: Fake guides, touts, overpriced items, and safe zones.
   
   Return JSON:
   {
      "threat_level": "Low/Medium/High",
      "known_scams": [
         { "scam": "Name of scam", "description": "How it works", "prevention": "How to avoid" }
      ],
      "safety_hotlines": { "police": "100", "temple_office": "..." },
      "official_services": ["Only use counters at X", "Official guides have Y id cards"],
      "safe_haven": "Location where pilgrims can find help"
   }
   Return ONLY JSON.
   `;

   const providers = [];
   const getProvider = (url, key, model) => axios.post(url, {
      messages: [{ role: 'system', content: systemMsg }],
      model: model,
      temperature: 0.4
   }, { headers: { Authorization: `Bearer ${key}` }, timeout: 15000 }).then(r => {
      const c = r.data.choices[0].message.content;
      const m = c.match(/\{[\s\S]*\}/);
      return JSON.parse(m ? m[0] : c);
   });

   if (SAMBA_KEY) providers.push(getProvider('https://api.sambanova.ai/v1/chat/completions', SAMBA_KEY, 'Meta-Llama-3.3-70B-Instruct'));
   if (GROQ_KEY) providers.push(getProvider('https://api.groq.com/openai/v1/chat/completions', GROQ_KEY, 'llama-3.3-70b-versatile'));

   try {
      if (providers.length > 0) {
         const result = await Promise.any(providers);
         res.json({ ok: true, data: result });
      } else {
         throw new Error('AI Providers Offline');
      }
   } catch (e) {
      res.json({ ok: true, data: { threat_level: "Low", known_scams: [], official_services: ["Use official counters only."] } });
   }
});

// 23. AI Seva & Ritual Advisor (Personalized Karma Healing)
router.post('/seva-advisor', async (req, res) => {
   const { hub, intent, pilgrimType = 'General' } = req.body || {};
   const GROQ_KEY = process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY;
   const SAMBA_KEY = process.env.SAMBANOVA_API_KEY || process.env.VITE_SAMBANOVA_API_KEY;

   const systemMsg = `
   You are the "Sacred Ritual Oracle". Suggest specific Sevas (rituals) at ${hub} based on the user's intent: "${intent}".
   Focus on: Significance, timings, and spiritual benefits.
   
   Return JSON:
   {
      "recommended_sevas": [
         { "seva": "Name of Seva", "significance": "Why it helps", "benefit": "Spiritual outcome", "approx_cost": "₹...", "timing": "Morning/Evening" }
      ],
      "divine_advice": "A soulful 1-sentence encouragement",
      "special_mantra": "A short mantra relevant to the intent"
   }
   Return ONLY JSON.
   `;

   const providers = [];
   const getProvider = (url, key, model) => axios.post(url, {
      messages: [{ role: 'system', content: systemMsg }],
      model: model,
      temperature: 0.5
   }, { headers: { Authorization: `Bearer ${key}` }, timeout: 15000 }).then(r => {
      const c = r.data.choices[0].message.content;
      const m = c.match(/\{[\s\S]*\}/);
      return JSON.parse(m ? m[0] : c);
   });

   if (SAMBA_KEY) providers.push(getProvider('https://api.sambanova.ai/v1/chat/completions', SAMBA_KEY, 'Meta-Llama-3.3-70B-Instruct'));
   if (GROQ_KEY) providers.push(getProvider('https://api.groq.com/openai/v1/chat/completions', GROQ_KEY, 'llama-3.3-70b-versatile'));

   try {
      if (providers.length > 0) {
         const result = await Promise.any(providers);
         res.json({ ok: true, data: result });
      } else {
         throw new Error('AI Providers Offline');
      }
   } catch (e) {
      res.json({ ok: true, data: { recommended_sevas: [], divine_advice: "Perform your duties with devotion.", special_mantra: "Om Namo Narayana" } });
   }
});

// ── Streaming endpoint: chunks response via SSE for a typewriter effect ──
router.post('/stream', async (req, res) => {
   const { prompt, sector = 'tirupati', history = [], context } = req.body || {};
   if (!prompt) return res.status(400).json({ error: 'Missing prompt' });

   const GROQ_KEY = process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY;
   const GEMINI_KEY = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;

   res.setHeader('Content-Type', 'text/event-stream');
   res.setHeader('Cache-Control', 'no-cache');
   res.setHeader('Connection', 'keep-alive');
   res.flushHeaders && res.flushHeaders();

    // Helper to send a chunk of SSE data
    const send = (chunk) => {
        try {
            // each chunk must end with double newline per SSE spec
            res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
        } catch (e) {
            console.error('SSE send error', e);
        }
    };
    const done = () => {
        try {
            res.write('data: [DONE]\n\n');
            res.end();
        } catch (e) {
            console.error('SSE done error', e);
        }
    };

   // Check local rule-based match first to return immediate SSE stream
   try {
      const matched = await matchLocalRule(prompt, sector);
      if (matched) {
         const answer = matched.answer || 'Om Namo Venkatesaya.';
         const words = answer.split(' ');
         for (const word of words) {
            send(word + ' ');
            await new Promise(r => setTimeout(r, 30));
         }
         return done();
      }
   } catch (err) {
      console.error('[STREAM] local NLU check error:', err);
   }

   try {
      // Try Groq streaming first
      if (GROQ_KEY) {
         const baseSystemMsg = getSystemPrompt(sector, new Date().toISOString());
         const projectKnowledgeContext = buildProjectKnowledgeContext(prompt, { maxSnippets: 6, maxChars: 3000 });
         const mergedRuntimeContext = [context, projectKnowledgeContext].filter(Boolean).join('\n\n');
         const systemMsg = mergedRuntimeContext
            ? `${baseSystemMsg}\n\n${mergedRuntimeContext}\n\nUse the provided context when relevant, and avoid inventing facts.`
            : baseSystemMsg;
         const formattedHistory = history.map(h => ({
            role: h.role === 'bot' || h.role === 'assistant' ? 'assistant' : 'user',
            content: h.content
         }));
         const streamResp = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
            messages: [{ role: 'system', content: systemMsg }, ...formattedHistory, { role: 'user', content: prompt }],
            model: 'llama-3.3-70b-versatile',
            temperature: 0.3,
            max_tokens: 2048,
            stream: true
         }, {
            headers: { Authorization: `Bearer ${GROQ_KEY}`, 'Content-Type': 'application/json', Accept: 'text/event-stream' },
            responseType: 'stream',
            timeout: 20000
         });

         let buffer = '';
         streamResp.data.on('data', (chunk) => {
            buffer += chunk.toString();
            const lines = buffer.split('\n');
            buffer = lines.pop();
            lines.forEach(line => {
               const trimmed = line.replace(/^data:\s*/, '').trim();
               if (!trimmed || trimmed === '[DONE]') return;
               try {
                  const parsed = JSON.parse(trimmed);
                  const delta = parsed.choices?.[0]?.delta?.content;
                  if (delta) send(delta);
               } catch (_) {}
            });
         });
         streamResp.data.on('end', done);
         streamResp.data.on('error', () => {
            send('\nConnection interrupted, switching to fallback response...');
            done();
         });
         return; // response handled by stream
      }

      // Gemini streaming fallback
      if (GEMINI_KEY) {
         const baseSystemMsg = getSystemPrompt(sector, new Date().toISOString());
         const projectKnowledgeContext = buildProjectKnowledgeContext(prompt, { maxSnippets: 6, maxChars: 3000 });
         const mergedRuntimeContext = [context, projectKnowledgeContext].filter(Boolean).join('\n\n');
         const systemMsg = mergedRuntimeContext
            ? `${baseSystemMsg}\n\n${mergedRuntimeContext}\n\nUse the provided context when relevant, and avoid inventing facts.`
            : baseSystemMsg;
         const geminiContents = [
            ...history.map(h => ({ role: h.role === 'bot' || h.role === 'assistant' ? 'model' : 'user', parts: [{ text: h.content }] })),
            { role: 'user', parts: [{ text: prompt }] }
         ];
         const streamResp = await axios.post(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:streamGenerateContent?alt=sse&key=${GEMINI_KEY}`,
            { contents: geminiContents, systemInstruction: { parts: [{ text: systemMsg }] }, generationConfig: { temperature: 0.3 } },
            { headers: { 'Content-Type': 'application/json' }, responseType: 'stream', timeout: 20000 }
         );
         let buf = '';
         streamResp.data.on('data', (chunk) => {
            buf += chunk.toString();
            const lines = buf.split('\n');
            buf = lines.pop();
            lines.forEach(line => {
               const trimmed = line.replace(/^data:\s*/, '').trim();
               if (!trimmed) return;
               try {
                  const parsed = JSON.parse(trimmed);
                  const txt = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
                  if (txt) send(txt);
               } catch (_) {}
            });
         });
         streamResp.data.on('end', done);
         streamResp.data.on('error', () => {
            send('\nConnection interrupted, switching to fallback response...');
            done();
         });
         return;
      }

      // Final fallback: local rule-based, simulated word-by-word
      const PORT = process.env.PORT || 5000;
      const localResp = await axios.post(`http://localhost:${PORT}/api/ai/local`, { prompt, sector }, { timeout: 5000 });
      const answer = localResp.data?.answer || 'Om Namo Venkatesaya. The Oracle is online.';
      const words = answer.split(' ');
      for (const word of words) {
         send(word + ' ');
         await new Promise(r => setTimeout(r, 30));
      }
      done();

   } catch (err) {
      console.error('[STREAM] Error:', err.message);
      try {
         const PORT = process.env.PORT || 5000;
         const localResp = await axios.post(`http://localhost:${PORT}/api/ai/local`, { prompt, sector }, { timeout: 8000 });
         const answer = localResp.data?.answer || 'Om Namo Venkatesaya. I am here to help with your darshan queries.';
         const words = String(answer).split(' ');
         for (const word of words) {
            send(word + ' ');
            await new Promise(r => setTimeout(r, 25));
         }
      } catch (fallbackErr) {
         console.error('[STREAM] Local fallback failed:', fallbackErr.message);
         send('Darshan assistant is temporarily facing network issues. Please retry in a moment.');
      }
      done();
   }
});

module.exports = router;
