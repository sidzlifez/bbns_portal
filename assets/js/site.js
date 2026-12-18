// Bhanu Bhakta Nepali Proceeding Sec. School - Dynamic CMS Hydration & Interactive Utilities

const DEFAULT_WHATSAPP = "919856701460";
const DEFAULT_PORTAL = "https://sidzlifez1.pythonanywhere.com/login";

async function fetchJSON(path) {
  try {
    const res = await fetch(path, { cache: "no-store" });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    return null;
  }
}

function escapeHTML(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function getYouTubeEmbedUrl(url) {
  if (!url) return "";
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : "";
}

function injectGA(gaId) {
  if (!gaId || !gaId.startsWith("G-")) return;
  const s1 = document.createElement("script");
  s1.async = true;
  s1.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
  document.head.appendChild(s1);
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag("js", new Date());
  gtag("config", gaId);
}

// Navbar shadow on scroll
window.addEventListener("scroll", () => {
  const nav = document.querySelector(".site-navbar");
  if (nav) nav.classList.toggle("scrolled", window.scrollY > 12);
});

async function initSite() {
  const settings = await fetchJSON("data/settings.json");
  if (settings) {
    window.SCHOOL_SETTINGS = settings;
    if (settings.google_analytics_id) injectGA(settings.google_analytics_id);

    document.querySelectorAll("[data-school-name]").forEach(el => el.textContent = settings.school_name);
    document.querySelectorAll("[data-short-name]").forEach(el => el.textContent = settings.short_name || settings.school_name);
    document.querySelectorAll("[data-tagline]").forEach(el => el.textContent = settings.tagline);
    document.querySelectorAll("[data-announcement]").forEach(el => el.textContent = settings.announcement);
    document.querySelectorAll("[data-phone]").forEach(el => {
      el.textContent = settings.phone;
      if (el.tagName === "A") el.href = `tel:${settings.phone.replace(/\s+/g, "")}`;
    });
    document.querySelectorAll("[data-email]").forEach(el => {
      el.textContent = settings.email;
      if (el.tagName === "A") el.href = `mailto:${settings.email}`;
    });
    document.querySelectorAll("[data-address]").forEach(el => el.textContent = settings.address);
    document.querySelectorAll("[data-hours]").forEach(el => el.textContent = settings.office_hours);
    document.querySelectorAll("[data-portal-link]").forEach(el => el.href = settings.portal_url || DEFAULT_PORTAL);
    document.querySelectorAll("[data-wa-link]").forEach(el => {
      const wa = (settings.whatsapp_number || DEFAULT_WHATSAPP).replace(/\D/g, "");
      el.href = `https://wa.me/${wa}?text=${encodeURIComponent("Hello, I would like to know more about " + settings.school_name + ".")}`;
    });

    // Home hero fields
    const setById = (id, val) => { const el = document.getElementById(id); if (el && val) el.textContent = val; };
    setById("heroBadge", settings.hero_badge);
    setById("heroTitle", settings.hero_title);
    setById("heroSubtitle", settings.hero_subtitle);
    setById("principalTitle", settings.principal_title);
    setById("principalMessage", settings.principal_message);
    setById("principalName", settings.principal_name);

    const heroArt = document.getElementById("heroArtFrame");
    if (heroArt && settings.hero_image) {
      heroArt.style.backgroundImage = `url('${settings.hero_image}')`;
    }

    const statsGrid = document.getElementById("statsGrid");
    if (statsGrid && Array.isArray(settings.stats)) {
      statsGrid.innerHTML = settings.stats.map(s => `
        <div class="col-6 col-md-3">
          <div class="stat-card">
            <div class="stat-value">${escapeHTML(s.value)}</div>
            <div class="stat-label">${escapeHTML(s.label)}</div>
          </div>
        </div>
      `).join("");
    }
  }

  // Hydrate News (Home preview & Gallery/News full page)
  const newsHome = document.getElementById("homeNewsGrid");
  const newsFull = document.getElementById("fullNewsGrid");
  if (newsHome || newsFull) {
    const news = await fetchJSON("data/news.json");
    if (news && Array.isArray(news.items)) {
      const renderNewsCards = (items) => items.map(item => `
        <div class="col-md-6 col-lg-4">
          <div class="modern-card d-flex flex-column">
            ${item.image ? `<img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.title)}" class="w-100 rounded-3 mb-3" style="height:180px;object-fit:cover;">` : ""}
            <div class="d-flex justify-content-between align-items-center mb-2">
              <span class="badge rounded-pill" style="background:var(--royal-blue-soft);color:var(--royal-blue);">${escapeHTML(item.category || "Notice")}</span>
              <small class="text-muted"><i class="bi bi-calendar3 me-1"></i>${formatDate(item.date)}</small>
            </div>
            <h5 class="fw-bold mb-2" style="font-family:'Plus Jakarta Sans',sans-serif;">${escapeHTML(item.title)}</h5>
            <p class="text-muted small mb-0 flex-grow-1">${escapeHTML(item.summary)}</p>
          </div>
        </div>
      `).join("");

      if (newsHome) newsHome.innerHTML = renderNewsCards(news.items.slice(0, 3));
      if (newsFull) newsFull.innerHTML = renderNewsCards(news.items);
    }
  }

  // Hydrate Gallery & Videos
  const galleryGrid = document.getElementById("galleryGrid");
  const homeGallery = document.getElementById("homeGalleryGrid");
  if (galleryGrid || homeGallery) {
    const gallery = await fetchJSON("data/gallery.json");
    if (gallery && Array.isArray(gallery.photos)) {
      const icons = { Campus: "bi-building", Academics: "bi-mortarboard", Sports: "bi-trophy", Cultural: "bi-music-note-beamed" };
      const buildPhotoCard = (p) => `
        <div class="col-md-6 col-lg-3 gallery-item" data-category="${escapeHTML(p.category || "Campus")}">
          <div class="gallery-card" onclick="openLightbox('${escapeHTML(p.image || "")}', '${escapeHTML(p.title)}', '${escapeHTML(p.caption || "")}')">
            ${p.image
              ? `<img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.title)}" class="gallery-thumb">`
              : `<div class="gallery-thumb"><i class="bi ${icons[p.category] || "bi-image"}"></i></div>`
            }
            <div class="p-3">
              <span class="badge rounded-pill mb-2" style="background:var(--emerald-soft);color:var(--emerald-dark);">${escapeHTML(p.category || "Campus")}</span>
              <h6 class="fw-bold mb-1">${escapeHTML(p.title)}</h6>
              <p class="small text-muted mb-0">${escapeHTML(p.caption || "")}</p>
            </div>
          </div>
        </div>
      `;

      if (homeGallery) homeGallery.innerHTML = gallery.photos.slice(0, 4).map(buildPhotoCard).join("");
      if (galleryGrid) galleryGrid.innerHTML = gallery.photos.map(buildPhotoCard).join("");

      // Filter buttons
      document.querySelectorAll(".filter-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          const cat = btn.dataset.filter;
          document.querySelectorAll("#galleryGrid .gallery-item").forEach(card => {
            card.style.display = (cat === "All" || card.dataset.category === cat) ? "" : "none";
          });
        });
      });
    }

    const videoGrid = document.getElementById("videoGrid");
    if (videoGrid && gallery && Array.isArray(gallery.videos)) {
      videoGrid.innerHTML = gallery.videos.map(v => {
        const embed = getYouTubeEmbedUrl(v.youtube_url);
        return `
          <div class="col-md-6">
            <div class="modern-card">
              ${embed
                ? `<div class="ratio ratio-16x9 mb-3 rounded-3 overflow-hidden"><iframe src="${embed}" title="${escapeHTML(v.title)}" allowfullscreen></iframe></div>`
                : `<div class="rounded-3 mb-3 d-flex align-items-center justify-content-center text-white" style="height:210px;background:linear-gradient(135deg,var(--royal-blue-dark),var(--emerald-dark));"><div class="text-center p-3"><i class="bi bi-play-circle-fill display-4 text-warning"></i><p class="small mt-2 mb-0 opacity-75">Paste a YouTube link in Admin CMS to display video</p></div></div>`
              }
              <h5 class="fw-bold mb-1" style="font-family:'Plus Jakarta Sans',sans-serif;">${escapeHTML(v.title)}</h5>
              <p class="text-muted small mb-0">${escapeHTML(v.description || "")}</p>
            </div>
          </div>
        `;
      }).join("");
    }
  }

  // Hydrate Faculty
  const facultyGrid = document.getElementById("facultyGrid");
  if (facultyGrid) {
    const faculty = await fetchJSON("data/faculty.json");
    if (faculty && Array.isArray(faculty.members)) {
      facultyGrid.innerHTML = faculty.members.map(m => `
        <div class="col-md-6 col-lg-3">
          <div class="modern-card text-center">
            ${m.photo
              ? `<img src="${escapeHTML(m.photo)}" alt="${escapeHTML(m.name)}" class="rounded-circle mb-3" style="width:92px;height:92px;object-fit:cover;border:3px solid var(--gold);">`
              : `<div class="rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center text-white fw-bold fs-3" style="width:88px;height:88px;background:linear-gradient(135deg,var(--royal-blue),var(--emerald));"><i class="bi bi-person-badge"></i></div>`
            }
            <h5 class="fw-bold mb-1" style="font-family:'Plus Jakarta Sans',sans-serif;">${escapeHTML(m.name)}</h5>
            <div class="small fw-semibold mb-1" style="color:var(--royal-blue);">${escapeHTML(m.role)}</div>
            <div class="badge rounded-pill mb-3" style="background:var(--gold-soft);color:var(--gold-dark);">${escapeHTML(m.qualification || "")}</div>
            <p class="small text-muted mb-0">${escapeHTML(m.bio || "")}</p>
          </div>
        </div>
      `).join("");
    }
  }

  // Hydrate Academics
  const programsGrid = document.getElementById("programsGrid");
  const facilitiesGrid = document.getElementById("facilitiesGrid");
  if (programsGrid || facilitiesGrid) {
    const acad = await fetchJSON("data/academics.json");
    if (acad) {
      if (programsGrid && Array.isArray(acad.programs)) {
        const badgeStyles = [
          "background:var(--royal-blue-soft);color:var(--royal-blue);",
          "background:var(--emerald-soft);color:var(--emerald-dark);",
          "background:var(--gold-soft);color:var(--gold-dark);"
        ];
        programsGrid.innerHTML = acad.programs.map((p, idx) => `
          <div class="col-md-4">
            <div class="modern-card">
              <span class="badge rounded-pill mb-3 px-3 py-2" style="${badgeStyles[idx % 3]}">${escapeHTML(p.badge)}</span>
              <h4 class="fw-bold mb-2">${escapeHTML(p.level)}</h4>
              <p class="text-muted small mb-3">${escapeHTML(p.description)}</p>
              <ul class="list-unstyled small mb-0">
                ${(p.highlights || []).map(h => `<li class="mb-2"><i class="bi bi-check-circle-fill text-success me-2"></i>${escapeHTML(h)}</li>`).join("")}
              </ul>
            </div>
          </div>
        `).join("");
      }

      if (facilitiesGrid && Array.isArray(acad.facilities)) {
        const iconClasses = ["icon-blue", "icon-gold", "icon-emerald", "icon-blue"];
        facilitiesGrid.innerHTML = acad.facilities.map((f, idx) => `
          <div class="col-md-6 col-lg-3">
            <div class="modern-card">
              <div class="icon-box ${iconClasses[idx % 4]}"><i class="bi ${escapeHTML(f.icon || "bi-star")}"></i></div>
              <h5 class="fw-bold mb-2" style="font-family:'Plus Jakarta Sans',sans-serif;">${escapeHTML(f.title)}</h5>
              <p class="small text-muted mb-0">${escapeHTML(f.desc)}</p>
            </div>
          </div>
        `).join("");
      }
    }
  }
}

// Lightbox helper
window.openLightbox = function(imgSrc, title, caption) {
  const modalEl = document.getElementById("galleryModal");
  if (!modalEl) return;
  document.getElementById("lightboxTitle").textContent = title || "";
  document.getElementById("lightboxCaption").textContent = caption || "";
  const img = document.getElementById("lightboxImg");
  const placeholder = document.getElementById("lightboxPlaceholder");
  if (imgSrc) {
    img.src = imgSrc;
    img.classList.remove("d-none");
    placeholder.classList.add("d-none");
  } else {
    img.classList.add("d-none");
    placeholder.classList.remove("d-none");
  }
  const modal = new bootstrap.Modal(modalEl);
  modal.show();
};

// WhatsApp Form Submission Handler (Admissions & Contact)
function bindWhatsAppForm(formId, titlePrefix) {
  const form = document.getElementById(formId);
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const lines = [`*${titlePrefix} — Bhanu Bhakta Nepali Proceeding Sec. School*`, ""];
    for (const [k, v] of data.entries()) {
      if (v.trim()) lines.push(`*${k}:* ${v.trim()}`);
    }
    const waNum = (window.SCHOOL_SETTINGS?.whatsapp_number || DEFAULT_WHATSAPP).replace(/\D/g, "");
    const url = `https://wa.me/${waNum}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank");
    const status = form.querySelector(".form-status");
    if (status) {
      status.classList.remove("d-none");
      status.innerHTML = `<i class="bi bi-check-circle-fill me-2"></i>WhatsApp opened with your details! You can also email us at <strong>${escapeHTML(window.SCHOOL_SETTINGS?.email || "sidzlifez@gmail.com")}</strong>.`;
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initSite();
  bindWhatsAppForm("admissionForm", "New Admission Inquiry");
  bindWhatsAppForm("contactForm", "Website Contact Message");
});
