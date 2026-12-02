const pageName = window.location.pathname.split("/").pop() || "index.html";
const detailMode = document.body.dataset.detailPage;
const siteContent = window.CaptainHolidaysContent || { packages: {}, destinations: {} };
// One shared set of Ads actions keeps call, WhatsApp, and lead events consistent site-wide.
document.addEventListener("click", (event) => {
  const link = event.target.closest("a[href]");
  if (!link || typeof window.gtag !== "function") return;
  const href = link.getAttribute("href") || "";
  if (/^tel:/i.test(href)) {
    window.gtag("event", "conversion", { send_to: "AW-18534985351/QQUaCO3mjLodEIfdlYZF" });
  } else if (/^https?:\/\/(?:www\.)?wa\.me\//i.test(href)) {
    window.gtag("event", "conversion", { send_to: "AW-18534985351/6JJ4COrmjLodEIfdlYZF" });
  }
});

// Keep direct call and WhatsApp actions available across every page.
if (!document.querySelector(".contact-actions")) {
  const actions = document.createElement("nav");
  actions.className = "contact-actions";
  actions.setAttribute("aria-label", "Quick contact");
  const call = document.createElement("a");
  call.href = "tel:+918899073816";
  call.textContent = "Call";
  call.setAttribute("aria-label", "Call Captain Holidays at +91 88990 73816");
  const whatsapp = document.createElement("a");
  whatsapp.href = "https://wa.me/918899073816";
  whatsapp.target = "_blank";
  whatsapp.rel = "noopener noreferrer";
  whatsapp.textContent = "WhatsApp";
  whatsapp.setAttribute("aria-label", "Chat with Captain Holidays on WhatsApp");
  actions.append(call, whatsapp);
  document.body.append(actions);
}

function renderPackageDetail() {
  const root = document.querySelector("#detail-root");
  const id = new URLSearchParams(window.location.search).get("pkg");
  const item = Object.prototype.hasOwnProperty.call(siteContent.packages, id) ? siteContent.packages[id] : null;
  if (!root) return;
  if (!item) {
    root.innerHTML = '<section class="detail-not-found"><h1>Choose a Kashmir package</h1><p>We couldn’t find that itinerary. Browse all the sample routes instead.</p><a class="button button-blue" href="packages.html">Explore packages <span>↗</span></a></section>';
    return;
  }
  document.title = `${item.name} | Captain Holidays`;
  const contact = `contact.html?package=${encodeURIComponent(item.name)}#contact-form`;
  const route = item.route.map((place) => `<a href="destination.html?place=${place.toLowerCase()}">${place}</a>`).join('<span aria-hidden="true">→</span>');
  const days = item.days.map(([title, description], index) => `<li><span class="timeline-day">DAY ${String(index + 1).padStart(2, "0")}</span><div><h3>${title}</h3><p>${description}</p></div></li>`).join("");
  const highlights = item.highlights.map((line) => `<li>${line}</li>`).join("");
  const stays = item.stays.map((line) => `<li>${line}</li>`).join("");
  const photos = item.photos.map((source, index) => { const place = item.route[index % item.route.length].toLowerCase(); return `<figure class="detail-photo"><a href="destination.html?place=${place}" aria-label="Explore ${item.route[index % item.route.length]}"><img src="${source}" alt="${item.name} Kashmir travel scene ${index + 1}" loading="lazy" decoding="async"></a><figcaption>${item.route[index % item.route.length]} &middot; A moment along the route</figcaption></figure>`; }).join("");
  const related = Object.entries(siteContent.packages).filter(([key]) => key !== id).slice(0, 3).map(([key, pkg]) => `<a class="related-card" href="package.html?pkg=${key}"><span>${pkg.duration}</span><b>${pkg.name}</b><span class="related-arrow">↗</span></a>`).join("");
  root.innerHTML = `
    <section class="page-hero detail-hero" style="background-image:url('${item.hero}')"><div class="page-hero-shade"></div><div class="page-hero-copy"><p class="eyebrow"><span class="eyebrow-line"></span>${item.kind}</p><h1>${item.name}<br><em>${item.duration}</em></h1><p>${item.intro}</p></div></section>
    <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span>/</span><a href="packages.html">Kashmir packages</a><span>/</span><span aria-current="page">${item.name}</span></nav>
    <section class="package-detail-overview wide-section"><div class="package-detail-main"><p class="eyebrow dark"><span class="eyebrow-line"></span> The shape of your trip</p><h2>A thoughtful route through <em>the valley.</em></h2><p class="detail-intro">${item.intro}</p><div class="route-line">${route}</div><div class="detail-two-column"><div><h3>What you’ll see</h3><ul class="detail-list">${highlights}</ul></div><div><h3>Sample stay plan</h3><ul class="detail-list stay-list">${stays}</ul></div></div></div><aside class="package-enquiry-card"><span class="detail-card-label">${item.duration}</span><h2>${item.name}</h2><p>Tell us your dates and group size. We’ll confirm the current accommodation, transport and quote with you.</p><a class="button button-blue" href="${contact}">Plan this package <span>↗</span></a><small>Sample itinerary · tailored quotes</small></aside></section>
    <section class="detail-itinerary-section"><div class="section-heading"><p class="eyebrow dark"><span class="eyebrow-line"></span> Day by day</p><h2>Your journey, <em>at a glance.</em></h2><p>Use this sample plan as a starting point. We can adjust the pace and details around your dates.</p></div><ol class="detail-timeline">${days}</ol><p class="detail-condition-note">${item.note}</p></section>
    <section class="detail-gallery-section"><div class="split-heading detail-gallery-heading"><div><p class="eyebrow dark"><span class="eyebrow-line"></span> Along the way</p><h2>Picture your <em>Kashmir days.</em></h2></div><p>Choose a photo to read about its destination.</p></div><div class="detail-photo-grid">${photos}</div></section>
    <section class="detail-note-band"><div><p class="eyebrow"><span class="eyebrow-line"></span> Planning note</p><h2>Let’s get the details<br><em>right for you.</em></h2><p>Confirm travel dates, stay preferences, transport, optional activities and current rates before booking.</p></div><a class="button button-light" href="${contact}">Ask about ${item.name} <span>↗</span></a></section>
    <section class="related-section"><div class="split-heading detail-gallery-heading"><div><p class="eyebrow dark"><span class="eyebrow-line"></span> Keep exploring</p><h2>More ways to <em>see Kashmir.</em></h2></div><a href="packages.html" class="section-link">All packages <span>↗</span></a></div><div class="related-grid">${related}</div></section>`;
}

function renderDestinationDetail() {
  const root = document.querySelector("#detail-root");
  const id = new URLSearchParams(window.location.search).get("place");
  const item = Object.prototype.hasOwnProperty.call(siteContent.destinations, id) ? siteContent.destinations[id] : null;
  if (!root) return;
  if (!item) {
    root.innerHTML = '<section class="detail-not-found"><h1>Explore the Kashmir valley</h1><p>Choose a destination to see the local guide.</p><a class="button button-blue" href="destinations.html">Browse destinations <span>↗</span></a></section>';
    return;
  }
  document.title = `${item.name} Travel Guide | Captain Holidays`;
  const enquiry = `contact.html?destination=${encodeURIComponent(item.name)}#contact-form`;
  const highlights = item.highlights.map((line) => `<li>${line}</li>`).join("");
  const day = item.day.map((line, index) => `<li><span>0${index + 1}</span><p>${line}</p></li>`).join("");
  const photos = item.photos.map((source, index) => `<figure class="detail-photo"><a href="gallery.html" aria-label="Open the Kashmir photo journal"><img src="${source}" alt="${item.name} Kashmir travel scene ${index + 1}" loading="lazy" decoding="async"></a><figcaption>${item.name} &middot; A closer look</figcaption></figure>`).join("");
  const related = Object.entries(siteContent.packages).filter(([, pkg]) => pkg.route.includes(item.name)).slice(0, 3).map(([key, pkg]) => `<a class="related-card" href="package.html?pkg=${key}"><span>${pkg.duration}</span><b>${pkg.name}</b><span class="related-arrow">↗</span></a>`).join("");
  root.innerHTML = `
    <section class="page-hero detail-hero" style="background-image:url('${item.hero}')"><div class="page-hero-shade"></div><div class="page-hero-copy"><p class="eyebrow"><span class="eyebrow-line"></span>${item.label}</p><h1>${item.name}<br><em>A closer look.</em></h1><p>${item.intro}</p></div></section>
    <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span>/</span><a href="destinations.html">Destinations</a><span>/</span><span aria-current="page">${item.name}</span></nav>
    <section class="destination-detail-intro wide-section"><div><p class="eyebrow dark"><span class="eyebrow-line"></span> ${item.label}</p><h2>What makes <em>${item.name} special?</em></h2><p class="detail-intro">${item.intro}</p><p class="destination-bestfor"><b>A good fit for:</b> ${item.bestFor}.</p><a class="button button-blue" href="${enquiry}">Plan a ${item.name} visit <span>↗</span></a></div><aside class="destination-highlights"><h3>Things to look forward to</h3><ul class="detail-list">${highlights}</ul></aside></section>
    <section class="detail-gallery-section destination-photo-section"><div class="split-heading detail-gallery-heading"><div><p class="eyebrow dark"><span class="eyebrow-line"></span> See the scenery</p><h2>${item.name}, <em>in pictures.</em></h2></div><p>Open the photo journal to keep exploring.</p></div><div class="detail-photo-grid">${photos}</div></section>
    <section class="destination-day-section"><div class="section-heading"><p class="eyebrow dark"><span class="eyebrow-line"></span> Make a day of it</p><h2>A gentle way to <em>explore ${item.name}.</em></h2><p>A sample flow to discuss with your local travel team. Timing and access depend on your arrival point and conditions.</p></div><ol class="destination-day-list">${day}</ol><p class="detail-condition-note">${item.note}</p></section>
    <section class="detail-note-band"><div><p class="eyebrow"><span class="eyebrow-line"></span> Add it to your route</p><h2>Stay awhile or<br><em>make it a day.</em></h2><p>We can help fit ${item.name} into a trip around the places you want to see.</p></div><a class="button button-light" href="${enquiry}">Plan this stop <span>↗</span></a></section>
    <section class="related-section"><div class="split-heading detail-gallery-heading"><div><p class="eyebrow dark"><span class="eyebrow-line"></span> Packages that stop here</p><h2>Start with a <em>sample route.</em></h2></div><a href="packages.html" class="section-link">All packages <span>↗</span></a></div><div class="related-grid">${related}</div></section>`;
}

if (detailMode === "package") renderPackageDetail();
if (detailMode === "destination") renderDestinationDetail();

const activePageName = detailMode === "package" ? "packages.html" : detailMode === "destination" ? "destinations.html" : pageName;

const mobilePlanLink = document.querySelector(".mobile-plan-cta");
if (mobilePlanLink) {
  mobilePlanLink.href = pageName === "index.html" ? "#plan" : pageName === "contact.html" ? "#contact-form" : "contact.html#contact-form";
}
document.querySelectorAll(".main-nav a").forEach((link) => {
  if (link.getAttribute("href") === activePageName) {
    link.classList.add("active");
    link.setAttribute("aria-current", "page");
  }
});
document.querySelectorAll(".year").forEach((node) => { node.textContent = new Date().getFullYear(); });

const galleryFilters = document.querySelectorAll("[data-gallery-filter]");
const galleryItems = document.querySelectorAll("[data-gallery-item]");
galleryFilters.forEach((button) => button.addEventListener("click", () => {
  const filter = button.dataset.galleryFilter;
  galleryFilters.forEach((item) => item.classList.toggle("selected", item === button));
  galleryItems.forEach((item) => { item.hidden = filter !== "all" && item.dataset.category !== filter; });
}));
const oldYear = document.querySelector("#year");
if (oldYear) oldYear.textContent = new Date().getFullYear();

const menuButton = document.querySelector(".menu-toggle");
const menu = document.querySelector(".main-nav");
if (menuButton && menu) {
  menuButton.addEventListener("click", () => {
    const expanded = menu.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(expanded));
    menuButton.setAttribute("aria-label", expanded ? "Close navigation" : "Open navigation");
  });
  menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    menu.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
  }));
}

const dateInputs = document.querySelectorAll('input[type="date"]');
const today = new Date();
const todayLocal = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
dateInputs.forEach((input) => { input.min = todayLocal; });

const packageCards = document.querySelectorAll(".package-card");
const packageFilters = document.querySelectorAll(".filter-chip");
packageFilters.forEach((button) => button.addEventListener("click", () => {
  packageFilters.forEach((item) => item.classList.toggle("selected", item === button));
  packageCards.forEach((card) => {
    const show = button.dataset.filter === "all" || card.dataset.kind === button.dataset.filter;
    card.classList.toggle("hidden", !show);
  });
}));

const itinerary = {
  highlights: { name: "Kashmir Highlights", summary: "A first taste of the valley, with Srinagar, Gulmarg and Pahalgam.", duration: "5 days · 4 nights", route: "Srinagar · Gulmarg · Pahalgam", stay: "Hotels in Srinagar and Pahalgam, plus a houseboat night" },
  explorer: { name: "Kashmir Explorer", summary: "More time to wander, with a day among Doodhpathri’s pine forests and meadows.", duration: "6 days · 5 nights", route: "Srinagar · Gulmarg · Sonamarg · Doodhpathri · Pahalgam", stay: "Hotels and a houseboat stay" },
  grand: { name: "Kashmir Grand Explorer", summary: "Five valleys, a houseboat stay and a night in Gulmarg.", duration: "7 days · 6 nights", route: "Srinagar · Sonamarg · Doodhpathri · Gulmarg · Pahalgam", stay: "Hotels across the valley, plus a houseboat night" },
  ultimate: { name: "Kashmir Ultimate Escape", summary: "An unhurried journey with extra nights in Pahalgam and overnights in Gulmarg and Sonamarg.", duration: "8 days · 7 nights", route: "Srinagar · Doodhpathri · Gulmarg · Sonamarg · Pahalgam", stay: "Hotels across the valley, plus a houseboat night" }
};
const dialog = document.querySelector("#package-dialog");
if (dialog) {
  document.querySelectorAll(".package-open").forEach((button) => button.addEventListener("click", () => {
    const item = itinerary[button.dataset.package];
    if (!item) return;
    document.querySelector("#dialog-title").textContent = item.name;
    document.querySelector("#dialog-summary").textContent = item.summary;
    const facts = [["Duration", item.duration], ["Route", item.route], ["Stays", item.stay]];
    document.querySelector("#dialog-details").innerHTML = facts.map(([label, value]) => `<div class="dialog-detail"><small>${label}</small><b>${value}</b></div>`).join("");
    const link = document.querySelector("#dialog-cta");
    link.href = `contact.html?package=${encodeURIComponent(item.name)}#contact-form`;
    dialog.showModal();
  }));
  const closeButton = dialog.querySelector(".dialog-close");
  if (closeButton) closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
}

function getEnquiryPayload(form) {
  const formData = new FormData(form);
  return {
    name: formData.get("name") || "",
    phone: formData.get("phone") || "",
    email: formData.get("email") || "",
    package: formData.get("package") || "",
    destination: formData.get("destination") || "Kashmir",
    date: formData.get("date") || "Flexible",
    travellers: formData.get("travellers") || "Not specified",
    message: formData.get("message") || "",
    website: formData.get("website") || "",
    source: pageName
  };
}

function showEnquiryStatus(form, message, isError = false, payload = null) {
  let status = form.querySelector(".form-status");
  if (!status) {
    status = document.createElement("p");
    status.className = "form-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    form.append(status);
  }
  status.replaceChildren(document.createTextNode(message));
  status.classList.toggle("is-error", isError);
  if (isError && payload) {
    const messageText = [
      "Hello Captain Holidays! I sent a website trip enquiry.",
      `Name: ${payload.name}`,
      `Phone / WhatsApp: ${payload.phone}`,
      `Email: ${payload.email || "Not provided"}`,
      `Package: ${payload.package || "Not selected"}`,
      `Destination: ${payload.destination}`,
      `Travel date: ${payload.date}`,
      `Travellers: ${payload.travellers}`,
      `Trip notes: ${payload.message || "None"}`
    ].join("\n");
    const fallback = document.createElement("a");
    fallback.href = `https://wa.me/918899073816?text=${encodeURIComponent(messageText)}`;
    fallback.target = "_blank";
    fallback.rel = "noopener noreferrer";
    fallback.textContent = "Send it on WhatsApp instead.";
    status.append(document.createTextNode(" "), fallback);
  }
}

async function submitEnquiry(form) {
  const submitButton = form.querySelector('button[type="submit"]');
  const originalLabel = submitButton?.textContent || "Send enquiry";
  const payload = getEnquiryPayload(form);
  if (submitButton) { submitButton.disabled = true; submitButton.textContent = "Sending enquiry..."; }
  showEnquiryStatus(form, "Sending your enquiry securely...");

  try {
    const response = await fetch("/api/send-enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.ok) throw new Error(result.error || "Please try again in a moment.");
    if (result.sent === true && typeof window.gtag === "function") {
      const sendTo = pageName === "landing.html"
        ? "AW-18534985351/PxRaCPzSi7kdEIfdlYZF"
        : "AW-18534985351/LjQyCIfwoKkdEIfdlYZF";
      window.gtag("event", "conversion", { send_to: sendTo });
    }
    showEnquiryStatus(form, "Thanks, your enquiry has been sent to Captain Holidays. We will be in touch soon.");
    form.reset();
  } catch (error) {
    showEnquiryStatus(form, error.message || "We could not send your enquiry just now.", true, payload);
  } finally {
    if (submitButton) { submitButton.disabled = false; submitButton.textContent = originalLabel; }
  }
}

for (const form of document.querySelectorAll("#landing-form, #enquiry-form, #trip-form")) {
  if (form.id === "enquiry-form") {
    const query = new URLSearchParams(window.location.search);
    const packageField = form.querySelector('[name="package"]');
    if (packageField && query.has("package")) packageField.value = query.get("package");
    const destinationField = form.querySelector('[name="destination"]');
    if (destinationField && query.has("destination")) {
      const option = [...destinationField.options].find((item) => item.value.toLowerCase() === query.get("destination").toLowerCase());
      if (option) destinationField.value = option.value;
    }
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitEnquiry(form);
  });
}
