const CAMPAIGN_CONFIG = {
          scriptUrl: "https://script.google.com/macros/s/AKfycbwjo_T_y__2eOwbr6vi4ynnUxEAx1Bg6C5IR4GwIEwqSvSQDV4HyqWFUB6_6PZKVog/exec",
          zaloSupportUrl: "https://zalo.me/0981270222",
          zaloGroupUrl: "https://zalo.me/g/ubory6ztu9keuwofc584"
      };

      const SCRIPT_URL = CAMPAIGN_CONFIG.scriptUrl;

      function captureCheckoutLead(form, txCode, amount, packageLabel) {
          const formData = new FormData(form);
          const tracking = window.AgosTracker ? window.AgosTracker.getTrackingData() : {};
          
          const trackingNote = 'Lead captured before payment QR step' + 
                               (tracking.utm_source ? ` | Source: ${tracking.utm_source}` : '') +
                               (tracking.utm_medium ? ` | Medium: ${tracking.utm_medium}` : '') +
                               (tracking.utm_content ? ` | Content: ${tracking.utm_content}` : '');

          const payload = {
              action: 'capture_lead',
              campaign: tracking.utm_campaign || formData.get('campaign') || 'Masterclass_Registration',
              source_page: 'masterclass.html',
              full_name: formData.get('fullName') || '',
              email: formData.get('email') || '',
              phone: formData.get('phone') || '',
              company_name: formData.get('companyName') || '',
              package_value: amount,
              package_label: packageLabel,
              tx_code: txCode,
              utm_source: tracking.utm_source || '',
              utm_medium: tracking.utm_medium || '',
              utm_campaign: tracking.utm_campaign || '',
              utm_content: tracking.utm_content || '',
              utm_term: tracking.utm_term || '',
              tags: 'Masterclass_Checkout',
              note: trackingNote
          };

          fetch(SCRIPT_URL, {
              method: 'POST',
              mode: 'no-cors',
              headers: { 'Content-Type': 'text/plain;charset=utf-8' },
              body: JSON.stringify(payload),
              keepalive: true
          }).catch((error) => {
              console.warn('Lead capture failed before checkout QR.', error);
          });
      }

      function handleCheckout(e) {
          e.preventDefault();
          
          // Get selected package amount
          const selectEl = document.getElementById('packageSelect');
          const amount = selectEl.value; // "5900000" or "14900000"
          const packageLabel = selectEl.options[selectEl.selectedIndex].text;
          
          // Update QR code dynamically (VietQR API format)
          const qrImg = document.getElementById('qrCodeImg');
          // Fake a unique transfer content
          const txCode = 'AGOS' + Math.floor(1000 + Math.random() * 9000);
          document.getElementById('contentValue').innerText = txCode;

          qrImg.src = `https://img.vietqr.io/image/techcombank-7999357999-compact2.png?amount=${amount}&addInfo=${txCode}&accountName=READY2US`;
          
          // Update amount text
          const formatter = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });
          const formattedAmount = formatter.format(amount).replace('₫', 'VND');
          document.getElementById('amountValue').innerText = formattedAmount;
          document.getElementById('amountTextQr').innerText = formattedAmount.replace('VND', 'đ');

          // Lưu txCode vào biến global để check thủ công
          window.currentTxCode = txCode;

          captureCheckoutLead(e.target, txCode, amount, packageLabel);

          // Transition UI to Step 2
          const step1 = document.getElementById('step1');
          const step2 = document.getElementById('step2');
          
          step1.style.opacity = '0';
          setTimeout(() => {
              step1.classList.add('hidden');
              step2.classList.remove('hidden');
              
              startCountdown();

              setTimeout(() => {
                  step2.style.opacity = '1';
              }, 50);
          }, 300);
      }

      // Xử lý đọc file biên lai và chuyển thành Base64
      function handleReceiptSelected(input) {
          const file = input.files[0];
          if (!file) return;
          
          const label = document.getElementById('receiptFileLabel');
          label.textContent = `Đang nạp biên lai: ${file.name}...`;
          label.classList.remove('hidden');
          
          const reader = new FileReader();
          reader.onload = function(e) {
              const base64Data = e.target.result.split(',')[1];
              const mimeType = e.target.result.split(',')[0].split(':')[1].split(';')[0];
              
              window.receiptFileBase64 = base64Data;
              window.receiptFileName = file.name;
              window.receiptFileMimeType = mimeType;
              
              label.textContent = '';
              label.append('Đã đính kèm biên lai: ');
              const fileNameStrong = document.createElement('strong');
              fileNameStrong.textContent = file.name;
              label.append(fileNameStrong, ` (${(file.size / 1024).toFixed(1)} KB)`);
              document.getElementById('verifyMessage').classList.add('hidden');
          };
          reader.onerror = function() {
              alert("Lỗi khi đọc file ảnh. Vui lòng thử lại!");
              label.classList.add('hidden');
          };
          reader.readAsDataURL(file);
      }

      // Xử lý Click "Tôi đã thanh toán"
      async function manualCheckPayment() {
          const chkPaid = document.getElementById('chkPaid');
          const msg = document.getElementById('verifyMessage');
          
          if (!chkPaid || !chkPaid.checked) {
              msg.textContent = "Vui lòng tích chọn xác nhận đã chuyển khoản trước khi tiếp tục!";
              msg.classList.remove('hidden');
              return;
          }

          if (window.receiptFileBase64) {
              // Upload receipt if provided (optional)
              const btn = document.getElementById('btnVerifyPayment');
              const originalText = btn.innerHTML;
              
              btn.innerHTML = '<span class="animate-spin">⏳</span> Đang tải biên lai lên hệ thống...';
              btn.disabled = true;
              btn.classList.add('opacity-50');
              msg.classList.add('hidden');

              try {
                  await fetch(SCRIPT_URL, {
                      method: 'POST',
                      mode: 'no-cors',
                      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                      body: JSON.stringify({
                          action: 'upload_receipt',
                          tx_code: window.currentTxCode,
                          file_content: window.receiptFileBase64,
                          file_name: window.receiptFileName,
                          mime_type: window.receiptFileMimeType
                      })
                  });
              } catch(err) {
                  console.warn('Receipt upload error (non-blocking):', err);
              }
          }

          // Proceed to success regardless
          document.getElementById('paymentActionArea').classList.add('hidden');
          const statusEl = document.getElementById('paymentStatus');
          if(statusEl) {
              statusEl.classList.remove('hidden');
              setTimeout(() => {
                  window.location.href = CAMPAIGN_CONFIG.zaloGroupUrl;
              }, 2500);
          }

      }

      function copyToClipboard(elementId) {
          const text = document.getElementById(elementId).innerText.replace(/ VND/g, '').replace(/\./g, '');
          navigator.clipboard.writeText(text).then(() => {
              alert("Đã sao chép: " + text);
          });
      }

      function cancelPayment(e) {
          e.preventDefault();
          const step1 = document.getElementById('step1');
          const step2 = document.getElementById('step2');
          step2.style.opacity = '0';
          setTimeout(() => {
              step2.classList.add('hidden');
              step1.classList.remove('hidden');
              setTimeout(() => step1.style.opacity = '1', 50);
          }, 300);
      }

      const zaloSupportLink = document.getElementById('zalo-support-link');
      if (zaloSupportLink) {
          zaloSupportLink.href = CAMPAIGN_CONFIG.zaloSupportUrl;
      }

      function startCountdown() {
          let duration = 15 * 60; // 15 minutes
          const display = document.getElementById('countdownTimer');
          const timer = setInterval(function () {
              let minutes = parseInt(duration / 60, 10);
              let seconds = parseInt(duration % 60, 10);

              minutes = minutes < 10 ? "0" + minutes : minutes;
              seconds = seconds < 10 ? "0" + seconds : seconds;

              display.textContent = minutes + ":" + seconds;

              if (--duration < 0) {
                  clearInterval(timer);
                  display.textContent = "00:00";
              }
          }, 1000);
      }

      const backToTopButton = document.getElementById('back-to-top');
      if (backToTopButton) {
          window.addEventListener('scroll', () => {
              if (window.scrollY > 300) {
                  backToTopButton.classList.remove('opacity-0', 'invisible');
                  backToTopButton.classList.add('opacity-100', 'visible');
              } else {
                  backToTopButton.classList.add('opacity-0', 'invisible');
                  backToTopButton.classList.remove('opacity-100', 'visible');
              }
          });

          backToTopButton.addEventListener('click', () => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
          });
      }
