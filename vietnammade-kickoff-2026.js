const KICKOFF_BACKEND_URL = "https://script.google.com/macros/s/AKfycbwjo_T_y__2eOwbr6vi4ynnUxEAx1Bg6C5IR4GwIEwqSvSQDV4HyqWFUB6_6PZKVog/exec";
const KICKOFF_ZALO_URL = "https://zalo.me/g/ubory6ztu9keuwofc584";

function initKickoffAnimations() {
  if (typeof AOS !== "undefined") {
    AOS.init({
      once: true,
      offset: 50,
    });
  }
}

function buildKickoffPayload(form) {
  const formData = new FormData(form);
  const tracking = window.AgosTracker ? window.AgosTracker.getTrackingData() : {};
  const trackingNote =
    "Lead kickoff registration" +
    (tracking.utm_source ? ` | Source: ${tracking.utm_source}` : "") +
    (tracking.utm_medium ? ` | Medium: ${tracking.utm_medium}` : "") +
    (tracking.utm_content ? ` | Content: ${tracking.utm_content}` : "");

  return {
    action: "capture_lead",
    campaign: tracking.utm_campaign || "Kickoff_VietnamMade_Ready2US_2026",
    source_page: "vietnammade-kickoff-2026.html",
    utm_source: tracking.utm_source || "",
    utm_medium: tracking.utm_medium || "",
    utm_campaign: tracking.utm_campaign || "",
    utm_content: tracking.utm_content || "",
    utm_term: tracking.utm_term || "",
    tags: "Kickoff_Registration",
    full_name: formData.get("full_name") || "",
    company_name: formData.get("company_name") || "",
    phone: formData.get("phone") || "",
    email: formData.get("email") || "",
    note: trackingNote,
  };
}

async function handleKickoffFormSubmit(event) {
  event.preventDefault();

  const form = event.target;
  const button = form.querySelector('button[type="submit"]');
  const originalText = button.innerHTML;

  button.innerHTML = "Dang xu ly...";
  button.disabled = true;
  button.classList.add("opacity-70");

  try {
    await fetch(KICKOFF_BACKEND_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(buildKickoffPayload(form)),
    });

    form.style.display = "none";
    document.getElementById("successMsg").classList.remove("hidden");
    button.innerHTML = "Da dang ky thanh cong";

    window.setTimeout(() => {
      window.location.href = KICKOFF_ZALO_URL;
    }, 2500);
  } catch (error) {
    button.innerHTML = originalText;
    button.disabled = false;
    button.classList.remove("opacity-70");
    window.alert("Chua gui duoc thong tin. Vui long thu lai hoac lien he Ready2US.");
  }
}

function initGuestModal() {
  const openBtn = document.getElementById("open-guest-modal");
  const modal = document.getElementById("guest-modal");
  const closeBtn = document.getElementById("close-guest-modal");
  const closeBtn2 = document.getElementById("close-guest-modal-btn");

  if (!openBtn || !modal) {
    return;
  }

  function openModal(e) {
    e.preventDefault();
    modal.showModal();
    // Allow browser to render dialog state before starting animation transition
    setTimeout(() => {
      modal.classList.remove("opacity-0", "scale-95");
      modal.classList.add("opacity-100", "scale-100");
    }, 20);
    document.body.style.overflow = "hidden"; // Prevent scrolling behind modal
  }

  function closeModal(e) {
    if (e) {
      e.preventDefault();
    }
    modal.classList.remove("opacity-100", "scale-100");
    modal.classList.add("opacity-0", "scale-95");
    
    // Wait for fade-out transition to complete before calling native close()
    setTimeout(() => {
      modal.close();
      document.body.style.overflow = ""; // Restore scrolling
    }, 300);
  }

  openBtn.addEventListener("click", openModal);
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (closeBtn2) closeBtn2.addEventListener("click", closeModal);

  // Intercept Esc key press native 'cancel' event for smooth fade out
  modal.addEventListener("cancel", (e) => {
    e.preventDefault();
    closeModal();
  });

  // Light-dismiss fallback: close if click occurs on the backdrop overlay
  modal.addEventListener("click", (event) => {
    if (event.target !== modal) return;

    const rect = modal.getBoundingClientRect();
    const isInsideContent = (
      rect.top <= event.clientY &&
      event.clientY <= rect.top + rect.height &&
      rect.left <= event.clientX &&
      event.clientX <= rect.left + rect.width
    );

    if (!isInsideContent) {
      closeModal();
    }
  });
}

function bindKickoffForm() {
  const form = document.getElementById("kickoffForm");
  if (!form) {
    return;
  }

  form.addEventListener("submit", handleKickoffFormSubmit);
}

window.addEventListener("DOMContentLoaded", () => {
  initKickoffAnimations();
  bindKickoffForm();
  initGuestModal();
});
