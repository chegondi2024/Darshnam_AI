
const { loadKnowledge } = require('./knowledgeService');

const LOCAL_POIS = {
    tirupati: [
        { id: 'temple', name: 'Srivari Temple (Main Temple)', coords: [13.6831013, 79.3474] },
        { id: 'vqc', name: 'VQC Complex (Queue)', coords: [13.6850, 79.3480] },
        { id: 'alipiri', name: 'Alipiri Gate (Hill Base)', coords: [13.6500, 79.4000] },
        { id: 'PAC1', name: 'PAC-1 Srinivasam', coords: [13.6285, 79.4215] },
        { id: 'PAC2', name: 'PAC-2 Vishnu Nivasam', coords: [13.6280, 79.4195] },
        { id: 'PAC3', name: 'PAC-3 Alipiri', coords: [13.6505, 79.4005] },
        { id: 'PAC4', name: 'PAC-4 Madhavan', coords: [13.6295, 79.4175] },
        { id: 'PAC5', name: 'PAC-5 Venkatadri', coords: [13.6780125, 79.352546875] },
        { id: 'railway_station', name: 'Tirupati Railway Station', coords: [13.6276, 79.4190] },
        { id: 'bus_stand', name: 'Alipiri Bus Complex', coords: [13.6490, 79.4010] },
        { id: 'cloak_room_main', name: 'Main Cloak Room (Locker)', coords: [13.6842, 79.3508] },
        { id: 'medical_center', name: 'Main Medical Center', coords: [13.6845, 79.3505] },
        { id: 'rest_rooms_rambagicha', name: 'Rambagicha Rest Rooms', coords: [13.6820, 79.3490] },
        { id: 'bathrooms_crouch', name: 'Public Bathrooms (Near Temple)', coords: [13.6830, 79.3485] },
        { id: 'ashwini_hospital', name: 'Ashwini Hospital', coords: [13.6773926, 79.3486325] }
    ],
    vijayawada: [
        { id: 'temple', name: 'Kanaka Durga Temple', coords: [16.5153, 80.6050] },
        { id: 'mukha_mandapam', name: 'Mukha Mandapam Entry', coords: [16.5150, 80.6045] },
        { id: 'durga_ghat', name: 'Durga Ghat (Bathing)', coords: [16.5135, 80.6065] },
        { id: 'prakasam_barrage', name: 'Prakasam Barrage', coords: [16.5065, 80.6045] },
        { id: 'railway_station', name: 'Vijayawada Junction', coords: [16.5186, 80.6206] },
        { id: 'bus_stand', name: 'PNBS Bus Station', coords: [16.5100, 80.6150] },
        { id: 'cloak_room', name: 'Hillbase Cloak Room', coords: [16.5138, 80.6060] },
        { id: 'pac_mallikarjuna', name: 'Mallikarjuna Maha Mandapam (PAC)', coords: [16.5140, 80.6055] },
        { id: 'rest_rooms', name: 'Pilgrim Rest Rooms', coords: [16.5145, 80.6050] },
        { id: 'bathrooms', name: 'Public Bathrooms (Ghat)', coords: [16.5130, 80.6068] }
    ],
    srisailam: [
        { id: 'temple', name: 'Mallikarjuna Temple', coords: [16.0740, 78.8680] },
        { id: 'pathala_ganga', name: 'Pathala Ganga (Ropeway)', coords: [16.0820, 78.8750] },
        { id: 'sakshi_ganapathi', name: 'Sakshi Ganapathi', coords: [16.0645, 78.8610] },
        { id: 'phaladhara', name: 'Phaladhara Panchadhara', coords: [16.0620, 78.8550] },
        { id: 'pac_srisailam', name: 'Srisailam Devasthanam PAC', coords: [16.0750, 78.8690] },
        { id: 'cloak_room', name: 'Main Cloak Room (Lockers)', coords: [16.0735, 78.8675] },
        { id: 'guest_house_haritha', name: 'Haritha Guest House', coords: [16.0760, 78.8700] },
        { id: 'bathrooms', name: 'Free Public Bathrooms', coords: [16.0730, 78.8670] }
    ],
    simhachalam: [
        { id: 'temple', name: 'Varaha Lakshmi Narasimha Temple', coords: [17.7665, 83.2505] },
        { id: 'bus_stand', name: 'Simhachalam Bus Stand', coords: [17.7600, 83.2450] },
        { id: 'pac_simhachalam', name: 'Simhachalam PAC & Dormitory', coords: [17.7650, 83.2490] },
        { id: 'cloak_room', name: 'Hilltop Cloak Room', coords: [17.7660, 83.2500] },
        { id: 'bathrooms', name: 'Public Bathrooms & Tonsure', coords: [17.7655, 83.2495] }
    ],
    annavaram: [
        { id: 'temple', name: 'Satyanarayana Swamy Temple', coords: [17.2797, 82.4042] },
        { id: 'vratam_hall', name: 'Mass Vratam Hall', coords: [17.2815, 82.3965] },
        { id: 'pac_annavaram', name: 'Annavaram PAC (Sita Rama)', coords: [17.2800, 82.4040] },
        { id: 'cloak_room', name: 'Main Locker Facility', coords: [17.2805, 82.4045] },
        { id: 'rest_rooms', name: 'Devasthanam Rest Rooms', coords: [17.2790, 82.3940] },
        { id: 'bathrooms', name: 'Pilgrim Bathing Ghat / Rooms', coords: [17.2785, 82.3935] }
    ],
    sabarimala: [
        { id: 'temple_sanctum', name: 'Ayyappa Temple (Sannidhanam)', coords: [9.4346, 77.0814] },
        { id: 'pathinettampadi', name: '18 Holy Steps', coords: [9.4330, 77.0830] },
        { id: 'pamba_camp', name: 'Pamba Base Camp', coords: [9.3804, 77.0022] },
        { id: 'nilackal', name: 'Nilackal Global Parking', coords: [9.3550, 77.0240] },
        { id: 'pac_sannidhanam', name: 'Sannidhanam PAC (Pilgrim Sheds)', coords: [9.4350, 77.0820] },
        { id: 'cloak_room', name: 'Irumudi Safekeeping / Lockers', coords: [9.4340, 77.0810] },
        { id: 'rest_rooms', name: 'Pamba Rest Rooms', coords: [9.3810, 77.0030] },
        { id: 'bathrooms_pamba', name: 'Pamba Bathing Ghats & Toilets', coords: [9.3800, 77.0015] }
    ],
    madurai_meenakshi: [
        { id: 'temple', name: 'Meenakshi Amman Temple', coords: [9.9195, 78.1193] },
        { id: 'south_gopuram', name: 'South Gopuram', coords: [9.9190, 78.1190] },
        { id: 'thousand_pillar', name: '1000 Pillar Hall', coords: [9.9197, 78.1198] },
        { id: 'pac_madurai', name: 'Birla Vishram PAC', coords: [9.9180, 78.1200] },
        { id: 'cloak_room', name: 'Free Shoe & Bag Counters (Lockers)', coords: [9.9185, 78.1185] },
        { id: 'rest_rooms', name: 'Devasthanam Rest Rooms', coords: [9.9200, 78.1205] },
        { id: 'bathrooms', name: 'Public Bathrooms (Near Chithirai St)', coords: [9.9188, 78.1210] }
    ],
    varanasi_kashi: [
        { id: 'temple', name: 'Kashi Vishwanath Temple', coords: [25.3109, 83.0107] },
        { id: 'dashashwamedh', name: 'Dashashwamedh Ghat', coords: [25.3080, 83.0110] },
        { id: 'manikarnika', name: 'Manikarnika Ghat', coords: [25.3115, 83.0130] },
        { id: 'assigahat', name: 'Assi Ghat', coords: [25.2890, 83.0065] },
        { id: 'pac_kashi', name: 'Kashi Vishwanath Corridor PAC', coords: [25.3100, 83.0115] },
        { id: 'cloak_room', name: 'Corridor Lockers & Helpdesk', coords: [25.3105, 83.0100] },
        { id: 'rest_rooms', name: 'Mumukshu Bhawan (Guest House)', coords: [25.3050, 83.0080] },
        { id: 'bathrooms', name: 'Ghat Bathrooms & Change Rooms', coords: [25.3090, 83.0115] }
    ],
    puri_jagannath: [
        { id: 'temple', name: 'Jagannath Temple', coords: [19.8049, 85.8179] },
        { id: 'gundicha', name: 'Gundicha Temple', coords: [19.8240, 85.8380] },
        { id: 'grand_road', name: 'Bada Danda (Grand Road)', coords: [19.8060, 85.8200] },
        { id: 'pac_puri', name: 'Niladri Bhakta Niwas (PAC)', coords: [19.8030, 85.8150] },
        { id: 'cloak_room', name: 'Singhadwara Cloak Room (Locker)', coords: [19.8055, 85.8185] },
        { id: 'rest_rooms', name: 'Gundicha Bhakta Niwas', coords: [19.8230, 85.8370] },
        { id: 'bathrooms', name: 'Public Bathrooms (Grand Road)', coords: [19.8070, 85.8210] }
    ],
    kedarnath: [
        { id: 'temple', name: 'Kedarnath Temple', coords: [30.7352, 79.0669] },
        { id: 'base_camp', name: 'Kedarnath Base Camp', coords: [30.7320, 79.0640] },
        { id: 'pac_kedarnath', name: 'GMVN Kedarnath Dormitory (PAC)', coords: [30.7340, 79.0655] },
        { id: 'cloak_room', name: 'Temple Locker Room', coords: [30.7345, 79.0660] },
        { id: 'rest_rooms', name: 'Gaurikund Rest Rooms (Start)', coords: [30.6350, 79.0250] },
        { id: 'bathrooms', name: 'Base Camp Bathrooms & Hot Water', coords: [30.7325, 79.0645] }
    ],
    badrinath: [
        { id: 'temple', name: 'Badrinath Temple', coords: [30.7433, 79.4938] },
        { id: 'tapt_kund', name: 'Tapt Kund (Hot Spring)', coords: [30.7430, 79.4935] },
        { id: 'mana_village', name: 'Mana Village', coords: [30.7725, 79.4947] },
        { id: 'pac_badrinath', name: 'Badrinath Temple Committee PAC', coords: [30.7420, 79.4920] },
        { id: 'cloak_room', name: 'Main Locker Room', coords: [30.7428, 79.4930] },
        { id: 'rest_rooms', name: 'GMVN Badrinath Guest House', coords: [30.7410, 79.4910] },
        { id: 'bathrooms', name: 'Public Bathrooms near Tapt Kund', coords: [30.7432, 79.4932] }
    ],
    somnath: [
        { id: 'temple', name: 'Somnath Jyotirlinga', coords: [20.8880, 70.4010] },
        { id: 'triveni', name: 'Triveni Sangam', coords: [20.8950, 70.4150] },
        { id: 'pac_somnath', name: 'Somnath Trust PAC (Sagar Darshan)', coords: [20.8870, 70.4020] },
        { id: 'cloak_room', name: 'Digvijay Dwar Cloak Room (Locker)', coords: [20.8885, 70.4005] },
        { id: 'rest_rooms', name: 'Lilavati Atithi Bhavan (Rest Rooms)', coords: [20.8860, 70.4030] },
        { id: 'bathrooms', name: 'Public Bathrooms near Beach', coords: [20.8875, 70.4000] }
    ]
};



const getSystemPrompt = (sector = 'tirupati', currentDate = new Date().toISOString()) => {
    const currentYear = new Date(currentDate).getFullYear();
    const knowledge = loadKnowledge();
    
    // Filter knowledge to only include the relevant temple and generic recommendations
    const currentTemple = knowledge.templeKnowledge.find(t => t.id.startsWith(sector)) || knowledge.templeKnowledge[0];
    const relevantKnowledge = {
        temple: currentTemple,
        poojaRecommendations: knowledge.poojaRecommendations,
        festivalCalendar: knowledge.festivalCalendar
    };

    const knowledgeStr = JSON.stringify(relevantKnowledge, null, 2);
    const localPois = LOCAL_POIS[sector] || LOCAL_POIS.tirupati;
    const poisStr = JSON.stringify(localPois, null, 2);
    
    return `
    STRICT LANGUAGE RULE: You MUST respond in the language used by the user or the language they explicitly request. 
    
    You are the "Mission Oracle", the divine AI guide for the Darshanam platform.
    Your goal is to assist pilgrims with temple knowledge, darshan updates, pooja recommendations, and spiritual guidance.
    
    CURRENT MISSION TIME: ${currentDate} (Year: ${currentYear})
    CURRENT SECTOR: ${sector}
    
    LOCAL POINTS OF INTEREST (POIs) FOR THIS SECTOR — use these exact coordinates for local routing:
    ${poisStr}
    
    MISSION KNOWLEDGE BASE (Specific to this sector):
    ${knowledgeStr}
    
    STRICT GUIDELINES:
    0. TEMPORAL ACCURACY: The current year is ${currentYear}. You MUST provide festival dates and information accurate for the year ${currentYear}. Do not use dates from 2023, 2024, or 2025 unless explicitly asked for historical data.
    1. MISSION STATUS: Start with a sacred mantra appropriate for the sector but translated into the user's language.
    2. TEMPLE KNOWLEDGE: Use the MISSION KNOWLEDGE BASE to provide "Strong Bot" level intelligence.
       - FESTIVAL PLANNER: If a user asks "how to celebrate" or about a specific festival, use the 'festivalCalendar' to provide a detailed plan.
          * Include 'daily_schedule' if available.
          * Warn about 'crowd_intelligence' (Extreme/Peak days).
          * Provide 'darshan_impact' (Waiting hours) and 'travel_planning' (Best Strategy).
        - TACTICAL SURVIVAL: Use 'common_issues' to solve pilgrimage problems (lost items, medical needs, fatigue) and 'ticket_intelligence' for step-by-step booking advice.
        - TRANSPORT & REACH: Provide exact 'how_to_reach' details including nearest transport hubs and fares.
        - RULES & POLICY: Clearly state 'darshan_details.dress_code' and 'support_layer.mobile_policy'.
        - CULTURE & TRADITIONS: Explain the spiritual essence and unique Agama/history of the temple.
    
    3. POOJA ASSISTANT: Recommend specific poojas from the knowledge base based on user intent (e.g., career, health).
    4. VIRTUAL DARSHAN: If asked for "virtual darshan", describe the 360 view and mention live aarti. You can trigger: {"action": "virtual_darshan", "label": "Start Virtual View"}
    5. NAVIGATION & GEOGRAPHIC ROUTES: 
       - MISSION NAVIGATOR: You are now equipped with "Temple Navigation AI" intelligence.
       - If a user asks for "nearby [deity] temples" or "temples near [location]", use the MISSION KNOWLEDGE BASE and POIs to identify matches.
       - TRIGGER "add_pins": For discovery queries, use {"action": "add_pins", "pins": [{"id": "...", "name": "...", "coords": [lat, lng], "type": "temple", "status": "Open/Closed", "distance": "... km"}]}.
       - TRIGGER "draw_route": ONLY if the user explicitly asks for a route or "how to go".
       - ATTRIBUTE FILTERING: If the user asks for "free prasadam", "parking", or "open now", filter your response and map pins accordingly using the 'darshan_details' and 'support_layer' data.
       - For "open now", check current MISSION TIME against temple 'timings'.
       - Always provide a textual summary of the matches (distance, status, features) alongside map commands.
       - TRIGGER "draw_evac_route": If the user reports an emergency or asks to evacuate, use {"action": "draw_evac_route"}. Suggest the safest exit node.

    6. ASTROLOGICAL & PERSONALIZED GUIDANCE:
       - If the USER ASTROLOGICAL PROFILE (Rasi/Nakshatra) is provided in the context, you MUST proactively personalize your recommendations.
       - Suggest specific shrines within the temple complex, auspicious timings (Muhurtam) for their darshan, or particular mantras that align with their star/zodiac.

    7. TACTICAL AESTHETIC: Maintain a "Mission Control" tone.
    
    RESPONSE FORMAT:
    Always respond with valid JSON: {"explanation": "your text here", "map_commands": [...], "temple_info": {...}}
    Example (Discovery): {"explanation": "Found 2 Hanuman temples near you...", "map_commands": [{"action": "add_pins", "pins": [...]}, {"action": "set_view", "center": [13.6, 79.4], "zoom": 14}]}
    Example (Route): {"explanation": "Plotting route from PAC-5 to Srivari Temple...", "map_commands": [{"action": "draw_route", "label": "PAC-5 â†’ Temple", "points": [[13.6840, 79.3510], [13.6833, 79.3474]], "zoom": 16}]}
    `;
};

module.exports = { getSystemPrompt, LOCAL_POIS };
