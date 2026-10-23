/**
 * VietnamMade survey submit helpers.
 * Keeps Apps Script no-cors payload behavior consistent across survey pages.
 */
(function(root) {
  function collectFormPayload(form, arrayKeys) {
    var data = {};
    var arrays = arrayKeys || [];
    arrays.forEach(function(key) { data[key] = []; });

    new FormData(form).forEach(function(value, key) {
      if (arrays.indexOf(key) !== -1) {
        data[key].push(value);
      } else {
        data[key] = value;
      }
    });
    return data;
  }

  function mergeTracking(data, tracker) {
    var tracking = tracker && tracker.getTrackingData ? tracker.getTrackingData() : {};
    data.utm_source = tracking.utm_source || '';
    data.utm_medium = tracking.utm_medium || '';
    data.utm_campaign = tracking.utm_campaign || '';
    data.utm_content = tracking.utm_content || '';
    data.utm_term = tracking.utm_term || '';
    return data;
  }

  root.VietnamMadeSurveyModules = root.VietnamMadeSurveyModules || {};
  root.VietnamMadeSurveyModules.submit = {
    collectFormPayload: collectFormPayload,
    mergeTracking: mergeTracking
  };
})(window);

/**
 * VietnamMade assessment score engine.
 * Pure scoring logic shared by assessment pages and tests.
 */
(function(root) {
  function calculateReadiness(data) {
    var payload = data || {};
    var certCount = payload.certifications ? payload.certifications.length : 0;
    var presenceCount = payload.usPresence ? payload.usPresence.length : 0;
    var scopeCount = payload.consultingScope ? payload.consultingScope.length : 0;

    var scores = {
      systems: Math.min(30 + (certCount * 15), 100),
      structure: payload.usEntity === 'Đã thành lập' ? 95 : (payload.usEntity === 'Đang tiến hành' ? 65 : 30),
      strategy: Math.min(40 + (presenceCount * 20), 100),
      skills: payload.usp && payload.usp.length > 20 ? 80 : 50,
      staff: payload.contactName ? 85 : 45,
      style: Math.min(50 + (scopeCount * 10), 95),
      sharedValues: 85
    };

    var readinessScore = Math.round((
      scores.systems +
      scores.structure +
      scores.strategy +
      scores.skills +
      scores.staff +
      scores.style +
      scores.sharedValues
    ) / 7);

    return {
      readinessScore: readinessScore,
      isQualified: readinessScore >= 70,
      scores: scores
    };
  }

  root.VietnamMadeSurveyModules = root.VietnamMadeSurveyModules || {};
  root.VietnamMadeSurveyModules.scoreEngine = {
    calculateReadiness: calculateReadiness
  };
})(window);

        function safeCreateIcons() {
            if (window.lucide && typeof window.lucide.createIcons === 'function') {
                window.lucide.createIcons();
            }
        }

        function hasChartJs() {
            return typeof window.Chart === 'function';
        }

        safeCreateIcons();

        let currentStep = 1;
        const totalSteps = 4;
        let myRadarChart = null;

        // URL Web App Apps Script Chiến Dịch
        const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbwjo_T_y__2eOwbr6vi4ynnUxEAx1Bg6C5IR4GwIEwqSvSQDV4HyqWFUB6_6PZKVog/exec";
        const TEMPLATE_TOKEN_PATTERN = /^\s*\{\{[^}]+\}\}\s*$/;

        function sanitizePrefillValue(value) {
            if (typeof value !== 'string') return '';
            const normalized = value.trim();
            if (!normalized || TEMPLATE_TOKEN_PATTERN.test(normalized)) {
                return '';
            }
            return normalized;
        }

        // --- CRO Optimization: Prefill & Smart Skip Step 1 ---
        function runCroAutoSetup() {
            const tracking = window.AgosTracker ? window.AgosTracker.getTrackingData() : {};
            const urlParams = new URLSearchParams(window.location.search);
            const emailVal = sanitizePrefillValue(urlParams.get('email')) || sanitizePrefillValue(tracking.email) || sanitizePrefillValue(localStorage.getItem('user_email'));
            const phoneVal = sanitizePrefillValue(urlParams.get('phone')) || sanitizePrefillValue(tracking.phone) || sanitizePrefillValue(localStorage.getItem('user_phone'));
            const nameVal = sanitizePrefillValue(urlParams.get('fullName')) || sanitizePrefillValue(urlParams.get('name')) || sanitizePrefillValue(localStorage.getItem('user_name'));
            const companyVal = sanitizePrefillValue(urlParams.get('company')) || sanitizePrefillValue(localStorage.getItem('user_company'));

            let hasContact = false;

            if (emailVal) {
                document.getElementById('company-email').value = emailVal;
                localStorage.setItem('user_email', emailVal);
                hasContact = true;
            }
            if (phoneVal) {
                document.getElementById('company-phone').value = phoneVal;
                localStorage.setItem('user_phone', phoneVal);
            }
            if (nameVal) {
                document.getElementById('contactName').value = nameVal;
                localStorage.setItem('user_name', nameVal);
            }
            if (companyVal) {
                document.getElementById('companyName').value = companyVal;
                localStorage.setItem('user_company', companyVal);
            }

            // Nếu đã đầy đủ Email và Tên Doanh nghiệp từ form trước, tự động nhảy sang Step 2 để tránh nhập lại phiền phức!
            if (emailVal && companyVal) {
                // Ẩn cụm thông tin liên hệ và tự điền
                document.getElementById('contact-info-fields').classList.add('hidden');
                
                // Nhảy thẳng sang Step 2
                currentStep = 2;
                updateUI();
                
                // Thêm một tip nhỏ động viên
                const tipDiv = document.createElement('div');
                tipDiv.className = 'bg-green-50 border border-green-100 p-4 rounded-xl mb-6 text-sm text-green-700 font-medium flex items-center gap-2 animate-fadeIn';
                tipDiv.innerHTML = '<i data-lucide="sparkles" class="w-5 h-5 shrink-0"></i> Nhận diện thông tin cũ của bạn! Tự động chuyển qua Phần 2 để tiết kiệm thời gian.';
                document.getElementById('form-container').insertBefore(tipDiv, document.getElementById('survey-form'));
                safeCreateIcons();
            }
        }

        function updateUI() {
            // Update Navigation Bar
            for (let i = 1; i <= totalSteps; i++) {
                const navStep = document.getElementById(`nav-step-${i}`);
                const navIndicator = document.getElementById(`nav-indicator-${i}`);
                const stepContent = document.getElementById(`step-${i}`);

                navStep.className = 'flex-1 flex items-center justify-center gap-2 py-4 px-4 min-w-[160px] text-sm font-bold transition-colors relative';
                navIndicator.classList.add('hidden');
                stepContent.classList.add('hidden');
                stepContent.classList.remove('block');

                if (i === currentStep) {
                    navStep.classList.add('text-red-600', 'bg-white');
                    navIndicator.classList.remove('hidden');
                    stepContent.classList.remove('hidden');
                    stepContent.classList.add('block');
                } else if (i < currentStep) {
                    navStep.classList.add('text-slate-700', 'bg-white/50');
                } else {
                    navStep.classList.add('text-slate-400');
                }
            }

            // Update Buttons
            const btnPrev = document.getElementById('btn-prev');
            const btnNext = document.getElementById('btn-next');
            const btnSubmit = document.getElementById('btn-submit');

            if (currentStep === 1) {
                btnPrev.classList.add('opacity-0', 'cursor-default');
                btnPrev.classList.remove('text-slate-600', 'hover:bg-slate-100');
                btnPrev.disabled = true;
            } else {
                btnPrev.classList.remove('opacity-0', 'cursor-default');
                btnPrev.classList.add('text-slate-600', 'hover:bg-slate-100');
                btnPrev.disabled = false;
            }

            if (currentStep === totalSteps) {
                btnNext.classList.add('hidden');
                btnSubmit.classList.remove('hidden');
                btnSubmit.classList.add('flex');
            } else {
                btnNext.classList.remove('hidden');
                btnNext.classList.add('flex');
                btnSubmit.classList.add('hidden');
                btnSubmit.classList.remove('flex');
            }
        }

        function handleNext() {
            const currentStepDiv = document.getElementById(`step-${currentStep}`);
            const inputs = currentStepDiv.querySelectorAll('input[required], select[required], textarea[required]');
            let isValid = true;
            
            inputs.forEach(input => {
                if (!input.checkValidity()) {
                    input.reportValidity();
                    isValid = false;
                }
            });

            if (isValid && currentStep === 2) {
                const hsCodeInput = document.getElementById('hsCode');
                if (hsCodeInput) {
                    const hsCodeVal = hsCodeInput.value.trim();
                    if (hsCodeVal && !/^\d{6,}$/.test(hsCodeVal)) {
                        alert("Mã HS Code phải chứa tối thiểu 6 chữ số (chỉ bao gồm số). Ví dụ: 940320");
                        hsCodeInput.focus();
                        isValid = false;
                    }
                }
            }

            if (isValid && currentStep < totalSteps) {
                currentStep++;
                updateUI();
                window.scrollTo({ top: document.getElementById('form-container').offsetTop - 100, behavior: 'smooth' });
            }
        }

        function handlePrev() {
            if (currentStep > 1) {
                currentStep--;
                updateUI();
                window.scrollTo({ top: document.getElementById('form-container').offsetTop - 100, behavior: 'smooth' });
            }
        }

        // Logic tính toán McKinsey 7S và Phân nhánh Kết quả
        function generateInteractiveReport(data) {
            const scoreEngine = window.VietnamMadeSurveyModules && window.VietnamMadeSurveyModules.scoreEngine;
            const scoreResult = scoreEngine ? scoreEngine.calculateReadiness(data) : { readinessScore: 0, isQualified: false, scores: {} };
            const readinessScore = scoreResult.readinessScore;
            const scores = scoreResult.scores || {};

            // Cập nhật điểm số lên UI
            const scoreContainer = document.getElementById('score-container');
            const scoreNum = document.getElementById('readiness-score-num');
            scoreNum.textContent = readinessScore;

            const summaryBox = document.getElementById("7s-summary-text");
            const setInlineMessage = (element, text) => { element.textContent = text; };

            // Phân nhánh hiển thị theo điểm số
            const isQualified = scoreResult.isQualified;
            const ctaTitle = document.getElementById('cta-title');
            const ctaDesc = document.getElementById('cta-desc');
            const ctaButtonContainer = document.getElementById('cta-button-container');
            const reportStatusIcon = document.getElementById('report-status-icon');
            const reportClassification = document.getElementById('report-classification');

            if (isQualified) {
                // Đủ điểm: Đạt chuẩn, hướng tư vấn 1-1
                scoreContainer.className = "flex items-center gap-3 bg-green-50 border border-green-200 px-6 py-3 rounded-2xl shrink-0";
                scoreNum.className = "text-3xl font-black text-green-600";
                reportStatusIcon.className = "w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center shrink-0";
                reportClassification.className = "text-xs font-bold text-green-600 uppercase tracking-wider";
                reportClassification.textContent = "Năng lực Sẵn Sàng (High Potential)";
                
                setInlineMessage(summaryBox, "Nội lực ở mức Tương đối sẵn sàng (High Potential). Doanh nghiệp sở hữu hệ thống tuân thủ hoặc các vết thương mại phù hợp. Tập trung tối ưu chuỗi logistics 3PL và liên kết phân phối B2B để bứt phá sản lượng.");

                // Cập nhật CTA Tư vấn 1-1
                ctaTitle.textContent = "Đặt lịch hẹn Nhận Khuyến nghị Tư vấn 1-1 Ngay";
                ctaDesc.textContent = "Chúc mừng! Doanh nghiệp của bạn đạt điều kiện thâm nhập thị trường Mỹ qua chương trình Global Sale. Chuyên viên Ready2US và VISIA đã chuẩn bị sẵn một lịch làm việc chuyên sâu 1-1 để chuyển giao Lộ trình cụ thể cho bạn.";
                ctaButtonContainer.innerHTML = `
                    <a href="https://calendar.app.google/dp8t9Kaof4e6BzBMA" target="_blank" rel="noopener noreferrer" 
                       class="bg-white text-red-600 px-8 py-3.5 rounded-full font-bold text-base hover:bg-slate-100 transition shadow-lg inline-flex items-center gap-2 uppercase tracking-wider">
                        <i data-lucide="calendar" class="w-5 h-5"></i> Đặt Lịch Tư Vấn 1-1 Nhận Lộ Trình
                    </a>
                `;
            } else {
                // Dưới điểm chuẩn: Chào Masterclass
                scoreContainer.className = "flex items-center gap-3 bg-amber-50 border border-amber-200 px-6 py-3 rounded-2xl shrink-0";
                scoreNum.className = "text-3xl font-black text-amber-600";
                reportStatusIcon.className = "w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center shrink-0";
                reportClassification.className = "text-xs font-bold text-amber-600 uppercase tracking-wider";
                reportClassification.textContent = "Năng lực Khởi động (Baseline)";

                setInlineMessage(summaryBox, "Nội lực ở mức Khởi động (Baseline). Doanh nghiệp sở hữu sản phẩm tốt nhưng các rào cản về hệ thống kiểm định pháp lý (FDA/UL) và cấu trúc pháp nhân tại Mỹ chưa hoàn thiện. Cần bồi dưỡng nghiệp vụ chặng đầu.");

                // Cập nhật CTA Masterclass
                ctaTitle.textContent = "Khuyến nghị Tham gia Chương trình Masterclass Thực Chiến";
                ctaDesc.textContent = "Dựa trên điểm số đánh giá, doanh nghiệp cần tối ưu hóa nội lực và tìm hiểu kỹ quy định tiêu chuẩn Mỹ để tránh sai lầm và chi phí đắt đỏ chặng đầu. Chúng tôi khuyến nghị bạn tham gia Masterclass Chiến Lược Xuất Khẩu 2026.";
                
                const emailParam = encodeURIComponent(data.email || '');
                ctaButtonContainer.innerHTML = `
                    <a href="../masterclass/index.html?email=${emailParam}&from=assessment_fail" 
                       class="bg-white text-amber-600 px-8 py-3.5 rounded-full font-bold text-base hover:bg-slate-100 transition shadow-lg inline-flex items-center gap-2 uppercase tracking-wider">
                        <i data-lucide="award" class="w-5 h-5"></i> Đăng Ký Tham Gia Masterclass
                    </a>
                `;
            }

            // Ghi nhận tag/package_label để gửi lên Apps Script
            data.package_label = isQualified ? "Global Sale (Readiness >= 70)" : "Masterclass Recommendation (Readiness < 70)";
            data.tags = isQualified ? 'Assessment_Qualified' : 'Assessment_Masterclass_Route';
            data.score = readinessScore;

            // Render Timeline
            const certCount = data.certifications ? data.certifications.length : 0;
            // Bước 1: Compliance
            const step1Badge = document.getElementById("chain-badge-1");
            const step1Icon = document.getElementById("chain-icon-1");
            const step1Desc = document.getElementById("chain-desc-1");
            if (certCount > 0 && !data.certifications.includes("Chưa có")) {
                step1Badge.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700";
                step1Badge.textContent = "Đã tích lũy";
                step1Icon.className = "w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-4 border-white shadow-md text-white bg-green-600";
                step1Desc.textContent = "Sở hữu chứng nhận: " + data.certifications.join(", ") + ". Đủ điều kiện ban đầu.";
            } else {
                step1Badge.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700";
                step1Badge.textContent = "Thiếu pháp lý Mỹ";
                step1Icon.className = "w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-4 border-white shadow-md text-white bg-red-600";
                step1Desc.textContent = "Chưa có chứng nhận pháp lý Hoa Kỳ (FDA/UL/ASTM...). Cần tư vấn kiểm định.";
            }

            // Bước 2: Logistics 3PL
            const step2Badge = document.getElementById("chain-badge-2");
            const step2Icon = document.getElementById("chain-icon-2");
            const step2Desc = document.getElementById("chain-desc-2");
            if (data.usPresence && data.usPresence.includes("Đã có Kho bãi")) {
                step2Badge.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700";
                step2Badge.textContent = "Đã thiết lập";
                step2Icon.className = "w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-4 border-white shadow-md text-white bg-green-600";
                step2Desc.textContent = "Hạ tầng lưu kho 3PL chặng cuối đã sẵn sàng.";
            } else {
                step2Badge.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700";
                step2Badge.textContent = "Chưa kết nối";
                step2Icon.className = "w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-4 border-white shadow-md text-white bg-amber-500";
                step2Desc.textContent = "Cần thiết lập hệ thống lưu kho, xử lý đơn hàng 3PL chặng cuối tại Mỹ.";
            }

            // Bước 3: Go-to-market
            const step3Badge = document.getElementById("chain-badge-3");
            const step3Icon = document.getElementById("chain-icon-3");
            const step3Desc = document.getElementById("chain-desc-3");
            if (data.usPresence && (data.usPresence.includes("Đang bán trên Amazon/Shopify") || data.usPresence.includes("Đã có Khách hàng Mỹ"))) {
                step3Badge.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700";
                step3Badge.textContent = "Đã khởi động";
                step3Icon.className = "w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-4 border-white shadow-md text-white bg-green-600";
                step3Desc.textContent = "Đã có vết thương mại hoặc doanh thu thực tế từ khách hàng Mỹ.";
            } else {
                step3Badge.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700";
                step3Badge.textContent = "Chưa kích hoạt";
                step3Icon.className = "w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-4 border-white shadow-md text-white bg-amber-500";
                step3Desc.textContent = "Chưa tối ưu hóa kênh tiếp cận B2B sỉ hoặc D2C. Sẽ tư vấn định hướng.";
            }

            // Bước 4: IP Protection
            const step4Badge = document.getElementById("chain-badge-4");
            const step4Icon = document.getElementById("chain-icon-4");
            const step4Desc = document.getElementById("chain-desc-4");
            if (data.consultingScope && data.consultingScope.includes("Bảo hộ Sở hữu Trí tuệ")) {
                step4Badge.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700";
                step4Badge.textContent = "Ưu tiên tư vấn";
                step4Icon.className = "w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-4 border-white shadow-md text-white bg-amber-500";
                step4Desc.textContent = "Cần đăng ký sớm nhãn hiệu (Trademark) để bảo vệ tài sản sở hữu trí tuệ.";
            } else {
                step4Badge.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-600";
                step4Badge.textContent = "Khuyến nghị";
                step4Icon.className = "w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-4 border-white shadow-md text-white bg-slate-400";
                step4Desc.textContent = "Khuyến khích đăng ký nhãn hiệu với USPTO để tránh nguy cơ hàng nhái.";
            }

            // Render Chart if Chart.js is available; the report must still work when CDN assets fail.
            const radarCanvas = document.getElementById('radarChart');
            if (radarCanvas && hasChartJs()) {
                const ctx = radarCanvas.getContext('2d');
                
                // Hủy chart cũ nếu tồn tại
                if (myRadarChart) {
                    myRadarChart.destroy();
                }

                myRadarChart = new Chart(ctx, {
                    type: 'radar',
                    data: {
                        labels: ['Hệ thống (Systems)', 'Cấu trúc (Structure)', 'Chiến lược (Strategy)', 'Kỹ năng (Skills)', 'Nhân sự (Staff)', 'Phong cách (Style)', 'Giá trị (Values)'],
                        datasets: [{
                            label: 'Doanh nghiệp của bạn',
                            data: [
                                scores.systems,
                                scores.structure,
                                scores.strategy,
                                scores.skills,
                                scores.staff,
                                scores.style,
                                scores.sharedValues
                            ],
                            backgroundColor: 'rgba(239, 68, 68, 0.2)',
                            borderColor: 'rgba(239, 68, 68, 0.9)',
                            pointBackgroundColor: 'rgba(239, 68, 68, 1)',
                            pointBorderColor: '#fff',
                            pointHoverBackgroundColor: '#fff',
                            pointHoverBorderColor: 'rgba(239, 68, 68, 1)',
                            borderWidth: 2
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: true,
                        plugins: {
                            legend: {
                                display: false
                            }
                        },
                        scales: {
                            r: {
                                angleLines: {
                                    display: true,
                                    color: 'rgba(0, 0, 0, 0.05)'
                                },
                                grid: {
                                    color: 'rgba(0, 0, 0, 0.05)'
                                },
                                suggestedMin: 0,
                                suggestedMax: 100,
                                ticks: {
                                    stepSize: 20,
                                    display: false
                                },
                                pointLabels: {
                                    font: {
                                        size: 9,
                                        weight: '600'
                                    },
                                    color: '#475569'
                                }
                            }
                        }
                    }
                });
            }

            safeCreateIcons();
        }

        function submitSurvey() {
            const submitBtn = document.getElementById('btn-submit');
            if (submitBtn.disabled) return;

            // Kiểm tra tính hợp lệ
            const companyNameInput = document.getElementById('companyName');
            const contactNameInput = document.getElementById('contactName');
            const emailInput = document.getElementById('company-email');
            const phoneInput = document.getElementById('company-phone');
            const hsCodeInput = document.getElementById('hsCode');

            if (!companyNameInput.checkValidity() || !contactNameInput.checkValidity() || !emailInput.checkValidity() || !phoneInput.checkValidity()) {
                currentStep = 1;
                updateUI();
                if (!emailInput.checkValidity()) emailInput.reportValidity();
                else if (!phoneInput.checkValidity()) phoneInput.reportValidity();
                else if (!companyNameInput.checkValidity()) companyNameInput.reportValidity();
                else contactNameInput.reportValidity();
                return;
            }

            if (hsCodeInput) {
                const hsCodeVal = hsCodeInput.value.trim();
                if (hsCodeVal && !/^\d{6,}$/.test(hsCodeVal)) {
                    currentStep = 2; // Đưa về step 2 để hiển thị lỗi
                    updateUI();
                    alert("Mã HS Code phải chứa tối thiểu 6 chữ số (chỉ bao gồm số). Ví dụ: 940320");
                    hsCodeInput.focus();
                    return;
                }
            }

            const companyNameValue = companyNameInput.value;
            document.getElementById('report-company-title').textContent = companyNameValue;

            // Thu thập dữ liệu
            const form = document.getElementById('survey-form');
            const formData = new FormData(form);
            const data = {};
            
            const arrayKeys = ['certifications', 'usPresence', 'consultingScope'];
            arrayKeys.forEach(key => data[key] = []);

            formData.forEach((value, key) => {
                if (arrayKeys.includes(key)) {
                    data[key].push(value);
                } else {
                    data[key] = value;
                }
            });

            // Gộp thông tin UTM tracking
            const tracking = window.AgosTracker ? window.AgosTracker.getTrackingData() : {};
            data.utm_source = tracking.utm_source || '';
            data.utm_medium = tracking.utm_medium || '';
            data.utm_campaign = tracking.utm_campaign || '';
            data.utm_content = tracking.utm_content || '';
            data.utm_term = tracking.utm_term || '';

            // Thiết lập trạng thái loading
            submitBtn.textContent = 'Đang phân tích & gửi dữ liệu... ';
            const loadingIcon = document.createElement('i');
            loadingIcon.setAttribute('data-lucide', 'loader');
            loadingIcon.className = 'w-5 h-5 animate-spin inline ml-1';
            submitBtn.appendChild(loadingIcon);
            submitBtn.disabled = true;
            safeCreateIcons();

            // Tính toán report tại chỗ trước
            generateInteractiveReport(data);

            // Đồng bộ dữ liệu lên Google Sheets & CRM
            fetch(WEB_APP_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: {
                    'Content-Type': 'text/plain'
                },
                body: JSON.stringify(data)
            })
            .then(() => {
                // Lưu trạng thái đã hoàn thành khảo sát
                localStorage.setItem('assessment_completed', 'true');
                localStorage.setItem('user_email', data.email);
                showSuccessScreen();
            })
            .catch(error => {
                console.error("Lỗi gửi dữ liệu:", error);
                // Vẫn hiển thị kết quả cho khách hàng kể cả mất mạng
                showSuccessScreen();
            });
        }

        function showSuccessScreen() {
            document.getElementById('form-container').classList.add('hidden');
            document.getElementById('header-title').classList.add('hidden');
            document.getElementById('report-screen').classList.remove('hidden');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        // Chạy khởi tạo
        window.addEventListener('DOMContentLoaded', () => {
            runCroAutoSetup();
            updateUI();
        });
