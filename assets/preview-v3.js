/* Playful editorial preview — data-driven, standalone from the production homepage. */
"use strict";
const $ = id => document.getElementById(id);
const DATA = ["profile","works","selected","awards","translations","blurbs","columns","talks","press","meta","preview-config"];
const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeLink = value => {
  if (!value) return "";
  try {
    const u = new URL(String(value), document.baseURI);
    return ["http:","https:"].includes(u.protocol) ? u.href : "";
  } catch { return ""; }
};
const asset = value => /^assets\/images\/[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp|svg)$/i.test(String(value || "")) ? String(value) : "";
const attrs = value => safeLink(value) ? ` href="${escapeHTML(safeLink(value))}" target="_blank" rel="noopener noreferrer"` : "";
const image = (src, alt) => asset(src) ? `<img src="${escapeHTML(asset(src))}" alt="${escapeHTML(alt)}" loading="lazy">` : "";
const text = (...parts) => parts.filter(Boolean).map(escapeHTML).join(" · ");
const set = (id, html) => { const el = $(id); if (el) el.innerHTML = html; };
const setText = (id, value) => { const el = $(id); if (el) el.textContent = value ?? ""; };
async function getData(name) {
  const response = await fetch("data/" + name + ".json", {cache:"no-store"});
  if (!response.ok) throw new Error(name + ": HTTP " + response.status);
  return response.json();
}
function linkedCard(tagClass, href, contents) {
  const tag = safeLink(href) ? "a" : "div";
  return `<${tag} class="${tagClass}"${attrs(href)}>${contents}</${tag}>`;
}
function bookCover(book, config) {
  return book.cover || (config.book_covers || {})[book.title] || "";
}
function renderSpotlight(works) {
  const serials = works.serial_novels || [];
  const current = serials.find(s => s.status === "연재 중") || serials[0];
  if (!current) { $("spotlight").hidden = true; return; }
  const episodes = current.episodes || [];
  const episodeLinks = episodes.filter(e => safeLink(e.url)).map(e =>
    `<a${attrs(e.url)}>${escapeHTML(e.label || e.date || "읽기")} 읽기 ↗</a>`).join("");
  const primary = episodes.find(e => safeLink(e.url));
  set("spotlight-content",`<h3 class="spotlight-title">「${escapeHTML(current.title)}」</h3>
    <p class="spotlight-description">${escapeHTML([current.type,current.publication,current.period].filter(Boolean).join(" · "))}</p>
    <p class="spotlight-description">${escapeHTML(current.description || "")}</p>
    ${current.award ? `<span class="spotlight-award">✳ ${escapeHTML(current.award)}</span>` : ""}
    ${episodeLinks ? `<div class="episode-links" aria-label="연재 회차">${episodeLinks}</div>` : ""}
    <a class="spotlight-cta" href="${primary ? escapeHTML(safeLink(primary.url)) : "#books"}"${primary ? ' target="_blank" rel="noopener noreferrer"' : ""}>지금 작품 읽기 <span aria-hidden="true">↗</span></a>`);
}
function renderEditorial(works,columns,config) {
  const book = (works.books || []).find(b => b.title === config.featured_book) || (works.books || []).find(b => b.featured) || (works.books || [])[0];
  if (book) {
    const cover = bookCover(book,config);
    set("ed-book", linkedCard("ed-book-link",book.url,`<span class="ed-card-top">01 / THE BOOK <span aria-hidden="true">↗</span></span>
      <span class="ed-book-image">${image(cover,book.title + " 책 표지")}</span>
      <span class="ed-book-bottom"><small>${text(book.type,book.year)}</small><strong>『${escapeHTML(book.title)}』</strong><span class="card-link">책 정보 보기 ↗</span></span>`));
  }
  const fiction = (works.short_fiction || []).find(f => f.title === config.featured_fiction) || (works.short_fiction || [])[0];
  if (fiction) set("ed-fiction",linkedCard("ed-fiction-link",fiction.url,`<span class="ed-card-top">02 / FRESH FICTION <span aria-hidden="true">↗</span></span>
    <span class="ed-fiction-bottom"><small>NEW FICTION · ${escapeHTML(fiction.year)}</small><strong>「${escapeHTML(fiction.title)}」</strong><span>${escapeHTML(fiction.publication || "")} · 읽기 ↗</span></span>`));
  const column = columns[0];
  if (column) set("ed-column",linkedCard("ed-column-link",column.url,`<span class="ed-card-top">04 / THE COLUMN <span aria-hidden="true">↗</span></span>
    <span class="ed-column-bottom"><small>${escapeHTML(column.publication || "")}</small><strong>${escapeHTML(column.title)}</strong><span>최근 칼럼 읽기 ↗</span></span>`));
}
function renderBooks(works,translations,config) {
  set("book-shelf",(works.books || []).map((book,i) => {
    const cover=bookCover(book,config);
    return linkedCard("book-card",book.url,`<span class="book-number"><span>VOL. ${String(i+1).padStart(2,"0")}</span><span aria-hidden="true">↗</span></span>
      <span class="book-cover">${image(cover,book.title+" 표지") || `<span class="book-placeholder">${escapeHTML(book.title)}</span>`}</span>
      <span class="book-meta">${text(book.type,book.year)}</span><strong>『${escapeHTML(book.title)}』</strong><span class="book-publisher">${escapeHTML(book.publisher || "")}</span>`);
  }).join(""));
  set("translation-shelf",translations.map(edition => linkedCard("translation-card",edition.url,`<span class="translation-cover">${image(edition.cover,edition.language+"판 "+edition.title+" 표지")}</span>
    <span class="translation-info"><span class="translation-label">${escapeHTML(edition.language)} EDITION</span>
    <strong>${escapeHTML(edition.title)}</strong><small>${text(edition.publisher,edition.status,edition.year)}</small><span>${safeLink(edition.url) ? "책 정보 보기 ↗" : ""}</span></span>`)).join(""));
}
function writingItem(year,title,detail,url) {
  const tag=safeLink(url)?"a":"div";
  return `<${tag} class="story-item"${attrs(url)}><span class="story-year">${escapeHTML(year)}</span>
    <span class="story-item-main"><strong>${escapeHTML(title)}</strong><small>${escapeHTML(detail || "")}</small></span>
    <span class="story-arrow" aria-hidden="true">${safeLink(url) ? "↗" : "—"}</span></${tag}>`;
}
function renderWriting(works,columns) {
  set("fiction-list",(works.short_fiction || []).slice(0,4).map(f => writingItem(f.year,"「"+f.title+"」",f.publication || f.status,f.url)).join(""));
  set("column-list",columns.slice(0,3).map(c => writingItem((c.date || "").slice(0,4),c.title,c.publication,c.url)).join(""));
}
function record(year,title,detail) {
  return `<div class="credential-row"><time>${escapeHTML(year || "—")}</time><span><strong>${escapeHTML(title)}</strong>${detail ? `<small>${escapeHTML(detail)}</small>` : ""}</span></div>`;
}
function renderAbout(profile,awards,selected,blurbs) {
  setText("hero-bio",profile.focus || "");
  setText("about-bio",profile.focus || "");
  set("awards-list",awards.slice(0,4).map(a => record(a.year,a.title,a.result)).join(""));
  set("selected-list",selected.map(s => record(s.year,s.title,[s.type,s.detail].filter(Boolean).join(" · "))).join(""));
  set("blurbs-list",blurbs.map(b => record(b.year,"『"+b.title+"』",[b.author,b.publisher,b.role].filter(Boolean).join(" · "))).join(""));
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email || "") ? profile.email : "amsajabooks@naver.com";
  $("contact-email").href="mailto:"+email;
  set("contact-email",escapeHTML(email)+' <span aria-hidden="true">↗</span>');
  for(const [id,url] of [["about-instagram",profile.instagram],["social-instagram",profile.instagram],["about-blog",profile.blog],["social-blog",profile.blog]]){
    const el=$(id);if(el){const safe=safeLink(url);if(safe)el.href=safe;else el.removeAttribute("href");}
  }
}
function renderTalks(talks) {
  const highlights=talks.flatMap(group => (group.items || []).filter(x => Number.isInteger(x.highlight_order)).map(x => ({...x,groupLabel:group.label})));
  const orders=[...new Set(highlights.map(x => x.highlight_order))].sort((a,b)=>a-b);
  set("talk-highlights",orders.map(order => {
    const group=highlights.filter(x=>x.highlight_order===order);
    return `<div class="talk-highlight"><span class="talk-highlight-year">${escapeHTML(group[0]?.year || "—")}</span>
      <span class="talk-highlight-main"><strong>${escapeHTML(group[0]?.place || "")}</strong>
      ${group.map(x=>`<span>${escapeHTML(x.title)}${x.detail ? " · "+escapeHTML(x.detail) : ""}</span>`).join("")}</span></div>`;
  }).join(""));
  set("talks-list",talks.map(group => `<div class="talk-group"><h4>${escapeHTML(group.label)}</h4>
    ${(group.items || []).map(item=>`<div class="talk-item"><span><strong>${escapeHTML(item.place)}</strong><br><small>${text(item.year,item.region)}</small></span>
      <span>${escapeHTML(item.title)}${item.detail ? `<br><small>${escapeHTML(item.detail)}</small>` : ""}</span></div>`).join("")}</div>`).join(""));
}
function renderPress(press) {
  set("press-list",press.slice(0,4).map(item=>linkedCard("press-item",item.url,`<time>${escapeHTML(item.date || "")}</time>
    <span><strong>${escapeHTML(item.title)}</strong><small>${text(item.source,item.type)}</small></span>
    <span class="press-action">${safeLink(item.url) ? "↗" : ""}</span>`)).join(""));
}
function initMobileMenu(){
  const menu=document.querySelector(".mobile-menu");
  if(!menu)return;
  menu.addEventListener("click",event=>{if(event.target.closest("a"))menu.open=false;});
  document.addEventListener("keydown",event=>{if(event.key==="Escape")menu.open=false;});
  document.addEventListener("click",event=>{if(menu.open&&!menu.contains(event.target))menu.open=false;});
}
async function render(){
  try{
    const loaded=await Promise.all(DATA.map(getData));
    const d=Object.fromEntries(DATA.map((name,i)=>[name,loaded[i]]));
    const config=d["preview-config"] || {};
    if(asset(config.hero_photo))$("hero-image").src=config.hero_photo;
    if(asset(config.about_photo))$("about-photo").src=config.about_photo;
    if(asset(config.talk_photo))document.querySelector(".talk-hero img").src=config.talk_photo;
    renderSpotlight(d.works);
    renderEditorial(d.works,d.columns,config);
    renderBooks(d.works,d.translations,config);
    renderWriting(d.works,d.columns);
    renderAbout(d.profile,d.awards,d.selected,d.blurbs);
    renderTalks(d.talks);
    renderPress(d.press);
    setText("updated","UPDATED "+(d.meta.updated || ""));
  }catch(error){
    console.error("미리보기 데이터 로딩 실패",error);
    const p=document.createElement("p");p.className="load-error";p.textContent="콘텐츠를 불러오지 못했습니다. 잠시 후 새로고침해 주세요.";
    p.style.cssText="padding:20px;background:#ffdbce;color:#1a1b1b;text-align:center";
    document.querySelector("main")?.prepend(p);
  }
}
initMobileMenu();
render();
