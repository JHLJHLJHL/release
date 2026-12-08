// 세 페이지가 함께 쓰는 윗줄 · 아랫줄 · 카드 그리기.
const GITHUB = "https://github.com/JHLJHLJHL";
const EMAIL = "honeymath.gbe@gmail.com";

const ICON = {
  download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m0 0 4.5-4.5M12 15l-4.5-4.5M5 20h14"/></svg>`,
  open: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 5h5v5m0-5-8 8M10 5H6a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4"/></svg>`,
  back: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg>`,
  close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>`,
  notes: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm7 0v5h5M9 13h6M9 17h4"/></svg>`,
  github: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/></svg>`,
};

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

// 타일 아이콘은 둥근 모서리로 자르고, 모양 그대로인 아이콘(iconFree)은 자르지 않는다.
function icon(app, size, extra = "") {
  const cls = ["icon", app.iconFree ? "icon-free" : "", extra].filter(Boolean).join(" ");
  return `<span class="${cls}"><img src="${app.icon}" alt="" width="${size}" height="${size}"></span>`;
}

// "2026-11-16" → "2026. 11. 16."
const fmtDate = (d) => d.replaceAll("-", ". ") + ".";

function badges(app) {
  return `<div class="badges">
    ${app.audience === "teacher" ? `<span class="badge badge-teacher">교사용</span>` : ""}
    <span class="badge">${esc(app.platform.split(" · ").pop())}</span>
  </div>`;
}

function card(app) {
  const scale = app.iconScale ? ` style="--icon-scale:${Number(app.iconScale)}"` : "";
  return `<a class="card" href="app.html?id=${app.id}"${scale}>
    ${icon(app, 86)}
    <span><h3>${esc(app.name)}</h3><p>${esc(app.tagline)}</p>${badges(app)}</span>
  </a>`;
}

// 클립보드 API가 막힌 환경(http 주소 등)에서는 임시 입력칸으로 복사한다.
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {}
  const box = document.createElement("textarea");
  box.value = text;
  box.setAttribute("readonly", "");
  box.style.cssText = "position:fixed;top:0;left:0;opacity:0";
  document.body.append(box);
  box.select();
  let ok = false;
  try { ok = document.execCommand("copy"); } catch {}
  box.remove();
  return ok;
}

// 릴리즈 노트: 내용은 notes-data.js, 앱 이름 · 아이콘은 apps-data.js 에서 읽는다.
// 한 앱에 해당하는 항목만 골라 최신 날짜부터 돌려준다.
function notesFor(id) {
  const mine = (x) => !x.apps || x.apps.includes(id);
  // 글자 항목에도 .sub 라는 내장 메서드가 있어 배열인지 확인한다.
  return (window.NOTES || [])
    .filter((r) => r.apps.includes(id))
    .map((r) => ({
      ...r,
      sections: r.sections
        .map((s) => ({ ...s, items: s.items.filter(mine).map((i) => (Array.isArray(i.sub) ? { ...i, sub: i.sub.filter(mine) } : i)) }))
        .filter((s) => s.items.length),
    }))
    .sort((a, b) => b.date.localeCompare(a.date));
}

function noteItem(item) {
  const line = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");
  if (typeof item === "string") return `<li>${line(item)}</li>`;
  const head = item.head ? `<strong>${line(item.head)}</strong>` : "";
  const text = item.text ? `${head ? ": " : ""}${line(item.text)}` : "";
  const sub = item.sub?.length ? `<ul>${item.sub.map(noteItem).join("")}</ul>` : "";
  return `<li>${head}${text}${sub}</li>`;
}

// 오른쪽 칸을 채운다. id가 없으면 앱을 고르라는 안내를 보여 준다.
function showNotes(box, id) {
  const app = window.APPS.find((a) => a.id === id);
  const releases = app ? notesFor(app.id) : [];
  box.querySelectorAll("[data-app]").forEach((b) => b.setAttribute("aria-current", String(b.dataset.app === id)));
  const body = box.querySelector(".notes-body");
  body.innerHTML = releases.length
    ? `<h3>${icon(app, 32)}${esc(app.name)}</h3>` + releases.map((r) => `<article>
        <h4>버전 ${esc(r.version)} <time datetime="${esc(r.date)}">${fmtDate(r.date)}</time></h4>
        ${r.sections.map((s) => `<h5>${esc(s.title)}</h5><ul>${s.items.map(noteItem).join("")}</ul>`).join("")}
      </article>`).join("")
    : `<div class="notes-empty"><p>릴리즈 노트</p><span>왼쪽에서 앱을 선택하세요.</span></div>`;
  body.scrollTop = 0;
}

// Esc 로 닫기는 <dialog>가 알아서 한다.
function openNotes(id) {
  let box = document.querySelector("dialog.notes");
  if (!box) {
    box = document.createElement("dialog");
    box.className = "notes";
    box.setAttribute("aria-label", "릴리즈 노트");
    box.innerHTML = `<nav class="notes-side" aria-label="앱 선택">
        <h2>릴리즈 노트</h2>
        ${window.APPS.filter((a) => notesFor(a.id).length)
          .map((a) => `<button type="button" data-app="${a.id}">${icon(a, 24)}<span>${esc(a.name)}</span></button>`)
          .join("")}
      </nav>
      <div class="notes-body"></div>
      <button class="notes-close" type="button" aria-label="닫기">${ICON.close}</button>`;
    box.querySelector(".notes-close").addEventListener("click", () => box.close());
    box.querySelectorAll("[data-app]").forEach((b) => b.addEventListener("click", () => showNotes(box, b.dataset.app)));
    document.body.append(box);
  }
  showNotes(box, id);
  box.showModal();
  (box.querySelector('[aria-current="true"]') || box.querySelector(".notes-close")).focus();
}

function renderChrome(current, brandHref = "index.html") {
  const nav = document.querySelector("[data-nav]");
  if (nav) {
    nav.innerHTML = `<div class="wrap">
      <a class="brand" href="${brandHref}"><span class="brand-name">jhljhljhl/Release</span><span class="brand-sub">앱 배포 페이지</span></a>
      <nav class="nav-links">
        ${window.NOTES?.length ? `<button type="button" data-notes>릴리즈 노트</button>` : ""}
        <a href="${GITHUB}" target="_blank" rel="noopener">GitHub</a>
      </nav>
    </div>`;
    nav.querySelector("[data-notes]")?.addEventListener("click", () => openNotes());
  }
  const foot = document.querySelector("[data-foot]");
  if (foot) {
    foot.innerHTML = `<div class="wrap">
      <span>© ${new Date().getFullYear()} LJH</span>
      <button class="copy-mail" type="button" title="눌러서 복사">${EMAIL}</button>
    </div>`;
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    document.body.append(toast);
    let timer;
    foot.querySelector(".copy-mail").addEventListener("click", async () => {
      toast.textContent = (await copyText(EMAIL)) ? "복사되었습니다." : "복사하지 못했습니다.";
      toast.classList.add("show");
      clearTimeout(timer);
      timer = setTimeout(() => toast.classList.remove("show"), 1800);
    });
  }
}
