/**
 * ═══════════════════════════════════════════════════════════════════════
 *  RR MAHAL — SITE CONFIG
 *  Every placeholder on the site lives in this one file.
 *
 *  Search for:
 *    REPLACE  → must be changed before launch (phone, domain, pixel…)
 *    VERIFY   → seeded from the Google listing / reviews; confirm with owner
 *    SAMPLE   → demo data (bookings, muhurtham dates)
 *
 *  Text fields are bilingual: { en: '…', ta: '…' }.
 *  Image/panorama paths are relative to /public (keep them relative —
 *  the build uses base './' so it works on any host or sub-folder).
 *
 *  This file is also read by vite.config.js to write the <head>
 *  (title, description, Open Graph, JSON-LD, Meta Pixel), so keep it
 *  plain JavaScript — no imports.
 * ═══════════════════════════════════════════════════════════════════════
 */

export const site = {
  /* ─────────────────────────────── THE HALL ─────────────────────────── */
  hall: {
    name: { en: 'RR Mahal', ta: 'ஆர் ஆர் மகால்' },
    // short mark used on the wax seal and the building sign
    monogram: 'RR',
    kind: { en: 'Kalyana mandapam', ta: 'கல்யாண மண்டபம்' },
    town: { en: 'Ponneri', ta: 'பொன்னேரி' },
    city: { en: 'Chennai', ta: 'சென்னை' },
    state: { en: 'Tamil Nadu', ta: 'தமிழ்நாடு' },
  },

  /* ─────────────────────────────── CONTACT ──────────────────────────── */
  contact: {
    // From the Google listing (098408 08880)
    phoneDisplay: '+91 98408 08880',
    // used for tel: links (digits with country code)
    phoneTel: '+919840808880',
    // VERIFY that this number is on WhatsApp — country code + number, digits only
    whatsapp: '919840808880',
  },

  /* ─────────────────────────────── ADDRESS ──────────────────────────── */
  address: {
    // From Google Maps (listing "RR Mahal / ஆர் ஆர் மகால்", plus code 85HM+CM)
    lines: {
      en: ['Mookambigai Nagar, near Gowri Theatre', 'Ponneri, Tamil Nadu 601204'],
      ta: ['மூகாம்பிகை நகர், கௌரி திரையரங்கம் அருகில்', 'பொன்னேரி, தமிழ்நாடு 601204'],
    },
    postalCode: '601204',
    plusCode: '85HM+CM Ponneri',
    lat: 13.3285363,
    lng: 80.1841896,
    landmark: { en: 'Near Gowri Theatre, Ponneri', ta: 'பொன்னேரி, கௌரி திரையரங்கம் அருகில்' },
    // The Google listing has no opening hours; add them here or leave null to hide
    hours: null,
    mapsUrl: 'https://maps.app.goo.gl/6bx6Zr2wNsnUxV5i7',
    directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=13.3285363%2C80.1841896',
    // Keyless Google Maps embed (styled dark/gold in CSS)
    embedUrl: 'https://maps.google.com/maps?q=13.3285363,80.1841896&z=16&output=embed',
  },

  /* ─────────────────────────────── GOOGLE RATING ────────────────────── */
  // VERIFY — update now and then, or set to null to hide
  rating: { value: '4.2', count: '347' },

  /* ───────────────── FACTS — float as 3D text inside the hall ────────── */
  // From the Google listing and its reviews. Add seating and dining capacity
  // when the owner confirms them, e.g. { value: '800', label: { en: 'guests seated', ta: '…' } }
  // (up to four facts float in the hall).
  facts: [
    { value: 'AC', label: { en: 'air-conditioned hall', ta: 'குளிரூட்டப்பட்ட அரங்கம்' } },
    { value: '4.2', label: { en: 'on Google, from 347 reviews', ta: 'கூகுளில் 347 மதிப்புரைகள்' } },
    { value: 'Ample', label: { en: 'car parking for every guest', ta: 'அனைவருக்கும் விசாலமான வாகன நிறுத்தம்' } },
  ],
  // smaller lines that drift near the stage — VERIFY with the owner
  facilities: [
    { en: 'Spacious, air-conditioned hall', ta: 'விசாலமான குளிரூட்டப்பட்ட அரங்கம்' },
    { en: 'Bridal room', ta: 'மணமகள் அறை' },
    { en: 'Groom room', ta: 'மணமகன் அறை' },
    { en: 'Dining hall', ta: 'உணவுக்கூடம்' },
    { en: 'Large car parking', ta: 'பெரிய வாகன நிறுத்தம்' },
  ],

  /* ─────────────── PHOTOS — the film strip ("The spaces") ───────────── */
  // REPLACE each file in /public/photos with a real photo (same name, or
  // change src). Landscape 3:2 works best, ~1600px wide, under 300 KB.
  photos: [
    { src: 'photos/01-main-hall.jpg', title: { en: 'The main hall', ta: 'பிரதான அரங்கம்' }, note: { en: 'Spacious and air-conditioned', ta: 'விசாலமானது, குளிரூட்டப்பட்டது' } },
    { src: 'photos/02-mandapam.jpg', title: { en: 'The mandapam', ta: 'மணமேடை' }, note: { en: 'Where the thaali is tied', ta: 'தாலி கட்டும் மேடை' } },
    { src: 'photos/03-dining.jpg', title: { en: 'Dining hall', ta: 'உணவுக்கூடம்' }, note: { en: 'Where the pandhi is served', ta: 'பந்தி பரிமாறப்படும் இடம்' } },
    { src: 'photos/04-bridal-room.jpg', title: { en: 'Bridal room', ta: 'மணமகள் அறை' }, note: { en: 'For the last look in the mirror', ta: 'கண்ணாடியில் கடைசிப் பார்வைக்கு' } },
    { src: 'photos/05-groom-room.jpg', title: { en: 'Groom room', ta: 'மணமகன் அறை' }, note: { en: 'Veshti, angavastram, deep breath', ta: 'வேட்டி, அங்கவஸ்திரம், ஒரு நீண்ட மூச்சு' } },
    { src: 'photos/06-entrance.jpg', title: { en: 'The entrance at dusk', ta: 'அந்தி நேர நுழைவாயில்' }, note: { en: 'Where the nadaswaram waits', ta: 'நாதஸ்வரம் காத்திருக்கும் இடம்' } },
    { src: 'photos/07-lobby.jpg', title: { en: 'Lobby', ta: 'வரவேற்பறை' }, note: { en: 'Rosewater and kalkandu at the door', ta: 'வாசலில் பன்னீரும் கல்கண்டும்' } },
    { src: 'photos/08-parking.jpg', title: { en: 'Car parking', ta: 'வாகன நிறுத்தம்' }, note: { en: 'Room for the whole family’s cars', ta: 'குடும்பத்தின் அனைத்து வாகனங்களுக்கும் இடம்' } },
  ],

  /* ─────────────────────────── 360° TOUR ────────────────────────────── */
  // REPLACE each panorama in /public/tour with a real 2:1 equirectangular
  // photo (6000×3000 or larger, JPG ~2–4 MB). Link `yaw` is the direction
  // of the arrow in degrees (0 = centre of the photo, 90 = right).
  // `plan` is the node's position on the mini floor plan (0–100 grid).
  tour: {
    start: 'entrance',
    nodes: [
      { id: 'entrance', panorama: 'tour/01-entrance.jpg', name: { en: 'Entrance', ta: 'நுழைவாயில்' }, plan: { floor: 'ground', x: 50, y: 92 },
        links: [{ to: 'lobby', yaw: 0 }] },
      { id: 'lobby', panorama: 'tour/02-lobby.jpg', name: { en: 'Lobby', ta: 'வரவேற்பறை' }, plan: { floor: 'ground', x: 50, y: 74 },
        links: [{ to: 'entrance', yaw: 180 }, { to: 'main-hall', yaw: 0 }, { to: 'restrooms', yaw: -90 }, { to: 'parking', yaw: 90 }] },
      { id: 'main-hall', panorama: 'tour/03-main-hall.jpg', name: { en: 'Main hall', ta: 'பிரதான அரங்கம்' }, plan: { floor: 'ground', x: 50, y: 46 },
        links: [{ to: 'lobby', yaw: 180 }, { to: 'stage', yaw: 0 }, { to: 'dining', yaw: -70 }] },
      { id: 'stage', panorama: 'tour/04-stage.jpg', name: { en: 'Stage', ta: 'மணமேடை' }, plan: { floor: 'ground', x: 50, y: 20 },
        links: [{ to: 'main-hall', yaw: 180 }, { to: 'bridal', yaw: -90 }, { to: 'groom', yaw: 90 }] },
      { id: 'dining', panorama: 'tour/05-dining.jpg', name: { en: 'Dining', ta: 'உணவுக்கூடம்' }, plan: { floor: 'second', x: 50, y: 50 },
        links: [{ to: 'main-hall', yaw: 180 }] },
      { id: 'bridal', panorama: 'tour/06-bridal-room.jpg', name: { en: 'Bridal room', ta: 'மணமகள் அறை' }, plan: { floor: 'ground', x: 16, y: 18 },
        links: [{ to: 'stage', yaw: 90 }, { to: 'groom', yaw: 180 }] },
      { id: 'groom', panorama: 'tour/07-groom-room.jpg', name: { en: 'Groom room', ta: 'மணமகன் அறை' }, plan: { floor: 'ground', x: 84, y: 18 },
        links: [{ to: 'stage', yaw: -90 }, { to: 'bridal', yaw: 180 }] },
      { id: 'restrooms', panorama: 'tour/08-restrooms.jpg', name: { en: 'Restrooms', ta: 'கழிவறைகள்' }, plan: { floor: 'ground', x: 16, y: 74 },
        links: [{ to: 'lobby', yaw: 90 }] },
      { id: 'parking', panorama: 'tour/09-parking.jpg', name: { en: 'Parking', ta: 'வாகன நிறுத்தம்' }, plan: { floor: 'basement', x: 50, y: 50 },
        links: [{ to: 'lobby', yaw: -90 }] },
    ],
  },

  /* ─────────────────────────── BOOKING CALENDAR ─────────────────────── */
  booking: {
    monthsAhead: 12,
    // SAMPLE — replace with the owner's real bookings (YYYY-MM-DD)
    booked: [
      '2026-12-20', '2026-12-27', '2027-01-03', '2027-01-17', '2027-01-24', '2027-01-29',
      '2027-02-05', '2027-02-11', '2027-02-14', '2027-03-05', '2027-03-12', '2027-04-25',
      '2027-05-09', '2027-05-26', '2027-06-06', '2027-06-16', '2027-08-23', '2027-09-06',
      '2027-10-24', '2027-11-11', '2027-11-25',
    ],
    // SAMPLE — replace with this year's muhurtham dates from the panchangam
    muhurtham: [
      '2027-01-20', '2027-01-22', '2027-01-24', '2027-01-28', '2027-01-29',
      '2027-02-04', '2027-02-05', '2027-02-11', '2027-02-14', '2027-02-19', '2027-02-25',
      '2027-03-03', '2027-03-05', '2027-03-10', '2027-03-12', '2027-03-21',
      '2027-04-21', '2027-04-22', '2027-04-25', '2027-04-28',
      '2027-05-05', '2027-05-09', '2027-05-12', '2027-05-19', '2027-05-23', '2027-05-26',
      '2027-06-02', '2027-06-06', '2027-06-09', '2027-06-16', '2027-06-23', '2027-06-30',
      '2027-07-07', '2027-07-09',
      '2027-08-20', '2027-08-23', '2027-08-27', '2027-08-30',
      '2027-09-03', '2027-09-06', '2027-09-10',
      '2027-10-21', '2027-10-24', '2027-10-28', '2027-10-31',
      '2027-11-04', '2027-11-11', '2027-11-18', '2027-11-25',
      '2027-12-02', '2027-12-09',
    ],
  },

  /* ───────────────────────────── AMBIENT SOUND ──────────────────────── */
  audio: {
    // Optional: path to a licensed nadaswaram/veena loop, e.g. 'audio/ambient.mp3'.
    // Leave empty to use the built-in synthesised tanpura + veena (royalty-free).
    src: '',
    volume: 0.55,
  },

  /* ─────────────────────────────── SEO / SHARING ────────────────────── */
  seo: {
    // The live address. WhatsApp/Facebook previews need it to find og-image.jpg.
    // If the Netlify site is renamed (or a domain is added), change this and rebuild.
    url: 'https://rrmahal.onrender.com/', // the live address; change if a custom domain is added
    title: 'RR Mahal, marriage hall in Ponneri, Chennai | AC kalyana mandapam',
    description:
      'RR Mahal is a spacious, air-conditioned marriage hall in Mookambigai Nagar, near Gowri Theatre, Ponneri, with ample car parking. See muhurtham dates and enquire on WhatsApp.',
    keywords:
      'marriage hall in Ponneri, kalyana mandapam Ponneri, RR Mahal Ponneri, AC marriage hall Ponneri, wedding hall near Gowri Theatre, marriage hall Thiruvallur, wedding venue near Chennai',
    ogTitle: 'RR Mahal, Ponneri',
    ogDescription: 'Where muhurthams become memories. A spacious, air-conditioned kalyana mandapam in Ponneri.',
    ogImage: 'og-image.jpg', // 1200×630, lives in /public
  },

  /* ─────────────────────────────── MARKETING ────────────────────────── */
  meta: {
    // REPLACE with the numeric Meta Pixel ID. Injected into <head> at build.
    pixelId: '',
  },

  // Optional footer credit, e.g. { label: 'Site by Studio Name', url: 'https://…' }
  credit: null,

  /* ─────────────────────────────── COPY ─────────────────────────────── */
  // Short, specific, bilingual. Tamil uses Noto Serif Tamil for headings.
  copy: {
    loader: { en: 'Lighting the lamps', ta: 'விளக்குகள் ஏற்றப்படுகின்றன' },
    nav: {
      call: { en: 'Call', ta: 'அழைக்க' },
      sound: { en: 'Sound', ta: 'இசை' },
      soundOn: { en: 'Sound on', ta: 'இசை ஒலிக்கிறது' },
      soundOff: { en: 'Sound off', ta: 'இசை நிறுத்தம்' },
      langEn: 'English',
      langTa: 'தமிழ்',
      skip: { en: 'Skip to booking', ta: 'முன்பதிவுக்குச் செல்ல' },
    },
    arrival: {
      kicker: { en: 'A kalyana mandapam in Ponneri, Chennai', ta: 'சென்னை, பொன்னேரியில் ஒரு கல்யாண மண்டபம்' },
      tagline: { en: 'Where muhurthams become memories.', ta: 'முகூர்த்தங்கள் நினைவுகளாகும் இடம்.' },
      cue: { en: 'Scroll to walk in', ta: 'உள்ளே வர கீழே நகருங்கள்' },
    },
    entering: {
      title: { en: 'Step under the thoranam.', ta: 'தோரணத்தின் கீழ் நுழையுங்கள்.' },
      body: {
        en: 'Mango leaves, so the home stays green. Marigold, to welcome you. Jasmine, because every Tamil evening smells of it.',
        ta: 'வீடு என்றும் பசுமையாக இருக்க மாவிலை. உங்களை வரவேற்கச் செண்டுமல்லி. ஒவ்வொரு தமிழ் மாலையும் மணப்பது மல்லிகையால்.',
      },
      hintPointer: { en: 'Ring the bells on your way in.', ta: 'நுழையும்போது மணிகளைத் தொட்டு ஒலிக்கச் செய்யுங்கள்.' },
      hintTouch: { en: 'Tap the bells on your way in.', ta: 'நுழையும்போது மணிகளைத் தட்டுங்கள்.' },
    },
    mandapam: {
      title: { en: 'The mandapam', ta: 'மணமேடை' },
      body: {
        en: 'Banana trees tied to every pillar. Silk at the corners. Room for everyone who waited years for this muhurtham.',
        ta: 'ஒவ்வொரு தூணிலும் வாழை மரம். மூலைகளில் பட்டு. இந்த முகூர்த்தத்திற்காக ஆண்டுகளாய்க் காத்திருந்த அனைவருக்கும் இடம்.',
      },
    },
    spaces: {
      title: { en: 'Before the guests arrive.', ta: 'விருந்தினர் வருவதற்கு முன்.' },
      hint: { en: 'Select a photo to see it full screen', ta: 'முழுத் திரையில் காண புகைப்படத்தைத் தேர்ந்தெடுங்கள்' },
      close: { en: 'Close', ta: 'மூடு' },
      next: { en: 'Next photo', ta: 'அடுத்த படம்' },
      prev: { en: 'Previous photo', ta: 'முந்தைய படம்' },
      placeholder: { en: 'Placeholder photo', ta: 'மாதிரிப் படம்' },
    },
    step: {
      title: { en: 'Walk the hall before your day.', ta: 'உங்கள் நாளுக்கு முன்பே மண்டபத்தைச் சுற்றிப் பாருங்கள்.' },
      body: { en: 'Nine places in 360°, from the gate to the parking.', ta: 'நுழைவாயில் முதல் வாகன நிறுத்தம் வரை, ஒன்பது இடங்கள் 360°-இல்.' },
      cta: { en: 'Open the 360° tour', ta: '360° காட்சியைத் திறக்கவும்' },
    },
    tour: {
      leave: { en: 'Leave the tour', ta: 'காட்சியிலிருந்து வெளியேறு' },
      rooms: { en: 'Rooms', ta: 'இடங்கள்' },
      plan: { en: 'Plan', ta: 'வரைபடம்' },
      drag: { en: 'Drag to look around', ta: 'சுற்றிப் பார்க்க இழுக்கவும்' },
      // labels for the three blocks of the schematic plan
      floors: {
        basement: { en: 'Parking', ta: 'வாகன நிறுத்தம்' },
        ground: { en: 'Main hall', ta: 'பிரதான அரங்கம்' },
        second: { en: 'Dining', ta: 'உணவுக்கூடம்' },
      },
      placeholder: { en: 'Placeholder panoramas — real photos coming soon', ta: 'மாதிரிக் காட்சிகள் — உண்மையான படங்கள் விரைவில்' },
    },
    calendar: {
      title: { en: 'Choose your muhurtham.', ta: 'உங்கள் முகூர்த்தத்தைத் தேர்ந்தெடுங்கள்.' },
      body: {
        en: 'Gold dates are auspicious. Faded dates are already promised to another family. Pick any open date to ask about it.',
        ta: 'தங்க நிறத் தேதிகள் சுப முகூர்த்த நாட்கள். மங்கிய தேதிகள் ஏற்கனவே வேறொரு குடும்பத்திற்கு உறுதியானவை. கேட்க விரும்பும் தேதியைத் தேர்ந்தெடுங்கள்.',
      },
      legend: {
        muhurtham: { en: 'Muhurtham', ta: 'முகூர்த்தம்' },
        booked: { en: 'Booked', ta: 'முன்பதிவானது' },
        open: { en: 'Open', ta: 'காலியாக உள்ளது' },
      },
      prev: { en: 'Previous month', ta: 'முந்தைய மாதம்' },
      next: { en: 'Next month', ta: 'அடுத்த மாதம்' },
      quiet: {
        margazhi: {
          en: 'Margazhi is for kolams at dawn and bhajans, not weddings. Muhurthams return in Thai.',
          ta: 'மார்கழி அதிகாலைக் கோலங்களுக்கும் பஜனைகளுக்குமான மாதம். முகூர்த்தங்கள் தையில் தொடங்கும்.',
        },
        aadi: {
          en: 'Aadi is the month of waiting. Muhurthams return in Aavani.',
          ta: 'ஆடி காத்திருப்பின் மாதம். முகூர்த்தங்கள் ஆவணியில் தொடங்கும்.',
        },
        purattasi: {
          en: 'Many families wait out Purattasi. Muhurthams return in Aippasi.',
          ta: 'பல குடும்பங்கள் புரட்டாசியைத் தவிர்க்கின்றன. முகூர்த்தங்கள் ஐப்பசியில் தொடங்கும்.',
        },
      },
      ask: { en: 'Ask about this date', ta: 'இந்தத் தேதி பற்றிக் கேட்க' },
    },
    form: {
      title: { en: 'Tell us about the day.', ta: 'அந்த நாளைப் பற்றிச் சொல்லுங்கள்.' },
      name: { en: 'Your name', ta: 'உங்கள் பெயர்' },
      phone: { en: 'Mobile number', ta: 'கைபேசி எண்' },
      event: { en: 'Occasion', ta: 'நிகழ்வு' },
      date: { en: 'Date', ta: 'தேதி' },
      guests: { en: 'Guests, roughly', ta: 'விருந்தினர் (தோராயமாக)' },
      events: [
        { id: 'wedding', en: 'Wedding', ta: 'திருமணம்' },
        { id: 'reception', en: 'Reception', ta: 'வரவேற்பு' },
        { id: 'engagement', en: 'Engagement (nichayathartham)', ta: 'நிச்சயதார்த்தம்' },
        { id: 'valaikappu', en: 'Valaikappu or seemantham', ta: 'வளைகாப்பு / சீமந்தம்' },
        { id: 'manjal', en: 'Manjal neerattu vizha', ta: 'மஞ்சள் நீராட்டு விழா' },
        { id: 'birthday', en: 'Birthday', ta: 'பிறந்தநாள் விழா' },
        { id: 'other', en: 'Something else', ta: 'மற்றவை' },
      ],
      sealHint: { en: 'Press the seal to send this on WhatsApp', ta: 'வாட்ஸ்அப்பில் அனுப்ப முத்திரையை அழுத்துங்கள்' },
      sealLabel: { en: 'Send on WhatsApp', ta: 'வாட்ஸ்அப்பில் அனுப்பு' },
      close: { en: 'Close', ta: 'மூடு' },
      errors: {
        name: { en: 'Add your name so we know who to call.', ta: 'யாரை அழைக்க வேண்டும் என்று தெரிய உங்கள் பெயரைச் சேர்க்கவும்.' },
        phone: { en: 'Add a 10-digit mobile number.', ta: '10 இலக்கக் கைபேசி எண்ணைச் சேர்க்கவும்.' },
        date: { en: 'Pick a date from the calendar, or type one.', ta: 'நாட்காட்டியில் ஒரு தேதியைத் தேர்ந்தெடுக்கவும்.' },
        guests: { en: 'Add a rough number of guests.', ta: 'தோராயமான விருந்தினர் எண்ணிக்கையைச் சேர்க்கவும்.' },
      },
      successTitle: { en: 'The kolam is complete.', ta: 'கோலம் நிறைவடைந்தது.' },
      successBody: {
        en: 'Your message is ready in WhatsApp. Send it there and we will call you back soon.',
        ta: 'உங்கள் செய்தி வாட்ஸ்அப்பில் தயாராக உள்ளது. அங்கே அனுப்புங்கள், விரைவில் உங்களை அழைப்போம்.',
      },
      fallback: { en: 'WhatsApp didn’t open? Open it here.', ta: 'வாட்ஸ்அப் திறக்கவில்லையா? இங்கே திறக்கவும்.' },
      another: { en: 'Ask about another date', ta: 'வேறொரு தேதி பற்றிக் கேட்க' },
      // WhatsApp message sent to the owner. {placeholders} are filled in.
      message: {
        en: 'Vanakkam! I would like to check a date at {hall}.\nName: {name}\nMobile: {phone}\nOccasion: {event}\nDate: {date}\nGuests: about {guests}\n(Sent from the website)',
        ta: 'வணக்கம்! {hall}-இல் ஒரு தேதி பற்றி அறிய விரும்புகிறேன்.\nபெயர்: {name}\nகைபேசி: {phone}\nநிகழ்வு: {event}\nதேதி: {date}\nவிருந்தினர்: சுமார் {guests}\n(இணையதளத்திலிருந்து அனுப்பப்பட்டது)',
      },
      muhurthamTag: { en: 'muhurtham', ta: 'முகூர்த்தம்' },
    },
    farewell: {
      title: { en: 'We’ll keep the lamps lit.', ta: 'விளக்குகளை ஏற்றி வைத்துக் காத்திருப்போம்.' },
      find: { en: 'Find us', ta: 'எங்கள் முகவரி' },
      call: { en: 'Call', ta: 'அழைக்க' },
      whatsapp: { en: 'WhatsApp', ta: 'வாட்ஸ்அப்' },
      directions: { en: 'Get directions', ta: 'வழி காட்டு' },
      openMap: { en: 'Open in Google Maps', ta: 'கூகுள் மேப்ஸில் திறக்க' },
      rating: { en: '{value} on Google, from {count} reviews', ta: 'கூகுளில் {count} மதிப்புரைகளில் {value}' },
      top: { en: 'Back to the gate', ta: 'நுழைவாயிலுக்குத் திரும்ப' },
    },
    whatsappFloat: {
      label: { en: 'WhatsApp', ta: 'வாட்ஸ்அப்' },
      message: {
        en: 'Vanakkam! I would like to know more about RR Mahal.',
        ta: 'வணக்கம்! ஆர் ஆர் மகால் பற்றி மேலும் அறிய விரும்புகிறேன்.',
      },
    },
  },
}

export default site
