(() => {
  const config = window.CAPTAIN_GOOGLE_REVIEWS;
  const summary = document.querySelector("#google-review-summary");
  const list = document.querySelector("#google-review-list");
  if (!summary || !list || !config?.apiKey?.trim() || !config?.placeId?.trim()) return;

  const reviewPage = "https://www.google.com/search?q=captain+holidays&ie=UTF-8#lrd=0x2ddc82043a773333:0x63d34410755989f2,1,,,,";

  function makeLink(text, url) {
    const link = document.createElement("a");
    link.textContent = text;
    link.href = url || reviewPage;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  }

  function renderReview(review) {
    const card = document.createElement("article");
    card.className = "google-review-card";
    const top = document.createElement("div");
    top.className = "google-review-card-top";
    const author = review.authorAttribution || {};
    top.append(makeLink(author.displayName || "Google reviewer", author.uri));
    const rating = document.createElement("span");
    rating.className = "google-review-stars";
    rating.textContent = `${"★".repeat(Math.max(0, Math.min(5, Math.round(review.rating || 0)))}${"☆".repeat(Math.max(0, 5 - Math.min(5, Math.round(review.rating || 0))))}`;
    rating.setAttribute("aria-label", `${review.rating || 0} out of 5 stars`);
    top.append(rating);
    card.append(top);

    if (review.relativePublishTimeDescription) {
      const date = document.createElement("p");
      date.className = "google-review-date";
      date.textContent = review.relativePublishTimeDescription;
      card.append(date);
    }
    if (review.text) {
      const text = document.createElement("p");
      text.className = "google-review-text";
      text.textContent = review.text;
      card.append(text);
    }
    card.append(makeLink("View this review on Google ↗", review.googleMapsURI));
    return card;
  }

  async function loadReviews() {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(config.apiKey.trim())}&v=weekly&libraries=places`;
    script.async = true;
    script.onerror = () => { summary.dataset.state = "unavailable"; };
    document.head.append(script);
    await new Promise((resolve, reject) => {
      script.addEventListener("load", resolve, { once: true });
      script.addEventListener("error", reject, { once: true });
    });

    const { Place } = await google.maps.importLibrary("places");
    const place = new Place({ id: config.placeId.trim() });
    await place.fetchFields({ fields: ["displayName", "rating", "userRatingCount", "reviews", "googleMapsURI"] });

    const title = document.createElement("strong");
    title.textContent = place.displayName || "Captain Holidays on Google";
    const rating = document.createElement("span");
    rating.className = "google-review-overall-stars";
    rating.textContent = `${place.rating ? place.rating.toFixed(1) : "—"}  ★★★★★`;
    const count = document.createElement("p");
    count.textContent = `${place.userRatingCount || 0} Google ratings`;
    const link = makeLink("See all reviews on Google ↗", place.googleMapsURI || reviewPage);
    summary.replaceChildren(document.createElement("span"), title, rating, count, link);
    summary.firstElementChild.className = "google-mark";
    summary.firstElementChild.textContent = "Google";
    summary.dataset.state = "loaded";

    if (Array.isArray(place.reviews)) list.replaceChildren(...place.reviews.map(renderReview));
  }

  loadReviews().catch(() => { summary.dataset.state = "unavailable"; });
})();
