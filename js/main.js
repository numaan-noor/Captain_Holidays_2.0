const pageName = window.location.pathname.split("/").pop() || "index.html";
const mobilePlanLink = document.querySelector(".mobile-plan-cta");
if (mobilePlanLink) {
  mobilePlanLink.href = pageName === "index.html" ? "#plan" : pageName === "contact.html" ? "#contact-form" : "contact.html#contact-form";
}
document.querySelectorAll(".main-nav a").forEach((link) => {
  if (link.getAttribute("href") === pageName) {
    link.classList.add("active");
    link.setAttribute("aria-current", "page");
  }
});
document.querySelectorAll(".year").forEach((node) => { node.textContent = new Date().getFullYear(); });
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

function sendWhatsApp(message) {
  const url = `https://wa.me/918899073816?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}
const landingForm = document.querySelector("#landing-form");
if (landingForm) landingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(landingForm);
  const travelDate = data.get("date");
  const formattedDate = travelDate
    ? new Date(`${travelDate}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
    : "Flexible / not decided";
  const message = [
    "Hello Captain Holidays! I’d like help planning a Kashmir holiday.",
    `Name: ${data.get("name")}`,
    `WhatsApp: ${data.get("phone")}`,
    `Email: ${data.get("email") || "Not provided"}`,
    `Destination: ${data.get("destination")}`,
    `Travel date: ${formattedDate}`,
    `Travellers: ${data.get("travellers")}`,
    `Trip notes: ${data.get("message") || "None yet"}`
  ].join("\n");
  sendWhatsApp(message);
});

const tripForm = document.querySelector("#trip-form");
if (tripForm) tripForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const destination = document.querySelector("#destination")?.value || "Kashmir";
  const rawDate = document.querySelector("#travel-date")?.value;
  const date = rawDate ? new Date(`${rawDate}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "dates to be decided";
  const travellers = document.querySelector("#travellers")?.selectedOptions[0]?.textContent || "2 travellers";
  sendWhatsApp(`Hello Captain Holidays! I’m interested in a ${destination} trip for ${travellers}, around ${date}. Could you help me plan it?`);
});

const enquiryForm = document.querySelector("#enquiry-form");
if (enquiryForm) {
  const query = new URLSearchParams(window.location.search);
  const packageField = enquiryForm.querySelector('[name="package"]');
  if (packageField && query.has("package")) packageField.value = query.get("package");
  const destinationField = enquiryForm.querySelector('[name="destination"]');
  if (destinationField && query.has("destination")) {
    const option = [...destinationField.options].find((item) => item.value.toLowerCase() === query.get("destination").toLowerCase());
    if (option) destinationField.value = option.value;
  }
  enquiryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(enquiryForm);
    const message = [
      "Hello Captain Holidays! I’d like help planning a Kashmir trip.",
      `Name: ${data.get("name")}`,
      `Phone / WhatsApp: ${data.get("phone")}`,
      `Email: ${data.get("email") || "Not provided"}`,
      `Package: ${data.get("package") || "Not selected yet"}`,
      `Destination: ${data.get("destination")}`,
      `Travel date: ${data.get("date") || "Flexible"}`,
      `Travellers: ${data.get("travellers")}`,
      `Trip notes: ${data.get("message") || "None yet"}`
    ].join("\n");
    sendWhatsApp(message);
  });
}

const photoTargets = document.querySelectorAll(".photo-view-trigger, .gallery-photo, .experience-photo, .experience-row-photo, .destination-detail-photo, .story-photo");
if (photoTargets.length) {
  const photoViewer = document.createElement("dialog");
  photoViewer.className = "photo-lightbox";
  photoViewer.setAttribute("aria-label", "Photo viewer");
  photoViewer.innerHTML = '<button class="photo-lightbox-close" type="button" aria-label="Close photo">×</button><figure><img alt=""><figcaption></figcaption></figure>';
  document.body.append(photoViewer);
  const viewerImage = photoViewer.querySelector("img");
  const viewerCaption = photoViewer.querySelector("figcaption");
  const closeViewer = photoViewer.querySelector(".photo-lightbox-close");

  const openPhoto = (target) => {
    const embeddedImage = target.querySelector("img");
    const background = getComputedStyle(target).backgroundImage.match(/url\(["']?(.*?)["']?\)/);
    const source = target.dataset.photoSrc || embeddedImage?.currentSrc || embeddedImage?.src || background?.[1];
    if (!source) return;
    const heading = target.closest("article, section")?.querySelector("h1, h2, h3")?.textContent?.trim();
    const altText = embeddedImage?.alt || target.dataset.photoAlt || heading || "Kashmir travel photograph";
    viewerImage.src = source;
    viewerImage.alt = altText;
    viewerCaption.textContent = target.querySelector("figcaption")?.textContent?.trim() || altText;
    photoViewer.showModal();
  };

  photoTargets.forEach((target) => {
    const embeddedImage = target.querySelector("img");
    const heading = target.closest("article, section")?.querySelector("h1, h2, h3")?.textContent?.trim();
    const altText = embeddedImage?.alt || target.dataset.photoAlt || heading || "Kashmir travel photograph";
    if (target.tagName !== "BUTTON") {
      target.setAttribute("role", "button");
      target.setAttribute("tabindex", "0");
      target.setAttribute("aria-label", `Open photo: ${altText}`);
    }
    target.addEventListener("click", () => openPhoto(target));
    if (target.tagName !== "BUTTON") target.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openPhoto(target);
      }
    });
  });
  closeViewer.addEventListener("click", () => photoViewer.close());
  photoViewer.addEventListener("click", (event) => { if (event.target === photoViewer) photoViewer.close(); });
  photoViewer.addEventListener("close", () => { viewerImage.removeAttribute("src"); });
}
