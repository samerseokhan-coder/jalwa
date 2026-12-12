(function (global) {
  'use strict';

  var MODES = {
    '30s': { label: '30 Sec Fast', seconds: 30, prefix: '1' },
    '1m':  { label: '1 Min Classic', seconds: 60, prefix: '2' },
    '3m':  { label: '3 Min Pro', seconds: 180, prefix: '3' }
  };

  function getRandomInt(maxExclusive) {
    if (global.crypto && global.crypto.getRandomValues) {
      var arr = new Uint32Array(1);
      global.crypto.getRandomValues(arr);
      return arr[0] % maxExclusive;
    }
    return Math.floor(Math.random() * maxExclusive);
  }

  function classifyNumber(num) {
    var colors = [];
    if (num === 0) {
      colors = ['red', 'violet'];
    } else if (num === 5) {
      colors = ['green', 'violet'];
    } else if (num % 2 === 0) {
      colors = ['red'];
    } else {
      colors = ['green'];
    }
    var size = num >= 5 ? 'big' : 'small';
    return { number: num, colors: colors, size: size };
  }

  function getModeInfo(modeKey, nowMs) {
    var cfg = MODES[modeKey] || MODES['30s'];
    var ts = typeof nowMs === 'number' ? nowMs : Date.now();
    var secTotal = Math.floor(ts / 1000);
    var d = new Date(ts);
    var yyyy = d.getFullYear();
    var mm = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');

    var startOfDay = new Date(yyyy, d.getMonth(), d.getDate()).getTime();
    var elapsedTodaySec = Math.max(0, Math.floor((ts - startOfDay) / 1000));
    var bucket = Math.floor(elapsedTodaySec / cfg.seconds) + 1;
    var remaining = cfg.seconds - (secTotal % cfg.seconds);
    if (remaining === 0) remaining = cfg.seconds;

    var period = String(yyyy) + mm + dd + cfg.prefix + String(bucket).padStart(4, '0');
    return {
      mode: modeKey in MODES ? modeKey : '30s',
      label: cfg.label,
      seconds: cfg.seconds,
      remaining: remaining,
      locked: remaining <= 5,
      period: period
    };
  }

  function calculatePayout(bet, outcome) {
    var amount = Number(bet.amount);
    if (bet.pickType === 'number') {
      return Number(bet.pickValue) === outcome.number ? Math.round(amount * 9) : 0;
    }
    if (bet.pickType === 'size') {
      return bet.pickValue === outcome.size ? Math.round(amount * 2) : 0;
    }
    if (bet.pickType === 'color') {
      if (outcome.colors.indexOf(bet.pickValue) === -1) return 0;
      if (bet.pickValue === 'violet') return Math.round(amount * 4.5);
      // Green or Red when shared with Violet (0 or 5) returns 1.5x, otherwise 2x
      return outcome.colors.indexOf('violet') !== -1 ? Math.round(amount * 1.5) : Math.round(amount * 2);
    }
    return 0;
  }

  function generateFairRound(period, mode) {
    var num = getRandomInt(10);
    var info = classifyNumber(num);
    return {
      period: period,
      mode: mode,
      number: info.number,
      colors: info.colors,
      size: info.size,
      settledAt: global.PrismApp.Store.nowIso()
    };
  }

  function ensureRecentRounds(state, modeKey) {
    var info = getModeInfo(modeKey);
    var existing = state.rounds.filter(function (r) { return r.mode === info.mode; });
    if (existing.length >= 6) return false;

    var baseNum = Number(info.period.slice(-4));
    var prefix = info.period.slice(0, -4);
    var changed = false;
    for (var i = 1; i <= 6; i++) {
      var prevIndex = baseNum - i;
      if (prevIndex <= 0) break;
      var p = prefix + String(prevIndex).padStart(4, '0');
      var found = state.rounds.some(function (r) { return r.mode === info.mode && r.period === p; });
      if (!found) {
        state.rounds.unshift(generateFairRound(p, info.mode));
        changed = true;
      }
    }
    return changed;
  }

  function placePrediction(userId, modeKey, pickType, pickValue, amount) {
    var Store = global.PrismApp.Store;
    var state = Store.loadState();
    var user = Store.getUserById(state, userId);
    if (!user) return { ok: false, error: 'Please login first.' };
    if (user.status === 'suspended') return { ok: false, error: 'Account is suspended.' };

    var info = getModeInfo(modeKey);
    if (info.locked) {
      return { ok: false, error: 'Round locks in the final 5 seconds. Wait for next round.' };
    }

    var amt = Math.floor(Number(amount));
    if (!amt || amt < 10) {
      return { ok: false, error: 'Minimum prediction is 10 virtual coins.' };
    }
    if (amt > user.balance) {
      return { ok: false, error: 'Insufficient virtual coins. Claim daily coins or request a demo top-up.' };
    }

    user.balance -= amt;
    user.totalWagered = (user.totalWagered || 0) + amt;

    var bet = {
      id: Store.makeId('bet'),
      userId: user.id,
      userPhone: user.phone,
      period: info.period,
      mode: info.mode,
      pickType: pickType,
      pickValue: String(pickValue),
      amount: amt,
      status: 'pending',
      payout: 0,
      resultNumber: null,
      createdAt: Store.nowIso()
    };

    state.bets.unshift(bet);
    if (state.bets.length > 400) state.bets.length = 400;

    Store.recordTransaction(
      state,
      user,
      'bet',
      -amt,
      'Prediction on ' + info.mode + ' #' + info.period.slice(-4) + ' (' + String(pickValue).toUpperCase() + ')'
    );
    Store.saveState(state);
    return { ok: true, bet: bet, balance: user.balance };
  }

  function settleDueRounds() {
    var Store = global.PrismApp.Store;
    var state = Store.loadState();
    var changed = false;
    var newlySettledForUser = [];

    Object.keys(MODES).forEach(function (modeKey) {
      if (ensureRecentRounds(state, modeKey)) {
        changed = true;
      }
      var currentInfo = getModeInfo(modeKey);
      var dueBets = state.bets.filter(function (b) {
        return b.mode === modeKey && b.status === 'pending' && b.period < currentInfo.period;
      });

      if (dueBets.length === 0) return;

      var periodsNeeded = {};
      dueBets.forEach(function (b) { periodsNeeded[b.period] = true; });

      Object.keys(periodsNeeded).forEach(function (period) {
        var round = state.rounds.find(function (r) {
          return r.mode === modeKey && r.period === period;
        });
        if (!round) {
          round = generateFairRound(period, modeKey);
          state.rounds.unshift(round);
        }

        dueBets.forEach(function (bet) {
          if (bet.period !== period) return;
          var payout = calculatePayout(bet, round);
          bet.status = payout > 0 ? 'won' : 'lost';
          bet.payout = payout;
          bet.resultNumber = round.number;

          if (payout > 0) {
            var user = Store.getUserById(state, bet.userId);
            if (user) {
              user.balance += payout;
              user.totalWon = (user.totalWon || 0) + payout;
              Store.recordTransaction(
                state,
                user,
                'win',
                payout,
                'Won ' + modeKey + ' #' + period.slice(-4) + ' (Result ' + round.number + ')'
              );
            }
          }
          if (state.session.customerId && bet.userId === state.session.customerId) {
            newlySettledForUser.push(bet);
          }
          changed = true;
        });
      });
    });

    if (state.rounds.length > 250) {
      state.rounds.length = 250;
    }

    if (changed) {
      Store.saveState(state);
    }
    return newlySettledForUser;
  }

  function recordCurrentElapsedRound(modeKey, periodToSettle) {
    var Store = global.PrismApp.Store;
    var state = Store.loadState();
    var exists = state.rounds.some(function (r) {
      return r.mode === modeKey && r.period === periodToSettle;
    });
    if (!exists) {
      state.rounds.unshift(generateFairRound(periodToSettle, modeKey));
      if (state.rounds.length > 250) state.rounds.length = 250;
      Store.saveState(state);
    }
    return settleDueRounds();
  }

  global.PrismApp = global.PrismApp || {};
  global.PrismApp.Engine = {
    MODES: MODES,
    classifyNumber: classifyNumber,
    getModeInfo: getModeInfo,
    placePrediction: placePrediction,
    settleDueRounds: settleDueRounds,
    recordCurrentElapsedRound: recordCurrentElapsedRound
  };
})(window);
