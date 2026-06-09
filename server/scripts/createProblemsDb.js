const fs = require('fs');
const path = require('path');

const database = {
  version: "1.0",
  lastUpdated: "2026-05-22",
  categories: [
    {
      id: "lost_and_navigation",
      name: "Lost & Navigation",
      icon: "🧭",
      problems: [
        {
          id: "lost_in_crowd",
          title: "Lost in the Temple Crowd",
          description: "Separated from your group or family members in a highly congested area of the temple.",
          severity: "high",
          humanThinking: [
            { step: 1, thought: "Stop moving immediately and look for a safe corner out of the main flow of the crowd.", reasoning: "Wandering around aimlessly in a panic makes it harder for others to find you and risks stampede conditions." },
            { step: 2, "thought": "Look around for major physical landmarks like Gopurams, high towers, or color-coded gates.", reasoning: "Using prominent structures helps you identify your relative location and gives a concrete point of reference." },
            { step: 3, "thought": "Check if mobile network is working and attempt to send a text or pin location.", reasoning: "In high crowds, internet calls often fail, but standard SMS text messages usually squeeze through." },
            { step: 4, "thought": "Identify temple security staff, volunteers in uniform, or look for public announcement kiosks.", reasoning: "Official staff are trained to deal with lost pilgrims and have access to intercom systems." }
          ],
          solutions: [
            { action: "Head to the Nearest Public Announcement Desk", details: "Go to the temple information center and request a public broadcast announcement of your name and group members." },
            { action: "Move to a Pre-agreed Meeting Point", details: "If you agreed on a meeting spot (like the main entrance or shoe counter) prior to entering, head there and wait." },
            { action: "Share SMS Coordinates", details: "If network is weak, send a simple SMS stating: 'I am near [Landmark Name]' rather than calling." }
          ],
          applicableSectors: ["all"],
          sectorSpecific: {
            tirupati: { tip: "TTD has massive Narayanagiri gardens and VQC compartments. Look for the board number (e.g., Compartment 12) or the nearest massive LED display board." },
            sabarimala: { tip: "The Pamba base camp and Sannidhanam paths are single-channel but crowded. Seek the police assistance booth at Valiyanadappanthal." },
            varanasi_kashi: { tip: "The narrow lanes of Kashi are highly confusing. Exit to the Kashi Vishwanath Corridor open plaza, which has signboards and direct access to the Ganga ghats." }
          }
        },
        {
          id: "cannot_find_entrance",
          title: "Cannot Find Temple Queue Entrance",
          description: "Arrived at the temple area but cannot locate the starting point of the specific queue (e.g., Free Darshan vs Special Entry).",
          severity: "medium",
          humanThinking: [
            { step: 1, thought: "Check the ticket details for the entry point name.", reasoning: "Different ticket categories (special entry, free, donor) have entirely different entry gates often kilometers apart." },
            { step: 2, thought: "Observe the direction of the queue barriers or pilgrim flow.", reasoning: "Most people walking fast with offerings/empty-handed are heading to queue lines." },
            { step: 3, thought: "Scan for official signage boards in English, Hindi, and local scripts.", reasoning: "Temples display color-coded signs indicating the entry gates." }
          ],
          solutions: [
            { action: "Locate Queue Board Signs", details: "Follow the boards labeled 'Dharmadarshan' (Free) or 'Pratyeka Pravesha Darshan' (Special Entry)." },
            { action: "Ask Official Shopkeepers or Guards", details: "Ask a local shop vendor selling flowers/coconuts near the barriers. They know daily entrance changes better than maps." }
          ],
          applicableSectors: ["all"],
          sectorSpecific: {
            tirupati: { tip: "Special Entry (Rs 300) starts near ATC Car Parking. Free Darshan starts at Alipiri/Srivari Mettu walk path counters or directly via VQC." },
            vijayawada: { tip: "The queue starts at Kummaripalem or the canal road base depending on festival rush. Check the digital boards at Indrakeeladri base." }
          }
        },
        {
          id: "lost_vehicle",
          title: "Cannot Locate Parked Vehicle",
          description: "Cannot find your car or tour bus in a massive, chaotic multi-level or open-ground parking lot.",
          severity: "medium",
          humanThinking: [
            { step: 1, thought: "Retrieve any photos taken of the parking slot or receipt.", reasoning: "Visual cues like pole numbers, tree types, or nearby shops are critical in vast parking areas." },
            { step: 2, thought: "Recall the gate number or road name used to enter the parking lot.", reasoning: "Most parking grounds have distinct entry/exit toll booths." },
            { step: 3, thought: "Use GPS tracking or car key remote beep if within range.", reasoning: "If you're close enough, remote signals can sound the horn." }
          ],
          solutions: [
            { action: "Report to Parking Toll Booth", details: "Visit the main exit toll booth. They track which rows filled up at what time, helping you narrow down your search." },
            { action: "Ask local parking attendants", details: "Describe your vehicle make, color, and approximate arrival time to the row supervisor." }
          ],
          applicableSectors: ["all"],
          sectorSpecific: {
            sabarimala: { tip: "Nilackal has 18 different parking grounds (labeled Ground A to R). Always note the Ground letter before leaving." },
            tirupati: { tip: "In Tirumala, parking is divided into residential areas. Keep a photo of the guest house block where you parked." }
          }
        }
      ]
    },
    {
      id: "health_and_medical",
      name: "Health & Medical",
      icon: "🏥",
      problems: [
        {
          id: "dehydration_fatigue",
          title: "Extreme Dehydration and Fatigue",
          description: "Feeling dizzy, lightheaded, or exhausted after walking in the sun or standing in queue for hours.",
          severity: "high",
          humanThinking: [
            { step: 1, thought: "Sit down immediately in a shaded area or ask queue companions for space.", reasoning: "Fainting in a packed crowd can lead to trampling or head injury." },
            { step: 2, thought: "Sip water or ORS solution slowly; do not gulp large volumes at once.", reasoning: "Gulping water when extremely dehydrated can trigger vomiting." },
            { step: 3, thought: "Cool down the body by splashing water on face and neck.", reasoning: "Lowers core body temperature quickly and restores alertness." }
          ],
          solutions: [
            { action: "Request ORS/Water from Temple Volunteers", details: "Look for volunteers distributing buttermilk, water, or medicinal drinks inside the queue lines." },
            { action: "Visit the nearest First Aid Booth", details: "All major queue lines have emergency exit gates leading to medical rooms.", "mapCommand": { "action": "find_poi", "query": "medical center" } }
          ],
          applicableSectors: ["all"],
          sectorSpecific: {
            tirupati: { tip: "Free buttermilk and water are distributed constantly in VQC compartments. If feeling faint, tell the TTD security guard to open the compartment emergency exit." },
            sabarimala: { tip: "Along the Swami Saranam trek path, there are multiple 'Sudha Jalam' (drinking water) points and medical relief stations every 500 meters." }
          }
        },
        {
          id: "foot_injury",
          title: "Barefoot Walk Injuries & Cuts",
          description: "Since shoes are prohibited inside the temple boundaries, the pilgrim sustained cuts, blisters, or burns on their feet.",
          severity: "medium",
          humanThinking: [
            { step: 1, thought: "Wash the foot with clean drinking water immediately.", reasoning: "Temple floors can contain dirt, grit, and bacterial contaminants that cause infection." },
            { step: 2, thought: "Do not puncture any blisters that have formed.", reasoning: "Intact skin serves as a sterile barrier against infection." },
            { step: 3, thought: "Look for the nearest medical counter for antiseptic application and bandage.", reasoning: "Keeping the cut covered prevents direct contact with hot floor boards." }
          ],
          solutions: [
            { action: "Apply antiseptic and band-aid at Dispensary", details: "Visit the free dispensary run by the temple trust near the exit." },
            { action: "Use grass mats or shaded pathways", details: "Many temples lay down coir mats sprinkled with water. Walk strictly on these mats to avoid hot stone surfaces." }
          ],
          applicableSectors: ["all"],
          sectorSpecific: {
            puri_jagannath: { tip: "The stone courtyard of Puri temple becomes extremely hot. Walk along the canvas carpet pathways laid for devotees." },
            vijayawada: { tip: "The climb to Indrakeeladri has concrete steps. Use the pedestrian pathway which has overhead sheets and clean floor washing." }
          }
        },
        {
          id: "senior_assistance",
          title: "Mobility Support for Seniors / Disabled",
          description: "Elderly family member or disabled pilgrim needs wheelchair, battery car, or lift support to access the temple.",
          severity: "medium",
          humanThinking: [
            { step: 1, thought: "Search for a dedicated senior citizen entry counter.", reasoning: "Almost all major Indian temples provide a separate queue bypass for senior citizens (usually 60+) and physically challenged individuals." },
            { step: 2, thought: "Inquire about wheelchair rental or deposit centers near the entrance.", reasoning: "Wheelchairs are usually provided free or for a security deposit near the main gates." }
          ],
          solutions: [
            { action: "Use Free Battery Car Services", details: "Look for battery-operated golf carts transit points that ferry seniors from bus stands to the main gates." },
            { action: "Access via Special Darshan Counter", details: "Register at the senior citizen counter with valid government ID (Aadhar/Passport) showing date of birth." }
          ],
          applicableSectors: ["all"],
          sectorSpecific: {
            tirupati: { tip: "TTD offers a dedicated Senior/Disabled Darshan entrance near South Mada Street (opposite Bridge). Free wheelchairs are provided, and battery cars run continuously from bus stands." },
            srisailam: { tip: "Lifts and rampways are available near the Shiva Deeksha hall for easy access to the main sanctum." }
          }
        }
      ]
    },
    {
      id: "accommodation",
      name: "Accommodation & Rest",
      icon: "🏨",
      problems: [
        {
          id: "no_rooms_available",
          title: "All Hotels and Guest Houses Full",
          description: "Arrived at the temple town during a heavy rush or festival weekend without prior booking, and no hotels have rooms available.",
          severity: "high",
          humanThinking: [
            { step: 1, thought: "Avoid seeking rooms from touts or unofficial brokers waiting at railway/bus stations.", reasoning: "Touts take advantage of scarcity to charge 5x prices or lead you to unsafe, unlicensed lodges." },
            { step: 2, thought: "Look for official temple trust run pilgrim amenities centers (PACs) or dormitories.", reasoning: "Temple trusts build massive halls (PAC) specifically for budget travelers who cannot find rooms." },
            { step: 3, thought: "Consider staying in a neighboring town/suburb 10-15 km away and commuting in the morning.", reasoning: "Nearby suburbs have plenty of rooms at standard rates even during peak festival seasons." }
          ],
          solutions: [
            { action: "Locate the nearest Pilgrim Amenities Center (PAC)", details: "These centers offer clean floor space, common lockers, and washing rooms free of cost or for a nominal charge.", "mapCommand": { "action": "find_poi", "query": "pilgrim amenities center" } },
            { action: "Enquire at Devasthanam Current Booking Office", details: "Go directly to the temple administration office which holds a quota of rooms for walk-in allotment." }
          ],
          applicableSectors: ["all"],
          sectorSpecific: {
            tirupati: { tip: "TTD has massive PAC-1 (Srinivasam), PAC-2 (Vishnu Nivasam) near Tirupati station, and PAC-3 near Alipiri. They offer free locker facilities and open dormitories for rest." },
            sabarimala: { tip: "Sannidhanam has pilgrim transit accommodation sheds. If full, sleep in the open concrete mandapams where dry sheets are allowed." },
            kedarnath: { tip: "If GMVN cottages are full, go to the emergency tent colony run by SDRF or local ashrams. Do not sleep in the open due to freezing temperatures." }
          }
        },
        {
          id: "budget_lodging",
          title: "Need Ultra-Budget or Free Lodging",
          description: "Traveling on a very tight budget and need a safe place to sleep and wash up without spending on private hotels.",
          severity: "low",
          humanThinking: [
            { step: 1, thought: "Check the locations of free Pilgrim Amenities Centers run by the devasthanam.", reasoning: "These facilities are funded by donations to ensure no pilgrim sleeps on the street." },
            { step: 2, thought: "Inquire about locker availability at these centers.", reasoning: "If you sleep in common halls, you need a locker to lock your bags while you sleep." }
          ],
          solutions: [
            { action: "Utilize Free Dormitory Halls", details: "Go to the Temple Devasthanam PAC and request a free locker key. You can sleep in the common hall safely under CCTV supervision." },
            { action: "Rent a Multi-sharing Hall Bed", details: "Many ashrams (Dharamshalas) offer beds in large halls for as low as ₹50 to ₹100 per night." }
          ],
          applicableSectors: ["all"],
          sectorSpecific: {
            somnath: { tip: "Somnath Trust runs 'Sagar Darshan' and other guest houses with budget rooms, as well as dormitory beds starting at very low rates." },
            varanasi_kashi: { tip: "The Birla Dharamshala and local ashrams near Dashashwamedh Ghat provide low-cost dormitory stays for spiritual seekers." }
          }
        }
      ]
    },
    {
      id: "food_and_water",
      name: "Food & Water",
      icon: "🍲",
      problems: [
        {
          id: "free_meals",
          title: "Locating Free Temple Dining (Annadanam)",
          description: "Looking for the official free community kitchen (Nitya Annadanam) for pure satvik meals.",
          severity: "low",
          humanThinking: [
            { step: 1, thought: "Follow the signs or ask for 'Annadanam' or 'Bhojanalaya'.", reasoning: "This is a daily activity in almost all ancient temples, catering to thousands." },
            { step: 2, thought: "Check timings: free meals are typically served during lunch (11 AM - 3.30 PM) and dinner (7 PM - 10 PM).", reasoning: "Arriving outside these hours means the dining hall might be closed." }
          ],
          solutions: [
            { action: "Head to the Annadana Complex", details: "Walk to the dedicated massive dining hall run by the trust. Food is served continuously in batches.", "mapCommand": { "action": "find_poi", "query": "dining hall" } }
          ],
          applicableSectors: ["all"],
          sectorSpecific: {
            tirupati: { tip: "The massive 'Tarigonda Vengamamba Annaprasadam Complex' in Tirumala serves free hot meals to over 100,000 pilgrims daily. It is located near the outer ring road." },
            srisailam: { tip: "The Nitya Annadana hall is located just behind the Mallikarjuna temple complex. Tokens are not required, just join the queue." }
          }
        },
        {
          id: "drinking_water",
          title: "Dehydrated in Long Queue Line",
          description: "Stuck in a tightly packed queue cage or line with no shops nearby and running out of drinking water.",
          severity: "high",
          humanThinking: [
            { step: 1, thought: "Look for overhead pipes, taps, or water dispensers along the queue path.", reasoning: "Temples construct fixed water filter points inside the queues." },
            { step: 2, thought: "Ask the security personnel stationed at the gates for the nearest drinking tap.", reasoning: "Guards know the layout of the complex and can point to emergency taps." }
          ],
          solutions: [
            { action: "Use Queue Water Dispensers", details: "Look for taps built into the side walls of the queue corridor. These provide cold, RO-filtered water." },
            { action: "Flag down mobile water volunteers", details: "Call out to the temple seva volunteers carrying water buckets or steel canisters." }
          ],
          applicableSectors: ["all"],
          sectorSpecific: {
            tirupati: { tip: "TTD has water dispensers in every single VQC queue compartment. Look for the taps near the restrooms." },
            sabarimala: { tip: "Along the path, free medicated warm water (chinnar/jeeraka water) is served. Avoid drinking direct stream water." }
          }
        }
      ]
    },
    {
      id: "luggage_and_lockers",
      name: "Luggage & Lockers",
      icon: "💼",
      problems: [
        {
          id: "luggage_storage",
          title: "Safe Place to Store Bags & Devices",
          description: "Arrived with travel bags, laptops, or mobile phones, but the temple prohibits carrying them inside.",
          severity: "medium",
          humanThinking: [
            { step: 1, thought: "Do not leave valuables in unauthorized shops or roadside stalls.", reasoning: "Private shops often charge high fees and lack security guarantees or insurance for lost items." },
            { step: 2, thought: "Look for the official Devasthanam Cloak Room or Locker Counter.", reasoning: "Official counters give receipts and have CCTV security." }
          ],
          solutions: [
            { action: "Deposit at Official Temple Cloak Room", details: "Go to the counter, show your ID, pay a nominal fee (usually ₹5 - ₹20), and collect the token.", "mapCommand": { "action": "find_poi", "query": "cloak room" } },
            { action: "Use Railway Station Lockers", details: "If the temple counter is crowded, keep your heavy luggage in the railway cloak room and carry only bare essentials." }
          ],
          applicableSectors: ["all"],
          sectorSpecific: {
            tirupati: { tip: "TTD provides free lockers at PAC-1, PAC-2, and main luggage center at Tirumala hill. Do not carry mobile phones to Tirumala temple entrance; submit them at the designated phone counter." },
            madurai_meenakshi: { tip: "Luggage counters are available near the East and West Gopurams. Keep your shoes and bags in separate counters." }
          }
        },
        {
          id: "lost_belongings",
          title: "Lost Wallet/Phone Inside Temple",
          description: "Discovered that your wallet, phone, or gold ornament fell out of your pocket/bag inside the temple premises.",
          severity: "high",
          humanThinking: [
            { step: 1, thought: "Reconstruct your path step by step.", reasoning: "Knowing exactly where you stood (e.g. near the dhwajasthambham or prasadam counter) helps security check CCTV." },
            { step: 2, thought: "Alert the nearest security guard immediately.", reasoning: "They can immediately radio the specific area officer to look on the floor." }
          ],
          solutions: [
            { action: "File a report at the Temple Police/Security Office", details: "Go to the central security control room (usually inside the temple administrative block) to report the loss and inspect CCTV footage." },
            { action: "Check the Lost & Found Counter", details: "Many honest devotees return found items to the central office. Check if your item was deposited." }
          ],
          applicableSectors: ["all"],
          sectorSpecific: {
            tirupati: { tip: "Go directly to the TTD Vigilance office at Tirumala. They have a state-of-the-art command center with thousands of CCTV cameras." }
          }
        }
      ]
    },
    {
      id: "queue_and_darshan",
      name: "Queue & Darshan",
      icon: "🚶",
      problems: [
        {
          id: "long_wait_queue",
          title: "Stuck in 8+ Hour Wait Queue",
          description: "The queue is moving extremely slowly, and you are feeling claustrophobic or exhausted.",
          severity: "high",
          humanThinking: [
            { step: 1, thought: "Sit down on the floor whenever the line stops moving for long intervals.", reasoning: "Standing continuously consumes critical energy and causes lower back strain." },
            { step: 2, thought: "Avoid watching the clock or focusing on the slow movement.", reasoning: "Mental fatigue exacerbates the physical exhaustion of queuing." },
            { step: 3, thought: "Engage in chanting or speaking with fellow pilgrims.", reasoning: "Keeps the mind calm and distracted from the delay." }
          ],
          solutions: [
            { action: "Take turns standing with family", details: "If in a compartment, some family members can lie down while one keeps watch on the gates." },
            { action: "Utilize emergency exit gates if needed", details: "If you feel a panic attack or medical distress, notify the security guard immediately. They will release you through the emergency side door." }
          ],
          applicableSectors: ["all"],
          sectorSpecific: {
            tirupati: { tip: "In Tirumala VQC compartments, free food, milk for kids, and water are provided. Take advantage of the seating benches." },
            sabarimala: { tip: "During peak seasons, the wait on the 18 steps queue can exceed 10 hours. Wear comfortable, loose clothing and carry light snacks." }
          }
        },
        {
          id: "missed_slot",
          title: "Missed Pre-booked Darshan Slot",
          description: "Arrived late due to train delay, traffic, or landslide, and the barcode scanner at the gate rejected your ticket.",
          severity: "high",
          humanThinking: [
            { step: 1, thought: "Do not attempt to forge or alter the ticket time.", reasoning: "Barcode systems verify ticket validity digitally against the database. Tampering can lead to blacklisting." },
            { step: 2, thought: "Locate the temple administrative office or supervisor cabin near the gate.", reasoning: "Supervisors have the authority to allow late entry for genuine reasons (like medical emergencies or train delays)." }
          ],
          solutions: [
            { action: "Present Proof of Delay", details: "Show the delayed train status on your mobile or the taxi receipt to the gate supervisor." },
            { action: "Convert to Free Darshan Line", details: "If late entry is denied, you must enter through the general free darshan line or buy a fresh current booking ticket." }
          ],
          applicableSectors: ["all"],
          sectorSpecific: {
            tirupati: { tip: "If you miss the Special Entry (Rs 300) slot by a few hours, report to the ATC parking supervisor. TTD usually allows late entry up to 24 hours if there is a valid reason." }
          }
        }
      ]
    },
    {
      id: "transport",
      name: "Transport & Parking",
      icon: "🚌",
      problems: [
        {
          id: "local_commute_scams",
          title: "Auto-rickshaw / Taxi Charging Exorbitant Fares",
          description: "Local drivers demanding 5x the normal price to take you from the station to the temple base.",
          severity: "medium",
          humanThinking: [
            { step: 1, thought: "Do not board auto-rickshaws without agreeing on a price or checking pre-paid counters.", reasoning: "Once luggage is loaded and you start moving, bargaining becomes very difficult." },
            { step: 2, thought: "Check if there is a government-run prepaid taxi/auto booth nearby.", reasoning: "Prepaid booths charge rates fixed by the local transport authority." }
          ],
          solutions: [
            { action: "Use Government Prepaid Counters", details: "Look for prepaid auto/cab stands outside the main exit of railway/bus stations." },
            { action: "Use Official Devasthanam Free/Low-Cost Buses", details: "Many temple trusts run free shuttle buses for pilgrims from key transit points to the temple area." }
          ],
          applicableSectors: ["all"],
          sectorSpecific: {
            tirupati: { tip: "Use the prepaid auto stand at Tirupati Railway Station or walk to the APSRTC bus stand where direct buses to Alipiri run every 2 minutes for a nominal charge." },
            varanasi_kashi: { tip: "E-rickshaws are the cheapest way to navigate Kashi. Agree on a sharing basis price (usually ₹20-₹30 per person) before boarding." }
          }
        }
      ]
    },
    {
      id: "language_and_communication",
      name: "Language & Communication",
      icon: "🗣️",
      problems: [
        {
          id: "language_barrier",
          title: "Cannot Speak or Understand Local Language",
          description: "Struggling to communicate with local staff, drivers, or vendors, and signs are not in your native language.",
          severity: "low",
          humanThinking: [
            { step: 1, thought: "Use simple English/Hindi keywords or hand gestures.", reasoning: "Basic gestures for food, water, toilet, and directions are universally understood." },
            { step: 2, thought: "Open Google Translate on your phone and download the local language pack offline.", reasoning: "Translating words via camera scanner helps read signs instantly." }
          ],
          solutions: [
            { action: "Use Translation Apps with Audio", details: "Speak into Google Translate and play the translated audio in Telugu/Tamil/Odia to the local person." },
            { action: "Seek Help from Multi-lingual Volunteers", details: "Temple help desks have staff who speak multiple languages (usually Hindi, English, and regional languages)." }
          ],
          applicableSectors: ["all"],
          sectorSpecific: {
            sabarimala: { tip: "Kerala Police and volunteers speak Malayalam, Tamil, Telugu, Kannada, and Hindi. Look for volunteers wearing 'Swami Seva' armbands." }
          }
        }
      ]
    },
    {
      id: "safety_and_emergency",
      name: "Safety & Emergency",
      icon: "🚨",
      problems: [
        {
          id: "theft_pickpocketing",
          title: "Wallet or Phone Stolen",
          description: "Your pockets were picked, and you have lost all cash, mobile, and credit cards in a crowded path.",
          severity: "high",
          humanThinking: [
            { step: 1, thought: "Deactivate all bank cards and mobile wallets immediately.", reasoning: "Prevents thieves from making unauthorized contactless payments or locking you out of accounts." },
            { step: 2, thought: "Remember your emergency contact numbers.", reasoning: "You need to call family to block your SIM and transfer emergency money." }
          ],
          solutions: [
            { action: "Block SIM and Cards Immediately", details: "Borrow a phone from the temple help desk to call your bank or log in to net banking to block cards." },
            { action: "File a Police Complaint (FIR)", details: "Go to the local temple police station to register a complaint. A copy of the FIR is required to claim insurance or travel back." }
          ],
          applicableSectors: ["all"],
          sectorSpecific: {
            varanasi_kashi: { tip: "Be extremely vigilant at Dashashwamedh Ghat during Ganga Aarti. Keep wallets in front pockets and hold backpacks from the front." },
            sabarimala: { tip: "Pamba base camp crowds are high. Avoid carrying excessive cash. Keep money in multiple pockets rather than a single wallet." }
          }
        }
      ]
    },
    {
      id: "rituals_and_customs",
      name: "Rituals & Customs",
      icon: "🧎",
      problems: [
        {
          id: "dress_code_violation",
          title: "Turned Away Due to Dress Code",
          description: "You wore jeans, shorts, or western clothing, and the guards at the entrance gate refused to let you pass.",
          severity: "medium",
          humanThinking: [
            { step: 1, thought: "Do not argue with the security staff.", reasoning: "Dress codes are based on local traditions and Agama Shastra. Arguing will not help and might lead to denial of entry." },
            { step: 2, thought: "Search for a nearby shop selling traditional wraps (Dhoti/Saree/Sveshti).", reasoning: "Shops near the entrance always sell cheap traditional clothes for pilgrims caught off-guard." }
          ],
          solutions: [
            { action: "Purchase/Rent traditional wear", details: "Buy a simple cotton dhoti (for men) or a traditional shawl/wrap from shops near the entrance. You can wrap it over your pants/clothing." },
            { action: "Change at Public Bathrooms", details: "Go to the nearest public washroom or dormitory to change into traditional attire." }
          ],
          applicableSectors: ["all"],
          sectorSpecific: {
            tirupati: { tip: "Strict dress code is enforced for Kalyanotsavam and LGD. Men must wear Dhoti and Uttareeyam. Women must wear Saree or Churidar with Dupatta." },
            madurai_meenakshi: { tip: "Western dresses, lungis, and caps are strictly banned. Buy a temporary wrap-around dhoti from the stalls on Chithirai Street." }
          }
        }
      ]
    },
    {
      id: "money_and_payments",
      name: "Money & Payments",
      icon: "💵",
      problems: [
        {
          id: "upi_network_down",
          title: "UPI / Digital Payments Failing",
          description: "Mobile network is jammed due to heavy crowd, and you cannot make digital payments (GPay/Paytm) for food or transport.",
          severity: "medium",
          humanThinking: [
            { step: 1, thought: "Always carry some liquid cash in lower denominations (₹50, ₹100).", reasoning: "Remote or highly congested temple areas suffer from regular mobile network congestion." },
            { step: 2, thought: "Check if the vendor has a Wi-Fi hotspot you can connect to.", reasoning: "Many merchants share their internet connection to receive payments." }
          ],
          solutions: [
            { action: "Withdraw cash from a nearby ATM", details: "Walk away from the high-congestion zone where the network is stronger and find an ATM.", "mapCommand": { "action": "find_poi", "query": "ATM" } },
            { action: "Use Temple Official Cash Counters", details: "Official temple ticket/prasadam counters accept card payments and have dedicated high-speed wired internet." }
          ],
          applicableSectors: ["all"],
          sectorSpecific: {
            sabarimala: { tip: "In Pamba and Sannidhanam, mobile signals are very weak due to mountain terrain. Bring sufficient physical cash from Laha or Nilackal." },
            kedarnath: { tip: "Mobile networks are highly unreliable at 11,000 feet. Carry hard cash for all mule, chopper, and food transactions." }
          }
        }
      ]
    },
    {
      id: "weather_and_season",
      name: "Weather & Season",
      icon: "🌧️",
      problems: [
        {
          id: "scorching_heat",
          title: "Extreme Hot Floor Burning Feet",
          description: "The temple stone flooring is burning hot, and you are unable to walk barefoot from the gate to the sanctum.",
          severity: "medium",
          humanThinking: [
            { step: 1, thought: "Look for wet white paths or coir mats laid on the ground.", reasoning: "Temples lay damp mats to protect pilgrims from heat. Walking off them will burn your soles." },
            { step: 2, thought: "Wear thick cotton socks if the temple rules allow them.", reasoning: "Most temples permit plain socks even though leather footwear is banned." }
          ],
          solutions: [
            { action: "Walk strictly on Coir Carpets", details: "Identify the carpet pathways which are continuously sprinkled with water by volunteers." },
            { action: "Wear Temple-Approved Socks", details: "Buy a cheap pair of cotton socks from vendors outside. It acts as an insulation layer from the hot stones." }
          ],
          applicableSectors: ["all"],
          sectorSpecific: {
            puri_jagannath: { tip: "The open stone floor gets extremely hot. Walk strictly on the wet jute mats laid on the eastern gate entrance." },
            somnath: { tip: "The pathway near the sea is hot but has coir mats. Try to visit during early morning (6 AM - 9 AM) or evening (5 PM - 9 PM) to avoid high heat." }
          }
        }
      ]
    }
  ]
};

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

fs.writeFileSync(
  path.join(dataDir, 'pilgrimProblems.json'),
  JSON.stringify(database, null, 2),
  'utf8'
);

console.log('✅ Pilgrim Problems Database created successfully!');
