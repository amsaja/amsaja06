
const $ = (id) => document.getElementById(id);

const DATA_FILES = {
  profile: "data/profile.json",
  selected: "data/selected.json",
  works: "data/works.json",
  awards: "data/awards.json",
  translations: "data/translations.json",
  blurbs: "data/blurbs.json",
  columns: "data/columns.json",
  talks: "data/talks.json",
  press: "data/press.json",
  meta: "data/meta.json"
};

async function loadJSON(path) {
  // GitHub Pages/CDN/browser caching can otherwise delay data-only updates.
  const response = await fetch(path, { cache: "no-store" });
  if (!response.ok) throw new Error(`${path} 불러오기 실패: ${response.status}`);
  return response.json();
}

function external(url, text) {
  return url
    ? `<a href="${url}" target="_blank" rel="noopener">${text}</a>`
    : text;
}

function row({year="", title="", sub="", right="", url=""}) {
  return `<div class="row ${url ? "linked" : ""}">
    <span class="year">${year}</span>
    <span class="main">
      <span class="title">${external(url, title)}</span>
      ${sub ? `<span class="sub">${sub}</span>` : ""}
    </span>
    <span class="right">${right || (url ? "보기 ↗" : "")}</span>
  </div>`;
}

async function renderSite() {
  try {
    const [
      profile,
      selected,
      works,
      awards,
      translations,
      blurbs,
      columns,
      talks,
      press,
      meta
    ] = await Promise.all([
      loadJSON(DATA_FILES.profile),
      loadJSON(DATA_FILES.selected),
      loadJSON(DATA_FILES.works),
      loadJSON(DATA_FILES.awards),
      loadJSON(DATA_FILES.translations),
      loadJSON(DATA_FILES.blurbs),
      loadJSON(DATA_FILES.columns),
      loadJSON(DATA_FILES.talks),
      loadJSON(DATA_FILES.press),
      loadJSON(DATA_FILES.meta)
    ]);

    // 소개
    $("name").textContent = profile.name_ko;
    $("roles").textContent = profile.roles;
    $("summary").textContent = profile.summary || "";
    $("summary").hidden = !profile.summary;
    $("focus").textContent = profile.focus;
    $("location").textContent = profile.location;
    $("email").textContent = profile.email;
    $("instagram").href = profile.instagram;
    $("blog").href = profile.blog;
    $("social-instagram").href = profile.instagram;
    $("social-blog").href = profile.blog;

    // 필진 및 활동
    $("selected-list").innerHTML = selected
      .filter(x => x.type === "필진" || x.type === "연재" || x.type === "활동" || x.type === "칼럼")
      .map(x => row({
      year:x.year,
      title:x.title,
      sub:x.detail || "",
      right:x.type || ""
    })).join("");


    // Featured Works: 연재 장편을 첫 번째 대표작으로 소개하고 기존 출간 도서는 그대로 유지
    const featuredEscape = value => String(value ?? "").replace(/[&<>"']/g, ch => ({
      "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
    }[ch]));
    const featuredURL = url => /^https?:\/\//i.test(String(url || "")) ? String(url) : "";
    const featuredSerials = (works.serial_novels || []).filter(x => x.featured !== false);
    const featuredSerialHTML = featuredSerials.map((novel, index) => {
      const episodes = novel.episodes || [];
      const schedule = novel.schedule?.length ? novel.schedule : episodes;
      const latestEpisode = [...episodes].reverse().find(e => featuredURL(e.url));
      const romanTitle = novel.english_title || "Hej, Home";
      const romanParts = romanTitle.split(/,\s*/);
      const romanCover = romanParts.length === 2
        ? featuredEscape(romanParts[0]) + ",<br>" + featuredEscape(romanParts[1])
        : featuredEscape(romanTitle);
      return `<article class="featured-entry featured-serial-entry">
        <div class="featured-serial-art" role="img" aria-label="장편소설 ${featuredEscape(novel.title)}의 영문 제목 ${featuredEscape(romanTitle)}">
          <span class="featured-serial-art-top">A NOVEL IN PROGRESS</span>
          <strong>${romanCover}</strong>
          <span class="featured-serial-art-bottom">KIM SEULGI <span>2026—27</span></span>
        </div>
        <div class="featured-copy">
          <div class="featured-serial-labels">
            <span class="eyebrow">Featured Work ${String(index + 1).padStart(2, "0")} · ${featuredEscape(novel.type || "장편소설")}</span>
            <span class="featured-serial-status"><span aria-hidden="true"></span>${featuredEscape(novel.status || "연재 중")}</span>
          </div>
          <h3>「${featuredEscape(novel.title)}」<small>${featuredEscape(romanTitle)}</small></h3>
          <p class="featured-meta">${[novel.publication, novel.period].filter(Boolean).map(featuredEscape).join(" · ")}</p>
          <p class="featured-note">${featuredEscape(novel.description || "")}</p>
          ${novel.award ? `<p class="featured-serial-award">${featuredEscape(novel.award)}</p>` : ""}
          <div class="featured-serial-schedule">
            <h4>연재 일정 <span>3회 연재</span></h4>
            <ol>
              ${schedule.map(item => {
                const published = episodes.filter(e => (e.label === item.label || e.date === item.date) && featuredURL(e.url));
                const links = published.map(e => `<a href="${featuredEscape(e.url)}" target="_blank" rel="noopener noreferrer">${featuredEscape(e.label)} 읽기 ↗</a>`).join("");
                const isoDate = String(item.date || "").replace(/\./g, "-");
                return `<li>
                  <span class="featured-serial-episode">${featuredEscape(item.label)}</span>
                  <time datetime="${featuredEscape(isoDate)}">${featuredEscape(item.date)}</time>
                  ${links ? `<span class="featured-serial-links">${links}</span>` : `<span class="featured-serial-upcoming">공개 예정</span>`}
                </li>`;
              }).join("")}
            </ol>
          </div>
          ${latestEpisode ? `<a class="featured-serial-primary" href="${featuredEscape(latestEpisode.url)}" target="_blank" rel="noopener noreferrer">${featuredEscape(latestEpisode.label)} 연재 읽기 <span aria-hidden="true">↗</span></a>` : ""}
        </div>
      </article>`;
    }).join("");

    const featuredBooks = (works.books || []).filter(x => x.featured);
    $("featured-list").innerHTML = featuredSerialHTML + featuredBooks.map((book, index) => {
      const records = awards.filter(x => x.work_title === book.title);
      const editions = translations.filter(x => x.original_title === book.title);
      return `<article class="featured-entry">
        <figure class="featured-cover">
          <img src="${book.cover}" alt="${book.type} ${book.title} 표지">
        </figure>
        <div class="featured-copy">
          <span class="eyebrow">Featured Work ${String(featuredSerials.length + index + 1).padStart(2, "0")} · ${book.type}</span>
          <h3>『${book.title}』</h3>
          <p class="featured-meta">${[book.year, book.publisher].filter(Boolean).join(" · ")}</p>
          <p class="featured-note">${book.description || ""}</p>
          ${records.length ? `<div class="featured-records">
            <h4>이 책의 기록</h4>
            <ul>${records.map(record => `<li><time>${record.year}</time><span>${record.title.replace(/\\s*—\\s*『[^』]+』/, "")}</span><strong>${record.result}</strong></li>`).join("")}</ul>
          </div>` : ""}
          ${editions.length ? `<div class="featured-editions">
            <h4>해외 번역판</h4>
            <div class="featured-edition-grid">
              ${editions.map(edition => {
                const tag = edition.url ? "a" : "div";
                const linkAttrs = edition.url ? ` href="${edition.url}" target="_blank" rel="noopener"` : "";
                return `<${tag} class="featured-edition-card"${linkAttrs}>
                  <span class="featured-edition-cover"><img src="${edition.cover}" alt="${edition.language}판 『${edition.title}』 표지"></span>
                  <span class="featured-edition-info">
                    <strong>${edition.language}판</strong>
                    <span>${edition.title}</span>
                    <small>${[edition.publisher, edition.status].filter(Boolean).join(" · ")}</small>
                  </span>
                </${tag}>`;
              }).join("")}
            </div>
          </div>` : ""}
          <a class="featured-link" href="${book.url}" target="_blank" rel="noopener">책 정보 보기 ↗</a>
        </div>
      </article>`;
    }).join("");

    // 문학 웹진 연재 장편: 아직 단행본 출간 전인 작품을 별도 분류
    $("serial-novels").innerHTML = (works.serial_novels || []).map(x => {
      const episodes = x.episodes || [];
      const firstUrl = episodes[0]?.url || "";
      return `<div class="row serial-novel-row ${firstUrl ? "linked" : ""}">
        <span class="year">${x.year}</span>
        <span class="main">
          <span class="title">${external(firstUrl, `「${x.title}」`)}</span>
          <span class="sub">${[x.type, x.publication, x.period].filter(Boolean).join(" · ")}</span>
          ${x.award ? `<span class="serial-novel-award">${x.award}</span>` : ""}
          ${x.description ? `<span class="serial-novel-description">${x.description}</span>` : ""}
          ${episodes.length ? `<span class="serial-novel-episodes">${episodes.map(e => external(e.url, e.label + " 읽기 ↗")).join("　")}</span>` : ""}
        </span>
        <span class="right">${x.status || ""}</span>
      </div>`;
    }).join("");

    // 단행본
    $("books").innerHTML = (works.books || []).map(x => row({
      year:x.year,
      title:x.title,
      sub:x.publisher,
      right:x.type,
      url:x.url
    })).join("");

    // 해외 번역판
    $("translations-list").innerHTML = translations.map(x => row({
      year:x.year,
      title:x.title,
      sub:[`원작 『${x.original_title}』`, x.language, x.publisher].filter(Boolean).join(" · "),
      right:x.status,
      url:x.url || ""
    })).join("");

    // 단편소설
    $("short-fiction").innerHTML = (works.short_fiction || []).map(x => row({
      year:x.year,
      title:`「${x.title}」`,
      sub:x.publication,
      right:x.status || (x.url ? "보기 ↗" : ""),
      url:x.url
    })).join("");

    // 작가 개인의 수상 및 선정 (책의 성과는 각 Featured Work에 표시)
    $("awards-list").innerHTML = awards
      .filter(x => (x.scope || "author") === "author")
      .map(x => row({
        year:x.year,
        title:x.title,
        right:x.result
      })).join("");

    // 추천사
    $("blurbs-list").innerHTML = blurbs.map(x => row({
      year:x.year,
      title:`『${x.title}』`,
      sub:[x.author, x.publisher].filter(Boolean).join(" · "),
      right:x.role || "추천사",
      url:x.url
    })).join("");

    // 칼럼
    $("columns-list").innerHTML = columns.map(x => row({
      year:x.date.slice(0,4),
      title:x.title,
      sub:x.publication,
      right:"읽기 ↗",
      url:x.url
    })).join("");

    // 주요 강연: 같은 기관의 여러 프로그램은 한 곳의 경력으로 묶어 표시
    const featuredTalks = talks.flatMap(group =>
      (group.items || []).filter(x => Number.isInteger(x.highlight_order))
        .map(x => ({...x, groupLabel:group.label}))
    );
    const highlightGroups = [...new Set(featuredTalks.map(x => x.highlight_order))]
      .sort((a,b)=>a-b)
      .map(n => {
        const entries = featuredTalks.filter(x => x.highlight_order === n);
        return {year:entries[0].year || "", place:entries[0].place, entries};
      });
    $("talk-highlights").innerHTML = highlightGroups.map(group => `
      <div class="talk-highlight">
        <span class="talk-highlight-year">${group.year}</span>
        <div class="talk-highlight-main">
          <strong>${group.place}</strong>
          ${group.entries.map(item => `<span>${item.title}${item.detail && item.detail !== "강연" ? ` · ${item.detail}` : ""}</span>`).join("")}
        </div>
      </div>`).join("");

    // 강연과 수업 전체 기록은 접기/펼치기에서 보존
    $("talks-list").innerHTML = talks.map(group => `
      <div class="talk-group">
        <h3>${group.label}</h3>
        <div class="talk-list">
          ${(group.items || []).map(x => `<div class="talk-item">
            <span class="talk-place">${x.year ? `<em class="talk-year">${x.year}</em>` : ""}${x.place}</span>
            <span class="talk-title">${x.title}</span>
            <span class="talk-detail">${x.detail || ""}</span>
          </div>`).join("")}
        </div>
      </div>`).join("");

    // 기사와 인터뷰
    $("press-list").innerHTML = press.slice(0, 4).map(x => row({
      year:x.date.slice(0,4),
      title:x.title,
      sub:`${x.source} · ${x.type}`,
      right:"읽기 ↗",
      url:x.url
    })).join("");

    $("updated").textContent = `마지막 업데이트 ${meta.updated}`;

  } catch (err) {
    console.error(err);
    document.body.insertAdjacentHTML(
      "beforeend",
      '<p class="data-error">홈페이지 콘텐츠를 불러오지 못했습니다. 잠시 후 새로고침해 주세요.</p>'
    );
  }
}

renderSite();


(function initFloatingGuide(){
  const toggle=document.getElementById("guide-toggle");
  const menu=document.getElementById("guide-menu");
  const close=document.getElementById("guide-close");
  const tip=document.getElementById("guide-tip");
  if(!toggle||!menu) return;

  function setOpen(open){
    menu.hidden=!open;
    toggle.setAttribute("aria-expanded",String(open));
    toggle.setAttribute("aria-label",open?"빠른 이동 메뉴 닫기":"빠른 이동 메뉴 열기");
    if(open){
      tip.classList.add("is-hidden");
      const first=menu.querySelector("a");
      if(first) window.setTimeout(function(){first.focus();},0);
    }
  }

  toggle.addEventListener("click",function(){setOpen(menu.hidden);});
  close.addEventListener("click",function(){setOpen(false);toggle.focus();});
  menu.addEventListener("click",function(event){
    if(event.target.closest("a")) setOpen(false);
  });
  document.addEventListener("click",function(event){
    if(!menu.hidden&&!event.target.closest(".floating-guide")) setOpen(false);
  });
  document.addEventListener("keydown",function(event){
    if(event.key==="Escape"&&!menu.hidden){setOpen(false);toggle.focus();}
  });

  try{
    if(localStorage.getItem("kim-seulgi-guide-seen")){
      tip.hidden=true;
    }else{
      localStorage.setItem("kim-seulgi-guide-seen","1");
      window.setTimeout(function(){tip.classList.add("is-hidden");},4200);
      window.setTimeout(function(){tip.hidden=true;},4600);
    }
  }catch(error){
    window.setTimeout(function(){tip.hidden=true;},4200);
  }

  const links=Array.from(menu.querySelectorAll("a[href^='#']"));
  const sections=links.map(function(link){return document.querySelector(link.getAttribute("href"));}).filter(Boolean);
  if("IntersectionObserver" in window){
    const observer=new IntersectionObserver(function(entries){
      const visible=entries.filter(function(entry){return entry.isIntersecting;})
        .sort(function(a,b){return b.intersectionRatio-a.intersectionRatio;})[0];
      if(!visible) return;
      links.forEach(function(link){
        link.classList.toggle("active",link.getAttribute("href")==="#"+visible.target.id);
      });
    },{rootMargin:"-25% 0px -60% 0px",threshold:[0,.1,.3]});
    sections.forEach(function(section){observer.observe(section);});
  }
})();
