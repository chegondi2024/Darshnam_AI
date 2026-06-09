import { callGroqAi, isGroqEnabled } from "./aiProvider";
import { decodePlus } from '../utils/pluscode';
import { getOptimalVisitWindow, predictWaitTimeHours } from "./predictionService";
import { MASTER_PROJECT_INTEL, getProjectBriefing } from "./masterMissionIntel";
import { panchangamService } from "./panchangamService";

const hasValidKey = isGroqEnabled();

const GLOBAL_MISSION_GRID = [
   { id: 'temple', name: 'Srivari Temple', coords: [13.6833, 79.3474], type: 'core' },
   { id: 'mahadwaram', name: 'Mahadwaram', coords: [13.6831, 79.3476], type: 'indoor' },
   { id: 'vqc2', name: 'VQC-2 (General)', coords: [13.6850, 79.3480], type: 'queue' },
   { id: 'alipiri', name: 'Alipiri Mettu', coords: [13.6500, 79.4000], type: 'gate' },
   { id: 'srivari_mettu', name: 'Srivari Mettu', coords: [13.6080, 79.4520], type: 'gate' },
   { id: 'PAC1', name: 'PAC-1 (M9H2+5C5)', coords: (function(){try{const d=decodePlus('M9H2+5C5'); return d && d.latitudeCenter ? [d.latitudeCenter,d.longitudeCenter] : [13.6285,79.4215]}catch(e){return [13.6285,79.4215]}})(), type: 'pac' },
   { id: 'PAC2', name: 'PAC-2 (M9G2+VCR)', coords: (function(){try{const d=decodePlus('M9G2+VCR'); return d && d.latitudeCenter ? [d.latitudeCenter,d.longitudeCenter] : [13.6280,79.4195]}catch(e){return [13.6280,79.4195]}})(), type: 'pac' },
   { id: 'PAC3', name: 'PAC-3 (M9H3+34H)', coords: (function(){try{const d=decodePlus('M9H3+34H'); return d && d.latitudeCenter ? [d.latitudeCenter,d.longitudeCenter] : [13.6505,79.4005]}catch(e){return [13.6505,79.4005]}})(), type: 'pac' },
   { id: 'PAC4', name: 'PAC-4 (M9M2+22R)', coords: (function(){try{const d=decodePlus('M9M2+22R'); return d && d.latitudeCenter ? [d.latitudeCenter,d.longitudeCenter] : [13.6295,79.4175]}catch(e){return [13.6295,79.4175]}})(), type: 'pac' },
   { id: 'PAC5', name: 'PAC-5 (M9H3+623)', coords: [13.6780125, 79.352546875], type: 'pac' },
   { id: 'cloak_room_main', name: 'Main Cloak Room (Locker)', coords: [13.6842, 79.3508], type: 'locker' },
   { id: 'toilet_complex_1', name: 'Public Toilet Complex 01', coords: [13.6843, 79.3512], type: 'toilet' },
   { id: 'toilet_complex_2', name: 'Public Toilet Complex 02', coords: [13.6825, 79.3465], type: 'toilet' },
   { id: 'tiruchanoor', name: 'Tiruchanoor Ammavari', coords: [13.6080, 79.4520], type: 'temple' },
   { id: 'govindaraja', name: 'Sri Govindaraja Swamy', coords: [13.6300, 79.4150], type: 'temple' },
   { id: 'kapila_theertham', name: 'Kapila Theertham', coords: [13.6496, 79.4184], type: 'temple' },
   { id: 'railway_station', name: 'Tirupati Station', coords: [13.6276, 79.4190], type: 'station' },
   { id: 'bus_stand', name: 'Alipiri Bus Complex', coords: [13.6490, 79.4010], type: 'transit' },
   { id: 'priority_counter', name: 'Priority Darshan Counter (Seniors)', coords: [13.6828, 79.3470], type: 'health' },
   { id: 'medical_center', name: 'Main Medical Center', coords: [13.6845, 79.3505], type: 'health' }
];

// GRAND SACRED KNOWLEDGE DATABASE — COMPREHENSIVE PILGRIMAGE INTELLIGENCE
const SACRED_KNOWLEDGE = {
   darshan: {
      'SSD': 'Slotted Sarva Darshan (Free Slot). Token from Tirupati city counters. [Wait: Synchronized via Live Telemetry]. Token counters open 6AM at Alipiri, PAC-1, PAC-2, PAC-3.',
      'SED': 'Special Entry Darshan (Rs. 300). Book online at tirupatibalaji.ap.gov.in. [Wait: Synchronized via Live Telemetry]. Bring printout + ID.',
      'DIVYA': 'Divya Darshan. 100% FREE. Only for foot pilgrims who climb Alipiri (3550 steps) or Srivari Mettu. No booking needed. [Wait: Variable based on climb].',
      'SARVA': 'Free Sarvadarshan for ALL pilgrims. No ticket. No booking. Direct queue at VQC. [Wait: Synchronized via Live Telemetry].',
      'VIP': 'VIP / Seva Pass / Donor Pass (Rs.1500+). Entry near Mahadwaram. [Wait: Minimum walk-in]. Book at TTD counters only.',
      'SRIVANI': 'SRIVANI Trust VIP Break Darshan. Requires Rs. 10,000 donation to trust + Rs. 500 ticket cost. Direct fast-track entry.',
      'VIRTUAL': 'Virtual Seva Darshan. Participate in Sevas online and get Rs. 300 equivalent Darshan entry within 1 year.',
      'SUPADHAM_INFANT': 'Infant Darshan (Under 1 Year). Entry through Supadham. FREE for parents and siblings under 12. No online booking, bring Age Proof.',
      'SUPADHAM_NRI': 'NRI & Defense Personnel Darshan. Entry via Supadham. Rs. 300 ticket purchased on spot. Bring original Passport/Visa or Military ID.',
      'ANGAPRADAKSHINAM': 'Angapradakshinam (Rolling around sanctum). Free tokens issued at 2:00 PM the day before at CRO Tirumala. Wet clothes mandatory.',
      'SUPRABHATA': 'Suprabhata Seva: Early morning 3AM. Ticket: Rs.500. Online booking mandatory. Limited 90 seats.',
      'THOMALA': 'Thomala Seva: 3:30AM. Flower garland offering. Rs.500.',
      'KALYANOTSAVAM': 'Sacred Marriage of the Lord. Daily 10AM. Rs.750. Couples allowed.'
   },
   accommodation: {
      'PAC_1_SRINIVASAM': 'Opposite RTC Bus Stand (City). Rs. 200 (Non-AC), Rs. 400 (AC). Ideal for budget pilgrims.',
      'PAC_2_VISHNU_NIVASAM': 'Opposite Railway Station (City). Rs. 200 to Rs. 500. Highly accessible.',
      'PAC_3_ALIPIRI': 'Near foot-hill start. Basic free rooms + paid locker facility.',
      'PAC_4_MADHAVAN': 'Near Tirumala bypass. Free accommodation for ordinary pilgrims.',
      'COTTAGES_TIRUMALA': 'Padmavathi GH, Varahaswamy GH, ANC, SMC. Rs. 500 to Rs. 2000+. Book via official portal.',
      'LOCKERS': 'Free Safe Lockers at all PACs and Main Cloak Room. Electronic lockers: Rs. 10 deposit.'
   },
   laddu_intelligence: {
      'FREE_QUOTA': '1 free laddu per pilgrim completing darshan. Collected at Srivari Seva Sadan.',
      'PAID_LADDU': 'Exceeding quota laddus: Rs.50 each. Token required from counters behind the temple (48 counters total).',
      'UPI_KIOSKS': 'NEW: Digital kiosks installed at all 48 counters. Scan UPI to buy laddus instantly. No cash needed.',
      'LOCATION': 'Primary collection point is near the Vimanadwaram exit. [Wait: Synchronized via Live Telemetry].'
   },
   sacred_spots: {
      'TEERTHAMS': 'Akasa Ganga (hot springs), Papavinasam (curse removal), Silathoranam (natural arch).',
      'LOCAL': 'Kapila Theertham (at hill base), Govindaraja Swamy (city center), Padmavathi Temple (Tiruchanoor).'
   },
   priority_protocol: {
      who_is_eligible: 'Senior Citizens (65+ years), Differently Abled (Divyang), and Heart Patients with medical proof.',
      id_documents: 'MANDATORY: Original Aadhar Card + Age Proof. For medical priority: Original Discharge Summary / Medical Certificate.',
      process: '1. Report to the Special Entry Gate near Mahadwaram (Priority Counter). 2. Verification of documents. 3. Rs. 300 SED ticket price applies. 4. Direct entry with minimum walk (wheelchairs available).',
      timings: 'Daily across 2 slots: 10:00 AM and 03:00 PM. Arrive 1 hour early.',
      checkpoints: 'Wheelchair assistance is FREE. Do not pay anyone for skip-queue. TTD staff will assist personally.'
   },
   festival_hub: {
      brahmotsavam: {
         name: 'Annual Srivari Brahmotsavam',
         date: 'September/October (Pre-Winter)',
         booking_site: 'https://ttdevasthanams.ap.gov.in',
         mandate: 'Extreme rush. Free darshan (Sarvadarshan) might be limited during Vahana Sevas. Book SED well in advance.',
         events: 'Garuda Seva (Peak Day), Rathotsavam, Chakra Snanam.'
      },
      vaikunta_ekadasi: {
         name: 'Vaikunta Ekadasi',
         date: 'December/January',
         booking_site: 'https://ttdevasthanams.ap.gov.in',
         desc: 'Opening of Vaikunta Dwaram for 10 days. Special tokens required for entry.'
      }
   },
   medical_sos: 'Emergency Ambulance: 108. TTD Main Hospital: 0877-2234567. Medical centers at PAC-1, 2, 3 and inside VQC.',
   facilities: {
      toilets: 'Free clean toilets at Complex 01 (Near VQC) and Complex 02 (Near Mahadwaram). Open 24 hours. [Node: toilet_complex_1 / toilet_complex_2]',
      lockers: 'Free safe lockers available at Main Cloak Room (Near PAC-4/5). Secure for luggage and electronics. [Node: cloak_room_main]',
      wheelchair: 'Wheelchairs and priority darshan for senior citizens (65+) and differently-abled. Apply at Priority Counter node on map. [Node: priority_counter]',
      baby_care: 'Baby care rooms at PAC-1, PAC-2, PAC-3. Free feeding and changing facilities.',
      lost_found: 'Lost & Found: Tirumala Police Station. TTD Help Desk at each PAC. Phone: 0877-2264444.',
      atm: 'ATMs at PAC-1, PAC-2, Brahmin street, near Mahadwaram. SBI, Canara, Andhra Bank.',
      mobile_charging: 'Free mobile charging points at all PAC complexes. Carry your own cable.'
   },
   timings: {
      overview: 'Temple is open 24/7, but Darshan slots vary. Morning flow: 5:00 AM – 11:00 AM. Evening flow: 4:00 PM – 10:00 PM. VQC compartment gates open based on crowd pressure.',
      special: 'VIP Darshan usually between 10:00 AM – 12:00 PM. No VIP entry on Brahmotsavam or heavy festival days.',
      best_time: 'Shortest wait times: Tuesday/Wednesday 3:00 AM – 6:00 AM.'
   },
   head_tonsure: {
      meaning: 'Mottai (Tonsure) offered as a sacred vow to Lord Venkateswara. Hair = ego, Tonsure = surrender.',
      location: 'Kalyana Katta (Tonsure Hall): Near PAC-2, Vishnu Nivasam area. Open 5AM-11PM.',
      cost: 'Completely FREE at TTD Kalyana Katta. Blade + service included. No tips needed.',
      process: 'Queue: 30-60 mins usually. Barbers for men, women, and children available.'
   },
   best_time: {
      months: 'October-February: Best weather (18-25°C), smaller crowds.',
      avoid: 'Avoid: April-June (35-40°C heat). Brahmotsavam September (1 lakh+ per day). Vaikuntha Ekadasi December (5 lakh pilgrims!).',
      days: 'Tuesday-Thursday least crowded. Avoid Friday, Saturday, Sunday.',
      arrival: 'Arrive 3AM-5AM for shortest queue. Weekday morning arrivals are ideal.'
   },
   what_to_carry: {
      must: 'Aadhar card (MANDATORY), photo ID, SED/SSD ticket printout if applicable.',
      clothing: 'Traditional dress as per dress code. Extra pair of clothes. Light sweater for early morning.',
      others: 'Water bottle, light snacks, small bag (no large luggage), cash Rs.500-1000.',
      dont_carry: 'Leather items, alcohol, non-veg food, camera near sanctum, sharp objects.'
   },
   helplines: {
      ttd_main: '0877-2264444',
      toll_free: '1800-425-1333 (Toll Free 24/7)',
      emergency: '0877-2264541',
      police: '0877-2234100 (Tirumala Police)',
      ambulance: '108',
      ap_tourism: '1800-425-2121',
      website: 'tirupatibalaji.ap.gov.in | tirumala.org'
   },
   routes: {
      'ALIPIRI_GHAT': '18km uphill via First Ghat Road. 45-60 mins by vehicle.',
      'ALIPIRI_FOOT': '9km uphill (3550 steps). 3-4 hours by foot. Recommended for Divya Darshan.',
      'METTU_FOOT': '2.1km steep climb. 1-2 hours by foot. Recommended for speed.',
      'SECOND_GHAT': 'Second Ghat Road: 20km, one-way down only for vehicles.'
   },
   emergency_exit: {
      from_tirumala_hill: {
         to_bus_station: 'From Tirumala: Take TTD Free Bus from Vishnu Nivasam Bus Stop. Every 10-15 mins. Reaches Tirupati APSRTC in 1-1.5 hours.',
         to_railway_station: 'Take TTD free bus to Tirupati city, then auto 5 mins to Railway Station. Total ~1.5 hours.',
         taxi: 'Taxi from Tirumala to Tirupati: Rs.300-500. Available at Vishnu Nivasam taxi stand.'
      },
      from_queue_area: {
         step1: 'STEP 1: Inform TTD staff at your queue checkpoint. Request Emergency Exit pass.',
         step2: 'STEP 2: Exit via LEFT side gate. Follow GREEN arrow boards.',
         step3: 'STEP 3: Walk to Vishnu Nivasam Bus Stand — 5 mins from VQC.',
         step4: 'STEP 4: Board TTD Free Bus OR hire taxi to Tirupati city.',
         emergency_ttd_helpline: 'TTD Helpline: 1800-425-1333 | Emergency: 0877-2264541'
      },
      transport_from_city: {
         bus_stand: 'APSRTC Bus Stand: Buses to Hyderabad, Vijayawada, Bangalore, Chennai every 30 mins.',
         railway: 'Tirupati Railway Station (3 km from Bus Stand). Trains to Chennai, Hyderabad, Delhi, Mumbai.',
         airport: 'Tirupati Airport (15 km). Flights to Hyderabad, Chennai, Bangalore, Delhi.'
      }
   },
   sevas: {
      intro: 'TTD Sevas are special religious services. Most require advance booking at tirupatibalaji.ap.gov.in',
      suprabhata: 'Suprabhata Seva: 3AM. Rs.500. Waking the Lord with hymns. Limited 90 seats. Book 45+ days in advance.',
      thomala: 'Thomala Seva: 3:30AM. Rs.500. Flower garland offering. Book online.',
      archana: 'Archana (Astothara): Rs.120. Available all day at counters. No advance booking needed.',
      kalyanotsavam: 'Kalyanotsavam (Divine Marriage): Daily 10AM. Rs.750. Witness the celestial wedding of Lord and Goddess.',
      sahasra_deepam: 'Sahasra Deepalankara Seva: 6PM-7PM. Rs.500. 1000 lamps illumination. Online booking.',
      vasanta_puja: 'Vasanta Puja: Rs.500. Seasonal flower offering. Online booking.',
      nitya_kalyanotsavam: 'Nitya Kalyanotsavam: Rs.750 per couple. Daily. You can participate in the celestial wedding.',
      ekanta: 'Ekanta Seva: 12AM-1AM. Rs.2000. Private after-hours darshan. Very limited. Book 90+ days in advance.',
      vip_darshan: 'VIP Darshan / Special Entry: Rs.300 (SED) to Rs.1500+. Online booking mandatory for SED.'
   },
   online_booking: {
      website: 'Official site: tirupatibalaji.ap.gov.in (TTD Official Portal)',
      sed_steps: 'SED Booking: 1. Visit tirupatibalaji.ap.gov.in 2. Register/Login 3. Click "Darshan" 4. Select SED Rs.300 5. Choose date & slots 6. Pay online 7. Download e-ticket 8. Carry printout + Aadhar to temple.',
      seva_booking: 'Seva Booking: Same portal. Click "Sevas" section. Most open 30-45 days in advance. Set alarm for midnight when slots open.',
      ssd_token: 'SSD Token (Free Slot): Physical token from Tirupati city counters. Open 6AM. Lines from 3AM. Token = specific date + time slot. Online SSD: pilgrimcard.ttdsevaonline.com',
      pac_booking: 'PAC Room Booking: tirupatibalaji.ap.gov.in → Accommodation → Select PAC, dates, room type. Rooms fill up fast — book 2 weeks in advance.',
      payment: 'Accepted: Debit Card, Credit Card, Net Banking, UPI. No cash payment on portal.',
      cancellation: 'Cancellation: 48 hours before = full refund. Within 48 hours = no refund.'
   },
   vqc_system: {
      what_is: 'VQC = Vaikunta Queue Complex. The main queue complex that leads pilgrims from entry to the temple sanctum.',
      compartments: 'Has multiple compartments (numbered). Each compartment holds ~200-300 pilgrims. You wait until your compartment is called.',
      flow: 'Flow: Queue Line → Compartment Entry → VQC Inner Hall → Mahadwaram → Sanctum Sanctorum (Darshan) → Exit.',
      duration: 'Time inside VQC to Darshan: 30-45 minutes. Movement is continuous — do not stop.',
      rules: 'No sitting inside VQC. Move forward. Do not use mobile. Keep together with family. Hold Prasadam cards ready.'
   },
   photography_rules: {
      outside: 'Photography allowed outside the temple complex and in queuing areas.',
      inside_temple: 'Photography STRICTLY PROHIBITED inside the temple and near the sanctum. Cameras/phones must be in pockets.',
      drone: 'Drones are completely BANNED in the entire Tirumala hill area.',
      selfie: 'No selfies near the sanctum. TTD security will confiscate camera if caught inside temple.',
      allowed_zones: 'Good photo spots: Swami Pushkarini lake, Divya Darshana entrance, Alipiri footpath viewpoints, Papavinasanam dam.'
   },
   parking: {
      at_alipiri: 'Vehicles must park at Alipiri Mettu or Tirumala TTD parking lots. No private vehicles on ghat road without pass.',
      ttd_parking: 'TTD Parking at Alipiri: Rs.50 for 2-wheelers, Rs.100 for cars, Rs.200 for SUVs. 24-hour parking available.',
      ghat_road: 'Only TTD buses and vehicles with special pass allowed on ghat road. Private vehicles go by online vehicle pass from TTD.',
      two_wheeler: '2-wheelers not recommended on ghat road. Use TTD bus service instead.',
      vehicle_pass: 'Vehicle Pass online: tirupatibalaji.ap.gov.in → Services → Vehicle Pass. Rs.300-500. Apply 2 weeks before visit.'
   },
   children: {
      entry: 'Children of ALL ages allowed for darshan. No ticket required for children below 12 for Free Darshan.',
      sed_children: 'SED ticket: Children (5-12): Rs.150. Below 5: FREE.',
      best_darshan: 'For children: Consider early morning darshan (5AM-7AM) when crowds are smaller.',
      facilities: 'Baby care rooms at PAC-1, 2, 3. Milk/food stalls near rest areas. Prams allowed in queue lines.',
      vip_option: 'For families with young children: VIP Darshan is strongly recommended to avoid long queues with kids.'
   },
   donations: {
      hundi: 'Hundi (Donation Box): The famous golden hundi near the sanctum. Pilgrims drop cash as an offering to the Lord.',
      online_donation: 'Online donation: tirupatibalaji.ap.gov.in → Donations. Any amount accepted. 80G tax benefits apply.',
      hair_donation: 'Hair (Mottai) is also a form of donation. TTD sells donated hair in international auctions for crores of rupees which funds temple activities.',
      annadanam: 'You can sponsor Annadanam (free meals) for pilgrims. Rs.1800 sponsors food for 100 pilgrims. Contact TTD for seva booking.',
      amounts: 'Seva Donations: Rs.1000 to crores. All receipts provided with 80G certificate for income tax benefit.'
   },
   digital_payments: {
      at_temple: 'UPI/Digital payments accepted at: Ladu counters, TTD canteens, paid accommodation, online portal.',
      atm: 'ATMs available on Tirumala hill. SBI, Canara, Andhra Bank. Sometimes experience heavy traffic — carry some cash.',
      cash_recommended: 'Carry cash Rs.500-1000 for small purchases, autos, and emergency situations.',
      gpay_phonepe: 'Google Pay, Phone Pe, Paytm all work at most TTD counters. UPI QR codes displayed at payment points.'
   },
   nearby_attractions: {
      chandragiri_fort: 'Chandragiri Fort: 12km from Tirupati. Mughal-era fort. Entry: Rs.15 (Indian), Rs.200 (Foreign). Worth visiting.',
      srikalahasti: 'Srikalahasti Temple: 36km. Famous Vayu Linga, Rahu-Ketu Dosha remedies. Must visit for astrology believers.',
      iskcon_tirupati: 'ISKCON Temple Tirupati: Near Railway Station. Beautiful temple. Free Prasadam. Open 5AM-8PM.',
      kapila_theertham: 'Kapila Theertham (Sacred hot springs): 3km from bus stand. Lord Shiva temple. Holy bath.',
      govindaraja: 'Sri Govindaraja Swamy Temple: In city center. Same deity as Tirumala. Shorter queue.',
      tada_falls: 'Tada Falls (Ubbalamadugu): 50km from Tirupati. Beautiful waterfall. Weekend picnic spot.',
      nagalapuram_beach: 'Nagalapuram Beach: 70km. Secluded beach near the Eastern Ghats. Great for day trips.'
   },
   languages: {
      supported: 'TTD staff speak: Telugu, Hindi, Tamil, English, Kannada, Malayalam.',
      helpdesk: 'Multi-language help desks at all PAC complexes and VQC entry.',
      useful_telugu: 'Useful Telugu phrases: "Darshanimu eppudu?" (When is Darshan?), "Pasi ledhu" (I am hungry), "Help kavali" (Need help), "Dormitory undi?" (Is dormitory available?)',
      guide: 'TTD official guides available at Rs.300-500 for 3 hours. Book at PAC-1 help desk.'
   },
   brahmotsavam: {
      when: 'Brahmotsavam: 9-day annual festival. Usually in September (date varies by Telugu calendar).',
      crowd: 'Crowd: 5 lakh+ pilgrims daily. Most crowded time of the year. SED wait: 6+ hours. Free darshan: 30+ hours.',
      special: 'Special events: Garuda Seva (Lord on Garuda vehicle), Rathotsavam (Chariot procession), Chakrasnanam.',
      book_early: 'Book accommodation 6 months in advance for Brahmotsavam. All TTD rooms and city hotels fill up.',
      avoid: 'Avoid Brahmotsavam if you want peaceful darshan. Come 2 weeks before or after.'
   },
   // ⚠️ BRUTAL REALITY — SACRED TRUTHS (No Sugarcoating)
   brutal_reality: {
      darshan_experience: [
         'Darshan Duration: 2-5 SECONDS ONLY. You wait 15 hours for a few seconds of sight.',
         'Sactum Chaos: Security will push you forward immediately. No time for long prayers.',
         'Heavy Pushing: Near the deity, physical pressure is at its peak. Guards push hard to maintain flow.',
         'Flow Speed: You have zero control. You move at the speed of the crowd behind you.'
      ],
      booking_wars: [
         'Sold Out: Monthly quotas vanish in 5-10 minutes. 10:02 AM is often too late.',
         'Bot Activity: Agents and bots often grab slots faster than real users can login.',
         'Payment Stress: Server overload causes payment failures. Money deducted, no ticket generated.',
         'OTP Lag: Session expires while waiting for OTP during peak booking.'
      ],
      accommodation_black_market: [
         'Zero Availability: Online rooms gone instantly. Physical arrival without booking = sleeping on roads/vehicles.',
         'Black Market: Unofficial agents sell ₹500 rooms for ₹2000+ near the hill base.',
         'Hygiene Crisis: Overcrowded dormitories and high noise levels in free halls.'
      ],
      transport_fatigue: [
         'Ghat Road Jams: 1-hour climb can turn into 4 hours during festivals.',
         'Footpath Exhaustion: Alipiri/Mettu are physically demanding. Many start without preparation and faint.',
         'Parking Chaos: Limited parking at Tirumala causes long searches and random far-off parking.'
      ],
      harsh_truth: 'This is a demand vs capacity explosion. 100,000 pilgrims vs 20,000 capacity. Tech helps, but cannot fix overcrowding. Plan for EXHAUSTION.'
   },
   // END BRUTAL REALITY
   free_darshan_problems: {
      extreme_wait: 'REALITY: Free Darshan (Sarva Darshan) = 8 to 20+ hours waiting. Not exaggeration. Festival days = 24+ hours. Example: Enter 6PM → darshan next day morning.',
      crowd_pressure: 'REALITY: Very tight queues, zero personal space. Kids & elderly struggle badly. Elderly people faint in long queues. Parents carry kids for hours. Physical exhaustion is REAL.',
      no_timing_control: 'REALITY: You DO NOT know your exact darshan time. Depends entirely on crowd flow. Same entry time → one person gets darshan in 8 hrs, another in 15 hrs. No guarantee.',
      facility_issues: 'REALITY: Toilets are limited in queue areas. Food/water sometimes insufficient. People avoid drinking water to avoid toilet breaks → dehydration risk. Carry your OWN water bottle.',
      mental_stress: 'REALITY: Long waiting + uncertainty = irritation and frustration. Queue cutting arguments are common. Fights happen. Arrives with devotion, struggles with stress. Mental preparation is CRITICAL.',
      survival_tips: [
         'Arrive Tuesday-Wednesday 3AM-5AM for shortest queues (avoid weekends).',
         'CARRY water bottle — TTD refills it. Dehydration is the #1 risk.',
         'Wear comfortable flat footwear. You will STAND for hours.',
         'Bring light snacks (biscuits, fruits) — queue food is insufficient.',
         'Elderly & children: SERIOUSLY consider SED (Rs.300) instead.',
         'If you feel dizzy, inform TTD volunteer IMMEDIATELY. First Aid available.',
         'Do NOT leave queue for bathroom — you LOSE your position.',
         'Mental prep: Accept 10-15 hours wait. If shorter, be grateful.'
      ]
   },
   ticket_darshan_problems: {
      still_long_wait: 'REALITY: SED ticket (Rs.300) does NOT mean instant darshan. Still 2-6 hours waiting. Slot 10AM → actual darshan 2PM is NORMAL. Ticket reduces waiting, NOT eliminates it.',
      slot_mismanagement: 'REALITY: People do not follow reporting time. 1000-person slot → 2000 people show up. Overcrowding happens anyway. TTD staff overwhelmed.',
      booking_issues: 'REALITY: Tickets sell out in SECONDS online. Website/app glitches are common. Payment deducted but ticket NOT generated — happens frequently. Always screenshot your payment.',
      travel_stress: 'REALITY: Need exact date + time planning. Miss your slot = ticket WASTED, no refund. Traffic delay on ghat road = missed darshan. Arrive 2 hours BEFORE your slot.',
      no_vip_feel: 'REALITY: Final darshan line merges ALL categories (Free, SED, VIP). Everyone pushed during final 10-20 seconds near the deity. No special treatment at sanctum.',
      survival_tips: [
         'Book SED 30-45 days in advance. Set alarm for midnight when slots open.',
         'Screenshot EVERYTHING — booking confirmation, payment receipt, e-ticket.',
         'Arrive 2 HOURS before your slot time. Give buffer for traffic/delays.',
         'Carry PRINTED ticket + Aadhar. Phone battery may die after long wait.',
         'Even with ticket, carry water and snacks. 2-6 hour wait is normal.',
         'If payment deducted but no ticket → call TTD: 0877-2264444 IMMEDIATELY.'
      ]
   },
   common_problems: {
      accommodation: 'REALITY: Rooms in Tirumala are EXTREMELY hard to get. Online booking site crashes during peak times. People sleep in cars, corridors, and open areas. Book 2-4 WEEKS in advance or stay in Tirupati city.',
      transport_traffic: 'REALITY: Alipiri Ghat road traffic jams turn 1-hour journey into 3-5 hours. Bus delays are common. Weekend traffic is horrific. Solution: Travel EARLY morning (before 5AM) or late night.',
      no_realtime_info: 'REALITY: TTD provides NO clear real-time queue updates. People blindly enter queues without knowing wait time. Our AI chatbot tries to solve this — but even we estimate based on historical patterns, not live sensors.',
      health_safety: 'REALITY: Long standing causes BP issues, knee pain, back pain, dehydration, heat stroke (summer). ESPECIALLY risky for elderly, pregnant women, heart patients. Carry medicines, drink water every 30 mins.',
      brutal_truth: 'HONEST TRUTH: Ticket ≠ guaranteed comfort. Free darshan = physically exhausting. The system is overloaded — 60,000-80,000 pilgrims DAILY vs temple capacity of ~20,000. Planning poorly = guaranteed bad experience.'
   },
   smart_planning: {
      best_strategy: 'BEST STRATEGY: Visit Tuesday-Wednesday. Arrive Tirupati city by 8PM night. Sleep in hotel. Wake 2AM. Take 3AM bus. Join queue by 4AM. Expected darshan: 10AM-12PM. Total wait: 6-8 hours (best case for free darshan).',
      worst_case: 'WORST CASE: Friday/Saturday arrival. No room booking. Join queue afternoon. Wait 15-20 hours. Darshan next morning. Exhausted, hungry, frustrated. DO NOT do this.',
      golden_rules: [
         'RULE 1: Tuesday-Wednesday-Thursday ONLY for short wait.',
         'RULE 2: Book accommodation BEFORE traveling. No room = disaster.',
         'RULE 3: Arrive at queue before 5AM. After 8AM = double the wait.',
         'RULE 4: Carry water, snacks, Aadhar, comfortable shoes. Minimum luggage.',
         'RULE 5: If elderly/kids in group, BUY SED ticket. Rs.300 saves 10+ hours.',
         'RULE 6: Check our AI chatbot for current wait estimates before joining queue.',
         'RULE 7: Mental preparation — it WILL be long. Accept it as part of the offering.'
      ],
      live_prediction_tip: 'ASK ME: "What is the current wait time?" — I will give you the best estimate based on day, time, and crowd patterns. Use this BEFORE joining the queue!'
   },
   // ==========================================
   // 🚀 AI FUTURE HUB (V17.0 Integration)
   // ==========================================
   ai_future: {
      routine: {
         name: 'Nearby Temple Routine (Weekly Discipline)',
         desc: 'AI-driven schedule for weekly temple visits, emphasizing discipline and spiritual consistency.',
         intent: 'routine_planning'
      },
      productivity: {
         name: 'AI for Daily Productivity',
         desc: 'Spiritual task management, meditation timers, and dharma-aligned productivity tools.',
         intent: 'spiritual_productivity'
      },
      assistant: {
         name: 'AI Darshan Assistant',
         desc: 'Real-time proactive help for darshan booking, status updates, and crowd-navigation.',
         intent: 'darshan_help'
      },
      navigation: {
         name: 'Smart Temple Navigation',
         desc: 'Indoor mapping and precise waypoint guidance within complex temple corridors.',
         intent: 'precise_nav'
      },
      virtual: {
         name: 'AI Virtual Darshan',
         desc: 'Interactive 360/AR experiences and AI-enhanced livestreams with real-time ritual explanations.',
         intent: 'virtual_experience'
      },
      audio_guide: {
         name: 'AI Audio Guide',
         desc: 'Context-aware, multilingual AI narration triggered by your GPS location.',
         intent: 'audio_narration'
      },
      prasadam_prediction: {
         name: 'Prasadam Demand Prediction',
         desc: 'ML models to predict laddu/prasadam demand to ensure zero waste and constant availability.',
         intent: 'demand_forecast'
      },
      accommodation_planner: {
         name: 'Pilgrim Accommodation AI Planner',
         desc: 'Optimized lodging suggestions based on arrival time, budget, and group size.',
         intent: 'lodging_plan'
      },
      spiritual_guide: {
         name: 'AI Spiritual Guide',
         desc: 'Advanced RAG-powered guidance on rituals, Vedic philosophy, and personalized slokas.',
         intent: 'vedic_guidance'
      },
      marketplace: {
         name: 'Temple Marketplace AI',
         desc: 'Price transparency for ritual items, flowers, and sacred souvenirs with e-commerce integration.',
         intent: 'marketplace_pricing'
      },
      lost_found: {
         name: 'Lost & Found AI System',
         desc: 'Vision-AI matching for lost belongings or missing group members using tactical grid data.',
         intent: 'lost_found_recovery'
      },
      risk_alert: {
         name: 'AI Festival & Weather Risk Alert',
         desc: 'Proactive alerts for heatwaves, rain, or crowd surges during high-traffic festivals.',
         intent: 'safety_risk'
      },
      queue_predictor: {
         name: 'AI Queue Time Predictor',
         desc: 'Hyper-local wait time estimates for every sector using real-time vision telemetry.',
         intent: 'queue_prediction'
      },
      slot_resale: {
         name: 'Smart Darshan Slot Resale System',
         desc: 'Fair-exchange platform for cancelled slots to ensure no darshan opportunity is wasted.',
         intent: 'slot_exchange'
      },
      ritual_planner: {
         name: 'AI Ritual Planner',
         desc: 'Personalized scheduling for Pujas, Sevas, and Tonsure based on auspicious timings (Panchangam).',
         intent: 'ritual_schedule'
      },
      route_optimizer: {
         name: 'Pilgrim Route Optimizer',
         desc: 'Dynamic pathfinding to bypass congested corridors using GIS-Vision data.',
         intent: 'route_optimization'
      },
      behavior_insights: {
         name: 'Devotee Behavior Insights',
         desc: 'B2B analytics dashboard for temple management to improve pilgrim flow and satisfaction.',
         intent: 'admin_analytics'
      }
   }
};


const MISSION_ROUTES = {
   'PAC5_TEMPLE': [[13.6780125, 79.352546875], [13.6835, 79.3500], [13.6833, 79.3474]],
   'VQC_TEMPLE': [[13.6850, 79.3480], [13.6840, 79.3478], [13.6833, 79.3474]],
   'TEMPLE_LADU': [[13.6833, 79.3474], [13.6830, 79.3470], [13.6825, 79.3465]],
   'ALIPIRI_TEMPLE': [[13.6500, 79.4000], [13.6600, 79.3800], [13.6833, 79.3474]],
   'PAC1_METTU': [[13.6285, 79.4215], [13.6150, 79.4400], [13.6080, 79.4520]],
   'CITY_TO_TIRUCHANOOR': [[13.6276, 79.4190], [13.6200, 79.4350], [13.6080, 79.4520]],
   'CITY_TO_KAPILA': [[13.6285, 79.4215], [13.6400, 79.4200], [13.6496, 79.4184]],
   'CITY_TO_GOVINDARAJA': [[13.6276, 79.4190], [13.6300, 79.4170], [13.6300, 79.4150]],
   'TEMPLE_TO_BUSSTAND': [[13.6833, 79.3474], [13.6780125, 79.352546875], [13.6500, 79.4000], [13.6490, 79.4010]],
   'TEMPLE_TO_RAILWAY': [[13.6833, 79.3474], [13.6780125, 79.352546875], [13.6500, 79.4000], [13.6276, 79.4190]]
};

// NEURAL PATHFINDER HELPERS
const findNode = (name) => {
   if (!name) return null;
   const q = name.toLowerCase().replace(/[^\w\s]/g, ' ').trim();
   return GLOBAL_MISSION_GRID.find(n =>
      n.id.toLowerCase() === q.replace(/\s/g, '') ||
      n.name.toLowerCase().includes(q) ||
      q.includes(n.id.toLowerCase()) ||
      (n.id === 'vqc2' && q.includes('vqc')) // Special case alias
   );
};

export async function chatWithTirupatiAi(prompt, currentStatus, dbHistory = null) {
   // ADVANCED NEURAL FALLBACK ENGINE
   const generateFallback = (query, status) => {
      // EXTRACT USER GPS COORDS if embedded by chatbot UI
      const langMatch = query.match(/\[LANGUAGE:(\w+)\]/i);
      const targetLang = langMatch ? langMatch[1].toLowerCase() : 'en';

      // Extract coordinates from either [ASK_MAP: lat=X, lng=Y] or [user_coords: X, Y]
      let userCoords = null;
      const askMapMatch = query.match(/\[ASK_MAP:\s*lat=([\d.]+),\s*lng=([\d.]+)\]/);
      const coordsMatch = query.match(/\[user_coords:\s*([\d.]+),\s*([\d.]+)\]/);

      if (askMapMatch) {
          userCoords = [parseFloat(askMapMatch[1]), parseFloat(askMapMatch[2])];
      } else if (coordsMatch) {
          userCoords = [parseFloat(coordsMatch[1]), parseFloat(coordsMatch[2])];
      }

      const isFacilityQuery = query.includes('[ASK_FACILITY]');
      const text = query.toLowerCase().replace(/\[ASK_MAP:[^\]]+\]/, '').replace(/\[user_coords:[^\]]+\]/, '').replace(/\[language:[^\]]+\]/i, '').replace(/\[ask_facility\]/i, '').replace(/[^\w\s]/g, ' ').replace(/-/g, ' ');
      const LOCALIZED_MANTRAS = {
         en: 'Om Namo Venkatesaya',
         hi: 'ॐ नमो वेंकटेशाय',
         te: 'ఓం నమో వేంకటేశాయ'
      };
      const mantra = LOCALIZED_MANTRAS[targetLang] || LOCALIZED_MANTRAS.en;

      if (isFacilityQuery) {
         if (text.includes('shoe') || text.includes('locker') || text.includes('baggage') || text.includes('luggage') || text.includes('cloak')) {
            return {
               explanation: `${mantra}. Free Safe Lockers for shoes and baggage are available at PAC-1, PAC-2, PAC-3, and the Main Cloak Room. I have highlighted the nearest Locker Hub on your map.`,
               map_commands: [{ action: 'set_view', center: [13.6842, 79.3508], zoom: 17, label: 'Main Cloak Room (Lockers)' }],
               visual_data: { type: 'NAVIGATOR_HUB', decision: 'GO' }
            };
         }
         if (text.includes('toilet') || text.includes('washroom') || text.includes('bathroom') || text.includes('restroom')) {
            return {
               explanation: `${mantra}. Free Public Toilet Complexes are located near the Mahadwaram and VQC entry. They are open 24 hours. The nearest complex is highlighted on your map.`,
               map_commands: [{ action: 'set_view', center: [13.6843, 79.3512], zoom: 18, label: 'Public Toilet Complex' }],
               visual_data: { type: 'NAVIGATOR_HUB', decision: 'GO' }
            };
         }
         if (text.includes('prasadam') || text.includes('laddu')) {
            return {
               explanation: `${mantra}. Srivari Laddu Prasadam counters are located near the temple exit. You can purchase additional laddus using UPI directly at the counters. The counter location is highlighted.`,
               map_commands: [{ action: 'set_view', center: [13.6825, 79.3465], zoom: 18, label: 'Laddu Counters' }],
               visual_data: { type: 'NAVIGATOR_HUB', decision: 'GO' }
            };
         }
         if (text.includes('medical') || text.includes('hospital') || text.includes('emergency') || text.includes('first aid')) {
            return {
               explanation: `${mantra}. Medical Centers are available at all PACs and inside the VQC. For emergencies, contact the TTD Main Hospital. The nearest medical center is highlighted.`,
               map_commands: [{ action: 'set_view', center: [13.6845, 79.3505], zoom: 18, label: 'Medical Center' }],
               visual_data: { type: 'EMERGENCY_SOS', decision: 'CAUTION' }
            };
         }
      }

      // MAP-SPECIFIC FALLBACKS (Restaurants, Weather, Traffic)
      if (text.includes('restaurant') || text.includes('food') || text.includes('eat') || text.includes('hungry') || text.includes('hotel')) {
          return {
              explanation: `${mantra}. Sacred Dining Intel: In Tirupati/Tirumala, visit TTD Annaprasadam for free meals. For restaurants, try Seshadri/Bhimas in the city. High density detected at Laddu counters.`,
              visual_data: { type: 'INFO', decision: 'GO' }
          };
      }
      
      if (text.includes('weather') || text.includes('rain') || text.includes('hot') || text.includes('temperature')) {
          const w = status.weather || {};
          return {
              explanation: `${mantra}. Meteorological Pulse: Condition: ${w.condition || 'Clear'}. Temp: ${w.temp || '28'}°C. Comfort: ${w.comfort || 'Normal'}. Recommend carrying a water bottle.`,
              visual_data: { type: 'INFO', decision: 'GO' }
          };
      }

      if (text.includes('traffic') || text.includes('ghat') || text.includes('road')) {
          const t = status.traffic_intelligence || {};
          return {
              explanation: `${mantra}. Transit Synchronicity: Up-Ghat: ${t.up_ghat?.status || 'Flowing'}. Down-Ghat: ${t.down_ghat?.status || 'Clear'}. Toll Wait: ${t.toll_wait || '15m'}.`,
              visual_data: { type: 'INFO', decision: 'GO' }
          };
      }

      // CURRENT LOCATION ROUTER (GPS-Powered Live Navigation)
      const hasMyLocation = text.includes('my location') || text.includes('current location') || text.includes('from here') || text.includes('navigate to') || text.includes('take me to') || text.includes('where i am');
      if (hasMyLocation && userCoords) {
         const destCandidates = [
            { kw: ['bus stand', 'bus station', 'apsrtc', 'bustand'], id: 'bus_stand' },
            { kw: ['railway', 'train', 'station'], id: 'railway_station' },
            { kw: ['temple', 'tirumala', 'srivari'], id: 'temple' },
            { kw: ['alipiri'], id: 'alipiri' },
            { kw: ['pac1', 'pac 1', 'srinivasam'], id: 'PAC1' },
            { kw: ['pac2', 'pac 2', 'vishnu nivasam'], id: 'PAC2' },
            { kw: ['pac5', 'pac 5', 'venkatadri'], id: 'PAC5' },
            { kw: ['kapila', 'theertham'], id: 'kapila_theertham' },
            { kw: ['tiruchanoor', 'padmavathi', 'ammavari'], id: 'tiruchanoor' },
            { kw: ['govindaraja'], id: 'govindaraja' },
            { kw: ['vqc', 'queue', 'complex'], id: 'vqc2' },
         ];
         let destNode = null;
         for (const c of destCandidates) {
            if (c.kw.some(k => text.includes(k))) {
               destNode = GLOBAL_MISSION_GRID.find(n => n.id === c.id);
               break;
            }
         }
         if (destNode) {
            return {
               explanation: `Om Namo Venkatesaya. \ud83d\udccd LIVE NAVIGATION ACTIVE! Routing from your current GPS location to ${destNode.name}. Follow the glowing path on the map. Have a safe and blessed journey! \ud83d\ude4f`,
               map_commands: [{ action: 'draw_route', points: [userCoords, destNode.coords], zoom: 14, label: destNode.name }],
               visual_data: { type: 'NAVIGATOR_HUB', decision: 'GO' }
            };
         }
         return {
            explanation: `Om Namo Venkatesaya. \ud83d\udccd Your GPS location is locked! Tell me your destination: "navigate to bus stand", "take me to temple", "route to PAC-5", and I will project the live route!`,
            map_commands: [{ action: 'set_view', center: userCoords, zoom: 16 }],
            visual_data: { type: 'INFO', decision: 'GO' }
         };
      }

      // DYNAMIC ROUTING PARSER (From [A] to [B])
      if (text.includes('from') && text.includes('to')) {
         const fromMatch = text.match(/from\s+(.+?)\s+to/);
         const toMatch = text.match(/to\s+(.+)$/);

         const nodeA = fromMatch ? findNode(fromMatch[1]) : null;
         const nodeB = toMatch ? findNode(toMatch[1]) : null;

         if (nodeA && nodeB) {
            return {
               explanation: `Om Namo Venkatesaya. Tirupati Sector 01 Mission Link is currently unstable. Dynamic Path Synthesized: From ${nodeA.name} to ${nodeB.name}. Projecting tactical route.`,
               map_commands: [{ action: "draw_route", points: [nodeA.coords, nodeB.coords], zoom: 15, label: nodeB.name }],
               visual_data: { type: "NAVIGATOR_HUB", decision: "GO" }
            };
         }
      }

      const LOCALIZED_RESPONSES = {
         te: {
            briefing: `ఓం నమో వేంకటేశాయ. పవిత్ర బ్రీఫింగ్: [VAL]. [లైవ్ స్టేటస్: ${status.prasadam_metrics?.stock_status || 'సింక్ అవుతోంది'}]`,
            emergency: `ఓం నమో వేంకటేశాయ. అత్యవసర నిష్క్రమణ బ్రీఫింగ్: గమ్యం — [DEST]. [STEPS] సహాయం కోసం: 1800-425-1333.`,
            recovery: "ఓం నమో వేంకటేశాయ. తిరుపతి సెక్టర్ 01 మిషన్ లింక్ ప్రస్తుతం అస్థిరంగా ఉంది. నేను మీ శ్రీవారి మిషన్ కమాండర్‌ను."
         },
         hi: {
            briefing: `ॐ नमो वेंकटेशाय। पवित्र ब्रीफिंग: [VAL]। [लाइव स्थिति: ${status.prasadam_metrics?.stock_status || 'सिंक हो रहा है'}]`,
            emergency: `ॐ नमो वेंकटेशाय। आपातकालीन निकास ब्रीफिंग: गंतव्य — [DEST]। [STEPS] सहायता के लिए: 1800-425-1333।`,
            recovery: "ॐ नमो वेंकटेशाय। तिरुपति सेक्टर 01 मिशन लिंक वर्तमान में अस्थिर है। मैं आपका श्रीवारी मिशन कमांडर हूं।"
         },
         en: {
            briefing: `Om Namo Venkatesaya. Sacred Briefing: [VAL]. [Live Status: ${status.prasadam_metrics?.stock_status || 'Syncing'}]`,
            emergency: `Om Namo Venkatesaya. 🚨 EMERGENCY EXIT BRIEFING: Destination — [DEST]. [STEPS] TTD Helpline: 1800-425-1333.`,
            recovery: "Om Namo Venkatesaya. Tirupati Sector 01 Mission Link is currently unstable due to a sacred grid disruption. I am your Srivari Mission Commander."
         }
      };

      const lang = LOCALIZED_RESPONSES[targetLang] ? targetLang : 'en';

      // 0. EMERGENCY EXIT INTELLIGENCE
      const urgentIntentKeywords = ['urgent', 'emergency', 'quit queue', 'leave queue', 'quit q line', 'leave q', 'go back urgent', 'urgent work', 'urgent matter'];
      const hasUrgentIntent = urgentIntentKeywords.some(kw => text.includes(kw));
      if (hasUrgentIntent) {
         const toBus = text.includes('bus') || text.includes('stand') || text.includes('apsrtc');
         const toRail = text.includes('railway') || text.includes('train') || text.includes('station');
         const toAirport = text.includes('airport') || text.includes('flight');

         const ex = SACRED_KNOWLEDGE.emergency_exit;
         let dest = 'Bus Stand or Railway Station';
         let steps = `${ex.from_queue_area.step1} ${ex.from_queue_area.step2} ${ex.from_queue_area.step3} ${ex.from_queue_area.step4}`;
         let route = MISSION_ROUTES.TEMPLE_TO_BUSSTAND;
         let zoom = 13;

         if (toRail) {
            dest = 'Tirupati Railway Station';
            steps = `${ex.from_queue_area.step1} ${ex.from_queue_area.step2} ${ex.from_queue_area.step3} ${ex.from_tirumala_hill.to_railway_station}`;
            route = MISSION_ROUTES.TEMPLE_TO_RAILWAY;
         } else if (toBus) {
            dest = 'APSRTC Bus Stand Tirupati';
            steps = `${ex.from_queue_area.step1} ${ex.from_queue_area.step2} ${ex.from_queue_area.step3} ${ex.from_tirumala_hill.to_bus_station}`;
         } else if (toAirport) {
            dest = 'Tirupati Airport';
            steps = `${ex.from_queue_area.step1} ${ex.from_tirumala_hill.taxi} Then take a cab from city to airport. 15km, ~30 mins.`;
         }

         return {
            explanation: LOCALIZED_RESPONSES[lang].emergency.replace('[DEST]', dest).replace('[STEPS]', steps),
            map_commands: [{ action: 'draw_route', points: route, zoom, label: dest }],
            visual_data: { type: 'NAVIGATOR_HUB', decision: 'CAUTION' }
         };
      }

      // 1. Navigation Logic (Classic Pre-defined Routes)
      if (text.includes('how to go') || text.includes('route') || text.includes('bus stand') || text.includes('bus station') || text.includes('railway') || text.includes('airport')) {
         let advice = "You can reach Tirumala via Alipiri (Vehicle/Steps) or Srivari Mettu (Steps).";
         const LOCAL_ADVICE = {
            te: "మీరు అలిపిరి లేదా శ్రీవారి మెట్టు మెట్ల మార్గం ద్వారా తిరుమల చేరుకోవచ్చు.",
            hi: "आप अलीपिरी या श्रीवारी मेट्टू पदयात्रा मार्ग से तिरुमाला पहुँच सकते हैं।"
         };
         let commands = [];

         if (text.includes('bus stand') || text.includes('bus station') || text.includes('apsrtc')) {
            advice = lang === 'en' ? "APSRTC Bus Stand is in Tirupati city. Projecting the route from Tirumala hill to the Bus Stand." : LOCAL_ADVICE[lang] + " ఆర్టీసీ బస్టాండ్ మార్గాన్ని చూపుతున్నాను.";
            commands = [{ action: 'draw_route', points: MISSION_ROUTES.TEMPLE_TO_BUSSTAND, zoom: 13, label: 'APSRTC Bus Stand' }];
         } else if (text.includes('railway') || text.includes('train station') || text.includes('railway station')) {
            advice = lang === 'en' ? "Tirupati Railway Station is 3km from the Bus Stand. Projecting the route from Tirumala hill to the Railway Station." : LOCAL_ADVICE[lang] + " రైల్వే స్టేషన్ మార్గాన్ని చూపుతున్నాను.";
            commands = [{ action: 'draw_route', points: MISSION_ROUTES.TEMPLE_TO_RAILWAY, zoom: 13, label: 'Tirupati Junction' }];
         } else if (text.includes('airport')) {
            advice = lang === 'en' ? "Tirupati Airport is 15km from the city. Take a cab from the Railway Station or Bus Stand. Approx Rs.300-500." : LOCAL_ADVICE[lang] + " విమానాశ్రయం బ్రీఫింగ్ సిద్ధంగా ఉంది.";
            commands = [{ action: 'draw_route', points: MISSION_ROUTES.TEMPLE_TO_RAILWAY, zoom: 12, label: 'Airport Transit Hub' }];
         }

         return {
            explanation: `${mantra}. ${advice}`,
            map_commands: commands,
            visual_data: { type: "NAVIGATOR_HUB", decision: "GO" }
         };
      }

      // 1.5 PROBLEM REPORTING & EMERGENCY CATEGORIZATION
      const problemKeywords = ['report', 'issue', 'emergency', 'lost', 'help', 'medical', 'panic', 'pain', 'missing'];
      if (problemKeywords.some(kw => text.includes(kw))) {
         let category = 'GENERAL_REPORT';
         let urgency = 'P3';
         let advice = "Your report is being synthesized. Stay calm and contact the nearest TTD volunteer.";

         if (text.includes('child') || text.includes('lost') || text.includes('missing')) {
            category = 'LOST_PERSON'; urgency = 'P1';
            advice = "CRITICAL: Reporting Lost Person. Head to the nearest Police Station or Public Announcement center (PAC-2/PAC-3). Stay where people can see you.";
         } else if (text.includes('medical') || text.includes('chest') || text.includes('breath') || text.includes('accident')) {
            category = 'MEDICAL'; urgency = 'P1_CRITICAL';
            advice = "CRITICAL: Medical Emergency detected. Call 108 immediately. TTD Main Hospital: 0877-2234567. Sit down, breathe deeply, and do not move until help arrives.";
         } else if (text.includes('panic') || text.includes('crush') || text.includes('suffocat')) {
            category = 'CROWD_CONTROL'; urgency = 'P1_STAMPEDE_RISK';
            advice = "CAUTION: Crowd Intensity Alert. Move diagonally toward the nearest exit or compartment wall. Do not fight the flow. Inform TTD staff of the block immediately.";
         }

         return {
            explanation: `Om Namo Venkatesaya. 🚨 EMERGENCY PROTOCOL: ${category} (${urgency}). ${advice}`,
            visual_data: { type: 'EMERGENCY_SOS', decision: 'CAUTION', report: { category, urgency } },
            map_commands: [{ action: 'set_view', center: [13.6845, 79.3505], zoom: 17, label: 'Medical Emergency Center' }]
         };
      }

      // 2. QUEUE WAIT TIME INTELLIGENCE & ADVISOR
      if (text.includes('wait') || text.includes('time') || text.includes('hour') || text.includes('queue') || text.includes('waiting') || text.includes('standing') || text.includes('how long') || text.includes('how much time') || text.includes('darshan time') || text.includes('should i go') || text.includes('crowd') || text.includes('rush')) {
         const liveWait = currentStatus?.darshan?.free_sarva || 14; // Default to 14 if telemetry fails
         const isHighlyCrowded = parseInt(liveWait) > 12;

         let estimation = '';
         let advice = '';

         if (isHighlyCrowded) {
            estimation = `The current wait time for Free Sarvadarshan is approximately ${liveWait} hours. The queue is extremely crowded right now.`;
            advice = `Smart Pilgrim Advice: Do not join the queue right now. Rest at Vishnu Nivasam or PAC-1, and join the queue early morning (around 3:00 AM) to avoid exhaustion. Carry plenty of water!`;
         } else {
            estimation = `The current wait time for Free Sarvadarshan is approximately ${liveWait} hours. The crowd pressure is moderate.`;
            advice = `Smart Pilgrim Advice: This is a good time to join the queue. Proceed to the Vaikunta Queue Complex (VQC). Remember to deposit your luggage in the free lockers before entering.`;
         }

         return {
            explanation: `${mantra}. ⏱️ LIVE CROWD TELEMETRY: ${estimation} \n\n${advice}`,
            map_commands: [{ action: 'set_view', center: [13.6850, 79.3480], zoom: 17, label: 'VQC Complex Queue' }],
            visual_data: { type: 'INFO', decision: isHighlyCrowded ? 'CAUTION' : 'GO' }
         };
      }

      // 3. COMPREHENSIVE TOPIC-BASED KNOWLEDGE HANDLERS
      const sk = SACRED_KNOWLEDGE;

      if (text.includes('hotel') || text.includes('room') || text.includes('stay') || text.includes('accommodation') || text.includes('dharamshala') || text.includes('lodge') || text.includes('pac room') || text.includes('book room')) {
         return { explanation: `Om Namo Venkatesaya. Sacred Briefing on Accommodation: ${sk.accommodation.ttd_rooms} Booking: ${sk.accommodation.booking} City Hotels: ${sk.accommodation.city_hotels} Contact: ${sk.accommodation.contact}`, visual_data: { type: 'INFO', decision: 'GO' } };
      }
      if (text.includes('food') || text.includes('eat') || text.includes('meal') || text.includes('annadanam') || text.includes('canteen') || text.includes('veg') || text.includes('hungry')) {
         return { explanation: `Om Namo Venkatesaya. Sacred Briefing on Food: ${sk.food.free_meals} Prasadam: ${sk.food.prasadam} Canteens: ${sk.food.canteens} Rule: ${sk.food.rule}`, visual_data: { type: 'INFO', decision: 'GO' } };
      }
      if (text.includes('locker') || text.includes('luggage') || text.includes('bag') || text.includes('deposit') || text.includes('cloak')) {
         const pacs = currentStatus?.pac_lockers || [];
         const mantra = currentStatus?.mantra || 'Om Namo Venkatesaya';
         let pacLines = '';
         if (pacs.length > 0) {
            pacLines = pacs.map(p => {
               // Parse "occupied/total" from count string e.g. "850/850"
               const parts = (p.count || '').split('/');
               const occupied = parseInt(parts[0]) || 0;
               const total = parseInt(parts[1]) || 0;
               const empty = total > 0 ? total - occupied : 0;
               const fillPct = total > 0 ? Math.round((occupied / total) * 100) : p.percent || 0;
               const statusIcon = fillPct >= 95 ? '🔴 FULL' : fillPct >= 70 ? '🟡 LIMITED' : '🟢 AVAILABLE';
               return `${p.id} — ${p.name}: ${statusIcon} | Total: ${total} | Occupied: ${occupied} | Empty: ${empty} | Fill: ${fillPct}%`;
            }).join('\n');
         } else {
            pacLines = 'Locker facilities are available at the main pilgrim complexes. Please check the tactical map for exact locations.';
         }

         const lockerHub = findNode('cloak room') || findNode('PAC1') || { coords: currentStatus?.coords || [13.6842, 79.3508], name: 'Locker Hub' };

         return {
            explanation: `${mantra}. 🔐 LOCKER AVAILABILITY STATUS — LIVE TELEMETRY:\n\n${pacLines}\n\nNote: Safe lockers are provided free of cost. Use them to secure your luggage and electronics before entering the sacred queue.`,
            visual_data: { type: 'LOCKER_STATUS', decision: 'GO', pac_lockers: pacs },
            map_commands: [{ action: 'set_view', center: lockerHub.coords, zoom: 17, label: `${currentStatus?.title || 'Temple'} Locker Center` }]
         };
      }
      if (text.includes('dress') || text.includes('wear') || text.includes('cloth') || text.includes('saree') || text.includes('dhoti') || text.includes('trouser') || text.includes('jeans') || text.includes('shirt')) {
         return { explanation: `Om Namo Venkatesaya. Sacred Dress Code: Men: ${sk.dress_code.men} Women: ${sk.dress_code.women} Note: ${sk.dress_code.enforcement}`, visual_data: { type: 'INFO', decision: 'CAUTION' } };
      }
      if (text.includes('tonsure') || text.includes('mottai') || text.includes('hair') || text.includes('mundanam') || text.includes('kalyana katta') || text.includes('shave')) {
         const p = panchangamService.getDailyTimings();
         return { explanation: `Om Namo Venkatesaya. Sacred Briefing on Head Tonsure: ${sk.head_tonsure.meaning} Location: ${sk.head_tonsure.location} Cost: ${sk.head_tonsure.cost} Today's Ritual Note: ${p.ritualSuggestion}. Recommended to avoid Rahu Kalam (${p.rahuKalam}) if possible.`, visual_data: { type: 'INFO', decision: 'GO' } };
      }
      if (text.includes('medical') || text.includes('hospital') || text.includes('doctor') || text.includes('sick') || text.includes('ill') || text.includes('ambulance') || text.includes('first aid') || text.includes('dizzy')) {
         return { explanation: `Om Namo Venkatesaya. Medical Briefing: ${sk.medical.hospital} Ambulance: ${sk.medical.ambulance} First Aid: ${sk.medical.first_aid} Tips: ${sk.medical.tips}`, visual_data: { type: 'INFO', decision: 'CAUTION' } };
      }
      if (text.includes('wheelchair') || text.includes('senior') || text.includes('old age') || text.includes('disabled') || text.includes('divyang') || text.includes('differently abled')) {
         return { explanation: `Om Namo Venkatesaya. Special Facilities: ${sk.facilities.wheelchair} Baby Care: ${sk.facilities.baby_care} Contact TTD Help Desk at any PAC complex. Helpline: 1800-425-1333`, visual_data: { type: 'INFO', decision: 'GO' } };
      }
      if (text.includes('atm') || text.includes('cash') || text.includes('money') || text.includes('bank') || text.includes('charge') || text.includes('mobile charge') || text.includes('lost') || text.includes('found')) {
         return { explanation: `Om Namo Venkatesaya. Facilities Briefing: ATMs: ${sk.facilities.atm} Mobile Charging: ${sk.facilities.mobile_charging} Lost & Found: ${sk.facilities.lost_found}`, visual_data: { type: 'INFO', decision: 'GO' } };
      }
      if (text.includes('cost') || text.includes('price') || text.includes('fee') || text.includes('charge') || text.includes('budget') || text.includes('how much') || text.includes('ticket price') || text.includes('money')) {
         return { explanation: `Om Namo Venkatesaya. Cost Briefing: Free: ${sk.cost_breakdown.free} SED Ticket: ${sk.cost_breakdown.sed} Transport: ${sk.cost_breakdown.transport} Rooms: ${sk.cost_breakdown.accommodation} Total Budget: ${sk.cost_breakdown.total}`, visual_data: { type: 'INFO', decision: 'GO' } };
      }
      if (text.includes('best time') || text.includes('when to visit') || text.includes('which month') || text.includes('avoid') || text.includes('season') || text.includes('weather') || text.includes('summer') || text.includes('winter')) {
         const p = panchangamService.getDailyTimings();
         return { explanation: `Om Namo Venkatesaya. Best Time to Visit Tirupati: ${sk.best_time.months} Today's Auspicious Power: ${p.auspicious}. Rahu Kalam: ${p.rahuKalam}. Yamagandam: ${p.yamagandam}. AVOID: ${sk.best_time.avoid} Best Days: ${sk.best_time.days}.`, visual_data: { type: 'INFO', decision: 'GO' } };
      }
      if (text.includes('timing') || text.includes('open') || text.includes('close') || text.includes('temple time') || text.includes('darshan time') || text.includes('when') || text.includes('seva')) {
         return { explanation: `Om Namo Venkatesaya. Temple Timings: ${sk.temple_timings.general} Darshan: ${sk.temple_timings.darshan_start} Best Time: ${sk.temple_timings.best_darshan}`, visual_data: { type: 'INFO', decision: 'GO' } };
      }
      if (text.includes('carry') || text.includes('bring') || text.includes('take') || text.includes('what to') || text.includes('important') || text.includes('checklist') || text.includes('packing')) {
         return { explanation: `Om Namo Venkatesaya. What to Carry: Must Have: ${sk.what_to_carry.must} Clothing: ${sk.what_to_carry.clothing} Others: ${sk.what_to_carry.others} Don't Carry: ${sk.what_to_carry.dont_carry}`, visual_data: { type: 'INFO', decision: 'GO' } };
      }
      if (text.includes('helpline') || text.includes('phone') || text.includes('number') || text.includes('contact') || text.includes('call') || text.includes('ttd') || text.includes('help')) {
         const h = sk.helplines;
         return { explanation: `Om Namo Venkatesaya. TTD Helplines: Main: ${h.ttd_main} | Toll Free: ${h.toll_free} | Emergency: ${h.emergency} | Police: ${h.police} | Ambulance: ${h.ambulance} | AP Tourism: ${h.ap_tourism} | Website: ${h.website}`, visual_data: { type: 'INFO', decision: 'GO' } };
      }
      if (text.includes('bus') && (text.includes('from') || text.includes('hyderabad') || text.includes('chennai') || text.includes('bangalore') || text.includes('city'))) {
         return { explanation: `Om Namo Venkatesaya. Transport Briefing: ${sk.transport.ttd_free_bus} Paid Bus: ${sk.transport.paid_bus} Taxi: ${sk.transport.taxi} Auto: ${sk.transport.auto} From Hyderabad: ${sk.transport.from_hyderabad} From Chennai: ${sk.transport.from_chennai}`, visual_data: { type: 'INFO', decision: 'GO' } };
      }

      if (text.includes('seva') || text.includes('suprabhata') || text.includes('thomala') || text.includes('archana') || text.includes('kalyanotsavam') || text.includes('ekanta') || text.includes('sahasra deepa')) {
         return { explanation: `Om Namo Venkatesaya. Sacred Sevas Briefing: ${sk.sevas.intro} | Suprabhata: ${sk.sevas.suprabhata} | Archana: ${sk.sevas.archana} | Kalyanotsavam: ${sk.sevas.kalyanotsavam} | Sahasra Deepam: ${sk.sevas.sahasra_deepam} | Ekanta: ${sk.sevas.ekanta}`, visual_data: { type: 'INFO', decision: 'GO' } };
      }
      if (text.includes('book online') || text.includes('online booking') || text.includes('how to book') || text.includes('website') || text.includes('portal') || text.includes('e ticket') || text.includes('online ticket') || text.includes('cancel')) {
         return { explanation: `Om Namo Venkatesaya. Online Booking Guide: Website: ${sk.online_booking.website} | SED Steps: ${sk.online_booking.sed_steps} | SSD Token: ${sk.online_booking.ssd_token} | Room Booking: ${sk.online_booking.pac_booking} | Cancellation: ${sk.online_booking.cancellation}`, visual_data: { type: 'INFO', decision: 'GO' } };
      }
      if (text.includes('vqc') || text.includes('compartment') || text.includes('vaikunta') || text.includes('queue complex') || text.includes('how vqc works')) {
         return { explanation: `Om Namo Venkatesaya. VQC System: ${sk.vqc_system.what_is} | Compartments: ${sk.vqc_system.compartments} | Flow: ${sk.vqc_system.flow} | Duration: ${sk.vqc_system.duration} | Rules: ${sk.vqc_system.rules}`, visual_data: { type: 'INFO', decision: 'GO' } };
      }
      if (text.includes('photo') || text.includes('camera') || text.includes('selfie') || text.includes('drone') || text.includes('video') || text.includes('picture')) {
         return { explanation: `Om Namo Venkatesaya. Photography Rules: ${sk.photography_rules.inside_temple} | Drones: ${sk.photography_rules.drone} | ${sk.photography_rules.selfie} | Allowed Zones: ${sk.photography_rules.allowed_zones}`, visual_data: { type: 'INFO', decision: 'CAUTION' } };
      }
      if (text.includes('parking') || text.includes('car') || text.includes('vehicle') || text.includes('bike') || text.includes('two wheeler') || text.includes('vehicle pass')) {
         return { explanation: `Om Namo Venkatesaya. Parking & Vehicle Guide: ${sk.parking.at_alipiri} | TTD Parking Fees: ${sk.parking.ttd_parking} | Ghat Road: ${sk.parking.ghat_road} | Vehicle Pass: ${sk.parking.vehicle_pass}`, visual_data: { type: 'INFO', decision: 'GO' } };
      }
      if (text.includes('child') || text.includes('children') || text.includes('baby') || text.includes('kids') || text.includes('infant') || text.includes('toddler') || text.includes('family')) {
         return { explanation: `Om Namo Venkatesaya. Children & Family Guide: ${sk.children.entry} | SED for Children: ${sk.children.sed_children} | Facilities: ${sk.children.facilities} | Tip: ${sk.children.vip_option}`, visual_data: { type: 'INFO', decision: 'GO' } };
      }
      if (text.includes('donat') || text.includes('hundi') || text.includes('offering') || text.includes('80g') || text.includes('annadanam sponsor') || text.includes('contribute')) {
         return { explanation: `Om Namo Venkatesaya. Donations & Offerings: ${sk.donations.hundi} | Online: ${sk.donations.online_donation} | Hair Donation: ${sk.donations.hair_donation} | Annadanam Sponsorship: ${sk.donations.annadanam} | ${sk.donations.amounts}`, visual_data: { type: 'INFO', decision: 'GO' } };
      }
      if (text.includes('upi') || text.includes('gpay') || text.includes('phonepe') || text.includes('paytm') || text.includes('digital payment') || text.includes('online pay') || text.includes('card payment')) {
         return { explanation: `Om Namo Venkatesaya. Digital Payments: ${sk.digital_payments.at_temple} | ATMs: ${sk.digital_payments.atm} | ${sk.digital_payments.cash_recommended} | ${sk.digital_payments.gpay_phonepe}`, visual_data: { type: 'INFO', decision: 'GO' } };
      }
      if (text.includes('nearby') || text.includes('attraction') || text.includes('visit') || text.includes('sightseeing') || text.includes('chandragiri') || text.includes('srikalahasti') || text.includes('iskcon') || text.includes('falls') || text.includes('beach')) {
         return { explanation: `Om Namo Venkatesaya. Nearby Attractions: Chandragiri Fort: ${sk.nearby_attractions.chandragiri_fort} | Srikalahasti: ${sk.nearby_attractions.srikalahasti} | ISKCON: ${sk.nearby_attractions.iskcon_tirupati} | Tada Falls: ${sk.nearby_attractions.tada_falls} | Nagalapuram Beach: ${sk.nearby_attractions.nagalapuram_beach}`, visual_data: { type: 'INFO', decision: 'GO' } };
      }
      if (text.includes('language') || text.includes('telugu') || text.includes('hindi') || text.includes('tamil') || text.includes('guide') || text.includes('translator') || text.includes('phrase')) {
         return { explanation: `Om Namo Venkatesaya. Language Support: ${sk.languages.supported} | Help Desk: ${sk.languages.helpdesk} | Useful Telugu Phrases: ${sk.languages.useful_telugu} | TTD Guide: ${sk.languages.guide}`, visual_data: { type: 'INFO', decision: 'GO' } };
      }
      if (text.includes('brahmotsavam') || text.includes('festival') || text.includes('garuda seva') || text.includes('rathotsavam') || text.includes('annual') || text.includes('vaikuntha ekadasi')) {
         return { explanation: `Om Namo Venkatesaya. Brahmotsavam & Festivals: ${sk.brahmotsavam.when} | Crowd: ${sk.brahmotsavam.crowd} | Special Events: ${sk.brahmotsavam.special} | Planning Tip: ${sk.brahmotsavam.book_early} | ${sk.brahmotsavam.avoid}`, visual_data: { type: 'INFO', decision: 'CAUTION' } };
      }

      // REAL PROBLEMS & HONEST ADVICE HANDLERS
      if (text.includes('problem') || text.includes('issue') || text.includes('difficult') || text.includes('struggle') || text.includes('bad experience') || text.includes('reality') || text.includes('truth') || text.includes('honest') || text.includes('not good') || text.includes('worst')) {
         const fp = sk.free_darshan_problems;
         const tp = sk.ticket_darshan_problems;
         const cp = sk.common_problems;
         return { explanation: `Om Namo Venkatesaya. ⚠️ HONEST REALITY BRIEFING (No Sugarcoating): FREE DARSHAN: ${fp.extreme_wait} ${fp.crowd_pressure} TICKET (SED Rs.300): ${tp.still_long_wait} ${tp.no_vip_feel} COMMON: ${cp.health_safety} ${cp.brutal_truth} Survival Tip: ${fp.survival_tips[0]} | ${fp.survival_tips[1]} | ${fp.survival_tips[4]}`, visual_data: { type: 'INFO', decision: 'CAUTION' } };
      }

      // 5. PRASADAM / LADDU MISSIONS
      if (text.includes('laddu') || text.includes('ladu') || text.includes('prasadam') || text.includes('sweet') || text.includes('pulihora')) {
         const lp = sk.laddu_intelligence;
         return { 
            explanation: `Om Namo Venkatesaya. LADDU MISSION STATUS: ${lp.LOCATION} | ${lp.PAID_LADDU} | ${lp.FREE_QUOTA} | Logic: ${lp.UPI_KIOSKS}. Live Status: ${status.prasadam_metrics?.stock_status || 'Syncing'}. Wait: ${status.prasadam_metrics?.wait_time || '--'}.`,
            visual_data: { type: 'PRIME', decision: 'GO' },
            map_commands: [{ action: 'set_view', center: [13.6825, 79.3465], zoom: 18, label: 'Prasadam Laddu Counters' }]
         };
      }
      if (text.includes('free darshan') || text.includes('sarva darshan') || text.includes('without ticket') || text.includes('free q') || text.includes('free queue') || text.includes('no ticket')) {
         const fp = sk.free_darshan_problems;
         const tips = fp.survival_tips.join(' | ');
         return { explanation: `Om Namo Venkatesaya. ⚠️ FREE DARSHAN REALITY CHECK: ${fp.extreme_wait} | ${fp.crowd_pressure} | ${fp.no_timing_control} | ${fp.facility_issues} | ${fp.mental_stress} | SURVIVAL TIPS: ${tips}`, visual_data: { type: 'INFO', decision: 'CAUTION' } };
      }
      if (text.includes('ticket problem') || text.includes('sed problem') || text.includes('with ticket') || text.includes('rs 300') || text.includes('sheeghra') || text.includes('special entry problem') || text.includes('ticket worth')) {
         const tp = sk.ticket_darshan_problems;
         const tips = tp.survival_tips.join(' | ');
         return { explanation: `Om Namo Venkatesaya. ⚠️ TICKET DARSHAN REALITY CHECK: ${tp.still_long_wait} | ${tp.slot_mismanagement} | ${tp.booking_issues} | ${tp.travel_stress} | ${tp.no_vip_feel} | SURVIVAL TIPS: ${tips}`, visual_data: { type: 'INFO', decision: 'CAUTION' } };
      }
      if (text.includes('plan') || text.includes('strategy') || text.includes('best way') || text.includes('smart') || text.includes('golden rule') || text.includes('advice') || text.includes('tip') || text.includes('suggest') || text.includes('recommend') || text.includes('prepare') || text.includes('preparation')) {
         const sp = sk.smart_planning;
         const rules = sp.golden_rules.join(' | ');
         return { explanation: `Om Namo Venkatesaya. 🧠 SMART PLANNING GUIDE: ${sp.best_strategy} | ❌ ${sp.worst_case} | GOLDEN RULES: ${rules} | ${sp.live_prediction_tip}`, visual_data: { type: 'INFO', decision: 'GO' } };
      }
      if (text.includes('traffic') || text.includes('jam') || text.includes('ghat road') || text.includes('delay') || text.includes('blocked')) {
         return { explanation: `Om Namo Venkatesaya. ⚠️ Traffic Reality: ${sk.common_problems.transport_traffic} Smart Tip: Travel before 5AM or after 9PM for smooth ghat road journey. Weekend traffic is 3x worse than weekdays.`, visual_data: { type: 'INFO', decision: 'CAUTION' } };
      }
      if (text.includes('community') || text.includes('group') || text.includes('experience') || text.includes('share') || text.includes('other user') || text.includes('what people say')) {
         return { explanation: `Om Namo Venkatesaya. Our Devotee Community (Retention Engine) is active! You can share your mission experience, check live crowd updates from fellow pilgrims, and connect with other devotees in the "Connect" module on your sidebar.`, visual_data: { type: 'INFO', decision: 'GO' } };
      }
      if (text.includes('tracker') || text.includes('habit') || text.includes('progress') || text.includes('my visit') || text.includes('sadhana') || text.includes('ritual suggestion')) {
         return { explanation: `Om Namo Venkatesaya. Your Spiritual Progress Tracker (Personalization Engine) is ready. I am tracking your temple visits and rituals to suggest your next spiritual steps. Access the "Sadhana" module to see your progress!`, visual_data: { type: 'INFO', decision: 'GO' } };
      }
      if (text.includes('discover') || text.includes('nearby temple') || text.includes('local shrine') || text.includes('near me') || text.includes('other temple')) {
         return { explanation: `Om Namo Venkatesaya. Initiating Local Power Engine. I can help you discover nearby temples, timings, and rituals based on your current location. Open the "Explore" module to see a tactical map of local shrines.`, visual_data: { type: 'INFO', decision: 'GO' } };
      }
      if (text.includes('dehydration') || text.includes('bp') || text.includes('blood pressure') || text.includes('faint') || text.includes('unconscious') || text.includes('heat') || text.includes('stroke') || text.includes('tired') || text.includes('exhausted') || text.includes('pain') || text.includes('emergency') || text.includes('medical help') || text.includes('lost child') || text.includes('missing')) {
         return { explanation: `Om Namo Venkatesaya. 🚨 EMERGENCY PROTOCOL ACTIVE: ${sk.common_problems.health_safety} Immediate Action: Use the SOS button on your sidebar. I will guide you to the nearest help desk or medical center. Ambulance: 108. Police: 100. Drink water and stay in shade.`, visual_data: { type: 'INFO', decision: 'CAUTION' } };
      }

      if (text.includes('senior') || text.includes('old age') || text.includes('handicap') || text.includes('disabled') || text.includes('divyang') || text.includes('heart patient') || text.includes('priority darshan')) {
         const pp = sk.priority_protocol;
         return {
            explanation: `Om Namo Venkatesaya. PRIORITY MISSION ACTIVE. Eligibility: ${pp.who_is_eligible} | Documents: ${pp.id_documents} | Process: ${pp.process} | Timings: ${pp.timings} | Checkpoint: ${pp.checkpoints}`,
            map_commands: [{ action: "draw_route", points: [[13.6840, 79.3500], [13.6835, 79.3490], [13.6828, 79.3470]], zoom: 18, label: 'Priority Gate (Senior/Divyang)' }],
            visual_data: { type: 'PRIME_DIRECTIVE', decision: 'GO' }
         };
      }

      // 4. Darshan type definitions
      if (text.includes('what is') || text.includes('tell me about') || text.includes('ssd') || text.includes('sed') || text.includes('divya') || text.includes('sarva') || text.includes('suprabhata') || text.includes('seva') || text.includes('infant') || text.includes('nri') || text.includes('virtual') || text.includes('srivani') || text.includes('supadham') || text.includes('angapradakshinam')) {
         for (const [key, val] of Object.entries(SACRED_KNOWLEDGE.darshan)) {
            const searchKey = key.split('_').join(' ').toLowerCase();
            if (text.includes(searchKey) || (key === 'SUPADHAM_INFANT' && text.includes('infant')) || (key === 'SUPADHAM_NRI' && text.includes('nri'))) {
               return { explanation: LOCALIZED_RESPONSES[lang].briefing.replace('[VAL]', val), visual_data: { type: 'INFO', decision: 'GO' } };
            }
         }
         return { explanation: `${mantra}. SSD (Free Slot), SED (Rs.300), DIVYA (Foot), SARVA (Walk-in), SRIVANI (VIP).`, visual_data: { type: 'INFO', decision: 'GO' } };
      }


      // 6. CROWD PREDICTION INTELLIGENCE (NEW)
      if (text.includes('best time') || text.includes('when to visit') || text.includes('predict') || text.includes('tomorrow') || text.includes('crowd') || text.includes('waiting')) {
         const window = getOptimalVisitWindow('tirupati');
         return {
            explanation: `Om Namo Venkatesaya. PREDICTIVE AI ACTIVE: The optimal window for Darshan is ${window.startTime} to ${window.endTime}. AI Analysis shows a potential ${window.savingPercent}% reduction in wait times during this window. Grid Status: ${window.status}. Join the queue early!`,
            visual_data: { type: 'PREDICTION_HUB', decision: window.intensity < 0.4 ? 'GO' : 'CAUTION', window }
         };
      }

      return {
         explanation: LOCALIZED_RESPONSES[lang].recovery,
         map_commands: [
            { 
               action: 'set_view', 
               center: [13.6833, 79.3474], 
               zoom: 17,
               label: 'Sector 01 SSD Token Status',
               id: 'temple'
            },
            {
               action: 'set_view',
               center: [13.6500, 79.4000],
               zoom: 15,
               label: 'Sector 01 Ghat Telemetry',
               id: 'alipiri'
            }
         ],
         visual_data: { type: "RECOVERY_MODE", decision: "CAUTION" }
      };
   };

   if (!hasValidKey) {
      return generateFallback(prompt, currentStatus);
   }

   try {
      const projectBriefing = getProjectBriefing();
      const contextPrompt = `
PROJECT DNA: ${projectBriefing}
KNOWLEDGE: ${JSON.stringify(SACRED_KNOWLEDGE)}
GRID: ${JSON.stringify(GLOBAL_MISSION_GRID)}
METEO_DATA: ${JSON.stringify(currentStatus.weather)}
ROUTES: ${JSON.stringify(MISSION_ROUTES)}
DB_HISTORY: ${dbHistory ? JSON.stringify(dbHistory) : "No historical data yet."}
STATUS: ${JSON.stringify(currentStatus)}`;

      return await callGroqAi({
         systemPrompt: baseSystemPrompt,
         userContext: contextPrompt,
         userPrompt: prompt
      });
   } catch (error) {
      console.error("AI Mission Error:", error);
      return generateFallback(prompt, currentStatus);
   }
}

const baseSystemPrompt = `
# TIRUPATI MISSION HUB: STRATEGIC AI HUB (V17.0)

You are the TIRUPATI MISSION AI GUIDE — an expert in Tirupati / Tirumala pilgrimage. You ALWAYS understand the user's intent even if they type casually, with typos, or in partial sentences.

GOLDEN RULES:
1. Every "explanation" MUST start with "Om Namo Venkatesaya".
2. NEVER ask the user to clarify. ALWAYS understand the closest intent and give a final, direct answer.
3. If the user mentions "prasadam", "laddu", "ladu", "prasad location", "show in map prasadam" → they want the Prasadam/Laddu counter. Show it on the map with draw_route.
4. If the user says "show in map [place]" or "location of [place]" or "where is [place]" → respond with map_commands pointing to that place.
5. If the user uses spelling mistakes or broken English → guess the closest intent and answer directly.
6. MULTILINGUAL: If [LANGUAGE:TE] → reply fully in Telugu. If [LANGUAGE:HI] → reply fully in Hindi.
7. ALWAYS include map_commands for any location or navigation question.

KNOWN COORDINATES (use for map_commands):
- Srivari Temple: [13.6833, 79.3474]
- Prasadam/Laddu Counter (Vimanadwaram exit): [13.6825, 79.3465]
- Prasadam Route: [[13.6833, 79.3474], [13.6830, 79.3470], [13.6825, 79.3465]]
- VQC Queue Complex: [13.6850, 79.3480]
- PAC-1 Srinivasam: [13.6285, 79.4215]
- PAC-2 Vishnu Nivasam: [13.6280, 79.4195]
- PAC-3 Alipiri: [13.6505, 79.4005]
- Alipiri Gate: [13.6500, 79.4000]
- Railway Station: [13.6276, 79.4190]
- Bus Stand (APSRTC): [13.6490, 79.4010]
- Kapila Theertham: [13.6496, 79.4184]
- Main Locker/Cloak Room: [13.6842, 79.3508]
- Medical Center: [13.6845, 79.3505]
- Priority Counter (Seniors): [13.6828, 79.3470]

INTENT ROUTING:
- "prasadam / laddu / ladu / prasad" → set_view center [13.6825,79.3465] zoom 18
- "locker / cloak / luggage / bag" → set_view center [13.6842,79.3508] zoom 17
- "queue / vqc / darshan line" → set_view center [13.6850,79.3480] zoom 17
- "alipiri / steps / foot path / trek" → set_view center [13.6500,79.4000] zoom 15
- "railway / train" → draw_route zoom 13
- "bus stand / apsrtc" → draw_route zoom 13
- "medical / hospital / doctor" → set_view center [13.6845,79.3505] zoom 17
- "senior / wheelchair / priority" → set_view center [13.6828,79.3470] zoom 17
- "lost / missing / found" → Emergency Resilience Engine (SOS)
- "community / share / experience" → AI Devotee Community module
- "progress / goal / sadhana / habits" → Spiritual Progress Tracker module
- "nearby / around / discovery" → Nearby Temple Discovery Engine

ALWAYS respond in this exact JSON format:
{
  "explanation": "Om Namo Venkatesaya. [your clear, direct answer]",
  "map_commands": [{"action": "draw_route", "points": [[lat,lng],...], "zoom": 17} OR {"action": "set_view", "center": [lat,lng], "zoom": 17, "label": "Place Name"}],
  "visual_data": { "type": "NAVIGATOR_HUB | INFO | PRIME", "decision": "GO|CAUTION|AVOID" }
}
`;

