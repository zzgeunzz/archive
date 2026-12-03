(function () {
  "use strict";

  const $ = (sel) => document.querySelector(sel);

  const landing = $("#landing");
  const galleryView = $("#galleryView");
  const grid = $("#grid");
  const tripNav = $("#tripNav");
  const tripDesc = $("#tripDesc");
  const emptyMsg = $("#empty");
  const lb = {
    root: $("#lightbox"),
    stage: $("#lbStage"),
    wrap: $("#lbWrap"),
    img: $("#lbImg"),
    thumbs: $("#lbThumbs"),
    count: $("#lbCount"),
    title: $("#lbTitle"),
    meta: $("#lbMeta"),
    comment: $("#lbComment"),
    jpg: $("#lbJpg"),
    raw: $("#lbRaw"),
  };

  /* file(1장) 또는 files(여러 장) 어느 쪽으로 써도 같은 형태로 정리 */
  const ENTRIES = PHOTOS.map((p) => {
    const files = Array.isArray(p.files) && p.files.length ? p.files : p.file ? [p.file] : [];
    return Object.assign({}, p, { files: files });
  }).filter((p) => p.files.length > 0);

  let currentTrip = "all";
  let visible = []; // 지금 보이는 칸들
  let flat = [];    // 크게 볼 때 넘길 사진 순서 [{e: 칸 번호, s: 칸 안의 사진 번호}]
  let pos = 0;      // flat 안의 현재 위치

  /* ---------- 공통 도우미 ---------- */
  function fmtDate(d) {
    return d ? d.replace(/-/g, ".") : "";
  }
  function metaText(p) {
    return [fmtDate(p.date), p.place].filter(Boolean).join("  ·  ");
  }
  function fileName(path) {
    return path.split("/").pop();
  }
  function makePlaceholder(path) {
    const div = document.createElement("div");
    div.className = "placeholder";
    div.textContent = fileName(path) + " 파일을 photos 폴더에 넣어주세요";
    return div;
  }
  function rawFor(p, s) {
    if (Array.isArray(p.raw)) return p.raw[s] || "";
    return p.files.length === 1 ? p.raw || "" : "";
  }

  /* ---------- 상단 ---------- */
  document.title = SITE.title;
  $("#siteTitle").textContent = SITE.title;
  $("#siteSubtitle").textContent = SITE.subtitle || "";
  $("#siteFooter").textContent = SITE.footer || "";

  /* ---------- 첫 화면: 대표 사진 ---------- */
  function setupLanding() {
    const mainImg = $("#mainImg");
    const mainBtn = $("#mainBtn");
    const src = SITE.mainPhoto || "";

    if (src) {
      mainImg.src = src;
      mainImg.alt = SITE.title || "";
      mainImg.addEventListener("error", () => {
        mainBtn.replaceChildren(makePlaceholder(src));
      });
    } else {
      mainBtn.replaceChildren(makePlaceholder("대표 사진"));
    }
    mainBtn.addEventListener("click", () => { location.hash = "gallery"; });
  }

  /* ---------- 여행 선택 칩 ---------- */
  function renderChips() {
    tripNav.innerHTML = "";
    const items = [{ id: "all", name: "전체" }].concat(TRIPS);
    items.forEach((t) => {
      const b = document.createElement("button");
      b.className = "chip" + (t.id === currentTrip ? " active" : "");
      b.textContent = t.name;
      b.addEventListener("click", () => {
        currentTrip = t.id;
        renderChips();
        renderGrid();
      });
      tripNav.appendChild(b);
    });
  }

  /* ---------- 갤러리 ---------- */
  function renderGrid() {
    visible = ENTRIES.filter((p) => currentTrip === "all" || p.trip === currentTrip);

    flat = [];
    visible.forEach((p, e) => p.files.forEach((_, s) => flat.push({ e: e, s: s })));

    const trip = TRIPS.find((t) => t.id === currentTrip);
    tripDesc.textContent = trip
      ? [trip.date, trip.place].filter(Boolean).join(" · ") +
        (trip.description ? "  —  " + trip.description : "")
      : "";

    grid.innerHTML = "";
    emptyMsg.hidden = visible.length > 0;

    visible.forEach((p, i) => {
      const cover = p.files[0];
      const card = document.createElement("button");
      card.className = "card";
      card.setAttribute("aria-label", p.title || fileName(cover));

      const img = document.createElement("img");
      img.src = cover;
      img.alt = p.title || "";
      img.loading = "lazy";
      img.addEventListener("error", () => img.replaceWith(makePlaceholder(cover)));
      card.appendChild(img);

      const cap = document.createElement("span");
      cap.className = "cap";
      cap.textContent = p.title || metaText(p);
      card.appendChild(cap);

      if (p.files.length > 1) {
        const badge = document.createElement("span");
        badge.className = "multi";
        badge.textContent = "+" + (p.files.length - 1);
        badge.title = "사진 " + p.files.length + "장";
        card.appendChild(badge);
      }

      if (p.comment) {
        const dot = document.createElement("span");
        dot.className = "has-comment";
        card.appendChild(dot);
      }

      card.addEventListener("click", () => openLightbox(i));
      grid.appendChild(card);
    });
  }

  /* ---------- 화면 전환: 주소 끝이 #gallery 면 갤러리, 아니면 첫 화면 ---------- */
  function route() {
    closeLightbox();
    const inGallery = location.hash === "#gallery";
    landing.hidden = inGallery;
    galleryView.hidden = !inGallery;
    if (inGallery) {
      renderChips();
      renderGrid();
    }
    window.scrollTo(0, 0);
  }

  $("#backBtn").addEventListener("click", () => { location.hash = ""; });
  $("#siteTitle").addEventListener("click", () => { location.hash = ""; });
  window.addEventListener("hashchange", route);

  /* ---------- 크게 보기 ---------- */
  function showPhoto() {
    const cur = flat[pos];
    if (!cur) return;
    const p = visible[cur.e];
    const file = p.files[cur.s];

    const oldPh = lb.wrap.querySelector(".placeholder");
    if (oldPh) oldPh.remove();
    lb.img.style.display = "";
    lb.img.onerror = () => {
      lb.img.style.display = "none";
      lb.wrap.appendChild(makePlaceholder(file));
    };
    lb.img.src = file;
    lb.img.alt = p.title || "";

    // 여러 장 묶음이면 아래에 작은 사진들(섬네일)을 보여줌
    lb.thumbs.innerHTML = "";
    if (p.files.length > 1) {
      const base = pos - cur.s;
      p.files.forEach((f, k) => {
        const b = document.createElement("button");
        b.className = "thumb" + (k === cur.s ? " active" : "");
        b.setAttribute("aria-label", k + 1 + "번째 사진");
        const t = document.createElement("img");
        t.src = f;
        t.alt = "";
        b.appendChild(t);
        b.addEventListener("click", () => {
          pos = base + k;
          showPhoto();
        });
        lb.thumbs.appendChild(b);
      });
    }

    lb.count.textContent =
      cur.e + 1 + " / " + visible.length +
      (p.files.length > 1 ? "  ·  사진 " + (cur.s + 1) + "/" + p.files.length : "");
    lb.title.textContent = p.title || "";
    lb.meta.textContent = metaText(p);
    lb.comment.textContent = p.comment || "";

    lb.jpg.href = file;
    lb.jpg.setAttribute("download", fileName(file));

    const raw = rawFor(p, cur.s);
    if (raw) {
      lb.raw.href = raw;
      lb.raw.hidden = false;
    } else {
      lb.raw.hidden = true;
    }
  }

  function openLightbox(entryIndex) {
    pos = Math.max(0, flat.findIndex((f) => f.e === entryIndex));
    lb.root.hidden = false;
    document.body.style.overflow = "hidden";
    showPhoto();
  }
  function closeLightbox() {
    lb.root.hidden = true;
    document.body.style.overflow = "";
  }
  function step(d) {
    if (!flat.length) return;
    pos = (pos + d + flat.length) % flat.length;
    showPhoto();
  }

  $("#lbClose").addEventListener("click", closeLightbox);
  $("#lbPrev").addEventListener("click", () => step(-1));
  $("#lbNext").addEventListener("click", () => step(1));

  lb.root.addEventListener("click", (e) => {
    if (e.target === lb.root || e.target === lb.stage || e.target === lb.wrap) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (lb.root.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  // 휴대폰에서 좌우로 밀어서 넘기기
  let touchX = null;
  lb.root.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  lb.root.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 60) step(dx > 0 ? -1 : 1);
    touchX = null;
  });

  /* ---------- 시작 ---------- */
  setupLanding();
  route();
})();
