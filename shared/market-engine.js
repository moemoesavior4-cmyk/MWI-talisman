// ===================== SHARED PRICING & LIVE MARKET ENGINE =====================
window.marketData = JSON.parse(JSON.stringify(window.FALLBACK_MARKET));
window.marketIsLive = false;

// Try loading cached live market data shared between Combat & Skilling pages (valid if fresher than fallback)
(function loadCachedMarket() {
  try {
    const raw = localStorage.getItem(window.MARKET_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.timestamp && parsed.items && parsed.timestamp >= window.marketData.timestamp) {
        window.marketData = parsed;
        window.marketIsLive = true;
      }
    }
  } catch (e) {}
})();

window.getDrinkConcentration = function() {
  if (!window.state || window.state.guzzlingLevel < 0) return 0;
  const lv = Math.max(0, Math.min(20, Number(window.state.guzzlingLevel) || 0));
  return 0.10 * (1 + window.ENH_BONUS[lv]);
};

window.getArtisanReduction = function() {
  if (!window.state || !window.state.useArtisanTea) return 0;
  return 0.10 * (1 + window.getDrinkConcentration());
};

window.getBeltPowerPct = function(baseOverride, enhOverride) {
  const base = baseOverride !== undefined ? Number(baseOverride) : Number(window.state?.beltBase || 0);
  if (base <= 0) return 0;
  const enhRaw = enhOverride !== undefined ? enhOverride : window.state?.beltEnh;
  const lv = Math.max(0, Math.min(20, Number(enhRaw) || 0));
  return base * (1 + window.ENH_BONUS[lv]);
};

window.getRawPrice = function(id, mode) {
  const m = mode || (window.state ? window.state.priceMode : 'ask');
  const it = window.marketData.items[id];
  if (!it) return 0;
  const a = it.a > 0 ? it.a : 0;
  const b = it.b > 0 ? it.b : 0;
  if (m === 'ask') return a || b;
  if (m === 'bid') return b || a;
  if (a && b) return (a + b) / 2;
  return a || b;
};

window.computeCosts = function() {
  const artRed = window.getArtisanReduction();
  const artFactor = Math.max(0.5, 1 - artRed);
  const priceMode = window.state ? window.state.priceMode : 'ask';
  const sourceMode = window.state ? window.state.sourceMode : 'auto';
  const res = {};
  for (const r of window.RECIPES) {
    let matCost = 0;
    for (const [mId, qty] of Object.entries(r.mats)) {
      matCost += qty * artFactor * window.getRawPrice(mId, priceMode);
    }
    if (r.base) {
      const baseCost = res[r.base] ? res[r.base].eff : window.getRawPrice(r.base, priceMode);
      matCost += baseCost;
    }
    const rawAsk = window.marketData.items[r.id]?.a > 0 ? window.marketData.items[r.id].a : Infinity;
    const rawBid = window.marketData.items[r.id]?.b > 0 ? window.marketData.items[r.id].b : Infinity;
    const validBid = (rawBid < Infinity && rawBid >= matCost * 0.65) ? rawBid : Infinity;
    const mkt = priceMode === 'ask'
      ? rawAsk
      : (priceMode === 'bid'
          ? validBid
          : ((rawAsk < Infinity && validBid < Infinity) ? (rawAsk + validBid) / 2 : rawAsk));
    let eff = matCost;
    let bestSrc = 'craft';
    if (sourceMode === 'market') {
      eff = mkt < Infinity ? mkt : matCost;
      bestSrc = mkt < Infinity ? 'market' : 'craft';
    } else if (sourceMode === 'craft') {
      eff = matCost;
      bestSrc = 'craft';
    } else {
      if (mkt < matCost) { eff = mkt; bestSrc = 'market'; }
      else { eff = matCost; bestSrc = 'craft'; }
    }
    res[r.id] = { craft: matCost, mktAsk: rawAsk, mktBid: rawBid, mkt, eff, bestSrc, recipe: r };
  }
  return res;
};

window.fmtGold = function(v) {
  if (!isFinite(v) || v <= 0) return '—';
  if (v >= 1e12) return (v / 1e12).toFixed(2) + 'T';
  if (v >= 1e9)  return (v / 1e9).toFixed(2) + 'B';
  if (v >= 1e6)  return (v / 1e6).toFixed(1) + 'M';
  if (v >= 1e3)  return (v / 1e3).toFixed(1) + 'K';
  return Math.round(v).toLocaleString();
};

window.getEnhMarketEntry = function(itemId, enh = 0) {
  const rec = window.marketData.raw?.['/items/' + itemId]?.[String(enh)];
  if (rec) return rec;
  if (enh === 0 && window.marketData.items[itemId]) return window.marketData.items[itemId];
  return null;
};

window.getEnhMarketPrice = function(itemId, enh = 0, mode) {
  const m = mode || (window.state ? window.state.priceMode : 'ask');
  const it = window.getEnhMarketEntry(itemId, enh);
  if (!it) return 0;
  const a = it.a > 0 ? it.a : 0;
  const b = it.b > 0 ? it.b : 0;
  if (m === 'ask') return a || b;
  if (m === 'bid') return b || a;
  if (a && b) return (a + b) / 2;
  return a || b;
};

window.getLiveOrion5Price = function() {
  const p5 = window.getEnhMarketPrice('orions_belt', 5);
  if (p5 > 0) return p5;
  const p0 = window.getEnhMarketPrice('orions_belt', 0);
  return p0 || 1710000000;
};

window.buildGearMinGetTable = function(baseId, maxEnh) {
  const mirrorPrice = window.getEnhMarketPrice('philosophers_mirror', 0) || 592000000;
  function getDirectBuyPrice(k) {
    const it = window.getEnhMarketEntry(baseId, k);
    if (!it) return 0;
    const a = it.a > 0 ? it.a : 0;
    if (k >= 14 && window.state?.priceMode !== 'bid') return a;
    return window.getEnhMarketPrice(baseId, k);
  }
  const minGet = [];
  for (let k = 0; k <= maxEnh; k++) {
    const directBuy = getDirectBuyPrice(k);
    let best = (directBuy > 0)
      ? { cost: directBuy, buys: { [k]: 1 }, mirrors: 0 }
      : { cost: Infinity, buys: {}, mirrors: 0 };
    if (k >= 2 && isFinite(minGet[k - 1].cost) && isFinite(minGet[k - 2].cost)) {
      const mCost = minGet[k - 1].cost + minGet[k - 2].cost + mirrorPrice;
      if (mCost < best.cost) {
        const mergedBuys = { ...minGet[k - 1].buys };
        for (const [e, cnt] of Object.entries(minGet[k - 2].buys)) {
          mergedBuys[e] = (mergedBuys[e] || 0) + cnt;
        }
        best = {
          cost: mCost,
          buys: mergedBuys,
          mirrors: minGet[k - 1].mirrors + minGet[k - 2].mirrors + 1
        };
      }
    }
    minGet[k] = best;
  }
  return { minGet, getDirectBuyPrice, mirrorPrice };
};

window.fmtGearMirPlan = function(buys, mirrors) {
  const parts = Object.entries(buys)
    .sort((a, b) => Number(b[0]) - Number(a[0]))
    .map(([e, cnt]) => cnt > 1 ? `+${e}×${cnt}` : `+${e}`);
  if (mirrors > 0) parts.push(`${window.tItem('philosophers_mirror')}×${mirrors}`);
  return parts.join(' + ');
};

window.calcGearObtainCost = function(itemId, targetEnh) {
  targetEnh = Math.max(0, Math.min(20, targetEnh));
  if (!itemId) return null;
  const baseId = itemId.endsWith('_refined') ? itemId.replace(/_refined$/, '') : itemId;
  const isEn = window.getLang && window.getLang() === 'en';
  const baseTag = itemId.endsWith('_refined') ? (isEn ? 'Base ' : (window.getLang() === 'zh' ? '原版' : '原版')) : '';
  const { minGet } = window.buildGearMinGetTable(baseId, targetEnh);
  const best = minGet[targetEnh];
  if (!best || !isFinite(best.cost)) return null;
  const label = best.mirrors > 0
    ? `${baseTag}${isEn ? 'Mirror: ' : (window.getLang() === 'zh' ? '镜合：' : '鏡合：')}${window.fmtGearMirPlan(best.buys, best.mirrors)}`
    : `${baseTag}${isEn ? 'Buy +' : (window.getLang() === 'zh' ? '直购+' : '直購+')}${targetEnh}`;
  return { cost: best.cost, method: best.mirrors > 0 ? 'mirror' : 'buy', label };
};

window.calcGearUpgradeCost = function(itemId, fromEnh, toEnh) {
  toEnh = Math.min(20, toEnh);
  if (!itemId || toEnh <= fromEnh) return null;
  const baseId = itemId.endsWith('_refined') ? itemId.replace(/_refined$/, '') : itemId;
  const TAX = 0.04;
  const { minGet, getDirectBuyPrice, mirrorPrice } = window.buildGearMinGetTable(baseId, toEnh);
  const lang = window.getLang ? window.getLang() : 'zh-TW';
  const isEn = lang === 'en';
  const isZh = lang === 'zh';

  function mergeBuys(a, b) {
    const out = { ...a };
    for (const [k, v] of Object.entries(b)) out[k] = (out[k] || 0) + v;
    return out;
  }

  const baseTag = itemId.endsWith('_refined') ? (isEn ? 'Base ' : '原版') : '';
  const dp = {};
  dp[fromEnh] = { cost: 0, swaps: [], buys: {}, mirrors: 0 };

  for (let e = fromEnh; e < toEnh; e++) {
    const cur = dp[e];
    if (!cur || !isFinite(cur.cost)) continue;

    const sellE = window.getEnhMarketPrice(baseId, e);
    if (sellE > 0) {
      for (let t = e + 1; t <= toEnh; t++) {
        const buyT = getDirectBuyPrice(t);
        if (buyT > 0 && buyT > sellE) {
          const c = cur.cost + (buyT - sellE * (1 - TAX));
          if (!dp[t] || c < dp[t].cost) {
            const swapTxt = isEn ? `Sell +${e} Buy +${t} (4% tax)` : (isZh ? `卖+${e}买+${t}(含4%税)` : `賣+${e}買+${t}(含4%稅)`);
            dp[t] = {
              cost: c,
              swaps: [...cur.swaps, swapTxt],
              buys: { ...cur.buys },
              mirrors: cur.mirrors
            };
          }
        }
      }
    }

    if (e >= 1 && e + 1 <= toEnh && isFinite(minGet[e - 1].cost)) {
      const mat = minGet[e - 1];
      const c = cur.cost + mat.cost + mirrorPrice;
      if (!dp[e + 1] || c < dp[e + 1].cost) {
        dp[e + 1] = {
          cost: c,
          swaps: [...cur.swaps],
          buys: mergeBuys(cur.buys, mat.buys),
          mirrors: cur.mirrors + mat.mirrors + 1
        };
      }
    }

    if (e + 2 <= toEnh && isFinite(minGet[e + 1].cost)) {
      const mat = minGet[e + 1];
      const c = cur.cost + mat.cost + mirrorPrice;
      if (!dp[e + 2] || c < dp[e + 2].cost) {
        dp[e + 2] = {
          cost: c,
          swaps: [...cur.swaps],
          buys: mergeBuys(cur.buys, mat.buys),
          mirrors: cur.mirrors + mat.mirrors + 1
        };
      }
    }
  }

  const best = dp[toEnh];
  if (!best || !isFinite(best.cost)) return null;
  const labelParts = [];
  if (best.swaps.length) labelParts.push(best.swaps.join(' → '));
  if (best.mirrors > 0) labelParts.push(`${isEn ? 'Mirror: ' : (isZh ? '镜合：' : '鏡合：')}${window.fmtGearMirPlan(best.buys, best.mirrors)}`);
  return {
    cost: best.cost,
    method: best.mirrors > 0 ? 'mirror' : 'swap',
    label: `${baseTag}${labelParts.join(' + ')}`
  };
};

window.calcWeaponUpgradeCost = function(itemId, fromEnh) {
  return window.calcGearUpgradeCost(itemId, fromEnh, Math.min(20, fromEnh + 1));
};

window.updateMarketStatusPill = function() {
  const el = document.getElementById('priceStatus');
  if (!el) return;
  const d = new Date(window.marketData.timestamp * 1000);
  const localeCode = window.getLang() === 'en' ? 'en-US' : (window.getLang() === 'zh' ? 'zh-CN' : 'zh-TW');
  const timeStr = d.toLocaleString(localeCode, { hour12: false });
  if (window.marketIsLive) {
    el.className = 'status-pill';
    el.textContent = window.t('hdr.livePrice', { time: timeStr });
  } else {
    el.className = 'status-pill warn';
    el.textContent = window.t('hdr.fallbackPrice', { time: timeStr });
  }
};

window.fetchLiveMarket = async function() {
  const el = document.getElementById('priceStatus');
  if (el) {
    el.className = 'status-pill warn';
    el.textContent = window.t('hdr.fetchingPrice');
  }
  try {
    const resp = await fetch('https://www.milkywayidle.com/game_data/marketplace.json', { cache: 'no-store' });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const json = await resp.json();
    const updated = { timestamp: json.timestamp, items: {}, raw: json.marketData || {} };
    for (const id of Object.keys(window.FALLBACK_MARKET.items)) {
      const entry = json.marketData?.['/items/' + id]?.['0'];
      updated.items[id] = entry ? { a: entry.a, b: entry.b } : window.FALLBACK_MARKET.items[id];
    }
    window.marketData = updated;
    window.marketIsLive = true;
    // Cache compactly for the other page (Combat <-> Skilling)
    try {
      const slimRaw = {};
      for (const hrid of Object.keys(window.FALLBACK_MARKET.raw)) {
        if (updated.raw[hrid]) slimRaw[hrid] = updated.raw[hrid];
      }
      localStorage.setItem(window.MARKET_CACHE_KEY, JSON.stringify({
        timestamp: updated.timestamp,
        items: updated.items,
        raw: slimRaw
      }));
    } catch (e) {}
    window.updateMarketStatusPill();
    if (typeof window.renderAll === 'function') window.renderAll();
  } catch (err) {
    window.updateMarketStatusPill();
    if (typeof window.renderAll === 'function') window.renderAll();
  }
};
