(function (global) {
  'use strict';

  var STORAGE_KEY = 'prismplay_demo_v1';

  function nowIso() {
    return new Date().toISOString();
  }

  function makeId(prefix) {
    return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function generateInviteCode() {
    var digits = '';
    for (var i = 0; i < 12; i++) {
      digits += Math.floor(Math.random() * 10);
    }
    return digits;
  }

  function buildSeedData() {
    var t1 = new Date(Date.now() - 3600 * 1000 * 5).toISOString();
    var t2 = new Date(Date.now() - 3600 * 1000 * 3).toISOString();
    var t3 = new Date(Date.now() - 3600 * 1000 * 1).toISOString();

    var users = [
      {
        id: 'usr_demo_1',
        phone: '9876543210',
        name: 'Aarav Demo',
        password: 'demo123',
        inviteCode: '138688624934',
        referredBy: null,
        balance: 2450,
        totalWon: 1650,
        totalWagered: 1200,
        status: 'active',
        lastDailyClaim: null,
        createdAt: t1
      },
      {
        id: 'usr_demo_2',
        phone: '9811223344',
        name: 'Priya Tester',
        password: 'demo123',
        inviteCode: '459012348761',
        referredBy: '138688624934',
        balance: 1320,
        totalWon: 520,
        totalWagered: 400,
        status: 'active',
        lastDailyClaim: null,
        createdAt: t2
      },
      {
        id: 'usr_demo_3',
        phone: '9700112233',
        name: 'Rohan Guest',
        password: 'demo123',
        inviteCode: '778899112233',
        referredBy: '138688624934',
        balance: 850,
        totalWon: 150,
        totalWagered: 300,
        status: 'active',
        lastDailyClaim: null,
        createdAt: t3
      }
    ];

    var rounds = [
      { period: '20261212101', mode: '30s', number: 7, colors: ['green'], size: 'big', settledAt: t1 },
      { period: '20261212102', mode: '30s', number: 2, colors: ['red'], size: 'small', settledAt: t1 },
      { period: '20261212103', mode: '30s', number: 5, colors: ['green', 'violet'], size: 'big', settledAt: t2 },
      { period: '20261212104', mode: '30s', number: 0, colors: ['red', 'violet'], size: 'small', settledAt: t2 },
      { period: '20261212105', mode: '30s', number: 9, colors: ['green'], size: 'big', settledAt: t3 },
      { period: '20261212106', mode: '30s', number: 4, colors: ['red'], size: 'small', settledAt: t3 },
      { period: '20261212201', mode: '1m', number: 3, colors: ['green'], size: 'small', settledAt: t2 },
      { period: '20261212202', mode: '1m', number: 8, colors: ['red'], size: 'big', settledAt: t3 },
      { period: '20261212301', mode: '3m', number: 1, colors: ['green'], size: 'small', settledAt: t3 }
    ];

    var bets = [
      {
        id: 'bet_seed_1',
        userId: 'usr_demo_1',
        userPhone: '9876543210',
        period: '20261212105',
        mode: '30s',
        pickType: 'color',
        pickValue: 'green',
        amount: 200,
        status: 'won',
        payout: 400,
        resultNumber: 9,
        createdAt: t3
      },
      {
        id: 'bet_seed_2',
        userId: 'usr_demo_1',
        userPhone: '9876543210',
        period: '20261212106',
        mode: '30s',
        pickType: 'size',
        pickValue: 'big',
        amount: 100,
        status: 'lost',
        payout: 0,
        resultNumber: 4,
        createdAt: t3
      },
      {
        id: 'bet_seed_3',
        userId: 'usr_demo_2',
        userPhone: '9811223344',
        period: '20261212202',
        mode: '1m',
        pickType: 'number',
        pickValue: '8',
        amount: 50,
        status: 'won',
        payout: 450,
        resultNumber: 8,
        createdAt: t3
      }
    ];

    var transactions = [
      {
        id: 'tx_seed_1',
        userId: 'usr_demo_1',
        type: 'bonus',
        amount: 1000,
        balanceAfter: 1000,
        note: 'Welcome Virtual Coin Bonus',
        createdAt: t1
      },
      {
        id: 'tx_seed_2',
        userId: 'usr_demo_1',
        type: 'win',
        amount: 400,
        balanceAfter: 2450,
        note: 'Won 30s Round #20261212105 (Green)',
        createdAt: t3
      },
      {
        id: 'tx_seed_3',
        userId: 'usr_demo_2',
        type: 'bonus',
        amount: 1000,
        balanceAfter: 1000,
        note: 'Welcome Bonus via Invite 138688624934',
        createdAt: t2
      }
    ];

    var topupRequests = [
      {
        id: 'req_seed_1',
        userId: 'usr_demo_3',
        userPhone: '9700112233',
        userName: 'Rohan Guest',
        amount: 1000,
        note: 'Need extra demo coins for testing 1m mode',
        status: 'pending',
        createdAt: t3,
        reviewedAt: null
      }
    ];

    return {
      version: 1,
      settings: {
        brandName: 'PrismPlay Demo',
        welcomeBonus: 1000,
        referralBonus: 250,
        dailyClaimAmount: 500
      },
      session: {
        customerId: null,
        adminLoggedIn: false
      },
      users: users,
      rounds: rounds,
      bets: bets,
      transactions: transactions,
      topupRequests: topupRequests
    };
  }

  function loadState() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        var seeded = buildSeedData();
        saveState(seeded);
        return seeded;
      }
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.users)) {
        var fresh = buildSeedData();
        saveState(fresh);
        return fresh;
      }
      return parsed;
    } catch (e) {
      return buildSeedData();
    }
  }

  function saveState(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota errors in restricted modes
    }
  }

  function resetDemoData() {
    var fresh = buildSeedData();
    saveState(fresh);
    return fresh;
  }

  function getUserById(state, userId) {
    return state.users.find(function (u) { return u.id === userId; }) || null;
  }

  function getUserByPhone(state, phone) {
    var clean = String(phone || '').trim();
    return state.users.find(function (u) { return u.phone === clean; }) || null;
  }

  function getUserByInviteCode(state, code) {
    var clean = String(code || '').trim();
    if (!clean) return null;
    return state.users.find(function (u) { return u.inviteCode === clean; }) || null;
  }

  function recordTransaction(state, user, type, amount, note) {
    state.transactions.unshift({
      id: makeId('tx'),
      userId: user.id,
      type: type,
      amount: amount,
      balanceAfter: user.balance,
      note: note,
      createdAt: nowIso()
    });
    if (state.transactions.length > 300) {
      state.transactions.length = 300;
    }
  }

  function registerCustomer(payload) {
    var state = loadState();
    var phone = String(payload.phone || '').trim();
    var name = String(payload.name || '').trim() || ('Player ' + phone.slice(-4));
    var password = String(payload.password || '');
    var inviteCodeInput = String(payload.invitationCode || '').trim();

    if (!/^\d{6,15}$/.test(phone)) {
      return { ok: false, error: 'Please enter a valid 6–15 digit phone/account number.' };
    }
    if (password.length < 4) {
      return { ok: false, error: 'Password must be at least 4 characters.' };
    }
    if (getUserByPhone(state, phone)) {
      return { ok: false, error: 'This phone/account number is already registered.' };
    }

    var inviter = inviteCodeInput ? getUserByInviteCode(state, inviteCodeInput) : null;
    var welcomeBonus = Number(state.settings.welcomeBonus || 1000);
    var refBonus = Number(state.settings.referralBonus || 250);

    var newCode = generateInviteCode();
    while (getUserByInviteCode(state, newCode)) {
      newCode = generateInviteCode();
    }

    var newUser = {
      id: makeId('usr'),
      phone: phone,
      name: name,
      password: password,
      inviteCode: newCode,
      referredBy: inviter ? inviter.inviteCode : (inviteCodeInput || null),
      balance: welcomeBonus,
      totalWon: 0,
      totalWagered: 0,
      status: 'active',
      lastDailyClaim: null,
      createdAt: nowIso()
    };

    state.users.unshift(newUser);
    recordTransaction(
      state,
      newUser,
      'bonus',
      welcomeBonus,
      inviter ? ('Welcome Bonus (Invited by ' + inviter.name + ')') : 'Welcome Virtual Coin Bonus'
    );

    if (inviter) {
      inviter.balance += refBonus;
      recordTransaction(
        state,
        inviter,
        'referral',
        refBonus,
        'Referral Bonus for inviting ' + newUser.name
      );
    }

    state.session.customerId = newUser.id;
    saveState(state);
    return { ok: true, user: newUser, inviter: inviter };
  }

  function loginCustomer(phone, password) {
    var state = loadState();
    var user = getUserByPhone(state, phone);
    if (!user || user.password !== String(password || '')) {
      return { ok: false, error: 'Invalid phone number or password.' };
    }
    if (user.status === 'suspended') {
      return { ok: false, error: 'This demo account is suspended by Admin.' };
    }
    state.session.customerId = user.id;
    saveState(state);
    return { ok: true, user: user };
  }

  function logoutCustomer() {
    var state = loadState();
    state.session.customerId = null;
    saveState(state);
  }

  function loginAdmin(username, password) {
    var u = String(username || '').trim().toLowerCase();
    var p = String(password || '');
    if ((u === 'admin' || u === '9999999999') && p === 'admin123') {
      var state = loadState();
      state.session.adminLoggedIn = true;
      saveState(state);
      return { ok: true };
    }
    return { ok: false, error: 'Invalid Admin credentials. Demo: admin / admin123' };
  }

  function logoutAdmin() {
    var state = loadState();
    state.session.adminLoggedIn = false;
    saveState(state);
  }

  function claimDailyCoins(userId) {
    var state = loadState();
    var user = getUserById(state, userId);
    if (!user) return { ok: false, error: 'User not found.' };

    var today = new Date().toISOString().slice(0, 10);
    if (user.lastDailyClaim === today) {
      return { ok: false, error: 'Daily virtual coins already claimed today.' };
    }

    var amount = Number(state.settings.dailyClaimAmount || 500);
    user.balance += amount;
    user.lastDailyClaim = today;
    recordTransaction(state, user, 'bonus', amount, 'Daily Demo Coins Claim');
    saveState(state);
    return { ok: true, amount: amount, balance: user.balance };
  }

  function submitTopupRequest(userId, amount, note) {
    var state = loadState();
    var user = getUserById(state, userId);
    if (!user) return { ok: false, error: 'User not found.' };
    var num = Math.floor(Number(amount));
    if (!num || num < 50 || num > 50000) {
      return { ok: false, error: 'Enter a virtual coin amount between 50 and 50,000.' };
    }

    var req = {
      id: makeId('req'),
      userId: user.id,
      userPhone: user.phone,
      userName: user.name,
      amount: num,
      note: String(note || '').trim() || 'Virtual demo balance request',
      status: 'pending',
      createdAt: nowIso(),
      reviewedAt: null
    };
    state.topupRequests.unshift(req);
    saveState(state);
    return { ok: true, request: req };
  }

  function adminAdjustBalance(userId, delta, reason) {
    var state = loadState();
    var user = getUserById(state, userId);
    if (!user) return { ok: false, error: 'User not found.' };
    var amt = Math.round(Number(delta));
    if (!amt) return { ok: false, error: 'Enter a non-zero coin amount.' };
    if (user.balance + amt < 0) {
      return { ok: false, error: 'Debit exceeds user current virtual balance.' };
    }

    user.balance += amt;
    recordTransaction(
      state,
      user,
      amt > 0 ? 'admin_credit' : 'admin_debit',
      amt,
      String(reason || '').trim() || (amt > 0 ? 'Admin Virtual Credit' : 'Admin Virtual Debit')
    );
    saveState(state);
    return { ok: true, user: user };
  }

  function adminToggleUserStatus(userId) {
    var state = loadState();
    var user = getUserById(state, userId);
    if (!user) return { ok: false, error: 'User not found.' };
    user.status = user.status === 'active' ? 'suspended' : 'active';
    if (user.status === 'suspended' && state.session.customerId === user.id) {
      state.session.customerId = null;
    }
    saveState(state);
    return { ok: true, user: user };
  }

  function adminReviewTopup(requestId, action) {
    var state = loadState();
    var req = state.topupRequests.find(function (r) { return r.id === requestId; });
    if (!req || req.status !== 'pending') {
      return { ok: false, error: 'Request not found or already reviewed.' };
    }
    req.status = action === 'approve' ? 'approved' : 'rejected';
    req.reviewedAt = nowIso();

    if (action === 'approve') {
      var user = getUserById(state, req.userId);
      if (user) {
        user.balance += req.amount;
        recordTransaction(state, user, 'topup', req.amount, 'Demo Top-Up Approved by Admin');
      }
    }
    saveState(state);
    return { ok: true, request: req };
  }

  function adminUpdateSettings(newSettings) {
    var state = loadState();
    if (newSettings.brandName) {
      state.settings.brandName = String(newSettings.brandName).trim().slice(0, 32);
    }
    var wb = Math.max(0, Math.floor(Number(newSettings.welcomeBonus)));
    var rb = Math.max(0, Math.floor(Number(newSettings.referralBonus)));
    var dc = Math.max(0, Math.floor(Number(newSettings.dailyClaimAmount)));
    if (!isNaN(wb)) state.settings.welcomeBonus = wb;
    if (!isNaN(rb)) state.settings.referralBonus = rb;
    if (!isNaN(dc)) state.settings.dailyClaimAmount = dc;
    saveState(state);
    return { ok: true, settings: state.settings };
  }

  global.PrismApp = global.PrismApp || {};
  global.PrismApp.Store = {
    STORAGE_KEY: STORAGE_KEY,
    makeId: makeId,
    nowIso: nowIso,
    loadState: loadState,
    saveState: saveState,
    resetDemoData: resetDemoData,
    getUserById: getUserById,
    getUserByPhone: getUserByPhone,
    getUserByInviteCode: getUserByInviteCode,
    recordTransaction: recordTransaction,
    registerCustomer: registerCustomer,
    loginCustomer: loginCustomer,
    logoutCustomer: logoutCustomer,
    loginAdmin: loginAdmin,
    logoutAdmin: logoutAdmin,
    claimDailyCoins: claimDailyCoins,
    submitTopupRequest: submitTopupRequest,
    adminAdjustBalance: adminAdjustBalance,
    adminToggleUserStatus: adminToggleUserStatus,
    adminReviewTopup: adminReviewTopup,
    adminUpdateSettings: adminUpdateSettings
  };
})(window);
