(function (global) {
  'use strict';

  var lastPeriodByMode = {};
  var tickTimer = null;
  var slideTickCount = 0;

  function showToast(message, type) {
    var container = document.getElementById('toast-container');
    if (!container) return;
    var el = document.createElement('div');
    el.className = 'toast ' + (type || '');
    el.textContent = message;
    container.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3400);
  }

  function parseRoute() {
    var searchStr = (global.location.search || '').replace(/^\?/, '');
    var defaultHash = searchStr.indexOf('invitationCode=') !== -1 ? '#/register' : '#/home';
    var rawHash = global.location.hash || defaultHash;
    var cleaned = rawHash.charAt(0) === '#' ? rawHash.slice(1) : rawHash;
    var parts = cleaned.split('?');
    var path = parts[0] || '/home';
    if (path.charAt(0) !== '/') path = '/' + path;

    var params = {};
    var queryStr = parts[1] || '';
    [searchStr, queryStr].forEach(function (qs) {
      if (!qs) return;
      qs.split('&').forEach(function (pair) {
        if (!pair) return;
        var kv = pair.split('=');
        var k = decodeURIComponent(kv[0] || '');
        var v = decodeURIComponent(kv.slice(1).join('=') || '');
        if (k) params[k] = v;
      });
    });

    return { path: path, params: params };
  }

  function closeModal() {
    var root = document.getElementById('modal-root');
    if (!root) return;
    root.classList.remove('open');
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = '';
  }

  function openInfoModal(title, htmlBody) {
    var C = global.PrismApp.Customer;
    var root = document.getElementById('modal-root');
    root.innerHTML =
      '<div class="modal-box">' +
        '<div class="card-title">' +
          '<span>' + C.esc(title) + '</span>' +
          '<button class="pill-btn" data-action="close-modal">✕</button>' +
        '</div>' +
        '<div class="text-sm" style="color:#cbd5e1;line-height:1.55;">' + htmlBody + '</div>' +
        '<button class="btn btn-primary btn-block mt-12" data-action="close-modal">Got It</button>' +
      '</div>';
    root.classList.add('open');
    root.setAttribute('aria-hidden', 'false');
  }

  function openBetModal(pickType, pickValue) {
    var Store = global.PrismApp.Store;
    var Engine = global.PrismApp.Engine;
    var C = global.PrismApp.Customer;
    var state = Store.loadState();
    var user = Store.getUserById(state, state.session.customerId);
    if (!user) return;

    var mode = C.getActiveMode();
    var info = Engine.getModeInfo(mode);
    if (info.locked) {
      showToast('Round is locked for final 5 seconds. Wait for next round.', 'error');
      return;
    }

    var selectedBase = 50;
    var selectedMult = 1;

    var root = document.getElementById('modal-root');
    root.innerHTML =
      '<div class="modal-box">' +
        '<div class="card-title">' +
          '<span>Virtual Pick: ' + C.esc(pickType.toUpperCase()) + ' • ' + C.esc(String(pickValue).toUpperCase()) + '</span>' +
          '<button class="pill-btn" data-action="close-modal">✕</button>' +
        '</div>' +
        '<div class="text-sm muted">Round: <code>' + C.esc(info.period) + '</code> (' + C.esc(info.mode) + ') • Balance: <strong>' + C.formatCoins(user.balance) + '</strong></div>' +
        '<div class="mt-12 text-sm muted">Base Virtual Coins</div>' +
        '<div class="chip-grid" id="bet-base-chips">' +
          [10, 50, 100, 500, 1000].map(function (amt) {
            return '<button type="button" class="chip ' + (amt === selectedBase ? 'selected' : '') + '" data-base-amt="' + amt + '">' + amt + '</button>';
          }).join('') +
        '</div>' +
        '<div class="text-sm muted">Multiplier</div>' +
        '<div class="chip-grid" id="bet-mult-chips">' +
          [1, 2, 5, 10].map(function (m) {
            return '<button type="button" class="chip ' + (m === selectedMult ? 'selected' : '') + '" data-mult="' + m + '">x' + m + '</button>';
          }).join('') +
        '</div>' +
        '<div class="form-group">' +
          '<label class="form-label">Total Stake (Virtual Coins)</label>' +
          '<input class="input" id="bet-total-input" type="number" min="10" value="' + (selectedBase * selectedMult) + '" />' +
        '</div>' +
        '<div class="btn-row">' +
          '<button class="btn btn-ghost" style="flex:1;" data-action="close-modal">Cancel</button>' +
          '<button class="btn btn-primary" style="flex:2;" id="confirm-bet-btn">Confirm Virtual Pick</button>' +
        '</div>' +
      '</div>';

    root.classList.add('open');
    root.setAttribute('aria-hidden', 'false');

    function syncTotal() {
      var input = document.getElementById('bet-total-input');
      if (input) input.value = String(selectedBase * selectedMult);
    }

    root.querySelectorAll('[data-base-amt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectedBase = Number(btn.getAttribute('data-base-amt'));
        root.querySelectorAll('[data-base-amt]').forEach(function (b) { b.classList.remove('selected'); });
        btn.classList.add('selected');
        syncTotal();
      });
    });

    root.querySelectorAll('[data-mult]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectedMult = Number(btn.getAttribute('data-mult'));
        root.querySelectorAll('[data-mult]').forEach(function (b) { b.classList.remove('selected'); });
        btn.classList.add('selected');
        syncTotal();
      });
    });

    document.getElementById('confirm-bet-btn').addEventListener('click', function () {
      var stake = Number(document.getElementById('bet-total-input').value);
      var res = Engine.placePrediction(user.id, mode, pickType, pickValue, stake);
      if (!res.ok) {
        showToast(res.error, 'error');
        return;
      }
      closeModal();
      showToast('Virtual prediction placed (' + stake + ' coins).', 'success');
      renderApp();
    });
  }

  function openAdjustModal(userId) {
    var Store = global.PrismApp.Store;
    var C = global.PrismApp.Customer;
    var state = Store.loadState();
    var user = Store.getUserById(state, userId);
    if (!user) return;

    var root = document.getElementById('modal-root');
    root.innerHTML =
      '<div class="modal-box">' +
        '<div class="card-title">' +
          '<span>Adjust Virtual Coins — ' + C.esc(user.name) + '</span>' +
          '<button class="pill-btn" data-action="close-modal">✕</button>' +
        '</div>' +
        '<div class="text-sm muted">Current Balance: <strong>' + C.formatCoins(user.balance) + '</strong></div>' +
        '<form id="admin-adjust-form" class="mt-12">' +
          '<div class="form-group">' +
            '<label class="form-label">Amount (+ to Credit, - to Debit)</label>' +
            '<input class="input" name="delta" type="number" value="500" required />' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label">Reason / Ledger Note</label>' +
            '<input class="input" name="reason" type="text" placeholder="e.g. Demo test credit" />' +
          '</div>' +
          '<div class="btn-row">' +
            '<button class="btn btn-ghost" type="button" style="flex:1;" data-action="close-modal">Cancel</button>' +
            '<button class="btn btn-primary" type="submit" style="flex:2;">Apply Adjustment</button>' +
          '</div>' +
        '</form>' +
      '</div>';

    root.classList.add('open');
    root.setAttribute('aria-hidden', 'false');

    document.getElementById('admin-adjust-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      var res = Store.adminAdjustBalance(user.id, fd.get('delta'), fd.get('reason'));
      if (!res.ok) {
        showToast(res.error, 'error');
        return;
      }
      closeModal();
      showToast('Updated virtual balance for ' + user.name + '.', 'success');
      renderApp();
    });
  }

  function openAdminTestPickModal(modeKey) {
    var Store = global.PrismApp.Store;
    var Engine = global.PrismApp.Engine;
    var C = global.PrismApp.Customer;
    var state = Store.loadState();
    if (!state.users.length) {
      showToast('No demo users found.', 'error');
      return;
    }

    var root = document.getElementById('modal-root');
    root.innerHTML =
      '<div class="modal-box" style="background:#fff;color:#0f172a;border-color:#cbd5e1;">' +
        '<div class="card-title">' +
          '<span>Place Demo Test Pick (' + C.esc(modeKey) + ')</span>' +
          '<button class="pill-btn" data-action="close-modal">✕</button>' +
        '</div>' +
        '<form id="admin-test-pick-form">' +
          '<div class="form-group">' +
            '<label class="form-label" style="color:#475569;">Demo User</label>' +
            '<select class="input" name="userId" style="background:#f8fafc;color:#0f172a;border-color:#cbd5e1;">' +
              state.users.map(function (u) {
                return '<option value="' + C.esc(u.id) + '">' + C.esc(u.name) + ' (' + Number(u.balance).toLocaleString('en-IN') + ' Coins)</option>';
              }).join('') +
            '</select>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label" style="color:#475569;">Pick Type & Value</label>' +
            '<select class="input" name="pick" style="background:#f8fafc;color:#0f172a;border-color:#cbd5e1;">' +
              '<option value="color:green">Color: Green</option>' +
              '<option value="color:red">Color: Red</option>' +
              '<option value="color:violet">Color: Violet</option>' +
              '<option value="size:big">Size: Big (5–9)</option>' +
              '<option value="size:small">Size: Small (0–4)</option>' +
              '<option value="number:0">Number: 0</option>' +
              '<option value="number:1">Number: 1</option>' +
              '<option value="number:2">Number: 2</option>' +
              '<option value="number:3">Number: 3</option>' +
              '<option value="number:4">Number: 4</option>' +
              '<option value="number:5">Number: 5</option>' +
              '<option value="number:6">Number: 6</option>' +
              '<option value="number:7">Number: 7</option>' +
              '<option value="number:8">Number: 8</option>' +
              '<option value="number:9">Number: 9</option>' +
            '</select>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label" style="color:#475569;">Virtual Coins</label>' +
            '<input class="input" name="amount" type="number" min="10" value="100" style="background:#f8fafc;color:#0f172a;border-color:#cbd5e1;" required />' +
          '</div>' +
          '<div class="btn-row">' +
            '<button class="btn btn-ghost" type="button" style="flex:1;background:#f1f5f9;color:#1e293b;" data-action="close-modal">Cancel</button>' +
            '<button class="btn btn-primary" type="submit" style="flex:2;background:#6366f1;color:#fff;">Place Demo Pick</button>' +
          '</div>' +
        '</form>' +
      '</div>';

    root.classList.add('open');
    root.setAttribute('aria-hidden', 'false');

    document.getElementById('admin-test-pick-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      var parts = String(fd.get('pick')).split(':');
      var res = Engine.placePrediction(fd.get('userId'), modeKey, parts[0], parts[1], Number(fd.get('amount')));
      if (!res.ok) {
        showToast(res.error, 'error');
        return;
      }
      closeModal();
      showToast('Demo test pick placed in ' + modeKey + ' round!', 'success');
      renderApp();
    });
  }

  function renderApp() {
    var Store = global.PrismApp.Store;
    var Engine = global.PrismApp.Engine;
    Engine.settleDueRounds();

    var state = Store.loadState();
    var routeInfo = parseRoute();
    var appEl = document.getElementById('app');

    var activeId = document.activeElement && document.activeElement.id;
    var selStart = activeId === 'admin-user-search' ? document.activeElement.selectionStart : null;

    if (routeInfo.path.indexOf('/admin') === 0) {
      appEl.innerHTML = global.PrismApp.Admin.renderAdminShell(state, routeInfo);
    } else {
      appEl.innerHTML = global.PrismApp.Customer.renderCustomerShell(state, routeInfo);
    }

    if (activeId === 'admin-user-search') {
      var input = document.getElementById('admin-user-search');
      if (input) {
        input.focus();
        if (typeof selStart === 'number') {
          input.setSelectionRange(selStart, selStart);
        }
      }
    }
  }

  function handleTick() {
    var Engine = global.PrismApp.Engine;
    var C = global.PrismApp.Customer;
    var needsRerender = false;

    Object.keys(Engine.MODES).forEach(function (modeKey) {
      var info = Engine.getModeInfo(modeKey);
      var prev = lastPeriodByMode[modeKey];
      if (prev && prev !== info.period) {
        var settled = Engine.recordCurrentElapsedRound(modeKey, prev);
        settled.forEach(function (bet) {
          if (bet.status === 'won') {
            showToast('Round #' + bet.period.slice(-4) + ' Won! +' + bet.payout + ' Virtual Coins', 'success');
          } else {
            showToast('Round #' + bet.period.slice(-4) + ' settled (Result ' + bet.resultNumber + ').', '');
          }
        });
        needsRerender = true;
      }
      lastPeriodByMode[modeKey] = info.period;
    });

    // Auto-rotate lobby banner every 5s when on home
    slideTickCount += 1;
    var routeInfo = parseRoute();
    if (slideTickCount % 5 === 0 && (routeInfo.path === '/' || routeInfo.path === '/home')) {
      C.setActiveSlide(C.getActiveSlide() + 1);
      needsRerender = true;
    }

    if (needsRerender) {
      renderApp();
      return;
    }

    // Update live lobby mini timers
    ['30s', '1m', '3m'].forEach(function (m) {
      var el = document.getElementById('lobby-t-' + m);
      if (el) {
        el.textContent = Engine.getModeInfo(m).remaining + 's left';
      }
    });

    // Update live Admin Arena Monitor timer
    var adminTimerEl = document.getElementById('admin-live-timer');
    var adminPeriodEl = document.getElementById('admin-live-period');
    if (adminTimerEl && adminPeriodEl) {
      var adminMode = '30s';
      if (routeInfo.path === '/admin/arena/1m') adminMode = '1m';
      else if (routeInfo.path === '/admin/arena/3m') adminMode = '3m';
      var aInfo = Engine.getModeInfo(adminMode);
      var aMm = String(Math.floor(aInfo.remaining / 60)).padStart(2, '0');
      var aSs = String(aInfo.remaining % 60).padStart(2, '0');
      adminTimerEl.textContent = aMm + ':' + aSs;
      adminPeriodEl.textContent = aInfo.period;
    }

    // Update live timer digits smoothly in-place on Customer Game view
    var countdownEl = document.getElementById('live-countdown');
    var periodEl = document.getElementById('live-period');
    var boardEl = document.getElementById('pick-board');
    if (countdownEl && periodEl) {
      var info = Engine.getModeInfo(C.getActiveMode());
      var mm = String(Math.floor(info.remaining / 60)).padStart(2, '0');
      var ss = String(info.remaining % 60).padStart(2, '0');
      periodEl.textContent = info.period;
      var cls = 'digit-chip ' + (info.locked ? 'locked' : '');
      countdownEl.innerHTML =
        '<span class="' + cls + '">' + mm[0] + '</span>' +
        '<span class="' + cls + '">' + mm[1] + '</span>' +
        '<span>:</span>' +
        '<span class="' + cls + '">' + ss[0] + '</span>' +
        '<span class="' + cls + '">' + ss[1] + '</span>';
      if (boardEl) {
        boardEl.classList.toggle('disabled-overlay', info.locked);
      }
    }
  }

  function bindGlobalEvents() {
    document.addEventListener('click', function (e) {
      var navBtn = e.target.closest('[data-nav]');
      if (navBtn) {
        global.location.hash = navBtn.getAttribute('data-nav');
        return;
      }

      var slideBtn = e.target.closest('[data-slide]');
      if (slideBtn) {
        global.PrismApp.Customer.setActiveSlide(Number(slideBtn.getAttribute('data-slide')));
        renderApp();
        return;
      }

      var catBtn = e.target.closest('[data-cat]');
      if (catBtn) {
        var catId = catBtn.getAttribute('data-cat');
        var catMode = catBtn.getAttribute('data-cat-mode') || '30s';
        global.PrismApp.Customer.setActiveCategory(catId);
        global.PrismApp.Customer.setActiveMode(catMode);
        global.location.hash = '#/game';
        return;
      }

      var launchBtn = e.target.closest('[data-launch-mode]');
      if (launchBtn) {
        global.PrismApp.Customer.setActiveMode(launchBtn.getAttribute('data-launch-mode'));
        global.location.hash = '#/game';
        return;
      }

      var modeBtn = e.target.closest('[data-mode]');
      if (modeBtn) {
        global.PrismApp.Customer.setActiveMode(modeBtn.getAttribute('data-mode'));
        renderApp();
        return;
      }

      var pickBtn = e.target.closest('[data-pick-type]');
      if (pickBtn) {
        openBetModal(pickBtn.getAttribute('data-pick-type'), pickBtn.getAttribute('data-pick-value'));
        return;
      }

      var filterBtn = e.target.closest('[data-history-filter]');
      if (filterBtn) {
        global.PrismApp.Customer.setHistoryFilter(filterBtn.getAttribute('data-history-filter'));
        renderApp();
        return;
      }

      var roundFilterBtn = e.target.closest('[data-round-filter]');
      if (roundFilterBtn) {
        global.PrismApp.Admin.setRoundModeFilter(roundFilterBtn.getAttribute('data-round-filter'));
        renderApp();
        return;
      }

      var adjustBtn = e.target.closest('[data-admin-adjust]');
      if (adjustBtn) {
        openAdjustModal(adjustBtn.getAttribute('data-admin-adjust'));
        return;
      }

      var testPickBtn = e.target.closest('[data-admin-test-pick]');
      if (testPickBtn) {
        openAdminTestPickModal(testPickBtn.getAttribute('data-admin-test-pick'));
        return;
      }

      var eyeBtn = e.target.closest('[data-toggle-pass]');
      if (eyeBtn) {
        var targetInput = document.getElementById(eyeBtn.getAttribute('data-toggle-pass'));
        if (targetInput) {
          targetInput.type = targetInput.type === 'password' ? 'text' : 'password';
        }
        return;
      }

      var toggleBtn = e.target.closest('[data-admin-toggle]');
      if (toggleBtn) {
        var tRes = global.PrismApp.Store.adminToggleUserStatus(toggleBtn.getAttribute('data-admin-toggle'));
        if (tRes.ok) showToast('User status set to ' + tRes.user.status + '.', 'success');
        renderApp();
        return;
      }

      var reviewBtn = e.target.closest('[data-review-id]');
      if (reviewBtn) {
        var rRes = global.PrismApp.Store.adminReviewTopup(
          reviewBtn.getAttribute('data-review-id'),
          reviewBtn.getAttribute('data-review-action')
        );
        if (rRes.ok) showToast('Top-up request ' + rRes.request.status + '.', 'success');
        else showToast(rRes.error, 'error');
        renderApp();
        return;
      }

      var actionBtn = e.target.closest('[data-action]');
      if (!actionBtn) {
        if (e.target.id === 'modal-root') closeModal();
        return;
      }

      var action = actionBtn.getAttribute('data-action');
      var Store = global.PrismApp.Store;
      var state = Store.loadState();

      if (action === 'close-modal') {
        closeModal();
      } else if (action === 'open-detail') {
        openInfoModal(
          'PrismPlay Demo — Rules & Fair RNG',
          '<p>1. <strong>Virtual Coins Only:</strong> All balances and payouts are 100% simulated demo points with zero monetary value.</p>' +
          '<p class="mt-8">2. <strong>Fair RNG:</strong> Round numbers (0–9) are generated using browser <code>crypto.getRandomValues</code>.</p>' +
          '<p class="mt-8">3. <strong>Multipliers:</strong> Green/Red = 2x (1.5x on 0 or 5), Violet = 4.5x, Big/Small = 2x, Exact Number = 9x.</p>'
        );
      } else if (action === 'open-wheel') {
        if (!state.session.customerId) {
          showToast('Log in first to claim your Daily Spin bonus!', '');
          global.location.hash = '#/login';
          return;
        }
        var spinRes = Store.claimDailyCoins(state.session.customerId);
        if (spinRes.ok) {
          openInfoModal('Wheel of Bonus', '<p>Congrats! You won <strong>+' + spinRes.amount + ' Virtual Demo Coins</strong> for today!</p>');
          renderApp();
        } else {
          openInfoModal('Wheel of Bonus', '<p>' + spinRes.error + ' Come back tomorrow or request a demo top-up in Wallet.</p>');
        }
      } else if (action === 'open-vip') {
        openInfoModal(
          'VIP Demo Privileges',
          '<p>Track your simulated demo milestones:</p>' +
          '<p class="mt-8">• <strong>Bronze:</strong> Sign up (+1,000 Virtual Coins)</p>' +
          '<p class="mt-8">• <strong>Silver:</strong> Invite 2 demo friends (+250 Coins each)</p>' +
          '<p class="mt-8">• <strong>Gold:</strong> Daily login check-in (+500 Coins/day)</p>'
        );
      } else if (action === 'fill-demo-customer') {
        var p = document.getElementById('login-phone');
        var pw = document.getElementById('login-pass');
        if (p) p.value = '9876543210';
        if (pw) pw.value = 'demo123';
      } else if (action === 'fill-demo-admin') {
        var au = document.getElementById('admin-user');
        var ap = document.getElementById('admin-pass');
        if (au) au.value = 'admin';
        if (ap) ap.value = 'admin123';
      } else if (action === 'customer-logout') {
        Store.logoutCustomer();
        global.location.hash = '#/home';
        renderApp();
      } else if (action === 'admin-logout') {
        Store.logoutAdmin();
        renderApp();
      } else if (action === 'claim-daily') {
        var res = Store.claimDailyCoins(state.session.customerId);
        if (res.ok) showToast('Claimed +' + res.amount + ' virtual coins!', 'success');
        else showToast(res.error, 'error');
        renderApp();
      } else if (action === 'copy-referral') {
        var inp = document.getElementById('referral-link-input');
        if (inp) {
          inp.select();
          try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(inp.value);
            } else {
              document.execCommand('copy');
            }
            showToast('Referral link copied!', 'success');
          } catch (err) {
            showToast('Copy from the box above.', '');
          }
        }
      } else if (action === 'reset-demo') {
        Store.resetDemoData();
        showToast('Demo data reset to clean seed state.', 'success');
        renderApp();
      }
    });

    document.addEventListener('submit', function (e) {
      var Store = global.PrismApp.Store;
      var form = e.target;

      if (form.id === 'customer-register-form') {
        e.preventDefault();
        var fd = new FormData(form);
        if (fd.get('password') !== fd.get('confirmPassword')) {
          showToast('Password and Confirm password do not match.', 'error');
          return;
        }
        var res = Store.registerCustomer({
          name: fd.get('name'),
          phone: fd.get('phone'),
          password: fd.get('password'),
          invitationCode: fd.get('invitationCode')
        });
        if (!res.ok) {
          showToast(res.error, 'error');
          return;
        }
        showToast('Demo account created! Welcome bonus credited.', 'success');
        global.location.hash = '#/home';
        renderApp();
      } else if (form.id === 'customer-login-form') {
        e.preventDefault();
        var fdL = new FormData(form);
        var resL = Store.loginCustomer(fdL.get('phone'), fdL.get('password'));
        if (!resL.ok) {
          showToast(resL.error, 'error');
          return;
        }
        showToast('Welcome back, ' + resL.user.name + '!', 'success');
        global.location.hash = '#/home';
        renderApp();
      } else if (form.id === 'topup-request-form') {
        e.preventDefault();
        var state = Store.loadState();
        var fdT = new FormData(form);
        var resT = Store.submitTopupRequest(state.session.customerId, fdT.get('amount'), fdT.get('note'));
        if (!resT.ok) {
          showToast(resT.error, 'error');
          return;
        }
        showToast('Top-up request sent to Admin Panel!', 'success');
        renderApp();
      } else if (form.id === 'admin-login-form') {
        e.preventDefault();
        var fdA = new FormData(form);
        var resA = Store.loginAdmin(fdA.get('username'), fdA.get('password'));
        if (!resA.ok) {
          showToast(resA.error, 'error');
          return;
        }
        showToast('Admin Panel unlocked.', 'success');
        renderApp();
      } else if (form.id === 'admin-settings-form') {
        e.preventDefault();
        var fdS = new FormData(form);
        Store.adminUpdateSettings({
          brandName: fdS.get('brandName'),
          welcomeBonus: fdS.get('welcomeBonus'),
          referralBonus: fdS.get('referralBonus'),
          dailyClaimAmount: fdS.get('dailyClaimAmount')
        });
        showToast('Platform demo settings saved.', 'success');
        renderApp();
      }
    });

    document.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'admin-user-search') {
        global.PrismApp.Admin.setUserSearch(e.target.value);
        renderApp();
      }
    });

    global.addEventListener('hashchange', renderApp);
    global.addEventListener('storage', function (e) {
      if (e.key === global.PrismApp.Store.STORAGE_KEY) {
        renderApp();
      }
    });
  }

  function init() {
    var Engine = global.PrismApp.Engine;
    Object.keys(Engine.MODES).forEach(function (m) {
      lastPeriodByMode[m] = Engine.getModeInfo(m).period;
    });
    bindGlobalEvents();
    renderApp();
    if (tickTimer) clearInterval(tickTimer);
    tickTimer = setInterval(handleTick, 1000);
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
