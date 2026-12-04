
(function () {
  var script = document.currentScript;
  var root = script ? (script.getAttribute("data-root") || "") : "";

  function fitSpacer(bar, spacer) {
    spacer.style.height = bar.offsetHeight + "px";
  }

  function ensureBar() {
    if (document.getElementById("veridrop-bar")) return;
    var bar = document.createElement("a");
    bar.id = "veridrop-bar";
    bar.href = "https://www.veridrop.cn";
    bar.target = "_blank";
    bar.rel = "noopener noreferrer";
    bar.innerHTML = '简约api中转站导航 <span class="veridrop-url">www.veridrop.cn</span>';
    var spacer = document.createElement("div");
    spacer.id = "veridrop-bar-spacer";
    spacer.setAttribute("aria-hidden", "true");
    document.body.insertBefore(spacer, document.body.firstChild);
    document.body.insertBefore(bar, spacer);
    var fit = function () { fitSpacer(bar, spacer); };
    fit();
    window.addEventListener("resize", fit);
  }

  function ensureSheet() {
    var key = "zq_veridrop_sheet";
    try {
      if (localStorage.getItem(key) || sessionStorage.getItem(key)) return;
    } catch (e) {}
    var sheet = document.createElement("div");
    sheet.id = "veridrop-sheet";
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-label", "简约api中转站导航");
    sheet.innerHTML = '<button type="button" class="veridrop-mask" aria-label="关闭"></button>'
      + '<div class="veridrop-panel">'
      + '<a href="https://www.veridrop.cn" target="_blank" rel="noopener noreferrer">简约api中转站导航</a>'
      + '<p class="veridrop-url">https://www.veridrop.cn</p>'
      + '<button type="button" class="veridrop-close">关闭</button>'
      + '</div>';
    document.body.appendChild(sheet);
    try { sessionStorage.setItem(key, "1"); } catch (e) {}
    function closeSheet() {
      try { localStorage.setItem(key, "1"); } catch (e) {}
      if (sheet.parentNode) sheet.parentNode.removeChild(sheet);
    }
    sheet.querySelector(".veridrop-mask").addEventListener("click", closeSheet);
    sheet.querySelector(".veridrop-close").addEventListener("click", closeSheet);
  }

  function bindMail() {
    document.addEventListener("submit", function (ev) {
      var form = ev.target;
      if (!form || !form.getAttribute) return;
      if (form.getAttribute("data-frozen") === "1") {
        ev.preventDefault();
        return;
      }
      if (form.getAttribute("data-mail") !== "submit") return;
      ev.preventDefault();
      var status = form.querySelector(".mail-status");
      function say(text, bad) {
        if (!status) return;
        status.textContent = text;
        status.className = bad ? "mail-status mail-error" : "mail-status";
      }
      var fields = {};
      var fd = new FormData(form);
      fd.forEach(function (value, key) {
        if (fields[key] === undefined) fields[key] = String(value);
      });
      ["models", "pay"].forEach(function (name) {
        var boxes = form.querySelectorAll('input[type="checkbox"][data-group="' + name + '"]');
        if (!boxes.length) return;
        var picked = [];
        for (var i = 0; i < boxes.length; i++) if (boxes[i].checked) picked.push(boxes[i].value);
        fields[name] = picked.join("、");
      });
      var name = (fields.site_name || "").trim();
      var siteUrl = (fields.site_url || "").trim();
      var contact = (fields.contact || "").trim();
      if (!name || !siteUrl || !contact) {
        say("请填写站点名称、站点网址和联系方式。", true);
        return;
      }
      if ((fields.hp_field || "").trim()) {
        say("收录申请已发到邮箱，我们会查看。", false);
        return;
      }
      fetch(root + "api/mail", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({kind: "submit", fields: fields})
      }).then(function (res) {
        if (!res.ok) throw new Error("bad");
        say("收录申请已发到邮箱，我们会查看。", false);
      }).catch(function () {
        say("发送失败。请用 python server.py 打开本站后再提交，或直接发邮件到 2201219073@qq.com。", true);
      });
    }, true);
  }

  if (document.body) {
    ensureBar();

    bindMail();
  }
})();
