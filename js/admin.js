(function (global) {
  'use strict';

  var userSearchQuery = '';
  var roundModeFilter = 'all';

  function ringColorClass(num) {
    if (num === 0 || num === 5) return 'violet';
    return num % 2 === 0 ? 'red' : 'green';
  }

  function renderAdminLogin(state) {
    var C = global.PrismApp.Customer;
    return (
      '<div class="demo-ribbon">EDUCATIONAL DEMO ONLY • ADMIN PANEL (VIRTUAL COINS MANAGEMENT)</div>' +
      '<div class="customer-shell">' +
        '<header class="topbar">' +
          '<div class="brand">' +
            '<div class="brand-badge">A</div>' +
            '<div class="brand-wordmark"><span class="mint">PrismAdmin</span><span class="sub">.Demo</span></div>' +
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
        '<div class="admin-card">' +
          '<div class="admin-card-title">Latest Customer Predictions</div>' +
          (latestBets.length === 0
            ? '<p class="text-sm muted">No predictions recorded yet.</p>'
            : '<div class="table-wrap"><table><thead><tr><th>User</th><th>Round</th><th>Pick</th><th>Stake</th><th>Status</th></tr></thead><tbody>' +
              latestBets.map(function (b) {
                var cls = b.status === 'won' ? 'badge-green' : (b.status === 'lost' ? 'badge-red' : 'badge-amber');
                return '<tr><td>' + C.esc(b.userPhone) + '</td><td><code>' + C.esc(b.mode) + ' #' + C.esc(b.period.slice(-4)) + '</code></td><td>' + C.esc(b.pickValue.toUpperCase()) + '</td><td>' + C.esc(b.amount) + '</td><td><span class="badge ' + cls + '">' + C.esc(b.status) + '</span></td></tr>';
              }).join('') +
              '</tbody></table></div>') +
        '</div>' +

        '<div class="admin-card">' +
          '<div class="admin-card-title">Latest Virtual Ledger Activity</div>' +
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

  function estimateMultiplier(pickType, pickValue) {
    if (pickType === 'number') return 9;
    if (pickType === 'color' && pickValue === 'violet') return 4.5;
    return 2;
  }

  function renderArenaMonitorTab(state, modeKey) {
    var C = global.PrismApp.Customer;
    var Store = global.PrismApp.Store;
    var Engine = global.PrismApp.Engine;
    var info = Engine.getModeInfo(modeKey);
    var mm = String(Math.floor(info.remaining / 60)).padStart(2, '0');
    var ss = String(info.remaining % 60).padStart(2, '0');

    var liveBets = state.bets.filter(function (b) {
      return b.mode === info.mode && b.period === info.period && b.status === 'pending';
    });

    var totalRoundStake = liveBets.reduce(function (sum, b) { return sum + (b.amount || 0); }, 0);

    var numberTotals = {};
    for (var i = 0; i <= 9; i++) numberTotals[String(i)] = 0;

    var summaryMap = {};
    liveBets.forEach(function (b) {
      if (b.pickType === 'number') {
        numberTotals[b.pickValue] = (numberTotals[b.pickValue] || 0) + b.amount;
      }
      var key = b.pickType + ':' + b.pickValue;
      if (!summaryMap[key]) {
        summaryMap[key] = {
          label: (b.pickType === 'number' ? 'Num_' : '') + String(b.pickValue).toUpperCase(),
          totalCoins: 0,
          users: {},
          estPayout: 0
        };
      }
      summaryMap[key].totalCoins += b.amount;
      summaryMap[key].users[b.userId] = true;
      summaryMap[key].estPayout += Math.round(b.amount * estimateMultiplier(b.pickType, b.pickValue));
    });

    var summaryRows = Object.keys(summaryMap).map(function (k) { return summaryMap[k]; });

    var ringsHtml = '';
    for (var n = 0; n <= 9; n++) {
      var stakeOnNum = numberTotals[String(n)] || 0;
      ringsHtml +=
        '<div class="admin-ring-item">' +
          '<div class="admin-ring ' + ringColorClass(n) + '">' + n + '</div>' +
          '<div class="admin-ring-meta">' + stakeOnNum.toLocaleString('en-IN') + ' Coins</div>' +
        '</div>';
    }

    return (
      '<div class="admin-stat-3">' +
        '<div class="admin-stat-box">' +
          '<div class="admin-stat-label">Time Remaining</div>' +
          '<div class="admin-stat-val" id="admin-live-timer">' + mm + ':' + ss + '</div>' +
        '</div>' +
        '<div class="admin-stat-box">' +
          '<div class="admin-stat-label">Total Virtual Stake</div>' +
          '<div class="admin-stat-val">' + totalRoundStake.toLocaleString('en-IN') + ' Coins</div>' +
        '</div>' +
        '<div class="admin-stat-box">' +
          '<div class="admin-stat-label">Period ID</div>' +
          '<div class="admin-stat-val" id="admin-live-period">' + C.esc(info.period) + '</div>' +
        '</div>' +
      '</div>' +

      '<div class="admin-card">' +
        '<div class="admin-card-title">' +
          '<span>Number Distribution (' + C.esc(info.label) + ')</span>' +
          '<span class="badge badge-blue">Fair Random RNG Active (Unrigged)</span>' +
        '</div>' +
        '<p class="text-sm muted" style="text-align:center;">Round results are generated automatically at 00:00 using browser crypto RNG (read-only live monitor).</p>' +
        '<div class="admin-rings-grid">' + ringsHtml + '</div>' +
      '</div>' +

      '<div class="admin-card">' +
        '<div class="admin-card-title">Round Pick Summary</div>' +
        (summaryRows.length === 0
          ? '<p class="text-sm muted">No active picks in this round yet. Place a virtual pick in Customer Panel to see live stats here.</p>'
          : '<div class="table-wrap"><table>' +
              '<thead><tr><th>Result / Pick</th><th>Virtual Stake</th><th>No. of Users</th><th>Est. Payout</th></tr></thead>' +
              '<tbody>' +
                summaryRows.map(function (row) {
                  return '<tr>' +
                    '<td><strong>' + C.esc(row.label) + '</strong></td>' +
                    '<td>' + row.totalCoins.toLocaleString('en-IN') + ' Coins</td>' +
                    '<td>' + Object.keys(row.users).length + '</td>' +
                    '<td>' + row.estPayout.toLocaleString('en-IN') + ' Coins</td>' +
                  '</tr>';
                }).join('') +
              '</tbody>' +
            '</table></div>') +
      '</div>' +

      '<div class="admin-card">' +
        '<div class="admin-card-title">' +
          '<span>Live Virtual Picks <span class="text-sm muted">(Showing ' + liveBets.length + ' entries)</span></span>' +
          '<button class="btn btn-primary btn-sm" data-admin-test-pick="' + C.esc(info.mode) + '">+ Place Demo Test Pick</button>' +
        '</div>' +
        (liveBets.length === 0
          ? '<p class="text-sm muted">No live entries for period ' + C.esc(info.period) + '.</p>'
          : '<div class="table-wrap"><table>' +
              '<thead><tr><th>User ID</th><th>Value</th><th>Amount</th><th>Account</th><th>Balance</th></tr></thead>' +
              '<tbody>' +
                liveBets.map(function (b) {
                  var u = Store.getUserById(state, b.userId);
                  return '<tr>' +
                    '<td><code>' + C.esc(b.userId.slice(-8)) + '</code></td>' +
                    '<td><strong>' + C.esc(b.pickType === 'number' ? ('Num ' + b.pickValue) : b.pickValue.toUpperCase()) + '</strong></td>' +
                    '<td>' + Number(b.amount).toLocaleString('en-IN') + '</td>' +
                    '<td>' + C.esc(b.userPhone) + '</td>' +
                    '<td>' + (u ? Number(u.balance).toLocaleString('en-IN') : '-') + '</td>' +
                  '</tr>';
                }).join('') +
              '</tbody>' +
            '</table></div>') +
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
      '<div class="admin-card">' +
        '<div class="toolbar">' +
          '<div class="admin-card-title" style="margin-bottom:0;">Manage Users & Virtual Balances (' + filtered.length + ')</div>' +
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
      '<div class="admin-card">' +
        '<div class="admin-card-title">Virtual Top-Up Requests (' + state.topupRequests.length + ')</div>' +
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

  function renderLedgerTab(state) {
    var C = global.PrismApp.Customer;
    var Store = global.PrismApp.Store;
    var rows = state.transactions.slice(0, 60);
    return (
      '<div class="admin-card">' +
        '<div class="admin-card-title">Virtual Coin Ledger (' + rows.length + ')</div>' +
        '<div class="table-wrap"><table>' +
          '<thead><tr><th>User</th><th>Type</th><th>Amount</th><th>Balance After</th><th>Note</th><th>Time</th></tr></thead>' +
          '<tbody>' +
            rows.map(function (t) {
              var u = Store.getUserById(state, t.userId);
              var sign = t.amount >= 0 ? '+' : '';
              var color = t.amount >= 0 ? '#16a34a' : '#dc2626';
              return '<tr>' +
                '<td>' + C.esc(u ? u.name : t.userId) + '</td>' +
                '<td><span class="badge badge-blue">' + C.esc(t.type) + '</span></td>' +
                '<td style="color:' + color + ';font-weight:700;">' + sign + C.esc(t.amount) + '</td>' +
                '<td>' + Number(t.balanceAfter).toLocaleString('en-IN') + '</td>' +
                '<td>' + C.esc(t.note) + '</td>' +
                '<td>' + C.formatTime(t.createdAt) + '</td>' +
              '</tr>';
            }).join('') +
          '</tbody>' +
        '</table></div>' +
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
        '<div class="admin-card">' +
          '<div class="toolbar">' +
            '<div class="admin-card-title" style="margin-bottom:0;">Settled Fair-RNG Rounds</div>' +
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

        '<div class="admin-card">' +
          '<div class="admin-card-title">Prediction Logs (All Users)</div>' +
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
        '<div class="admin-card">' +
          '<div class="admin-card-title">Demo Platform Settings</div>' +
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

        '<div class="admin-card">' +
          '<div class="admin-card-title">Referral Overview</div>' +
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
    var pendingCount = state.topupRequests.filter(function (r) { return r.status === 'pending'; }).length;

    var activeKey = 'overview';
    var pageTitle = 'Dashboard Overview';
    var content = '';

    if (path === '/admin/arena/30s') {
      activeKey = 'arena-30s';
      pageTitle = 'Arena Monitor — 30 Sec Fast';
      content = renderArenaMonitorTab(state, '30s');
    } else if (path === '/admin/arena/1m') {
      activeKey = 'arena-1m';
      pageTitle = 'Arena Monitor — 1 Min Classic';
      content = renderArenaMonitorTab(state, '1m');
    } else if (path === '/admin/arena/3m') {
      activeKey = 'arena-3m';
      pageTitle = 'Arena Monitor — 3 Min Pro';
      content = renderArenaMonitorTab(state, '3m');
    } else if (path === '/admin/users') {
      activeKey = 'users';
      pageTitle = 'Manage Users & Virtual Coins';
      content = renderUsersTab(state);
    } else if (path === '/admin/topups') {
      activeKey = 'topups';
      pageTitle = 'Virtual Top-Up Requests';
      content = renderTopupsTab(state);
    } else if (path === '/admin/ledger') {
      activeKey = 'ledger';
      pageTitle = 'Virtual Coin Ledger';
      content = renderLedgerTab(state);
    } else if (path === '/admin/rounds') {
      activeKey = 'rounds';
      pageTitle = 'Rounds & Prediction Logs';
      content = renderRoundsTab(state);
    } else if (path === '/admin/settings') {
      activeKey = 'settings';
      pageTitle = 'Referrals & Demo Settings';
      content = renderSettingsTab(state);
    } else {
      content = renderOverviewTab(state);
    }

    var navGroups = [
      {
        title: 'Main',
        items: [
          { key: 'overview', hash: '#/admin', label: 'Dashboard' }
        ]
      },
      {
        title: 'Arena Monitor (Fair RNG)',
        items: [
          { key: 'arena-30s', hash: '#/admin/arena/30s', label: 'Arena 30 sec' },
          { key: 'arena-1m', hash: '#/admin/arena/1m', label: 'Arena 1 min' },
          { key: 'arena-3m', hash: '#/admin/arena/3m', label: 'Arena 3 min' }
        ]
      },
      {
        title: 'Virtual Finance',
        items: [
          { key: 'topups', hash: '#/admin/topups', label: 'Top-Up Requests', count: pendingCount },
          { key: 'ledger', hash: '#/admin/ledger', label: 'Virtual Ledger' }
        ]
      },
      {
        title: 'Users & System',
        items: [
          { key: 'users', hash: '#/admin/users', label: 'Manage Users' },
          { key: 'rounds', hash: '#/admin/rounds', label: 'Rounds & Logs' },
          { key: 'settings', hash: '#/admin/settings', label: 'Referrals & Settings' }
        ]
      }
    ];

    var sidebarHtml =
      '<aside class="admin-sidebar">' +
        '<div class="admin-side-brand">' +
          '<div class="admin-side-badge">P</div>' +
          '<span>PRISM ADMIN</span>' +
        '</div>' +
        navGroups.map(function (grp) {
          return (
            '<div>' +
              '<div class="admin-nav-group-label">' + C.esc(grp.title) + '</div>' +
              '<div class="admin-nav-list">' +
                grp.items.map(function (it) {
                  return (
                    '<button class="admin-nav-item ' + (activeKey === it.key ? 'active' : '') + '" data-nav="' + it.hash + '">' +
                      '<span>' + C.esc(it.label) + '</span>' +
                      (it.count ? '<span class="admin-nav-count">' + it.count + '</span>' : '') +
                    '</button>'
                  );
                }).join('') +
              '</div>' +
            '</div>'
          );
        }).join('') +
      '</aside>';

    return (
      '<div class="admin-light-root">' +
        '<div class="admin-demo-bar">EDUCATIONAL DEMO ADMIN PANEL • FAIR RNG ONLY • VIRTUAL DEMO COINS</div>' +
        '<div class="admin-layout">' +
          sidebarHtml +
          '<div class="admin-content-wrap">' +
            '<header class="admin-topbar">' +
              '<div class="admin-topbar-title">' + C.esc(pageTitle) + '</div>' +
              '<div class="btn-row">' +
                '<button class="btn btn-ghost btn-sm" data-nav="#/home">Customer Panel</button>' +
                '<button class="btn btn-danger btn-sm" data-action="admin-logout">Logout</button>' +
              '</div>' +
            '</header>' +
            '<main class="admin-main">' + content + '</main>' +
          '</div>' +
        '</div>' +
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
