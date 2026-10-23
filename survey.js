/**
 * Page controller extracted from src/pages/survey/index.html.
 * Keeps HTML focused on markup while page behavior lives in source JS.
 */
        // Initialize Lucide Icons
        lucide.createIcons();

        let currentStep = 1;
        const totalSteps = 4;

        function updateUI() {
            // Update Navigation Bar
            for (let i = 1; i <= totalSteps; i++) {
                const navStep = document.getElementById(`nav-step-${i}`);
                const navIndicator = document.getElementById(`nav-indicator-${i}`);
                const stepContent = document.getElementById(`step-${i}`);

                // Reset styles
                navStep.className = 'flex-1 flex items-center justify-center gap-2 py-4 px-4 min-w-[160px] text-sm font-bold transition-colors relative';
                navIndicator.classList.add('hidden');
                stepContent.classList.add('hidden');
                stepContent.classList.remove('block');

                if (i === currentStep) {
                    // Active Step
                    navStep.classList.add('text-red-600', 'bg-white');
                    navIndicator.classList.remove('hidden');
                    stepContent.classList.remove('hidden');
                    stepContent.classList.add('block');
                } else if (i < currentStep) {
                    // Passed Step
                    navStep.classList.add('text-slate-700', 'bg-white/50');
                } else {
                    // Future Step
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

        // Handle Form Submission
        document.getElementById('survey-form').addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Kiểm tra tính hợp lệ
            const companyNameInput = document.getElementById('companyName');
            const emailInput = document.getElementById('company-email');
            const phoneInput = document.getElementById('company-phone');
            const hsCodeInput = document.getElementById('hsCode');
            
            if (!companyNameInput.checkValidity() || !emailInput.checkValidity() || !phoneInput.checkValidity()) {
                currentStep = 1; // Đưa về step 1 để hiển thị lỗi
                updateUI();
                if (!companyNameInput.checkValidity()) companyNameInput.reportValidity();
                else if (!emailInput.checkValidity()) emailInput.reportValidity();
                else phoneInput.reportValidity();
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

            const companyName = companyNameInput.value;
            document.getElementById('display-company-name').textContent = companyName;

            // Thu thập toàn bộ dữ liệu từ Form
            const formData = new FormData(this);
            const data = {};
            
            // Khai báo các trường có thể có nhiều checkbox được chọn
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
            data.action = 'submit_survey';
            data.campaign = data.utm_campaign || data.campaign || 'VietnamMade_Strategic_Survey';
            data.source_page = 'survey.html';
            data.package_label = data.package_label || 'Strategic Survey Intake';
            data.tags = data.tags || 'Strategic_Survey';
            localStorage.setItem('user_email', data.email || '');
            localStorage.setItem('user_phone', data.phone || '');
            localStorage.setItem('user_name', data.contactName || data.fullName || '');
            localStorage.setItem('user_company', data.companyName || data.company || '');

            // Hiện trạng thái đang xử lý (Loading indicator)
            const submitBtn = document.getElementById('btn-submit');
            const originalNodes = Array.from(submitBtn.childNodes).map(node => node.cloneNode(true));
            submitBtn.replaceChildren(document.createTextNode('Đang gửi thông tin... '));
            const loadingIcon = document.createElement('i');
            loadingIcon.setAttribute('data-lucide', 'loader');
            loadingIcon.className = 'w-5 h-5 animate-spin inline ml-1';
            submitBtn.appendChild(loadingIcon);
            submitBtn.disabled = true;
            lucide.createIcons(); // Vẽ lại icon loading xoay xoay

            // Link Web App của bạn đã được tích hợp trực tiếp và cấu hình chuẩn no-cors
            const GOOGLE_SHEETS_URL = "https://script.google.com/macros/s/AKfycbwjo_T_y__2eOwbr6vi4ynnUxEAx1Bg6C5IR4GwIEwqSvSQDV4HyqWFUB6_6PZKVog/exec";

            // Thực hiện gửi dữ liệu chuẩn nén chuỗi thô qua no-cors để tránh lỗi tiền kiểm của trình duyệt
            fetch(GOOGLE_SHEETS_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: {
                    'Content-Type': 'text/plain'
                },
                body: JSON.stringify(data)
            })
            .then(() => {
                showSuccessScreen();
            })
            .catch(error => {
                console.error("Lỗi gửi dữ liệu:", error);
                alert("Gửi dữ liệu thất bại. Xin vui lòng thử lại!");
                submitBtn.replaceChildren(...originalNodes.map(node => node.cloneNode(true)));
                submitBtn.disabled = false;
                lucide.createIcons();
            });
        });

        function showSuccessScreen() {
            document.getElementById('form-container').classList.add('hidden');
            document.getElementById('header-title').classList.add('hidden');
            document.getElementById('success-screen').classList.remove('hidden');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        // Initial setup
        updateUI();
