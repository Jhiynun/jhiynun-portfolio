/* Lays out the site. Content lives in content.js (edit it with edit.html). */
{
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isVid = (f) => /\.(mp4|webm|mov)$/i.test(f || "");
  const img = (f) => "images/" + String(f).split("/").map(encodeURIComponent).join("/");
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  let SITE = window.SITE, PROJECTS = window.PROJECTS, previewing = false;
  try {
    if (localStorage.getItem("garden-preview") === "1") {
      const d = JSON.parse(localStorage.getItem("garden-draft") || "null");
      if (d && d.site && d.projects) { SITE = d.site; PROJECTS = d.projects; previewing = true; }
    }
  } catch (e) {}

  const all = PROJECTS.filter((p) => !p.hidden).map((p, i) => ({ ...p, _i: i }))
    .sort((a, b) => (b.date || "").localeCompare(a.date || "") || a._i - b._i);
  const majors = all.filter((p) => p.major !== false);
  const exhibits = all.filter((p) => p.section === "exhibition");
  const archive = all.filter((p) => p.major === false && p.section !== "exhibition");
  const yr = (d) => (d || "").slice(0, 4);
  const mon = (d) => { if (!d) return ""; const [y, m] = d.split("-"); return m ? MON[+m - 1] + " " + y : y; };
  const linkTo = (p) => "project.html#" + encodeURIComponent(p.id);

  function topbar(active) {
    $("#top").innerHTML = `<a href="index.html">${esc(SITE.name)}</a>
      <nav aria-label="Main">
        <a href="index.html#work"${active === "work" ? ' aria-current="page"' : ""}>Work</a>
        ${exhibits.length ? `<a href="index.html#exhibitions">Exhibitions</a>` : ""}
        ${archive.length ? `<a href="archive.html"${active === "archive" ? ' aria-current="page"' : ""}>Archive</a>` : ""}
        <a href="index.html#about">About</a>
      </nav>`;
  }
  function contactLines() {
    const out = [];
    if (SITE.email) out.push(`Reach out: <button class="copy" type="button" data-copy="${esc(SITE.email)}">${esc(SITE.email)}</button>`);
    if (SITE.instagram) out.push(`Instagram: <a href="${esc(SITE.instagram)}" target="_blank" rel="noopener">@${esc(SITE.instagram.replace(/\/$/, "").split("/").pop())}</a>`);
    if (SITE.linkedin) out.push(`LinkedIn: <a href="${esc(SITE.linkedin)}" target="_blank" rel="noopener">${esc(SITE.linkedin.replace(/\/$/, "").split("/").pop())}</a>`);
    if (SITE.resume) out.push(`<a href="${esc(SITE.resume)}" target="_blank" rel="noopener">Résumé ↗</a>`);
    return out.join("<br>");
  }
  function footer() {
    $("#foot").innerHTML = `<span>© ${new Date().getFullYear()} ${esc(SITE.name)}</span><span>${contactLines().replace(/<br>/g, " · ")}</span>`;
    bindCopy(document);
  }
  function bindCopy(root) {
    root.querySelectorAll("[data-copy]").forEach((b) => (b.onclick = async () => {
      const t = b.dataset.copy;
      try { await navigator.clipboard.writeText(t); b.textContent = "Copied"; setTimeout(() => (b.textContent = t), 1400); }
      catch (e) { const r = document.createRange(); r.selectNodeContents(b); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    }));
  }

  /* ---------- home ---------- */
  function home() {
    topbar("work");
    $("#strip").innerHTML = majors.filter((p) => p.cover).map((p) => `<a href="${linkTo(p)}">
      <img src="${img(p.cover)}" alt="" loading="lazy"><span>${esc(p.title)} <i>${esc(p.category)}</i></span></a>`).join("");

    $("#side").innerHTML = `<p class="me">${esc(SITE.name)} ${esc(SITE.hello || "")}</p>
      ${(SITE.about || []).slice(0, 1).map((t) => `<p>${esc(t)}</p>`).join("")}
      <p>${contactLines()}</p>
      <ul class="idx">${majors.map((p) => `<li><a href="#p-${esc(p.id)}">${esc(p.title)}</a><span>${esc(yr(p.date))}</span></li>`).join("")}</ul>`;
    bindCopy($("#side"));

    $("#feed").innerHTML = majors.map((p) => {
      const pics = [p.cover, ...(p.photos || []).map((w) => w.file).filter((f) => f !== p.cover)].filter((f) => f && !isVid(f));
      const extra = pics.slice(1, 3);
      const media = pics.length
        ? `<div class="media${extra.length < 2 ? " one" : ""}"><a class="main" href="${linkTo(p)}"><img src="${img(pics[0])}" alt="${esc(p.title)}" loading="lazy"${p.coverFit === "whole" ? ' class="fit"' : ""} onload="if(this.naturalHeight>this.naturalWidth*1.2)this.classList.add('tall')"></a>
          ${extra.length === 2 ? `<div class="stack">${extra.map((f) => `<a href="${linkTo(p)}" tabindex="-1"><img src="${img(f)}" alt="" loading="lazy"></a>`).join("")}</div>` : ""}</div>`
        : `<a class="blank" href="${linkTo(p)}">Images coming soon</a>`;
      const t = (p.intro || [])[0] || "";
      return `<article class="item" id="p-${esc(p.id)}">
        <div class="head"><a href="${linkTo(p)}"><b>${esc(p.title)}</b></a><span class="k">(${esc(p.category)})</span><span class="y">${esc(mon(p.date))}</span></div>
        ${media}
        <p>${esc(t)} <a href="${linkTo(p)}">View project →</a></p></article>`;
    }).join("");

    const ex = $("#exhibitions");
    if (ex) {
      ex.hidden = !exhibits.length;
      ex.innerHTML = `<h2>Exhibitions</h2><div class="exh">${exhibits.map((p) => `<a href="${linkTo(p)}">
        ${p.cover ? `<img src="${img(p.cover)}" alt="" loading="lazy">` : `<span class="ph"></span>`}
        <b>${esc(p.title)}</b><span>${esc(mon(p.date))}${p.context ? " · " + esc(p.context) : ""}</span></a>`).join("")}</div>`;
    }

    $("#about").innerHTML = `<div class="about"><div><h2>About</h2><p class="lead">${esc(SITE.aboutLead)}</p>
        ${(SITE.about || []).map((t) => `<p>${esc(t)}</p>`).join("")}</div>
      <dl class="facts">${(SITE.facts || []).map((f) => `<dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd>`).join("")}</dl></div>
      <div class="cv" style="margin-top:clamp(40px,5vw,72px)">${(SITE.cv || []).map((g) => `<section><h3>${esc(g.group)}</h3>
        ${g.items.map((r) => `<div class="r"><b>${esc(r.role)}</b><span>${esc(r.org)}${r.place ? ", " + esc(r.place) : ""}</span><span>${esc(r.when)}</span></div>`).join("")}</section>`).join("")}</div>`;
    footer();
  }

  /* ---------- archive page ---------- */
  function archivePage() {
    topbar("archive");
    const arch = $("#archive");
    arch.hidden = !archive.length;
    arch.innerHTML = `<h1 class="p-title">Archive</h1><p class="p-kind">Smaller projects, studies and earlier work.</p><table class="arch"><tbody>${archive.map((p) => `<tr data-pv="${p.cover ? img(p.cover) : ""}">
      <td>${esc(yr(p.date))}</td><td><a href="${linkTo(p)}">${esc(p.title)}</a></td><td>${esc(p.category)}</td></tr>`).join("")}</tbody></table>
      <img class="pv" alt="" hidden>`;
    const pv = $(".pv", arch);
    arch.querySelectorAll("tr").forEach((tr) => {
      tr.addEventListener("mousemove", (e) => { if (!tr.dataset.pv) return; pv.hidden = false; if (pv.getAttribute("src") !== tr.dataset.pv) pv.src = tr.dataset.pv; pv.style.left = e.clientX + 18 + "px"; pv.style.top = e.clientY - 60 + "px"; pv.style.opacity = 1; });
      tr.addEventListener("mouseleave", () => (pv.style.opacity = 0));
    });

    $("#side").innerHTML = `<p class="me">${esc(SITE.name)} ${esc(SITE.hello || "")}</p><p>${contactLines()}</p>`;
    bindCopy($("#side"));
    footer();
  }

  /* ---------- project ---------- */
  let photos = [], cur = 0, lastFocus = null;
  function project() {
    topbar("work");
    const render = () => {
      const id = decodeURIComponent((location.hash || "").slice(1));
      const i = Math.max(0, all.findIndex((p) => p.id === id));
      const p = all[i]; if (!p) return;
      const prev = all[i - 1], next = all[i + 1];
      document.title = p.title + " · " + SITE.name;
      const items = p.photos || [];
      const proc = p.process || [];
      photos = items.filter((w) => !isVid(w.file)).concat(proc);
      const meta = [["Date", mon(p.date)], ["Role", p.role], ["Context", p.context]].filter((m) => m[1]);
      $("#main").innerHTML = `<h1 class="p-title">${esc(p.title)}</h1><p class="p-kind">(${esc(p.category)})</p>
        <div class="p-text">${(p.intro || []).map((t) => `<p>${esc(t)}</p>`).join("")}</div>
        ${viewerHTML(p.deck, "Watch the presentation", "deck")}${viewerHTML(p.book, "Read the book", "")}
        <div class="gal">${items.map((w) => {
          const cap = w.title ? `<span class="cap">${esc(w.title)}${w.details ? " · " + esc(w.details) : ""}</span>` : "";
          const cls = w.whole || items.length === 1 ? "w" : "";
          if (isVid(w.file)) return `<div class="vid ${cls}"><video src="${img(w.file)}" autoplay muted loop playsinline preload="metadata" aria-label="${esc(w.title || "Video")}"></video>${cap}</div>`;
          return `<button type="button" class="${cls}" data-k="${photos.indexOf(w)}"><img src="${img(w.file)}" alt="${esc(w.title)}" loading="lazy">${cap}</button>`;
        }).join("")}${proc.length ? `<h2 class="gal-h">Process</h2>` + proc.map((w) => `<button type="button" class="${w.whole ? "w" : ""}" data-k="${photos.indexOf(w)}"><img src="${img(w.file)}" alt="${esc(w.title)}" loading="lazy">${w.title ? `<span class="cap">${esc(w.title)}${w.details ? " · " + esc(w.details) : ""}</span>` : ""}</button>`).join("") : ""}</div>`;
      $("#side").innerHTML = `<dl class="meta">${meta.map((m) => `<dt>${esc(m[0])}</dt><dd>${esc(m[1])}</dd>`).join("")}</dl>
        ${(p.links || []).length ? `<ul class="links">${p.links.map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a></li>`).join("")}</ul>` : ""}
        <div class="nav2">${prev ? `<a href="${linkTo(prev)}">← ${esc(prev.title)}</a>` : ""}${next ? `<a href="${linkTo(next)}">${esc(next.title)} →</a>` : ""}
        ${p.section !== "exhibition" && p.major === false ? `<a href="archive.html">Archive</a>` : `<a href="index.html#${p.section === "exhibition" ? "exhibitions" : "p-" + esc(p.id)}">All work</a>`}</div>`;
      document.querySelectorAll(".gal button").forEach((b) => b.addEventListener("click", () => openLB(+b.dataset.k)));
      document.querySelectorAll(".book").forEach((el) => book(el, el.classList.contains("deck") ? p.deck : p.book, el.classList.contains("deck")));
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", () => { closeLB(); render(); });
    render();
    footer();
    $("#lb-close").onclick = closeLB;
    $("#lb-prev").onclick = () => show(cur - 1);
    $("#lb-next").onclick = () => show(cur + 1);
    document.addEventListener("keydown", (e) => {
      if ($("#lb").hidden) return;
      if (e.key === "Escape") closeLB();
      if (e.key === "ArrowRight") show(cur + 1);
      if (e.key === "ArrowLeft") show(cur - 1);
    });
  }
  /* ---------- flip book ---------- */
  function viewerHTML(d, label, kind) {
    if (!d || !(d.pages || []).length) return "";
    label = d.label || label;
    return `<section class="book${kind ? " " + kind : ""}" aria-label="${esc(label)}">
          <div class="book-bar"><b>${esc(label)}</b><span class="book-n" aria-live="polite"></span>
            <span class="book-ctl"><button type="button" class="book-prev" aria-label="Previous">←</button><button type="button" class="book-next" aria-label="Next">→</button><button type="button" class="book-full">Full screen</button></span></div>
          <div class="book-stage"><div class="book-spread"></div></div>
          <p class="book-hint">${kind === "deck" ? "Click the slide or use the arrow keys." : "Click the right page to turn, or use the arrow keys."}</p></section>`;
  }
  const bookKeys = [];
  document.addEventListener("keydown", (e) => {
    if (!$("#lb") || !$("#lb").hidden) return;
    if (!["ArrowRight", "ArrowLeft", "Escape"].includes(e.key)) return;
    const live = bookKeys.filter((b) => document.body.contains(b.root));
    let v = live.find((b) => b.root.classList.contains("full"));
    if (!v) {
      let best = Infinity;
      live.forEach((b) => { const r = b.root.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const d = Math.abs((r.top + r.bottom) / 2 - innerHeight / 2); if (d < best) { best = d; v = b; } });
    }
    if (!v) return;
    if (e.key === "ArrowRight") v.turn(1);
    if (e.key === "ArrowLeft") v.turn(-1);
    if (e.key === "Escape" && v.root.classList.contains("full")) v.full.click();
  });
  function book(root, data, slides) {
    const pages = data.pages, ratio = data.ratio || 0.7;
    const spreadEl = $(".book-spread", root), stage = $(".book-stage", root);
    const single = () => slides || window.matchMedia("(max-width:700px)").matches;
    // spreads: cover alone on the right, then pairs, last page alone on the left
    const spreads = [];
    if (data.pairs) { for (let i = 0; i < pages.length; i += 2) spreads.push([i, i + 1 < pages.length ? i + 1 : null]); }
    else { spreads.push([null, 0]); for (let i = 1; i < pages.length; i += 2) spreads.push([i, i + 1 < pages.length ? i + 1 : null]); }
    let s = 0, pg = 0, busy = false;
    const pic = (i) => (i === null || i === undefined ? "" : `<img src="${img(pages[i])}" alt="Page ${i + 1}" draggable="false">`);
    const preload = (i) => { if (pages[i]) { const im = new Image(); im.src = img(pages[i]); } };
    function size() {
      const w = stage.clientWidth, h = Math.min(window.innerHeight * (root.classList.contains("full") ? 0.82 : 0.78), 1100);
      const per = single() ? 1 : 2;
      let pw = Math.min(w / per, h * ratio);
      spreadEl.style.width = pw * per + "px"; spreadEl.style.height = pw / ratio + "px";
    }
    function draw() {
      size();
      if (single()) {
        spreadEl.className = "book-spread one";
        spreadEl.innerHTML = `<div class="pg r">${pic(pg)}</div>`;
        $(".book-n", root).textContent = `${pg + 1} / ${pages.length}`;
        preload(pg + 1); preload(pg - 1);
        return;
      }
      const [L, R] = spreads[s];
      spreadEl.className = "book-spread";
      spreadEl.innerHTML = `<div class="pg l${L === null ? " empty" : ""}">${pic(L)}</div><div class="pg r${R === null ? " empty" : ""}">${pic(R)}</div>`;
      $(".book-n", root).textContent = [L, R].filter((x) => x !== null).map((x) => x + 1).join("–") + " / " + pages.length;
      (spreads[s + 1] || []).concat(spreads[s - 1] || []).forEach(preload);
    }
    function turn(dir) {
      if (busy) return;
      if (single()) { const n = pg + dir; if (n < 0 || n >= pages.length) return; pg = n; draw(); return; }
      const n = s + dir; if (n < 0 || n >= spreads.length) return;
      const reduce = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
      if (reduce) { s = n; pg = spreads[s][0] ?? spreads[s][1]; draw(); return; }
      busy = true;
      const [cL, cR] = spreads[s], [nL, nR] = spreads[n];
      const under = dir > 0 ? $(".pg.r", spreadEl) : $(".pg.l", spreadEl);
      const nextUnder = dir > 0 ? nR : nL;
      under.innerHTML = pic(nextUnder); under.classList.toggle("empty", nextUnder === null);
      const leaf = document.createElement("div");
      leaf.className = "leaf " + (dir > 0 ? "fwd" : "back");
      leaf.innerHTML = `<div class="face front">${pic(dir > 0 ? cR : cL)}</div><div class="face backface">${pic(dir > 0 ? nL : nR)}</div>`;
      spreadEl.appendChild(leaf);
      requestAnimationFrame(() => requestAnimationFrame(() => leaf.classList.add("go")));
      setTimeout(() => { s = n; pg = spreads[s][0] ?? spreads[s][1]; busy = false; draw(); }, 620);
    }
    $(".book-prev", root).onclick = () => turn(-1);
    $(".book-next", root).onclick = () => turn(1);
    spreadEl.onclick = (e) => { const r = spreadEl.getBoundingClientRect(); turn(e.clientX - r.left > r.width / (slides ? 3 : 2) ? 1 : -1); };
    let x0 = null;
    spreadEl.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
    spreadEl.addEventListener("touchend", (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) turn(dx < 0 ? 1 : -1); x0 = null; });
    const full = $(".book-full", root);
    full.onclick = () => { const on = root.classList.toggle("full"); full.textContent = on ? "Close" : "Full screen"; document.body.style.overflow = on ? "hidden" : ""; draw(); };
    for (let i = bookKeys.length - 1; i >= 0; i--) if (!document.body.contains(bookKeys[i].root)) bookKeys.splice(i, 1);
    bookKeys.push({ root, turn, full });
    let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => document.body.contains(root) && draw(), 120); });
    draw();
  }

  function show(k) {
    cur = (k + photos.length) % photos.length;
    const w = photos[cur];
    $("#lb-img").src = img(w.file); $("#lb-img").alt = w.title || "";
    $("#lb-cap").textContent = [w.title, w.details, w.note].filter(Boolean).join(" · ");
    $("#lb-count").textContent = cur + 1 + " / " + photos.length;
  }
  function openLB(k) { lastFocus = document.activeElement; show(k); $("#lb").hidden = false; document.body.style.overflow = "hidden"; $("#lb-close").focus(); }
  function closeLB() { const lb = $("#lb"); if (!lb || lb.hidden) return; lb.hidden = true; document.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); }

  if (previewing) {
    const n = document.createElement("div");
    n.className = "preview-note";
    n.innerHTML = 'Previewing your unsaved edits<button type="button">Stop preview</button>';
    n.querySelector("button").onclick = () => { try { localStorage.removeItem("garden-preview"); } catch (e) {} location.reload(); };
    document.body.appendChild(n);
  }

  if (document.getElementById("lb")) project(); else if (document.body.dataset.page === "archive") archivePage(); else home();
}
