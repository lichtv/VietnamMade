const CAMPAIGN_CONFIG = {
    scriptUrl: "https://script.google.com/macros/s/AKfycbwjo_T_y__2eOwbr6vi4ynnUxEAx1Bg6C5IR4GwIEwqSvSQDV4HyqWFUB6_6PZKVog/exec",
    zaloGroupUrl: "https://zalo.me/g/ubory6ztu9keuwofc584",
    proAmount: "23.880.000đ",
    proAmountRaw: "23880000",
    bankAccount: "7999357999"
};

const state = {
    currentPackage: "Broker Sale (Ủy thác)",
    txCode: "",
    receiptFileBase64: "",
    receiptFileName: "",
    receiptFileMimeType: "",
    receiptFileLabel: "",
    countdownTimer: null,
    countdownSeconds: 900
};

function getTrackingData() {
    return window.AgosTracker && window.AgosTracker.getTrackingData
        ? window.AgosTracker.getTrackingData()
        : {};
}

function setButtonLoading(button, isLoading, idleText, loadingText) {
    if (!button) return;
    button.disabled = isLoading;
    button.textContent = isLoading ? loadingText : idleText;
    button.classList.toggle("cursor-not-allowed", isLoading);
    button.classList.toggle("opacity-60", isLoading);
}

function toggleMobileMenu(forceOpen) {
    const menu = document.getElementById("mobile-menu");
    const toggle = document.getElementById("mobile-menu-toggle");
    const openIcon = toggle.querySelector(".menu-icon-open");
    const closeIcon = toggle.querySelector(".menu-icon-close");
    const shouldOpen = typeof forceOpen === "boolean" ? forceOpen : menu.classList.contains("hidden");

    menu.classList.toggle("hidden", !shouldOpen);
    openIcon.classList.toggle("hidden", shouldOpen);
    closeIcon.classList.toggle("hidden", !shouldOpen);
    toggle.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
}

function closeModal() {
    const modal = document.getElementById("registration-modal");
    clearInterval(state.countdownTimer);
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    document.body.classList.remove("overflow-hidden");
}

function showModal() {
    const modal = document.getElementById("registration-modal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    document.body.classList.add("overflow-hidden");
}

function renderModalStep(step) {
    const leadForm = document.getElementById("lead-form");
    const checkoutForm = document.getElementById("checkout-form");
    const successPanel = document.getElementById("modal-success");
    leadForm.classList.toggle("hidden", step !== "lead");
    checkoutForm.classList.toggle("hidden", step !== "checkout");
    successPanel.classList.toggle("hidden", step !== "success");
}

function prefillLeadForm(selectedPackage) {
    const tracking = getTrackingData();
    const packageField = document.getElementById("lead-package-interest");
    const emailField = document.getElementById("lead-email");
    const phoneField = document.getElementById("lead-phone");
    const nameField = document.getElementById("lead-full-name");
    const companyField = document.getElementById("lead-company-name");

    packageField.value = selectedPackage || state.currentPackage;
    emailField.value = emailField.value || tracking.email || localStorage.getItem("user_email") || "";
    phoneField.value = phoneField.value || tracking.phone || localStorage.getItem("user_phone") || "";
    nameField.value = nameField.value || localStorage.getItem("user_name") || "";
    companyField.value = companyField.value || localStorage.getItem("user_company") || "";
}

function openModalForPackage(packageName) {
    state.currentPackage = normalizePackage(packageName);
    resetModalState();
    prefillLeadForm(state.currentPackage);
    renderModalStep("lead");
    showModal();
}

function normalizePackage(packageName) {
    if (!packageName || packageName === "Chung") return "Broker Sale (Ủy thác)";
    if (packageName.indexOf("Pro") !== -1) return "AGOS Pro (Pre-sale)";
    if (packageName.indexOf("Enterprise") !== -1 || packageName.indexOf("Chuyển Giao") !== -1) {
        return "Chuyển Giao Trọn Gói (Enterprise)";
    }
    return "Broker Sale (Ủy thác)";
}

function resetModalState() {
    clearInterval(state.countdownTimer);
    state.txCode = "";
    state.receiptFileBase64 = "";
    state.receiptFileName = "";
    state.receiptFileMimeType = "";
    state.receiptFileLabel = "";
    state.countdownSeconds = 900;

    document.getElementById("lead-error").classList.add("hidden");
    document.getElementById("checkout-paid").checked = false;
    document.getElementById("checkout-receipt-file").value = "";
    document.getElementById("checkout-receipt-label").classList.add("hidden");
    document.getElementById("checkout-receipt-label").textContent = "";
    document.getElementById("checkout-timer").textContent = "15:00";
}

function generateTxCode() {
    return "AGOS" + Math.floor(1000 + Math.random() * 9000);
}

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return String(minutes).padStart(2, "0") + ":" + String(remainingSeconds).padStart(2, "0");
}

function startCountdown() {
    clearInterval(state.countdownTimer);
    document.getElementById("checkout-timer").textContent = formatTime(state.countdownSeconds);
    state.countdownTimer = setInterval(() => {
        state.countdownSeconds -= 1;
        document.getElementById("checkout-timer").textContent = formatTime(Math.max(state.countdownSeconds, 0));
        if (state.countdownSeconds <= 0) {
            clearInterval(state.countdownTimer);
        }
    }, 1000);
}

function updateCheckoutUI() {
    const qrImage = document.getElementById("checkout-qr-image");
    const txCodeEl = document.getElementById("checkout-tx-code");
    const txNoteEl = document.getElementById("checkout-tx-note");

    qrImage.src = "https://img.vietqr.io/image/techcombank-7999357999-compact2.png?amount=" + CAMPAIGN_CONFIG.proAmountRaw + "&addInfo=" + state.txCode + "&accountName=READY2US";
    txCodeEl.textContent = state.txCode;
    txNoteEl.textContent = state.txCode;
}

function persistLeadData(formData) {
    localStorage.setItem("user_email", formData.email);
    localStorage.setItem("user_name", formData.fullName);
    localStorage.setItem("user_phone", formData.phone);
    localStorage.setItem("user_company", formData.companyName);
    localStorage.setItem("selected_package", formData.packageInterest);
}

function buildTrackingNote(prefix) {
    const tracking = getTrackingData();
    return prefix +
        (tracking.utm_source ? " | Source: " + tracking.utm_source : "") +
        (tracking.utm_medium ? " | Medium: " + tracking.utm_medium : "") +
        (tracking.utm_content ? " | Content: " + tracking.utm_content : "");
}

async function postPayload(payload) {
    await fetch(CAMPAIGN_CONFIG.scriptUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
    });
}

function showSuccessAndRedirect(packageLabel, leadData) {
    renderModalStep("success");

    const tracking = getTrackingData();
    const emailParam = encodeURIComponent(leadData.email || localStorage.getItem("user_email") || "");
    const nameParam = encodeURIComponent(leadData.fullName || localStorage.getItem("user_name") || "");
    const phoneParam = encodeURIComponent(leadData.phone || localStorage.getItem("user_phone") || "");
    const companyParam = encodeURIComponent(leadData.companyName || localStorage.getItem("user_company") || "");
    const utmParams = "utm_source=" + encodeURIComponent(tracking.utm_source || "") +
        "&utm_medium=" + encodeURIComponent(tracking.utm_medium || "") +
        "&utm_campaign=" + encodeURIComponent(tracking.utm_campaign || "");

    window.setTimeout(() => {
        if (packageLabel.indexOf("Broker") !== -1) {
            window.location.href = "global-sale/assessment.html?email=" + emailParam + "&name=" + nameParam + "&phone=" + phoneParam + "&company=" + companyParam + "&" + utmParams;
            return;
        }

        if (packageLabel.indexOf("Enterprise") !== -1 || packageLabel.indexOf("Chuyển Giao") !== -1) {
            window.location.href = "../deep-survey/index.html?email=" + emailParam + "&name=" + nameParam + "&phone=" + phoneParam + "&company=" + companyParam + "&" + utmParams;
            return;
        }

        window.location.href = CAMPAIGN_CONFIG.zaloGroupUrl;
    }, 2000);
}

async function handleLeadSubmit(event) {
    event.preventDefault();

    const submitButton = document.getElementById("lead-submit");
    const errorBox = document.getElementById("lead-error");
    const form = event.currentTarget;
    const formData = {
        fullName: form.fullName.value.trim(),
        email: form.email.value.trim(),
        phone: form.phone.value.trim(),
        companyName: form.companyName.value.trim(),
        packageInterest: normalizePackage(form.packageInterest.value)
    };

    setButtonLoading(submitButton, true, "Gửi Đăng Ký Trải Nghiệm", "Đang gửi thông tin...");
    errorBox.classList.add("hidden");

    state.txCode = generateTxCode();

    const tracking = getTrackingData();
    const payload = {
        action: "capture_lead",
        campaign: tracking.utm_campaign || "GlobalSale_Presell_2026",
        source_page: "global-sale.html",
        full_name: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        company_name: formData.companyName,
        package_label: formData.packageInterest,
        package_value: formData.packageInterest.indexOf("Pro") !== -1
            ? "23.880.000 VNĐ / Năm"
            : (formData.packageInterest.indexOf("Enterprise") !== -1 ? "Custom Quote" : "Commission/Broker"),
        tx_code: formData.packageInterest.indexOf("Pro") !== -1 ? state.txCode : "",
        utm_source: tracking.utm_source || "",
        utm_medium: tracking.utm_medium || "",
        utm_campaign: tracking.utm_campaign || "",
        utm_content: tracking.utm_content || "",
        utm_term: tracking.utm_term || "",
        tags: "GlobalSale_Form",
        note: buildTrackingNote("Lead global sale registration")
    };

    try {
        await postPayload(payload);
        persistLeadData(formData);

        if (formData.packageInterest.indexOf("Pro") !== -1) {
            state.currentPackage = formData.packageInterest;
            updateCheckoutUI();
            renderModalStep("checkout");
            startCountdown();
        } else {
            showSuccessAndRedirect(formData.packageInterest, formData);
        }
    } catch (error) {
        console.error("Error submitting lead:", error);
        errorBox.classList.remove("hidden");
    } finally {
        setButtonLoading(submitButton, false, "Gửi Đăng Ký Trải Nghiệm", "Đang gửi thông tin...");
    }
}

function handleReceiptChange(event) {
    const file = event.target.files[0];
    const label = document.getElementById("checkout-receipt-label");
    if (!file) return;

    label.textContent = "⏳ Đang nạp biên lai: " + file.name + "...";
    label.classList.remove("hidden");

    const reader = new FileReader();
    reader.onload = (loadEvent) => {
        const result = loadEvent.target.result;
        state.receiptFileBase64 = result.split(",")[1];
        state.receiptFileMimeType = result.split(",")[0].split(":")[1].split(";")[0];
        state.receiptFileName = file.name;
        state.receiptFileLabel = "✅ Đã đính kèm: " + file.name + " (" + (file.size / 1024).toFixed(1) + " KB)";
        label.textContent = state.receiptFileLabel;
    };
    reader.onerror = () => {
        alert("Lỗi đọc file ảnh");
        label.classList.add("hidden");
        label.textContent = "";
    };
    reader.readAsDataURL(file);
}

async function handleCheckoutSubmit(event) {
    event.preventDefault();

    if (!document.getElementById("checkout-paid").checked) {
        alert("Vui lòng tích chọn xác nhận đã chuyển khoản!");
        return;
    }

    const submitButton = document.getElementById("checkout-submit");
    setButtonLoading(submitButton, true, "👉 Tôi đã thanh toán", "Đang xác nhận...");

    try {
        if (state.receiptFileBase64) {
            await postPayload({
                action: "upload_receipt",
                tx_code: state.txCode,
                file_content: state.receiptFileBase64,
                file_name: state.receiptFileName,
                mime_type: state.receiptFileMimeType
            });
        }
    } catch (error) {
        console.error("Error uploading receipt:", error);
    } finally {
        setButtonLoading(submitButton, false, "👉 Tôi đã thanh toán", "Đang xác nhận...");
        showSuccessAndRedirect("AGOS Pro (Pre-sale)", {
            fullName: document.getElementById("lead-full-name").value.trim(),
            email: document.getElementById("lead-email").value.trim(),
            phone: document.getElementById("lead-phone").value.trim(),
            companyName: document.getElementById("lead-company-name").value.trim()
        });
    }
}

function bindFaq() {
    document.querySelectorAll(".faq-item").forEach((item) => {
        const trigger = item.querySelector(".faq-trigger");
        const panel = item.querySelector(".faq-panel");
        const icon = item.querySelector(".faq-icon");

        trigger.addEventListener("click", () => {
            const isOpen = !panel.classList.contains("hidden");
            document.querySelectorAll(".faq-panel").forEach((otherPanel) => otherPanel.classList.add("hidden"));
            document.querySelectorAll(".faq-icon").forEach((otherIcon) => { otherIcon.textContent = "+"; });

            if (!isOpen) {
                panel.classList.remove("hidden");
                icon.textContent = "−";
            }
        });
    });
}

function bindScrollTop() {
    const button = document.getElementById("scroll-to-top");
    window.addEventListener("scroll", () => {
        const shouldShow = window.pageYOffset > 400;
        button.classList.toggle("opacity-0", !shouldShow);
        button.classList.toggle("invisible", !shouldShow);
        button.classList.toggle("opacity-100", shouldShow);
        button.classList.toggle("visible", shouldShow);
    });

    button.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

function initAos() {
    if (window.AOS) {
        window.AOS.init({
            duration: 850,
            once: true,
            offset: 100
        });
    }
}

function bindCopyActions() {
    document.querySelectorAll(".copy-trigger").forEach((button) => {
        button.addEventListener("click", () => {
            navigator.clipboard.writeText(button.dataset.copyValue || "");
            alert("Đã sao chép: " + (button.dataset.copyValue || ""));
        });
    });

    document.getElementById("copy-tx-code").addEventListener("click", () => {
        navigator.clipboard.writeText(state.txCode);
        alert("Đã sao chép nội dung chuyển khoản!");
    });
}

function initPage() {
    const mobileToggle = document.getElementById("mobile-menu-toggle");
    mobileToggle.addEventListener("click", () => toggleMobileMenu());

    document.querySelectorAll("#mobile-menu a").forEach((link) => {
        link.addEventListener("click", () => toggleMobileMenu(false));
    });

    document.querySelectorAll("[data-open-modal]").forEach((button) => {
        button.addEventListener("click", () => openModalForPackage(button.dataset.package));
    });

    document.getElementById("modal-close").addEventListener("click", closeModal);
    document.getElementById("registration-modal").addEventListener("click", (event) => {
        if (event.target.id === "registration-modal") closeModal();
    });

    document.getElementById("lead-form").addEventListener("submit", handleLeadSubmit);
    document.getElementById("checkout-form").addEventListener("submit", handleCheckoutSubmit);
    document.getElementById("checkout-upload-button").addEventListener("click", () => {
        document.getElementById("checkout-receipt-file").click();
    });
    document.getElementById("checkout-receipt-file").addEventListener("change", handleReceiptChange);
    document.getElementById("checkout-back").addEventListener("click", () => {
        clearInterval(state.countdownTimer);
        renderModalStep("lead");
    });

    bindFaq();
    bindScrollTop();
    bindCopyActions();
    initAos();
}

document.addEventListener("DOMContentLoaded", initPage);
