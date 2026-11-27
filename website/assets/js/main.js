/**
 * St. Maximilian Maria Kolbe Church, Nettinampilly
 * Interactive Frontend JavaScript Engine & Direct Media Gateways
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavbarScroll();
  initMobileDrawer();
  initDevotionalCandle();
  initPrayerWall();
  initMassCountdown();
  initGalleryLightbox();
  initSacredChimes();
  initScrollSpy();
  initQrModal();
  initDailyQuote();
});

/* ==========================================================================
   1. Header Scroll & Active Link Spy
   ========================================================================== */
function initNavbarScroll() {
  const header = document.querySelector('.site-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
}

function initScrollSpy() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 120;
      const sectionHeight = section.offsetHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });
}

/* ==========================================================================
   2. Mobile Drawer Navigation
   ========================================================================== */
function initMobileDrawer() {
  const openBtn = document.querySelector('.mobile-toggle');
  const closeBtn = document.querySelector('.mobile-drawer-close');
  const drawer = document.querySelector('.mobile-nav-drawer');
  const drawerLinks = document.querySelectorAll('.mobile-nav-links a');

  if (!openBtn || !drawer) return;

  openBtn.addEventListener('click', () => {
    drawer.classList.add('open');
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      drawer.classList.remove('open');
    });
  }

  drawerLinks.forEach(link => {
    link.addEventListener('click', () => {
      drawer.classList.remove('open');
    });
  });

  // Close when clicking outside drawer
  document.addEventListener('click', (e) => {
    if (drawer.classList.contains('open') && !drawer.contains(e.target) && !openBtn.contains(e.target)) {
      drawer.classList.remove('open');
    }
  });
}

/* ==========================================================================
   3. Virtual Devotional Candle Sanctuary
   ========================================================================== */
function initDevotionalCandle() {
  const lightBtn = document.getElementById('lightCandleBtn');
  const mainFlame = document.getElementById('mainCandleFlame');
  const candleCounter = document.getElementById('candleCountDisplay');
  const dockCandleBtn = document.getElementById('dockCandleBtn');

  // Retrieve or initialize saved candle count
  let count = parseInt(localStorage.getItem('kolbe_candles_lit')) || 384;
  if (candleCounter) {
    candleCounter.textContent = count.toLocaleString();
  }

  function lightCandleAction() {
    count++;
    localStorage.setItem('kolbe_candles_lit', count);
    if (candleCounter) {
      candleCounter.textContent = count.toLocaleString();
    }

    if (mainFlame) {
      mainFlame.classList.remove('unlit');
      mainFlame.style.animation = 'none';
      mainFlame.offsetHeight; // trigger reflow
      mainFlame.style.animation = 'flicker 1.2s infinite ease-in-out alternate';
    }

    playChimeTone(659.25); // Sacred chime note E5
    showToast('🕯️ Your prayer candle is lit at the Shrine of St. Maximilian Kolbe. Peace be with you.');
  }

  if (lightBtn) {
    lightBtn.addEventListener('click', lightCandleAction);
  }

  if (dockCandleBtn) {
    dockCandleBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const prayerSec = document.getElementById('prayer-intentions');
      if (prayerSec) {
        prayerSec.scrollIntoView({ behavior: 'smooth' });
      }
      setTimeout(lightCandleAction, 600);
    });
  }
}

/* ==========================================================================
   4. Prayer Intentions Wall & Submission
   ========================================================================== */
function initPrayerWall() {
  const form = document.getElementById('prayerSubmissionForm');
  const feedContainer = document.getElementById('prayerFeedContainer');

  // Default seed prayers
  const defaultPrayers = [
    {
      id: 1,
      category: 'Health & Healing',
      text: 'Praying for the swift recovery of my mother and for all the sick in our Nettinampilly parish.',
      author: 'A Devoted Parishioner',
      time: '2 hours ago',
      amens: 14
    },
    {
      id: 2,
      category: 'Thanksgiving',
      text: 'Thanking God and the powerful intercession of St. Maximilian Kolbe for blessings received in our family.',
      author: 'George & Family',
      time: '5 hours ago',
      amens: 28
    },
    {
      id: 3,
      category: 'Students & Youth',
      text: 'For all students writing upcoming exams and our KCYM youth seeking vocation and righteous paths.',
      author: 'Parish Youth Ministry',
      time: '1 day ago',
      amens: 39
    }
  ];

  let prayers = JSON.parse(localStorage.getItem('kolbe_prayers')) || defaultPrayers;

  function renderPrayers() {
    if (!feedContainer) return;
    feedContainer.innerHTML = '';
    prayers.slice(0, 6).forEach((p, idx) => {
      const card = document.createElement('div');
      card.className = 'prayer-feed-card';
      card.innerHTML = `
        <span class="prayer-tag-pill">${escapeHTML(p.category)}</span>
        <p class="prayer-text-snippet">"${escapeHTML(p.text)}"</p>
        <div class="prayer-card-meta">
          <span>— ${escapeHTML(p.author)} (${escapeHTML(p.time)})</span>
          <button class="btn-amen-react" data-index="${idx}">
            <span>🙏 Amen</span>
            <strong class="amen-count">${p.amens}</strong>
          </button>
        </div>
      `;
      feedContainer.appendChild(card);
    });

    // Attach Amen button listeners
    feedContainer.querySelectorAll('.btn-amen-react').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = btn.getAttribute('data-index');
        prayers[idx].amens++;
        localStorage.setItem('kolbe_prayers', JSON.stringify(prayers));
        const countSpan = btn.querySelector('.amen-count');
        if (countSpan) countSpan.textContent = prayers[idx].amens;
        btn.style.transform = 'scale(1.15)';
        setTimeout(() => btn.style.transform = 'scale(1)', 200);
        showToast('🙏 Amen! You united your prayer with this intention.');
      });
    });
  }

  renderPrayers();

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('prayerAuthorName');
      const categoryInput = document.getElementById('prayerCategorySelect');
      const textInput = document.getElementById('prayerTextInput');

      const name = nameInput.value.trim() || 'Anonymous Parishioner';
      const category = categoryInput.value || 'General Intention';
      const text = textInput.value.trim();

      if (!text) {
        showToast('⚠️ Please enter your prayer intention text.');
        return;
      }

      const newPrayer = {
        id: Date.now(),
        category: category,
        text: text,
        author: name,
        time: 'Just now',
        amens: 1
      };

      prayers.unshift(newPrayer);
      localStorage.setItem('kolbe_prayers', JSON.stringify(prayers));
      renderPrayers();

      // Reset form
      form.reset();
      playChimeTone(523.25); // C5
      showToast('🕊️ Your prayer intention has been presented before God and our community.');
    });
  }
}

/* ==========================================================================
   5. Next Mass / Holy Qurbana Live Countdown
   Schedule:
   - Monday to Wednesday: 6:00 AM
   - Thursday: 6:00 PM (18:00)
   - Friday & Saturday: 6:00 AM
   - Sunday: 6:00 AM & 8:30 AM
   ========================================================================== */
function initMassCountdown() {
  const timerElem = document.getElementById('nextMassCountdown');
  const serviceNameElem = document.getElementById('nextMassServiceName');
  if (!timerElem) return;

  // Exact weekly mass schedule slots: day: 0 (Sun) to 6 (Sat)
  const massSchedule = [
    { day: 0, hour: 6, min: 0, title: "Sunday Holy Qurbana - 1st Mass (6:00 AM)" },
    { day: 0, hour: 8, min: 30, title: "Sunday Holy Qurbana - 2nd Mass (8:30 AM)" },
    { day: 1, hour: 6, min: 0, title: "Monday Morning Holy Qurbana (6:00 AM)" },
    { day: 2, hour: 6, min: 0, title: "Tuesday Holy Qurbana & St. Maximilian Novena (6:00 AM)" },
    { day: 3, hour: 6, min: 0, title: "Wednesday Morning Holy Qurbana (6:00 AM)" },
    { day: 4, hour: 18, min: 0, title: "Thursday Evening Holy Qurbana (6:00 PM)" },
    { day: 5, hour: 6, min: 0, title: "Friday Morning Holy Qurbana (6:00 AM)" },
    { day: 6, hour: 6, min: 0, title: "Saturday Holy Qurbana & Perpetual Help Novena (6:00 AM)" }
  ];

  function updateTimer() {
    const now = new Date();
    let nextSlot = null;
    let nextTarget = null;

    // Search across the next 7 days for the soonest upcoming service
    for (let offset = 0; offset <= 7; offset++) {
      const checkDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
      const dayOfWeek = checkDate.getDay();

      const slotsForDay = massSchedule.filter(s => s.day === dayOfWeek);
      for (const slot of slotsForDay) {
        const target = new Date(checkDate.getFullYear(), checkDate.getMonth(), checkDate.getDate(), slot.hour, slot.min, 0, 0);
        if (target.getTime() > now.getTime()) {
          if (!nextTarget || target.getTime() < nextTarget.getTime()) {
            nextTarget = target;
            nextSlot = slot;
          }
        }
      }
      if (nextTarget) break;
    }

    if (!nextTarget || !nextSlot) {
      timerElem.textContent = "00:00:00";
      if (serviceNameElem) serviceNameElem.textContent = "Holy Mass in Progress";
      return;
    }

    const diff = nextTarget.getTime() - now.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((diff % (1000 * 60)) / 1000);

    const pad = (n) => String(n).padStart(2, '0');
    timerElem.textContent = `${pad(hours)}:${pad(mins)}:${pad(secs)}`;
    if (serviceNameElem) {
      serviceNameElem.textContent = nextSlot.title;
    }
  }

  updateTimer();
  setInterval(updateTimer, 1000);
}

/* ==========================================================================
   6. Photo Gallery Filter & Lightbox
   ========================================================================== */
function initGalleryLightbox() {
  const filterBtns = document.querySelectorAll('.filter-tab-btn');
  const galleryItems = document.querySelectorAll('.gallery-photo-item');
  const modal = document.getElementById('galleryLightboxModal');
  const modalImg = document.getElementById('lightboxActiveImage');
  const modalCaption = document.getElementById('lightboxActiveCaption');
  const closeBtn = document.querySelector('.lightbox-close-btn');

  // Filter tabs
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');
      galleryItems.forEach(item => {
        const category = item.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          item.style.display = 'block';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  // Lightbox open
  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      const title = item.querySelector('.gallery-caption-overlay h5')?.textContent || 'Church View';
      const desc = item.querySelector('.gallery-caption-overlay p')?.textContent || '';

      if (modal && modalImg) {
        modalImg.src = img.src;
        if (modalCaption) {
          modalCaption.textContent = `${title} — ${desc}`;
        }
        modal.classList.add('active');
      }
    });
  });

  // Lightbox close
  function closeModal() {
    if (modal) modal.classList.remove('active');
  }

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

/* ==========================================================================
   7. Sacred Sanctuary Audio Bell Chimes (Web Audio API)
   ========================================================================== */
let audioCtx = null;
let isAudioPlaying = false;

function initSacredChimes() {
  const toggleBtn = document.getElementById('audioChimeToggle');
  if (!toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    isAudioPlaying = !isAudioPlaying;

    if (isAudioPlaying) {
      toggleBtn.innerHTML = '🔔';
      toggleBtn.style.background = 'var(--gold-accent)';
      toggleBtn.style.color = 'var(--navy-dark)';
      playSacredAngelusChimes();
      showToast('🕊️ Playing Sacred Church Bell Chimes...');
    } else {
      toggleBtn.innerHTML = '🔕';
      toggleBtn.style.background = 'rgba(255,255,255,0.08)';
      toggleBtn.style.color = 'var(--gold-light)';
      showToast('Chimes muted.');
    }
  });
}

function playChimeTone(freq = 523.25, duration = 3.5) {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

    // Exponential decay bell envelope
    gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (err) {
    console.log("Audio interaction notice:", err);
  }
}

function playSacredAngelusChimes() {
  // Traditional 3-peal Angelus chime melody notes
  const notes = [
    { freq: 440.0, time: 0 },
    { freq: 554.37, time: 1.2 },
    { freq: 659.25, time: 2.4 },
    { freq: 880.0, time: 3.8 }
  ];

  notes.forEach(n => {
    setTimeout(() => {
      if (isAudioPlaying) {
        playChimeTone(n.freq, 4.0);
      }
    }, n.time * 1000);
  });
}

/* ==========================================================================
   8. QR Code Direct Modal (for Church Bulletins & Phone Scan)
   ========================================================================== */
function initQrModal() {
  const openBtns = document.querySelectorAll('.btn-qr-modal-open');
  const modal = document.getElementById('qrDirectModal');
  const closeBtn = document.querySelector('.qr-close-btn');

  if (!modal) return;

  openBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      modal.classList.add('active');
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      modal.classList.remove('active');
    });
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('active');
    }
  });
}

/* ==========================================================================
   9. Toast Notification Utility
   ========================================================================== */
let toastTimeout;
function showToast(msg) {
  let toast = document.querySelector('.toast-msg');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast-msg';
    document.body.appendChild(toast);
  }

  toast.innerHTML = msg;
  toast.classList.add('show');

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 4200);
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ==========================================================================
   10. Daily Scripture & Saint's Quote Engine (വചനപ്പെട്ടി / Daily Manna)
   ========================================================================== */
const dailyQuotesCollection = [
  {
    text: "Greater love has no one than this: to lay down one’s life for one’s friends.",
    author: "— John 15:13 (St. Maximilian's Life Calling)"
  },
  {
    text: "Never be afraid of loving the Blessed Virgin too much. You can never love her more than Jesus did.",
    author: "— St. Maximilian Maria Kolbe"
  },
  {
    text: "I can do all things through Christ who strengthens me.",
    author: "— Philippians 4:13"
  },
  {
    text: "For God so loved the world that He gave His only Son, so that everyone who believes in Him might not perish but have eternal life.",
    author: "— John 3:16"
  },
  {
    text: "Let us remember that love lives through sacrifice and is nourished by giving.",
    author: "— St. Maximilian Maria Kolbe"
  },
  {
    text: "The Lord is my shepherd; I shall not want. He makes me lie down in green pastures.",
    author: "— Psalm 23:1-2"
  },
  {
    text: "Be not afraid, for I am with you; do not be dismayed, for I am your God. I will strengthen you and help you.",
    author: "— Isaiah 41:10"
  },
  {
    text: "No one in the world can change Truth. What we can do and should do is to seek truth and to serve it when we have found it.",
    author: "— St. Maximilian Maria Kolbe"
  },
  {
    text: "And now these three remain: faith, hope, and love. But the greatest of these is love.",
    author: "— 1 Corinthians 13:13"
  }
];

function initDailyQuote() {
  const quoteTextElem = document.getElementById('dailyQuoteText');
  const quoteAuthorElem = document.getElementById('dailyQuoteAuthor');
  const newBtn = document.getElementById('btnNewDailyQuote');

  if (!quoteTextElem || !quoteAuthorElem) return;

  // Use day of year so each day has a default quote automatically
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const diff = now - startOfYear;
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);

  let currentIndex = dayOfYear % dailyQuotesCollection.length;

  function displayQuote(index) {
    quoteTextElem.style.opacity = '0';
    setTimeout(() => {
      quoteTextElem.textContent = `"${dailyQuotesCollection[index].text}"`;
      if (quoteAuthorElem.childNodes && quoteAuthorElem.childNodes.length > 0) {
        quoteAuthorElem.childNodes[0].nodeValue = dailyQuotesCollection[index].author + " ";
      }
      quoteTextElem.style.opacity = '1';
    }, 200);
  }

  displayQuote(currentIndex);

  if (newBtn) {
    newBtn.addEventListener('click', () => {
      currentIndex = (currentIndex + 1) % dailyQuotesCollection.length;
      displayQuote(currentIndex);
      playChimeTone(783.99, 1.8); // G5 chime tone
      showToast('📖 New Scripture Verse Drawn from the Parish Manna Box (വചനപ്പെട്ടി)!');
    });
  }
}
