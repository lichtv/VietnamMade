// Initialize Lucide Icons
        lucide.createIcons();

        let currentStep = 1;
        const totalSteps = 5;
        let myRadarChart = null; // Biến lưu trữ đối tượng biểu đồ để destroy khi vẽ lại

        function updateUI() {
            // Update Navigation Bar
            for (let i = 1; i <= totalSteps; i++) {
                const navStep = document.getElementById(`nav-step-${i}`);
                const navIndicator = document.getElementById(`nav-indicator-${i}`);
                const stepContent = document.getElementById(`step-${i}`);

                // Reset styles
                navStep.className = 'flex-1 flex items-center justify-center gap-2 py-4 px-4 min-w-[200px] text-xs md:text-sm font-bold transition-colors relative';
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

        // Logic Phân tích dữ liệu Động để Tạo Báo Cáo
        function generateInteractiveReport(data) {
            const certCount = data.certifications ? data.certifications.length : 0;
            const presenceCount = data.usPresence ? data.usPresence.length : 0;
            const scopeCount = data.consultingScope ? data.consultingScope.length : 0;
            
            // Tính toán điểm số 7S dựa trên các khía cạnh trong PDF:
            // 1. Systems Score
            let systemsScore = 30;
            if (data.erpSystem || data.crmPlatform) systemsScore += 25;
            if (data.cybersecurityLevel === "Đạt chuẩn") systemsScore += 20;
            if (certCount > 0 && !data.certifications.includes("Chưa có")) systemsScore += 25;
            systemsScore = Math.min(systemsScore, 100);

            // 2. Structure Score
            let structureScore = 20;
            if (data.usEntity === "Đã thành lập") structureScore += 55;
            else if (data.usEntity === "Đang tiến hành") structureScore += 30;
            if (data.holdingCompany) structureScore += 25;
            structureScore = Math.min(structureScore, 100);

            // 3. Strategy Score
            let strategyScore = 30;
            if (presenceCount > 0 && !data.usPresence.includes("Chưa có hiện diện nào")) strategyScore += 30;
            if (data.expansionBudget && data.expansionBudget !== "") strategyScore += 20;
            if (data.targetICP) strategyScore += 20;
            strategyScore = Math.min(strategyScore, 100);

            // 4. Skills Score
            let skillsScore = 40;
            if (data.usp && data.usp.length > 10) skillsScore += 30;
            if (data.intellectualProperty) skillsScore += 30;
            skillsScore = Math.min(skillsScore, 100);

            // 5. Staff Score
            let staffScore = 30;
            let staffCount = 0;
            if (data.founderName) staffCount++;
            if (data.ceoName) staffCount++;
            if (data.cfoName) staffCount++;
            if (data.cooName) staffCount++;
            staffScore += staffCount * 15;
            staffScore = Math.min(staffScore, 100);

            // 6. Style Score
            let styleScore = 40;
            if (scopeCount > 0) styleScore += Math.min(scopeCount * 10, 40);
            if (data.brandMission || data.brandVision) styleScore += 20;
            styleScore = Math.min(styleScore, 100);

            // 7. Shared Values
            const sharedValuesScore = 85; 

            const setInlineMessage = (element, parts) => {
                element.replaceChildren();
                parts.forEach(part => {
                    if (typeof part === "string") {
                        element.append(document.createTextNode(part));
                        return;
                    }
                    const node = document.createElement(part.tag || "span");
                    if (part.className) node.className = part.className;
                    node.textContent = part.text || "";
                    element.append(node);
                });
            };

            // Hiển thị Nhận định chung
            const summaryBox = document.getElementById("7s-summary-text");
            if (systemsScore < 60 || structureScore < 60) {
                setInlineMessage(summaryBox, [
                    "Nội lực ở mức ",
                    { tag: "strong", text: "Khởi động (Baseline)" },
                    ". Doanh nghiệp sở hữu hệ sinh thái sản xuất tốt tại Việt Nam nhưng hệ thống tuân thủ quốc tế và cấu trúc pháp lý, dòng vốn thâm nhập Mỹ vẫn đang ở giai đoạn sơ khởi. Lộ trình của bạn đòi hỏi sự hỗ trợ sâu rộng từ các chuyên gia VISIA - Vườn ươm và Tăng tốc khởi nghiệp tác động Việt Nam để thiết lập nền móng vững chắc tại Mỹ."
                ]);
            } else {
                setInlineMessage(summaryBox, [
                    "Nội lực ở mức ",
                    { tag: "strong", text: "Sẵn sàng Bứt phá (High Market Potential)" },
                    ". Doanh nghiệp sở hữu cấu trúc quản trị chuyên nghiệp, công suất lớn và định vị rõ ràng. Ready2US sẽ đồng hành cùng bạn để tối ưu chuỗi cung ứng logistics 3PL và định vị thương hiệu VietnamMade tại thị trường Bắc Mỹ."
                ]);
            }

            // Vẽ Biểu Đồ Radar
            try {
                if (myRadarChart) {
                    myRadarChart.destroy(); // Xóa biểu đồ cũ tránh lỗi chồng lấn canvas
                }
                const ctx = document.getElementById('radarChart').getContext('2d');
                myRadarChart = new Chart(ctx, {
                    type: 'radar',
                    data: {
                        labels: ['Strategy (Chiến lược)', 'Structure (Cấu trúc)', 'Systems (Hệ thống)', 'Staff (Nhân sự)', 'Skills (Kỹ năng)', 'Style (Phong cách)', 'Shared Values'],
                        datasets: [{
                            label: 'Doanh nghiệp của bạn',
                            data: [strategyScore, structureScore, systemsScore, staffScore, skillsScore, styleScore, sharedValuesScore],
                            fill: true,
                            backgroundColor: 'rgba(220, 38, 38, 0.2)', // Red
                            borderColor: 'rgb(220, 38, 38)',
                            pointBackgroundColor: 'rgb(220, 38, 38)',
                            pointBorderColor: '#fff',
                            pointHoverBackgroundColor: '#fff',
                            pointHoverBorderColor: 'rgb(220, 38, 38)'
                        }, {
                            label: 'Chuẩn Thâm Nhập Mỹ',
                            data: [80, 80, 85, 75, 80, 75, 85],
                            fill: true,
                            backgroundColor: 'rgba(15, 23, 42, 0.05)', // Slate
                            borderColor: 'rgba(15, 23, 42, 0.3)',
                            pointBackgroundColor: 'rgba(15, 23, 42, 0.5)'
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 10 } } }
                        },
                        scales: {
                            r: {
                                angleLines: { display: true },
                                suggestedMin: 0,
                                suggestedMax: 100,
                                ticks: { display: false }
                            }
                        }
                    }
                });
            } catch (err) {
                console.error("Chart.js rendering failed:", err);
            }

            // 2. Cấu hình trạng thái Chuỗi Giá Trị (Value Chain Status)
            // Bước 1: Compliance
            const step1Badge = document.getElementById("chain-badge-1");
            const step1Icon = document.getElementById("chain-icon-1");
            const step1Desc = document.getElementById("chain-desc-1");
            if (certCount > 0 && !data.certifications.includes("Chưa có")) {
                step1Badge.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700 animate-pulse";
                step1Badge.textContent = "Đã đạt chuẩn";
                step1Icon.className = "w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-4 border-white shadow-md text-white bg-green-600";
                setInlineMessage(step1Desc, [
                    "Sở hữu chứng nhận: ",
                    { tag: "strong", className: "text-slate-800", text: data.certifications.join(", ") },
                    ". Tiếp tục rà soát rủi ro kiểm định an toàn và nhãn mác."
                ]);
            } else {
                step1Badge.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700";
                step1Badge.textContent = "Thiếu chứng nhận";
                step1Icon.className = "w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-4 border-white shadow-md text-white bg-red-600";
                setInlineMessage(step1Desc, [
                    { className: "text-red-600 font-medium", text: "Cảnh báo rủi ro cao:" },
                    " Chưa khai báo chứng nhận pháp lý Hoa Kỳ phù hợp. Dễ rủi ro ách tắc hải quan."
                ]);
            }

            // Bước 2: Logistics 3PL
            const step2Badge = document.getElementById("chain-badge-2");
            const step2Icon = document.getElementById("chain-icon-2");
            const step2Desc = document.getElementById("chain-desc-2");
            if (data.usPresence && data.usPresence.includes("Kho hàng tại Mỹ (US Warehouse)")) {
                step2Badge.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700";
                step2Badge.textContent = "Đã thiết lập";
                step2Icon.className = "w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-4 border-white shadow-md text-white bg-green-600";
                step2Desc.textContent = "Hạ tầng lưu kho 3PL đã sẵn sàng để xử lý đơn hàng cục bộ.";
            } else {
                step2Badge.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700";
                step2Badge.textContent = "Cần tối ưu 3PL";
                step2Icon.className = "w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-4 border-white shadow-md text-white bg-amber-500";
                setInlineMessage(step2Desc, [
                    { className: "text-amber-700 font-medium", text: "Đề xuất:" },
                    " Cần kết nối hệ thống kho bãi 3PL chặng cuối tại bờ Đông/Tây Hoa Kỳ để phân phối D2C/B2B mượt mà."
                ]);
            }

            // Bước 3: Go-to-market
            const step3Badge = document.getElementById("chain-badge-3");
            const step3Icon = document.getElementById("chain-icon-3");
            const step3Desc = document.getElementById("chain-desc-3");
            if (data.usPresence && (data.usPresence.includes("Đang bán trên Amazon/Shopify") || data.usPresence.includes("Khách hàng tại Mỹ (US Customers)"))) {
                step3Badge.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700";
                step3Badge.textContent = "Đã khởi động";
                step3Icon.className = "w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-4 border-white shadow-md text-white bg-green-600";
                step3Desc.textContent = "Doanh nghiệp đã có vết thương mại tại thị trường Mỹ.";
            } else {
                step3Badge.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700";
                step3Badge.textContent = "Chưa kích hoạt";
                step3Icon.className = "w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-4 border-white shadow-md text-white bg-amber-500";
                step3Desc.textContent = "Chưa tối ưu hóa kênh tiếp cận. Ready2US & VISIA sẽ hỗ trợ thiết lập và phân phối sỉ/lẻ.";
            }

            // Bước 4: IP Protection
            const step4Badge = document.getElementById("chain-badge-4");
            const step4Icon = document.getElementById("chain-icon-4");
            const step4Desc = document.getElementById("chain-desc-4");
            if (data.trademarkStatus && data.trademarkStatus === "Đã bảo hộ thành công") {
                step4Badge.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700";
                step4Badge.textContent = "Đã bảo hộ";
                step4Icon.className = "w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-4 border-white shadow-md text-white bg-green-600";
                step4Desc.textContent = "Thương hiệu đã được bảo vệ chính chủ tại Mỹ trước các rủi ro sao chép.";
            } else {
                step4Badge.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700";
                step4Badge.textContent = "Ưu tiên cao";
                step4Icon.className = "w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-4 border-white shadow-md text-white bg-amber-500";
                step4Desc.textContent = "Ưu tiên đăng ký bảo hộ nhãn hiệu (Trademark) với USPTO sớm nhất để tránh bị cướp thương hiệu.";
            }

            lucide.createIcons();
        }

        // Thay đổi cơ chế submit thủ công, chặn triệt để xung đột reload trang
        function submitSurvey() {
            const submitBtn = document.getElementById('btn-submit');
            if (submitBtn.disabled) return;

            // Kiểm tra tính hợp lệ của trường Tên doanh nghiệp trước khi cho phép submit
            const companyNameInput = document.getElementById('companyName');
            const primaryReasonsInput = document.getElementById('primaryReasons');
            const shortTermGoalsInput = document.getElementById('shortTermGoals');
            const revenueInput = document.getElementById('revenue');
            const usEntityInput = document.getElementById('usEntity');

            if (!companyNameInput.checkValidity()) {
                companyNameInput.reportValidity();
                currentStep = 1;
                updateUI();
                return;
            }
            if (!primaryReasonsInput.checkValidity() || !shortTermGoalsInput.checkValidity()) {
                if(!primaryReasonsInput.checkValidity()) primaryReasonsInput.reportValidity();
                else shortTermGoalsInput.reportValidity();
                currentStep = 3;
                updateUI();
                return;
            }
            if (!revenueInput.checkValidity() || !usEntityInput.checkValidity()) {
                if(!revenueInput.checkValidity()) revenueInput.reportValidity();
                else usEntityInput.reportValidity();
                currentStep = 4;
                updateUI();
                return;
            }

            const companyNameValue = companyNameInput.value;
            document.getElementById('report-company-title').textContent = companyNameValue;

            // Khởi tạo và thu thập dữ liệu bằng JavaScript thuần
            const form = document.getElementById('survey-form');
            const formData = new FormData(form);
            const data = {};
            
            // Khai báo các trường mảng
            const arrayKeys = ['certifications', 'usPresence', 'salesChannels', 'consultingScope', 'supportingDocuments', 'commercialDocuments'];
            arrayKeys.forEach(key => data[key] = []);

            formData.forEach((value, key) => {
                if (arrayKeys.includes(key)) {
                    data[key].push(value);
                } else {
                    data[key] = value;
                }
            });

            // Thiết lập trạng thái loading
            submitBtn.replaceChildren(document.createTextNode('Đang phân tích dữ liệu & Gửi lên Google Sheets... '));
            const loadingIcon = document.createElement('i');
            loadingIcon.setAttribute('data-lucide', 'loader');
            loadingIcon.className = 'w-5 h-5 animate-spin inline ml-1';
            submitBtn.appendChild(loadingIcon);
            submitBtn.disabled = true;
            lucide.createIcons();

            const GOOGLE_SHEETS_URL = "https://script.google.com/macros/s/AKfycbwZu2IYx1LKb84evI7yUFqLOAAvzIrrFFGcMqTiX-U5jZpbDYmMaSZTGTdmdLnTerIl/exec";

            // Thực hiện gửi dữ liệu an toàn
            fetch(GOOGLE_SHEETS_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: {
                    'Content-Type': 'text/plain'
                },
                body: JSON.stringify(data)
            })
            .then(() => {
                try {
                    generateInteractiveReport(data);
                } catch (reportError) {
                    console.error("Report generation failed:", reportError);
                }
                showSuccessScreen();
            })
            .catch(error => {
                console.error("Lỗi gửi dữ liệu:", error);
                // Trường hợp ngoại lệ mạng/offline vẫn cố gắng dựng báo cáo tại chỗ để cải thiện tối đa UX
                try {
                    generateInteractiveReport(data);
                } catch (reportError) {
                    console.error("Fallback report generation failed:", reportError);
                }
                showSuccessScreen();
            });
        }

        function showSuccessScreen() {
            // Ẩn form chính và tiêu đề
            document.getElementById('form-container').classList.add('hidden');
            document.getElementById('header-title').classList.add('hidden');
            
            // Hiển thị báo cáo kết quả động
            document.getElementById('report-screen').classList.remove('hidden');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        // Initial setup
        updateUI();
