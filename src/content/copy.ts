/** Site copy, verbatim from the reference site. */

export const BRAND = {
  name: "Blue Efes",
  tagline: "Sit by the fire",
  cuisine: "Turkish charcoal grill & meze house",
} as const;

export const HERO = {
  lines: ["The coals", "are lit.", "The table", "is long."],
  body: "Blue Efes is a Turkish restaurant: a charcoal grill and meze house. Meze for the middle of the table, skewers over live coals, bread from the oven, tea to finish.",
  video: "/video/hero.mp4",
  videoSm: "/video/hero-sm.mp4",
  poster: "/video/hero-poster.jpg",
  imageAlt: "Skewers cooking over glowing charcoal",
  scroll: "Scroll",
} as const;

export const OFFER = {
  text: "NHS discount available",
  ring: "NHS DISCOUNT • AVAILABLE • ",
  big: "NHS",
  small: "discount",
  close: "Hide the NHS discount sticker",
} as const;

export const WALL = {
  label: "On the menu tonight",
  sections: "sections",
  dishes: "dishes",
  dish: "dish",
  hint: "Pick a name, land on its page of the menu",
  go: "See the list",
} as const;

export const STATEMENT = {
  eyebrow: "The short version",
  swipeHint: "Swipe",
  actsEyebrow: "A meal in three acts",
  gold: ["meze", "fire", "tea"],
  ringExtra: "Çay",
  words: "Meze first. Then the fire. Then the tea. Nobody leaves early.",
  sub: "That's the whole idea of an ocakbaşı: the grill is the centre of the room, and time is on the menu.",
  columns: [
    {
      k: "Meze",
      word: "Meze",
      d: "Small plates, cold and then hot, built for the middle of the table. Order a few, then order a few more.",
      image: "/images/meze-spread.jpg",
      alt: "A table covered in small plates of meze",
    },
    {
      k: "Ocakbaşı",
      word: "Ateş",
      d: "The grill is the kitchen. Skewers, wings and vegetables go over live coals, not a gas flat-top.",
      image: "/images/ocakbasi-skewers.jpg",
      alt: "Skewers resting over glowing charcoal",
    },
    {
      k: "Fırın",
      word: "Fırın",
      d: "Pide and lahmacun go into the oven when you order them, and come out blistered. Tea and something sweet to finish.",
      image: "/images/bread-oven.jpg",
      alt: "Bread coming out of a stone oven",
    },
  ],
  floats: [
    { src: "/images/tea-pour.jpg", alt: "Tea poured into a tulip glass" },
    { src: "/images/spices.jpg", alt: "Piles of spices" },
    { src: "/images/lamps-bazaar.jpg", alt: "Mosaic lamps glowing" },
  ],
} as const;

export const COALS = {
  eyebrow: "Straight off the coals",
  lines: ["You're hungry.", "The coals are", "already lit."],
  body: "Everything in this part of the menu goes over live charcoal and arrives with the smoke still on it.",
  countLabel: "on the grill",
  cta: "See the whole menu",
  dragHint: "Drag the skewer",
  swipeHint: "Swipe",
  match: /ocak|grill|izgara|kebab|kebap|charcoal/i,
} as const;

export const TABLE = {
  lines: ["A table", "that never", "empties."],
  body: "Meze isn't a starter. Order a few, then a few more. Bread gets torn, skewers get passed, and the tea arrives when nobody wants to leave.",
  image: "/images/long-table.jpg",
  imageAlt: "A long table set for a shared meal",
  surface: "/images/table/tabletop.jpg",
  cutlery: "/images/table/cutlery.webp",
  counterLabel: "plates on the table",
  hint: "Pick up a plate. Pass it on.",
  teaLabel: "And then the tea.",
} as const;

export const WAYS = {
  eyebrow: "Three ways in",
  doors: {
    book: {
      word: "Book.",
      k: "Book a table",
      d: "Pick a day and a time. The table's yours.",
      cta: "Book a table",
      image: "/images/table/tabletop.jpg",
      cutlery: "/images/table/cutlery.webp",
      card: "Reserved",
      pick: "Pick your day",
      today: "Today",
      closed: "Closed",
    },
    order: {
      word: "Order.",
      k: "Order online",
      d: "The same grill, at your door.",
      cta: "Order online",
      off: "Online ordering isn't switched on yet.",
      from: "Our grill",
      to: "Your door",
      onMenu: "On the menu",
    },
    visit: {
      word: "Or just turn up.",
      k: "Find us",
      d: "Walk in. The coals are lit.",
      cta: "Directions",
      image: "/images/shopfront.jpg",
      imageAlt: "The Blue Efes shopfront at dusk, sign lit",
      hoursLabel: "Opening hours",
      mapLabel: "On the map",
    },
  },
} as const;

export const BOOK = {
  eyebrow: "Reservations",
  lines: ["Book", "a table."],
  body: "Bookings go straight to the restaurant's own system, so what you see here is what the kitchen sees.",
  image: "/images/long-table.jpg",
  steps: ["Pick a day and a time.", "Tell us how many.", "Turn up hungry."],
  call: "Prefer to talk?",
  ticket: "Reservation",
  stamp: "Reserved",
  kinetic: "Book a table",
  wall: "/images/iznik-tiles.jpg",
  foot: "Powered by Swiftt · no account needed",
  form: {
    heading: {
      when: ["Pick your", "night."],
      who: ["Last thing:", "your name."],
    },
    fields: { guests: "Guests", date: "Date", time: "Time", blank: "–" },
    when: "When?",
    who: "Who's it for?",
    guestsLabel: "Guests",
    pickTime: "Pick a time and you're nearly done.",
    open: "Open",
    next: "Next",
    back: "Back",
    addNote: "Add a note",
    day: "Which day?",
    prevMonth: "Previous month",
    nextMonth: "Next month",
    time: "What time?",
    guests: "How many of you?",
    details: "Who's it for?",
    today: "Today",
    closed: "Closed",
    pickDay: "Pick a day and the times appear here.",
    noTimes: "No tables left to request that day. Try another.",
    groups: {
      lunch: "Lunch",
      afternoon: "Afternoon",
      evening: "Evening",
      late: "Late",
    },
    more: "More",
    name: "Name",
    mobile: "Mobile",
    mobileHint:
      "We'll text you a code to confirm your booking, then keep you posted.",
    countryCode: "Country code",
    email: "Email",
    emailHint: "Optional: we'll email you when your table is confirmed.",
    notes: "Anything we should know? (optional)",
    again: "Request another table",
    submit: "Request a table",
    sending: "Sending…",
    reassure: "The restaurant confirms every booking.",
    notesHint: "A birthday, a high chair, an allergy…",
    sentTitle: "Request sent.",
    sentBody: "The restaurant will confirm it shortly.",
    bookedTitle: "Table booked.",
    bookedBody: "See you then.",
    away: {
      verifyTitle: "Confirm your mobile.",
      verifyBody:
        "Taking you to a secure page to enter the code we text you. You'll come straight back here.",
      depositTitle: "One more step.",
      depositBody:
        "Tables this size need a deposit. Taking you to a secure page to pay it.",
      go: "Continue",
    },
    track: "Follow your booking",
  },
  offline: "Online booking is taking a break.",
} as const;

export const FOOTER = {
  closing: ["Sit by", "the fire."],
  cta: "Book a table",
  order: "Order online",
  clock: "Right now at",
  visit: "Visit",
  email: "Email",
  hours: "Hours",
  explore: "Explore",
  onMenu: "On the menu",
  today: "Today",
  closedToday: "Closed today",
  directions: "Directions",
  call: "Call",
  week: "The week",
  top: "Back to top",
  allergy: "Please tell staff about any allergies or dietary requirements.",
  credit: "Menu, bookings and ordering run on Swiftt",
  links: [
    { label: "Story", href: "#story" },
    { label: "The coals", href: "#coals" },
    { label: "The table", href: "#table" },
    { label: "Menu", href: "/menu" },
    { label: "Ways in", href: "#ways" },
    { label: "Book", href: "#book" },
  ],
} as const;
