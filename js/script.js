if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.documentElement.classList.add("has-js");
}
document.addEventListener("DOMContentLoaded", () => {
  // 1. Mobile Navigation Toggle
  const hamburgerBtn = document.getElementById("hamburgerBtn");
  const navMenu = document.getElementById("navMenu");

  if (hamburgerBtn && navMenu) {
    hamburgerBtn.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("is-open");
      hamburgerBtn.setAttribute("aria-expanded", String(isOpen));
    });

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("is-open");
        hamburgerBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Virtual Tour Modal Controls
  const openTourModalBtn = document.getElementById("openTourModalBtn");
  const closeTourModalBtn = document.getElementById("closeTourModalBtn");
  const tourModal = document.getElementById("tourModal");
  const tourVideoPlayer = document.getElementById("tourVideoPlayer");
  const baseTourSrc = tourVideoPlayer ? tourVideoPlayer.getAttribute("src") : "";

  if (openTourModalBtn && tourModal) {
    openTourModalBtn.addEventListener("click", () => {
      tourModal.classList.add("is-open");
      if (tourVideoPlayer && baseTourSrc) {
        const sep = baseTourSrc.includes("?") ? "&" : "?";
        tourVideoPlayer.setAttribute("src", `${baseTourSrc}${sep}autoplay=1`);
      }
    });
  }

  const hideTourModal = () => {
    if (!tourModal || !tourModal.classList.contains("is-open")) return;
    tourModal.classList.remove("is-open");
    if (tourVideoPlayer && baseTourSrc) {
      tourVideoPlayer.setAttribute("src", baseTourSrc);
    }
  };

  if (closeTourModalBtn) {
    closeTourModalBtn.addEventListener("click", hideTourModal);
  }

  if (tourModal) {
    tourModal.addEventListener("click", (e) => {
      if (e.target === tourModal) {
        hideTourModal();
      }
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      hideTourModal();
    }
  });

    // 2b. Motion, scroll effects and gallery
  // Placed above the map code on purpose: the map section can exit early if Leaflet fails to load.
  const motionOn = document.documentElement.classList.contains("has-js");

  // --- Auto-tag elements so no extra HTML attributes are needed ---
  const tag = (selector, attr, value = "") =>
    document.querySelectorAll(selector).forEach((el) => el.setAttribute(attr, value));

  tag(
    ".hero-heading, .experience-heading, .smarter-heading, .lounge-heading, .steps-main-heading, " +
      ".owner-vision-heading, .gallery-heading, .rates-heading, .location-heading, .parallax-band-text",
    "data-lines"
  );

  tag(
    ".hero-kicker, .hero-description, .hero-buttons, .hero-bottom-meta, .eyebrow-dark, .eyebrow-light, " +
      ".experience-subcopy, .smarter-subcopy, .lounge-subcopy, .gallery-subcopy, .rates-subcopy, " +
      ".rates-footnote, .lounge-bottom-note, .owner-vision-text, .owner-meta, .owner-vision-card, " +
      ".location-lead, .location-info-list, .location-cta, .location-footnote, .location-bottom-tagline, " +
      ".parallax-band-sub",
    "data-reveal",
    "up"
  );

  tag(".map-card", "data-reveal", "right");
  tag(".charge-cards-grid, .lounge-perks-grid, .steps-row, .rates-grid", "data-stagger", "up");
  tag(".gallery-grid", "data-stagger", "zoom");
  tag(".hero-banner-img", "data-parallax", "0.08");

  document
    .querySelectorAll(".hero-banner, .tour-frame, .lounge-photo-card, .owner-photo-wrap")
    .forEach((el) => el.classList.add("img-reveal"));

  // Staggered entrance for groups of cards
  document.querySelectorAll("[data-stagger]").forEach((parent) => {
    Array.from(parent.children).forEach((child, i) => {
      child.setAttribute("data-reveal", parent.dataset.stagger || "up");
      child.style.setProperty("--d", `${i * 110}ms`);
    });
  });

  // Hero timing: heading first, then text, buttons, image
  const setDelay = (selector, ms) =>
    document.querySelectorAll(selector).forEach((el) => el.style.setProperty("--d", `${ms}ms`));
  setDelay(".hero-kicker", 100);
  setDelay(".hero-description", 650);
  setDelay(".hero-buttons", 800);
  setDelay(".hero-banner", 450);
  setDelay(".hero-bottom-meta", 950);
  document.querySelectorAll(".hero-heading").forEach((el) => el.style.setProperty("--base-delay", "250ms"));

  // Split headings into lines (at each <br>) so each line can slide up
  document.querySelectorAll("[data-lines]").forEach((el) => {
    const parts = el.innerHTML.split(/<br\s*\/?>/i);
    el.innerHTML = parts
      .map((p, i) => `<span class="line"><span class="line-inner" style="--i:${i}">${p.trim()}</span></span>`)
      .join("");
  });

  // Number count-up for prices
  const countUp = (el) => {
    const raw = el.dataset.count;
    const target = parseFloat(raw);
    if (Number.isNaN(target)) return;
    const decimals = (raw.split(".")[1] || "").length;
    const duration = 1600;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  // Reveal on scroll (starts after the intro curtain lifts)
  let motionStarted = false;
  const startMotion = () => {
    if (motionStarted || !motionOn) return;
    motionStarted = true;

    const targets = document.querySelectorAll("[data-reveal], [data-lines], .img-reveal");

    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          el.classList.add("is-visible");
          el.querySelectorAll(".count-up").forEach(countUp);
          obs.unobserve(el);

          // Clear the stagger delay afterwards so hover effects respond instantly
          const delay = parseInt(el.style.getPropertyValue("--d"), 10) || 0;
          setTimeout(() => el.style.setProperty("--d", "0ms"), 1800 + delay);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    targets.forEach((el) => observer.observe(el));
  };

  // Intro curtain
  const intro = document.getElementById("intro");
  let introFinished = false;
  const finishIntro = () => {
    if (introFinished) return;
    introFinished = true;
    if (intro) {
      intro.classList.add("is-done");
      setTimeout(() => intro.remove(), 1300);
    }
    setTimeout(startMotion, 500);
  };

  if (intro && motionOn) {
    const t0 = performance.now();
    const ready = () => setTimeout(finishIntro, Math.max(0, 1500 - (performance.now() - t0)));
    if (document.readyState === "complete") ready();
    else window.addEventListener("load", ready, { once: true });
    setTimeout(finishIntro, 5000); // safety net
  } else {
    if (intro) intro.remove();
    startMotion();
  }

  // Scroll effects: progress bar, navbar state, active link, hero parallax
  const progressBar = document.getElementById("scrollProgress");
  const navbar = document.querySelector(".navbar");
  const navLinks = Array.from(document.querySelectorAll(".nav-menu a"));
  const navTargets = navLinks
    .map((a) => ({ a, section: document.querySelector(a.getAttribute("href")) }))
    .filter((x) => x.section);
  const parallaxEls = Array.from(document.querySelectorAll("[data-parallax]"));

  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;

    if (progressBar) progressBar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (navbar) navbar.classList.toggle("is-scrolled", y > 20);

    let current = null;
    navTargets.forEach(({ a, section }) => {
      const r = section.getBoundingClientRect();
      if (r.top <= window.innerHeight * 0.35 && r.bottom > window.innerHeight * 0.35) current = a;
    });
    navLinks.forEach((a) => a.classList.toggle("is-active", a === current));

    if (motionOn) {
      parallaxEls.forEach((el) => {
        const box = el.parentElement.getBoundingClientRect();
        if (box.bottom < 0 || box.top > window.innerHeight) return;
        const speed = parseFloat(el.dataset.parallax) || 0.08;
        const offset = (box.top + box.height / 2 - window.innerHeight / 2) * speed;
        el.style.transform = `translate3d(0, ${Math.max(-22, Math.min(22, offset))}px, 0)`;
      });
    }
    ticking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        requestAnimationFrame(onScroll);
        ticking = true;
      }
    },
    { passive: true }
  );
  onScroll();

  // Photo gallery + lightbox
  document.querySelectorAll(".gallery-item img").forEach((img) => {
    const drop = () => {
      const item = img.closest(".gallery-item");
      if (item) item.remove(); // photos that are missing simply disappear
    };
    if (img.complete && img.naturalWidth === 0 && img.getAttribute("loading") !== "lazy") drop();
    else img.addEventListener("error", drop);
  });

  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightboxImg");
  const lbCaption = document.getElementById("lightboxCaption");
  const lbClose = document.getElementById("lightboxClose");
  const lbPrev = document.getElementById("lightboxPrev");
  const lbNext = document.getElementById("lightboxNext");
  const galleryGrid = document.querySelector(".gallery-grid");
  let lbIndex = 0;

  const galleryItems = () => Array.from(document.querySelectorAll(".gallery-item"));

  const showPhoto = (index) => {
    const items = galleryItems();
    if (!items.length || !lbImg) return;
    lbIndex = (index + items.length) % items.length;
    const img = items[lbIndex].querySelector("img");
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    if (lbCaption) lbCaption.textContent = img.alt;
  };

  const openLightbox = (index) => {
    if (!lightbox) return;
    showPhoto(index);
    lightbox.classList.add("is-open");
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    document.body.style.overflow = "";
  };

  if (galleryGrid) {
    galleryGrid.addEventListener("click", (e) => {
      const item = e.target.closest(".gallery-item");
      if (item) openLightbox(galleryItems().indexOf(item));
    });
  }

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev) lbPrev.addEventListener("click", () => showPhoto(lbIndex - 1));
  if (lbNext) lbNext.addEventListener("click", () => showPhoto(lbIndex + 1));
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (!lightbox || !lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showPhoto(lbIndex - 1);
    if (e.key === "ArrowRight") showPhoto(lbIndex + 1);
  });

  // 2c. Partners marquee: hides missing logos, then builds a seamless loop
  const brandsTrack = document.getElementById("brandsTrack");

  if (brandsTrack) {
    const firstGroup = brandsTrack.querySelector(".brands-group");

    // If a logo file is missing, show only the brand name
    firstGroup.querySelectorAll("img").forEach((img) => {
      const drop = () => img.remove();
      if (img.complete && img.naturalWidth === 0) drop();
      else img.addEventListener("error", drop);
    });

    const buildMarquee = () => {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduceMotion) return;

      // First half of the track must be at least as wide as the screen
      const halfCount = Math.max(1, Math.ceil(window.innerWidth / firstGroup.offsetWidth));
      const half = [firstGroup];
      for (let i = 1; i < halfCount; i++) {
        const clone = firstGroup.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        brandsTrack.appendChild(clone);
        half.push(clone);
      }

      // Second half is an exact copy of the first, so moving by -50% loops perfectly
      half.forEach((group) => {
        const clone = group.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        brandsTrack.appendChild(clone);
      });

      brandsTrack.classList.add("is-animated");
    };

    if (document.readyState === "complete") buildMarquee();
    else window.addEventListener("load", buildMarquee, { once: true });
  }
    // 3. Station location & OpenStreetMap (Azhiyannur, Keralam)
  // Change the values here and the whole map section updates.
  const STATION = {
    name: "chargeMod × Plug n Pause",
    address: "Azhiyannur, Keralam",
    lat: 10.870235,
    lng: 76.470018,
    zoom: 15,
    // Once the station is listed on Google, paste its share link here
    // and the "Directions" links will open the place page instead.
    placeUrl: ""
  };

  const directionsUrl =
    STATION.placeUrl ||
    `https://www.google.com/maps/dir/?api=1&destination=${STATION.lat},${STATION.lng}`;

  // Every element marked data-directions is a normal <a target="_blank"> link.
  document.querySelectorAll("[data-directions]").forEach((link) => {
    link.href = directionsUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  });

  const mapEl = document.getElementById("osmMap");
  const routeInfo = document.getElementById("routeInfo");
  const locateBtn = document.getElementById("locateBtn");

  // If the Leaflet library did not load (offline / blocked), show a plain link instead.
  if (mapEl && typeof L === "undefined") {
    mapEl.innerHTML = `<div class="map-fallback">
      <p>The interactive map could not load.</p>
      <a href="${directionsUrl}" target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a>
    </div>`;
    if (locateBtn) locateBtn.hidden = true;
    return;
  }

  if (mapEl) {
    const stationLatLng = [STATION.lat, STATION.lng];

    const map = L.map(mapEl, {
      zoomControl: false,
      scrollWheelZoom: false // stops the map from hijacking page scrolling
    }).setView(stationLatLng, STATION.zoom);

    L.control.zoom({ position: "topright" }).addTo(map);

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
    }).addTo(map);

    // Scroll-wheel zoom only after the visitor clicks the map
    map.on("focus", () => map.scrollWheelZoom.enable());
    map.on("blur", () => map.scrollWheelZoom.disable());

    // Station marker + popup with a directions link
    const stationIcon = L.divIcon({
      className: "station-marker-wrap",
      html: '<span class="station-marker" aria-hidden="true">⚡</span>',
      iconSize: [44, 44],
      iconAnchor: [22, 22],
      popupAnchor: [0, -24]
    });

    L.marker(stationLatLng, { icon: stationIcon, title: STATION.name, alt: STATION.name })
      .addTo(map)
      .bindPopup(
        `<div class="station-popup">
          <strong>${STATION.name}</strong>
          <span>${STATION.address}</span>
          <a href="${directionsUrl}" target="_blank" rel="noopener noreferrer">Get directions ↗</a>
        </div>`
      )
      .openPopup();

    // 4. "Route from me": find the visitor, draw the driving route, show distance and time
    let userLayer = null;
    let routeLayer = null;

    const showInfo = (html, isMessage) => {
      if (!routeInfo) return;
      routeInfo.innerHTML = html;
      routeInfo.classList.toggle("is-message", Boolean(isMessage));
      routeInfo.hidden = false;
    };

    const formatDuration = (seconds) => {
      const minutes = Math.max(1, Math.round(seconds / 60));
      if (minutes < 60) return `${minutes} min`;
      const h = Math.floor(minutes / 60);
      const m = minutes % 60;
      return m ? `${h} h ${m} min` : `${h} h`;
    };

    const clearRoute = () => {
      if (userLayer) map.removeLayer(userLayer);
      if (routeLayer) map.removeLayer(routeLayer);
      userLayer = null;
      routeLayer = null;
    };

    const fitToRoute = (bounds) => {
      map.fitBounds(bounds, {
        paddingTopLeft: [40, 60],
        paddingBottomRight: [40, 130]
      });
    };

    const drawRoute = async (userLatLng) => {
      clearRoute();

      userLayer = L.circleMarker(userLatLng, {
        radius: 8,
        color: "#ffffff",
        weight: 3,
        fillColor: "#2563eb",
        fillOpacity: 1
      })
        .addTo(map)
        .bindTooltip("You are here");

      // Public OSRM demo server (driving). Fine for a small site.
      const url =
        `https://router.project-osrm.org/route/v1/driving/` +
        `${userLatLng[1]},${userLatLng[0]};${STATION.lng},${STATION.lat}` +
        `?overview=full&geometries=geojson`;

      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 10000);
        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(timer);
        if (!res.ok) throw new Error("Routing service error");

        const data = await res.json();
        if (!data.routes || !data.routes.length) throw new Error("No route found");

        const route = data.routes[0];
        routeLayer = L.geoJSON(route.geometry, {
          style: { color: "#103526", weight: 5, opacity: 0.85 }
        }).addTo(map);

        showInfo(
          `<div><strong>${(route.distance / 1000).toFixed(1)} km</strong>by road</div>
           <div><strong>${formatDuration(route.duration)}</strong>drive time</div>`,
          false
        );
        fitToRoute(routeLayer.getBounds().extend(userLatLng));
      } catch (err) {
        // Routing unavailable: fall back to a straight line and straight-line distance
        const meters = L.latLng(userLatLng).distanceTo(L.latLng(stationLatLng));
        routeLayer = L.polyline([userLatLng, stationLatLng], {
          color: "#103526",
          weight: 4,
          opacity: 0.7,
          dashArray: "8 8"
        }).addTo(map);

        showInfo(
          `<div><strong>${(meters / 1000).toFixed(1)} km</strong>in a straight line (route unavailable, use Directions)</div>`,
          false
        );
        fitToRoute(routeLayer.getBounds());
      }
    };

    if (locateBtn) {
      locateBtn.addEventListener("click", () => {
        if (!("geolocation" in navigator)) {
          showInfo("Your browser can't share your location. Use Directions instead.", true);
          return;
        }

        const label = locateBtn.textContent;
        locateBtn.disabled = true;
        locateBtn.textContent = "Locating…";

        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            await drawRoute([pos.coords.latitude, pos.coords.longitude]);
            locateBtn.disabled = false;
            locateBtn.textContent = label;
          },
          (err) => {
            locateBtn.disabled = false;
            locateBtn.textContent = label;
            const message =
              err.code === 1
                ? "Location permission was blocked. Allow it in your browser, or use Directions."
                : "We couldn't find your location. Use Directions instead.";
            showInfo(message, true);
          },
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
        );
      });
    }
  }
});