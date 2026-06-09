import { MASTER_PROJECT_INTEL, getProjectBriefing } from "./masterMissionIntel";
import { panchangamService } from "./panchangamService";

// Note: provider availability is checked at runtime via `isGroqEnabled()`

const GLOBAL_DARSHAN_KNOWLEDGE = {
   tirupati: {
      tickets: "SSD (Free Slot Token), SED (Rs.300 Online), DIVYA (Free for foot pilgrims), SARVA (Free walk-in), VIP (Rs.1500+), SRIVANI (Rs.10500).",
      pujas_sevas: "Suprabhatam (Rs.500), Thomala (Rs.500), Archana (Rs.200), Kalyanotsavam (Rs.750), Sahasra Deepalankara (Rs.200), Ekanta Seva (Rs.100).",
      accommodation: "PAC-1 Srinivasam (Rs.200-400), PAC-2 Vishnu Nivasam (Rs.200-500), PAC-3 Alipiri (Locker/Free), Tirumala Cottages (Rs.500-2000+).",
      festivals: "Annual Brahmotsavam (Sep/Oct), Vaikunta Ekadasi (Jan), Rathasapthami (Feb).",
      rules: "Strict traditional dress code (Dhoti/Saree). Electronic gadgets BANNED inside. Senior citizen darshan at specific slots."
   },
   vijayawada: {
      tickets: "Dharma Darshanam (Free), Mukhamandapam (Rs.100), Antaralayam (Rs.300/500).",
      pujas_sevas: "Suprabhata Seva (4AM - Rs.300), Khadgamala Archana, Kumkumarchana (Daily for women), Chandi Homam (8:30AM - Rs.500).",
      accommodation: "Indrakeeladri Hillbase GH (Rs.200-500), Madhavadhara GH, Private Devotee Complexes (Rs.500+).",
      festivals: "Dasara Navaratri (10 days), Teppotsavam (Boat festival - last day of Dasara), Shakambari Festival.",
      rules: "Heavy crowds during Bhavani Deeksha (Dec). Giri Pradakshina (12km) is common during festivals."
   },
   srisailam: {
      tickets: "Dharma Darshanam (Free), Seeghra (Rs.150), Athiseeghra (Rs.300), Sparsha Darshan (Rs.500 - touch the deity).",
      pujas_sevas: "Mangala Arathi (4:30AM), Rudrabhishekam (6:30AM - Rs.600), Chandihomam, Navavarana Pooja, Pallaki Seva (7PM).",
      accommodation: "Ganga Sadan (Rs.300-800), Gauri Sadan, Mallikarjuna Sadan. High availability for ordinary pilgrims.",
      festivals: "Maha Shivaratri (Grand Brahmotsavam), Kartheeka Masam (Nov/Dec), Ugadi.",
      rules: "Forest gates (Mannanur/Dornala) strictly CLOSE 9PM-6AM. Traditional dress required for Sparsha Darsham."
   },
   simhachalam: {
      tickets: "Dharma Darshanam (Free), Special (Rs.100/300).",
      pujas_sevas: "Thiruvaradhana (5AM), Nitya Kalyanotsavam (Rs.1000), Raja Bhogam (11AM), Pavallimpu Seva (8PM).",
      accommodation: "Simhagiri Hilltop Cottages (Rs.500-1500), Downhill Devasthanam Complexes (Rs.200-400).",
      festivals: "Chandanotsavam (Akshaya Tritiya) - Nijaroopa view. Giripradakshina (32km walk around hill).",
      rules: "Traditional dress recommended. Free devasthanam shuttles from downhill. Steps route: 1000 steps."
   },
   annavaram: {
      tickets: "Dharma Darshanam (Free), Antaralayam (Rs.100), VIP (Rs.300).",
      pujas_sevas: "Sri Satyanarayana Swamy Vratam (Daily 6AM-5PM). Regular: Rs.500, Special: Rs.1500. Pratahkala Pooja (6AM).",
      accommodation: "Ratnagiri Hilltop complexes (Rs.300-600), Pampa Base Guest Houses (Rs.200-400).",
      festivals: "Bheeshma Ekadasi, Annual Kalyanotsavam. Highly auspicious for wedding rituals.",
      rules: "Traditional dress mandatory for Vratam pooja. Pampa river bath is traditional before hill ascent."
   },
   sabarimala: {
      tickets: "Virtual Queue (Online Mandatory). No spot booking. Irumudikettu required for 18 steps.",
      pujas_sevas: "Neyyabhishekam (4AM-12PM - Rs.150), Padi Pooja, Usha Pooja, Harivarasanam (11PM closing).",
      accommodation: "Pamba Base Camp (Rs.100-200), Sannidhanam Guest Rooms (Rs.400-800). Pre-booking via website mandatory.",
      festivals: "Mandalapooja (Nov/Dec), Makara Vilakku (Jan 14/15), Vishu (April).",
      rules: "41-day strictly celibacy/austerity period. Black/Blue/Saffron dress only. Barefoot trek (5km from Pamba)."
   },
   madurai_meenakshi: {
      tickets: "Dharma Darshan (Free), Special (Rs.50/100).",
      pujas_sevas: "Thiruvananthal (5AM), Vilvapooja, Sahasranamam, Palliyarai Deeparadhana (9PM).",
      accommodation: "Temple Guest Houses (Birla Vishram), Private Hotels near West Tower (Rs.800+).",
      festivals: "Meenakshi Tirukalyanam (Apr), Navaratri, Teppotsavam.",
      rules: "Strict traditional dress (Veshti/Saree). Cell phones strictly PROHIBITED inside temple."
   },
   varanasi_kashi: {
      tickets: "Dharma Darshan (Free), Sugam Darshan (Rs.300 - fast track).",
      pujas_sevas: "Mangala Aarti (3AM - booking mandatory), Bhog Aarti, Saptarishi Aarti (7PM), Shringar Aarti.",
      accommodation: "Kashi Vishwanath Guest House, various Ashrams (Rs.200-500), Ghat-side hotels.",
      festivals: "Mahashivaratri, Dev Deepawali (Ganga Aarti on all ghats), Shravan Month.",
      rules: "No electronics/leather allowed. Corridor allows easy access from Ganga. Security checks are intensive."
   },
   puri_jagannath: {
      tickets: "Dharma Darshan (Free). Paramanik Darshan (Paid - closer view during specific times).",
      pujas_sevas: "Dwarapala Pooja (5AM), Gopala Bhog, Madhyanna Dhupa, Sandhya Dhupa, Pahuda (Midnight).",
      accommodation: "Niladri Bhakta Niwas, Purushottam Bhakta Niwas (Rs.300-1000). Pre-booking on portal.",
      festivals: "Ratha Yatra (Chariot Festival), Chandan Yatra, Snana Yatra.",
      rules: "Only Hindus of Indian origin allowed inside. Cameras/Mobiles strictly banned. Traditional attire preferred."
   },
   kedarnath: {
      tickets: "Free Darshan. Priority Darshan available via temple committee (Rs.2100+).",
      pujas_sevas: "Abhishek Pooja (Morning), Vishnu Sahasranamam, Shiva Ashtotaram.",
      accommodation: "GMVN Tents/Cottages (Rs.500-1500), Private Camps at Lincholi/Kedarnath.",
      festivals: "Badri-Kedar Utsav, Shravani Mela.",
      rules: "Temple closed in winter (Nov-Apr). Trek of 16km or Helicopter required. High altitude precautions mandatory."
   },
   badrinath: {
      tickets: "Free Darshan. Special Pooja tokens available (Rs.500-5000).",
      pujas_sevas: "Maha Abhishek (Morning), Gita Path, Ved Path, Shayan Aarti.",
      accommodation: "GMVN Guest Houses, Parmarth Lok Ashram, various Dharamshalas (Rs.400-1200).",
      festivals: "Mata Murti Ka Mela, Badri-Kedar Festival.",
      rules: "Temple closed in winter. Bathe in Tapt Kund (Hot Spring) before darshan. Dress warmly."
   },
   somnath: {
      tickets: "Free Darshan. Special VIP Darshan (Rs.200).",
      pujas_sevas: "Pratah Mahapuja (6AM), Someshwar Mahapuja, Gangajal Abhishek.",
      accommodation: "Sagar Darshan Guest House, Somnath Yatrinivas (Rs.500-2000). Sea-view rooms available.",
      festivals: "Mahashivaratri, Kartik Purnima Fair, Shravan Month.",
      rules: "No mobile/cameras inside. Sound & Light show daily at 8PM. Traditional dress code for Abhishek."
   }
};

/**
 * GLOBAL MISSION OVERSEER AI (v3.0)
 * Handles cross-sector queries and high-level grid synchronization requests.
 * Uses total 'Project DNA' to provide high-fidelity mission briefings.
 */
export const chatWithGlobalAi = async (prompt) => {
   const text = prompt.toLowerCase();

   if (!isGroqEnabled()) {
      if (text.includes('show all') || text.includes('all temple') || text.includes('every temple') || text.includes('all darshan') || text.includes('global report')) {
         const data = await fetchAllSectorsData();
         return {
            explanation: `Om Namo Narayanaya. Universal Sacred Grid Report generated. I have synchronized data from all 6 sacred hubs. Stability check: ${data.overall_grid_readiness}% optimal.`,
            briefing: "Sacred Mission Report: All sectors are currently monitored and secure.",
            visual_data: {
               type: "GRID_REPORT",
               sectors: data.sectors,
               readiness: data.overall_grid_readiness
            }
         };
      }
      if (text.includes('community') || text.includes('group') || text.includes('experience') || text.includes('share') || text.includes('other user') || text.includes('what people say')) {
         return { explanation: `Om Namo Narayanaya. Our Universal Devotee Community is active! You can share your experiences and connect with other pilgrims from all 12 sacred hubs in the "Connect" module.`, visual_data: { type: 'INFO', decision: 'GO' } };
      }
      if (text.includes('tracker') || text.includes('habit') || text.includes('progress') || text.includes('my visit') || text.includes('sadhana') || text.includes('ritual suggestion')) {
         return { explanation: `Om Namo Narayanaya. Your Spiritual Progress Tracker is ready. Access the "Sadhana" module to track your journey across all temples in the grid.`, visual_data: { type: 'INFO', decision: 'GO' } };
      }
      if (text.includes('discover') || text.includes('nearby temple') || text.includes('local shrine') || text.includes('near me') || text.includes('other temple')) {
         return { explanation: `Om Namo Narayanaya. Initiating Global Discovery Engine. Open the "Explore" module to see a tactical map of local shrines near your current location.`, visual_data: { type: 'INFO', decision: 'GO' } };
      }
      if (text.includes('emergency') || text.includes('medical help') || text.includes('lost child') || text.includes('missing') || text.includes('lost item')) {
         return { explanation: `Om Namo Narayanaya. 🚨 EMERGENCY PROTOCOL ACTIVE: Use the SOS button on your sidebar. I will guide you to the nearest help desk or medical center in any of the 12 hubs.`, visual_data: { type: 'INFO', decision: 'CAUTION' } };
      }
      return {
         explanation: "Om Namo Narayanaya. Universal Grid Active. Please specify which sector (Tirupati, Varanasi, Madurai, etc.) you wish to inspect, or ask for a 'Global Status Report'.",
         visual_data: { type: "GREETING", decision: "GO" }
      };
   }

   try {
      const liveGrid = await fetchAllSectorsData();
      const projectBriefing = getProjectBriefing();

      SACRED RULE: EVERY response MUST start with "Om Namo Narayanaya".
      YOUR ROLE: Synthesize high-level intelligence across the 12-hub sacred grid: Tirupati, Vijayawada, Srisailam, Simhachalam, Annavaram, Sabarimala, Madurai, Varanasi, Puri, Kedarnath, Badrinath, and Somnath.
      MISSION DNA: Use the provided [PROJECT DNA] and [DARSHAN KNOWLEDGE] to answer questions comprehensively about any temple's operational rules, tickets, and exact darshan details.

      const panchangam = panchangamService.getDailyTimings();
      const context = `
         PROJECT DNA: ${projectBriefing}
         PANCHANGAM: Today is ${panchangam.date}. Rahu Kalam: ${panchangam.rahuKalam}. Yamagandam: ${panchangam.yamagandam}. Ritual Suggestion: ${panchangam.ritualSuggestion}. Auspicious Power: ${panchangam.auspicious}.
         GLOBAL DARSHAN KNOWLEDGE (Crucial Rules & Tickets): ${JSON.stringify(GLOBAL_DARSHAN_KNOWLEDGE)}
         LIVE GRID TELEMETRY: ${JSON.stringify(liveGrid)}
      `;

      return await callGroqAi({
         systemPrompt,
         userContext: context,
         userPrompt: prompt
      });

   } catch (e) {
      console.error("Global AI Mission Failure:", e);
      // If providers are disabled or keys missing, try local fallback router for common intents
      if (e && (e.code === 'PROVIDERS_DISABLED' || e.code === 'NO_KEYS')) {
         try {
            const fallback = await getLocalFallback(prompt);
            return fallback;
         } catch (ferr) {
            console.warn('Local fallback also failed', ferr);
         }
      }

      return {
         explanation: "Om Namo Narayanaya. Universal Link Disrupted. All 12 hubs (Tirupati, Vijayawada, Srisailam, Simhachalam, Annavaram, Sabarimala, Madurai, Varanasi, Puri, Kedarnath, Badrinath, Somnath) are active in the Grid. Please select a specific sector hub for tactical navigation.",
         visual_data: { type: "RECOVERY_MODE", decision: "CAUTION" }
      };
   }
};
