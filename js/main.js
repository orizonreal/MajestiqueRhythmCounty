const PHONE = "[[+91 XXXXX XXXXX]]";
const WHATSAPP = "[[91XXXXXXXXXX]]";
const AGENT_RERA = "[[Channel partner MahaRERA No.]]";
const DOMAIN = "[[https://www.yourdomain.in]]";
const GTM_ID = "[[GTM-XXXXXXX]]";

const SOCIAL_LINKS = { instagram: "", facebook: "", youtube: "" };
const PROJECT = "Majestique Rhythm County";
const availableAssets = new Set(window.rhythmAssets ?? []);
const phoneDigits = PHONE.replace(/\D/g, "");
const callNumber = /^(?:91)?[6-9]\d{9}$/.test(phoneDigits)
  ? "+91" + phoneDigits.slice(-10)
  : "";
const whatsappUrl = /^91[6-9]\d{9}$/.test(WHATSAPP)
  ? new URL(WHATSAPP, "https://wa.me/")
  : null;
const dialogStack = [];
const enquire = document.getElementById("enquire-dialog");
const enquiryForm = enquire.querySelector("form");
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.getElementById("primary-nav");
let autoEnquiryDue = false;

document.getElementById("web-fonts").media = "all";

function assetUrl(path) {
  return path.replace(/^\//, "");
}

function loadImage(media) {
  const path = media.dataset.image;
  if (!availableAssets.has(path) || media.querySelector("img")) return;

  const img = new Image(Number(media.dataset.width), Number(media.dataset.height));
  img.alt = media.querySelector(".media-label span").textContent;
  img.decoding = "async";
  img.loading = media.hasAttribute("data-eager") ? "eager" : "lazy";
  if (media.classList.contains("hero-art")) img.fetchPriority = "high";
  img.addEventListener("load", () => media.classList.add("has-image"), { once: true });
  img.addEventListener("error", () => img.remove(), { once: true });
  img.src = assetUrl(path);
  media.append(img);
}

document.querySelectorAll("[data-image]").forEach(loadImage);

document.querySelectorAll("[data-contact]").forEach((link) => {
  const isCall = link.dataset.contact === "call";
  const href = isCall ? callNumber && "tel:" + callNumber : whatsappUrl?.href;
  if (!href) {
    link.setAttribute("role", "link");
    link.setAttribute("aria-disabled", "true");
    link.title = isCall ? "Phone number on request" : "WhatsApp number on request";
    return;
  }

  link.href = href;
  if (isCall && link.classList.contains("header-phone")) {
    const label = document.createElement("span");
    label.textContent = PHONE;
    link.append(label);
    link.classList.add("configured");
    link.setAttribute("aria-label", "Call " + PHONE);
  }
  if (!isCall) {
    link.target = "_blank";
    link.rel = "noopener";
  }
});

document.querySelectorAll("[data-social]").forEach((link) => {
  const href = SOCIAL_LINKS[link.dataset.social];
  if (href) {
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener";
  } else {
    link.setAttribute("role", "link");
    link.setAttribute("aria-disabled", "true");
    link.title = "Social link on request";
  }
});

if (AGENT_RERA.trim() && !AGENT_RERA.startsWith("[[")) {
  document.querySelectorAll("[data-agent-rera]").forEach((node) => {
    node.textContent = AGENT_RERA;
  });
}

window.dataLayer = window.dataLayer || [];
if (/^GTM-[A-Z0-9]{4,}$/.test(GTM_ID) && GTM_ID !== "GTM-XXXXXXX") {
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const gtm = document.createElement("script");
  gtm.async = true;
  gtm.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(GTM_ID);
  document.head.append(gtm);
}

function setMenu(open) {
  nav.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  menuToggle.querySelector("use").setAttribute("href", open ? "#i-close" : "#i-menu");
  if (!open) maybeAutoOpenEnquiry();
}

menuToggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
matchMedia("(min-width: 1160px)").addEventListener("change", () => setMenu(false));

function openDialog(dialog, trigger = document.activeElement) {
  if (dialog.open) return;
  dialogStack.push({ dialog, trigger });
  dialog.showModal();
  (dialog.querySelector("input[name=name]") ?? dialog.querySelector("[data-close]")).focus({
    preventScroll: true,
  });
}

function closeDialog(dialog) {
  const state = dialogStack.pop();
  dialog.close();
  if (state?.trigger instanceof HTMLElement) state.trigger.focus({ preventScroll: true });
  maybeAutoOpenEnquiry();
}

document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.querySelector("[data-close]").addEventListener("click", () => closeDialog(dialog));
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeDialog(dialog);
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeDialog(dialog);
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;

    const controls = [...dialog.querySelectorAll(
      "a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), [tabindex='0']",
    )].filter((node) => node.getClientRects().length);
    const first = controls[0];
    const last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
});

function showEnquiry(label = "Enquire Now", unit = "", trigger) {
  document.getElementById("enquire-title").textContent =
    label === "Enquire" || label === "Price Breakup" ? "Enquire Now" : label;
  enquiryForm.dataset.form = label;
  if (unit) enquiryForm.elements.unit.value = unit;
  enquiryForm.querySelector(".form-status").hidden = true;
  openDialog(enquire, trigger);
}

document.querySelectorAll("[data-enquire]").forEach((button) => {
  button.addEventListener("click", () => showEnquiry(button.dataset.enquire, button.dataset.unit, button));
});

function sessionHasAutoEnquiry() {
  try {
    return sessionStorage.getItem("rhythm-auto-enquiry") === "seen";
  } catch {
    return false;
  }
}

function maybeAutoOpenEnquiry() {
  if (!autoEnquiryDue || dialogStack.length || document.hidden) return;
  if (document.querySelector("form:focus-within") || nav.classList.contains("open")) return;

  autoEnquiryDue = false;
  try {
    sessionStorage.setItem("rhythm-auto-enquiry", "seen");
  } catch {
    // Storage may be unavailable in a private or sandboxed preview.
  }
  showEnquiry();
}

if (!sessionHasAutoEnquiry()) {
  setTimeout(() => {
    autoEnquiryDue = true;
    maybeAutoOpenEnquiry();
  }, 20000);
  document.addEventListener("visibilitychange", maybeAutoOpenEnquiry);
  document.addEventListener("focusout", () => {
    if (autoEnquiryDue) setTimeout(maybeAutoOpenEnquiry, 0);
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !dialogStack.length && nav.classList.contains("open")) {
    setMenu(false);
    menuToggle.focus();
  }
});

const priceBreakups = {
  "669": ["₹62,07,500", "₹4,34,525", "₹30,000", "₹3,10,375", "₹69,82,400"],
  "721": ["₹66,94,665", "₹4,68,627", "₹30,000", "₹3,34,733", "₹75,28,025"],
};
const priceLabels = ["Agreement value", "Stamp duty (7%)", "Registration", "GST (5%)", "All-inclusive"];

document.querySelectorAll("[data-price]").forEach((button) => {
  button.addEventListener("click", () => {
    const area = button.dataset.price;
    const data = priceBreakups[area];
    document.getElementById("price-title").textContent = "2 BHK – " + area + " sq ft";
    const table = document.createElement("table");
    table.className = "fact-table";
    table.setAttribute("aria-label", "Price breakup");
    const body = table.createTBody();
    priceLabels.forEach((label, index) => {
      const row = body.insertRow();
      const heading = document.createElement("th");
      heading.scope = "row";
      heading.textContent = label;
      row.append(heading);
      row.insertCell().textContent = data[index];
    });
    const footnote = document.querySelector("#configuration .footnote").cloneNode(true);
    document.getElementById("price-details").replaceChildren(table, footnote);
    openDialog(document.getElementById("price-dialog"), button);
  });
});

document.getElementById("amenities-button").addEventListener("click", (event) => {
  openDialog(document.getElementById("amenities-dialog"), event.currentTarget);
});

document.querySelectorAll("[data-policy]").forEach((button) => {
  button.addEventListener("click", () => {
    openDialog(document.getElementById(button.dataset.policy + "-dialog"), button);
  });
});

const tabs = [...document.querySelectorAll('[role="tab"]')];
function selectPlan(selected) {
  tabs.forEach((tab) => {
    const active = tab === selected;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute("aria-controls")).hidden = !active;
  });
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectPlan(tab));
  tab.addEventListener("keydown", (event) => {
    const nextIndex = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (nextIndex === undefined) return;
    event.preventDefault();
    selectPlan(tabs[nextIndex]);
    tabs[nextIndex].focus();
  });
});

const lightbox = document.getElementById("lightbox-dialog");
const galleryMedia = [...document.querySelectorAll(".gallery-art")];
let galleryIndex = -1;

function showZoom(media) {
  galleryIndex = galleryMedia.indexOf(media);
  const picture = document.createElement("div");
  picture.className = "media";
  Object.assign(picture.dataset, media.dataset, { eager: "" });
  picture.append(media.querySelector(".media-label").cloneNode(true));
  document.getElementById("lightbox-title").textContent = picture.textContent.trim();
  document.getElementById("lightbox-media").replaceChildren(picture);
  loadImage(picture);
  lightbox.querySelector(".lightbox-controls").hidden = galleryIndex < 0;
}

document.querySelectorAll("[data-zoom]").forEach((media) => {
  media.addEventListener("click", () => {
    showZoom(media);
    openDialog(lightbox, media);
  });
});

function changeImage(step) {
  if (galleryIndex < 0) return;
  showZoom(galleryMedia[(galleryIndex + step + galleryMedia.length) % galleryMedia.length]);
}
lightbox.querySelectorAll("[data-step]").forEach((button) => {
  button.addEventListener("click", () => changeImage(Number(button.dataset.step)));
});
lightbox.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") changeImage(-1);
  if (event.key === "ArrowRight") changeImage(1);
});

const video = document.querySelector(".video-frame video");
const sound = document.querySelector(".sound-toggle");
const videoPoster = document.querySelector(".video-art");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const sampleVideo = "/assets/video/sample-flat.mp4";

if (availableAssets.has(sampleVideo)) {
  video.defaultMuted = true;
  video.muted = true;
  if (availableAssets.has("/assets/video/poster.webp")) {
    video.poster = assetUrl("/assets/video/poster.webp");
  }
  function syncVideoMotion() {
    video.autoplay = !reducedMotion.matches;
    video.controls = reducedMotion.matches;
    if (reducedMotion.matches) video.pause();
    else if (!video.hidden) video.play().catch(() => {});
  }
  syncVideoMotion();
  reducedMotion.addEventListener("change", syncVideoMotion);

  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    video.src = assetUrl(sampleVideo);
    video.hidden = false;
    videoPoster.hidden = true;
    sound.hidden = false;
    if (!reducedMotion.matches) video.play().catch(() => {});
  }, { rootMargin: "150px" });
  observer.observe(videoPoster);
  video.addEventListener("error", () => {
    video.hidden = true;
    sound.hidden = true;
    videoPoster.hidden = false;
    document.querySelector(".video-status").hidden = false;
  });
  sound.addEventListener("click", () => {
    video.muted = !video.muted;
    sound.setAttribute("aria-pressed", String(!video.muted));
    sound.setAttribute("aria-label", video.muted ? "Unmute sample-flat video" : "Mute sample-flat video");
    sound.querySelector("use").setAttribute("href", video.muted ? "#i-mute" : "#i-sound");
  });
} else if (availableAssets.has("/assets/video/poster.webp")) {
  document.querySelector(".video-status").hidden = false;
}

document.querySelectorAll(".lead-form").forEach((form) => {
  const status = form.querySelector(".form-status");
  const nameInput = form.elements.name;
  nameInput.addEventListener("input", () => nameInput.setCustomValidity(""));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    status.hidden = true;

    const name = nameInput.value.trim();
    if (name.length < 2) {
      nameInput.setCustomValidity("Enter at least 2 characters for your name.");
      nameInput.reportValidity();
      return;
    }
    if (!form.reportValidity()) return;
    if (!whatsappUrl) {
      status.textContent = "The WhatsApp number is not configured yet.";
      status.hidden = false;
      return;
    }

    const fields = new FormData(form);
    const unit = fields.get("unit")
      ? form.elements.unit.selectedOptions[0].textContent
      : "Not provided";
    const lines = [
      "Project: " + PROJECT,
      "Form: " + form.dataset.form,
      "Name: " + name,
      "Mobile: +91" + fields.get("mobile"),
      "Email: " + (fields.get("email") || "Not provided"),
      "Unit type: " + unit,
      "Timeline: " + (fields.get("timeline") || "Not provided"),
      "Page URL: " + window.location.href,
    ];
    const target = new URL(whatsappUrl);
    target.searchParams.set("text", lines.join("\n"));
    window.dataLayer.push({ event: "lead_submit", form_name: form.dataset.form });
    window.location.assign(target.href);
  });
});

