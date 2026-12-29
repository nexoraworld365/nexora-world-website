(function(){
  const items = window.NEXORA_ITEMS || [];
  const form = document.getElementById("search-form");
  const input = document.getElementById("search-input");
  const results = document.getElementById("results");
  const title = document.getElementById("results-title");
  const count = document.getElementById("result-count");
  const empty = document.getElementById("empty-state");
  let activeFilter = "all";
  let currentQuery = new URLSearchParams(window.location.search).get("q") || "";
  if(input) input.value = currentQuery;
  const normalise = s => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9\s-]/g," ").replace(/\s+/g," ").trim();
  function score(item,q){
    if(!q) return 1;
    const keywords = Array.isArray(item.keywords) ? item.keywords : [];
    const sections = Array.isArray(item.sections) ? item.sections.flat() : [];
    const hay = normalise([item.title,item.summary,...keywords,...sections].join(" "));
    const terms = normalise(q).split(" ").filter(Boolean);
    let n = 0;
    terms.forEach(t=>{
      if(normalise(item.title).includes(t)) n += 5;
      else if(keywords.some(k=>normalise(k).includes(t))) n += 3;
      else if(hay.includes(t)) n += 1;
    });
    return n;
  }
  function safeLink(url,label){
    const a=document.createElement("a"); a.href=url; a.textContent=label; a.target="_blank"; a.rel="noopener noreferrer"; return a;
  }
  function render(){
    const ranked = items.map(item=>({item,score:score(item,currentQuery)}))
      .filter(x=>(activeFilter==="all" || x.item.type===activeFilter) && (!currentQuery || x.score>0))
      .sort((a,b)=>b.score-a.score);
    results.replaceChildren();
    title.textContent = currentQuery ? `Results for “${currentQuery}”` : (activeFilter==="all" ? "Popular resources" : `Explore ${activeFilter}`);
    count.textContent = `${ranked.length} resource${ranked.length===1?"":"s"}`;
    empty.hidden = ranked.length!==0;
    ranked.forEach(({item})=>{
      const card=document.createElement("article"); card.className="result-card";
      const tag=document.createElement("span"); tag.className="tag"; tag.textContent=item.type==="ai"?"AI TOOL":item.type==="guide"?"PRACTICAL GUIDE":"BUSINESS";
      const h=document.createElement("h3"); h.textContent=item.title;
      const p=document.createElement("p"); p.textContent=item.summary;
      const bottom=document.createElement("div"); bottom.className="card-bottom";
      const more=document.createElement("a"); more.href=`#${item.id}`; more.className="read-more"; more.textContent="Read details ↓";
      more.addEventListener("click",e=>{e.preventDefault(); showDetails(item);});
      bottom.append(more); card.append(tag,h,p,bottom); results.append(card);
    });
  }
  function showDetails(item){
    document.querySelectorAll(".details").forEach(n=>n.remove());
    const panel=document.createElement("article"); panel.className="details"; panel.id=item.id;
    const h=document.createElement("h3"); h.textContent=item.title; panel.append(h);
    item.sections.forEach(([heading,body])=>{
      const h4=document.createElement("h4");h4.textContent=heading;
      const p=document.createElement("p");p.textContent=body;panel.append(h4,p);
    });
    const h4=document.createElement("h4");h4.textContent="Useful official resources";panel.append(h4);
    const ul=document.createElement("ul");
    item.links.forEach(([label,url])=>{const li=document.createElement("li");li.append(safeLink(url,label));ul.append(li);});
    panel.append(ul); results.append(panel); panel.scrollIntoView({behavior:"smooth",block:"start"});
  }
  if(form) form.addEventListener("submit",e=>{e.preventDefault();currentQuery=input.value.trim();const url=new URL(window.location.href);url.searchParams.set("q",currentQuery);history.replaceState({}, "", url);render();});
  document.querySelectorAll("[data-query]").forEach(b=>b.addEventListener("click",()=>{input.value=b.dataset.query;currentQuery=input.value;render();}));
  document.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>{
    document.querySelectorAll("[data-filter]").forEach(x=>x.classList.remove("active"));
    b.classList.add("active");activeFilter=b.dataset.filter;render();
  }));
  const year=document.getElementById("year"); if(year) year.textContent=new Date().getFullYear();
  render();
})();