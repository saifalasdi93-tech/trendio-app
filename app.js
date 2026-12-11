(() => {
  const STORAGE_KEY = "trendio_prototype_state_v1";

  const defaultPlaces = [
    { id: 0, name: "ملعب الشعب الدولي - بغداد", lat: 33.3247, lng: 44.4369, category: "رياضة" },
    { id: 1, name: "شارع المتنبي - بغداد", lat: 33.3406, lng: 44.3886, category: "ثقافة وتراث" },
    { id: 2, name: "برج بغداد - المأمون", lat: 33.3118, lng: 44.3547, category: "معلم سياحي" },
    { id: 3, name: "كورنيش أبو نؤاس - بغداد", lat: 33.3189, lng: 44.4114, category: "ترفيه" },
  ];

  const defaultPosts = [
    {
      id: 101,
      author: "علي البغدادي",
      handle: "@ali_baghdad",
      avatar: "ع",
      placeId: 0,
      placeName: "ملعب الشعب الدولي - بغداد",
      lat: 33.3247,
      lng: 44.4369,
      mediaType: "text",
      mediaUrl: "",
      caption: "أجواء المباراة اليوم في ملعب الشعب لا توصف! تركت هذا الأثر لكل من يزور الملعب بعدي ⚽🔥",
      privacy: "public",
      commentsPolicy: "everyone",
      isMapTrace: true,
      likes: 42,
      liked: false,
      time: "منذ 25 دقيقة",
      comments: [{ user: "نور", text: "فعلاً الأجواء خيالية اليوم!" }],
    },
    {
      id: 102,
      author: "مريم الكاظمي",
      handle: "@maryam_art",
      avatar: "م",
      placeId: 1,
      placeName: "شارع المتنبي - بغداد",
      lat: 33.3406,
      lng: 44.3886,
      mediaType: "text",
      mediaUrl: "",
      caption: "قهوة الصباح وسط الكتب في شارع المتنبي.. هنا تبقى الذكريات حية 📚☕",
      privacy: "public",
      commentsPolicy: "everyone",
      isMapTrace: true,
      likes: 67,
      liked: true,
      time: "منذ ساعتين",
      comments: [],
    },
    {
      id: 103,
      author: "سيف الأسدي",
      handle: "@saif_trendio",
      avatar: "س",
      placeId: 2,
      placeName: "برج بغداد - المأمون",
      lat: 33.3118,
      lng: 44.3547,
      mediaType: "text",
      mediaUrl: "",
      caption: "إطلالة بغداد ليلاً من برج بغداد 🟡⚫ أثر رقمي يبقى في المكان.",
      privacy: "public",
      commentsPolicy: "everyone",
      isMapTrace: true,
      likes: 91,
      liked: false,
      time: "أمس",
      comments: [],
    },
  ];

  const defaultStories = [
    { id: 1, name: "أثرك", avatar: "+", place: "إضافة قصة أو أثر", text: "افتح الكاميرا لترك أثر جديد في موقعك الحالي 📍" },
    { id: 2, name: "علي", avatar: "ع", place: "ملعب الشعب", text: "مباشر من مدرجات ملعب الشعب الدولي ⚽" },
    { id: 3, name: "مريم", avatar: "م", place: "شارع المتنبي", text: "جولة صباحية بين المكتبات 📚" },
    { id: 4, name: "حسين", avatar: "ح", place: "أبو نؤاس", text: "غروب دجلة بلون TRENDIO الأصفر 🌅" },
    { id: 5, name: "زهراء", avatar: "ز", place: "المنصور", text: "تجربة ميزة ترك الأثر في المكان ✨" },
  ];

  const defaultAccounts = [
    { handle: "@ali_baghdad", name: "علي البغدادي", bio: "مصور رياضي • 14 أثر على TRENDIO MAP", following: true },
    { handle: "@maryam_art", name: "مريم الكاظمي", bio: "فنون وثقافة في بغداد • 22 أثر", following: false },
    { handle: "@hussein_tech", name: "حسين التقني", bio: "مستكشف الأماكن والمعالم", following: false },
  ];

  const defaultChats = [
    {
      id: "c1",
      name: "علي البغدادي",
      handle: "@ali_baghdad",
      messages: [
        { from: "them", text: "هلا سيف! شفت أثرك الجديد على خريطة TRENDIO 👌" },
        { from: "me", text: "أهلاً علي، فكرة بقاء الأثر بالمكان رهيبة!" },
      ],
    },
    {
      id: "c2",
      name: "مريم الكاظمي",
      handle: "@maryam_art",
      messages: [{ from: "them", text: "نلتقي بشارع المتنبي الجمعة ونترك أثر مشترك؟" }],
    },
  ];

  let state = loadState();
  let mapInstance = null;
  let mapMarkersLayer = null;
  let userLocation = { lat: 33.3152, lng: 44.3661, label: "موقعي الحالي (بغداد)" };
  let selectedPlaceForModal = null;

  // Camera state
  let cameraStream = null;
  let facingMode = "environment";
  let captureMode = "photo";
  let mediaRecorder = null;
  let recordedChunks = [];
  let recordTimerInterval = null;
  let recordSeconds = 0;
  let pendingMedia = { type: "text", url: "" };

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
    return {
      places: defaultPlaces,
      posts: defaultPosts,
      accounts: defaultAccounts,
      chats: defaultChats,
      settings: {
        shareLocation: true,
        allowTraceComments: true,
      },
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      showToast("تم الحفظ في الجلسة (مساحة التخزين ممتلئة)");
    }
  }

  function showToast(msg) {
    const toast = document.getElementById("toast");
    toast.textContent = msg;
    toast.classList.remove("hidden");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.add("hidden"), 2500);
  }

  // Navigation
  function switchView(viewId) {
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    document.querySelectorAll(".nav-item").forEach((n) => n.classList.remove("active"));

    const targetView = document.getElementById(viewId);
    if (targetView) targetView.classList.add("active");

    const navBtn = document.querySelector(`.nav-item[data-target="${viewId}"]`);
    if (navBtn) navBtn.classList.add("active");

    if (viewId === "view-camera") {
      startCamera();
    } else {
      stopCamera();
    }

    if (viewId === "view-explore") {
      initOrRefreshMap();
    }
  }

  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.target));
  });

  document.getElementById("openMapQuickBtn").addEventListener("click", () => {
    switchView("view-explore");
    activateExploreSubtab("map-panel");
  });

  document.getElementById("heroOpenMapBtn").addEventListener("click", () => {
    switchView("view-explore");
    activateExploreSubtab("map-panel");
  });

  // Stories
  function renderStories() {
    const strip = document.getElementById("storiesStrip");
    strip.innerHTML = defaultStories
      .map(
        (s) => `
      <div class="story-item" data-story-id="${s.id}">
        <div class="story-ring"><div class="story-avatar">${s.avatar}</div></div>
        <span>${s.name}</span>
      </div>`
      )
      .join("");

    strip.querySelectorAll(".story-item").forEach((el) => {
      el.addEventListener("click", () => {
        const id = Number(el.dataset.storyId);
        if (id === 1) {
          switchView("view-camera");
          return;
        }
        const story = defaultStories.find((x) => x.id === id);
        if (!story) return;
        document.getElementById("storyUserTitle").textContent = `${story.name} • ${story.place}`;
        document.getElementById("storyBody").innerHTML = `
          <div style="font-size:3rem;">📍</div>
          <h3 style="color:var(--yellow);">${story.place}</h3>
          <p style="font-size:1.05rem;line-height:1.6;">${story.text}</p>
        `;
        document.getElementById("storyModal").classList.remove("hidden");
      });
    });
  }

  document.getElementById("closeStoryModal").addEventListener("click", () => {
    document.getElementById("storyModal").classList.add("hidden");
  });

  // Render Posts & Traces
  function createPostHTML(post) {
    const privacyMap = { public: "🌐 عام", friends: "👥 الأصدقاء", only_me: "🔒 أنا فقط" };
    let mediaBlock = "";
    if (post.mediaType === "image" && post.mediaUrl) {
      mediaBlock = `<div class="post-media"><img src="${post.mediaUrl}" alt="أثر TRENDIO" /></div>`;
    } else if (post.mediaType === "video" && post.mediaUrl) {
      mediaBlock = `<div class="post-media"><video src="${post.mediaUrl}" controls playsinline></video></div>`;
    } else {
      mediaBlock = `<div class="text-trace-visual">📍 أثر في ${post.placeName}<br><small style="color:#ccc;font-weight:500;">${post.caption}</small></div>`;
    }

    const commentsHtml = post.comments
      .map((c) => `<div class="comment-line"><strong>${c.user}:</strong> ${c.text}</div>`)
      .join("");

    return `
      <article class="post-card" data-post-id="${post.id}">
        <div class="post-header">
          <div class="post-author">
            <div class="mini-avatar">${post.avatar}</div>
            <div>
              <strong>${post.author}</strong>
              <small>${post.handle} • ${post.time} • ${privacyMap[post.privacy] || "🌐 عام"}</small>
            </div>
          </div>
          <button class="place-badge" data-place-id="${post.placeId}">📍 ${post.placeName}</button>
        </div>
        ${mediaBlock}
        ${post.mediaType !== "text" ? `<p class="post-caption">${post.caption}</p>` : ""}
        <div class="post-actions">
          <button class="action-pill like-btn ${post.liked ? "liked" : ""}">⚡ ${post.likes}</button>
          <button class="action-pill toggle-comments-btn">💬 ${post.comments.length}</button>
          <button class="action-pill share-post-btn">↗ مشاركة</button>
        </div>
        <div class="comments-drawer hidden">
          ${commentsHtml || '<div class="comment-line" style="color:#888;">لا توجد تعليقات بعد.</div>'}
          ${
            post.commentsPolicy === "off"
              ? '<small style="color:#888;">التعليقات مغلقة على هذا الأثر.</small>'
              : `<form class="comment-form">
                  <input type="text" placeholder="أضف تعليقاً على الأثر..." required />
                  <button type="submit" class="btn-yellow" style="padding:6px 10px;font-size:0.76rem;">نشر</button>
                </form>`
          }
        </div>
      </article>
    `;
  }

  function bindPostInteractions(container) {
    container.querySelectorAll(".post-card").forEach((card) => {
      const postId = Number(card.dataset.postId);
      const post = state.posts.find((p) => p.id === postId);
      if (!post) return;

      card.querySelector(".like-btn").addEventListener("click", () => {
        post.liked = !post.liked;
        post.likes += post.liked ? 1 : -1;
        saveState();
        renderAllFeeds();
      });

      card.querySelector(".toggle-comments-btn").addEventListener("click", () => {
        card.querySelector(".comments-drawer").classList.toggle("hidden");
      });

      card.querySelector(".share-post-btn").addEventListener("click", () => {
        showToast(`تم نسخ رابط الأثر في ${post.placeName}`);
      });

      const placeBtn = card.querySelector(".place-badge");
      if (placeBtn) {
        placeBtn.addEventListener("click", () => openPlaceModal(Number(placeBtn.dataset.placeId)));
      }

      const cForm = card.querySelector(".comment-form");
      if (cForm) {
        cForm.addEventListener("submit", (e) => {
          e.preventDefault();
          const input = cForm.querySelector("input");
          if (!input.value.trim()) return;
          post.comments.push({ user: "سيف الأسدي", text: input.value.trim() });
          saveState();
          renderAllFeeds();
          showToast("تم إضافة تعليقك ✓");
        });
      }
    });
  }

  function renderAllFeeds() {
    const homeFeed = document.getElementById("homeFeedList");
    homeFeed.innerHTML = state.posts.map(createPostHTML).join("");
    bindPostInteractions(homeFeed);

    renderProfileLists();
    renderVideosReels();
  }

  // TRENDIO MAP
  function activateExploreSubtab(panelId) {
    document.querySelectorAll(".subtab").forEach((b) => b.classList.toggle("active", b.dataset.subtab === panelId));
    document.querySelectorAll(".subpanel").forEach((p) => p.classList.toggle("active", p.id === panelId));
    if (panelId === "map-panel") initOrRefreshMap();
  }

  document.querySelectorAll(".subtab").forEach((btn) => {
    btn.addEventListener("click", () => activateExploreSubtab(btn.dataset.subtab));
  });

  function initOrRefreshMap() {
    if (typeof L === "undefined") {
      document.getElementById("trendioMap").innerHTML =
        '<div style="padding:20px;text-align:center;color:#aaa;">تعذر تحميل الخريطة التفاعلية — تأكد من الاتصال بالإنترنت.</div>';
      return;
    }

    if (!mapInstance) {
      mapInstance = L.map("trendioMap", { zoomControl: false }).setView([33.3247, 44.415], 12);
      L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
        attribution: "&copy; OpenStreetMap",
        maxZoom: 19,
      }).addTo(mapInstance);
      mapMarkersLayer = L.layerGroup().addTo(mapInstance);
    }

    setTimeout(() => mapInstance.invalidateSize(), 150);
    renderMapPins();
  }

  function renderMapPins() {
    if (!mapMarkersLayer) return;
    mapMarkersLayer.clearLayers();

    state.places.forEach((place) => {
      const count = state.posts.filter((p) => p.placeId === place.id && p.isMapTrace).length;
      const pinIcon = L.divIcon({
        className: "",
        html: `<div class="trendio-pin">📍 ${place.name.split("-")[0].trim()} (${count})</div>`,
        iconSize: [145, 30],
        iconAnchor: [72, 15],
      });

      const marker = L.marker([place.lat, place.lng], { icon: pinIcon }).addTo(mapMarkersLayer);
      marker.on("click", () => openPlaceModal(place.id));
    });
  }

  function openPlaceModal(placeId) {
    const place = state.places.find((p) => p.id === placeId) || state.places[0];
    selectedPlaceForModal = place;

    document.getElementById("placeModalTitle").textContent = `📍 ${place.name}`;
    const traces = state.posts.filter((p) => p.placeId === place.id && p.isMapTrace);
    document.getElementById("placeModalSubtitle").textContent = `${traces.length} أثر رقمي باقٍ في هذا المكان`;

    const listEl = document.getElementById("placeTracesList");
    listEl.innerHTML = traces.length
      ? traces.map(createPostHTML).join("")
      : '<p class="muted-p">لا توجد آثار منشورة هنا بعد. كن أول من يترك أثراً!</p>';
    bindPostInteractions(listEl);

    document.getElementById("placeTracesModal").classList.remove("hidden");
  }

  document.getElementById("closePlaceTracesModal").addEventListener("click", () => {
    document.getElementById("placeTracesModal").classList.add("hidden");
  });

  document.getElementById("addTraceToThisPlaceBtn").addEventListener("click", () => {
    document.getElementById("placeTracesModal").classList.add("hidden");
    openPublishModal({ type: "text", url: "" }, selectedPlaceForModal ? String(selectedPlaceForModal.id) : "0");
  });

  document.getElementById("locateUserBtn").addEventListener("click", () => {
    if (!state.settings.shareLocation) {
      showToast("مشاركة الموقع معطلة من الإعدادات");
      return;
    }
    if (!navigator.geolocation) {
      showToast("المتصفح لا يدعم تحديد الموقع");
      return;
    }
    showToast("جاري تحديد موقعك...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        userLocation = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: "موقعي الحالي (GPS)",
        };
        if (mapInstance) {
          mapInstance.setView([userLocation.lat, userLocation.lng], 15);
          L.circleMarker([userLocation.lat, userLocation.lng], {
            radius: 9,
            color: "#FFD60A",
            fillColor: "#FFD60A",
            fillOpacity: 0.9,
          })
            .addTo(mapMarkersLayer)
            .bindPopup("موقعك الحالي على TRENDIO")
            .openPopup();
        }
        showToast("تم تحديد موقعك الفعلي ✓");
      },
      () => showToast("اسمح بصلاحية الموقع في Safari لتحديد موقعك")
    );
  });

  document.getElementById("locationSharingToggle").addEventListener("change", (e) => {
    state.settings.shareLocation = e.target.checked;
    saveState();
    showToast(e.target.checked ? "تم تفعيل مشاركة الموقع" : "تم تعطيل مشاركة الموقع");
  });

  document.getElementById("dropTraceModalBtn").addEventListener("click", () => {
    openPublishModal({ type: "text", url: "" }, "current");
  });

  // Explore Accounts & Places + Search
  function renderExploreLists(filter = "") {
    const q = filter.trim().toLowerCase();
    const accList = document.getElementById("accountsList");
    accList.innerHTML = state.accounts
      .filter((a) => !q || a.name.toLowerCase().includes(q) || a.handle.toLowerCase().includes(q))
      .map(
        (acc, idx) => `
        <div class="post-card" style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <div>
            <strong>${acc.name}</strong>
            <div style="font-size:0.76rem;color:var(--yellow);">${acc.handle}</div>
            <small style="color:var(--text-gray);">${acc.bio}</small>
          </div>
          <button class="${acc.following ? "btn-dark" : "btn-yellow"} follow-acc-btn" data-idx="${idx}">
            ${acc.following ? "متابَع ✓" : "متابعة"}
          </button>
        </div>`
      )
      .join("");

    accList.querySelectorAll(".follow-acc-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.idx);
        state.accounts[i].following = !state.accounts[i].following;
        saveState();
        renderExploreLists(filter);
      });
    });

    const placesList = document.getElementById("placesList");
    placesList.innerHTML = state.places
      .filter((p) => !q || p.name.toLowerCase().includes(q))
      .map((p) => {
        const cnt = state.posts.filter((post) => post.placeId === p.id && post.isMapTrace).length;
        return `
        <div class="post-card" style="display:flex;align-items:center;justify-content:space-between;">
          <div>
            <strong>📍 ${p.name}</strong>
            <div style="font-size:0.76rem;color:var(--text-gray);">${p.category} • ${cnt} أثر</div>
          </div>
          <button class="btn-yellow open-place-card-btn" data-id="${p.id}">عرض الآثار</button>
        </div>`;
      })
      .join("");

    placesList.querySelectorAll(".open-place-card-btn").forEach((btn) => {
      btn.addEventListener("click", () => openPlaceModal(Number(btn.dataset.id)));
    });
  }

  document.getElementById("exploreSearchInput").addEventListener("input", (e) => {
    renderExploreLists(e.target.value);
  });

  // Camera System
  async function startCamera() {
    const videoEl = document.getElementById("cameraStream");
    const fallbackEl = document.getElementById("camFallback");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      fallbackEl.classList.remove("hidden");
      return;
    }

    stopCamera();
    fallbackEl.classList.add("hidden");

    try {
      cameraStream = await navigator.mediaDevices.getUserMedia({
        audio: captureMode === "video",
        video: { facingMode: { ideal: facingMode } },
      });
      videoEl.srcObject = cameraStream;
      videoEl.classList.toggle("mirrored", facingMode === "user");
      document.getElementById("camStatusBadge").textContent =
        facingMode === "environment" ? "الكاميرا الخلفية" : "الكاميرا الأمامية";
      await videoEl.play();
    } catch (err) {
      fallbackEl.classList.remove("hidden");
    }
  }

  function stopCamera() {
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      cameraStream = null;
    }
  }

  document.getElementById("retryCamBtn").addEventListener("click", startCamera);

  document.getElementById("switchCamBtn").addEventListener("click", () => {
    facingMode = facingMode === "environment" ? "user" : "environment";
    startCamera();
  });

  document.getElementById("modePhotoBtn").addEventListener("click", () => {
    captureMode = "photo";
    document.getElementById("modePhotoBtn").classList.add("active");
    document.getElementById("modeVideoBtn").classList.remove("active");
    startCamera();
  });

  document.getElementById("modeVideoBtn").addEventListener("click", () => {
    captureMode = "video";
    document.getElementById("modeVideoBtn").classList.add("active");
    document.getElementById("modePhotoBtn").classList.remove("active");
    startCamera();
  });

  document.getElementById("mainShutterBtn").addEventListener("click", () => {
    const videoEl = document.getElementById("cameraStream");
    const canvas = document.getElementById("photoCanvas");

    if (captureMode === "photo") {
      if (!cameraStream || !videoEl.videoWidth) {
        showToast("فعّل الكاميرا أولاً أو استخدم أثر نصي");
        return;
      }
      canvas.width = videoEl.videoWidth;
      canvas.height = videoEl.videoHeight;
      const ctx = canvas.getContext("2d");
      if (facingMode === "user") {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
      openPublishModal({ type: "image", url: dataUrl }, "current");
    } else {
      toggleVideoRecording();
    }
  });

  function toggleVideoRecording() {
    const core = document.getElementById("shutterCore");
    const recBox = document.getElementById("recIndicator");

    if (mediaRecorder && mediaRecorder.state === "recording") {
      mediaRecorder.stop();
      core.classList.remove("recording");
      recBox.classList.add("hidden");
      clearInterval(recordTimerInterval);
      return;
    }

    if (!cameraStream || typeof MediaRecorder === "undefined") {
      showToast("تسجيل الفيديو غير متاح في هذا الوضع");
      return;
    }

    recordedChunks = [];
    mediaRecorder = new MediaRecorder(cameraStream);
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) recordedChunks.push(e.data);
    };
    mediaRecorder.onstop = () => {
      const blob = new Blob(recordedChunks, { type: "video/mp4" });
      const url = URL.createObjectURL(blob);
      openPublishModal({ type: "video", url }, "current");
    };

    mediaRecorder.start();
    core.classList.add("recording");
    recBox.classList.remove("hidden");
    recordSeconds = 0;
    document.getElementById("recTimer").textContent = "00:00";
    recordTimerInterval = setInterval(() => {
      recordSeconds++;
      const mins = String(Math.floor(recordSeconds / 60)).padStart(2, "0");
      const secs = String(recordSeconds % 60).padStart(2, "0");
      document.getElementById("recTimer").textContent = `${mins}:${secs}`;
    }, 1000);
  }

  document.getElementById("textTraceQuickBtn").addEventListener("click", () => {
    openPublishModal({ type: "text", url: "" }, "current");
  });

  document.getElementById("attachGpsBtn").addEventListener("click", () => {
    showToast(`الموقع الجاهز: ${userLocation.label}`);
  });

  // Publish Modal
  function openPublishModal(mediaObj, defaultPlaceVal = "current") {
    pendingMedia = mediaObj;
    const preview = document.getElementById("publishMediaPreview");
    if (mediaObj.type === "image") {
      preview.innerHTML = `<img src="${mediaObj.url}" alt="معاينة" />`;
    } else if (mediaObj.type === "video") {
      preview.innerHTML = `<video src="${mediaObj.url}" controls playsinline></video>`;
    } else {
      preview.innerHTML = `<div class="text-trace-visual">✍️ أثر نصي مرتبط بالمكان على TRENDIO MAP</div>`;
    }

    document.getElementById("placeSelect").value = defaultPlaceVal;
    document.getElementById("publishModal").classList.remove("hidden");
  }

  document.getElementById("closePublishModal").addEventListener("click", () => {
    document.getElementById("publishModal").classList.add("hidden");
  });

  document.getElementById("publishForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const caption = document.getElementById("postCaptionInput").value.trim();
    const placeVal = document.getElementById("placeSelect").value;
    const privacy = document.getElementById("postPrivacySelect").value;
    const commentsPolicy = document.getElementById("postCommentsSelect").value;
    const isMapTrace = document.getElementById("leaveOnMapCheck").checked;

    let placeObj = state.places[0];
    if (placeVal === "current") {
      const existingCustom = state.places.find((p) => p.id === 99);
      if (existingCustom) {
        placeObj = existingCustom;
      } else {
        placeObj = {
          id: 99,
          name: userLocation.label,
          lat: userLocation.lat,
          lng: userLocation.lng,
          category: "موقع مباشر",
        };
        state.places.push(placeObj);
      }
    } else {
      placeObj = state.places.find((p) => p.id === Number(placeVal)) || state.places[0];
    }

    const newPost = {
      id: Date.now(),
      author: "سيف الأسدي",
      handle: "@saif_trendio",
      avatar: "س",
      placeId: placeObj.id,
      placeName: placeObj.name,
      lat: placeObj.lat,
      lng: placeObj.lng,
      mediaType: pendingMedia.type,
      mediaUrl: pendingMedia.url,
      caption,
      privacy,
      commentsPolicy,
      isMapTrace,
      likes: 1,
      liked: true,
      time: "الآن",
      comments: [],
    };

    state.posts.unshift(newPost);
    saveState();
    document.getElementById("postCaptionInput").value = "";
    document.getElementById("publishModal").classList.add("hidden");

    renderAllFeeds();
    renderExploreLists();
    renderMapPins();

    showToast(isMapTrace ? `تم ترك أثرك في ${placeObj.name} 📍` : "تم نشر اللحظة ✓");
    switchView(isMapTrace ? "view-explore" : "view-home");
  });

  // Short Videos
  function renderVideosReels() {
    const container = document.getElementById("reelsContainer");
    container.innerHTML = state.posts
      .map(
        (p) => `
      <div class="reel-card">
        <div class="reel-center-visual">
          <div class="reel-emoji">${p.mediaType === "video" ? "🎬" : "📍"}</div>
          <span class="place-badge">📍 ${p.placeName}</span>
          <p style="max-width:300px;font-size:1rem;line-height:1.6;">${p.caption}</p>
        </div>
        <div class="reel-footer">
          <div>
            <strong>${p.author}</strong>
            <div style="font-size:0.78rem;color:var(--text-gray);">${p.handle}</div>
          </div>
          <div class="reel-side-actions">
            <button class="action-pill">⚡ ${p.likes}</button>
            <button class="action-pill">💬 ${p.comments.length}</button>
          </div>
        </div>
      </div>`
      )
      .join("");
  }

  // Messages
  function renderChats() {
    const list = document.getElementById("chatsList");
    list.innerHTML = state.chats
      .map(
        (c) => `
      <div class="chat-row" data-chat-id="${c.id}">
        <div>
          <strong>${c.name}</strong>
          <div style="font-size:0.78rem;color:var(--text-gray);">${c.messages[c.messages.length - 1]?.text || ""}</div>
        </div>
        <span style="color:var(--yellow);font-weight:800;">فتح ←</span>
      </div>`
      )
      .join("");

    list.querySelectorAll(".chat-row").forEach((row) => {
      row.addEventListener("click", () => openChatThread(row.dataset.chatId));
    });
  }

  let activeChatId = null;
  function openChatThread(chatId) {
    activeChatId = chatId;
    const chat = state.chats.find((c) => c.id === chatId);
    if (!chat) return;

    document.getElementById("chatPeerName").textContent = chat.name;
    document.getElementById("chatPeerHandle").textContent = chat.handle;
    const box = document.getElementById("chatMessages");
    box.innerHTML = chat.messages
      .map((m) => `<div class="msg-bubble ${m.from === "me" ? "msg-me" : "msg-them"}">${m.text}</div>`)
      .join("");
    document.getElementById("chatThread").classList.remove("hidden");
  }

  document.getElementById("closeChatBtn").addEventListener("click", () => {
    document.getElementById("chatThread").classList.add("hidden");
  });

  document.getElementById("chatForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("chatInput");
    if (!input.value.trim() || !activeChatId) return;
    const chat = state.chats.find((c) => c.id === activeChatId);
    chat.messages.push({ from: "me", text: input.value.trim() });
    input.value = "";
    saveState();
    openChatThread(activeChatId);
    renderChats();
  });

  // Profile
  let currentProfileTab = "my-traces";
  function renderProfileLists() {
    const myPosts = state.posts.filter((p) => p.handle === "@saif_trendio");
    const myTraces = myPosts.filter((p) => p.isMapTrace);

    document.getElementById("statPosts").textContent = myPosts.length;
    document.getElementById("statTraces").textContent = myTraces.length;

    const target = currentProfileTab === "my-traces" ? myTraces : myPosts;
    const listEl = document.getElementById("profileContentList");
    listEl.innerHTML = target.length
      ? target.map(createPostHTML).join("")
      : '<p class="muted-p">لا توجد عناصر هنا بعد.</p>';
    bindPostInteractions(listEl);
  }

  document.querySelectorAll(".ptab").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentProfileTab = btn.dataset.ptab;
      document.querySelectorAll(".ptab").forEach((b) => b.classList.toggle("active", b === btn));
      renderProfileLists();
    });
  });

  // System & Live Modals
  document.getElementById("openLiveDemoBtn").addEventListener("click", () => {
    document.getElementById("liveModal").classList.remove("hidden");
  });
  document.getElementById("closeLiveModal").addEventListener("click", () => {
    document.getElementById("liveModal").classList.add("hidden");
  });
  document.getElementById("closeLiveOkBtn").addEventListener("click", () => {
    document.getElementById("liveModal").classList.add("hidden");
  });

  document.getElementById("openSettingsBtn").addEventListener("click", () => {
    document.getElementById("systemModal").classList.remove("hidden");
  });
  document.getElementById("openArchitectureBtn").addEventListener("click", () => {
    document.getElementById("systemModal").classList.remove("hidden");
  });
  document.getElementById("closeSystemModal").addEventListener("click", () => {
    document.getElementById("systemModal").classList.add("hidden");
  });

  // Init
  renderStories();
  renderAllFeeds();
  renderExploreLists();
  renderChats();
})();
