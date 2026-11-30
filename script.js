document.addEventListener("DOMContentLoaded", () => {
  // ==========================================
  // 0. ADMIN AUTH, NEWS & BUSINESSES
  // ==========================================
  const ADMIN_EMAIL = "adonujustice9@gmail.com";
  const ADMIN_PASS = "0987654";
  const ADMIN_WHATSAPP = "2349068890217";
  const INSTALLMENT_GAIN = 1000;

  const NEWS_STORAGE_KEY = "jsa_campus_news";
  const BIZ_STORAGE_KEY = "jsa_student_businesses";
  const ADMIN_SESSION_KEY = "jsa_admin_logged_in";

  const defaultNews = [
    {
      id: 1,
      title: "UNN Re-beautification on it's Main Gate",
      mediaType: "image",
      mediaUrl: "Campus News/Main-gate.jpg",
      shortText: "The University of Nigeria Nsukka has officially",
      moreText: "Renovated it's first gate in the 2026/2027",
      pinned: false,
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
    },
    {
      id: 3,
      title: "UNN Campus Video Update",
      mediaType: "video",
      mediaUrl: "Campus News/IT.mp4",
      shortText: "Watch the latest Justice content",
      moreText: "video in campus",
      pinned: false,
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
    },
  ];

  let newsList = JSON.parse(localStorage.getItem(NEWS_STORAGE_KEY)) || defaultNews;
  let businessList = JSON.parse(localStorage.getItem(BIZ_STORAGE_KEY)) || defaultBusinesses;
  let isAdminLoggedIn = sessionStorage.getItem(ADMIN_SESSION_KEY) === "true";
  let uploadedNewsDataUrl = "";
  let uploadedBizDataUrl = "";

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
      const row = document.createElement("div");
      row.className = "admin-manage-item";
      row.innerHTML = `
        <div class="admin-manage-info">
          <h4>${item.title} ${item.pinned ? "📌" : ""}</h4>
          <span>Type: ${item.mediaType.toUpperCase()}</span>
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

    const pinned = newsList.filter((item) => item.pinned);
    const unpinned = newsList.filter((item) => !item.pinned);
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
      const row = document.createElement("div");
      row.className = "admin-manage-item";
      row.innerHTML = `
        <div style="display:flex;align-items:center;gap:12px;">
          <img src="${imgSrc}" alt="${biz.name}" class="admin-manage-thumb">
          <div class="admin-manage-info">
            <h4>${biz.name}</h4>
            <span>${biz.badge} · ${biz.phoneDisplay}</span>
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

    const items = shouldShuffle ? shuffleArray(businessList) : businessList;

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
  // 2. NEWS & BUSINESS ADMIN ACTIONS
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
    const pinned = document.getElementById("newsPinTop").checked;

    const newPost = {
      id: Date.now(),
      title,
      mediaType,
      mediaUrl: uploadedNewsDataUrl || urlInput || "Campus News/Main-gate.jpg",
      pdfLabel: `${title} (PDF)`,
      shortText,
      moreText,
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
    const btn = e.target.closest("[data-pin-news], [data-del-news]");
    if (!btn || !isAdminLoggedIn) return;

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
    const btn = e.target.closest("[data-del-biz]");
    if (!btn || !isAdminLoggedIn) return;

    const id = Number(btn.dataset.delBiz);
    businessList = businessList.filter((b) => b.id !== id);
    localStorage.setItem(BIZ_STORAGE_KEY, JSON.stringify(businessList));
    renderStudentBusinesses(false);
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

  // 5. STUDENT AID (1-MONTH REPAYMENT, +₦1,000 GAIN & WHATSAPP REDIRECT)
  const aidBookPriceInput = document.getElementById("aidBookPrice");
  const aidSummaryBox = document.getElementById("aidInstallmentSummary");
  const studentAidForm = document.getElementById("studentAidForm");

  document.querySelectorAll(".aid-book-card").forEach((card) => {
    const select = card.querySelector(".aid-plan-select");
    const waBtn = card.querySelector(".aid-wa-btn");
    const title = card.dataset.title;
    const bookPrice = Number(card.dataset.price);
    const totalDue = bookPrice + INSTALLMENT_GAIN;

    select?.addEventListener("change", () => {
      const msg = `Hello JSA Admin, I want to request "${title}" via Student Aid (Within 1 Month). Bookshop: ₦${bookPrice.toLocaleString()} | Total Installment: ₦${totalDue.toLocaleString()} | Plan: ${select.value}.`;
      waBtn.href = `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(msg)}`;
    });
  });

  aidBookPriceInput?.addEventListener("input", () => {
    const price = Number(aidBookPriceInput.value || 0);
    if (!price || !aidSummaryBox) {
      if (aidSummaryBox) aidSummaryBox.style.display = "none";
      return;
    }
    const totalDue = price + INSTALLMENT_GAIN;
    aidSummaryBox.style.display = "block";
    aidSummaryBox.innerHTML = `
      Bookshop Price: <strong>₦${price.toLocaleString()}</strong>  | 
      Total Installment (+₦1,000 gain): <strong>₦${totalDue.toLocaleString()}</strong> (Due within 1 month)
    `;
  });

  studentAidForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("aidBookTitle").value.trim();
    const bookPrice = Number(aidBookPriceInput.value);
    const totalDue = bookPrice + INSTALLMENT_GAIN;
    const plan = document.getElementById("aidPlan").value;
    const collateral = document.getElementById("aidCollateral").value.trim();
    const guarantor = document.getElementById("aidGuarantorName").value.trim();
    const guarantorPhone = document.getElementById("aidGuarantorPhone").value.trim();
    const bookFile = document.getElementById("aidBookPhoto").files[0]?.name || "Selected";
    const idFile = document.getElementById("aidIdUpload").files[0]?.name || "Selected";

    const message = [
      "Hello JSA Admin, I want to request a textbook Here are my details my :",
      `- Textbook: ${title}`,
      `- Bookshop Price: ₦${bookPrice.toLocaleString()}`,
      `- Total Installment (+₦1,000): ₦${totalDue.toLocaleString()}`,
      `- Plan: ${plan}`,
      `- Collateral Item: ${collateral}`,
      `- Guarantor: ${guarantor} (${guarantorPhone})`,
      `- Textbook Photo: ${bookFile} (will attach in chat)`,
      `- School ID / Course Reg: ${idFile} (will attach in chat)`,
    ].join("\n");

    window.open(`https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(message)}`, "_blank");
  });

  // INITIALIZE PAGE STATE
  renderCampusNews(true);
  renderStudentBusinesses(true);
  resetPasscodeVisibility();
  syncAdminUI();

  const hashId = window.location.hash.slice(1);
  const isValidSection = [...portalSections].some((sec) => sec.id === hashId);
  switchTab(isValidSection ? hashId : "news");
});