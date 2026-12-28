(() => {
  "use strict";

  const data = window.SITE_DATA || {};
  const drivePreview = (id) => `https://drive.google.com/file/d/${id}/preview`;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  function initNavigation() {
    const toggle = $(".nav-toggle");
    const menu = $("#primary-menu");
    if (!toggle || !menu) return;

    const closeMenu = () => {
      toggle.setAttribute("aria-expanded", "false");
      menu.classList.remove("open");
    };

    toggle.addEventListener("click", () => {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!isOpen));
      menu.classList.toggle("open", !isOpen);
    });

    $$("a", menu).forEach((link) => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
    document.addEventListener("click", (event) => {
      if (!menu.contains(event.target) && !toggle.contains(event.target)) closeMenu();
    });
  }

  function initReveal() {
    const items = $$(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });
    items.forEach((item) => observer.observe(item));
  }

  function initActiveLinks() {
    const links = $$(".nav-menu a[href^='#']");
    const sections = links
      .map((link) => ({ link, section: $(link.getAttribute("href")) }))
      .filter((item) => item.section);
    if (!sections.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        sections.forEach(({ link, section }) => {
          link.classList.toggle("active", section === entry.target);
        });
      });
    }, { rootMargin: "-35% 0px -55% 0px", threshold: 0.01 });
    sections.forEach(({ section }) => observer.observe(section));
  }

  function useFallback(media) {
    media.classList.remove("media-video", "media-iframe");
    media.classList.add("media-fallback");
  }

  function useDriveIframe(media, iframe, video) {
    const id = video.dataset.driveId || (data.drive && data.drive.video6);
    if (!iframe || !id) return useFallback(media);
    video.pause?.();
    video.removeAttribute("src");
    iframe.src = drivePreview(id);
    media.classList.remove("media-video", "media-fallback");
    media.classList.add("media-iframe");
  }

  function initHero() {
    const media = $(".hero-media");
    const video = $("#heroVideo");
    const iframe = $("#heroDriveFrame");
    if (!media || !video) return;

    const source = video.querySelector("source");
    const directUrl = (data.heroVideoDirectUrl || "").trim();

    if (directUrl && source) {
      media.classList.add("media-video");
      source.src = directUrl;
      video.load();
      const tryPlay = () => video.play().catch(() => useDriveIframe(media, iframe, video));
      if (video.readyState >= 2) tryPlay();
      else video.addEventListener("canplay", tryPlay, { once: true });
    } else {
      useDriveIframe(media, iframe, video);
    }

    video.addEventListener("error", () => useDriveIframe(media, iframe, video), { once: true });
    if (source) source.addEventListener("error", () => useDriveIframe(media, iframe, video), { once: true });
  }

  function renderEvents() {
    const grid = $("#eventsGrid");
    if (!grid) return;
    const events = Array.isArray(data.events) ? data.events : [];
    if (!events.length) {
      grid.innerHTML = `<div class="empty-state">මේ වන විට ප්‍රකාශයට පත් කළ නියමිත වැඩසටහන් නැත. තොරතුරු එක් කිරීමට <code>js/data.js</code> සංස්කරණය කරන්න.</div>`;
      return;
    }
    grid.innerHTML = events.map((event, index) => `
      <article class="event-card reveal visible">
        ${event.image ? `<img src="${event.image}" alt="${escapeHtml(event.title || `Event ${index + 1}`)}" loading="lazy" onerror="this.style.display='none'" />` : ""}
        <div class="event-body">
          <div class="event-meta">
            ${event.date ? `<span>${escapeHtml(event.date)}</span>` : ""}
            ${event.time ? `<span>${escapeHtml(event.time)}</span>` : ""}
          </div>
          <h3>${escapeHtml(event.title || `වැඩසටහන ${index + 1}`)}</h3>
          <p>${escapeHtml(event.description || "")}</p>
        </div>
      </article>
    `).join("");
  }

  function renderVideos() {
    const grid = $("#videoGrid");
    if (!grid) return;
    const videos = Array.isArray(data.videos) ? data.videos : [];
    grid.innerHTML = videos.map((video, index) => `
      <article class="video-card reveal visible">
        <iframe src="${drivePreview(video.id)}" title="${escapeHtml(video.title || `වීඩියෝ ${index + 1}`)}" loading="lazy" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>
        <div class="video-body">
          <h3>${escapeHtml(video.title || `වීඩියෝ ${index + 1}`)}</h3>
          <p>${escapeHtml(video.description || "")}</p>
        </div>
      </article>
    `).join("");
  }

  function renderGallery() {
    const grid = $("#galleryGrid");
    if (!grid) return;
    const photos = Array.isArray(data.gallery) ? data.gallery : [];
    if (!photos.length) {
      grid.innerHTML = `<div class="empty-state">ඡායාරූප එක් කිරීමට <code>assets/gallery/README.txt</code> උපදෙස් බලන්න.</div>`;
      return;
    }
    grid.innerHTML = photos.map((photo, index) => `
      <button class="gallery-card reveal visible" type="button" data-full="${escapeAttr(photo.src)}" data-caption="${escapeAttr(photo.caption || `ඡායාරූප ${index + 1}`)}" aria-label="${escapeAttr(photo.caption || `ඡායාරූප ${index + 1}`)} විශාල කර බලන්න">
        <img src="${escapeAttr(photo.src)}" alt="${escapeAttr(photo.caption || `ආශ්‍රම ඡායාරූපය ${index + 1}`)}" loading="lazy" />
        <span class="gallery-caption">${escapeHtml(photo.caption || `ඡායාරූප ${index + 1}`)}</span>
      </button>
    `).join("");

    let loaded = 0;
    let failed = 0;
    const images = $$("img", grid);
    const finish = () => {
      if (failed === images.length) {
        grid.innerHTML = `<div class="empty-state">මුල් ඡායාරූප ගොනු සොයාගත නොහැකි විය. <code>assets/gallery/</code> තුළ ඡායාරූප එක් කරන්න.</div>`;
      }
    };
    images.forEach((img) => {
      const markFailed = () => { failed += 1; const card = img.closest(".gallery-card"); if (card) card.remove(); finish(); };
      if (img.complete) {
        if (img.naturalWidth === 0) markFailed(); else loaded += 1;
      } else {
        img.addEventListener("load", () => { loaded += 1; }, { once: true });
        img.addEventListener("error", markFailed, { once: true });
      }
    });
  }

  function initLightbox() {
    const lightbox = $("#lightbox");
    const img = $("#lightboxImg");
    const caption = $("#lightboxCaption");
    const close = $(".lightbox-close");
    if (!lightbox || !img || !caption || !close) return;

    const open = (src, alt) => {
      img.src = src;
      img.alt = alt;
      caption.textContent = alt;
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      close.focus();
    };
    const hide = () => {
      lightbox.classList.remove("open");
      lightbox.setAttribute("aria-hidden", "true");
      img.removeAttribute("src");
      document.body.style.overflow = "";
    };

    document.addEventListener("click", (event) => {
      const card = event.target.closest(".gallery-card");
      if (card) open(card.dataset.full, card.dataset.caption || card.getAttribute("aria-label") || "ආශ්‍රම ඡායාරූපය");
    });
    close.addEventListener("click", hide);
    lightbox.addEventListener("click", (event) => { if (event.target === lightbox) hide(); });
    document.addEventListener("keydown", (event) => { if (event.key === "Escape" && lightbox.classList.contains("open")) hide(); });
  }

  function renderContact() {
    const contact = data.contact || {};
    const map = {
      address: contact.address,
      phone: contact.phone,
      email: contact.email,
      map: contact.mapUrl,
      facebook: contact.facebookUrl,
      youtube: contact.youtubeUrl,
      address_footer: contact.address,
      phone_footer: contact.phone,
      email_footer: contact.email,
      map_footer: contact.mapUrl,
      facebook_footer: contact.facebookUrl,
      youtube_footer: contact.youtubeUrl
    };
    $$("[data-contact]").forEach((el) => {
      const key = el.dataset.contact || "";
      const value = (map[key] || "").trim();
      if (!value) return;
      if (el.tagName === "A") {
        el.href = value;
        if (/youtube/i.test(key)) el.textContent = "YouTube නාලිකාව";
        else if (/facebook/i.test(key)) el.textContent = "Facebook පිටුව";
        else el.textContent = "සබැඳිය බලන්න";
        el.classList.remove("editable");
      } else {
        if (/^map/.test(key)) el.textContent = "Google Maps ස්ථානය: " + value;
        else if (/facebook/i.test(key)) el.textContent = "Facebook: " + value;
        else if (/youtube/i.test(key)) el.textContent = "YouTube: " + value;
        else el.textContent = value;
        el.classList.remove("editable");
      }
    });
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    }[char]));
  }
  function escapeAttr(value) { return escapeHtml(value).replace(/`/g, "&#096;"); }

  document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initReveal();
    initActiveLinks();
    initHero();
    renderEvents();
    renderVideos();
    renderGallery();
    initLightbox();
    renderContact();
  });
})();
