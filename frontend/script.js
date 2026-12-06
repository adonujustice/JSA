document.addEventListener("DOMContentLoaded", () => {

  // 0. ADMIN AUTH, NEWS, BUSINESSES & STUDENT AID

  const ADMIN_EMAIL = "adonujustice9@gmail.com";
  const ADMIN_PASS = "0987654";

  const NEWS_STORAGE_KEY = "jsa_campus_news";
  const BIZ_STORAGE_KEY = "jsa_student_businesses";
  const AID_STORAGE_KEY = "jsa_student_aid_requests";
  const ADMIN_SESSION_KEY = "jsa_admin_logged_in";
  const AID_FEE = 1000;

  const defaultNews = [
    {
      id: 1,
      title: "UNN Re-beautification on it's Main Gate",
      mediaType: "image",
      mediaUrl: "Campus News/Main-gate.jpg",
      shortText: "The University of Nigeria Nsukka has officially",
      moreText: "Renovated it's first gate in the 2026/2027",
      pinned: false,
      expiresAt: "",
    },
    {
      id: 2,
      title: "UNN releases it's 2026/2027 Admission List",
      mediaType: "pdf",
      mediaUrl: "Campus News/2026.2027-Primary-Admission-list-for-upload.pdf",
      pdfLabel: "2026/2027 Primary Admission List (PDF)",
      shortText: "The University of Nigeria Nsukka has officially",
      moreText: "Release the admission list for 2026/2027",
      pinned: false,
      expiresAt: "",
    },
  ];

  const defaultBusinesses = [
    {
      id: 1,
      name: "Justice Ad Graphix",
      badge: "Design & Branding",
      dataTitle: "Computer Designs Graphics Design",
      imageUrl: "Student Business/Justice Ad logo.jpg",
      description:
        "Your sure plug for professional graphic design, logo branding, packaging labels, and flyers.",
      phoneDisplay: "+234 906 889 0217",
      whatsappNumber: "2349068890217",
      expiresAt: "",
    },
    {
      id: 2,
      name: "Elysian Apparel",
      badge: "Fashion & Style",
      dataTitle: "Cloth fashion hoodies",
      imageUrl: "Student Business/fashion designa.jpg",
      description:
        "Quality thrift items, custom hoodies, student-friendly sneakers, and casual streetwear.",
      phoneDisplay: "+234 903 555 1234",
      whatsappNumber: "2349035551234",
      expiresAt: "",
    },
  ];

  let newsList = JSON.parse(localStorage.getItem(NEWS_STORAGE_KEY)) || defaultNews;
  let businessList = JSON.parse(localStorage.getItem(BIZ_STORAGE_KEY)) || defaultBusinesses;
  let aidRequests = JSON.parse(localStorage.getItem(AID_STORAGE_KEY)) || [];
  let isAdminLoggedIn = sessionStorage.getItem(ADMIN_SESSION_KEY) === "true";
  let uploadedNewsDataUrl = "";
  let uploadedBizDataUrl = "";
  let aidIdDocDataUrl = "";
  let aidBookPhotoDataUrl = "";

  const newsGridEl = document.querySelector("#news .news-grid");
  const businessGridEl = document.querySelector("#business .business-grid");
  const adminLoginBox = document.getElementById("adminLoginBox");
  const adminDashboardBox = document.getElementById("adminDashboardBox");
  const adminLoginForm = document.getElementById("adminLoginForm");
  const adminEmailInput = document.getElementById("adminEmail");
  const adminPasscodeInput = document.getElementById("adminPasscode");
  const togglePasscodeBtn = document.getElementById("togglePasscodeBtn");
  const adminLoginError = document.getElementById("adminLoginError");
  const backToNewsBtn = document.getElementById("backToNewsBtn");
  const drawerAuthBtn = document.getElementById("drawerAuthBtn");
  const adminLogoutBtn = document.getElementById("adminLogoutBtn");
  const adminNewsForm = document.getElementById("adminNewsForm");
  const newsFileUpload = document.getElementById("newsFileUpload");
  const adminNewsManageList = document.getElementById("adminNewsManageList");
  const adminBusinessForm = document.getElementById("adminBusinessForm");
  const bizFileUpload = document.getElementById("bizFileUpload");
  const adminBusinessManageList = document.getElementById("adminBusinessManageList");

  const studentAidForm = document.getElementById("studentAidForm");
  const aidTextbookPriceInput = document.getElementById("aidTextbookPrice");
  const aidInstallmentSummary = document.getElementById("aidInstallmentSummary");
  const aidIdUpload = document.getElementById("aidIdUpload");
  const aidBookPhotoUpload = document.getElementById("aidBookPhotoUpload");
  const aidStatusMsg = document.getElementById("aidStatusMsg");
  const adminAidManageList = document.getElementById("adminAidManageList");

  function resetPasscodeVisibility() {
    if (adminPasscodeInput) adminPasscodeInput.type = "password";
    if (togglePasscodeBtn) {
      togglePasscodeBtn.innerHTML = '<i class="bi bi-eye"></i>';
      togglePasscodeBtn.title = "Show Password";
    }
  }

  function normalizeWhatsappNumber(rawPhone) {
    const digits = rawPhone.replace(/\D/g, "");
    if (digits.startsWith("234")) return digits;
    if (digits.startsWith("0")) return `234${digits.slice(1)}`;
    return digits;
  }

  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // ==========================================
  // TIMER HELPERS (CAMPUS NEWS & BUSINESS)
  // ==========================================
  function isItemExpired(expiresAt) {
    if (!expiresAt) return false;
    const expiryMs = new Date(expiresAt).getTime();
    return !Number.isNaN(expiryMs) && Date.now() >= expiryMs;
  }

  function formatRemainingTime(expiresAt) {
    if (!expiresAt) return "";
    const diffMs = new Date(expiresAt).getTime() - Date.now();
    if (Number.isNaN(diffMs) || diffMs <= 0) return "Expired";

    const totalSec = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    const pad = (n) => String(n).padStart(2, "0");
    return days > 0
      ? `${days}d ${pad(hours)}h ${pad(mins)}m ${pad(secs)}s`
      : `${pad(hours)}h ${pad(mins)}m ${pad(secs)}s`;
  }

  function toDatetimeLocalValue(expiresAt) {
    if (!expiresAt) return "";
    const d = new Date(expiresAt);
    if (Number.isNaN(d.getTime())) return "";
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function buildTimerBadgeHtml(expiresAt, type) {
    if (!expiresAt) return "";
    return `
      <div class="post-timer-pill" data-countdown-for="${expiresAt}" data-countdown-type="${type}">
        <i class="bi bi-clock-history"></i> Disappears in: ${formatRemainingTime(expiresAt)}
      </div>
    `;
  }

  function buildAdminTimerEditorHtml(item, kind) {
    const dtVal = toDatetimeLocalValue(item.expiresAt);
    return `
      <div class="admin-timer-editor">
        <input
          type="datetime-local"
          class="smart-input"
          data-${kind}-timer-input="${item.id}"
          value="${dtVal}"
          title="Edit disappear date & time"
        >
        <button type="button" class="btn btn-primary btn-sm smart-auto-btn" data-save-${kind}-timer="${item.id}">
          <i class="bi bi-clock"></i> Save Timer
        </button>
        <button type="button" class="btn btn-secondary btn-sm smart-auto-btn" data-clear-${kind}-timer="${item.id}">
          <i class="bi bi-infinity"></i> Clear Timer
        </button>
      </div>
    `;
  }

  function updateAllLiveTimers() {
    let anyNewsJustExpired = false;
    let anyBizJustExpired = false;

    document.querySelectorAll("[data-countdown-for]").forEach((badge) => {
      const expiresAt = badge.dataset.countdownFor;
      const type = badge.dataset.countdownType;
      if (isItemExpired(expiresAt)) {
        if (type === "news") anyNewsJustExpired = true;
        if (type === "biz") anyBizJustExpired = true;
      } else {
        badge.innerHTML = `<i class="bi bi-clock-history"></i> Disappears in: ${formatRemainingTime(expiresAt)}`;
      }
    });

    if (anyNewsJustExpired) renderCampusNews(false);
    if (anyBizJustExpired) renderStudentBusinesses(false);
  }

  function buildNewsMediaHtml(item) {
    const src = item.mediaUrl || "Campus News/Main-gate.jpg";
    if (item.mediaType === "pdf") {
      return `
        <div class="pdf-container">
          <div class="pdf-placeholder">
            <i class="bi bi-file-earmark-pdf-fill"></i>
            <span>${item.pdfLabel || `${item.title} (PDF)`}</span>
          </div>
          <div class="pdf-actions">
            <a href="${src}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
              <i class="bi bi-box-arrow-up-right"></i> Open PDF
            </a>
            <a href="${src}" download class="btn btn-secondary btn-sm">
              <i class="bi bi-download"></i> Download
            </a>
          </div>
        </div>
      `;
    }
    if (item.mediaType === "video") {
      return `
        <div class="video-container">
          <video controls preload="metadata" poster="${src}">
            <source src="${src}" type="video/mp4">
          </video>
        </div>
      `;
    }
    return `<a href="${src}" target="_blank"><img src="${src}" alt="${item.title}"></a>`;
  }

  function renderAdminNewsList() {
    if (!adminNewsManageList) return;
    adminNewsManageList.innerHTML = "";

    newsList.forEach((item) => {
      const timerInfo = item.expiresAt
        ? isItemExpired(item.expiresAt)
          ? `Expired (${new Date(item.expiresAt).toLocaleString()}) — Hidden from public`
          : `Disappears: ${new Date(item.expiresAt).toLocaleString()} (${formatRemainingTime(item.expiresAt)})`
        : "Permanent (no timer)";

      const row = document.createElement("div");
      row.className = "admin-manage-item";
      row.innerHTML = `
        <div class="admin-manage-info" style="flex:1;">
          <h4>${item.title} ${item.pinned ? "📌" : ""}</h4>
          <span>Type: ${item.mediaType.toUpperCase()} · ${timerInfo}</span>
          ${buildAdminTimerEditorHtml(item, "news")}
        </div>
        <div class="admin-manage-actions">
          <button type="button" class="btn btn-secondary btn-sm smart-auto-btn" data-pin-news="${item.id}">
            <i class="bi bi-pin-angle-fill"></i> ${item.pinned ? "Unpin" : "Pin Top"}
          </button>
          <button type="button" class="btn btn-danger btn-sm smart-auto-btn" data-del-news="${item.id}">
            <i class="bi bi-trash-fill"></i> Delete
          </button>
        </div>
      `;
      adminNewsManageList.appendChild(row);
    });
  }

  function renderCampusNews(shouldShuffle = false) {
    if (!newsGridEl) return;
    newsGridEl.innerHTML = "";

    const activeNews = newsList.filter((item) => !isItemExpired(item.expiresAt));
    const pinned = activeNews.filter((item) => item.pinned);
    const unpinned = activeNews.filter((item) => !item.pinned);
    const orderedUnpinned = shouldShuffle ? shuffleArray(unpinned) : unpinned;

    [...pinned, ...orderedUnpinned].forEach((item) => {
      const article = document.createElement("article");
      article.className = `news-card${item.pinned ? " pin-top" : ""}`;
      article.dataset.title = item.title;

      const moreHtml = item.moreText
        ? ` <span class="moreTxt hide">${item.moreText}</span></p><span class="moreBtn">See More</span>`
        : `</p>`;

      article.innerHTML = `
        ${buildNewsMediaHtml(item)}
        <div class="news-body">
          ${buildTimerBadgeHtml(item.expiresAt, "news")}
          <h3>${item.title}</h3>
          <p>${item.shortText}${moreHtml}
        </div>
      `;
      newsGridEl.appendChild(article);
    });

    renderAdminNewsList();
  }

  function renderAdminBusinessList() {
    if (!adminBusinessManageList) return;
    adminBusinessManageList.innerHTML = "";

    businessList.forEach((biz) => {
      const imgSrc = biz.imageUrl || "Student Business/Justice Ad logo.jpg";
      const timerInfo = biz.expiresAt
        ? isItemExpired(biz.expiresAt)
          ? `Expired (${new Date(biz.expiresAt).toLocaleString()}) — Hidden from public`
          : `Disappears: ${new Date(biz.expiresAt).toLocaleString()} (${formatRemainingTime(biz.expiresAt)})`
        : "Permanent (no timer)";

      const row = document.createElement("div");
      row.className = "admin-manage-item";
      row.innerHTML = `
        <div style="display:flex;align-items:flex-start;gap:12px;flex:1;">
          <img src="${imgSrc}" alt="${biz.name}" class="admin-manage-thumb">
          <div class="admin-manage-info" style="flex:1;">
            <h4>${biz.name}</h4>
            <span>${biz.badge} · ${biz.phoneDisplay} · ${timerInfo}</span>
            ${buildAdminTimerEditorHtml(biz, "biz")}
          </div>
        </div>
        <div class="admin-manage-actions">
          <button type="button" class="btn btn-danger btn-sm smart-auto-btn" data-del-biz="${biz.id}">
            <i class="bi bi-trash-fill"></i> Delete
          </button>
        </div>
      `;
      adminBusinessManageList.appendChild(row);
    });
  }

  function renderStudentBusinesses(shouldShuffle = false) {
    if (!businessGridEl) return;
    businessGridEl.innerHTML = "";

    const activeBusinesses = businessList.filter((biz) => !isItemExpired(biz.expiresAt));
    const items = shouldShuffle ? shuffleArray(activeBusinesses) : activeBusinesses;

    items.forEach((biz) => {
      const imgSrc = biz.imageUrl || "Student Business/Justice Ad logo.jpg";
      const waNum = biz.whatsappNumber || normalizeWhatsappNumber(biz.phoneDisplay);
      const card = document.createElement("div");
      card.className = "business-card";
      card.dataset.title = biz.dataTitle || `${biz.name} ${biz.badge}`;

      card.innerHTML = `
        <div class="business-img-wrapper">
          <a href="${imgSrc}" target="_blank">
            <img src="${imgSrc}" alt="${biz.name}">
          </a>
          <span class="business-badge">${biz.badge}</span>
        </div>
        <div class="business-body">
          ${buildTimerBadgeHtml(biz.expiresAt, "biz")}
          <h3>${biz.name}</h3>
          <p>${biz.description}</p>
          <div class="business-contact-info">
            <i class="bi bi-telephone-fill"></i> <span>${biz.phoneDisplay}</span>
          </div>
          <div class="business-actions">
            <a href="https://wa.me/${waNum}" target="_blank" class="btn btn-primary btn-sm">
              <i class="bi bi-whatsapp"></i> Chat on WhatsApp
            </a>
          </div>
        </div>
      `;
      businessGridEl.appendChild(card);
    });

    renderAdminBusinessList();
  }

  function saveAidRequests() {
    try {
      localStorage.setItem(AID_STORAGE_KEY, JSON.stringify(aidRequests));
      return true;
    } catch {
      return false;
    }
  }

  function renderAdminAidList() {
    if (!adminAidManageList) return;
    adminAidManageList.innerHTML = "";

    if (!aidRequests.length) {
      adminAidManageList.innerHTML = `<p class="smart-empty-msg">No Student Aid requests submitted yet.</p>`;
      return;
    }

    aidRequests.forEach((req) => {
      const row = document.createElement("div");
      row.className = "admin-manage-item";

      const studentWa = normalizeWhatsappNumber(req.studentPhone) || "2349068890217";
      const waMessage = encodeURIComponent(
        `Hello ${req.studentName}, your JSA Student Aid request for "${req.textbookTitle}" (Total: ₦${Number(req.installmentTotal).toLocaleString()}, ${req.repaymentPlan}) is currently ${req.status.toUpperCase()}.`
      );

      row.innerHTML = `
        <div class="admin-manage-info" style="flex:1;">
          <h4>
            ${req.studentName} (${req.regNumber})
            <span class="aid-badge ${req.status.toLowerCase()}">${req.status}</span>
          </h4>
          <span>Submitted: ${req.submittedAt}</span>
          <div class="aid-request-meta">
            <div><strong>Textbook:</strong> ${req.textbookTitle}</div>
            <div><strong>Amount:</strong> ₦${Number(req.textbookPrice).toLocaleString()} → <strong>₦${Number(req.installmentTotal).toLocaleString()}</strong></div>
            <div><strong>Repayment:</strong> ${req.repaymentPlan}</div>
            <div><strong>Student Phone:</strong> ${req.studentPhone}</div>
            <div><strong>Collateral:</strong> ${req.collateralItem} (${req.collateralDetails})</div>
            <div><strong>Guarantor:</strong> ${req.guarantorName} — ${req.guarantorLodge} (${req.guarantorPhone})</div>
            <div><strong>ID Document:</strong> ${req.idFileName || "Uploaded"}</div>
            <div><strong>Textbook Photo:</strong> ${req.bookPhotoName || "Uploaded"}</div>
          </div>
        </div>
        <div class="admin-manage-actions">
          <button type="button" class="btn btn-primary btn-sm smart-auto-btn" data-approve-aid="${req.id}">
            <i class="bi bi-check-lg"></i> Approve
          </button>
          <button type="button" class="btn btn-secondary btn-sm smart-auto-btn" data-reject-aid="${req.id}">
            <i class="bi bi-x-lg"></i> Reject
          </button>
          <a href="https://wa.me/${studentWa}?text=${waMessage}" target="_blank" class="btn btn-secondary btn-sm smart-auto-btn">
            <i class="bi bi-whatsapp"></i> Notify
          </a>
          <button type="button" class="btn btn-danger btn-sm smart-auto-btn" data-del-aid="${req.id}">
            <i class="bi bi-trash-fill"></i> Delete
          </button>
        </div>
      `;

      adminAidManageList.appendChild(row);
    });
  }

  function updateAidInstallmentSummary() {
    if (!aidInstallmentSummary || !aidTextbookPriceInput) return;
    const basePrice = Number(aidTextbookPriceInput.value) || 0;
    const total = basePrice > 0 ? basePrice + AID_FEE : AID_FEE;
    aidInstallmentSummary.innerHTML = `Installment Total (+₦1,000 fee): <strong>₦${total.toLocaleString()}</strong> (within 1 month)`;
  }

  function readFileAsDataUrl(fileInput, callback) {
    const file = fileInput?.files?.[0];
    if (!file) {
      callback("");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => callback(ev.target.result);
    reader.readAsDataURL(file);
  }

  function syncAdminUI() {
    if (adminLoginBox) adminLoginBox.style.display = isAdminLoggedIn ? "none" : "block";
    if (adminDashboardBox) adminDashboardBox.style.display = isAdminLoggedIn ? "block" : "none";
    if (drawerAuthBtn) drawerAuthBtn.style.display = isAdminLoggedIn ? "flex" : "none";
  }

  // 1. NAVIGATION MENU & ADMIN AUTH
  const navLinks = document.querySelectorAll(".nav-link");
  const portalSections = document.querySelectorAll(".portal-section");
  const navMenuDrawer = document.getElementById("navMenuDrawer");
  const menuToggleBtn = document.getElementById("menuToggleBtn");

  function switchTab(targetId) {
    navLinks.forEach((link) => link.classList.remove("active"));
    portalSections.forEach((section) => section.classList.remove("active"));

    const targetSection = document.getElementById(targetId);
    if (targetSection?.classList.contains("portal-section")) {
      targetSection.classList.add("active");
      document.querySelector(`.nav-link[href="#${targetId}"]`)?.classList.add("active");
      history.replaceState(null, "", `#${targetId}`);
    }
    if (targetId === "admin") syncAdminUI();
    navMenuDrawer?.classList.remove("show");
  }

  function logoutAdmin() {
    isAdminLoggedIn = false;
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    if (adminLoginError) adminLoginError.style.display = "none";
    adminLoginForm?.reset();
    resetPasscodeVisibility();
    syncAdminUI();
    switchTab("admin");
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      switchTab(link.getAttribute("href").slice(1));
    });
  });

  menuToggleBtn?.addEventListener("click", () => navMenuDrawer?.classList.toggle("show"));
  backToNewsBtn?.addEventListener("click", () => switchTab("news"));

  adminLoginForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const enteredEmail = adminEmailInput?.value.trim().toLowerCase() || "";
    const enteredPass = adminPasscodeInput?.value || "";

    if (enteredEmail === ADMIN_EMAIL.toLowerCase() && enteredPass === ADMIN_PASS) {
      isAdminLoggedIn = true;
      sessionStorage.setItem(ADMIN_SESSION_KEY, "true");
      if (adminLoginError) adminLoginError.style.display = "none";
      adminLoginForm.reset();
      resetPasscodeVisibility();
      syncAdminUI();
    } else if (adminLoginError) {
      adminLoginError.style.display = "block";
    }
  });

  togglePasscodeBtn?.addEventListener("click", () => {
    if (!adminPasscodeInput) return;
    const isHidden = adminPasscodeInput.type === "password";
    adminPasscodeInput.type = isHidden ? "text" : "password";
    if (togglePasscodeBtn) {
      togglePasscodeBtn.innerHTML = isHidden
        ? '<i class="bi bi-eye-slash"></i>'
        : '<i class="bi bi-eye"></i>';
      togglePasscodeBtn.title = isHidden ? "Hide Password" : "Show Password";
    }
  });

  drawerAuthBtn?.addEventListener("click", logoutAdmin);
  adminLogoutBtn?.addEventListener("click", logoutAdmin);

  // ==========================================
  // 2. NEWS, BUSINESS & STUDENT AID ACTIONS
  // ==========================================
  newsFileUpload?.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      uploadedNewsDataUrl = ev.target.result;
    };
    reader.readAsDataURL(file);
  });

  adminNewsForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!isAdminLoggedIn) return;

    const title = document.getElementById("newsTitleInput").value.trim();
    const mediaType = document.getElementById("newsMediaType").value;
    const urlInput = document.getElementById("newsMediaUrl").value.trim();
    const shortText = document.getElementById("newsShortText").value.trim();
    const moreText = document.getElementById("newsMoreText").value.trim();
    const expiresAt = document.getElementById("newsExpiresAt").value || "";
    const pinned = document.getElementById("newsPinTop").checked;

    const newPost = {
      id: Date.now(),
      title,
      mediaType,
      mediaUrl: uploadedNewsDataUrl || urlInput || "Campus News/Main-gate.jpg",
      pdfLabel: `${title} (PDF)`,
      shortText,
      moreText,
      expiresAt,
      pinned,
    };

    newsList.unshift(newPost);
    try {
      localStorage.setItem(NEWS_STORAGE_KEY, JSON.stringify(newsList));
    } catch {
      alert("File is too large for browser storage; it stays active in this session.");
    }

    uploadedNewsDataUrl = "";
    adminNewsForm.reset();
    renderCampusNews(false);
    alert("Campus News published!");
  });

  adminNewsManageList?.addEventListener("click", (e) => {
    if (!isAdminLoggedIn) return;

    const saveTimerBtn = e.target.closest("[data-save-news-timer]");
    if (saveTimerBtn) {
      const id = Number(saveTimerBtn.dataset.saveNewsTimer);
      const input = adminNewsManageList.querySelector(`[data-news-timer-input="${id}"]`);
      newsList = newsList.map((n) => (n.id === id ? { ...n, expiresAt: input?.value || "" } : n));
      localStorage.setItem(NEWS_STORAGE_KEY, JSON.stringify(newsList));
      renderCampusNews(false);
      return;
    }

    const clearTimerBtn = e.target.closest("[data-clear-news-timer]");
    if (clearTimerBtn) {
      const id = Number(clearTimerBtn.dataset.clearNewsTimer);
      newsList = newsList.map((n) => (n.id === id ? { ...n, expiresAt: "" } : n));
      localStorage.setItem(NEWS_STORAGE_KEY, JSON.stringify(newsList));
      renderCampusNews(false);
      return;
    }

    const btn = e.target.closest("[data-pin-news], [data-del-news]");
    if (!btn) return;

    const id = Number(btn.dataset.pinNews || btn.dataset.delNews);
    if (btn.dataset.pinNews) {
      newsList = newsList.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n));
    } else if (btn.dataset.delNews) {
      newsList = newsList.filter((n) => n.id !== id);
    }

    localStorage.setItem(NEWS_STORAGE_KEY, JSON.stringify(newsList));
    renderCampusNews(false);
  });

  bizFileUpload?.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      uploadedBizDataUrl = ev.target.result;
    };
    reader.readAsDataURL(file);
  });

  adminBusinessForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!isAdminLoggedIn) return;

    const name = document.getElementById("bizNameInput").value.trim();
    const badge = document.getElementById("bizBadgeInput").value.trim();
    const phoneDisplay = document.getElementById("bizPhoneInput").value.trim();
    const dataTitle = document.getElementById("bizSearchTags").value.trim();
    const urlInput = document.getElementById("bizImageUrl").value.trim();
    const expiresAt = document.getElementById("bizExpiresAt").value || "";
    const description = document.getElementById("bizDescInput").value.trim();

    const newBiz = {
      id: Date.now(),
      name,
      badge,
      dataTitle: dataTitle || `${name} ${badge}`,
      imageUrl: uploadedBizDataUrl || urlInput || "Student Business/Justice Ad logo.jpg",
      description,
      phoneDisplay,
      whatsappNumber: normalizeWhatsappNumber(phoneDisplay),
      expiresAt,
    };

    businessList.unshift(newBiz);
    try {
      localStorage.setItem(BIZ_STORAGE_KEY, JSON.stringify(businessList));
    } catch {
      alert("Image is too large for browser storage; it stays active in this session.");
    }

    uploadedBizDataUrl = "";
    adminBusinessForm.reset();
    renderStudentBusinesses(false);
    alert("Student Business published!");
  });

  adminBusinessManageList?.addEventListener("click", (e) => {
    if (!isAdminLoggedIn) return;

    const saveTimerBtn = e.target.closest("[data-save-biz-timer]");
    if (saveTimerBtn) {
      const id = Number(saveTimerBtn.dataset.saveBizTimer);
      const input = adminBusinessManageList.querySelector(`[data-biz-timer-input="${id}"]`);
      businessList = businessList.map((b) => (b.id === id ? { ...b, expiresAt: input?.value || "" } : b));
      localStorage.setItem(BIZ_STORAGE_KEY, JSON.stringify(businessList));
      renderStudentBusinesses(false);
      return;
    }

    const clearTimerBtn = e.target.closest("[data-clear-biz-timer]");
    if (clearTimerBtn) {
      const id = Number(clearTimerBtn.dataset.clearBizTimer);
      businessList = businessList.map((b) => (b.id === id ? { ...b, expiresAt: "" } : b));
      localStorage.setItem(BIZ_STORAGE_KEY, JSON.stringify(businessList));
      renderStudentBusinesses(false);
      return;
    }

    const btn = e.target.closest("[data-del-biz]");
    if (!btn) return;

    const id = Number(btn.dataset.delBiz);
    businessList = businessList.filter((b) => b.id !== id);
    localStorage.setItem(BIZ_STORAGE_KEY, JSON.stringify(businessList));
    renderStudentBusinesses(false);
  });

  aidTextbookPriceInput?.addEventListener("input", updateAidInstallmentSummary);

  aidIdUpload?.addEventListener("change", () => {
    readFileAsDataUrl(aidIdUpload, (dataUrl) => {
      aidIdDocDataUrl = dataUrl;
    });
  });

  aidBookPhotoUpload?.addEventListener("change", () => {
    readFileAsDataUrl(aidBookPhotoUpload, (dataUrl) => {
      aidBookPhotoDataUrl = dataUrl;
    });
  });

  studentAidForm?.addEventListener("submit", (e) => {
    e.preventDefault();

    const studentName = document.getElementById("aidStudentName").value.trim();
    const regNumber = document.getElementById("aidRegNumber").value.trim();
    const studentPhone = document.getElementById("aidStudentPhone").value.trim();
    const repaymentPlan = document.getElementById("aidRepaymentPlan").value;
    const textbookTitle = document.getElementById("aidTextbookTitle").value.trim();
    const textbookPrice = Number(document.getElementById("aidTextbookPrice").value) || 0;
    const collateralItem = document.getElementById("aidCollateralItem").value;
    const collateralDetails = document.getElementById("aidCollateralDetails").value.trim();
    const guarantorName = document.getElementById("aidGuarantorName").value.trim();
    const guarantorLodge = document.getElementById("aidGuarantorLodge").value.trim();
    const guarantorPhone = document.getElementById("aidGuarantorPhone").value.trim();
    const agreed = document.getElementById("aidTermsAgree").checked;

    if (!agreed) return;

    const newAidRequest = {
      id: Date.now(),
      status: "Pending",
      submittedAt: new Date().toLocaleString(),
      studentName,
      regNumber,
      studentPhone,
      repaymentPlan,
      textbookTitle,
      textbookPrice,
      installmentTotal: textbookPrice + AID_FEE,
      collateralItem,
      collateralDetails,
      guarantorName,
      guarantorLodge,
      guarantorPhone,
      idFileName: aidIdUpload?.files?.[0]?.name || "",
      bookPhotoName: aidBookPhotoUpload?.files?.[0]?.name || "",
    };

    aidRequests.unshift(newAidRequest);
    const saved = saveAidRequests();

    renderAdminAidList();
    studentAidForm.reset();
    aidIdDocDataUrl = "";
    aidBookPhotoDataUrl = "";
    updateAidInstallmentSummary();

    if (aidStatusMsg) {
      aidStatusMsg.className = "aid-status-msg success";
      aidStatusMsg.style.display = "block";
      aidStatusMsg.textContent = saved
        ? "Request sent to Admin for Student Aid approval! Status is currently Pending."
        : "Request sent to Admin for this session.";
    }
  });

  adminAidManageList?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-approve-aid], [data-reject-aid], [data-del-aid]");
    if (!btn || !isAdminLoggedIn) return;

    const id = Number(btn.dataset.approveAid || btn.dataset.rejectAid || btn.dataset.delAid);

    if (btn.dataset.approveAid) {
      aidRequests = aidRequests.map((r) => (r.id === id ? { ...r, status: "Approved" } : r));
    } else if (btn.dataset.rejectAid) {
      aidRequests = aidRequests.map((r) => (r.id === id ? { ...r, status: "Rejected" } : r));
    } else if (btn.dataset.delAid) {
      aidRequests = aidRequests.filter((r) => r.id !== id);
    }

    saveAidRequests();
    renderAdminAidList();
  });

  // 3. SEE MORE / SEE LESS
  newsGridEl?.addEventListener("click", (e) => {
    const btn = e.target.closest(".moreBtn");
    if (!btn) return;
    const moreTxt = btn.closest(".news-body")?.querySelector(".moreTxt");
    if (!moreTxt) return;
    const isHidden = moreTxt.classList.toggle("hide");
    btn.textContent = isHidden ? "See More" : "See Less";
  });

  // 4. REUSABLE SEARCH (NEWS & BUSINESS)
  function setupSearch({ formId, inputId, clearId, resetId, emptyId, cardSelector, captionSelector }) {
    const form = document.getElementById(formId);
    const input = document.getElementById(inputId);
    const clearBtn = document.getElementById(clearId);
    const resetBtn = document.getElementById(resetId);
    const emptyEl = document.getElementById(emptyId);

    if (!form || !input) return;

    function filter(query) {
      const term = query.trim().toLowerCase();
      const cards = document.querySelectorAll(cardSelector);
      let matches = 0;

      if (clearBtn) clearBtn.style.display = term ? "block" : "none";

      cards.forEach((card) => {
        const cap = captionSelector ? card.querySelector(captionSelector)?.textContent || "" : "";
        const text = `${card.dataset.title || ""} ${cap} ${card.textContent}`.toLowerCase();
        const show = text.includes(term);
        card.style.display = show ? "" : "none";
        if (show) matches++;
      });

      if (emptyEl) emptyEl.style.display = matches === 0 ? "block" : "none";
    }

    const resetSearch = () => {
      input.value = "";
      filter("");
    };

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      filter(input.value);
    });
    input.addEventListener("input", (e) => filter(e.target.value));
    clearBtn?.addEventListener("click", () => {
      resetSearch();
      input.focus();
    });
    resetBtn?.addEventListener("click", resetSearch);
  }

  setupSearch({
    formId: "newsSearchForm",
    inputId: "newsSearchInput",
    clearId: "clearNewsSearch",
    emptyId: "newsEmptyMsg",
    cardSelector: "#news .news-card",
  });

  setupSearch({
    formId: "businessSearchForm",
    inputId: "businessSearchInput",
    clearId: "clearBusinessSearch",
    emptyId: "businessEmptyMsg",
    cardSelector: "#business .business-card",
  });

  // INITIALIZE PAGE STATE
  renderCampusNews(true);
  renderStudentBusinesses(true);
  renderAdminAidList();
  updateAidInstallmentSummary();
  resetPasscodeVisibility();
  syncAdminUI();

  setInterval(updateAllLiveTimers, 1000);

  const hashId = window.location.hash.slice(1);
  const isValidSection = [...portalSections].some((sec) => sec.id === hashId);
  switchTab(isValidSection ? hashId : "news");
});