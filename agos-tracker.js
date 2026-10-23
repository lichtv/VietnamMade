/**
 * AGOS Centralized Inbound Tracking & CRO Prefill Script
 * =====================================================
 * Bootstraps modular UTM/session/hidden-field helpers for VietnamMade & Ready2US pages.
 * Public compatibility contract: window.AgosTracker.getTrackingData() and injectTrackingFields().
 */
(function(root) {
    var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
    var modules = root.AgosTrackingModules || {};
    var storage = root.localStorage;

    function cleanValue(value) {
        return value == null ? '' : String(value).trim();
    }

    function fallbackGetSearchParams(win) {
        var targetWindow = win || root;
        return new URLSearchParams((targetWindow.location && targetWindow.location.search) || '');
    }

    function fallbackPersistUtmFromUrl(targetStorage, params) {
        UTM_KEYS.forEach(function(key) {
            var value = cleanValue(params.get(key));
            if (value) targetStorage.setItem(key, value);
        });
    }

    function fallbackReadUtmData(targetStorage) {
        return {
            utm_source: targetStorage.getItem('utm_source') || '',
            utm_medium: targetStorage.getItem('utm_medium') || '',
            utm_campaign: targetStorage.getItem('utm_campaign') || '',
            utm_content: targetStorage.getItem('utm_content') || '',
            utm_term: targetStorage.getItem('utm_term') || ''
        };
    }

    function fallbackFirstParam(params, keys) {
        for (var i = 0; i < keys.length; i += 1) {
            var value = cleanValue(params.get(keys[i]));
            if (value) return value;
        }
        return '';
    }

    function fallbackPersistContactFromUrl(targetStorage, params) {
        var email = fallbackFirstParam(params, ['email', 'contact_email']);
        var phone = fallbackFirstParam(params, ['phone', 'tel']);
        if (email) targetStorage.setItem('user_email', email);
        if (phone) targetStorage.setItem('user_phone', phone);
    }

    function fallbackReadContactData(targetStorage) {
        return {
            email: targetStorage.getItem('user_email') || '',
            phone: targetStorage.getItem('user_phone') || ''
        };
    }

    function fallbackSyncInputToStorage(targetStorage, input) {
        if (!input || input.tagName !== 'INPUT') return;
        var id = String(input.id || '').toLowerCase();
        var name = String(input.name || '').toLowerCase();
        var type = String(input.type || '').toLowerCase();

        if (type === 'email' || name === 'email' || id.indexOf('email') !== -1) {
            targetStorage.setItem('user_email', input.value);
        }

        if (type === 'tel' || name === 'phone' || name === 'tel' || id.indexOf('phone') !== -1 || id.indexOf('tel') !== -1) {
            targetStorage.setItem('user_phone', input.value);
        }
    }

    function fallbackInjectTrackingFields(formElement, trackingData) {
        if (!formElement) return;
        ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(function(name) {
            var input = formElement.querySelector('input[name="' + name + '"]');
            if (!input) {
                input = document.createElement('input');
                input.type = 'hidden';
                input.name = name;
                formElement.appendChild(input);
            }
            input.value = trackingData[name] || '';
        });
    }

    var utm = modules.utm || {
        getSearchParams: fallbackGetSearchParams,
        persistUtmFromUrl: fallbackPersistUtmFromUrl,
        readUtmData: fallbackReadUtmData
    };
    var sessionStore = modules.sessionStore || {
        persistContactFromUrl: fallbackPersistContactFromUrl,
        readContactData: fallbackReadContactData,
        syncInputToStorage: fallbackSyncInputToStorage
    };
    var hiddenFields = modules.hiddenFields || {
        injectTrackingFields: fallbackInjectTrackingFields
    };
    var params = utm.getSearchParams(root);

    utm.persistUtmFromUrl(storage, params);
    sessionStore.persistContactFromUrl(storage, params);

    function dispatchNativeInputEvents(input) {
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
    }

    function prefillInputs(selector, value) {
        if (!value) return;
        var inputs = document.querySelectorAll(selector);
        inputs.forEach(function(input) {
            if (!input.value) {
                input.value = value;
                dispatchNativeInputEvents(input);
            }
        });
    }

    function prefillFormFields() {
        var contact = sessionStore.readContactData(storage);
        prefillInputs('input[type="email"], input[name="email"], input[id*="email"]', contact.email);
        prefillInputs('input[type="tel"], input[name="phone"], input[name="tel"], input[id*="phone"], input[id*="tel"]', contact.phone);
    }

    function setupInputSync() {
        document.addEventListener('input', function(e) {
            sessionStore.syncInputToStorage(storage, e.target);
        });
    }

    function trackEmailLandingVisit() {
        var trackingData = root.AgosTracker && root.AgosTracker.getTrackingData
            ? root.AgosTracker.getTrackingData()
            : {};
        var email = cleanValue(trackingData.email);
        var utmSource = cleanValue(trackingData.utm_source).toLowerCase();
        var utmCampaign = cleanValue(trackingData.utm_campaign);

        if (!email || utmSource !== 'email' || !utmCampaign) return;

        var eventKey = [
            'agos_email_visit',
            email.toLowerCase(),
            utmCampaign,
            root.location.pathname
        ].join(':');

        if (root.sessionStorage && root.sessionStorage.getItem(eventKey)) return;
        if (root.sessionStorage) root.sessionStorage.setItem(eventKey, '1');

        fetch('https://script.google.com/macros/s/AKfycbwjo_T_y__2eOwbr6vi4ynnUxEAx1Bg6C5IR4GwIEwqSvSQDV4HyqWFUB6_6PZKVog/exec', {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({
                action: 'crm_interaction_event',
                email: email,
                event_type: 'click_cta',
                subject: 'Email landing visit',
                details: root.location.href,
                campaign: utmCampaign,
                source_page: root.location.pathname.replace(/^\//, '') || 'index.html',
                utm_source: trackingData.utm_source || '',
                utm_medium: trackingData.utm_medium || '',
                utm_campaign: trackingData.utm_campaign || '',
                utm_content: trackingData.utm_content || '',
                utm_term: trackingData.utm_term || '',
                tags: 'Email_Click'
            })
        }).catch(function() {});
    }

    root.AgosTracker = {
        getTrackingData: function() {
            var utmData = utm.readUtmData(storage);
            var contact = sessionStore.readContactData(storage);
            return {
                utm_source: utmData.utm_source,
                utm_medium: utmData.utm_medium,
                utm_campaign: utmData.utm_campaign,
                utm_content: utmData.utm_content,
                utm_term: utmData.utm_term,
                email: contact.email,
                phone: contact.phone
            };
        },

        injectTrackingFields: function(formElement) {
            hiddenFields.injectTrackingFields(formElement, this.getTrackingData());
        }
    };

    function init() {
        prefillFormFields();
        setupInputSync();
        trackEmailLandingVisit();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})(window);
