/*=================================================
  PRESENTS Salon — Smart Booking Chatbot
  Gender-aware, WhatsApp-integrated
  =================================================*/

(() => {
    const SALON_WA = '919751112530';

    const SERVICES = {
        men: [
            { name: 'Haircut',               emoji: '✂️', price: 'from ₹200' },
            { name: 'Beard Trim & Shape',    emoji: '🧔', price: 'from ₹150' },
            { name: 'Clean Shave',           emoji: '🪒', price: 'from ₹100' },
            { name: 'Hair Color',            emoji: '🎨', price: 'from ₹800' },
            { name: 'Full Grooming Package', emoji: '💈', price: 'from ₹800' },
            { name: 'Hair Spa',              emoji: '🧴', price: 'from ₹500' },
        ],
        women: [
            { name: 'Haircut & Styling',      emoji: '✂️', price: 'from ₹350'   },
            { name: 'Hair Color',             emoji: '🎨', price: 'from ₹1500'  },
            { name: 'Balayage / Highlights',  emoji: '✨', price: 'from ₹3500'  },
            { name: 'Bridal Makeup',          emoji: '👰', price: 'from ₹15000' },
            { name: 'SPMU / Microblading',    emoji: '💋', price: 'from ₹3000'  },
            { name: 'Facial / Spa',           emoji: '🌿', price: 'from ₹2000'  },
            { name: 'Makeup',                 emoji: '💄', price: 'from ₹2500'  },
        ],
        child: [
            { name: 'Kids Haircut',       emoji: '✂️', price: 'from ₹150' },
            { name: 'Hair Wash & Style',  emoji: '🚿', price: 'from ₹200' },
        ]
    };

    const TIME_SLOTS = [
        '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
        '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM', '2:00 PM', '2:30 PM',
        '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM', '5:00 PM', '5:30 PM',
        '6:00 PM', '6:30 PM', '7:00 PM'
    ];

    const state = {
        step: 'idle',
        name: '',
        gender: '',
        service: '',
        date: '',
        time: ''
    };

    /* ---- Build Widget HTML ---- */
    const widget = document.createElement('div');
    widget.id = 'chatbotWidget';
    widget.className = 'chatbot-widget';
    widget.setAttribute('role', 'dialog');
    widget.setAttribute('aria-label', 'Booking Chatbot');
    widget.innerHTML = `
        <div class="chatbot-header">
            <div class="chatbot-header-avatar">
                <svg viewBox="0 0 24 24" width="26" height="26" fill="white">
                    <path d="M12.01 2.01C6.5 2.01 2.01 6.5 2.01 12c0 1.77.47 3.44 1.28 4.9L2 22l5.24-1.26c1.43.76 3.05 1.2 4.77 1.2 5.51 0 10-4.49 10-10s-4.49-10-10-10zm5.55 14.39c-.24.67-1.39 1.29-1.92 1.35-.5.06-1.14.09-3.23-.78-2.51-1.04-4.14-3.66-4.26-3.83-.12-.17-1.02-1.36-1.02-2.6 0-1.24.64-1.85.87-2.09.21-.22.48-.28.64-.28.16 0 .32 0 .45.02.14.02.32-.05.49.36.17.43.6 1.48.65 1.58.05.09.09.21.02.34-.07.13-.11.21-.22.34-.11.13-.24.28-.33.39-.1.11-.21.24-.09.45.12.21.53.9 1.15 1.45.8.71 1.48.93 1.69 1.04.21.11.33.09.46-.06.13-.15.55-.64.7-.86.15-.22.3-.18.5-.11.2.07 1.28.61 1.5.72.22.11.36.17.41.26.05.09.05.54-.19 1.21z"/>
                </svg>
            </div>
            <div class="chatbot-header-info">
                <div class="chatbot-header-name">PRESENTS Salon</div>
                <div class="chatbot-header-status">● Online — Book Appointment</div>
            </div>
            <button class="chatbot-close-btn" id="chatbotCloseBtn" aria-label="Close">✕</button>
        </div>

        <div class="chatbot-messages" id="chatbotMessages"></div>
        <div class="chatbot-options" id="chatbotOptions"></div>

        <div class="chatbot-text-input-area" id="chatbotTextArea" style="display:none">
            <input type="text" id="chatbotTextInput" placeholder="Type your name..." autocomplete="off" />
            <button id="chatbotTextSend" aria-label="Send">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="white"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
            </button>
        </div>

        <div class="chatbot-date-input-area" id="chatbotDateArea" style="display:none">
            <div class="date-picker-wrapper">
                <span class="date-picker-icon">📅</span>
                <span class="date-picker-label" id="chatbotDateLabel">Tap to select date</span>
                <input type="date" id="chatbotDateInput" />
            </div>
            <button id="chatbotDateSend">Confirm ✓</button>
        </div>
    `;
    document.body.appendChild(widget);

    /* ---- Pill label dismiss ---- */
    const pill = document.getElementById('floatWaPill');
    const pillClose = document.getElementById('floatWaPillClose');
    if (pill && pillClose) {
        pillClose.addEventListener('click', (e) => {
            e.stopPropagation();
            pill.classList.add('hidden');
        });
        // Auto-dismiss after 8 seconds
        setTimeout(() => { pill && pill.classList.add('hidden'); }, 8000);
    }

    /* ---- Backdrop ---- */
    const backdrop = document.createElement('div');
    backdrop.id = 'chatbotBackdrop';
    backdrop.className = 'chatbot-backdrop';
    document.body.appendChild(backdrop);
    backdrop.addEventListener('click', closeChatbot);

    /* ---- Wire up existing float-wa button ---- */
    const floatWa = document.querySelector('.float-wa');
    if (floatWa) {
        floatWa.addEventListener('click', (e) => {
            e.preventDefault();
            toggleChatbot();
        });
    }

    document.getElementById('chatbotCloseBtn').addEventListener('click', closeChatbot);

    /* ---- Open / Close ---- */
    function toggleChatbot() {
        if (widget.classList.contains('active')) {
            closeChatbot();
        } else {
            openChatbot();
        }
    }

    function openChatbot() {
        widget.classList.add('active');
        backdrop.classList.add('active');
        document.body.classList.add('chatbot-open');
        if (state.step === 'idle') startChat();
        // Start keyboard watcher on mobile (iOS fires 'scroll', Android fires 'resize')
        if (window.visualViewport) {
            window.visualViewport.addEventListener('resize', _onViewportResize);
            window.visualViewport.addEventListener('scroll', _onViewportResize);
        }
    }

    function closeChatbot() {
        widget.classList.remove('active');
        backdrop.classList.remove('active');
        document.body.classList.remove('chatbot-open');
        // Reset any inline styles set by keyboard handler
        widget.style.maxHeight = '';
        widget.style.bottom = '';
        if (window.visualViewport) {
            window.visualViewport.removeEventListener('resize', _onViewportResize);
            window.visualViewport.removeEventListener('scroll', _onViewportResize);
        }
    }

    /* ---- visualViewport keyboard handler ---- */
    function _onViewportResize() {
        if (window.innerWidth > 480) return; // desktop: no-op
        const vv = window.visualViewport;
        // Height of the on-screen keyboard
        const keyboardHeight = window.innerHeight - (vv.height + vv.offsetTop);
        if (keyboardHeight > 60) {
            // Keyboard is open — shrink panel to sit just above keyboard
            widget.style.bottom = keyboardHeight + 'px';
            widget.style.maxHeight = (vv.height - 10) + 'px';
        } else {
            // Keyboard dismissed — restore
            widget.style.bottom = '';
            widget.style.maxHeight = '';
        }
    }

    /* ---- Message Helpers ---- */
    const msgBox = () => document.getElementById('chatbotMessages');
    const optBox = () => document.getElementById('chatbotOptions');

    function scrollDown() {
        setTimeout(() => { msgBox().scrollTop = msgBox().scrollHeight; }, 80);
    }

    function addBotMessage(html, delay = 0) {
        return new Promise(resolve => {
            setTimeout(() => {
                const el = document.createElement('div');
                el.className = 'chatbot-msg bot-msg';
                el.innerHTML = html;
                msgBox().appendChild(el);
                scrollDown();
                resolve();
            }, delay);
        });
    }

    function addUserMessage(text) {
        const el = document.createElement('div');
        el.className = 'chatbot-msg user-msg';
        el.textContent = text;
        msgBox().appendChild(el);
        scrollDown();
    }

    /* ---- Options ---- */
    function showOptions(opts, isTimeSlot = false) {
        const box = optBox();
        box.innerHTML = '';
        opts.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'chatbot-option-btn' + (isTimeSlot ? ' time-slot' : '');
            btn.innerHTML = opt.label;
            btn.addEventListener('click', opt.action);
            box.appendChild(btn);
        });
    }

    function clearOptions() { optBox().innerHTML = ''; }

    /* ---- Text Input ---- */
    function showTextInput(placeholder) {
        const area = document.getElementById('chatbotTextArea');
        const inp = document.getElementById('chatbotTextInput');
        area.style.display = 'flex';
        inp.placeholder = placeholder || 'Type here...';
        inp.value = '';
        setTimeout(() => inp.focus(), 100);
    }

    function hideTextInput() {
        document.getElementById('chatbotTextArea').style.display = 'none';
    }

    document.getElementById('chatbotTextSend').addEventListener('click', handleTextSend);
    document.getElementById('chatbotTextInput').addEventListener('keypress', e => {
        if (e.key === 'Enter') handleTextSend();
    });

    function handleTextSend() {
        const val = document.getElementById('chatbotTextInput').value.trim();
        if (!val) return;
        hideTextInput();
        if (state.step === 'name') {
            state.name = val;
            addUserMessage(val);
            askGender();
        }
    }

    /* ---- Date Input ---- */
    function showDateInput() {
        const area  = document.getElementById('chatbotDateArea');
        const inp   = document.getElementById('chatbotDateInput');
        const label = document.getElementById('chatbotDateLabel');
        const today = new Date();
        const pad   = n => String(n).padStart(2, '0');
        inp.min   = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
        inp.value = '';
        label.textContent = 'Tap to select date';
        label.classList.remove('has-value');
        area.style.display = 'flex';
    }

    // Update visible label when user picks a date; reject past dates
    document.getElementById('chatbotDateInput').addEventListener('change', function () {
        const label = document.getElementById('chatbotDateLabel');
        if (this.value) {
            const picked = new Date(this.value + 'T00:00:00');
            const today  = new Date(); today.setHours(0, 0, 0, 0);
            if (picked < today) {
                // Past date — reject and show inline error
                this.value = '';
                label.textContent = '⚠️ Please pick today or a future date';
                label.classList.remove('has-value');
                label.style.color = '#e8126a';
                return;
            }
            label.style.color = '';
            label.textContent = picked.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
            label.classList.add('has-value');
        } else {
            label.style.color = '';
            label.textContent = 'Tap to select date';
            label.classList.remove('has-value');
        }
    });

    function hideDateInput() {
        document.getElementById('chatbotDateArea').style.display = 'none';
    }

    document.getElementById('chatbotDateSend').addEventListener('click', handleDateSend);

    function handleDateSend() {
        const val = document.getElementById('chatbotDateInput').value;
        if (!val) { document.getElementById('chatbotDateInput').click(); return; }
        hideDateInput();
        const d = new Date(val + 'T00:00:00');
        const formatted = d.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        state.date = formatted;
        addUserMessage(formatted);
        askTime();
    }

    /* ==============================
       CONVERSATION STEPS
    ============================== */

    async function startChat() {
        state.step = 'name';
        clearOptions();
        await addBotMessage('👋 Hi! Welcome to <strong>PRESENTS Salon!</strong>');
        await addBotMessage("I'll help you book your appointment in just a few quick steps. 😊");
        await addBotMessage("First — what's your name?", 300);
        showTextInput('Enter your name...');
    }

    async function askGender() {
        state.step = 'gender';
        await addBotMessage(`Great to meet you, <strong>${state.name}!</strong> 🙌`, 300);
        await addBotMessage('Who is the appointment for?', 700);
        showOptions([
            { label: '👨 Men',   action: () => selectGender('men',   '👨 Men')   },
            { label: '👩 Women', action: () => selectGender('women', '👩 Women') },
            { label: '👧 Child', action: () => selectGender('child', '👧 Child') },
        ]);
    }

    async function selectGender(key, label) {
        clearOptions();
        addUserMessage(label);
        state.gender = key;
        await askService();
    }

    async function askService() {
        state.step = 'service';
        const gLabel = { men: 'men', women: 'women', child: 'kids' }[state.gender];
        await addBotMessage(`Which service would you like for ${gLabel}?`, 350);
        showOptions(
            SERVICES[state.gender].map(s => ({
                label: `${s.emoji} ${s.name} <span class="opt-price">${s.price}</span>`,
                action: () => selectService(s.name)
            }))
        );
    }

    async function selectService(name) {
        clearOptions();
        addUserMessage(name);
        state.service = name;
        await askDate();
    }

    async function askDate() {
        state.step = 'date';
        await addBotMessage('📅 When would you like to come in? Pick a date:', 350);
        showDateInput();
    }

    async function askTime() {
        state.step = 'time';
        await addBotMessage('⏰ What time works best for you?', 350);
        showOptions(
            TIME_SLOTS.map(t => ({
                label: t,
                action: () => selectTime(t)
            })),
            true   // isTimeSlot = compact style
        );
    }

    async function selectTime(time) {
        clearOptions();
        addUserMessage(time);
        state.time = time;
        await showConfirmation();
    }

    async function showConfirmation() {
        state.step = 'confirm';
        const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
        await addBotMessage('✅ Here\'s your booking summary:', 350);
        await addBotMessage(`
            <div class="chatbot-summary">
                <div class="summary-row"><span>👤 Name</span><strong>${state.name}</strong></div>
                <div class="summary-row"><span>👥 Category</span><strong>${cap(state.gender)}</strong></div>
                <div class="summary-row"><span>💇 Service</span><strong>${state.service}</strong></div>
                <div class="summary-row"><span>📅 Date</span><strong>${state.date}</strong></div>
                <div class="summary-row"><span>⏰ Time</span><strong>${state.time}</strong></div>
            </div>
        `, 700);
        await addBotMessage('Shall I send this to the salon via WhatsApp? 📲', 1100);
        showOptions([
            { label: '✅ Yes, Confirm & Send!', action: sendWhatsApp  },
            { label: '🔄 Start Over',           action: resetChat     },
        ]);
    }

    function sendWhatsApp() {
        clearOptions();
        const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
        const msg =
            `*PRESENTS Salon — Appointment Request* 💇\n\n` +
            `👤 *Name:* ${state.name}\n` +
            `👥 *Category:* ${cap(state.gender)}\n` +
            `💇 *Service:* ${state.service}\n` +
            `📅 *Date:* ${state.date}\n` +
            `⏰ *Time:* ${state.time}\n\n` +
            `_(Sent via PRESENTS website booking assistant)_`;

        addUserMessage('✅ Confirmed!');
        addBotMessage('🎉 Booking request sent! We\'ll confirm your slot shortly. See you at the salon! 💇✨', 350);

        setTimeout(() => {
            window.open(`https://wa.me/${SALON_WA}?text=${encodeURIComponent(msg)}`, '_blank');
        }, 800);

        setTimeout(() => {
            showOptions([{ label: '📋 Book Another Appointment', action: resetChat }]);
        }, 1600);
    }

    function resetChat() {
        Object.assign(state, { step: 'idle', name: '', gender: '', service: '', date: '', time: '' });
        clearOptions();
        hideTextInput();
        hideDateInput();
        msgBox().innerHTML = '';
        startChat();
    }

})();
