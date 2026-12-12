(function (global) {
  'use strict';

  var activeMode = '30s';
  var historyFilter = 'all';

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
    return (
      '<div class="demo-ribbon">EDUCATIONAL DEMO ONLY • VIRTUAL COINS HAVE ZERO REAL-MONEY VALUE</div>' +
      '<header class="topbar">' +
        '<div class="brand">' +
          '<div class="brand-badge">P</div>' +
          '<div>' +
            '<div>' + esc(state.settings.brandName) + '</div>' +
            '<div class="text-sm muted">' + (user ? esc(user.name) : 'Customer Portal') + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="topbar-actions">' +
          '<button class="pill-btn" data-nav="#/admin">Admin Panel</button>' +
          (user ? '<button class="pill-btn" data-action="customer-logout">Logout</button>' : '') +
        '</div>' +
      '</header>'
    );
  }

  function renderAuthView(state, routeInfo) {
    var isRegister = routeInfo.path === '/register';
    var inviteCode = routeInfo.params.invitationCode || '';
    var inviter = inviteCode ? global.PrismApp.Store.getUserByInviteCode(state, inviteCode) : null;

    var body =
      '<div class="card">' +
        '<div class="auth-tabs">' +
          '<button class="auth-tab ' + (!isRegister ? 'active' : '') + '" data-nav="#/login">Login</button>' +
          '<button class="auth-tab ' + (isRegister ? 'active' : '') + '" data-nav="#/register">Register</button>' +
        '</div>' +
        (isRegister
          ? '<form id="customer-register-form">' +
              '<div class="form-group">' +
                '<label class="form-label">Display Name</label>' +
                '<input class="input" name="name" type="text" placeholder="e.g. Rahul Demo" required />' +
              '</div>' +
              '<div class="form-group">' +
                '<label class="form-label">Mobile / Account ID (6–15 digits)</label>' +
                '<input class="input" name="phone" type="tel" placeholder="e.g. 9876501234" required />' +
              '</div>' +
              '<div class="form-group">' +
                '<label class="form-label">Password (min 4 chars)</label>' +
                '<input class="input" name="password" type="password" placeholder="Enter password" required />' +
              '</div>' +
              '<div class="form-group">' +
                '<label class="form-label">Invitation / Referral Code (Optional)</label>' +
                '<input class="input" name="invitationCode" type="text" value="' + esc(inviteCode) + '" placeholder="e.g. 138688624934" />' +
                (inviter
                  ? '<span class="badge badge-green mt-8">Valid Referral: Invited by ' + esc(inviter.name) + '</span>'
                  : (inviteCode ? '<span class="badge badge-blue mt-8">Code captured: ' + esc(inviteCode) + '</span>' : '')) +
              '</div>' +
              '<button class="btn btn-primary btn-block" type="submit">Create Demo Account (+' + esc(state.settings.welcomeBonus) + ' Coins)</button>' +
            '</form>'
          : '<form id="customer-login-form">' +
              '<div class="form-group">' +
                '<label class="form-label">Mobile / Account ID</label>' +
                '<input class="input" id="login-phone" name="phone" type="tel" placeholder="9876543210" required />' +
              '</div>' +
              '<div class="form-group">' +
                '<label class="form-label">Password</label>' +
                '<input class="input" id="login-pass" name="password" type="password" placeholder="demo123" required />' +
              '</div>' +
              '<button class="btn btn-primary btn-block" type="submit">Login to Customer Panel</button>' +
              '<button class="btn btn-ghost btn-block mt-8" type="button" data-action="fill-demo-customer">Quick Fill Demo Customer (9876543210)</button>' +
            '</form>') +
      '</div>' +
      '<div class="card">' +
        '<div class="card-title">Demo Info & Testing</div>' +
        '<p class="text-sm muted">Try registering with invitation link <code>#/register?invitationCode=138688624934</code> or open the <strong>Admin Panel</strong> (credentials: <code>admin</code> / <code>admin123</code>) to manage users and virtual coin balances.</p>' +
      '</div>';

    return (
      '<div class="customer-shell">' +
        renderTopbar(state, null) +
        '<main class="customer-main">' + body + '</main>' +
      '</div>'
    );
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
          '<span class="badge badge-amber">Demo Mode</span>' +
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
        '<div class="card-title">Place Virtual Prediction <span class="text-sm muted">Fair Random RNG</span></div>' +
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
              return '<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border);font-size:13px;">' +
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
        '<p class="text-sm muted" style="margin-bottom:10px;">Requests appear immediately in the Admin Panel for approval.</p>' +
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

  function renderHistoryView(state, user) {
    var myBets = state.bets.filter(function (b) {
      if (b.userId !== user.id) return false;
      if (historyFilter === 'all') return true;
      return b.status === historyFilter;
    }).slice(0, 40);

    return (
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

  function renderProfileView(state, user) {
    var invited = state.users.filter(function (u) { return u.referredBy === user.inviteCode; });
    var baseHref = global.location.href.split('#')[0];
    var shareLink = baseHref + '#/register?invitationCode=' + user.inviteCode;

    return (
      '<div class="card">' +
        '<div class="card-title">Customer Profile</div>' +
        '<p><strong>Name:</strong> ' + esc(user.name) + '</p>' +
        '<p class="mt-8"><strong>Account ID:</strong> ' + esc(user.phone) + '</p>' +
        '<p class="mt-8"><strong>My Invitation Code:</strong> <code>' + esc(user.inviteCode) + '</code></p>' +
        '<p class="mt-8"><strong>Referred By:</strong> ' + esc(user.referredBy || 'Direct Sign-up') + '</p>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-title">Invite Friends (Virtual Bonus: +' + esc(state.settings.referralBonus) + ')</div>' +
        '<input class="input" id="referral-link-input" type="text" readonly value="' + esc(shareLink) + '" />' +
        '<button class="btn btn-primary btn-block mt-8" data-action="copy-referral">Copy Referral Link</button>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-title">Invited Users (' + invited.length + ')</div>' +
        (invited.length === 0
          ? '<p class="text-sm muted">No invited demo users yet.</p>'
          : '<div class="table-wrap"><table><thead><tr><th>Name</th><th>Account</th><th>Joined</th></tr></thead><tbody>' +
            invited.map(function (u) {
              return '<tr><td>' + esc(u.name) + '</td><td>' + esc(u.phone) + '</td><td>' + formatTime(u.createdAt) + '</td></tr>';
            }).join('') +
            '</tbody></table></div>') +
      '</div>'
    );
  }

  function renderCustomerShell(state, routeInfo) {
    var user = state.session.customerId
      ? global.PrismApp.Store.getUserById(state, state.session.customerId)
      : null;

    if (!user || user.status === 'suspended') {
      return renderAuthView(state, routeInfo);
    }

    var path = routeInfo.path;
    var mainHtml = '';
    if (path === '/wallet') mainHtml = renderWalletView(state, user);
    else if (path === '/history') mainHtml = renderHistoryView(state, user);
    else if (path === '/profile') mainHtml = renderProfileView(state, user);
    else mainHtml = renderGameView(state, user);

    var navItems = [
      { hash: '#/home', label: 'Home', match: path === '/' || path === '/home' || path === '/login' || path === '/register' },
      { hash: '#/game', label: 'Play', match: path === '/game' },
      { hash: '#/wallet', label: 'Wallet', match: path === '/wallet' },
      { hash: '#/history', label: 'History', match: path === '/history' },
      { hash: '#/profile', label: 'Profile', match: path === '/profile' }
    ];

    return (
      '<div class="customer-shell">' +
        renderTopbar(state, user) +
        '<main class="customer-main">' + mainHtml + '</main>' +
        '<nav class="bottom-nav">' +
          navItems.map(function (item) {
            return '<button class="nav-item ' + (item.match ? 'active' : '') + '" data-nav="' + item.hash + '">' + esc(item.label) + '</button>';
          }).join('') +
        '</nav>' +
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

  global.PrismApp = global.PrismApp || {};
  global.PrismApp.Customer = {
    esc: esc,
    formatCoins: formatCoins,
    formatTime: formatTime,
    renderDots: renderDots,
    renderCustomerShell: renderCustomerShell,
    getActiveMode: getActiveMode,
    setActiveMode: setActiveMode,
    setHistoryFilter: setHistoryFilter
  };
})(window);
