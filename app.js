const state = {
  route: "home",
  hairProfile: {
    businessType: "barbershop",
    texture: "wavy",
    length: "medium",
    maintenance: "low",
    vibe: "trendy",
  },
  activeFilter: "all",
  activeThread: 0,
};

const styles = [
  {
    id: "low-taper-fringe",
    section: "hair",
    type: "barbershop",
    name: "Low taper textured fringe",
    why: "Balances an angular jaw with soft movement up front while keeping the sides clean.",
    upkeep: "Medium",
    ideal: "Wavy or straight medium-density hair",
    difficulty: "Easy with matte clay",
    trim: "Every 3-4 weeks",
    ask: "Ask for a low taper, textured fringe, natural weight on top, and no harsh disconnect.",
    tags: ["trendy", "wavy", "medium", "barbershop"],
    colors: ["#876437", "#1d1a14"],
  },
  {
    id: "burst-fade-curls",
    section: "hair",
    type: "barbershop",
    name: "Burst fade curls",
    why: "Keeps curl volume where it helps face shape, then tightens the silhouette around the ear.",
    upkeep: "High",
    ideal: "Curly or coily hair with strong top volume",
    difficulty: "Moderate with curl cream",
    trim: "Every 2-3 weeks",
    ask: "Ask for a burst fade around the ear, curl definition on top, and a natural neckline.",
    tags: ["curly", "coily", "high", "barbershop"],
    colors: ["#684332", "#23130d"],
  },
  {
    id: "side-part-taper",
    section: "hair",
    type: "barbershop",
    name: "Side part with taper",
    why: "Adds structure without looking severe, ideal for school, work, and cleaner styling.",
    upkeep: "Low",
    ideal: "Straight or wavy hair",
    difficulty: "Easy with light pomade",
    trim: "Every 4-5 weeks",
    ask: "Ask for a classic side part, low-to-mid taper, scissor texture, and soft natural finish.",
    tags: ["classic", "professional", "straight", "wavy", "low", "barbershop"],
    colors: ["#5d594d", "#1b1a16"],
  },
  {
    id: "modern-slick-back",
    section: "hair",
    type: "barbershop",
    name: "Modern slick back",
    why: "Works well for thicker hair and gives a sharp profile without a dated hard-shell finish.",
    upkeep: "Medium",
    ideal: "Thick straight or wavy hair",
    difficulty: "Moderate with blow dry",
    trim: "Every 4 weeks",
    ask: "Ask for length through the top, tapered sides, texture, and a brushed-back natural hold.",
    tags: ["professional", "classic", "medium", "barbershop"],
    colors: ["#7f765d", "#15130f"],
  },
  {
    id: "layered-salon-cut",
    section: "hair",
    type: "salon",
    name: "Layered salon cut",
    why: "Adds controlled movement and shape, especially if the goal is flow instead of a tight fade.",
    upkeep: "Medium",
    ideal: "Medium to long straight or wavy hair",
    difficulty: "Easy with leave-in cream",
    trim: "Every 6-8 weeks",
    ask: "Ask for soft face-framing layers, internal texture, and weight removal without thinning the ends.",
    tags: ["salon", "wavy", "straight", "long", "medium"],
    colors: ["#8a775d", "#1a1712"],
  },
  {
    id: "curtain-style",
    section: "hair",
    type: "salon",
    name: "Curtain style",
    why: "Frames the face and softens the forehead while keeping a relaxed, modern shape.",
    upkeep: "Low",
    ideal: "Straight or wavy medium hair",
    difficulty: "Easy with light cream",
    trim: "Every 6 weeks",
    ask: "Ask for curtain shaping, soft center flow, long layers, and natural volume around the cheekbones.",
    tags: ["salon", "trendy", "wavy", "straight", "low", "medium"],
    colors: ["#6f6b5f", "#171817"],
  },
  {
    id: "wolf-cut",
    section: "hair",
    type: "salon",
    name: "Wolf cut",
    why: "Creates a bolder silhouette with volume at the crown and movement around the face.",
    upkeep: "Medium",
    ideal: "Medium or long wavy hair",
    difficulty: "Moderate with texture spray",
    trim: "Every 6 weeks",
    ask: "Ask for shag-inspired layers, crown volume, face framing, and textured ends.",
    tags: ["salon", "trendy", "wavy", "long", "medium"],
    colors: ["#73604b", "#221712"],
  },
  {
    id: "classic-scissor",
    section: "hair",
    type: "salon",
    name: "Classic scissor cut",
    why: "Keeps the look refined and natural, with less grow-out awkwardness than a tight clipper cut.",
    upkeep: "Low",
    ideal: "Most hair types",
    difficulty: "Easy",
    trim: "Every 5-7 weeks",
    ask: "Ask for a scissor cut with natural tapering, balanced shape, and texture that grows out cleanly.",
    tags: ["salon", "classic", "professional", "low"],
    colors: ["#756f61", "#171511"],
  },
];

const beardStyles = [
  {
    name: "Short boxed beard",
    why: "Adds jaw definition without needing full long-beard density.",
    upkeep: "Medium",
    ideal: "Even jaw and chin growth",
    difficulty: "Moderate",
    trim: "Line cheeks weekly, shape every 2-3 weeks",
    ask: "Ask for a short boxed beard, natural cheek line, tight neckline, and blended sideburns.",
    tags: ["beard", "verified"],
    colors: ["#7b4d32", "#21120d"],
  },
  {
    name: "Mustache with stubble",
    why: "Works when cheek growth is lighter but mustache and chin growth are stronger.",
    upkeep: "Low",
    ideal: "Patchy cheeks, stronger mustache",
    difficulty: "Easy",
    trim: "Stubble every 3-5 days",
    ask: "Ask for a cleaned mustache, even stubble guard, and natural neckline.",
    tags: ["beard"],
    colors: ["#6a5742", "#191411"],
  },
  {
    name: "Defined jawline beard",
    why: "Creates sharper lower-face structure and photographs cleanly from the side.",
    upkeep: "High",
    ideal: "Strong chin and jaw growth",
    difficulty: "Moderate",
    trim: "Shape every 1-2 weeks",
    ask: "Ask for a crisp lower beard line, faded sideburns, and cheek cleanup without over-lowering.",
    tags: ["beard", "verified"],
    colors: ["#58352b", "#160f0d"],
  },
];

const skinSuggestions = [
  {
    name: "Gentle gel cleanser",
    why: "Helps remove oil without making the face feel stripped.",
    upkeep: "Daily",
    ideal: "Oily or combination skin",
    difficulty: "Beginner-friendly",
    trim: "Morning and night",
    ask: "Look for fragrance-light, non-scrub gel cleanser categories.",
    tags: ["skin", "routine"],
    colors: ["#456a75", "#101b20"],
  },
  {
    name: "Lightweight moisturizer",
    why: "Supports the skin barrier while avoiding a heavy greasy finish.",
    upkeep: "Daily",
    ideal: "Combination or oily-prone skin",
    difficulty: "Beginner-friendly",
    trim: "Morning and night",
    ask: "Look for oil-free or non-comedogenic moisturizer categories.",
    tags: ["skin", "routine"],
    colors: ["#698b7a", "#101b16"],
  },
  {
    name: "Broad-spectrum SPF",
    why: "The most useful daily routine step for tone, texture, and long-term skin appearance.",
    upkeep: "Daily",
    ideal: "Everyone, especially morning routines",
    difficulty: "Beginner-friendly",
    trim: "Every morning",
    ask: "Choose SPF 30+ that you will actually wear consistently.",
    tags: ["skin", "routine"],
    colors: ["#9b8a68", "#1e1a11"],
  },
];

const businesses = [
  {
    name: "Noble & Co. Barbers",
    category: "barbershop",
    address: "0.8 mi - Downtown",
    rating: "4.9",
    price: "$$",
    verified: "Verified Style Match",
    specialties: ["low tapers", "textured fringe", "beard fades"],
    response: "12 min",
    match: 96,
    colors: ["#5f4b2c", "#18140f"],
  },
  {
    name: "Glasshouse Salon",
    category: "salon",
    address: "1.4 mi - Arts District",
    rating: "4.8",
    price: "$$$",
    verified: "Verified",
    specialties: ["layers", "curtains", "wolf cuts"],
    response: "21 min",
    match: 92,
    colors: ["#72624d", "#191714"],
  },
  {
    name: "Arc Grooming Lab",
    category: "beard",
    address: "1.1 mi - Midtown",
    rating: "4.7",
    price: "$$",
    verified: "Verified Beard Specialist",
    specialties: ["beard shaping", "lineups", "hot towel"],
    response: "9 min",
    match: 94,
    colors: ["#633d31", "#18100d"],
  },
  {
    name: "Kindred Skin Studio",
    category: "skin",
    address: "2.0 mi - West End",
    rating: "4.9",
    price: "$$$",
    verified: "Verified Skin Specialist",
    specialties: ["facials", "routine consults", "sensitive skin"],
    response: "18 min",
    match: 90,
    colors: ["#4f6b77", "#11191e"],
  },
  {
    name: "Market Street Cuts",
    category: "barbershop",
    address: "0.6 mi - Market Street",
    rating: "4.6",
    price: "$",
    verified: "Verified",
    specialties: ["budget fades", "student cuts", "quick trims"],
    response: "30 min",
    match: 87,
    colors: ["#554f43", "#161511"],
  },
  {
    name: "Luma Hair House",
    category: "salon",
    address: "2.5 mi - North Loop",
    rating: "4.8",
    price: "$$$",
    verified: "Verified Style Match",
    specialties: ["long layers", "texture", "styling"],
    response: "14 min",
    match: 91,
    colors: ["#7b6b55", "#181512"],
  },
];

const threads = [
  {
    shop: "Noble & Co.",
    preview: "Bring the fringe photo. Marco can do it.",
    messages: [
      { from: "shop", text: "Hey Mason, send over the style you are considering and your current hair length." },
      { from: "me", text: "Groomer recommended a low taper textured fringe. Can Marco do that with wavy hair?" },
      { from: "shop", text: "Yes. Ask for Marco. He will keep weight on top and taper low so it grows out clean." },
    ],
  },
  {
    shop: "Arc Grooming Lab",
    preview: "A short boxed beard will work best.",
    messages: [
      { from: "shop", text: "Your cheek growth looks lighter, so we would keep the cheek line natural." },
      { from: "me", text: "Can you blend the beard into a taper?" },
    ],
  },
  {
    shop: "Kindred Skin Studio",
    preview: "Start with a basic routine consult.",
    messages: [
      { from: "shop", text: "We can do a grooming-safe routine consult and keep it beginner friendly." },
    ],
  },
];

const pageTitles = {
  home: "Personal grooming, matched.",
  hair: "Hair recommendations that explain themselves.",
  beard: "Beard shapes matched to growth patterns.",
  skin: "Cosmetic skin guidance, simplified.",
  discover: "Find verified grooming businesses nearby.",
  messages: "Talk to shops before you book.",
  profile: "Your grooming profile and history.",
};

const qs = (selector, parent = document) => parent.querySelector(selector);
const qsa = (selector, parent = document) => [...parent.querySelectorAll(selector)];

function styleScore(style, profile) {
  let score = 0;
  if (style.type === profile.businessType) score += 5;
  if (style.tags.includes(profile.texture)) score += 3;
  if (style.tags.includes(profile.length)) score += 2;
  if (style.tags.includes(profile.maintenance)) score += 2;
  if (style.tags.includes(profile.vibe)) score += 3;
  return score;
}

function getHairRecommendations() {
  return [...styles]
    .sort((a, b) => styleScore(b, state.hairProfile) - styleScore(a, state.hairProfile))
    .slice(0, 4);
}

function renderStyleCard(style) {
  return `
    <article class="style-card" style="--art-one: ${style.colors[0]}; --art-two: ${style.colors[1]}">
      <div class="style-art"></div>
      <h3>${style.name}</h3>
      <p>${style.why}</p>
      <div class="pill-row">
        <span class="pill">Upkeep: ${style.upkeep}</span>
        <span class="pill">${style.ideal}</span>
        <span class="pill">${style.difficulty}</span>
        <span class="pill">Trim: ${style.trim}</span>
      </div>
      <div class="ask-for"><strong>What to ask for:</strong> ${style.ask}</div>
    </article>
  `;
}

function renderBusinessCard(business) {
  const specialtyPills = business.specialties.map((item) => `<span class="pill">${item}</span>`).join("");
  return `
    <article class="business-card" style="--photo-one: ${business.colors[0]}; --photo-two: ${business.colors[1]}">
      <div class="business-photo"></div>
      <span class="verified">${business.verified}</span>
      <h3>${business.name}</h3>
      <p>${business.address} - ${business.rating} stars - ${business.price} - ${business.match}% match quality</p>
      <div class="business-meta">${specialtyPills}<span class="pill">Replies in ${business.response}</span></div>
      <div class="business-actions">
        <button class="ghost-button" data-message="${business.name}">Message</button>
        <button class="primary-button" data-book="${business.name}">Book</button>
      </div>
    </article>
  `;
}

function businessesFor(category) {
  if (category === "all") return businesses;
  if (category === "verified") return businesses.filter((business) => business.verified);
  return businesses.filter((business) => business.category === category);
}

function renderRecommendations() {
  const hairRecommendations = getHairRecommendations();
  qs("#homeRecommendationGrid").innerHTML = hairRecommendations.slice(0, 3).map(renderStyleCard).join("");
  qs("#hairRecommendationGrid").innerHTML = hairRecommendations.map(renderStyleCard).join("");
  qs("#beardRecommendationGrid").innerHTML = beardStyles.map(renderStyleCard).join("");
  qs("#skinRecommendationGrid").innerHTML = skinSuggestions.map(renderStyleCard).join("");

  const homeBusinesses = businesses.filter((business) => business.verified).slice(0, 3);
  qs("#homeBusinessGrid").innerHTML = homeBusinesses.map(renderBusinessCard).join("");
  renderSectionBusinesses();
  renderDiscover();
}

function renderSectionBusinesses() {
  const hairBusinesses = businessesFor(state.hairProfile.businessType).slice(0, 3);
  const title =
    state.hairProfile.businessType === "salon"
      ? "Salons strong in layered, longer, and styling-focused cuts"
      : "Barbershops strong in textured taper work";
  qs("#hairBusinessTitle").textContent = title;
  qs("#hairBusinessGrid").innerHTML = hairBusinesses.map(renderBusinessCard).join("");
  qs("#beardBusinessGrid").innerHTML = businessesFor("beard").map(renderBusinessCard).join("");
  qs("#skinBusinessGrid").innerHTML = businessesFor("skin").map(renderBusinessCard).join("");
}

function renderDiscover() {
  const list = businessesFor(state.activeFilter)
    .map(
      (business) => `
        <div class="business-card horizontal" style="--photo-one: ${business.colors[0]}; --photo-two: ${business.colors[1]}">
          <span class="verified">${business.verified}</span>
          <h3>${business.name}</h3>
          <p>${business.category} - ${business.address} - ${business.rating} stars - ${business.price}</p>
          <div class="business-meta">
            ${business.specialties.map((item) => `<span class="pill">${item}</span>`).join("")}
            <span class="pill">${business.match}% match</span>
          </div>
          <div class="business-actions">
            <button class="ghost-button" data-message="${business.name}">Message</button>
            <button class="primary-button" data-book="${business.name}">Book</button>
          </div>
        </div>
      `,
    )
    .join("");
  qs("#discoverBusinessList").innerHTML = list;
}

function renderThreads() {
  qs("#threadList").innerHTML = threads
    .map(
      (thread, index) => `
        <button class="thread-button ${index === state.activeThread ? "is-active" : ""}" data-thread="${index}">
          <strong>${thread.shop}</strong>
          <span>${thread.preview}</span>
        </button>
      `,
    )
    .join("");
  renderChat();
}

function renderChat() {
  const thread = threads[state.activeThread];
  qs(".chat-header .eyebrow").textContent = thread.shop;
  qs("#chatWindow").innerHTML = thread.messages
    .map((message) => `<div class="message ${message.from === "me" ? "me" : ""}">${message.text}</div>`)
    .join("");
  qs("#chatWindow").scrollTop = qs("#chatWindow").scrollHeight;
}

function setRoute(route) {
  state.route = route;
  qsa(".view").forEach((view) => view.classList.toggle("is-visible", view.dataset.view === route));
  qsa(".nav-link").forEach((link) => link.classList.toggle("is-active", link.dataset.route === route));
  qs("#pageTitle").textContent = pageTitles[route] || pageTitles.home;
  qs(".sidebar").classList.remove("is-open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openModal(content) {
  qs("#modalContent").innerHTML = content;
  qs("#modalBackdrop").hidden = false;
}

function closeModal() {
  qs("#modalBackdrop").hidden = true;
}

function bookingModal(shop = "Noble & Co. Barbers") {
  openModal(`
    <p class="eyebrow">Demo booking flow</p>
    <h2>Book ${shop}</h2>
    <p>Select a service, provider, date, and time. Payments are intentionally not wired in this demonstrational version.</p>
    <form class="booking-steps" id="bookingForm">
      <label>
        Service
        <select>
          <option>Haircut recommendation consult - $42</option>
          <option>Haircut + beard shape - $58</option>
          <option>Skin routine consult - $35</option>
        </select>
      </label>
      <label>
        Provider
        <select>
          <option>Best match available</option>
          <option>Marco - taper and texture specialist</option>
          <option>Jules - layers and scissor work</option>
        </select>
      </label>
      <label>
        Date and time
        <select>
          <option>Today, 5:30 PM</option>
          <option>Tomorrow, 11:00 AM</option>
          <option>Friday, 3:15 PM</option>
        </select>
      </label>
      <button class="primary-button full" type="submit">Confirm demo booking</button>
    </form>
  `);
}

function scanModal() {
  openModal(`
    <p class="eyebrow">Face scan placeholder</p>
    <h2>Demo scan complete</h2>
    <p>
      In a production app this would accept a selfie or camera scan. For this prototype,
      Groomer uses a safe fake result so we can demonstrate recommendations without collecting images.
    </p>
    <div class="metric-stack">
      <span>Face shape: Oval leaning angular</span>
      <span>Forehead: Medium height</span>
      <span>Jawline: Defined</span>
      <span>Hair density: Medium</span>
      <span>Recommended direction: texture, softer front shape, clean taper</span>
    </div>
  `);
}

function messageModal(shop) {
  openModal(`
    <p class="eyebrow">Message handoff</p>
    <h2>${shop}</h2>
    <p>
      This would open a shop thread where the user can ask about the style, send inspiration,
      confirm pricing, and hand off to booking.
    </p>
    <button class="primary-button full" data-route="messages" data-action="close-modal">Open messages</button>
  `);
}

document.addEventListener("click", (event) => {
  const routeTarget = event.target.closest("[data-route]");
  if (routeTarget) {
    event.preventDefault();
    setRoute(routeTarget.dataset.route);
  }

  const bookTarget = event.target.closest("[data-book], [data-action='book-featured']");
  if (bookTarget) {
    bookingModal(bookTarget.dataset.book || "Noble & Co. Barbers");
  }

  const messageTarget = event.target.closest("[data-message]");
  if (messageTarget) {
    messageModal(messageTarget.dataset.message);
  }

  const actionTarget = event.target.closest("[data-action]");
  if (actionTarget?.dataset.action === "open-scan") scanModal();
  if (actionTarget?.dataset.action === "close-modal") closeModal();

  const filterTarget = event.target.closest("[data-filter]");
  if (filterTarget) {
    state.activeFilter = filterTarget.dataset.filter;
    qsa(".filter-chip").forEach((button) => button.classList.toggle("is-active", button === filterTarget));
    renderDiscover();
  }

  const threadTarget = event.target.closest("[data-thread]");
  if (threadTarget) {
    state.activeThread = Number(threadTarget.dataset.thread);
    renderThreads();
  }

  if (event.target.closest(".mobile-menu")) {
    qs(".sidebar").classList.toggle("is-open");
  }
});

qs("#modalBackdrop").addEventListener("click", (event) => {
  if (event.target.id === "modalBackdrop") closeModal();
});

qs("#hairQuiz").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  state.hairProfile = Object.fromEntries(form.entries());
  renderRecommendations();
});

qs("#chatForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const text = form.get("message").trim();
  if (!text) return;
  threads[state.activeThread].messages.push({ from: "me", text });
  threads[state.activeThread].messages.push({
    from: "shop",
    text: "Demo reply: yes, send the Groomer style card and we will confirm the best provider before booking.",
  });
  event.currentTarget.reset();
  renderThreads();
});

document.addEventListener("submit", (event) => {
  if (event.target.id === "bookingForm") {
    event.preventDefault();
    openModal(`
      <p class="eyebrow">Booking confirmed</p>
      <h2>Your demo booking is set.</h2>
      <p>
        Confirmation screen: service selected, estimated price shown, provider assigned,
        and the shop receives your recommendation card.
      </p>
      <button class="primary-button full" data-action="close-modal">Back to Groomer</button>
    `);
  }
});

renderRecommendations();
renderThreads();
setRoute("home");
