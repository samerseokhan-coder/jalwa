(function (global) {
  'use strict';

  var activeMode = '30s';
  var historyFilter = 'all';
  var activeCategory = 'hot';
  var activeSlide = 0;

  var SLIDES = [
    {
      badge: 'VIRTUAL WELCOME BONUS',
      title: 'Start With +1,000 Demo Coins',
      desc: 'Register with invitation code 138688624934 for instant demo balance.',
      ctaHash: '#/register?invitationCode=138688624934',
      ctaText: 'Register Now'
    },
    {
      badge: 'FAIR RNG COLOR ARENA',
      title: '30s • 1m • 3m Live Rounds',
      desc: 'Synchronized countdowns with Green, Violet, Red, Numbers & Big/Small.',
      ctaHash: '#/game',
      ctaText: 'Open Arena'
    },
    {
      badge: 'REFERRAL REWARDS',
      title: 'Invite Friends, Earn +250 Coins',
      desc: 'Share your personal invitation link and track invited users in Promotion.',
      ctaHash: '#/promotion',
      ctaText: 'View Promotion'
    },
    {
      badge: 'DUAL PANEL DEMO',
      title: 'Customer + Admin Panel Sync',
      desc: 'Approve demo top-ups, adjust virtual coins & inspect round logs live.',
      ctaHash: '#/admin',
      ctaText: 'Open Admin'
    }
  ];

  var CATEGORIES = [
    {
      id: 'hot',
      label: 'Hot Arena',
      mode: '30s',
      svg: '<svg width="38" height="38" viewBox="0 0 48 48" fill="none"><defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#38bdf8"/><stop offset="1" stop-color="#19e6c1"/></linearGradient></defs><path d="M14 10h20v11c0 6-4.5 11-10 11s-10-5-10-11V10z" fill="url(#g1)"/><path d="M14 14H8c0 5 2.5 8 6 8M34 14h6c0 5-2.5 8-6 8" stroke="#fde047" stroke-width="3" stroke-linecap="round"/><rect x="19" y="32" width="10" height="5" rx="1.5" fill="#fbbf24"/><rect x="15" y="37" width="18" height="4" rx="2" fill="#f59e0b"/><circle cx="35" cy="31" r="5" fill="#fde047"/></svg>'
    },
    {
      id: 'color',
      label: 'Color Win',
      mode: '1m',
      svg: '<svg width="38" height="38" viewBox="0 0 48 48" fill="none"><circle cx="20" cy="22" r="13" fill="#ef4444"/><circle cx="20" cy="22" r="6" fill="#fff"/><text x="20" y="25" text-anchor="middle" font-size="9" font-weight="800" fill="#111">8</text><circle cx="33" cy="31" r="8" fill="#10b981"/><circle cx="33" cy="31" r="3.5" fill="#fff"/></svg>'
    },
    {
      id: 'mini',
      label: 'Mini Games',
      mode: '30s',
      svg: '<svg width="38" height="38" viewBox="0 0 48 48" fill="none"><path d="M12 24c0-7.5 5.4-13 12-13s12 5.5 12 13v12l-4-3-4 3-4-3-4 3-4-3-4 3V24z" fill="#38bdf8"/><circle cx="19" cy="22" r="2.3" fill="#082f49"/><circle cx="29" cy="22" r="2.3" fill="#082f49"/><path d="M32 27c2-2 5 0 4 3-1 2.5-4 4.5-4 4.5s-3-2-4-4.5c-1-3 2-5 4-3z" fill="#f43f5e"/></svg>'
    },
    {
      id: 'spin',
      label: 'Lucky 777',
      mode: '3m',
      svg: '<svg width="38" height="38" viewBox="0 0 48 48" fill="none"><rect x="8" y="13" width="32" height="22" rx="6" fill="#f97316"/><rect x="12" y="18" width="7" height="12" rx="2" fill="#fff7ed"/><rect x="20.5" y="18" width="7" height="12" rx="2" fill="#fff7ed"/><rect x="29" y="18" width="7" height="12" rx="2" fill="#fff7ed"/><text x="15.5" y="27" text-anchor="middle" font-size="9" font-weight="800" fill="#ea580c">7</text><text x="24" y="27" text-anchor="middle" font-size="9" font-weight="800" fill="#ea580c">7</text><text x="32.5" y="27" text-anchor="middle" font-size="9" font-weight="800" fill="#ea580c">7</text></svg>'
    },
    {
      id: 'sports',
      label: 'Cricket Sim',
      mode: '1m',
      svg: '<svg width="38" height="38" viewBox="0 0 48 48" fill="none"><path d="M12 36l17-17 4 4-17 17-4-4z" fill="#eab308"/><path d="M29 19l5-5 3 3-5 5" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="31" r="6" fill="#e11d48"/><path d="M28 28l8 6" stroke="#fda4af" stroke-width="1.5"/></svg>'
    },
    {
      id: 'dice',
      label: 'Dice Roll',
      mode: '30s',
      svg: '<svg width="38" height="38" viewBox="0 0 48 48" fill="none"><rect x="10" y="10" width="28" height="28" rx="7" fill="#8b5cf6"/><circle cx="18" cy="18" r="2.6" fill="#fff"/><circle cx="30" cy="18" r="2.6" fill="#fff"/><circle cx="24" cy="24" r="2.6" fill="#19e6c1"/><circle cx="18" cy="30" r="2.6" fill="#fff"/><circle cx="30" cy="30" r="2.6" fill="#fff"/></svg>'
    },
    {
      id: 'cards',
      label: 'Card Match',
      mode: '1m',
      svg: '<svg width="38" height="38" viewBox="0 0 48 48" fill="none"><rect x="10" y="11" width="18" height="25" rx="4" transform="rotate(-10 10 11)" fill="#38bdf8"/><rect x="20" y="12" width="18" height="25" rx="4" fill="#f8fafc"/><path d="M29 20l4 5-4 5-4-5 4-5z" fill="#ef4444"/></svg>'
    },
    {
      id: 'ocean',
      label: 'Ocean Dash',
      mode: '3m',
      svg: '<svg width="38" height="38" viewBox="0 0 48 48" fill="none"><ellipse cx="23" cy="25" rx="13" ry="10" fill="#fb7185"/><path d="M35 25l7-6v12l-7-6z" fill="#f59e0b"/><circle cx="18" cy="23" r="3" fill="#fff"/><circle cx="18" cy="23" r="1.4" fill="#0f172a"/><circle cx="13" cy="15" r="2.5" fill="#38bdf8"/></svg>'
    }
  ];

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatCoins(n) {
    return Number(n || 0).toLocaleString('en-IN') + ' Coins';
  }

  function formatTime(iso) {
    if (!iso) return '-';
    var d = new Date(iso);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  function numBallClass(num) {
    if (num === 0) return 'red-violet';
    if (num === 5) return 'green-violet';
    return num % 2 === 0 ? 'red' : 'green';
  }

  function renderDots(colors) {
    return (colors || []).map(function (c) {
      return '<span class="dot ' + esc(c) + '" title="' + esc(c) + '"></span>';
    }).join('');
  }

  function renderTopbar(state, user) {
    var rightHtml = user
      ? '<div class="topbar-actions">' +
          '<button class="pill-btn mint-pill" data-nav="#/wallet">' + Number(user.balance).toLocaleString('en-IN') + ' Coins</button>' +
          '<button class="pill-btn" data-nav="#/admin">Admin</button>' +
        '</div>'
      : '<div class="topbar-actions">' +
          '<button class="btn-outline-mint" data-nav="#/login">Log in</button>' +
          '<button class="btn-fill-mint" data-nav="#/register">Register</button>' +
        '</div>';

    return (
      '<div class="demo-ribbon">VIRTUAL DEMO COINS ONLY • EDUCATIONAL UI • NO REAL MONEY</div>' +
      '<header class="topbar">' +
        '<button class="brand" data-nav="#/home">' +
          '<div class="brand-badge">P</div>' +
          '<div class="brand-wordmark">' +
            '<span class="mint">PrismPlay</span>' +
            '<span class="sub">.Demo</span>' +
          '</div>' +
        '</button>' +
        rightHtml +
      '</header>'
    );
  }

  function renderLobbyView(state, user) {
    var Engine = global.PrismApp.Engine;
    var slide = SLIDES[activeSlide % SLIDES.length];
    var m30 = Engine.getModeInfo('30s');
    var m1 = Engine.getModeInfo('1m');
    var m3 = Engine.getModeInfo('3m');

    return (
      '<div class="promo-pair">' +
        '<button class="promo-card teal" data-action="open-wheel">' +
          '<div>' +
            '<div class="promo-title">Wheel of<br/>bonus</div>' +
            '<div class="promo-sub">Daily Virtual Spin</div>' +
          '</div>' +
          '<svg width="46" height="46" viewBox="0 0 48 48" fill="none">' +
            '<circle cx="24" cy="24" r="19" fill="#fde047" stroke="#fff" stroke-width="2.5"/>' +
            '<path d="M24 5v38M5 24h38M10.5 10.5l27 27M37.5 10.5l-27 27" stroke="#f97316" stroke-width="3"/>' +
            '<circle cx="24" cy="24" r="6" fill="#0ea5e9" stroke="#fff" stroke-width="2"/>' +
          '</svg>' +
        '</button>' +
        '<button class="promo-card sky" data-action="open-vip">' +
          '<div>' +
            '<div class="promo-title">VIP<br/>privileges</div>' +
            '<div class="promo-sub">Demo Tier Perks</div>' +
          '</div>' +
          '<svg width="46" height="46" viewBox="0 0 48 48" fill="none">' +
            '<polygon points="24,8 40,20 24,40 8,20" fill="#fde047" stroke="#fff" stroke-width="2"/>' +
            '<polygon points="15,12 24,5 33,12 31,18 17,18" fill="#fbbf24" stroke="#fff" stroke-width="1.5"/>' +
          '</svg>' +
        '</button>' +
      '</div>' +

      '<div class="hero-slider">' +
        '<div class="hero-slide">' +
          '<div>' +
            '<span class="hero-slide-badge">' + esc(slide.badge) + '</span>' +
            '<h2>' + esc(slide.title) + '</h2>' +
            '<p>' + esc(slide.desc) + '</p>' +
            '<button class="btn-fill-mint mt-8" data-nav="' + esc(slide.ctaHash) + '">' + esc(slide.ctaText) + '</button>' +
          '</div>' +
          '<svg width="72" height="72" viewBox="0 0 64 64" fill="none" style="flex-shrink:0;">' +
            '<circle cx="32" cy="32" r="28" fill="rgba(25,230,193,0.14)" stroke="#19e6c1" stroke-width="2"/>' +
            '<path d="M20 35c0-6 5-11 12-11s12 5 12 11c0 4-3 7-7 7h-10c-4 0-7-3-7-7z" fill="#19e6c1"/>' +
            '<circle cx="27" cy="34" r="2.2" fill="#04222b"/>' +
            '<circle cx="37" cy="34" r="2.2" fill="#04222b"/>' +
          '</svg>' +
        '</div>' +
        '<div class="slider-dots">' +
          SLIDES.map(function (_s, idx) {
            return '<button class="slider-dot ' + (idx === activeSlide ? 'active' : '') + '" data-slide="' + idx + '" aria-label="Slide ' + (idx + 1) + '"></button>';
          }).join('') +
        '</div>' +
      '</div>' +

      '<div class="notice-bar">' +
        '<span class="notice-icon">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M3 10v4h4l5 5V5L7 10H3zm13.5 2c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/></svg>' +
        '</span>' +
        '<span class="notice-text">All virtual coins on PrismPlay Demo are for educational testing only (no real money).</span>' +
        '<button class="notice-detail-btn" data-action="open-detail">Detail</button>' +
      '</div>' +

      '<div class="cat-grid">' +
        CATEGORIES.map(function (cat) {
          return (
            '<button class="cat-item ' + (activeCategory === cat.id ? 'active' : '') + '" data-cat="' + cat.id + '" data-cat-mode="' + cat.mode + '">' +
              '<div class="cat-box">' + cat.svg + '</div>' +
              '<span class="cat-label">' + esc(cat.label) + '</span>' +
            '</button>'
          );
        }).join('') +
      '</div>' +

      '<div class="section-head">' +
        '<div class="section-title"><span class="section-bar"></span><span>Platform recommendation</span></div>' +
        '<button class="text-sm" style="color:var(--mint);font-weight:700;" data-nav="#/game">Play All →</button>' +
      '</div>' +

      '<div class="rec-grid">' +
        '<button class="rec-card" data-launch-mode="30s">' +
          '<div class="rec-art amber">' +
            '<svg width="46" height="46" viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="16" fill="#fde047"/><circle cx="19" cy="21" r="2.2" fill="#1e293b"/><circle cx="29" cy="21" r="2.2" fill="#1e293b"/><polygon points="24,24 20,29 28,29" fill="#f97316"/><path d="M18 10l6-5 6 5" fill="#ef4444"/></svg>' +
            '<div class="rec-title">CHICKEN<br/>DASH</div>' +
          '</div>' +
          '<div class="rec-rtp"><span>Demo RTP</span><span>96.42%</span></div>' +
        '</button>' +
        '<button class="rec-card" data-launch-mode="1m">' +
          '<div class="rec-art crimson">' +
            '<svg width="46" height="46" viewBox="0 0 48 48" fill="none"><path d="M8 28l18-8 14-7-7 14-8 6-6-4-11-1z" fill="#ef4444"/><path d="M22 26l6 4" stroke="#fca5a5" stroke-width="2.5" stroke-linecap="round"/></svg>' +
            '<div class="rec-title">SKY<br/>AVIATOR</div>' +
          '</div>' +
          '<div class="rec-rtp"><span>Demo RTP</span><span>97.57%</span></div>' +
        '</button>' +
        '<button class="rec-card" data-launch-mode="3m">' +
          '<div class="rec-art emerald">' +
            '<svg width="46" height="46" viewBox="0 0 48 48" fill="none"><rect x="14" y="12" width="20" height="26" rx="5" fill="#84cc16"/><circle cx="20" cy="22" r="2.5" fill="#052e16"/><circle cx="28" cy="22" r="2.5" fill="#052e16"/><path d="M19 29h10" stroke="#052e16" stroke-width="2.5" stroke-linecap="round"/></svg>' +
            '<div class="rec-title">TOWER<br/>QUEST</div>' +
          '</div>' +
          '<div class="rec-rtp"><span>Demo RTP</span><span>96.15%</span></div>' +
        '</button>' +
      '</div>' +

      '<div class="section-head">' +
        '<div class="section-title"><span class="section-bar"></span><span>Live Color & Number Arena</span></div>' +
        '<span class="text-sm muted">Fair RNG</span>' +
      '</div>' +

      '<div class="arena-cards">' +
        '<button class="arena-tile" data-launch-mode="30s">' +
          '<span class="arena-tile-tag">30s Fast</span>' +
          '<div class="arena-tile-name">Win Go 30s</div>' +
          '<div class="arena-tile-sub" id="lobby-t-30s">' + m30.remaining + 's left</div>' +
        '</button>' +
        '<button class="arena-tile" data-launch-mode="1m">' +
          '<span class="arena-tile-tag">1m Classic</span>' +
          '<div class="arena-tile-name">Win Go 1m</div>' +
          '<div class="arena-tile-sub" id="lobby-t-1m">' + m1.remaining + 's left</div>' +
        '</button>' +
        '<button class="arena-tile" data-launch-mode="3m">' +
          '<span class="arena-tile-tag">3m Pro</span>' +
          '<div class="arena-tile-name">Win Go 3m</div>' +
          '<div class="arena-tile-sub" id="lobby-t-3m">' + m3.remaining + 's left</div>' +
        '</button>' +
      '</div>' +

      '<div class="quick-banner">' +
        '<div>' +
          '<div style="font-size:13px;font-weight:800;color:#fff;">' +
            (user ? ('Welcome, ' + esc(user.name)) : ('Get +' + esc(state.settings.welcomeBonus) + ' Demo Coins')) +
          '</div>' +
          '<div class="text-sm muted">' +
            (user ? 'Switch anytime between Customer & Admin Panel' : 'Try Demo Login (9876543210 / demo123) or Admin') +
          '</div>' +
        '</div>' +
        '<button class="btn-fill-mint" data-nav="' + (user ? '#/game' : '#/register?invitationCode=138688624934') + '">' +
          (user ? 'Enter Game' : 'Register') +
        '</button>' +
      '</div>'
    );
  }

  function renderAuthView(state, routeInfo) {
    var isRegister = routeInfo.path === '/register';
    var inviteCode = routeInfo.params.invitationCode || '';
    var inviter = inviteCode ? global.PrismApp.Store.getUserByInviteCode(state, inviteCode) : null;

    var headHtml =
      '<div class="auth-topbar-head">' +
        '<button class="pill-btn" data-nav="#/home">← Back</button>' +
        '<div class="brand-wordmark"><span class="mint">PrismPlay</span><span class="sub">.Demo</span></div>' +
        '<span class="pill-btn mint-pill">EN</span>' +
      '</div>' +
      '<div class="auth-hero-banner">' +
        '<h1>' + (isRegister ? 'Register' : 'Log in') + '</h1>' +
        '<p>' + (isRegister ? 'Please register by demo phone/account ID (Virtual Coins only)' : 'Please log in with your demo phone/account ID') + '</p>' +
      '</div>';

    var formHtml = isRegister
      ? '<form id="customer-register-form">' +
          '<div class="auth-subtab">Register your phone</div>' +
          '<div class="form-group">' +
            '<label class="form-label">Display Name</label>' +
            '<input class="input" name="name" type="text" placeholder="e.g. Sameer Demo" required />' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label">Phone number</label>' +
            '<div class="phone-row">' +
              '<div class="prefix-box">+91</div>' +
              '<input class="input" name="phone" type="tel" placeholder="Please enter the phone number" required />' +
            '</div>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label">Set password</label>' +
            '<div class="input-icon-wrap">' +
              '<input class="input" id="reg-pass" name="password" type="password" placeholder="Set password (min 4 chars)" required />' +
              '<button class="eye-btn" type="button" data-toggle-pass="reg-pass">👁</button>' +
            '</div>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label">Confirm password</label>' +
            '<div class="input-icon-wrap">' +
              '<input class="input" id="reg-confirm-pass" name="confirmPassword" type="password" placeholder="Confirm password" required />' +
              '<button class="eye-btn" type="button" data-toggle-pass="reg-confirm-pass">👁</button>' +
            '</div>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label">Invite code</label>' +
            '<input class="input" name="invitationCode" type="text" value="' + esc(inviteCode || '138688624934') + '" placeholder="Invite code (optional)" />' +
            (inviter
              ? '<span class="badge badge-green mt-8">Valid Referral: Invited by ' + esc(inviter.name) + '</span>'
              : '') +
          '</div>' +
          '<label class="agree-row">' +
            '<input type="checkbox" name="agree" checked required />' +
            '<span>I have read and agree <strong style="color:#f87171;">【Demo Privacy & Virtual Terms】</strong></span>' +
          '</label>' +
          '<button class="btn-fill-mint btn-block" style="padding:12px;border-radius:999px;font-size:15px;" type="submit">Register (+' + esc(state.settings.welcomeBonus) + ' Coins)</button>' +
          '<button class="btn-outline-mint btn-block mt-12" style="padding:11px;border-radius:999px;font-size:14px;" type="button" data-nav="#/login">I have an account <strong>Log in</strong></button>' +
        '</form>'
      : '<form id="customer-login-form">' +
          '<div class="auth-subtab">Log in with phone</div>' +
          '<div class="form-group">' +
            '<label class="form-label">Phone number</label>' +
            '<div class="phone-row">' +
              '<div class="prefix-box">+91</div>' +
              '<input class="input" id="login-phone" name="phone" type="tel" placeholder="9876543210" required />' +
            '</div>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label">Password</label>' +
            '<div class="input-icon-wrap">' +
              '<input class="input" id="login-pass" name="password" type="password" placeholder="demo123" required />' +
              '<button class="eye-btn" type="button" data-toggle-pass="login-pass">👁</button>' +
            '</div>' +
          '</div>' +
          '<button class="btn-fill-mint btn-block" style="padding:12px;border-radius:999px;font-size:15px;" type="submit">Log in</button>' +
          '<button class="btn btn-ghost btn-block mt-8" style="border-radius:999px;" type="button" data-action="fill-demo-customer">Quick Fill Demo Customer (9876543210)</button>' +
          '<button class="btn-outline-mint btn-block mt-12" style="padding:11px;border-radius:999px;font-size:14px;" type="button" data-nav="#/register?invitationCode=138688624934">New here? <strong>Register</strong></button>' +
        '</form>';

    return headHtml + '<div class="card" style="margin-top:12px;">' + formHtml + '</div>' +
      '<div class="card">' +
        '<div class="card-title">Admin Panel Access</div>' +
        '<p class="text-sm muted">Manage users, top-up requests & live Fair-RNG monitor in <a href="#/admin">Admin Panel</a> (<code>admin</code> / <code>admin123</code>).</p>' +
      '</div>';
  }

  function renderGameView(state, user) {
    var Engine = global.PrismApp.Engine;
    var modeInfo = Engine.getModeInfo(activeMode);
    var mm = String(Math.floor(modeInfo.remaining / 60)).padStart(2, '0');
    var ss = String(modeInfo.remaining % 60).padStart(2, '0');

    var recentRounds = state.rounds.filter(function (r) { return r.mode === modeInfo.mode; }).slice(0, 10);
    var myPending = state.bets.filter(function (b) {
      return b.userId === user.id && b.mode === modeInfo.mode && b.period === modeInfo.period;
    });

    var numberButtons = '';
    for (var n = 0; n <= 9; n++) {
      numberButtons += '<button class="num-ball ' + numBallClass(n) + '" data-pick-type="number" data-pick-value="' + n + '">' + n + '</button>';
    }

    return (
      '<div class="wallet-hero">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;">' +
          '<div>' +
            '<div class="wallet-sub">Virtual Demo Wallet</div>' +
            '<div class="wallet-amount" id="live-balance">' + formatCoins(user.balance) + '</div>' +
          '</div>' +
          '<span class="badge badge-blue">Fair RNG</span>' +
        '</div>' +
        '<div class="btn-row">' +
          '<button class="btn btn-success btn-sm" data-action="claim-daily">Claim +' + esc(state.settings.dailyClaimAmount) + ' Daily</button>' +
          '<button class="btn btn-ghost btn-sm" data-nav="#/wallet">Request Demo Top-Up</button>' +
        '</div>' +
      '</div>' +

      '<div class="mode-tabs">' +
        ['30s', '1m', '3m'].map(function (m) {
          return '<button class="mode-tab ' + (activeMode === m ? 'active' : '') + '" data-mode="' + m + '">' + esc(Engine.MODES[m].label) + '</button>';
        }).join('') +
      '</div>' +

      '<div class="timer-panel">' +
        '<div>' +
          '<div class="text-sm muted">Round Period</div>' +
          '<div class="period-code" id="live-period">' + esc(modeInfo.period) + '</div>' +
          '<div class="text-sm muted mt-8">' + (modeInfo.locked ? '<span style="color:var(--amber)">Locked (settling soon)</span>' : 'Open for virtual picks') + '</div>' +
        '</div>' +
        '<div>' +
          '<div class="text-sm muted" style="text-align:right;margin-bottom:4px;">Time Remaining</div>' +
          '<div class="countdown-box" id="live-countdown">' +
            '<span class="digit-chip ' + (modeInfo.locked ? 'locked' : '') + '">' + mm[0] + '</span>' +
            '<span class="digit-chip ' + (modeInfo.locked ? 'locked' : '') + '">' + mm[1] + '</span>' +
            '<span>:</span>' +
            '<span class="digit-chip ' + (modeInfo.locked ? 'locked' : '') + '">' + ss[0] + '</span>' +
            '<span class="digit-chip ' + (modeInfo.locked ? 'locked' : '') + '">' + ss[1] + '</span>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="card ' + (modeInfo.locked ? 'disabled-overlay' : '') + '" id="pick-board">' +
        '<div class="card-title">Place Virtual Prediction <span class="text-sm muted">No Real Money</span></div>' +
        '<div class="color-grid">' +
          '<button class="color-btn green" data-pick-type="color" data-pick-value="green">Green<small>2x (1.5x on 5)</small></button>' +
          '<button class="color-btn violet" data-pick-type="color" data-pick-value="violet">Violet<small>4.5x</small></button>' +
          '<button class="color-btn red" data-pick-type="color" data-pick-value="red">Red<small>2x (1.5x on 0)</small></button>' +
        '</div>' +
        '<div class="number-grid">' + numberButtons + '</div>' +
        '<div class="size-grid">' +
          '<button class="size-btn big" data-pick-type="size" data-pick-value="big">Big (5–9) • 2x</button>' +
          '<button class="size-btn small" data-pick-type="size" data-pick-value="small">Small (0–4) • 2x</button>' +
        '</div>' +
      '</div>' +

      (myPending.length
        ? '<div class="card"><div class="card-title">Active Picks This Round</div>' +
            myPending.map(function (b) {
              return '<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border-subtle);font-size:13px;">' +
                '<span>' + esc(b.pickType.toUpperCase()) + ': <strong>' + esc(b.pickValue.toUpperCase()) + '</strong></span>' +
                '<span>' + formatCoins(b.amount) + ' <span class="badge badge-amber">Pending</span></span>' +
              '</div>';
            }).join('') +
          '</div>'
        : '') +

      '<div class="card">' +
        '<div class="card-title">Recent Round Results (' + esc(modeInfo.mode) + ')</div>' +
        '<div class="table-wrap"><table>' +
          '<thead><tr><th>Period</th><th>Number</th><th>Size</th><th>Color</th></tr></thead>' +
          '<tbody>' +
            recentRounds.map(function (r) {
              return '<tr>' +
                '<td><code>' + esc(r.period.slice(-7)) + '</code></td>' +
                '<td><strong>' + esc(r.number) + '</strong></td>' +
                '<td>' + esc(r.size.toUpperCase()) + '</td>' +
                '<td>' + renderDots(r.colors) + '</td>' +
              '</tr>';
            }).join('') +
          '</tbody>' +
        '</table></div>' +
      '</div>'
    );
  }

  function renderWalletView(state, user) {
    var myReqs = state.topupRequests.filter(function (r) { return r.userId === user.id; }).slice(0, 8);
    var myTxs = state.transactions.filter(function (t) { return t.userId === user.id; }).slice(0, 12);

    return (
      '<div class="wallet-hero">' +
        '<div class="wallet-sub">Available Virtual Balance</div>' +
        '<div class="wallet-amount">' + formatCoins(user.balance) + '</div>' +
        '<div class="wallet-sub">Total Won: ' + formatCoins(user.totalWon) + ' • Total Played: ' + formatCoins(user.totalWagered) + '</div>' +
        '<div class="btn-row">' +
          '<button class="btn btn-success btn-sm" data-action="claim-daily">Claim Daily +' + esc(state.settings.dailyClaimAmount) + '</button>' +
        '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-title">Request Virtual Demo Top-Up</div>' +
        '<p class="text-sm muted" style="margin-bottom:10px;">Requests appear in the Admin Panel for approval.</p>' +
        '<form id="topup-request-form">' +
          '<div class="form-group">' +
            '<label class="form-label">Demo Coins Amount (50 – 50,000)</label>' +
            '<input class="input" name="amount" type="number" min="50" max="50000" value="1000" required />' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label">Note (Optional)</label>' +
            '<input class="input" name="note" type="text" placeholder="e.g. Testing 3m mode" />' +
          '</div>' +
          '<button class="btn btn-primary btn-block" type="submit">Submit Demo Top-Up Request</button>' +
        '</form>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-title">My Top-Up Requests</div>' +
        (myReqs.length === 0
          ? '<p class="text-sm muted">No top-up requests yet.</p>'
          : '<div class="table-wrap"><table><thead><tr><th>Amount</th><th>Status</th><th>Time</th></tr></thead><tbody>' +
            myReqs.map(function (r) {
              var cls = r.status === 'approved' ? 'badge-green' : (r.status === 'rejected' ? 'badge-red' : 'badge-amber');
              return '<tr><td>' + formatCoins(r.amount) + '</td><td><span class="badge ' + cls + '">' + esc(r.status) + '</span></td><td>' + formatTime(r.createdAt) + '</td></tr>';
            }).join('') +
            '</tbody></table></div>') +
      '</div>' +

      '<div class="card">' +
        '<div class="card-title">Virtual Ledger</div>' +
        (myTxs.length === 0
          ? '<p class="text-sm muted">No transactions yet.</p>'
          : '<div class="table-wrap"><table><thead><tr><th>Note</th><th>Change</th><th>Balance</th></tr></thead><tbody>' +
            myTxs.map(function (t) {
              var sign = t.amount >= 0 ? '+' : '';
              var color = t.amount >= 0 ? 'var(--green)' : 'var(--red)';
              return '<tr><td>' + esc(t.note) + '</td><td style="color:' + color + ';font-weight:700;">' + sign + esc(t.amount) + '</td><td>' + esc(t.balanceAfter) + '</td></tr>';
            }).join('') +
            '</tbody></table></div>') +
      '</div>'
    );
  }

  function renderActivityView(state, user) {
    var myBets = state.bets.filter(function (b) {
      if (b.userId !== user.id) return false;
      if (historyFilter === 'all') return true;
      return b.status === historyFilter;
    }).slice(0, 40);

    return (
      '<div class="card">' +
        '<div class="card-title">Daily Demo Rewards</div>' +
        '<p class="text-sm muted">Claim +' + esc(state.settings.dailyClaimAmount) + ' virtual coins once per day or spin the bonus wheel.</p>' +
        '<div class="btn-row mt-8">' +
          '<button class="btn btn-success btn-sm" data-action="claim-daily">Claim Daily Bonus</button>' +
          '<button class="btn btn-primary btn-sm" data-action="open-wheel">Spin Bonus Wheel</button>' +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-title">Prediction History</div>' +
        '<div class="chip-grid">' +
          ['all', 'won', 'lost', 'pending'].map(function (f) {
            return '<button class="chip ' + (historyFilter === f ? 'selected' : '') + '" data-history-filter="' + f + '">' + f.toUpperCase() + '</button>';
          }).join('') +
        '</div>' +
        (myBets.length === 0
          ? '<p class="text-sm muted">No predictions found for this filter.</p>'
          : '<div class="table-wrap"><table>' +
              '<thead><tr><th>Round</th><th>Pick</th><th>Stake</th><th>Status</th><th>Payout</th></tr></thead>' +
              '<tbody>' +
                myBets.map(function (b) {
                  var cls = b.status === 'won' ? 'badge-green' : (b.status === 'lost' ? 'badge-red' : 'badge-amber');
                  return '<tr>' +
                    '<td><code>' + esc(b.mode) + ' #' + esc(b.period.slice(-4)) + '</code></td>' +
                    '<td>' + esc(b.pickValue.toUpperCase()) + '</td>' +
                    '<td>' + esc(b.amount) + '</td>' +
                    '<td><span class="badge ' + cls + '">' + esc(b.status) + '</span></td>' +
                    '<td>' + (b.payout ? '+' + esc(b.payout) : '-') + '</td>' +
                  '</tr>';
                }).join('') +
              '</tbody>' +
            '</table></div>') +
      '</div>'
    );
  }

  function renderPromotionView(state, user) {
    var invited = state.users.filter(function (u) { return u.referredBy === user.inviteCode; });
    var baseHref = global.location.href.split('#')[0];
    var shareLink = baseHref + '#/register?invitationCode=' + user.inviteCode;

    return (
      '<div class="wallet-hero">' +
        '<div class="wallet-sub">Referral Program (Virtual Bonus)</div>' +
        '<div class="wallet-amount">+' + esc(state.settings.referralBonus) + ' Coins / Invite</div>' +
        '<div class="wallet-sub">Total Friends Invited: ' + invited.length + '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-title">My Invitation Link</div>' +
        '<p class="text-sm muted">Invitation Code: <code>' + esc(user.inviteCode) + '</code></p>' +
        '<input class="input mt-8" id="referral-link-input" type="text" readonly value="' + esc(shareLink) + '" />' +
        '<button class="btn btn-primary btn-block mt-8" data-action="copy-referral">Copy Referral Link</button>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-title">Invited Demo Users (' + invited.length + ')</div>' +
        (invited.length === 0
          ? '<p class="text-sm muted">No invited demo users yet. Share your code above to test!</p>'
          : '<div class="table-wrap"><table><thead><tr><th>Name</th><th>Account</th><th>Joined</th></tr></thead><tbody>' +
            invited.map(function (u) {
              return '<tr><td>' + esc(u.name) + '</td><td>' + esc(u.phone) + '</td><td>' + formatTime(u.createdAt) + '</td></tr>';
            }).join('') +
            '</tbody></table></div>') +
      '</div>'
    );
  }

  function renderAccountView(state, user) {
    return (
      '<div class="card">' +
        '<div class="card-title">Account Overview</div>' +
        '<p><strong>Name:</strong> ' + esc(user.name) + '</p>' +
        '<p class="mt-8"><strong>Account ID:</strong> ' + esc(user.phone) + '</p>' +
        '<p class="mt-8"><strong>Virtual Balance:</strong> ' + formatCoins(user.balance) + '</p>' +
        '<p class="mt-8"><strong>Invitation Code:</strong> <code>' + esc(user.inviteCode) + '</code></p>' +
        '<p class="mt-8"><strong>Referred By:</strong> ' + esc(user.referredBy || 'Direct Sign-up') + '</p>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-title">Quick Actions</div>' +
        '<div class="btn-row">' +
          '<button class="btn btn-primary" style="flex:1;" data-nav="#/admin">Open Admin Panel</button>' +
          '<button class="btn btn-danger" style="flex:1;" data-action="customer-logout">Log Out</button>' +
        '</div>' +
      '</div>'
    );
  }

  function renderBottomNav(path) {
    var items = [
      {
        hash: '#/promotion',
        label: 'Promotion',
        active: path === '/promotion',
        svg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>'
      },
      {
        hash: '#/activity',
        label: 'Activity',
        active: path === '/activity' || path === '/history',
        svg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M20 6h-2.18c.11-.31.18-.65.18-1 0-1.66-1.34-3-3-3-1.05 0-1.96.54-2.5 1.35l-.5.67-.5-.68C10.96 2.54 10.05 2 9 2 7.34 2 6 3.34 6 5c0 .35.07.69.18 1H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2z"/></svg>'
      },
      {
        hash: '#/home',
        label: 'Home',
        center: true,
        active: path === '/' || path === '/home' || path === '/game',
        svg: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M21 6H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-10 7H8v3H6v-3H3v-2h3V8h2v3h3v2zm4.5 2c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm4-3c-.83 0-1.5-.67-1.5-1.5S18.67 9 19.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg>'
      },
      {
        hash: '#/wallet',
        label: 'Wallet',
        active: path === '/wallet',
        svg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M21 18v1c0 1.1-.9 2-2 2H5c-1.11 0-2-.9-2-2V5c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v1h-9c-1.11 0-2 .9-2 2v8c0 1.1.89 2 2 2h9zm-9-2h10V8H12v8zm4-2.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg>'
      },
      {
        hash: '#/account',
        label: 'Account',
        active: path === '/account' || path === '/profile',
        svg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>'
      }
    ];

    return (
      '<nav class="bottom-nav">' +
        items.map(function (it) {
          if (it.center) {
            return (
              '<button class="nav-item center-home ' + (it.active ? 'active' : '') + '" data-nav="' + it.hash + '">' +
                '<div class="nav-home-orb">' + it.svg + '</div>' +
                '<span>' + esc(it.label) + '</span>' +
              '</button>'
            );
          }
          return (
            '<button class="nav-item ' + (it.active ? 'active' : '') + '" data-nav="' + it.hash + '">' +
              it.svg +
              '<span>' + esc(it.label) + '</span>' +
            '</button>'
          );
        }).join('') +
      '</nav>'
    );
  }

  function renderCustomerShell(state, routeInfo) {
    var user = state.session.customerId
      ? global.PrismApp.Store.getUserById(state, state.session.customerId)
      : null;
    if (user && user.status === 'suspended') {
      user = null;
    }

    var path = routeInfo.path;
    var isAuthRoute = path === '/login' || path === '/register';
    var isProtectedRoute = path === '/game' || path === '/wallet' || path === '/activity' || path === '/history' || path === '/promotion' || path === '/account' || path === '/profile';

    if (isAuthRoute || (isProtectedRoute && !user)) {
      var authRoute = isAuthRoute ? routeInfo : { path: '/login', params: routeInfo.params };
      return (
        '<div class="customer-shell" style="padding-bottom:24px;">' +
          '<div class="demo-ribbon">VIRTUAL DEMO COINS ONLY • EDUCATIONAL UI • NO REAL MONEY</div>' +
          renderAuthView(state, authRoute) +
        '</div>'
      );
    }

    var mainHtml = '';
    if (path === '/game') {
      mainHtml = renderGameView(state, user);
    } else if (path === '/wallet') {
      mainHtml = renderWalletView(state, user);
    } else if (path === '/activity' || path === '/history') {
      mainHtml = renderActivityView(state, user);
    } else if (path === '/promotion') {
      mainHtml = renderPromotionView(state, user);
    } else if (path === '/account' || path === '/profile') {
      mainHtml = renderAccountView(state, user);
    } else {
      mainHtml = renderLobbyView(state, user);
    }

    return (
      '<div class="customer-shell">' +
        renderTopbar(state, user) +
        '<main class="customer-main">' + mainHtml + '</main>' +
        renderBottomNav(path) +
      '</div>'
    );
  }

  function getActiveMode() {
    return activeMode;
  }

  function setActiveMode(mode) {
    activeMode = mode;
  }

  function setHistoryFilter(filter) {
    historyFilter = filter;
  }

  function setActiveCategory(catId) {
    activeCategory = catId;
  }

  function getActiveSlide() {
    return activeSlide;
  }

  function setActiveSlide(idx) {
    activeSlide = idx % SLIDES.length;
  }

  global.PrismApp = global.PrismApp || {};
  global.PrismApp.Customer = {
    esc: esc,
    formatCoins: formatCoins,
    formatTime: formatTime,
    renderDots: renderDots,
    renderCustomerShell: renderCustomerShell,
    getActiveMode: getActiveMode,
    setActiveMode: setActiveMode,
    setHistoryFilter: setHistoryFilter,
    setActiveCategory: setActiveCategory,
    getActiveSlide: getActiveSlide,
    setActiveSlide: setActiveSlide,
    SLIDES_COUNT: SLIDES.length
  };
})(window);
