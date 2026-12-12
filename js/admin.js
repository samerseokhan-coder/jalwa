(function (global) {
  'use strict';

  var userSearchQuery = '';
  var roundModeFilter = 'all';

  function renderAdminLogin(state) {
    var C = global.PrismApp.Customer;
    return (
      '<div class="demo-ribbon">EDUCATIONAL DEMO ONLY • ADMIN PANEL (VIRTUAL COINS MANAGEMENT)</div>' +
      '<div class="customer-shell">' +
        '<header class="topbar">' +
          '<div class="brand">' +
            '<div class="brand-badge">A</div>' +
            '<div>' +
              '<div>' + C.esc(state.settings.brandName) + '</div>' +
              '<div class="text-sm muted">Admin Login</div>' +
            '</div>' +
          '</div>' +
          '<button class="pill-btn" data-nav="#/home">Customer Panel</button>' +
        '</header>' +
        '<main class="customer-main">' +
          '<div class="card">' +
            '<div class="card-title">Admin Panel Sign In</div>' +
            '<form id="admin-login-form">' +
              '<div class="form-group">' +
                '<label class="form-label">Admin Username</label>' +
                '<input class="input" id="admin-user" name="username" type="text" placeholder="admin" required />' +
              '</div>' +
              '<div class="form-group">' +
                '<label class="form-label">Password</label>' +
                '<input class="input" id="admin-pass" name="password" type="password" placeholder="admin123" required />' +
              '</div>' +
              '<button class="btn btn-primary btn-block" type="submit">Enter Admin Panel</button>' +
              '<button class="btn btn-ghost btn-block mt-8" type="button" data-action="fill-demo-admin">Quick Fill Demo Admin (admin / admin123)</button>' +
            '</form>' +
          '</div>' +
        '</main>' +
      '</div>'
    );
  }

  function renderOverviewTab(state) {
    var C = global.PrismApp.Customer;
    var totalCoins = state.users.reduce(function (sum, u) { return sum + (u.balance || 0); }, 0);
    var pendingTopups = state.topupRequests.filter(function (r) { return r.status === 'pending'; }).length;
    var totalPayout = state.bets.reduce(function (sum, b) { return sum + (b.payout || 0); }, 0);

    var latestBets = state.bets.slice(0, 8);
    var latestTxs = state.transactions.slice(0, 8);

    return (
      '<div class="kpi-grid">' +
        '<div class="kpi-card"><div class="kpi-label">Registered Demo Users</div><div class="kpi-value">' + state.users.length + '</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Virtual Coins in Circulation</div><div class="kpi-value">' + Number(totalCoins).toLocaleString('en-IN') + '</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Pending Top-Up Requests</div><div class="kpi-value">' + pendingTopups + '</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Total Settled Rounds</div><div class="kpi-value">' + state.rounds.length + '</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Total Demo Payouts</div><div class="kpi-value">' + Number(totalPayout).toLocaleString('en-IN') + '</div></div>' +
      '</div>' +

      '<div class="admin-grid-2">' +
        '<div class="card">' +
          '<div class="card-title">Latest Customer Predictions</div>' +
          (latestBets.length === 0
            ? '<p class="text-sm muted">No predictions recorded yet.</p>'
            : '<div class="table-wrap"><table><thead><tr><th>User</th><th>Round</th><th>Pick</th><th>Stake</th><th>Status</th></tr></thead><tbody>' +
              latestBets.map(function (b) {
                var cls = b.status === 'won' ? 'badge-green' : (b.status === 'lost' ? 'badge-red' : 'badge-amber');
                return '<tr><td>' + C.esc(b.userPhone) + '</td><td><code>' + C.esc(b.mode) + ' #' + C.esc(b.period.slice(-4)) + '</code></td><td>' + C.esc(b.pickValue.toUpperCase()) + '</td><td>' + C.esc(b.amount) + '</td><td><span class="badge ' + cls + '">' + C.esc(b.status) + '</span></td></tr>';
              }).join('') +
              '</tbody></table></div>') +
        '</div>' +

        '<div class="card">' +
          '<div class="card-title">Latest Virtual Ledger Activity</div>' +
          (latestTxs.length === 0
            ? '<p class="text-sm muted">No ledger activity yet.</p>'
            : '<div class="table-wrap"><table><thead><tr><th>Note</th><th>Amount</th><th>Time</th></tr></thead><tbody>' +
              latestTxs.map(function (t) {
                var sign = t.amount >= 0 ? '+' : '';
                return '<tr><td>' + C.esc(t.note) + '</td><td><strong>' + sign + C.esc(t.amount) + '</strong></td><td>' + C.formatTime(t.createdAt) + '</td></tr>';
              }).join('') +
              '</tbody></table></div>') +
        '</div>' +
      '</div>'
    );
  }

  function renderUsersTab(state) {
    var C = global.PrismApp.Customer;
    var q = userSearchQuery.trim().toLowerCase();
    var filtered = state.users.filter(function (u) {
      if (!q) return true;
      return (
        u.name.toLowerCase().indexOf(q) !== -1 ||
        u.phone.toLowerCase().indexOf(q) !== -1 ||
        u.inviteCode.toLowerCase().indexOf(q) !== -1
      );
    });

    return (
      '<div class="card">' +
        '<div class="toolbar">' +
          '<div class="card-title" style="margin-bottom:0;">Users & Virtual Balances (' + filtered.length + ')</div>' +
          '<input class="input search-input" id="admin-user-search" type="search" value="' + C.esc(userSearchQuery) + '" placeholder="Search name, phone, or invite code..." />' +
        '</div>' +
        '<div class="table-wrap"><table>' +
          '<thead><tr><th>Name</th><th>Account</th><th>Invite Code</th><th>Referred By</th><th>Balance</th><th>Status</th><th>Actions</th></tr></thead>' +
          '<tbody>' +
            filtered.map(function (u) {
              var badge = u.status === 'active' ? 'badge-green' : 'badge-red';
              return '<tr>' +
                '<td><strong>' + C.esc(u.name) + '</strong></td>' +
                '<td>' + C.esc(u.phone) + '</td>' +
                '<td><code>' + C.esc(u.inviteCode) + '</code></td>' +
                '<td>' + C.esc(u.referredBy || '-') + '</td>' +
                '<td><strong>' + Number(u.balance).toLocaleString('en-IN') + '</strong></td>' +
                '<td><span class="badge ' + badge + '">' + C.esc(u.status) + '</span></td>' +
                '<td>' +
                  '<div class="btn-row">' +
                    '<button class="btn btn-primary btn-sm" data-admin-adjust="' + C.esc(u.id) + '">Adjust Coins</button>' +
                    '<button class="btn btn-ghost btn-sm" data-admin-toggle="' + C.esc(u.id) + '">' + (u.status === 'active' ? 'Suspend' : 'Activate') + '</button>' +
                  '</div>' +
                '</td>' +
              '</tr>';
            }).join('') +
          '</tbody>' +
        '</table></div>' +
      '</div>'
    );
  }

  function renderTopupsTab(state) {
    var C = global.PrismApp.Customer;
    return (
      '<div class="card">' +
        '<div class="card-title">Virtual Top-Up Requests (' + state.topupRequests.length + ')</div>' +
        (state.topupRequests.length === 0
          ? '<p class="text-sm muted">No top-up requests submitted yet.</p>'
          : '<div class="table-wrap"><table>' +
              '<thead><tr><th>Customer</th><th>Amount</th><th>Note</th><th>Status</th><th>Time</th><th>Action</th></tr></thead>' +
              '<tbody>' +
                state.topupRequests.map(function (r) {
                  var cls = r.status === 'approved' ? 'badge-green' : (r.status === 'rejected' ? 'badge-red' : 'badge-amber');
                  return '<tr>' +
                    '<td><strong>' + C.esc(r.userName) + '</strong><div class="text-sm muted">' + C.esc(r.userPhone) + '</div></td>' +
                    '<td><strong>' + Number(r.amount).toLocaleString('en-IN') + '</strong></td>' +
                    '<td>' + C.esc(r.note) + '</td>' +
                    '<td><span class="badge ' + cls + '">' + C.esc(r.status) + '</span></td>' +
                    '<td>' + C.formatTime(r.createdAt) + '</td>' +
                    '<td>' +
                      (r.status === 'pending'
                        ? '<div class="btn-row">' +
                            '<button class="btn btn-success btn-sm" data-review-id="' + C.esc(r.id) + '" data-review-action="approve">Approve</button>' +
                            '<button class="btn btn-danger btn-sm" data-review-id="' + C.esc(r.id) + '" data-review-action="reject">Reject</button>' +
                          '</div>'
                        : '<span class="muted text-sm">Reviewed</span>') +
                    '</td>' +
                  '</tr>';
                }).join('') +
              '</tbody>' +
            '</table></div>') +
      '</div>'
    );
  }

  function renderRoundsTab(state) {
    var C = global.PrismApp.Customer;
    var rounds = state.rounds.filter(function (r) {
      return roundModeFilter === 'all' || r.mode === roundModeFilter;
    }).slice(0, 30);

    var bets = state.bets.slice(0, 30);

    return (
      '<div class="admin-grid-2">' +
        '<div class="card">' +
          '<div class="toolbar">' +
            '<div class="card-title" style="margin-bottom:0;">Settled Fair-RNG Rounds</div>' +
            '<div class="chip-grid" style="margin:0;">' +
              ['all', '30s', '1m', '3m'].map(function (m) {
                return '<button class="chip ' + (roundModeFilter === m ? 'selected' : '') + '" data-round-filter="' + m + '">' + m.toUpperCase() + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<div class="table-wrap"><table>' +
            '<thead><tr><th>Mode</th><th>Period</th><th>Num</th><th>Size</th><th>Color</th></tr></thead>' +
            '<tbody>' +
              rounds.map(function (r) {
                return '<tr>' +
                  '<td><span class="badge badge-blue">' + C.esc(r.mode) + '</span></td>' +
                  '<td><code>' + C.esc(r.period) + '</code></td>' +
                  '<td><strong>' + C.esc(r.number) + '</strong></td>' +
                  '<td>' + C.esc(r.size.toUpperCase()) + '</td>' +
                  '<td>' + C.renderDots(r.colors) + '</td>' +
                '</tr>';
              }).join('') +
            '</tbody>' +
          '</table></div>' +
        '</div>' +

        '<div class="card">' +
          '<div class="card-title">Prediction Logs (All Users)</div>' +
          '<div class="table-wrap"><table>' +
            '<thead><tr><th>Account</th><th>Round</th><th>Pick</th><th>Stake</th><th>Status</th><th>Payout</th></tr></thead>' +
            '<tbody>' +
              bets.map(function (b) {
                var cls = b.status === 'won' ? 'badge-green' : (b.status === 'lost' ? 'badge-red' : 'badge-amber');
                return '<tr>' +
                  '<td>' + C.esc(b.userPhone) + '</td>' +
                  '<td><code>' + C.esc(b.mode) + ' #' + C.esc(b.period.slice(-4)) + '</code></td>' +
                  '<td>' + C.esc(b.pickValue.toUpperCase()) + '</td>' +
                  '<td>' + C.esc(b.amount) + '</td>' +
                  '<td><span class="badge ' + cls + '">' + C.esc(b.status) + '</span></td>' +
                  '<td>' + (b.payout ? '+' + C.esc(b.payout) : '-') + '</td>' +
                '</tr>';
              }).join('') +
            '</tbody>' +
          '</table></div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderSettingsTab(state) {
    var C = global.PrismApp.Customer;
    var refCounts = {};
    state.users.forEach(function (u) {
      if (u.referredBy) {
        refCounts[u.referredBy] = (refCounts[u.referredBy] || 0) + 1;
      }
    });

    var inviters = state.users.map(function (u) {
      return { user: u, count: refCounts[u.inviteCode] || 0 };
    }).sort(function (a, b) { return b.count - a.count; });

    return (
      '<div class="admin-grid-2">' +
        '<div class="card">' +
          '<div class="card-title">Demo Platform Settings</div>' +
          '<form id="admin-settings-form">' +
            '<div class="form-group">' +
              '<label class="form-label">Brand Name</label>' +
              '<input class="input" name="brandName" type="text" value="' + C.esc(state.settings.brandName) + '" required />' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label">Welcome Virtual Bonus</label>' +
              '<input class="input" name="welcomeBonus" type="number" min="0" value="' + C.esc(state.settings.welcomeBonus) + '" required />' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label">Referral Virtual Bonus</label>' +
              '<input class="input" name="referralBonus" type="number" min="0" value="' + C.esc(state.settings.referralBonus) + '" required />' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label">Daily Claim Amount</label>' +
              '<input class="input" name="dailyClaimAmount" type="number" min="0" value="' + C.esc(state.settings.dailyClaimAmount) + '" required />' +
            '</div>' +
            '<div class="btn-row">' +
              '<button class="btn btn-primary" type="submit">Save Settings</button>' +
              '<button class="btn btn-danger" type="button" data-action="reset-demo">Reset Demo Data</button>' +
            '</div>' +
          '</form>' +
        '</div>' +

        '<div class="card">' +
          '<div class="card-title">Referral Overview</div>' +
          '<div class="table-wrap"><table>' +
            '<thead><tr><th>User</th><th>Invite Code</th><th>Invited Users</th></tr></thead>' +
            '<tbody>' +
              inviters.map(function (row) {
                return '<tr><td><strong>' + C.esc(row.user.name) + '</strong></td><td><code>' + C.esc(row.user.inviteCode) + '</code></td><td>' + row.count + '</td></tr>';
              }).join('') +
            '</tbody>' +
          '</table></div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderAdminShell(state, routeInfo) {
    if (!state.session.adminLoggedIn) {
      return renderAdminLogin(state);
    }

    var C = global.PrismApp.Customer;
    var path = routeInfo.path;
    var tab = 'overview';
    if (path === '/admin/users') tab = 'users';
    else if (path === '/admin/topups') tab = 'topups';
    else if (path === '/admin/rounds') tab = 'rounds';
    else if (path === '/admin/settings') tab = 'settings';

    var pendingCount = state.topupRequests.filter(function (r) { return r.status === 'pending'; }).length;

    var content = '';
    if (tab === 'users') content = renderUsersTab(state);
    else if (tab === 'topups') content = renderTopupsTab(state);
    else if (tab === 'rounds') content = renderRoundsTab(state);
    else if (tab === 'settings') content = renderSettingsTab(state);
    else content = renderOverviewTab(state);

    var tabs = [
      { id: 'overview', hash: '#/admin', label: 'Overview' },
      { id: 'users', hash: '#/admin/users', label: 'Users & Coins' },
      { id: 'topups', hash: '#/admin/topups', label: 'Top-Up Requests' + (pendingCount ? ' (' + pendingCount + ')' : '') },
      { id: 'rounds', hash: '#/admin/rounds', label: 'Rounds & Logs' },
      { id: 'settings', hash: '#/admin/settings', label: 'Referrals & Settings' }
    ];

    return (
      '<div class="demo-ribbon">EDUCATIONAL DEMO ONLY • ADMIN PANEL (FAIR RNG • NO REAL MONEY)</div>' +
      '<div class="admin-shell">' +
        '<header class="admin-header">' +
          '<div class="brand">' +
            '<div class="brand-badge">A</div>' +
            '<div>' +
              '<div>' + C.esc(state.settings.brandName) + ' — Admin Panel</div>' +
              '<div class="text-sm muted">Users, Virtual Coin Controls, Round Logs & Referrals</div>' +
            '</div>' +
          '</div>' +
          '<div class="btn-row">' +
            '<button class="btn btn-ghost btn-sm" data-nav="#/home">Open Customer Panel</button>' +
            '<button class="btn btn-danger btn-sm" data-action="admin-logout">Admin Logout</button>' +
          '</div>' +
        '</header>' +

        '<div class="admin-tabs">' +
          tabs.map(function (t) {
            return '<button class="admin-tab ' + (tab === t.id ? 'active' : '') + '" data-nav="' + t.hash + '">' + C.esc(t.label) + '</button>';
          }).join('') +
        '</div>' +

        content +
      '</div>'
    );
  }

  function setUserSearch(val) {
    userSearchQuery = String(val || '');
  }

  function setRoundModeFilter(mode) {
    roundModeFilter = mode;
  }

  global.PrismApp = global.PrismApp || {};
  global.PrismApp.Admin = {
    renderAdminShell: renderAdminShell,
    setUserSearch: setUserSearch,
    setRoundModeFilter: setRoundModeFilter
  };
})(window);
