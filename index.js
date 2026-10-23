/**
 * Ready2US VietnamMade - Client Funnel JS Logic
 * Optimized for conversion (CRO), completion rate (CR), and data synchronization.
 */

const CAMPAIGN_CONFIG = {
  campaignName: 'VietnamMade_VI',
  webAppUrl: 'https://script.google.com/macros/s/AKfycbwjo_T_y__2eOwbr6vi4ynnUxEAx1Bg6C5IR4GwIEwqSvSQDV4HyqWFUB6_6PZKVog/exec'
};

document.addEventListener('DOMContentLoaded', function () {
  // --- UI Elements ---
  const backToTopBtn = document.getElementById('back-to-top');
  const shareBtn = document.getElementById('share-btn');
  const exitModal = document.getElementById('exit-intent-modal');
  const exitModalContent = document.getElementById('modal-content');

  // --- Scroll Logic (Back to Top) ---
  window.addEventListener('scroll', () => {
    if (backToTopBtn) {
      if (window.scrollY > 300) {
        backToTopBtn.classList.remove('opacity-0', 'invisible');
        backToTopBtn.classList.add('opacity-100', 'visible');
      } else {
        backToTopBtn.classList.add('opacity-0', 'invisible');
        backToTopBtn.classList.remove('opacity-100', 'visible');
      }
    }
  });

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // --- Shared modules with safe fallbacks until the deploy loader is introduced ---
  const httpClient = window.AgosFormModules && window.AgosFormModules.httpClient;
  const payloadMap = window.AgosCrmModules && window.AgosCrmModules.payloadMap;
  const makeId = payloadMap ? payloadMap.makeId : () => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
  const buildLeadCapturePayload = payloadMap ? payloadMap.buildLeadCapturePayload : (input) => {
    const tracking = input.tracking || {};
    const noteLabel = input.noteLabel || 'Lead magnet registration';
    const trackingNote = noteLabel +
      (tracking.utm_source ? ' | Source: ' + tracking.utm_source : '') +
      (tracking.utm_medium ? ' | Medium: ' + tracking.utm_medium : '') +
      (tracking.utm_content ? ' | Content: ' + tracking.utm_content : '');
    return {
      action: 'capture_lead',
      lead_id: input.lead_id || makeId(),
      timestamp: input.timestamp || new Date().toISOString(),
      fullName: input.fullName || '',
      email: input.email || '',
      phone: input.phone || '',
      company: input.company || '',
      campaign: tracking.utm_campaign || input.campaignName || CAMPAIGN_CONFIG.campaignName,
      source_page: input.source_page || 'index.html',
      package_label: input.package_label || 'CamNang2026',
      tags: input.tags || 'Web_Form_LeadMagnet',
      utm_source: tracking.utm_source || '',
      utm_medium: tracking.utm_medium || '',
      utm_campaign: tracking.utm_campaign || '',
      utm_content: tracking.utm_content || '',
      utm_term: tracking.utm_term || '',
      note: input.note || trackingNote
    };
  };
  const submitLead = (payload) => {
    if (httpClient) return httpClient.submitJsonNoCors(CAMPAIGN_CONFIG.webAppUrl, payload);
    return fetch(CAMPAIGN_CONFIG.webAppUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain'
      },
      body: JSON.stringify(payload)
    });
  };
  // --- Form Setup: Lead Magnet ---
  function setupLeadForm(formId) {
    const leadForm = document.getElementById(formId);
    if (!leadForm) return;

    const emailInput = document.getElementById('lead-email');
    const emailConfirmInput = document.getElementById('lead-email-confirm');
    const extendedFields = document.getElementById('extended-fields');
    const primaryEmailRow = emailInput ? emailInput.closest('.grid') : null;

    leadForm.addEventListener('focusin', () => {
      sessionStorage.setItem('lead_form_active', 'true');
    });

    // Chặn paste email xác nhận để tránh gõ sai cả 2 lần
    if (emailConfirmInput) {
      emailConfirmInput.addEventListener('paste', (e) => {
        e.preventDefault();
        alert('Vui lòng gõ lại email để xác nhận độ chính xác!');
      });
    }

    // Tự động hiển thị các trường mở rộng khi gõ email hợp lệ
    if (emailInput && extendedFields) {
      const maybeShowExtendedFields = () => {
        if (emailInput.value.trim().includes('@') && emailInput.value.trim().length > 5) {
          extendedFields.classList.remove('hidden');
        }
      };
      emailInput.addEventListener('input', maybeShowExtendedFields);
      // Kiểm tra ngay lúc đầu nếu trình duyệt tự điền
      setTimeout(maybeShowExtendedFields, 500);
    }

    leadForm.addEventListener('submit', async function (e) {
      e.preventDefault();

      const btnText = document.getElementById('btn-text');
      const btnLoading = document.getElementById('btn-loading');
      const errEl = document.getElementById('form-error');
      const submitBtn = document.getElementById('lead-submit-btn');

      if (errEl) errEl.classList.add('hidden');

      if (extendedFields && extendedFields.classList.contains('hidden')) {
        extendedFields.classList.remove('hidden');
        if (errEl) {
          errEl.textContent = 'Vui lòng bổ sung vài thông tin để chúng tôi gửi đúng cẩm nang và gợi ý lộ trình phù hợp.';
          errEl.classList.remove('hidden');
        }
        const firstExtendedInput = document.getElementById('lead-name');
        if (firstExtendedInput) firstExtendedInput.focus();
        return;
      }

      const email = emailInput.value.trim();
      const fullName = document.getElementById('lead-name').value.trim();
      const phone = document.getElementById('lead-phone').value.trim();
      const company = document.getElementById('lead-company').value.trim();

      if (!fullName || !phone || !company || !emailConfirmInput.value.trim()) {
        if (errEl) {
          errEl.textContent = 'Vui lòng nhập họ tên, số điện thoại/Zalo, tên công ty và xác nhận email.';
          errEl.classList.remove('hidden');
        }
        return;
      }

      // Validate email xác nhận
      if (emailConfirmInput && emailInput.value.trim().toLowerCase() !== emailConfirmInput.value.trim().toLowerCase()) {
        if (errEl) {
          errEl.textContent = '❌ Xác nhận email chưa chính xác. Vui lòng kiểm tra lại.';
          errEl.classList.remove('hidden');
        }
        return;
      }

      // Trạng thái Loading
      if (btnText) btnText.classList.add('hidden');
      if (btnLoading) btnLoading.classList.remove('hidden');
      if (submitBtn) submitBtn.disabled = true;

      const tracking = window.AgosTracker ? window.AgosTracker.getTrackingData() : {};
      const payload = buildLeadCapturePayload({
        fullName: fullName,
        email: email,
        phone: phone,
        company: company,
        campaignName: CAMPAIGN_CONFIG.campaignName,
        source_page: 'index.html',
        package_label: 'CamNang2026',
        tags: 'Web_Form_LeadMagnet',
        tracking: tracking,
        noteLabel: 'Lead magnet registration'
      });

      try {
        await submitLead(payload);
        
        // Lưu thông tin vào localStorage để tối ưu CRO cho Assessment
        localStorage.setItem('user_email', email);
        localStorage.setItem('user_name', fullName);
        localStorage.setItem('user_phone', phone);
        localStorage.setItem('user_company', company);
        sessionStorage.setItem('lead_magnet_submitted', 'true');
        sessionStorage.setItem('exit_intent_shown', 'true');

        const successEl = document.getElementById('form-success');
        if (successEl) {
          successEl.classList.remove('hidden');
          if (primaryEmailRow) primaryEmailRow.classList.add('hidden');
          if (extendedFields) extendedFields.classList.add('hidden');
          if (submitBtn) submitBtn.classList.add('hidden');
          if (errEl) errEl.classList.add('hidden');
          successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        // Cập nhật lại các CTA trên trang ngay lập tức
        applySmartRecognition(email);

      } catch (err) {
        console.error('Submit lead error:', err);
        if (errEl) {
          errEl.textContent = '❌ Lỗi kết nối. Vui lòng thử lại.';
          errEl.classList.remove('hidden');
        }
        if (btnText) btnText.classList.remove('hidden');
        if (btnLoading) btnLoading.classList.add('hidden');
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  setupLeadForm('lead-form');

  // --- Exit Intent Logic ---
  let exitIntentShown = sessionStorage.getItem('exit_intent_shown') === 'true';
  const startTime = Date.now();

  document.addEventListener('mouseleave', (e) => {
    const timeOnPage = (Date.now() - startTime) / 1000;
    const scrollY = window.scrollY;
    const hasKnownLead = Boolean(localStorage.getItem('user_email'));
    const leadSubmitted = sessionStorage.getItem('lead_magnet_submitted') === 'true';
    const leadFormActive = sessionStorage.getItem('lead_form_active') === 'true';

    // Trình kích hoạt: di chuột lên phía trên màn hình, lưu lượng truy cập đủ lâu và cuộn một đoạn
    if (e.clientY < 0 && !exitIntentShown && !hasKnownLead && !leadSubmitted && !leadFormActive && exitModal && timeOnPage > 8 && scrollY > 200) {
      exitIntentShown = true;
      sessionStorage.setItem('exit_intent_shown', 'true');
      exitModal.classList.remove('hidden');
      exitModal.classList.add('flex');

      if (exitModalContent) {
        setTimeout(() => {
          exitModalContent.classList.remove('scale-95', 'opacity-0');
          exitModalContent.classList.add('scale-100', 'opacity-100');
        }, 10);
      }
    }
  });

  const closeExitBtn = document.getElementById('close-exit-modal');
  if (closeExitBtn && exitModal) {
    closeExitBtn.addEventListener('click', () => {
      exitModal.classList.add('hidden');
      exitModal.classList.remove('flex');
    });
  }

  const exitForm = document.getElementById('exit-form');
  if (exitForm) {
    exitForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      
      const email = document.getElementById('exit-email').value.trim();
      const tracking = window.AgosTracker ? window.AgosTracker.getTrackingData() : {};
      const payload = buildLeadCapturePayload({
        fullName: 'Exit Intent Lead',
        email: email,
        phone: 'N/A',
        company: 'N/A',
        campaignName: CAMPAIGN_CONFIG.campaignName,
        source_page: 'index.html_exit',
        package_label: 'CamNang2026_Exit',
        tags: 'Exit_Intent',
        tracking: tracking,
        noteLabel: 'Lead exit intent registration'
      });

      const submitBtn = document.getElementById('exit-submit-btn');
      const btnText = document.getElementById('exit-btn-text');
      const btnLoading = document.getElementById('exit-btn-loading');

      if (submitBtn) submitBtn.disabled = true;
      if (btnText) btnText.classList.add('hidden');
      if (btnLoading) btnLoading.classList.remove('hidden');

      try {
        await submitLead(payload);
        localStorage.setItem('user_email', email);
        if (exitModal) exitModal.classList.add('hidden');
        
        // Chuyển thẳng sang trang khảo sát đi kèm email
        window.location.href = `global-sale/assessment.html?email=${encodeURIComponent(email)}&from=exit_intent`;
      } catch (err) {
        console.error('Exit form error:', err);
        if (exitModal) exitModal.classList.add('hidden');
      }
    });
  }

  // --- Smart Recognition & Personalization ---
  function applySmartRecognition(email) {
    // 1. Cập nhật các nút trỏ sang Assessment
    document.querySelectorAll('a[href^="global-sale/assessment.html"]').forEach(btn => {
      const currentUrl = new URL(btn.href, window.location.href);
      currentUrl.searchParams.set('email', email);
      currentUrl.searchParams.set('source', 'smart_recognition');
      btn.href = currentUrl.pathname + currentUrl.search;
    });

    // 2. Chào mừng cá nhân hóa ở Hero section nếu có
    const heroSub = document.querySelector('section p'); // Thường là đoạn text mô tả đầu trang
    if (heroSub && heroSub.textContent.includes('Thương hiệu Việt')) {
      heroSub.innerHTML = `Chào mừng bạn quay lại! Lộ trình thâm nhập thị trường Mỹ đã sẵn sàng. <br> <span class="font-bold text-red-600">Hãy thực hiện đánh giá mức độ sẵn sàng ngay dưới đây.</span>`;
    }
  }

  const storedEmail = localStorage.getItem('user_email');
  const urlParams = new URLSearchParams(window.location.search);
  const currentEmail = urlParams.get('email');

  if (currentEmail) {
    localStorage.setItem('user_email', currentEmail);
    applySmartRecognition(currentEmail);
  } else if (storedEmail) {
    applySmartRecognition(storedEmail);
  }

  // --- Tracking Click Đặt Lịch Hẹn Ngầm (Google Calendar) ---
  const calendarLinks = document.querySelectorAll('a[href*="calendar.app.google"]');
  calendarLinks.forEach(link => {
    link.addEventListener('click', function () {
      const email = localStorage.getItem('user_email');
      if (email) {
        const tracking = window.AgosTracker ? window.AgosTracker.getTrackingData() : {};
        const payload = {
          action: 'crm_interaction_event',
          email: email,
          event_type: 'click',
          details: link.href,
          campaign: CAMPAIGN_CONFIG.campaignName,
          source_page: 'index.html_calendar',
          utm_source: tracking.utm_source || '',
          utm_medium: tracking.utm_medium || '',
          utm_campaign: tracking.utm_campaign || '',
          utm_content: tracking.utm_content || '',
          utm_term: tracking.utm_term || '',
          tags: 'Calendar_Click'
        };

        // Sử dụng sendBeacon để đảm bảo request gửi ngầm thành công khi chuyển trang
        if (navigator.sendBeacon) {
          navigator.sendBeacon(CAMPAIGN_CONFIG.webAppUrl, JSON.stringify(payload));
        } else {
          // Fallback dùng fetch đồng bộ rất nhanh
          fetch(CAMPAIGN_CONFIG.webAppUrl, {
            method: 'POST',
            mode: 'no-cors',
            body: JSON.stringify(payload)
          });
        }
      }
    });
  });

  // --- Share Button Logic ---
  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      if (navigator.share) {
        try {
          await navigator.share({
            title: 'VietnamMade by Ready2US',
            text: 'Khám phá giải pháp đưa thương hiệu Việt thâm nhập thị trường Mỹ bền vững.',
            url: window.location.href
          });
        } catch (err) {
          console.log('Error sharing:', err);
        }
      } else {
        const dummy = document.createElement('input');
        document.body.appendChild(dummy);
        dummy.value = window.location.href;
        dummy.select();
        document.execCommand('copy');
        document.body.removeChild(dummy);
        alert('Đường dẫn trang web đã được sao chép vào bộ nhớ tạm!');
      }
    });
  }

  // --- Mobile Menu Toggle ---
  const menuBtn = document.getElementById('menu-button');
  const mobileMenu = document.getElementById('mobile-menu');
  const menuIcon = document.getElementById('menu-icon');
  const closeIcon = document.getElementById('close-icon');

  if (menuBtn && mobileMenu) {
    const toggleMenu = (forceClose = false) => {
      const isCurrentlyOpen = mobileMenu.classList.contains('flex') || !mobileMenu.classList.contains('hidden');
      if (forceClose || isCurrentlyOpen) {
        mobileMenu.classList.add('hidden');
        mobileMenu.classList.remove('flex');
        if (menuIcon) menuIcon.classList.remove('hidden');
        if (closeIcon) closeIcon.classList.add('hidden');
        document.body.style.overflow = '';
      } else {
        mobileMenu.classList.remove('hidden');
        mobileMenu.classList.add('flex');
        if (menuIcon) menuIcon.classList.add('hidden');
        if (closeIcon) closeIcon.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
      }
    };

    menuBtn.addEventListener('click', (e) => {
      e.preventDefault();
      toggleMenu();
    });

    // Close button inside menu
    const closeBtn = document.getElementById('mobile-menu-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        toggleMenu(true);
      });
    }

    // Auto-close on link click
    document.querySelectorAll('.mobile-link').forEach(link => {
      link.addEventListener('click', () => {
        toggleMenu(true);
      });
    });
  }

  // --- Package Selection & Modal Navigation ---
  window.selectPackage = function (packageName) {
    const email = localStorage.getItem('user_email') || 'Unknown';
    const payload = {
      fullName: 'Package Selection (VI)',
      email: email,
      phone: 'N/A',
      company: packageName,
      campaign: 'VietnamMade_Package_Selected',
      source: 'Package_Selection',
      tags: 'Package_Selected'
    };

    submitLead(payload);

    const modal = document.getElementById('package-success-modal');
    if (modal) {
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      const nameEl = document.getElementById('selected-package-name');
      if (nameEl) nameEl.textContent = packageName;
    }
  };

  window.closeSuccessModal = function () {
    const email = localStorage.getItem('user_email') || 'Unknown';
    const nameEl = document.getElementById('selected-package-name');
    const packageName = nameEl ? nameEl.textContent : 'Unknown';
    window.location.href = `global-sale/assessment.html?email=${encodeURIComponent(email)}&package=${encodeURIComponent(packageName)}`;
  };
});
