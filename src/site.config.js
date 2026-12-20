/**
 * ═══════════════════════════════════════════════════════════════════════
 *  RR MAHAL — SITE CONFIG
 *  Every placeholder on the site lives in this one file.
 *
 *  Search for:
 *    REPLACE  → must be changed before launch (phone, domain, pixel…)
 *    VERIFY   → seeded from the Google listing / reviews; confirm with owner
 * *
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
    { value: '4.2', label: { en: 'Google rating · 347 reviews', ta: 'கூகுளில் 347 மதிப்புரைகள்' } },
    { value: 'Parking', label: { en: 'On site', ta: 'வாகன நிறுத்தம்' } },
  ],
  // smaller lines that drift near the stage — VERIFY with the owner
  facilities: [
    { en: 'Spacious, air-conditioned hall', ta: 'விசாலமான குளிரூட்டப்பட்ட அரங்கம்' },
    { en: 'Bridal room', ta: 'மணமகள் அறை' },
    { en: 'Groom’s room', ta: 'மணமகன் அறை' },
    { en: 'Dining hall', ta: 'உணவுக்கூடம்' },
    { en: 'Car parking', ta: 'பெரிய வாகன நிறுத்தம்' },
  ],

  /* ─────────────── PHOTOS — the film strip ("The spaces") ───────────── */
  // REPLACE each file in /public/photos with a real photo (same name, or
  // change src). Landscape 3:2 works best, ~1600px wide, under 300 KB.
  photos: [
    { src: 'photos/01-main-hall.jpg', title: { en: 'Main hall', ta: 'பிரதான அரங்கம்' }, note: { en: 'Air-conditioned', ta: 'குளிர்சாதன வசதி' } },
    { src: 'photos/02-mandapam.jpg', title: { en: 'Mandapam', ta: 'மணமேடை' }, note: { en: 'Wedding stage', ta: 'திருமணச் சடங்குகளுக்கு' } },
    { src: 'photos/03-dining.jpg', title: { en: 'Dining hall', ta: 'உணவுக்கூடம்' }, note: { en: 'Wedding feast', ta: 'திருமண விருந்து' } },
    { src: 'photos/04-bridal-room.jpg', title: { en: 'Bridal room', ta: 'மணமகள் அறை' }, note: { en: 'Bridal preparations', ta: 'மணமகள் அலங்காரம்' } },
    { src: 'photos/05-groom-room.jpg', title: { en: 'Groom’s room', ta: 'மணமகன் அறை' }, note: { en: 'Before the ceremony', ta: 'திருமணத்திற்கு முன்' } },
    { src: 'photos/06-entrance.jpg', title: { en: 'Entrance', ta: 'நுழைவாயில்' }, note: { en: 'Near Gowri Theatre', ta: 'கௌரி திரையரங்கம் அருகில்' } },
    { src: 'photos/07-lobby.jpg', title: { en: 'Lobby', ta: 'வரவேற்பறை' }, note: { en: 'Guest reception', ta: 'விருந்தினர் வரவேற்பு' } },
    { src: 'photos/08-parking.jpg', title: { en: 'Car parking', ta: 'வாகன நிறுத்தம்' }, note: { en: 'On site', ta: 'மண்டப வளாகத்தில்' } },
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
      { id: 'groom', panorama: 'tour/07-groom-room.jpg', name: { en: 'Groom’s room', ta: 'மணமகன் அறை' }, plan: { floor: 'ground', x: 84, y: 18 },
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
    // Fallback without Supabase. Use YYYY-MM-DD strings for confirmed bookings.
    booked: [],
    // Additional date-only entries. Published times and festivals live in lib/tamilDates.js.
    muhurtham: [],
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
    title: 'RR Mahal | AC Wedding Hall in Ponneri, Chennai',
    description:
      'Explore RR Mahal, an air-conditioned wedding hall near Gowri Theatre in Ponneri, with a dining hall and car parking. Ask about dates on WhatsApp.',
    keywords:
      'marriage hall in Ponneri, kalyana mandapam Ponneri, RR Mahal Ponneri, AC marriage hall Ponneri, wedding hall near Gowri Theatre, marriage hall Thiruvallur, wedding venue near Chennai',
    ogTitle: 'RR Mahal, Ponneri',
    ogDescription: 'An air-conditioned wedding hall near Gowri Theatre. Explore the venue and check your date.',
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
      menu: { en: 'Menu', ta: 'மெனு' },
      venue: { en: 'The hall', ta: 'அரங்கம்' },
      dates: { en: 'Check dates', ta: 'தேதி பார்க்க' },
      location: { en: 'Location', ta: 'முகவரி' },
      call: { en: 'Call us', ta: 'அழைக்க' },
      sound: { en: 'Sound', ta: 'இசை' },
      soundOn: { en: 'Sound on', ta: 'இசை ஒலிக்கிறது' },
      soundOff: { en: 'Sound off', ta: 'இசை நிறுத்தம்' },
      langEn: 'English',
      langTa: 'தமிழ்',
      skip: { en: 'Skip to booking', ta: 'முன்பதிவுக்குச் செல்ல' },
    },
    arrival: {
      kicker: { en: 'Wedding hall in Ponneri', ta: 'பொன்னேரி திருமண மண்டபம்' },
      highlights: [
        { en: 'AC hall', ta: 'ஏசி அரங்கம்' },
        { en: 'Dining hall', ta: 'உணவுக்கூடம்' },
        { en: 'Car parking', ta: 'வாகன நிறுத்தம்' },
      ],
      cue: { en: 'Scroll to explore', ta: 'கீழே நகர்த்தவும்' },
    },
    entering: {
      title: { en: 'Vanakkam', ta: 'வணக்கம்' },
      body: { en: 'Step under the mango leaf thoranam.', ta: 'மாவிலைத் தோரணத்தின் கீழ் வரவேற்கிறோம்.' },
      hintPointer: { en: 'Click the bells to ring them', ta: 'மணிகளைத் தட்டி ஒலிக்கச் செய்யுங்கள்' },
      hintTouch: { en: 'Tap the bells to ring them', ta: 'மணிகளைத் தட்டுங்கள்' },
    },
    mandapam: {
      title: { en: 'The mandapam', ta: 'மணமேடை' },
      body: { en: 'Silk, banana leaves and brass lamps.', ta: 'பட்டு, வாழை இலைகள், குத்துவிளக்கின் ஒளி.' },
    },
    spaces: {
      title: { en: 'Gallery', ta: 'படங்கள்' },
      hint: { en: 'View full screen', ta: 'முழுத் திரையில் காண்க' },
      close: { en: 'Close', ta: 'மூடு' },
      next: { en: 'Next photo', ta: 'அடுத்த படம்' },
      prev: { en: 'Previous photo', ta: 'முந்தைய படம்' },
      placeholder: { en: 'Placeholder photo', ta: 'மாதிரிப் படம்' },
    },
    step: {
      title: { en: 'Step inside', ta: 'உள்ளே வாருங்கள்' },
      body: { en: 'Explore all nine spaces in 360°.', ta: 'ஒன்பது இடங்களையும் 360° காட்சியில் பாருங்கள்.' },
      cta: { en: '360° tour', ta: '360° காட்சி' },
    },
    tour: {
      leave: { en: 'Exit tour', ta: 'வெளியேறு' },
      rooms: { en: 'Rooms', ta: 'இடங்கள்' },
      plan: { en: 'Plan', ta: 'வரைபடம்' },
      drag: { en: 'Drag to look around', ta: 'சுற்றிப் பார்க்க இழுக்கவும்' },
      // labels for the three blocks of the schematic plan
      floors: {
        basement: { en: 'Parking', ta: 'வாகன நிறுத்தம்' },
        ground: { en: 'Main hall', ta: 'பிரதான அரங்கம்' },
        second: { en: 'Dining', ta: 'உணவுக்கூடம்' },
      },
      placeholder: { en: 'Tour preview', ta: 'மாதிரிக் காட்சிகள்' },
    },
    calendar: {
      title: { en: 'Check your date', ta: 'தேதியைத் தேர்வு செய்யவும்' },
      body: { en: 'Pick a date. Confirm availability with the owner.', ta: 'தேதியைத் தேர்ந்தெடுத்து உரிமையாளரிடம் உறுதிசெய்யவும்.' },
      bookedBody: { en: 'Even booked dates are open to enquiries. Confirm with the owner.', ta: 'முன்பதிவான தேதிக்கும் உரிமையாளரிடம் விசாரிக்கலாம்.' },
      loading: { en: 'Checking dates…', ta: 'தேதிகளைச் சரிபார்க்கிறோம்…' },
      offline: { en: 'Couldn’t refresh bookings. Please call to confirm.', ta: 'சமீபத்திய விவரங்களுக்கு அழைக்கவும்.' },
      preview: { en: 'Test dates only', ta: 'சோதனைத் தேதிகள் மட்டும்' },
      bookedNote: { en: 'This date is marked booked. Call or message the owner to check availability.', ta: 'இந்தத் தேதி முன்பதிவாகியுள்ளது. உறுதிப்படுத்த உரிமையாளரை அழைக்கவும் அல்லது செய்தி அனுப்பவும்.' },
      bookedMessage: {
        en: 'Vanakkam! The RR Mahal calendar shows {date} as booked. Could you confirm if any time is available that day?',
        ta: 'வணக்கம்! ஆர் ஆர் மகாலில் {date} முன்பதிவாகக் காட்டுகிறது. அன்று ஏதேனும் நேரம் காலியாக உள்ளதா?',
      },
      ownerCall: { en: 'Call the owner', ta: 'உரிமையாளரை அழைக்கவும்' },
      unsure: { en: 'Still deciding?', ta: 'தேதி முடிவாகவில்லையா?' },
      contact: { en: 'Talk to us', ta: 'எங்களை அழைக்கவும்' },
      today: { en: 'Today', ta: 'இன்று' },
      important: { en: 'Important days', ta: 'முக்கிய நாட்கள்' },
      times: { en: 'Muhurtham times', ta: 'முகூர்த்த நேரம்' },
      nextDate: { en: 'Next muhurtham', ta: 'அடுத்த முகூர்த்தம்' },
      confirmTime: { en: 'Confirm time', ta: 'நேரத்தை உறுதிசெய்யவும்' },
      guidance: { en: 'Times in IST. Check the exact time with your priest.', ta: 'இந்திய நேரம் (IST). சரியான நேரத்தைப் புரோகிதரிடம் உறுதிசெய்யவும்.' },
      legend: {
        muhurtham: { en: 'Muhurtham', ta: 'முகூர்த்தம்' },
        booked: { en: 'Booked', ta: 'முன்பதிவானது' },
        open: { en: 'Enquire', ta: 'விசாரிக்க' },
      },
      prev: { en: 'Previous month', ta: 'முந்தைய மாதம்' },
      next: { en: 'Next month', ta: 'அடுத்த மாதம்' },
    },
    form: {
      title: { en: 'Event enquiry', ta: 'நிகழ்வு விவரங்கள்' },
      name: { en: 'Your name', ta: 'உங்கள் பெயர்' },
      phone: { en: 'Mobile number', ta: 'கைபேசி எண்' },
      event: { en: 'Occasion', ta: 'நிகழ்வு' },
      date: { en: 'Date', ta: 'தேதி' },
      guests: { en: 'Est. guests', ta: 'விருந்தினர் எண்ணிக்கை' },
      events: [
        { id: 'wedding', en: 'Wedding', ta: 'திருமணம்' },
        { id: 'reception', en: 'Reception', ta: 'வரவேற்பு' },
        { id: 'engagement', en: 'Engagement', ta: 'நிச்சயதார்த்தம்' },
        { id: 'valaikappu', en: 'Valaikappu or seemantham', ta: 'வளைகாப்பு / சீமந்தம்' },
        { id: 'manjal', en: 'Manjal neerattu vizha', ta: 'மஞ்சள் நீராட்டு விழா' },
        { id: 'birthday', en: 'Birthday', ta: 'பிறந்தநாள் விழா' },
        { id: 'other', en: 'Other', ta: 'மற்றவை' },
      ],
      sealLabel: { en: 'Continue to WhatsApp', ta: 'வாட்ஸ்அப்பில் தொடரவும்' },
      close: { en: 'Close', ta: 'மூடு' },
      errors: {
        name: { en: 'Enter your name.', ta: 'பெயரை உள்ளிடவும்.' },
        phone: { en: 'Enter a 10-digit mobile number.', ta: '10 இலக்கக் கைபேசி எண்ணை உள்ளிடவும்.' },
        date: { en: 'Choose today or a future date.', ta: 'இன்றைய அல்லது வரும் தேதியைத் தேர்ந்தெடுக்கவும்.' },
        guests: { en: 'Enter 5 to 5,000 guests.', ta: '5 முதல் 5,000 வரை உள்ளிடவும்.' },
      },
      successTitle: { en: 'Enquiry ready', ta: 'செய்தி தயார்' },
      successBody: { en: 'Tap Send in WhatsApp to ask the hall about your date.', ta: 'விசாரிக்க வாட்ஸ்அப்பில் செய்தியை அனுப்பவும்.' },
      fallback: { en: 'Open WhatsApp', ta: 'வாட்ஸ்அப்பைத் திறக்கவும்' },
      another: { en: 'Check another date', ta: 'வேறு தேதி பார்க்க' },
      // WhatsApp message sent to the owner. {placeholders} are filled in.
      message: {
        en: 'Vanakkam! I would like to check a date at {hall}.\nName: {name}\nMobile: {phone}\nOccasion: {event}\nDate: {date}\nGuests: about {guests}\n(Sent from the website)',
        ta: 'வணக்கம்! {hall}-இல் ஒரு தேதி பற்றி அறிய விரும்புகிறேன்.\nபெயர்: {name}\nகைபேசி: {phone}\nநிகழ்வு: {event}\nதேதி: {date}\nவிருந்தினர்: சுமார் {guests}\n(இணையதளத்திலிருந்து அனுப்பப்பட்டது)',
      },
    },
    farewell: {
      title: { en: 'Visit RR Mahal', ta: 'ஆர் ஆர் மகால்' },
      whatsapp: { en: 'WhatsApp', ta: 'வாட்ஸ்அப்' },
      directions: { en: 'Get directions', ta: 'வழி காட்டு' },
      openMap: { en: 'Open in Google Maps', ta: 'கூகுள் மேப்ஸில் திறக்க' },
      rating: { en: '{value} on Google · {count} reviews', ta: 'கூகுளில் {count} மதிப்புரைகளில் {value}' },
      top: { en: 'Back to top', ta: 'மேலே செல்ல' },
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
