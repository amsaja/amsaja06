/* FOLIO — data-driven magazine portfolio, no external libraries */
"use strict";
const byId = id => document.getElementById(id);
const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const safeUrl = value => {
  if (!value) return "";
  try {
    const url = new URL(String(value), document.baseURI);
    return ["http:","https:"].includes(url.protocol) ? url.href : "";
  } catch { return ""; }
};
const safeAsset = value => /^assets\/images\/[\w.-]+\.(?:jpe?g|png|webp|svg)$/i.test(String(value || "")) ? String(value) : "";
const put = (id,html) => { const node=byId(id); if(node)node.innerHTML=html; };
const putText = (id,text) => { const node=byId(id); if(node)node.textContent=text ?? ""; };
const join = (...values) => values.filter(Boolean).map(esc).join(" · ");
const ext = url => {
  const safe=safeUrl(url);
  return safe ? ` href="${esc(safe)}" target="_blank" rel="noopener noreferrer"` : "";
};
function linked(tag,cls,url,html) {
  const t=safeUrl(url) ? tag : "div";
  return `<${t} class="${cls}"${ext(url)}>${html}</${t}>`;
}
function img(src,alt) {
  const path=safeAsset(src);
  return path ? `<img src="${esc(path)}" alt="${esc(alt)}" loading="lazy">` : "";
}
function record(year,title,detail) {
  return `<div class="record-row"><time>${esc(year || "—")}</time><div><strong>${esc(title)}</strong>${detail ? `<small>${esc(detail)}</small>` : ""}</div></div>`;
}
function editorialRow(date,title,detail,url) {
  return linked("a","editorial-row",url,`<time>${esc(date || "—")}</time><span class="editorial-row-main"><strong>${esc(title)}</strong>${detail ? `<small>${esc(detail)}</small>` : ""}</span><span class="editorial-arrow" aria-hidden="true">${safeUrl(url) ? "↗" : "—"}</span>`);
}
async function load(name) {
  const response=await fetch("data/"+name+".json",{cache:"no-store"});
  if(!response.ok)throw Error(name+": HTTP "+response.status);
  return response.json();
}
function renderNow(works) {
  const serial=(works.serial_novels || []).find(x=>x.status==="연재 중") || (works.serial_novels || [])[0];
  if(!serial){put("serial-content",'<p>현재 연재 중인 작품은 없습니다.</p>');put("serial-timeline","");return;}
  const episodes=serial.episodes || [];
  const first=episodes.find(e=>safeUrl(e.url));
  put("serial-content",`<span class="serial-tag">CURRENTLY SERIALIZING</span><h3>「${esc(serial.title)}」</h3>
    <p>${join(serial.type,serial.publication,serial.period)}</p>
    <p class="serial-description">${esc(serial.description || "")}</p>
    <span class="serial-award">${esc(serial.award || "")}</span>
    ${first ? `<a class="primary-link"${ext(first.url)}>연재 읽으러 가기 <span aria-hidden="true">↗</span></a>` : ""}`);
  const schedule=[{date:"2026.12.01",label:"1회"},{date:"2027.01.01",label:"2회"},{date:"2027.02.01",label:"3회"}];
  put("serial-timeline",schedule.map(item=>{
    const ep=episodes.find(e=>e.label===item.label || e.date===item.date);
    const url=ep&&safeUrl(ep.url);
    return `<div class="timeline-entry"><span>${esc(item.label)} / ${url?"공개":"공개 예정"}</span><strong>${esc(item.date)}</strong>
      ${url ? `<a${ext(url)}>해당 회차 읽기 ↗</a>` : `<small>연재 링크는 공개 후 추가됩니다.</small>`}</div>`;
  }).join(""));
}
function renderBooks(works,translations,config) {
  const covers=config.book_covers || {};
  put("books-grid",(works.books || []).map((book,i)=>{
    const cover=book.cover || covers[book.title] || "";
    const visual=img(cover,book.title+" 책 표지") || `<span class="book-placeholder">${esc(book.title)}</span>`;
    return linked("a","book-card",book.url,`<span class="book-card-top"><span>BOOK ${String(i+1).padStart(2,"0")}</span><span>${esc(book.year || "")}</span></span>
      <span class="book-visual">${visual}</span><span class="book-kind">${join(book.type,book.publisher)}</span>
      <strong>『${esc(book.title)}』</strong>${book.description ? `<p class="book-description">${esc(book.description)}</p>` : ""}
      <span class="book-publisher">${safeUrl(book.url)?"책 정보 보기 ↗":""}</span>`);
  }).join(""));
  put("translations-grid",translations.map(edition=>linked("a","translation-card",edition.url,`<span class="translation-image">${img(edition.cover,edition.language+"판 "+edition.title+" 표지")}</span>
    <span class="translation-details"><span class="overline">${esc(edition.language)} EDITION</span><strong>${esc(edition.title)}</strong>
    <small>${join(edition.publisher,edition.year,edition.status)}</small><span class="read-more">${safeUrl(edition.url)?"책 정보 보기 ↗":""}</span></span>`)).join(""));
}
function renderWriting(works,columns) {
  const fiction=works.short_fiction || [];
  const featured=fiction[0];
  if(featured){
    put("writing-feature",`<div class="writing-feature-label"><span>FEATURED FICTION / ${esc(featured.year)}</span><strong>New<br>fiction.</strong></div>
      <div class="writing-feature-copy"><small>RECENTLY PUBLISHED</small><h3>「${esc(featured.title)}」</h3><p>${esc(featured.publication || "")}</p>
      ${safeUrl(featured.url)?`<a${ext(featured.url)}>작품 보기 ↗</a>`:""}</div>`);
  }
  put("fiction-list",fiction.map(x=>editorialRow(x.year,"「"+x.title+"」",x.publication || x.status,x.url)).join(""));
  put("columns-list",columns.map(x=>editorialRow(x.date,x.title,x.publication,x.url)).join(""));
}
function renderAbout(profile,awards,selected,blurbs) {
  putText("about-intro",profile.focus || "2024년 《국제신문》 신춘문예로 등단한 소설가 김슬기입니다.");
  for(const [id,url] of [["about-instagram",profile.instagram],["about-blog",profile.blog]]){
    const el=byId(id), safe=safeUrl(url);
    if(el){if(safe)el.href=safe;else el.removeAttribute("href");}
  }
  const mainAwards=awards.slice(0,4);
  put("awards-list",mainAwards.map(x=>record(x.year,x.title,x.result)).join(""));
  put("awards-more",awards.slice(4).map(x=>record(x.year,x.title,x.result)).join("") || '<p class="empty-state">추가 기록이 없습니다.</p>');
  put("activities-list",selected.map(x=>record(x.year,x.title,joinPlain(x.type,x.detail))).join(""));
  put("blurbs-list",blurbs.map(x=>record(x.year,"『"+x.title+"』",[x.author,x.publisher,x.role].filter(Boolean).join(" · "))).join("") || '<p class="empty-state">등록된 기록이 없습니다.</p>');
  const email=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email || "") ? profile.email : "amsajabooks@naver.com";
  const link=byId("contact-email");
  if(link){link.href="mailto:"+email;link.textContent=email+" ↗";}
}
function joinPlain(...values){return values.filter(Boolean).join(" · ");}
function renderEncounters(talks,press) {
  const highlights=talks.flatMap(group=>(group.items || []).filter(x=>Number.isInteger(x.highlight_order)).map(x=>({...x,group:group.label})));
  const orders=[...new Set(highlights.map(x=>x.highlight_order))].sort((a,b)=>a-b);
  put("talk-highlights",orders.map(order=>{
    const rows=highlights.filter(x=>x.highlight_order===order);
    return record(rows[0]?.year,rows[0]?.place,rows.map(x=>joinPlain(x.title,x.detail)).join(" / "));
  }).join(""));
  put("talks-all",talks.map(group=>`<div class="talk-group"><h4 class="overline">${esc(group.label)}</h4>
    ${(group.items || []).map(x=>record(x.year,x.place,joinPlain(x.title,x.detail,x.region))).join("")}</div>`).join(""));
  put("press-list",press.slice(0,5).map(x=>editorialRow(x.date,x.title,joinPlain(x.source,x.type),x.url)).join(""));
}
function archiveItems(d) {
  const w=d.works || {};
  const rows=[
    ...(w.serial_novels || []).map(x=>({cat:"작품",date:x.start_date || x.year,title:"「"+x.title+"」",detail:joinPlain(x.type,x.publication,x.status,x.award),url:(x.episodes || [])[0]?.url || ""})),
    ...(w.books || []).map(x=>({cat:"작품",date:x.year,title:"『"+x.title+"』",detail:joinPlain(x.type,x.publisher),url:x.url})),
    ...(w.short_fiction || []).map(x=>({cat:"작품",date:x.year,title:"「"+x.title+"」",detail:x.publication || x.status,url:x.url})),
    ...(d.columns || []).map(x=>({cat:"칼럼",date:x.date,title:x.title,detail:x.publication,url:x.url})),
    ...(d.talks || []).flatMap(g=>(g.items || []).map(x=>({cat:"강연",date:x.year || "",title:joinPlain(x.place,x.title),detail:joinPlain(x.detail,g.label),url:""}))),
    ...(d.awards || []).map(x=>({cat:"수상",date:x.year,title:x.title,detail:x.result,url:""})),
    ...(d.press || []).map(x=>({cat:"기사",date:x.date,title:x.title,detail:joinPlain(x.source,x.type),url:x.url})),
    ...(d.translations || []).map(x=>({cat:"번역",date:x.year,title:x.title,detail:joinPlain(x.language,x.publisher,x.status),url:x.url})),
    ...(d.blurbs || []).map(x=>({cat:"추천사",date:x.year,title:"『"+x.title+"』 추천사",detail:joinPlain(x.author,x.publisher),url:x.url}))
  ];
  return rows.sort((a,b)=>String(b.date || "0000").localeCompare(String(a.date || "0000")));
}
let allArchive=[],currentFilter="전체";
function renderArchive(){
  const query=(byId("archive-search")?.value || "").trim().toLocaleLowerCase();
  const filtered=allArchive.filter(x=>(currentFilter==="전체"||x.cat===currentFilter) &&
    (!query || [x.date,x.title,x.detail,x.cat].some(s=>String(s||"").toLocaleLowerCase().includes(query))));
  putText("archive-count",filtered.length+"개의 기록"+(query?" · 검색 결과":""));
  put("archive-list",filtered.length ? filtered.map(x=>linked("a","archive-row",x.url,`<time>${esc(x.date || "—")}</time>
    <span class="archive-category">${esc(x.cat)}</span><span class="archive-row-main"><strong>${esc(x.title)}</strong><small>${esc(x.detail || "")}</small></span>
    <span class="editorial-arrow" aria-hidden="true">${safeUrl(x.url)?"↗":""}</span>`)).join("") : '<p class="empty-state">일치하는 기록이 없습니다. 검색어나 분류를 바꿔보세요.</p>');
}
async function renderData(){
  const names=["works","translations","columns","profile","awards","selected","talks","press","blurbs","meta","preview-config"];
  const defaults={works:{books:[],short_fiction:[],serial_novels:[]},translations:[],columns:[],profile:{},awards:[],selected:[],talks:[],press:[],blurbs:[],meta:{}, "preview-config":{}};
  const results=await Promise.allSettled(names.map(load));
  const d={...defaults};
  results.forEach((result,i)=>{if(result.status==="fulfilled")d[names[i]]=result.value;else console.warn("콘텐츠 일부를 불러오지 못했습니다:",names[i],result.reason);});
  try {
    renderNow(d.works);
    renderBooks(d.works,d.translations,d["preview-config"]);
    renderWriting(d.works,d.columns);
    renderAbout(d.profile,d.awards,d.selected,d.blurbs);
    renderEncounters(d.talks,d.press);
    allArchive=archiveItems(d);
    renderArchive();
    putText("updated","UPDATED "+(d.meta.updated || "2026"));
    const missing=results.filter(x=>x.status==="rejected").length;
    if(missing){
      const error=document.createElement("p");
      error.className="load-error";
      error.textContent="일부 기록을 불러오지 못했습니다. 새로고침하면 다시 시도합니다.";
      byId("archive-list")?.prepend(error);
    }
  } catch(error){
    console.error("포트폴리오 콘텐츠 렌더링 오류",error);
    const el=document.createElement("p");
    el.className="load-error";
    el.textContent="콘텐츠 표시 중 문제가 생겼습니다. 새로고침해 주세요.";
    byId("main")?.prepend(el);
  }
}
/* Chapter routing: real URL hashes, back/forward support, normal vertical scrolling within each chapter. */
const pages=Array.from(document.querySelectorAll(".page[data-page]"));
const order=pages.map(page=>page.dataset.page);
let activePage="cover";
function chapterFromHash(){
  const value=decodeURIComponent(location.hash.replace(/^#/,""));
  return order.includes(value)?value:"cover";
}
function showChapter(id,{push=false,focus=false}={}){
  if(!order.includes(id))return;
  const before=order.indexOf(activePage),after=order.indexOf(id);
  const isDifferent=activePage!==id;
  for(const page of pages){
    const selected=page.dataset.page===id;
    page.hidden=!selected;
    page.classList.toggle("is-active",selected);
    page.classList.toggle("from-back",selected&&before>after);
  }
  activePage=id;
  document.body.dataset.chapter=id;
  putText("chapter-counter",id==="cover"?"COVER / 06":String(after).padStart(2,"0")+" / 06");
  const progress=byId("chapter-progress");
  if(progress)progress.style.width=(after/6*100)+"%";
  document.querySelectorAll("[data-go]").forEach(a=>{
    if(a.getAttribute("data-go")===id)a.setAttribute("aria-current","page");
    else a.removeAttribute("aria-current");
  });
  if(push && location.hash!=="#"+id)history.pushState({chapter:id},"","#"+id);
  if(isDifferent || focus){
    window.scrollTo(0,0);
    if(focus){
      const heading=pages[after].querySelector("h1,h2");
      if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
    }
  }
}
document.addEventListener("click",event=>{
  const link=event.target.closest("[data-go]");
  if(!link)return;
  const id=link.getAttribute("data-go");
  if(!order.includes(id))return;
  event.preventDefault();
  showChapter(id,{push:true,focus:true});
});
window.addEventListener("popstate",()=>showChapter(chapterFromHash()));
window.addEventListener("hashchange",()=>showChapter(chapterFromHash()));
byId("archive-search")?.addEventListener("input",renderArchive);
byId("archive-filters")?.addEventListener("click",event=>{
  const button=event.target.closest("button[data-filter]");
  if(!button)return;
  currentFilter=button.dataset.filter;
  byId("archive-filters").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
  renderArchive();
});
showChapter(chapterFromHash());
renderData();
