(function (global) {
  'use strict';

  var lastPeriodByMode = {};
  var tickTimer = null;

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
    var rawHash = global.location.hash || '#/register';
    var cleaned = rawHash.charAt(0) === '#' ? rawHash.slice(1) : rawHash;
    var parts = cleaned.split('?');
    var path = parts[0] || '/register';
    if (path.charAt(0) !== '/') path = '/' + path;

    var params = {};
    var queryStr = parts[1] || '';
    var searchStr = (global.location.search || '').replace(/^\?/, '');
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

  function renderApp() {
    var Store = global.PrismApp.Store;
    var Engine = global.PrismApp.Engine;
    Engine.settleDueRounds();

    var state = Store.loadState();
    var routeInfo = parseRoute();
    var appEl = document.getElementById('app');

    // Keep track of search input focus if currently in admin users view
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

    if (needsRerender) {
      renderApp();
      return;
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
        global.location.hash = '#/login';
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
