(() => {
  const config = window.CAPTAIN_GOOGLE_REVIEWS;
  const summary = document.querySelector("#google-review-summary");
  const list = document.querySelector("#google-review-list");
  if (!summary || !list) return;

  const reviewPage = "https://www.google.com/search?q=captain+holidays&ie=UTF-8#lrd=0x2ddc82043a773333:0x63d34410755989f2,1,,,,";
  const localJsonUrl = "data/google-reviews.json";
  const refreshIntervalMs = 24 * 60 * 60 * 1000;
  const INITIAL_VISIBLE = 6;
  const LOAD_MORE_STEP = 6;

  function googleLink(text, url, className) {
    const link = document.createElement("a");
    link.textContent = text;
    link.href = url || reviewPage;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    if (className) link.className = className;
    return link;
  }

  function createGoogleMark() {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "18");
    svg.setAttribute("height", "18");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("google-g-icon");

    const paths = [
      ["#4285F4", "M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"],
      ["#34A853", "M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"],
      ["#FBBC05", "M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"],
      ["#EA4335", "M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"]
    ];
    for (const [fill, d] of paths) {
      const path = document.createElementNS(svgNS, "path");
      path.setAttribute("fill", fill);
      path.setAttribute("d", d);
      svg.append(path);
    }
    return svg;
  }

  function createAvatarFallback(name) {
    const badge = document.createElement("span");
    badge.className = "google-review-avatar-fallback";
    badge.setAttribute("aria-hidden", "true");
    const initials = String(name || "G")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("");
    badge.textContent = initials || "G";
    return badge;
  }

  function formatStars(value) {
    const score = Math.max(0, Math.min(5, Math.round(value || 0)));
    return "\u2605".repeat(score) + "\u2606".repeat(5 - score);
  }

  function showSetupMessage(message, titleText = "Live Google reviews are not connected yet") {
    const card = document.createElement("article");
    card.className = "google-review-card google-review-status";
    const title = document.createElement("strong");
    title.textContent = titleText;
    const note = document.createElement("p");
    note.textContent = message;
    const link = googleLink("Read reviews on Google \u2197", reviewPage, "google-review-fallback-link");
    card.append(title, note, link);
    list.replaceChildren(card);
  }

  function normalizeReview(review) {
    const author = review.authorAttribution || {};
    return {
      authorName: review.authorName || author.displayName || "Google reviewer",
      authorUri: review.authorUri || author.uri || null,
      authorPhotoUri: review.authorPhotoUri || author.photoURI || null,
      rating: Number(review.rating) || 5,
      relativeTime: review.relativeTime || review.relativePublishTimeDescription || "",
      text: typeof review.text === "string" ? review.text.trim() : "",
      reviewUri: review.reviewUri || review.googleMapsURI || null
    };
  }

  function normalizePayload(raw, source) {
    const reviews = Array.isArray(raw?.reviews) ? raw.reviews.map(normalizeReview) : [];
    const withText = reviews.filter((item) => item.text.length > 0);
    const withoutText = reviews.filter((item) => item.text.length === 0);
    return {
      placeName: raw?.placeName || raw?.displayName || "Captain Holidays",
      rating: typeof raw?.rating === "number" ? raw.rating : null,
      userRatingCount: Number(raw?.userRatingCount) || reviews.length,
      googleMapsUri: raw?.googleMapsUri || raw?.googleMapsURI || reviewPage,
      fetchedAt: raw?.fetchedAt || null,
      attributions: Array.isArray(raw?.attributions) ? raw.attributions : [],
      source,
      reviews: [...withText, ...withoutText]
    };
  }

  function renderReview(review, fallbackPlaceUrl, isExpanded, onToggleExpand) {
    const card = document.createElement("article");
    card.className = "google-review-card";

    const top = document.createElement("div");
    top.className = "google-review-card-top";

    const authorWrap = document.createElement("div");
    authorWrap.className = "google-review-author-wrap";

    if (review.authorPhotoUri) {
      const avatar = document.createElement("img");
      avatar.className = "google-review-avatar";
      avatar.src = review.authorPhotoUri;
      avatar.alt = "";
      avatar.loading = "lazy";
      avatar.referrerPolicy = "no-referrer";
      avatar.addEventListener("error", () => {
        avatar.replaceWith(createAvatarFallback(review.authorName));
      }, { once: true });
      authorWrap.append(avatar);
    } else {
      authorWrap.append(createAvatarFallback(review.authorName));
    }

    const authorMeta = document.createElement("div");
    authorMeta.className = "google-review-author-meta";
    const authorLink = googleLink(review.authorName, review.authorUri || fallbackPlaceUrl, "google-review-author");
    authorMeta.append(authorLink);

    if (review.relativeTime) {
      const date = document.createElement("span");
      date.className = "google-review-date";
      date.textContent = review.relativeTime;
      authorMeta.append(date);
    }

    authorWrap.append(authorMeta);
    top.append(authorWrap);

    const stars = document.createElement("span");
    stars.className = "google-review-stars";
    stars.textContent = formatStars(review.rating);
    stars.setAttribute("aria-label", `${review.rating} out of 5 stars`);
    top.append(stars);
    card.append(top);

    const body = document.createElement("div");
    body.className = "google-review-body";

    if (review.text) {
      const text = document.createElement("p");
      text.className = isExpanded ? "google-review-text is-expanded" : "google-review-text";
      text.textContent = review.text;
      body.append(text);

      if (review.text.length > 185 || review.text.includes("\n")) {
        const expandBtn = document.createElement("button");
        expandBtn.type = "button";
        expandBtn.className = "google-review-expand";
        expandBtn.textContent = isExpanded ? "Show less" : "Read more";
        expandBtn.setAttribute("aria-expanded", String(Boolean(isExpanded)));
        expandBtn.addEventListener("click", () => {
          const expanded = text.classList.toggle("is-expanded");
          expandBtn.textContent = expanded ? "Show less" : "Read more";
          expandBtn.setAttribute("aria-expanded", String(expanded));
          if (onToggleExpand) onToggleExpand(expanded);
        });
        body.append(expandBtn);
      }
    } else {
      const emptyNote = document.createElement("p");
      emptyNote.className = "google-review-text is-rating-only";
      emptyNote.textContent = `Left a ${review.rating}-star rating on Google.`;
      body.append(emptyNote);
    }

    card.append(body);

    const foot = document.createElement("div");
    foot.className = "google-review-card-foot";
    const sourceBadge = document.createElement("span");
    sourceBadge.className = "google-review-source";
    sourceBadge.append(createGoogleMark(), "Google review");

    const linkLabel = review.reviewUri
      ? "View review \u2197"
      : review.authorUri
        ? "Reviewer profile \u2197"
        : "Read on Google \u2197";
    foot.append(sourceBadge, googleLink(linkLabel, review.reviewUri || review.authorUri || fallbackPlaceUrl));
    card.append(foot);

    return card;
  }

  function formatSummaryTimestamp(payload) {
    if (payload.source === "live") {
      return `Fetched today at ${new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" }).format(new Date())}`;
    }
    if (!payload.fetchedAt) return "";
    const parsed = new Date(payload.fetchedAt);
    if (Number.isNaN(parsed.getTime())) return "";
    return `Synced ${new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(parsed)}`;
  }

  function renderPayload(payload) {
    const headerRow = document.createElement("div");
    headerRow.className = "google-summary-top";

    const brand = document.createElement("div");
    brand.className = "google-summary-brand";
    const brandName = document.createElement("strong");
    brandName.textContent = payload.placeName;
    brand.append(createGoogleMark(), brandName);
    headerRow.append(brand);

    const updatedText = formatSummaryTimestamp(payload);
    if (updatedText) {
      const updated = document.createElement("span");
      updated.className = "google-review-updated";
      updated.textContent = updatedText;
      headerRow.append(updated);
    }

    const scoreRow = document.createElement("div");
    scoreRow.className = "google-summary-score-row";

    const score = document.createElement("span");
    score.className = "google-summary-score";
    score.textContent = payload.rating ? payload.rating.toFixed(1) : "—";

    const ratingMeta = document.createElement("div");
    ratingMeta.className = "google-summary-rating-meta";
    const stars = document.createElement("span");
    stars.className = "google-review-overall-stars";
    stars.textContent = formatStars(payload.rating || 5);
    stars.setAttribute("aria-label", `${payload.rating || 5} out of 5 stars`);
    const count = document.createElement("span");
    count.className = "google-summary-count";
    count.textContent = `Based on ${payload.userRatingCount} Google ${payload.userRatingCount === 1 ? "review" : "reviews"}`;
    ratingMeta.append(stars, count);
    scoreRow.append(score, ratingMeta);

    const link = googleLink("See all reviews on Google \u2197", payload.googleMapsUri, "button button-blue");
    const nodes = [headerRow, scoreRow, link];

    if (payload.attributions.length) {
      const attributions = document.createElement("p");
      attributions.className = "google-review-updated";
      attributions.textContent = payload.attributions.join(" \u00b7 ");
      nodes.push(attributions);
    }

    summary.replaceChildren(...nodes);
    summary.dataset.state = "loaded";

    if (!payload.reviews.length) {
      showSetupMessage("Google did not return public review cards for this listing. Open the profile to see all reviews.", "No Google review cards were returned");
      return;
    }

    let visibleCount = Math.min(INITIAL_VISIBLE, payload.reviews.length);
    const expandedIndices = new Set();

    function renderVisibleReviews() {
      const cards = payload.reviews
        .slice(0, visibleCount)
        .map((review, index) => renderReview(
          review,
          payload.googleMapsUri,
          expandedIndices.has(index),
          (expanded) => {
            if (expanded) expandedIndices.add(index);
            else expandedIndices.delete(index);
          }
        ));

      if (payload.reviews.length > INITIAL_VISIBLE) {
        const controls = document.createElement("div");
        controls.className = "google-review-more-wrap";

        const progress = document.createElement("span");
        progress.className = "google-review-progress";
        progress.textContent = `Showing ${visibleCount} of ${payload.reviews.length} reviews`;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "google-review-more-btn";

        if (visibleCount < payload.reviews.length) {
          const remaining = payload.reviews.length - visibleCount;
          btn.textContent = `Show more reviews (${remaining} more)`;
          btn.addEventListener("click", () => {
            visibleCount = Math.min(payload.reviews.length, visibleCount + LOAD_MORE_STEP);
            renderVisibleReviews();
          });
        } else {
          btn.textContent = "Show fewer reviews";
          btn.addEventListener("click", () => {
            visibleCount = INITIAL_VISIBLE;
            renderVisibleReviews();
          });
        }
        controls.append(progress, btn);
        cards.push(controls);
      }

      list.replaceChildren(...cards);
    }

    renderVisibleReviews();
  }

  let placesLibrary;
  let isLoading = false;

  async function getPlacesLibrary() {
    if (placesLibrary) return placesLibrary;
    if (!window.google?.maps?.importLibrary) {
      const loaded = document.querySelector("script[data-google-maps-api]");
      if (!loaded) {
        const script = document.createElement("script");
        script.dataset.googleMapsApi = "true";
        script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(config.apiKey.trim())}&v=weekly&loading=async`;
        script.async = true;
        const loading = new Promise((resolve, reject) => {
          script.addEventListener("load", resolve, { once: true });
          script.addEventListener("error", reject, { once: true });
        });
        document.head.append(script);
        await loading;
      } else {
        await new Promise((resolve, reject) => {
          const timer = window.setInterval(() => {
            if (window.google?.maps?.importLibrary) { clearInterval(timer); resolve(); }
          }, 100);
          window.setTimeout(() => { clearInterval(timer); reject(new Error("Google Maps API did not initialize.")); }, 15000);
        });
      }
    }
    placesLibrary = await google.maps.importLibrary("places");
    return placesLibrary;
  }

  async function loadLocalReviews() {
    if (window.location.protocol !== "file:") {
      try {
        const response = await fetch(localJsonUrl, { cache: "no-cache" });
        if (response.ok) {
          const data = await response.json();
          return normalizePayload(data, "json");
        }
      } catch {
        // Fall through to bundled local fallback when fetch is unavailable.
      }
    }
    if (window.CAPTAIN_GOOGLE_REVIEWS_DATA) {
      return normalizePayload(window.CAPTAIN_GOOGLE_REVIEWS_DATA, "local");
    }
    throw new Error("Local Google reviews JSON could not be loaded.");
  }

  async function refreshReviews() {
    if (isLoading) return;
    isLoading = true;
    summary.dataset.state = "loading";
    try {
      if (config?.apiKey?.trim() && config?.placeId?.trim()) {
        try {
          const { Place } = await getPlacesLibrary();
          const place = new Place({ id: config.placeId.trim() });
          await place.fetchFields({ fields: ["displayName", "rating", "userRatingCount", "reviews", "googleMapsURI"] });
          renderPayload(normalizePayload(place, "live"));
          return;
        } catch (apiError) {
          console.warn("Live Places API unavailable, falling back to local reviews JSON.", apiError);
        }
      }
      const localPayload = await loadLocalReviews();
      renderPayload(localPayload);
    } catch (error) {
      summary.dataset.state = "unavailable";
      showSetupMessage("Could not load Google reviews right now. You can still open the live review page.", "Google reviews could not load");
      console.warn("Captain Holidays Google reviews could not be loaded.", error);
    } finally {
      isLoading = false;
    }
  }

  refreshReviews();
  if (config?.apiKey?.trim() && config?.placeId?.trim()) {
    window.setInterval(refreshReviews, refreshIntervalMs);
  }
})();
