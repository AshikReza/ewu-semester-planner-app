(() => {
  "use strict";

  const root = document.documentElement;
  const metaTheme = document.getElementById("meta-theme-color");
  const header = document.getElementById("site-header");
  const scrollProgress = document.getElementById("scroll-progress");
  const FALLBACK_VERSION = "v1.1.0";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ── Scroll Progress Hairline & Header Elevation (passive rAF-throttled) ──
  let scrollTicking = false;
  function updateScrollUi() {
    const y = window.scrollY || 0;
    if (header) header.classList.toggle("is-scrolled", y > 12);
    if (scrollProgress) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, y / maxScroll));
      scrollProgress.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    scrollTicking = false;
  }
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollUi);
      }
    },
    { passive: true }
  );
  updateScrollUi();

  // ── Light / Dark Theme Persistence + Icon Micro-Rotation ──
  function applyTheme(mode) {
    root.setAttribute("data-theme", mode);
    if (metaTheme) {
      metaTheme.setAttribute("content", mode === "dark" ? "#11100E" : "#FAF9F6");
    }
    try {
      localStorage.setItem("semplan-pages-theme", mode);
    } catch (_) {}
  }

  let initialTheme = "light";
  try {
    const saved = localStorage.getItem("semplan-pages-theme");
    if (saved === "dark" || saved === "light") initialTheme = saved;
  } catch (_) {}
  applyTheme(initialTheme);

  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      themeBtn.classList.add("is-switching");
      window.setTimeout(() => {
        applyTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
        themeBtn.classList.remove("is-switching");
      }, 90);
    });
  }

  // ── Mobile Navigation Drawer (CSS grid-template-rows animation) ──
  const menuBtn = document.getElementById("menu-toggle");
  const drawer = document.getElementById("mobile-drawer");
  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", () => {
      const open = drawer.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        drawer.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // ── Reusable Sliding Pill Glider (GPU transform only, no width anim!) ──
  function bindTabGlider(containerId, gliderId, tabSelector) {
    const container = document.getElementById(containerId);
    const glider = document.getElementById(gliderId);
    if (!container || !glider) return () => {};

    container.classList.add("has-glider");

    function moveTo(activeTab, instant = false) {
      if (!activeTab) return;
      const cRect = container.getBoundingClientRect();
      const tRect = activeTab.getBoundingClientRect();
      const offsetX = tRect.left - cRect.left + container.scrollLeft;
      const scaleW = tRect.width;

      if (instant) {
        const prev = glider.style.transition;
        glider.style.transition = "none";
        glider.style.width = `${scaleW}px`;
        glider.style.transform = `translateX(${offsetX}px)`;
        void glider.offsetWidth;
        glider.style.transition = prev;
        return;
      }
      glider.style.width = `${scaleW}px`;
      glider.style.transform = `translateX(${offsetX}px)`;
    }

    const sync = (instant = false) => {
      const active = container.querySelector(`${tabSelector}[aria-selected="true"]`);
      moveTo(active, instant);
    };

    window.requestAnimationFrame(() => sync(true));
    window.addEventListener("resize", () => sync(true), { passive: true });
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => sync(true));
    }
    return sync;
  }

  // ── Subtle Pointer 3D Tilt on Desktop Hero Phones ──
  const phoneStage = document.querySelector(".phone-stage");
  if (phoneStage && !reducedMotion && window.matchMedia("(pointer: fine)").matches) {
    const inner = document.createElement("div");
    inner.className = "phone-tilt-group";
    while (phoneStage.firstChild) {
      inner.appendChild(phoneStage.firstChild);
    }
    phoneStage.appendChild(inner);

    phoneStage.addEventListener("pointermove", (e) => {
      const rect = phoneStage.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      inner.style.transform = `rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg)`;
    });

    phoneStage.addEventListener("pointerleave", () => {
      inner.style.transform = "rotateX(0deg) rotateY(0deg)";
    });
  }

  // ── Interactive Hero Dual-Phone Showcase ──
  const heroScreens = [
    {
      label: "Home overview",
      src: "assets/screenshots/Home_page.jpg",
      alt: "SemPlan Android app Home screen",
      backSrc: "assets/screenshots/Schedule_section.jpg"
    },
    {
      label: "Weekly schedule",
      src: "assets/screenshots/Schedule_section.jpg",
      alt: "SemPlan weekly class schedule matrix",
      backSrc: "assets/screenshots/Study_hub.jpg"
    },
    {
      label: "Study Hub",
      src: "assets/screenshots/Study_hub.jpg",
      alt: "SemPlan Study Hub and Pomodoro focus timer",
      backSrc: "assets/screenshots/Daily_planner.jpg"
    },
    {
      label: "CGPA tracker",
      src: "assets/screenshots/Cgpa_page.jpg",
      alt: "SemPlan EWU grade and CGPA tracker",
      backSrc: "assets/screenshots/Course%20planner.jpg"
    },
    {
      label: "Cover PDF",
      src: "assets/screenshots/Cover_page.jpg",
      alt: "SemPlan A4 PDF cover generator",
      backSrc: "assets/screenshots/My_calander_page.jpg"
    }
  ];

  let heroIdx = 0;
  const heroFrontImg = document.getElementById("hero-phone-img");
  const heroBackImg = document.getElementById("hero-phone-back");
  const heroBackBtn = document.getElementById("hero-back-btn");
  const stageTabs = document.querySelectorAll(".stage-tab");
  const syncStageGlider = bindTabGlider("stage-tabs", "stage-glider", ".stage-tab");

  function setHeroScreen(idx) {
    const nextIdx = (idx + heroScreens.length) % heroScreens.length;
    if (nextIdx === heroIdx || !heroFrontImg || !heroBackImg) return;
    const item = heroScreens[nextIdx];
    heroIdx = nextIdx;

    stageTabs.forEach((tab) => {
      tab.setAttribute("aria-selected", String(Number(tab.getAttribute("data-index")) === heroIdx));
    });
    syncStageGlider(false);

    heroFrontImg.classList.add("is-swapping");
    heroBackImg.classList.add("is-swapping");

    window.setTimeout(() => {
      heroFrontImg.src = item.src;
      heroFrontImg.alt = item.alt;
      heroBackImg.src = item.backSrc;
      heroFrontImg.classList.remove("is-swapping");
      heroBackImg.classList.remove("is-swapping");
    }, 150);
  }

  stageTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      setHeroScreen(Number(tab.getAttribute("data-index")));
    });
  });

  if (heroBackBtn) {
    heroBackBtn.addEventListener("click", () => {
      setHeroScreen(heroIdx + 1);
    });
  }

  // ── Tactile APK Download Button Feedback (non-blocking) ──
  document.querySelectorAll("[data-apk-link]").forEach((link) => {
    if (link.closest(".mobile-drawer")) return;
    link.addEventListener("click", () => {
      const labelEl = link.querySelector("span");
      if (!labelEl || link.dataset.state === "downloading") return;
      const originalHtml = labelEl.innerHTML;
      link.dataset.state = "downloading";
      labelEl.textContent = "Starting download…";
      window.setTimeout(() => {
        delete link.dataset.state;
        labelEl.innerHTML = originalHtml;
      }, 2800);
    });
  });

  // ── 14 Tools Open Ledger with Sliding Glider + Staggered Filter ──
  const tools = [
    { n: "01", name: "CGPA Tracker", cat: "Academics", desc: "Live grade tracking, target CGPA simulation, and full CSE roadmap progress." },
    { n: "02", name: "Exam Countdown", cat: "Academics", desc: "Track midterm and final exam dates with reminders and calendar export." },
    { n: "03", name: "EWU Campus Vault", cat: "Academics", desc: "Browse course notes, slides, and past papers organized by subject." },
    { n: "04", name: "Cover Generator", cat: "Academics", desc: "Build print-ready EWU assignment, lab report, and term paper A4 cover PDFs." },
    { n: "05", name: "Course Planner", cat: "Planning", desc: "Map prerequisite pathways, inspect live offered sections, and draft conflict-free routines." },
    { n: "06", name: "My Calendar", cat: "Planning", desc: "Keep class blocks, deadlines, and personal events on one monthly calendar." },
    { n: "07", name: "UG Life Tracker", cat: "Planning", desc: "Weekly degree tracker with Active Week diary, 1–5 ratings, and day-by-day tasks." },
    { n: "08", name: "Smart Daily Planner", cat: "Productivity", desc: "Quick-add inbox, Auto-plan timeline with configurable breaks, Focus Mode, and Reset with Undo." },
    { n: "09", name: "Sticky Notes", cat: "Productivity", desc: "Capture fast course reminders and pinned study notes synced across devices." },
    { n: "10", name: "Study Prompts", cat: "Productivity", desc: "Curated study prompts built for exam revision, summaries, and problem solving." },
    { n: "11", name: "Assignment Submitter", cat: "Productivity", desc: "Pair an EWU cover page with source code and terminal output, then export to PDF or Word." },
    { n: "12", name: "Online PDF Editor", cat: "Community", desc: "Quick PDF editing and annotation access without added watermarks." },
    { n: "13", name: "Capstone Partner Finder", cat: "Community", desc: "Connect with EWU peers to form capstone teams by track, skills, and availability." },
    { n: "14", name: "Campus Marketplace", cat: "Community", desc: "Buy and sell textbooks, calculators, lab gear, and campus essentials." }
  ];

  const toolsGrid = document.getElementById("tools-grid");
  const toolsTabs = document.querySelectorAll(".tools-tab");
  const syncToolsGlider = bindTabGlider("tools-tabs", "tools-glider", ".tools-tab");

  function renderTools(filter) {
    if (!toolsGrid) return;
    const list = filter === "all" ? tools : tools.filter((t) => t.cat === filter);
    toolsGrid.innerHTML = list
      .map(
        (t, idx) => `
      <article class="tool-row" style="--i:${Math.min(idx, 12)}">
        <span class="tool-num">${t.n}</span>
        <div class="tool-body">
          <div class="tool-title-row">
            <span class="tool-title">${t.name}</span>
            <span class="tool-cat">${t.cat}</span>
          </div>
          <p class="tool-desc">${t.desc}</p>
        </div>
      </article>
    `
      )
      .join("");
  }

  renderTools("all");
  toolsTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      toolsTabs.forEach((t) => t.setAttribute("aria-selected", "false"));
      tab.setAttribute("aria-selected", "true");
      syncToolsGlider(false);
      renderTools(tab.getAttribute("data-cat"));
    });
  });

  // ── 12-Screen Lightbox with Crossfade & Touch Swipe ──
  const shots = [
    { src: "assets/screenshots/Home_page.jpg", title: "Home overview" },
    { src: "assets/screenshots/Schedule_section.jpg", title: "Weekly schedule" },
    { src: "assets/screenshots/Study_hub.jpg", title: "Study Hub" },
    { src: "assets/screenshots/Tools_page.jpg", title: "Tools hub" },
    { src: "assets/screenshots/Cgpa_page.jpg", title: "CGPA tracker" },
    { src: "assets/screenshots/Cover_page.jpg", title: "Cover generator" },
    { src: "assets/screenshots/Course%20planner.jpg", title: "Course planner" },
    { src: "assets/screenshots/Daily_planner.jpg", title: "Smart daily planner" },
    { src: "assets/screenshots/Exam%20countdown%20page.jpg", title: "Exam countdown" },
    { src: "assets/screenshots/My_calander_page.jpg", title: "My calendar" },
    { src: "assets/screenshots/UG%20live%20tracker%20tool.jpg", title: "UG life tracker" },
    { src: "assets/screenshots/Profile_page.jpg", title: "Profile & updates" }
  ];

  let lbIdx = 0;
  let lastTrigger = null;
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightbox-img");
  const lbTitle = document.getElementById("lightbox-title");

  function showShot(i, animate = true) {
    if (!lbImg || !lbTitle) return;
    lbIdx = (i + shots.length) % shots.length;
    const item = shots[lbIdx];
    if (!animate || reducedMotion) {
      lbImg.src = item.src;
      lbImg.alt = item.title;
      lbTitle.textContent = item.title;
      return;
    }
    lbImg.classList.add("is-swapping");
    window.setTimeout(() => {
      lbImg.src = item.src;
      lbImg.alt = item.title;
      lbTitle.textContent = item.title;
      lbImg.classList.remove("is-swapping");
    }, 110);
  }

  function closeLightbox() {
    if (!lb) return;
    lb.classList.remove("open");
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  }

  if (lb) {
    document.querySelectorAll(".shot-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        lastTrigger = btn;
        showShot(Number(btn.getAttribute("data-index")), false);
        lb.classList.add("open");
      });
    });

    const prevBtn = document.getElementById("lb-prev");
    const nextBtn = document.getElementById("lb-next");
    const closeBtn = document.getElementById("lb-close");
    if (prevBtn) prevBtn.addEventListener("click", () => showShot(lbIdx - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => showShot(lbIdx + 1));
    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    lb.addEventListener("click", (e) => {
      if (e.target === lb) closeLightbox();
    });

    // Touch swipe inside lightbox on mobile
    let touchStartX = null;
    lb.addEventListener("touchstart", (e) => {
      touchStartX = e.touches[0]?.clientX ?? null;
    }, { passive: true });
    lb.addEventListener("touchend", (e) => {
      if (touchStartX === null) return;
      const dx = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
      if (Math.abs(dx) > 48) {
        showShot(dx < 0 ? lbIdx + 1 : lbIdx - 1);
      }
      touchStartX = null;
    }, { passive: true });

    document.addEventListener("keydown", (e) => {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showShot(lbIdx - 1);
      if (e.key === "ArrowRight") showShot(lbIdx + 1);
    });
  }

  // ── Copy SHA-256 Checksum (silent label confirmation) ──
  const copyBtn = document.getElementById("copy-sha");
  const copyLabel = document.getElementById("copy-sha-label");
  const shaEl = document.getElementById("sha-text");
  if (copyBtn && copyLabel && shaEl) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(shaEl.textContent.trim());
        copyBtn.dataset.state = "copied";
        copyLabel.textContent = "Copied";
        window.setTimeout(() => {
          delete copyBtn.dataset.state;
          copyLabel.textContent = "Copy";
        }, 2200);
      } catch (_) {
        copyLabel.textContent = "Failed";
        window.setTimeout(() => {
          copyLabel.textContent = "Copy";
        }, 2000);
      }
    });
  }

  // ── Auto-sync Release Info & SHA-256 from GitHub Releases ──
  const footerCopy = document.getElementById("footer-copy");
  function setFooterVersion(version) {
    if (footerCopy) {
      footerCopy.textContent = `${version} · © ${new Date().getFullYear()} · Built by Ashik Reza`;
    }
  }
  setFooterVersion(FALLBACK_VERSION);

  fetch("https://api.github.com/repos/AshikReza/ewu-semester-planner-app/releases/latest", {
    headers: { Accept: "application/vnd.github+json" }
  })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (!data || typeof data.tag_name !== "string") return;
      const assets = Array.isArray(data.assets) ? data.assets : [];
      const apk =
        assets.find((a) => typeof a?.name === "string" && /arm64.*\.apk$/i.test(a.name)) ||
        assets.find((a) => typeof a?.name === "string" && /\.apk$/i.test(a.name));

      const ver = data.tag_name;
      const sizeLabel = apk?.size ? `${(apk.size / (1024 * 1024)).toFixed(1)} MB` : "26.4 MB";

      document.querySelectorAll("[data-release-ver]").forEach((el) => { el.textContent = ver; });
      document.querySelectorAll("[data-release-size]").forEach((el) => { el.textContent = sizeLabel; });
      if (apk?.name) {
        document.querySelectorAll("[data-apk-name]").forEach((el) => { el.textContent = apk.name; });
      }
      if (apk?.browser_download_url) {
        document.querySelectorAll("[data-apk-link]").forEach((el) => {
          el.setAttribute("href", apk.browser_download_url);
        });
      }
      setFooterVersion(ver);

      const match = typeof data.body === "string" ? data.body.match(/\b([0-9a-fA-F]{64})\b/) : null;
      if (match && shaEl) {
        shaEl.textContent = match[1].toUpperCase();
      }
    })
    .catch(() => undefined);

  // ── Staggered Single-Pass Scroll Reveals ──
  const reveals = document.querySelectorAll(".reveal");
  reveals.forEach((el, idx) => {
    const siblings = el.parentElement ? Array.from(el.parentElement.querySelectorAll(":scope > .reveal")) : [];
    const sibIndex = siblings.indexOf(el);
    el.style.setProperty("--reveal-i", String(sibIndex >= 0 ? Math.min(sibIndex, 4) : idx % 3));
  });

  if ("IntersectionObserver" in window && !reducedMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }
})();
