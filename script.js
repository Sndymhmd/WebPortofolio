(() => {
  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  const filterBtns = document.querySelectorAll(".filter-btn");
  const careerItems = document.querySelectorAll("#career-list .timeline-item");
  const toastEl = document.getElementById("toast");
  const copyEmailBtn = document.getElementById("copy-email");
  let toastTimer = null;

  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  };

  // Theme initialization
  const savedTheme = localStorage.getItem("portfolio-theme");
  const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  const initialTheme = savedTheme || (prefersLight ? "light" : "dark");
  root.setAttribute("data-theme", initialTheme);

  themeToggle?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("portfolio-theme", next);
    showToast(next === "dark" ? "Tema Gelap aktif" : "Tema Terang aktif");
  });

  // Mobile menu toggle
  menuToggle?.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle?.setAttribute("aria-expanded", "false");
    });
  });

  document.addEventListener("click", (e) => {
    if (!navLinks?.classList.contains("open")) return;
    if (!navLinks.contains(e.target) && !menuToggle?.contains(e.target)) {
      navLinks.classList.remove("open");
      menuToggle?.setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navLinks?.classList.contains("open")) {
      navLinks.classList.remove("open");
      menuToggle?.setAttribute("aria-expanded", "false");
    }
  });

  // Career track filter
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const category = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      let visibleIndex = 0;
      careerItems.forEach((item) => {
        const match = category === "all" || item.dataset.category === category;
        item.classList.toggle("hidden", !match);
        item.classList.remove("is-entering");
        if (match) {
          item.style.setProperty("--i", String(visibleIndex++));
          void item.offsetWidth;
          item.classList.add("is-entering");
        }
      });
      showToast(`Menampilkan ${visibleIndex} pengalaman`);
    });
  });

  // Copy email button + toast
  copyEmailBtn?.addEventListener("click", async () => {
    const email = "sandymuhamad559@gmail.com";
    try {
      await navigator.clipboard.writeText(email);
      showToast("Email disalin ke clipboard!");
    } catch {
      showToast(`Email: ${email}`);
    }
  });

  // Staggered scroll reveal & active nav highlight
  document.querySelectorAll(".reveal").forEach((section) => {
    section.querySelectorAll(".timeline-item, .project-card, .gallery-card, .skill-card, .cred-card").forEach((card, i) => {
      card.classList.add("reveal-item");
      card.style.setProperty("--stagger", String(i));
    });
  });

  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    reveals.forEach((el) => observer.observe(el));

    const navAnchors = document.querySelectorAll(".nav-links a[href^='#']");
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navAnchors.forEach((a) => {
              a.classList.toggle("active", a.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    document.querySelectorAll("main section[id]").forEach((sec) => navObserver.observe(sec));
  } else {
    reveals.forEach((el) => el.classList.add("visible"));
  }

  // Cursor spotlight glow on cards
  document.querySelectorAll(".timeline-item, .project-card, .gallery-card, .skill-card, .cred-card, .hero-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  // Scroll progress bar & flowing paint drip from navbar
  const progressBar = document.getElementById("scroll-progress");
  const paintPath = document.getElementById("paint-drip-path");
  const reducedMotionPaint = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const updateScrollEffects = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;

    if (progressBar) {
      progressBar.style.transform = `scaleX(${ratio})`;
    }

    if (paintPath && !reducedMotionPaint) {
      // Smoothly pour organic paint drips downward as user scrolls
      const flow = Math.min(1, window.scrollY / 900);
      const wave = Math.sin(window.scrollY * 0.012);
      const d1 = 4 + flow * (95 + wave * 14);
      const d2 = 2 + flow * (48 - wave * 10);
      const d3 = 5 + flow * (135 + wave * 18);
      const d4 = 2 + flow * (58 + wave * 12);
      const d5 = 4 + flow * (112 - wave * 15);
      const d6 = 3 + flow * (72 + wave * 10);

      paintPath.setAttribute(
        "d",
        `M0,0 L1440,0 L1440,${d6.toFixed(1)} ` +
          `C1320,${d6.toFixed(1)} 1260,${d5.toFixed(1)} 1180,${d5.toFixed(1)} ` +
          `C1090,${d5.toFixed(1)} 1040,${d4.toFixed(1)} 950,${d4.toFixed(1)} ` +
          `C860,${d4.toFixed(1)} 800,${d3.toFixed(1)} 710,${d3.toFixed(1)} ` +
          `C620,${d3.toFixed(1)} 560,${d2.toFixed(1)} 470,${d2.toFixed(1)} ` +
          `C380,${d2.toFixed(1)} 300,${d1.toFixed(1)} 210,${d1.toFixed(1)} ` +
          `C120,${d1.toFixed(1)} 60,${d2.toFixed(1)} 0,${d2.toFixed(1)} Z`
      );
    }
  };

  window.addEventListener("scroll", updateScrollEffects, { passive: true });
  updateScrollEffects();

  // Interactive Lanyard ID Card (drag & cursor tilt with spring physics + stretching strap)
  const lanyardRig = document.getElementById("lanyard-rig");
  const lanyardCard = document.getElementById("lanyard-card");
  const lanyardStrap = document.getElementById("lanyard-strap");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (lanyardRig && lanyardCard && !reducedMotion) {
    const baseStrapLen = 186;
    let targetX = 0, targetY = 0, targetRx = 0, targetRy = 0;
    let curX = 0, curY = 0, curRx = 0, curRy = 0;
    let velX = 0, velY = 0;
    let dragging = false, startX = 0, startY = 0;
    let rafId = null;

    const tick = () => {
      // Spring physics for smooth swing & snap-back
      const stiffness = dragging ? 0.28 : 0.11;
      const damping = dragging ? 0.7 : 0.82;

      velX = (velX + (targetX - curX) * stiffness) * damping;
      velY = (velY + (targetY - curY) * stiffness) * damping;
      curX += velX;
      curY += velY;
      curRx += (targetRx - curRx) * 0.14;
      curRy += (targetRy - curRy) * 0.14;

      const swingZ = Math.max(-14, Math.min(14, curX * 0.12 + velX * 0.25));
      lanyardRig.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0) rotateZ(${swingZ.toFixed(2)}deg) rotateX(${curRx.toFixed(2)}deg) rotateY(${curRy.toFixed(2)}deg)`;

      if (lanyardStrap) {
        const dy = Math.max(80, baseStrapLen + curY);
        const dist = Math.hypot(curX, dy);
        const angle = -Math.atan2(curX, dy) * (180 / Math.PI);
        const stretch = dist / baseStrapLen;
        lanyardStrap.style.transform = `translateX(-50%) rotate(${angle.toFixed(2)}deg) scaleY(${stretch.toFixed(4)})`;
      }

      const moving = Math.abs(velX) > 0.05 || Math.abs(velY) > 0.05 || Math.abs(targetX - curX) > 0.05 || Math.abs(targetY - curY) > 0.05 || Math.abs(targetRx - curRx) > 0.05 || Math.abs(targetRy - curRy) > 0.05;
      if (moving || dragging) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const wake = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    lanyardCard.addEventListener("pointerdown", (e) => {
      dragging = true;
      startX = e.clientX - targetX;
      startY = e.clientY - targetY;
      lanyardCard.classList.add("is-dragging");
      lanyardCard.setPointerCapture(e.pointerId);
      wake();
    });

    lanyardCard.addEventListener("pointermove", (e) => {
      if (dragging) {
        targetX = Math.max(-110, Math.min(110, e.clientX - startX));
        targetY = Math.max(-40, Math.min(110, e.clientY - startY));
        targetRy = targetX * 0.18;
        targetRx = -targetY * 0.15;
      } else {
        const rect = lanyardCard.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        targetRy = nx * 14;
        targetRx = -ny * 12;
        targetX = nx * 10;
      }
      wake();
    });

    const release = () => {
      dragging = false;
      lanyardCard.classList.remove("is-dragging");
      targetX = 0;
      targetY = 0;
      targetRx = 0;
      targetRy = 0;
      wake();
    };

    lanyardCard.addEventListener("pointerup", release);
    lanyardCard.addEventListener("pointercancel", release);
    lanyardCard.addEventListener("pointerleave", () => {
      if (!dragging) release();
    });
  }

  // Download / Print CV button
  const downloadCvBtn = document.getElementById("download-cv");
  downloadCvBtn?.addEventListener("click", () => {
    showToast("Membuka tampilan cetak / simpan PDF CV...");
    setTimeout(() => window.print(), 350);
  });

  // Project Detail Modal & GitHub placeholder buttons
  const projectModal = document.getElementById("project-modal");
  const modalClose = document.getElementById("modal-close");

  document.querySelectorAll(".project-detail-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!projectModal) return;
      document.getElementById("modal-tag").textContent = btn.dataset.tag || "";
      document.getElementById("modal-title").textContent = btn.dataset.title || "";
      document.getElementById("modal-problem").textContent = btn.dataset.problem || "";
      document.getElementById("modal-solution").textContent = btn.dataset.solution || "";
      document.getElementById("modal-impact").textContent = btn.dataset.impact || "";

      const mediaWrap = document.getElementById("modal-media");
      if (mediaWrap) {
        mediaWrap.innerHTML = "";
        const videos = (btn.dataset.videos || "").split(",").filter(Boolean);
        projectModal.classList.toggle("is-theater", videos.length > 0);

        if (videos.length) {
          mediaWrap.classList.add("has-videos");

          const screen = document.createElement("div");
          screen.className = "theater-screen";
          const player = document.createElement("video");
          player.controls = true;
          player.playsInline = true;
          player.preload = "metadata";
          screen.appendChild(player);

          const playlist = document.createElement("div");
          playlist.className = "theater-playlist";

          const setActiveVideo = (idx) => {
            const [src] = videos[idx].split("|");
            player.src = src;
            playlist.querySelectorAll(".playlist-btn").forEach((b, i) => {
              b.classList.toggle("active", i === idx);
            });
          };

          videos.forEach((entry, idx) => {
            const [, label] = entry.split("|");
            const itemBtn = document.createElement("button");
            itemBtn.type = "button";
            itemBtn.className = "playlist-btn";
            itemBtn.innerHTML = `<small>Video 0${idx + 1}</small><span>${label || "Hasil Video AI"}</span>`;
            itemBtn.addEventListener("click", () => {
              setActiveVideo(idx);
              player.play().catch(() => {});
            });
            playlist.appendChild(itemBtn);
          });

          setActiveVideo(0);
          mediaWrap.append(screen, playlist);
        } else {
          mediaWrap.classList.remove("has-videos");
          mediaWrap.innerHTML = "<span>Area preview gambar / video proyek (siap diisi aset nanti)</span>";
        }
      }

      const toolsWrap = document.getElementById("modal-tools");
      if (toolsWrap) {
        toolsWrap.innerHTML = "";
        (btn.dataset.tools || "").split(",").forEach((t) => {
          const span = document.createElement("span");
          span.textContent = t.trim();
          toolsWrap.appendChild(span);
        });
      }
      projectModal.showModal();
    });
  });

  modalClose?.addEventListener("click", () => {
    document.getElementById("modal-media")?.querySelectorAll("video").forEach((v) => v.pause());
    projectModal?.close();
  });
  projectModal?.addEventListener("click", (e) => {
    if (e.target === projectModal) {
      document.getElementById("modal-media")?.querySelectorAll("video").forEach((v) => v.pause());
      projectModal.close();
    }
  });

  document.querySelectorAll(".repo-link").forEach((btn) => {
    btn.addEventListener("click", () => {
      showToast(`Tautan GitHub "${btn.dataset.project}" siap diisi URL.`);
    });
  });

  // WhatsApp Service Inquiry Form
  const waForm = document.getElementById("wa-order-form");
  waForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("wa-name")?.value.trim() || "";
    const service = document.getElementById("wa-service")?.value || "";
    const notes = document.getElementById("wa-notes")?.value.trim() || "";

    const message = `Halo Sandi, saya ${name}. Saya tertarik berdiskusi mengenai ${service}.\n\nDetail: ${notes}`;
    const waUrl = `https://wa.me/6282125663369?text=${encodeURIComponent(message)}`;
    showToast("Membuka WhatsApp dengan pesan terformat...");
    window.open(waUrl, "_blank", "noopener,noreferrer");
  });

  // Showcase Gallery Lightbox (Split View: Full Card on Left + Polaroid Album on Right)
  const mediaCards = Array.from(document.querySelectorAll(".showcase-gallery .gallery-card"));
  const lightbox = document.getElementById("media-lightbox");
  const lbLayout = document.getElementById("lb-layout");
  const lbStage = document.getElementById("lb-stage");
  const lbFull = document.getElementById("lb-full");
  const lbBack = document.getElementById("lb-back");
  const lbBadge = document.getElementById("lb-badge");
  const lbTitle = document.getElementById("lb-title");
  const lbDesc = document.getElementById("lb-desc");

  const showAlbumGrid = () => {
    if (!lbStage || !lbFull || !lbBack) return;
    lbFull.innerHTML = "";
    lbFull.hidden = true;
    lbBack.hidden = true;
    lbLayout?.classList.remove("is-split");
    lightbox?.classList.remove("has-preview");
    lbStage.querySelectorAll(".lb-polaroid.is-selected").forEach((el) => el.classList.remove("is-selected"));
  };

  const showFullItem = (item, title, polaroidEl) => {
    if (!lbStage || !lbFull || !lbBack) return;
    lbFull.hidden = false;
    lbBack.hidden = false;
    lbLayout?.classList.add("is-split");
    lightbox?.classList.add("has-preview");
    lbStage.querySelectorAll(".lb-polaroid.is-selected").forEach((el) => el.classList.remove("is-selected"));
    polaroidEl?.classList.add("is-selected");
    lbFull.innerHTML = "";

    if (item.type === "video") {
      const vid = document.createElement("video");
      vid.src = item.src;
      vid.controls = true;
      vid.autoplay = true;
      vid.playsInline = true;
      lbFull.appendChild(vid);
    } else {
      const img = document.createElement("img");
      img.src = item.src;
      img.alt = `${title} - ${item.caption}`;
      lbFull.appendChild(img);
    }

    const cap = document.createElement("span");
    cap.className = "lb-full-caption";
    cap.textContent = item.caption;
    lbFull.appendChild(cap);

    const modalCard = lightbox?.querySelector(".modal-card");
    if (modalCard) modalCard.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openLightboxForCard = (card) => {
    if (!lightbox || !lbStage) return;
    const album = (card.dataset.album || "")
      .split(",")
      .filter(Boolean)
      .map((entry, idx) => {
        const colonIdx = entry.indexOf(":");
        const type = entry.slice(0, colonIdx);
        const rest = entry.slice(colonIdx + 1);
        const pipeIdx = rest.indexOf("|");
        const src = pipeIdx >= 0 ? rest.slice(0, pipeIdx) : rest;
        const caption = pipeIdx >= 0 ? rest.slice(pipeIdx + 1) : `Dokumentasi ${idx + 1}`;
        return { type, src, caption };
      });

    lbBadge.textContent = card.dataset.mediaBadge || "";
    lbTitle.textContent = card.dataset.mediaTitle || "";
    lbDesc.textContent = card.dataset.mediaDesc || "";
    lbStage.innerHTML = "";
    lbStage.classList.toggle("is-single", album.length <= 1);
    showAlbumGrid();

    album.forEach((item) => {
      const polaroid = document.createElement("div");
      polaroid.className = "lb-polaroid";

      const mediaWrap = document.createElement("div");
      mediaWrap.className = "lb-media-wrap";

      if (item.type === "video") {
        const vid = document.createElement("video");
        vid.src = item.src;
        vid.muted = true;
        vid.loop = true;
        vid.autoplay = true;
        vid.playsInline = true;
        mediaWrap.appendChild(vid);
      } else {
        const img = document.createElement("img");
        img.src = item.src;
        img.alt = item.caption;
        mediaWrap.appendChild(img);
      }

      const foot = document.createElement("div");
      foot.className = "lb-polaroid-foot";

      const cap = document.createElement("span");
      cap.className = "lb-polaroid-caption";
      cap.textContent = item.caption;

      const viewBtn = document.createElement("button");
      viewBtn.type = "button";
      viewBtn.className = "lb-view-btn";
      viewBtn.textContent = "Lihat Utuh";
      viewBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        showFullItem(item, card.dataset.mediaTitle || "", polaroid);
      });

      mediaWrap.addEventListener("click", () => showFullItem(item, card.dataset.mediaTitle || "", polaroid));
      foot.append(cap, viewBtn);
      polaroid.append(mediaWrap, foot);
      lbStage.appendChild(polaroid);
    });

    if (!lightbox.open) lightbox.showModal();
  };

  lbBack?.addEventListener("click", showAlbumGrid);

  mediaCards.forEach((card) => {
    card.addEventListener("click", () => openLightboxForCard(card));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightboxForCard(card);
      }
    });
  });

  document.getElementById("lb-close")?.addEventListener("click", () => {
    showAlbumGrid();
    lbStage.innerHTML = "";
    lightbox?.close();
  });
  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) {
      showAlbumGrid();
      lbStage.innerHTML = "";
      lightbox.close();
    }
  });

  // Simple FAQ Chatbot Demo
  const chatMessages = document.getElementById("chat-messages");
  const chatForm = document.getElementById("chat-form");
  const chatInput = document.getElementById("chat-input");

  const getBotReply = (text) => {
    const q = text.toLowerCase();
    if (q.includes("ai") || q.includes("generative") || q.includes("prompt") || q.includes("konten")) {
      return "Sandi berpengalaman mengoperasikan tools Generative AI untuk konten digital dan bisnis melalui magang di Punya Skill Academy serta pelatihan Smart IT Creative Skill di BBPVP Bandung.";
    }
    if (q.includes("bnsp") || q.includes("sertifikat") || q.includes("sertifikasi")) {
      return "Sandi memiliki sertifikasi BNSP Pengembangan Web Pratama (Junior Web Developer), BNSP Pengoperasian Tools Generative AI (dalam proses penerbitan), serta SPW Microsoft Office (Grade B) dan General English Basic (Grade A).";
    }
    if (q.includes("web") || q.includes("frontend") || q.includes("ui") || q.includes("ux") || q.includes("keahlian") || q.includes("skill")) {
      return "Keahlian utama Sandi mencakup Generative AI, HTML, CSS, JavaScript, desain UI/UX (Figma & Canva), serta layanan pelanggan dan dasar marketing.";
    }
    if (q.includes("kontak") || q.includes("hubungi") || q.includes("jasa") || q.includes("wa") || q.includes("email")) {
      return "Anda dapat menghubungi Sandi lewat email sandymuhamad559@gmail.com atau WhatsApp +62 821-2566-3369 di bagian Kontak di bawah.";
    }
    return "Terima kasih! Anda bisa menanyakan tentang keahlian Frontend/UI-UX, pengalaman Generative AI, sertifikasi BNSP, atau cara menghubungi Sandi.";
  };

  const appendChat = (text, sender) => {
    if (!chatMessages) return;
    const div = document.createElement("div");
    div.className = `msg ${sender === "user" ? "msg-user" : "msg-bot"}`;
    div.textContent = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  };

  const askBot = (question) => {
    const clean = question.trim();
    if (!clean) return;
    appendChat(clean, "user");
    setTimeout(() => appendChat(getBotReply(clean), "bot"), 220);
  };

  chatForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!chatInput) return;
    askBot(chatInput.value);
    chatInput.value = "";
  });

  document.querySelectorAll(".chip-btn").forEach((chip) => {
    chip.addEventListener("click", () => askBot(chip.dataset.q || chip.textContent));
  });

  // Cursor glow tracking (3D canvas & 3D robot handled in scene3d.js)
  const cursorGlow = document.getElementById("cursor-glow");
  window.addEventListener("pointermove", (e) => {
    if (cursorGlow) {
      cursorGlow.style.setProperty("--cx", `${e.clientX}px`);
      cursorGlow.style.setProperty("--cy", `${e.clientY}px`);
    }
  }, { passive: true });

  // Footer year
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
