(() => {
  const video = document.getElementById("cameraVideo");
  const canvas = document.getElementById("captureCanvas");
  const cameraFallback = document.getElementById("cameraFallback");
  const fallbackTitle = document.getElementById("fallbackTitle");
  const fallbackMessage = document.getElementById("fallbackMessage");

  const shutterBtn = document.getElementById("shutterBtn");
  const switchCameraBtn = document.getElementById("switchCameraBtn");
  const retryCameraBtn = document.getElementById("retryCameraBtn");

  const previewStage = document.getElementById("previewStage");
  const previewImage = document.getElementById("previewImage");
  const retakeBtn = document.getElementById("retakeBtn");
  const saveImageBtn = document.getElementById("saveImageBtn");
  const readyPostBtn = document.getElementById("readyPostBtn");

  const privacyToggleBtn = document.getElementById("privacyToggleBtn");
  const previewPrivacyBtn = document.getElementById("previewPrivacyBtn");
  const privacyMenu = document.getElementById("privacyMenu");
  const privacyOptions = document.querySelectorAll(".privacy-option");

  const privacyIcon = document.getElementById("privacyIcon");
  const privacyLabel = document.getElementById("privacyLabel");
  const previewPrivacyIcon = document.getElementById("previewPrivacyIcon");
  const previewPrivacyLabel = document.getElementById("previewPrivacyLabel");
  const postPrivacyText = document.getElementById("postPrivacyText");
  const toast = document.getElementById("toast");

  let currentStream = null;
  let facingMode = "environment"; // الخلفية افتراضياً
  let currentPrivacy = {
    value: "public",
    label: "عام",
    icon: "🌐",
  };
  let capturedDataUrl = "";
  let toastTimer = null;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add("hidden");
    }, 2600);
  }

  function stopCurrentStream() {
    if (currentStream) {
      currentStream.getTracks().forEach((track) => track.stop());
      currentStream = null;
    }
  }

  async function startCamera(preferredFacing = facingMode) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      fallbackTitle.textContent = "المتصفح لا يدعم الكاميرا";
      fallbackMessage.textContent =
        "تأكد من فتح TRENDIO عبر متصفح Safari على رابط HTTPS لتشغيل الكاميرا المباشرة.";
      cameraFallback.classList.remove("hidden");
      return;
    }

    stopCurrentStream();
    cameraFallback.classList.add("hidden");

    const constraints = {
      audio: false,
      video: {
        facingMode: { ideal: preferredFacing },
        width: { ideal: 1920 },
        height: { ideal: 1080 },
      },
    };

    try {
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      currentStream = stream;
      video.srcObject = stream;

      if (preferredFacing === "user") {
        video.classList.add("mirrored");
      } else {
        video.classList.remove("mirrored");
      }

      await video.play();
    } catch (err) {
      console.error("Camera error:", err);
      fallbackTitle.textContent = "تعذر الوصول إلى الكاميرا";
      fallbackMessage.textContent =
        "اسمح بالوصول للكاميرا من إعدادات Safari أو اضغط تشغيل الكاميرا للمحاولة مرة أخرى.";
      cameraFallback.classList.remove("hidden");
    }
  }

  function capturePhoto() {
    if (!currentStream || !video.videoWidth || !video.videoHeight) {
      showToast("الكاميرا غير جاهزة بعد");
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");

    if (facingMode === "user") {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    capturedDataUrl = canvas.toDataURL("image/jpeg", 0.92);
    openPreview(capturedDataUrl);
  }

  function openPreview(dataUrl) {
    capturedDataUrl = dataUrl;
    previewImage.src = dataUrl;
    privacyMenu.classList.add("hidden");
    previewStage.classList.remove("hidden");
  }

  function closePreview() {
    previewStage.classList.add("hidden");
    previewImage.src = "";
  }

  function saveCurrentImage() {
    if (!capturedDataUrl) return;

    const link = document.createElement("a");
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    link.href = capturedDataUrl;
    link.download = `TRENDIO-${timestamp}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast("تم حفظ الصورة على جهازك ✓");
  }

  function updatePrivacyUI(optionBtn) {
    privacyOptions.forEach((btn) => btn.classList.remove("active"));
    optionBtn.classList.add("active");

    currentPrivacy = {
      value: optionBtn.dataset.value,
      label: optionBtn.dataset.label,
      icon: optionBtn.dataset.icon,
    };

    privacyIcon.textContent = currentPrivacy.icon;
    privacyLabel.textContent = currentPrivacy.label;
    previewPrivacyIcon.textContent = currentPrivacy.icon;
    previewPrivacyLabel.textContent = currentPrivacy.label;
    postPrivacyText.textContent = currentPrivacy.label;

    privacyMenu.classList.add("hidden");
    showToast(`الخصوصية: ${currentPrivacy.label}`);
  }

  // Events
  shutterBtn.addEventListener("click", capturePhoto);

  switchCameraBtn.addEventListener("click", async () => {
    facingMode = facingMode === "environment" ? "user" : "environment";
    await startCamera(facingMode);
  });

  retryCameraBtn.addEventListener("click", () => startCamera(facingMode));

  retakeBtn.addEventListener("click", closePreview);
  saveImageBtn.addEventListener("click", saveCurrentImage);

  readyPostBtn.addEventListener("click", () => {
    showToast(`اللقطة جاهزة (${currentPrivacy.label}) — النسخة التجريبية`);
  });

  privacyToggleBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    privacyMenu.classList.toggle("hidden");
  });

  previewPrivacyBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    privacyMenu.classList.toggle("hidden");
  });

  privacyOptions.forEach((btn) => {
    btn.addEventListener("click", () => updatePrivacyUI(btn));
  });

  document.addEventListener("click", (e) => {
    if (!privacyMenu.classList.contains("hidden") && !privacyMenu.contains(e.target)) {
      privacyMenu.classList.add("hidden");
    }
  });

  // Start camera immediately on load
  window.addEventListener("DOMContentLoaded", () => {
    startCamera("environment");
  });
})();
