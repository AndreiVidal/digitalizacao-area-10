const ABBR = {
  "Consultor de Beleza": "CB",
  "Consultor de Atendimento": "CA",
  Subgerente: "SG",
  Farmacêutico: "FA",
  "Atendente de Filial": "AF",
};
function gs() {
  try {
    const s = localStorage.getItem("dag10");
    return s ? JSON.parse(s) : null;
  } catch (e) {
    return null;
  }
}
function ss(s) {
  localStorage.setItem("dag10", JSON.stringify(s));
}
let S = gs() || { ok: false, fil: "", meta: 0, pre: "", gat: "", pp: [] };

function av(i) {
  return "a" + (i % 8);
}

function toast(m) {
  const t = document.getElementById("toast");
  t.textContent = m;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2200);
}

function salvar() {
  const f = document.getElementById("s-fil").value.trim();
  const m = parseInt(document.getElementById("s-met").value) || 0;
  const p = document.getElementById("s-pre").value.trim();
  const g = document.getElementById("s-gat").value.trim();
  if (!f || !m || !p || !g) {
    toast("Preencha todos os campos");
    return;
  }
  S = { ...S, ok: true, fil: f, meta: m, pre: p, gat: g };
  ss(S);
  init();
}

function init() {
  if (!S.ok) {
    document.getElementById("sv").classList.remove("hidden");
    document.getElementById("mv").classList.add("hidden");
    return;
  }
  document.getElementById("sv").classList.add("hidden");
  const mv = document.getElementById("mv");
  mv.classList.remove("hidden");
  mv.style.display = "flex";
  document.getElementById("hf").textContent = S.fil;
  renderAll();
}

function go(tab, btn) {
  ["home", "ranking", "reg", "premio"].forEach((t) => {
    document.getElementById("t-" + t).classList.add("hidden");
  });
  document.querySelectorAll(".tab").forEach((b) => b.classList.remove("on"));
  document.getElementById("t-" + tab).classList.remove("hidden");
  if (btn) btn.classList.add("on");
  if (tab === "home") renderHome();
  if (tab === "ranking") renderRanking();
  if (tab === "premio") rPremio();
}

function renderHome() {
  const el = document.getElementById("home-list");
  if (!S.pp.length) {
    el.innerHTML =
      '<div style="text-align:center;padding:28px;color:rgba(255,255,255,.3);font-size:13px;font-weight:600">Nenhum participante escalado.</div>';
    return;
  }
  el.innerHTML = S.pp
    .map((p, i) => {
      return `<div class="pcard">
      <div class="pcard-avatar">👤</div>
      <div class="pcard-info">
        <div class="pcard-name">${p.nome}</div>
        <div class="pcard-cargo">${p.cargo}</div>
      </div>
      <div class="pcard-controls">
        <button class="btn-ctrl-minus" onclick="subPonto(${i})" aria-label="Decrementar">−</button>
        <div class="pcard-score">${p.d || 0}</div>
        <button class="btn-ctrl-plus" onclick="addPonto(${i})" aria-label="Incrementar">+</button>
      </div>
    </div>`;
    })
    .join("");
}

function tot() {
  return S.pp.reduce((s, p) => s + (p.d || 0), 0);
}

function renderAll() {
  const t = tot();
  document.getElementById("sb-t").textContent = t;
  document.getElementById("sb-p").textContent = S.pp.length;
  const pct = S.meta > 0 ? Math.min(100, Math.round((t / S.meta) * 100)) : 0;
  document.getElementById("pp").textContent = pct + "%";
  document.getElementById("pf").style.width = pct + "%";
  document.getElementById("pa").textContent = t + " realizadas";
  document.getElementById("pm").textContent = "Meta: " + S.meta;
  renderHome();
  renderRanking();
}

function renderRanking() {
  const sorted = [...S.pp]
    .map((p, i) => ({ ...p, _i: i }))
    .sort((a, b) => (b.d || 0) - (a.d || 0));
  const podWrap = document.getElementById("podium-wrap");
  const restEl = document.getElementById("rank-rest");
  if (!sorted.length) {
    podWrap.innerHTML =
      '<div class="rank-empty"><i class="ti ti-users" style="font-size:36px;display:block;margin-bottom:10px;color:rgba(255,255,255,.2)"></i>Nenhum participante ainda.</div>';
    restEl.innerHTML = "";
    return;
  }
  const top = sorted.slice(0, 3);
  const rest = sorted.slice(3);
  let podHTML =
    '<div class="rank-hero"><div class="rank-hero-title"><i class="ti ti-podium" aria-hidden="true"></i>PÓDIO</div>';
  const medals = ["🥇", "🥈", "🥉"];
  const scoreClass = ["pod-score", "pod-score-s", "pod-score-b"];
  const podClass = ["p1", "p2", "p3"];
  top.forEach((p, pos) => {
    podHTML += `<div class="podium-card ${podClass[pos]}">
      <div class="pod-medal">${medals[pos]}</div>
      <div class="pod-name">${p.nome.split(" ")[0]}</div>
      <div class="pod-cargo">${p.cargo}</div>
      <div class="${scoreClass[pos]}">${p.d || 0}</div>
    </div>`;
  });
  podHTML += "</div>";
  podWrap.innerHTML = podHTML;
  restEl.innerHTML = rest
    .map((p, i) => {
      const pos = i + 4;
      return `<div class="rcard">
      <div class="rpos">${pos}</div>
      <div class="rinfo"><div class="rname">${p.nome}</div><div class="rcargo">${p.cargo}</div></div>
      <div class="ractions">
        <button class="btn-score-minus" onclick="subPonto(${p._i})" aria-label="Decrementar">−</button>
        <div class="rscore">${p.d || 0}</div>
        <button class="btn-score-plus" onclick="addPonto(${p._i})" aria-label="Incrementar">+</button>
      </div>
    </div>`;
    })
    .join("");
}

function rSelDig() {
  const el = document.getElementById("ds");
  el.innerHTML =
    '<option value="">Selecione...</option>' +
    S.pp
      .map((p, i) => `<option value="${i}">${p.nome} — ${p.cargo}</option>`)
      .join("");
}

function rQuick() {
  const el = document.getElementById("dquick");
  if (!S.pp.length) {
    el.innerHTML =
      '<div style="text-align:center;padding:14px;color:rgba(255,255,255,.3);font-size:13px;font-weight:600">Sem participantes cadastrados.</div>';
    return;
  }
  el.innerHTML = S.pp
    .map((p, i) => {
      const abbr = ABBR[p.cargo] || p.nome.substring(0, 2).toUpperCase();
      return `<div class="ditem">
      <div class="davatar ${av(i)}">${abbr}</div>
      <div class="dinfo"><div class="dname">${p.nome}</div><div class="dcargo">${p.cargo}</div></div>
      <div class="dright"><div class="dnum">${p.d || 0}</div><button class="btnp" onclick="add1(${i})" aria-label="Adicionar">+</button></div>
    </div>`;
    })
    .join("");
}

function rLP() {
  const el = document.getElementById("lp");
  if (!S.pp.length) {
    el.innerHTML =
      '<div style="text-align:center;padding:14px;color:rgba(255,255,255,.3);font-size:13px;font-weight:600">Nenhum participante ainda.</div>';
    return;
  }
  el.innerHTML = S.pp
    .map((p, i) => {
      const abbr = ABBR[p.cargo] || p.nome.substring(0, 2).toUpperCase();
      return `<div class="ditem">
      <div class="davatar ${av(i)}">${abbr}</div>
      <div class="dinfo"><div class="dname">${p.nome}</div><div class="dcargo">${p.cargo}</div></div>
      <div class="dright">
        <div class="dnum">${p.d || 0}</div>
        <button onclick="rmP(${i})" style="background:transparent;border:none;color:rgba(255,255,255,.3);cursor:pointer;font-size:18px;padding:4px" aria-label="Remover"><i class="ti ti-trash"></i></button>
      </div>
    </div>`;
    })
    .join("");
}

function rPremio() {
  document.getElementById("pr-rows").innerHTML = `
    <div class="pr-filial">
      <div class="pr-filial-label">FILIAL</div>
      <div class="pr-filial-name">${S.fil}</div>
    </div>
    <div class="pr-premio">
      <div class="pr-premio-label">PRÊMIO</div>
      <div class="pr-premio-name">${S.pre}</div>
    </div>
    <div class="pr-meta">
      <div class="pr-meta-label">META PARA GANHAR</div>
      <div class="pr-meta-name">${S.gat}</div>
    </div>
    <div class="pr-atual">
      <div class="pr-atual-label">PROGRESSO</div>
      <div class="pr-atual-name">${tot()} realizadas</div>
    </div>`;
}

function addP() {
  const n = document.getElementById("pn").value.trim();
  const c = document.getElementById("pc").value;
  if (!n) {
    toast("Informe o nome");
    return;
  }
  if (!c) {
    toast("Selecione o cargo");
    return;
  }
  if (S.pp.find((p) => p.nome.toLowerCase() === n.toLowerCase())) {
    toast("Já cadastrado!");
    return;
  }
  S.pp.push({ nome: n, cargo: c, d: 0 });
  ss(S);
  document.getElementById("pn").value = "";
  document.getElementById("pc").value = "";
  toast(n + " escalado para a disputa!");
  renderAll();
  renderHome();
}

function rmP(i) {
  const n = S.pp[i].nome;
  S.pp.splice(i, 1);
  ss(S);
  toast(n + " removido.");
  rLP();
  renderAll();
}

function regDig() {
  const idx = document.getElementById("ds").value;
  const q = parseInt(document.getElementById("dq").value) || 1;
  if (!idx) {
    toast("Selecione um participante");
    return;
  }
  S.pp[parseInt(idx)].d = (S.pp[parseInt(idx)].d || 0) + q;
  ss(S);
  toast("+" + q + " digitalização(ões) registrada(s)!");
  renderAll();
  rSelDig();
}

function add1(i) {
  S.pp[i].d = (S.pp[i].d || 0) + 1;
  ss(S);
  rQuick();
  renderAll();
}

function addPonto(i) {
  S.pp[i].d = (S.pp[i].d || 0) + 1;
  ss(S);
  renderAll();
}

function subPonto(i) {
  if (S.pp[i].d > 0) {
    S.pp[i].d = (S.pp[i].d || 0) - 1;
    ss(S);
    renderAll();
  }
}

init();
