/* AI集客部 道具箱: 指示文コピー + 簡易チェック（タップで回答、結果はその場で計算して表示） */
(function () {
  var w = window.WORRY;
  if (!w) return;
  var root = document.getElementById("toolbox");
  if (!root) return;

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  var html = "";
  html += '<div class="tool-block"><h3><span class="tb-num">1</span>' + esc(w.promptTitle) + "</h3>" +
    '<div class="prompt-box"><p class="prompt-text" id="promptText">' + esc(w.prompt) + "</p>" +
    '<div class="prompt-actions"><button class="btn" id="copyBtn" type="button">指示文をコピーする</button>' +
    '<span class="copy-done" id="copyDone" hidden>コピーしました</span></div></div></div>';

  html += '<div class="tool-block"><h3><span class="tb-num">2</span>進め方の手順</h3><ol class="steps-list">' +
    w.steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol></div>";

  html += '<div class="tool-block"><h3><span class="tb-num">3</span>' + esc(w.listTitle) + '</h3><ul class="check-list">' +
    w.list.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" +
    (w.note ? '<p class="tool-note">' + esc(w.note) + "</p>" : "") + "</div>";

  html += '<div class="mini-check" id="mcArea"></div>';
  root.innerHTML = html;

  document.getElementById("copyBtn").addEventListener("click", async function () {
    var done = document.getElementById("copyDone");
    try {
      await navigator.clipboard.writeText(w.prompt);
    } catch (e) {
      var ta = document.createElement("textarea");
      ta.value = w.prompt;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e2) {}
      document.body.removeChild(ta);
    }
    done.hidden = false;
    setTimeout(function () { done.hidden = true; }, 2500);
  });

  /* ---------- mini check ---------- */
  var c = w.check;
  var answers = new Array(c.questions.length).fill(null);
  var area = document.getElementById("mcArea");

  function renderCheck() {
    var h = "<h3>簡易チェック</h3><p class=\"mc-intro\">" + esc(c.intro) + "</p>";
    c.questions.forEach(function (q, qi) {
      h += '<div class="mc-q"><p>' + esc(q.q) + '</p><div class="mc-opts">';
      q.options.forEach(function (o, oi) {
        h += '<button type="button" class="mc-opt' + (answers[qi] === oi ? " selected" : "") +
          '" data-q="' + qi + '" data-o="' + oi + '">' + esc(o.t) + "</button>";
      });
      h += "</div></div>";
    });
    h += '<div class="mc-result" id="mcResult"></div>';
    area.innerHTML = h;
    area.querySelectorAll(".mc-opt").forEach(function (b) {
      b.addEventListener("click", function () {
        answers[Number(b.dataset.q)] = Number(b.dataset.o);
        renderCheck();
        renderResult();
      });
    });
  }

  function renderResult() {
    var res = document.getElementById("mcResult");
    if (!res) return;
    if (answers.some(function (a) { return a === null; })) { res.innerHTML = ""; return; }
    var scores = {}, facts = [];
    answers.forEach(function (oi, qi) {
      var o = c.questions[qi].options[oi];
      if (o.f) facts.push(o.f);
      if (o.m) Object.keys(o.m).forEach(function (k) { scores[k] = (scores[k] || 0) + o.m[k]; });
    });
    var ranked = Object.keys(scores).sort(function (a, b) { return scores[b] - scores[a]; }).slice(0, 3);
    var h = "<h4>" + esc(w.agent.name) + "の見立て</h4>";
    facts.forEach(function (f) { h += '<p class="mc-fact">' + esc(f) + "</p>"; });
    ranked.forEach(function (k) {
      var mv = c.moves[k];
      if (mv) h += '<div class="mc-move"><strong>' + esc(mv.t) + "</strong><p>" + esc(mv.b) + "</p></div>";
    });
    h += '<p class="mc-closing">' + esc(c.closing) + "</p>";
    h += '<button type="button" class="btn mc-reset" id="mcReset">チェックをやり直す</button>';
    res.innerHTML = h;
    document.getElementById("mcReset").addEventListener("click", function () {
      answers = new Array(c.questions.length).fill(null);
      renderCheck();
    });
  }

  renderCheck();
})();
