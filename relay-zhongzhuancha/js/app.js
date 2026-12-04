(function () {
  var doc = document.documentElement;
  var prefix = doc.getAttribute("data-root") || "";

  if (document.body && !document.getElementById("veridrop-bar")) {
    var bar = document.createElement("a");
    bar.id = "veridrop-bar";
    bar.href = "https://www.veridrop.cn";
    bar.target = "_blank";
    bar.rel = "noopener noreferrer";
    bar.innerHTML = '简约api中转站导航<span class="veridrop-pill">https://www.veridrop.cn</span>';
    document.body.insertBefore(bar, document.body.firstChild);
  }
  if (document.body && !document.getElementById("veridrop-sheet")) {
    var sheet = document.createElement("div");
    sheet.id = "veridrop-sheet";
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-label", "简约api中转站导航");
    sheet.innerHTML = '<button type="button" class="veridrop-mask" data-veridrop-close aria-label="关闭"></button><div class="veridrop-panel"><a href="https://www.veridrop.cn" target="_blank" rel="noopener noreferrer">简约api中转站导航</a><span class="veridrop-pill">https://www.veridrop.cn</span><button type="button" data-veridrop-close>关闭</button></div>';
    document.body.appendChild(sheet);
    sheet.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("[data-veridrop-close]")) sheet.remove();
    });
  }

  var saved = null;
  try { saved = localStorage.getItem("zzc-theme"); } catch (e) {}
  if (saved === "dark") doc.classList.add("dark");

  function onClick(e) {
    var theme = e.target.closest && e.target.closest("[aria-label='切换深色模式']");
    if (theme) {
      var on = doc.classList.toggle("dark");
      theme.setAttribute("aria-pressed", on ? "true" : "false");
      try { localStorage.setItem("zzc-theme", on ? "dark" : "light"); } catch (err) {}
      return;
    }
    var bookmark = e.target.closest && e.target.closest("[data-home-bookmark-action]");
    if (bookmark) {
      var note = document.querySelector("[data-home-bookmark-note]");
      if (note) note.removeAttribute("hidden");
      bookmark.setAttribute("aria-expanded", "true");
      return;
    }
    var close = e.target.closest && e.target.closest("[data-home-bookmark-close]");
    if (close) {
      var box = close.closest("[data-home-bookmark]");
      if (box) box.setAttribute("hidden", "");
      return;
    }
  }
  document.addEventListener("click", onClick);

  var menuBtn = document.querySelector("[aria-controls='mobile-navigation']");
  if (menuBtn && !document.getElementById("mobile-navigation")) {
    var desktop = document.querySelector("header nav");
    var panel = document.createElement("nav");
    panel.id = "mobile-navigation";
    panel.className = "zzc-mobile-nav";
    panel.setAttribute("hidden", "");
    if (desktop) {
      var links = desktop.querySelectorAll("a");
      for (var i = 0; i < links.length; i++) panel.appendChild(links[i].cloneNode(true));
    }
    var header = document.querySelector("header");
    if (header) header.appendChild(panel);
    menuBtn.addEventListener("click", function () {
      var open = panel.hasAttribute("hidden");
      if (open) panel.removeAttribute("hidden");
      else panel.setAttribute("hidden", "");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.setAttribute("aria-label", open ? "关闭导航菜单" : "打开导航菜单");
    });
  }

  document.addEventListener("error", function (e) {
    var img = e.target;
    if (!img || img.tagName !== "IMG") return;
    if (img.getAttribute("data-zzc-fallback") === "1") return;
    var box = img.closest ? img.closest("[data-logo-state]") : null;
    var alt = img.getAttribute("alt") || "";
    var letter = alt.replace(/\s*logo\s*$/i, "").trim().slice(0, 1) || "?";
    img.setAttribute("data-zzc-fallback", "1");
    if (box) {
      img.remove();
      box.textContent = letter;
      box.setAttribute("data-logo-state", "fallback");
    }
  }, true);

  function submitMail(form) {
    var status = form.querySelector(".mail-status");
    function show(text, bad) {
      if (!status) return;
      status.textContent = text;
      if (bad) status.classList.add("is-error");
      else status.classList.remove("is-error");
    }
    var hp = form.querySelector("[name='hp_field']");
    if (hp && hp.value.trim()) {
      show("收录申请已发到邮箱，我们会查看。", false);
      return;
    }
    var models = [];
    var pays = [];
    var boxes = form.querySelectorAll("input[type='checkbox']");
    for (var i = 0; i < boxes.length; i++) {
      if (!boxes[i].checked) continue;
      if (boxes[i].name === "model") models.push(boxes[i].value);
      if (boxes[i].name === "payment") pays.push(boxes[i].value);
    }
    var fields = { models: models.join("、"), payments: pays.join("、") };
    var elements = form.querySelectorAll("input, textarea, select");
    for (var j = 0; j < elements.length; j++) {
      var el = elements[j];
      if (!el.name || el.name === "model" || el.name === "payment") continue;
      if (el.type === "checkbox" || el.type === "radio") continue;
      fields[el.name] = el.value;
    }
    var hiddenModels = form.querySelector("input[name='models']");
    var hiddenPays = form.querySelector("input[name='payments']");
    if (hiddenModels) hiddenModels.value = fields.models;
    if (hiddenPays) hiddenPays.value = fields.payments;
    if (!(fields.site_name || "").trim() || !(fields.site_url || "").trim() || !(fields.contact || "").trim()) {
      show("请填写站点名称、站点网址和联系方式。", true);
      return;
    }
    fetch(prefix + "api/mail", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "submit", fields: fields })
    }).then(function (res) {
      if (!res.ok) throw new Error("status");
      show("收录申请已发到邮箱，我们会查看。", false);
    }).catch(function () {
      show("发送失败。请用 python server.py 打开本站，或直接发邮件到 2201219073@qq.com。", true);
    });
  }

  document.addEventListener("submit", function (e) {
    var form = e.target;
    if (!form || !form.getAttribute) return;
    if (form.getAttribute("data-mail") === "submit") {
      e.preventDefault();
      submitMail(form);
      return;
    }
    if (!form.closest) return;
    if (form.closest(".quick-detect-panel") || form.querySelector("input[type='password']")) {
      e.preventDefault();
    }
  }, true);

  var modelGroup = document.querySelector("[aria-label='目标模型']");
  if (modelGroup) {
    modelGroup.addEventListener("click", function (e) {
      var btn = e.target.closest && e.target.closest("[role='radio']");
      if (!btn || !modelGroup.contains(btn)) return;
      var all = modelGroup.querySelectorAll("[role='radio']");
      for (var i = 0; i < all.length; i++) {
        all[i].setAttribute("aria-checked", all[i] === btn ? "true" : "false");
      }
    });
    var detectButtons = document.querySelectorAll("button");
    for (var di = 0; di < detectButtons.length; di++) {
      if ((detectButtons[di].textContent || "").indexOf("开始检测") >= 0) {
        detectButtons[di].addEventListener("click", function (ev) { ev.preventDefault(); });
      }
    }
  }

  function applyNewsPage() {
    var newsPage = document.querySelector("template[data-news-page]");
    if (!newsPage) return;
    var params = new URLSearchParams(location.search);
    var n = params.get("page");
    if (n && n !== "1") {
      var tpl = document.querySelector('template[data-news-page="' + n + '"]');
      var main = document.querySelector("main");
      if (tpl && main) {
        main.innerHTML = tpl.innerHTML;
        if (tpl.getAttribute("data-title")) document.title = tpl.getAttribute("data-title");
      }
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", applyNewsPage);
  else applyNewsPage();

  var data = window.ZhongzhuanCha;
  var countEl = document.querySelector("[data-ranking-count]");
  var moreBtn = document.querySelector("[data-load-more]");
  var firstCard = document.querySelector("[data-site-card]");
  if (!data || !data.items || !firstCard || !countEl || !moreBtn) return;
  var list = firstCard.parentElement;
  var cards = list.querySelectorAll("[data-site-card]");
  var bySlug = {};
  for (var c = 0; c < cards.length; c++) {
    var link = cards[c].querySelector("a[href*='sites/']");
    if (!link) continue;
    var href = link.getAttribute("href") || "";
    var matched = href.match(/sites\/([^/]+)\/index\.html/);
    if (!matched) continue;
    bySlug[decodeURIComponent(matched[1])] = cards[c];
  }

  function num(v) {
    return typeof v === "number" && isFinite(v) ? v : null;
  }
  function latencyOf(it) {
    var m = it.monitoring && it.monitoring.latency_ms;
    return m ? num(m.value) : null;
  }
  function rechargeOf(it) {
    var op = it.operation || {};
    return num(op.minimum_recharge);
  }
  function readQuery() {
    var p = new URLSearchParams(location.search);
    var searchInput = document.querySelector("input[placeholder='搜索站点名称或域名']");
    var sort = document.querySelector("[aria-label='排行榜排序']");
    var status = document.querySelector("[aria-label='运行状态筛选']");
    var group = document.querySelector("[aria-label='站点分组筛选']");
    var latency = document.querySelector("[aria-label='延迟上限']");
    var recharge = document.querySelector("[aria-label='起充金额上限']");
    var boxes = document.querySelectorAll("input[type='checkbox']");
    var invoice = false;
    var refund = false;
    for (var i = 0; i < boxes.length; i++) {
      var label = (boxes[i].closest("label") || {}).textContent || "";
      if (label.indexOf("支持开票") >= 0) invoice = boxes[i].checked;
      if (label.indexOf("支持退款") >= 0) refund = boxes[i].checked;
    }
    if (p.get("sort") && sort) sort.value = p.get("sort");
    if (p.get("refund") === "true") refund = true;
    if (p.get("invoice") === "true") invoice = true;
    if (p.get("search") && searchInput) searchInput.value = p.get("search");
    if (p.get("status") && status) status.value = p.get("status");
    if (p.get("group") && group) group.value = p.get("group");
    return {
      search: searchInput ? searchInput.value.trim() : "",
      sort: sort ? sort.value : "overall",
      status: status ? status.value : "all",
      group: group ? group.value : "all",
      latency: latency && latency.value !== "" ? Number(latency.value) : null,
      recharge: recharge && recharge.value !== "" ? Number(recharge.value) : null,
      invoice: invoice,
      refund: refund
    };
  }
  function applyChecksFromQuery() {
    var p = new URLSearchParams(location.search);
    var boxes = document.querySelectorAll("input[type='checkbox']");
    for (var i = 0; i < boxes.length; i++) {
      var label = (boxes[i].closest("label") || {}).textContent || "";
      if (p.get("invoice") === "true" && label.indexOf("支持开票") >= 0) boxes[i].checked = true;
      if (p.get("refund") === "true" && label.indexOf("支持退款") >= 0) boxes[i].checked = true;
    }
  }
  applyChecksFromQuery();

  var mode = "initial";
  var shown = 10;
  function queryActive(q) {
    return !!(q.search || q.sort !== "overall" || q.status !== "all" || q.group !== "all" || q.invoice || q.refund || q.latency !== null || q.recharge !== null);
  }
  function filtered(q) {
    var rows = data.items.filter(function (it) {
      if (q.search) {
        var hay = ((it.site && it.site.name) || "") + " " + ((it.site && it.site.domain) || "");
        if (hay.toLowerCase().indexOf(q.search.toLowerCase()) < 0) return false;
      }
      if (q.status !== "all" && it.current_status !== q.status) return false;
      if (q.group !== "all" && it.group !== q.group) return false;
      var op = it.operation || {};
      if (q.invoice && op.invoice_policy_state !== "supported") return false;
      if (q.refund && op.refund_policy_state !== "supported") return false;
      if (q.latency !== null) {
        var lat = latencyOf(it);
        if (lat === null || lat > q.latency) return false;
      }
      if (q.recharge !== null) {
        var rec = rechargeOf(it);
        if (rec === null || rec > q.recharge) return false;
      }
      return true;
    });
    var latencyPos = {};
    var rechargePos = {};
    (data.latencyOrder || []).forEach(function (slug, i) { latencyPos[slug] = i; });
    (data.rechargeOrder || []).forEach(function (slug, i) { rechargePos[slug] = i; });
    function pos(map, it) {
      var slug = it.site && it.site.slug;
      if (Object.prototype.hasOwnProperty.call(map, slug)) return map[slug];
      return 1000000 + (it.rank || 0);
    }
    var copy = rows.slice();
    if (q.sort === "latency" && data.latencyOrder && data.latencyOrder.length) {
      copy.sort(function (a, b) { return pos(latencyPos, a) - pos(latencyPos, b); });
    } else if (q.sort === "minimum_recharge" && data.rechargeOrder && data.rechargeOrder.length) {
      copy.sort(function (a, b) { return pos(rechargePos, a) - pos(rechargePos, b); });
    } else if (q.sort === "latency") {
      copy.sort(function (a, b) {
        var av = latencyOf(a);
        var bv = latencyOf(b);
        if (av === null && bv === null) return (a.rank || 0) - (b.rank || 0);
        if (av === null) return 1;
        if (bv === null) return -1;
        return av - bv;
      });
    } else if (q.sort === "minimum_recharge") {
      copy.sort(function (a, b) {
        var av = rechargeOf(a);
        var bv = rechargeOf(b);
        if (av === null && bv === null) return (a.rank || 0) - (b.rank || 0);
        if (av === null) return 1;
        if (bv === null) return -1;
        return av - bv;
      });
    } else {
      copy.sort(function (a, b) { return (a.rank || 0) - (b.rank || 0); });
    }
    return copy;
  }
  function paint(q, limit) {
    var rows = filtered(q);
    var visible = 0;
    var used = {};
    for (var i = 0; i < rows.length && visible < limit; i++) {
      var slug = rows[i].site && rows[i].site.slug;
      var el = bySlug[slug];
      if (!el) continue;
      el.hidden = false;
      list.appendChild(el);
      used[slug] = true;
      visible += 1;
    }
    var keys = Object.keys(bySlug);
    for (var k = 0; k < keys.length; k++) {
      if (!used[keys[k]]) bySlug[keys[k]].hidden = true;
    }
    countEl.textContent = "已显示 " + visible + " / " + rows.length + " 个站点";
    var rest = rows.length - visible;
    if (rest > 0) {
      moreBtn.hidden = false;
      moreBtn.disabled = false;
      moreBtn.textContent = "加载更多（剩余 " + rest + "）";
    } else {
      moreBtn.hidden = true;
    }
    shown = visible;
  }
  function currentLimit() {
    return mode === "initial" ? shown : shown;
  }
  var startQuery = readQuery();
  if (queryActive(startQuery)) {
    mode = "query";
    shown = 50;
    paint(startQuery, 50);
  }
  function refreshFromControls() {
    var q = readQuery();
    if (!queryActive(q) && mode === "initial") return;
    mode = "query";
    shown = 50;
    paint(q, 50);
  }
  var searchInput = document.querySelector("input[placeholder='搜索站点名称或域名']");
  if (searchInput) searchInput.addEventListener("input", refreshFromControls);
  ["排行榜排序", "运行状态筛选", "站点分组筛选"].forEach(function (label) {
    var el = document.querySelector("[aria-label='" + label + "']");
    if (el) el.addEventListener("change", refreshFromControls);
  });
  ["延迟上限", "起充金额上限"].forEach(function (label) {
    var el = document.querySelector("[aria-label='" + label + "']");
    if (el) el.addEventListener("input", refreshFromControls);
  });
  var boxes = document.querySelectorAll("input[type='checkbox']");
  for (var b = 0; b < boxes.length; b++) boxes[b].addEventListener("change", refreshFromControls);
  var clearBtn = null;
  var buttons = document.querySelectorAll("button");
  for (var bi = 0; bi < buttons.length; bi++) {
    if ((buttons[bi].textContent || "").trim() === "清除筛选") clearBtn = buttons[bi];
  }
  if (clearBtn) clearBtn.addEventListener("click", function () {
    if (searchInput) searchInput.value = "";
    var sort = document.querySelector("[aria-label='排行榜排序']");
    var status = document.querySelector("[aria-label='运行状态筛选']");
    var group = document.querySelector("[aria-label='站点分组筛选']");
    var latency = document.querySelector("[aria-label='延迟上限']");
    var recharge = document.querySelector("[aria-label='起充金额上限']");
    if (sort) sort.value = "overall";
    if (status) status.value = "all";
    if (group) group.value = "all";
    if (latency) latency.value = "";
    if (recharge) recharge.value = "";
    for (var i = 0; i < boxes.length; i++) boxes[i].checked = false;
    mode = "initial";
    shown = 10;
    paint({ search: "", sort: "overall", status: "all", group: "all", latency: null, recharge: null, invoice: false, refund: false }, 10);
  });
  moreBtn.addEventListener("click", function () {
    var q = readQuery();
    shown += 50;
    mode = queryActive(q) ? "query" : "more";
    paint(q, shown);
  });
})();
