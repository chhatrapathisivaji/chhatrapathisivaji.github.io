const id = name => document.getElementById(name);
const icon = name => '<svg class="icon" aria-hidden="true"><use href="#' + name + '"/></svg>';
const homeTitle = document.title;
const roles = [
  ["Relic Solutions LLC","Data Scientist","Jul 2026 – Present","New York, NY",
    "I build forecasting workflows and integrate AI services with FastAPI, Pydantic and Amazon Bedrock. My data pipelines use Java and Python to prepare and validate operational records, reducing manual preparation by 35%.",
    "forecasting"],
  ["Handshake AI","AI Research Fellow","Oct 2025 – Jul 2026","New York, NY · Contract",
    "I built a LangChain application for answering protocol questions with citations. I also developed Python checks for generated code, classified agent failures and standardized regression tests across eight benchmark categories.",
    "agent-evaluation"],
  ["Tiger Analytics","Data Analyst","Jun 2022 – May 2023","Chennai, India",
    "I worked on risk segmentation and forecasting across more than a million customer records. I also built a Tiny-RoBERTa intent classifier with Azure Bot Framework to route over 10,000 queries a day, reducing manual routing by 42%."],
  ["Tiger Analytics","Data Science Intern","Oct 2021 – May 2022","Chennai, India",
    "I built PySpark and SQL workflows for more than 500 GB of industrial data and used A/B tests and cohort analysis to examine retention. The internship led to a full-time role on the analytics team."],
  ["EPAM Systems","Java Developer Trainee","Aug 2020 – Jun 2021","Hyderabad, India",
    "I developed Java services with Spring MVC, implemented relational persistence with Hibernate and JDBC, and tested application logic with JUnit. This is where I learned to separate the API, business logic and data layers."]
];
const domains = [
  ["Workflow","Agentic & generative AI","I test agent behavior and build retrieval systems. The most useful question for me is where an answer went wrong.", "Python · LangChain · Bedrock · Hybrid retrieval · LLM evaluation", ["agent-evaluation","production-rag","mastermind"]],
  ["ChartNoAxesCombined","Data science & machine learning","I use historical data to forecast demand and measure performance across time, classes and cohorts.", "Forecasting · A/B testing · PyTorch · NLP · scikit-learn", ["forecasting","harmful-brain-activity-classification","nyc-salary-range-prediction"]],
  ["CodeXml","Software engineering","I design APIs, structure backend services and test the application logic around models.", "Java · Spring Boot · Python · FastAPI · SQL · JUnit", ["intelliquest","library-management-system","food11-ml-deployment"]],
  ["Database","Data engineering & cloud","I connect data preparation, model execution and deployment in repeatable workflows.", "PySpark · Hadoop · AWS · Docker · Databricks · MLflow", ["wildlife-trafficking-ads","forecasting"]]
];

function disclosure(title, body, open = false) {
  return '<details' + (open ? ' open' : '') + '><summary>' + title + icon('ChevronDown') +
    '</summary><div class="fold">' + body + '</div></details>';
}
const findProject = slug => projects.find(p => p.slug === slug);
const related = slug => '<a class="textlink" href="#project/' + slug + '">' + findProject(slug).title + icon("ArrowUpRight") + '</a>';
id("roles").innerHTML = roles.map(([company,role,date,place,story,slug],i)=>disclosure(
  '<div><small>'+ date +'</small><h3>'+ company +'</h3><span>'+ role +'</span></div>',
  '<small>'+place+'</small><p>'+story+'</p>'+(slug?related(slug):""), i===0)).join("");
id("domains").innerHTML = domains.map(([symbol,area,intro,tech,work],i)=>disclosure(
  '<h3>'+icon(symbol)+area+'</h3>', '<p>'+intro+'</p><p class="tools">'+tech+'</p>'+work.map(related).join(""), i===0)).join("");
id("education").innerHTML =
  disclosure("<h3>Education</h3>", "<strong>New York University</strong><p>MS in Computer Science · 2023 – 2025<br>Machine learning, computer vision, big data and machine listening.</p><strong>KL University</strong><p>BS in Computer Science & Engineering, Artificial Intelligence · 2018 – 2022</p>",true) +
  disclosure("<h3>Certifications</h3>", "<ul><li>IBM Data Science Specialization</li><li>Cisco CCNA Routing and Switching</li><li>Java / J2EE Developer · Wipro</li><li>Certified Software Programmer · Infosys</li><li>Certified System Administrator · ServiceNow</li><li>Introduction to AI · Simplilearn</li><li>Problem Solving (Basic) · HackerRank</li></ul>");
id("community").innerHTML = disclosure("<h3>Research & community</h3>","<strong>NYU Built Environment & Informatics Lab</strong><p>As a volunteer in fall 2023, I classified satellite imagery of New York City with ArcGIS Pro to support research on urban infrastructure.</p><p>I participated in the New York Machine Learning Club, and at KL University I joined the AI/ML Club and was selected as a top competitive coder in the Competitive Coding Club.</p>");

function card(p) {
  const artwork = p.slug === "fathomnet-visual-categorization"
    ? "projects/fathomnet/sample-image.jpg"
    : "art/" + p.slug + ".webp";
  return `<a class="card" href="#project/${p.slug}">
    <img src="assets/${artwork}" alt="" loading="lazy" width="760" height="390">
    <div class="micro">${p.type}</div>
    <h3>${p.title}${icon("ArrowUpRight")}</h3>
    <p>${cardDescriptions[p.slug] || p.summary}</p>
  </a>`;
}
id("featured").innerHTML = featured.map(slug => card(findProject(slug))).join("");
const categories = ["All", ...new Set(Object.values(catalog).flat())];
let category = "All";
id("filters").innerHTML = categories.map(c=>'<button class="chip">'+c+'</button>').join("");
function filterLibrary(){
  const q = id("query").value.trim().toLowerCase();
  const results = Object.keys(catalog).map(findProject).filter(p=>
    (category==="All" || catalog[p.slug].includes(category)) &&
    [p.title,p.summary,p.type,p.course,...p.stack,...catalog[p.slug]].join(" ").toLowerCase().includes(q));
  for(const button of id("filters").children) button.setAttribute("aria-pressed", button.textContent===category);
  id("count").textContent = results.length ? results.length + (results.length===1?" project":" projects") : "No matching projects.";
  id("all").innerHTML = results.map(card).join("") || '<button class="textlink" id="clear">Clear search and filters '+icon("RotateCcw")+'</button>';
  if(id("clear")) id("clear").onclick = () => {
    category = "All";
    id("query").value = "";
    filterLibrary();
    id("query").focus();
  };
}
id("filters").onclick = e => {
  if(e.target.matches("button")) {category=e.target.textContent; filterLibrary();}
};
id("query").oninput=filterLibrary;

function renderArticleSections(sections) {
  return sections.map((section) => renderArticleSection(section)).join("");
}

function renderArticleSection(section) {
  return `
    <section class="case-section article-section">
      <h2>${section.title}</h2>
      ${section.image ? renderArticleFigure(section.image) : ""}
      ${section.paragraphs ? section.paragraphs.map((paragraph) => `<p>${paragraph}</p>`).join("") : ""}
      ${section.items ? renderArticleItems(section.items) : ""}
      ${section.table ? renderArticleTable(section.table) : ""}
    </section>
  `;
}

function renderArticleFigure(image) {
  return `
    <figure class="case-figure">
      <img src="${image.src}" alt="${image.alt}" loading="lazy" />
      <figcaption>${image.caption}</figcaption>
    </figure>
  `;
}

function renderArticleItems(items) {
  return `
    <ul class="article-list">
      ${items
        .map((item) =>
          typeof item === "string"
            ? `<li>${item}</li>`
            : `<li><strong>${item.label}:</strong> ${item.text}</li>`
        )
        .join("")}
    </ul>
  `;
}

function renderArticleTable(table) {
  return `
    <div class="case-table-wrap">
      <table class="case-table">
        <thead>
          <tr>${table.columns.map((column) => `<th>${column}</th>`).join("")}</tr>
        </thead>
        <tbody>
          ${table.rows
            .map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`)
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderDetailBlock(title, body) {
  return `
    <section class="case-section">
      <h2>${title}</h2>
      <p>${body}</p>
    </section>
  `;
}

function renderDetailList(title, items) {
  return `
    <section class="case-section">
      <h2>${title}</h2>
      <ul>
        ${items.map((item) => `<li>${item}</li>`).join("")}
      </ul>
    </section>
  `;
}

function projectView(p,back) {
  const link = publicLinks[p.slug];
  const lab = p.slug==="sound-scene-synthesis" ? "audio" : p.lab;
  const d = p.details;
  id("detail").innerHTML = `
    <a class="textlink" href="${back}">${icon("ArrowLeft")}${back==="#projects"?"Selected work":"All projects"}</a>
    <div class="micro">${p.course} · ${p.dates}</div>
    <h1>${p.articleTitle || p.title}</h1>
    <div class="tags">${p.stack.map(s=>'<span>'+s+'</span>').join("")}</div>
    ${p.story.map(t=>'<p>'+t+'</p>').join("")}
    <div class="results">${p.metrics.map(m=>'<div><strong>'+m.value+'</strong>'+m.label+'</div>').join("")}</div>
    <div class="row">
      ${lab?'<a class="textlink" href="#playground/'+lab+'">Explore simulation '+icon("ArrowUpRight")+'</a>':""}
      ${p.slug==="agent-evaluation"?'<a class="textlink" href="#playground/evaluation">Compare models '+icon("ArrowUpRight")+'</a>':""}
      ${link?'<a class="textlink" href="https://github.com/chhatrapathisivaji/'+link[1]+'" target="_blank" rel="noopener">'+link[0]+icon("ArrowUpRight")+'</a>':""}
    </div>
    ${p.pipeline?`<section class="case-section"><h2>How it works</h2>
      <div class="row steps" role="group" aria-label="System stages">${p.pipeline.map(([label],i)=>'<button class="chip">'+(i+1)+'. '+label+'</button>').join("")}</div>
      <p role="status" id="step"></p></section>`:""}
    ${p.articleSections ? renderArticleSections(p.articleSections) : [
      renderDetailBlock("Problem",d.problem),renderDetailBlock("Dataset",d.dataset),
      renderDetailList("Approach",d.approach),renderDetailList("Results",d.results),
      renderDetailBlock("My role",d.role),renderDetailList("Technical takeaways",d.takeaways)
    ].join("")}
    <a class="textlink" href="#projects/all">All projects ${icon("ArrowRight")}</a>`;
  if(p.pipeline){
    const buttons = id("detail").querySelectorAll(".steps button");
    buttons.forEach((button,i)=>button.onclick=()=>{
      buttons.forEach(b=>b.setAttribute("aria-pressed",b===button));
      id("step").textContent=p.pipeline[i][1];
    });
    buttons[0].click();
  }
  id("detail").querySelectorAll("img").forEach(image=>{
    image.onerror = () => image.closest("figure").hidden=true;
  });
}

const navLinks = [...document.querySelectorAll("nav a")];
function navState(item){
  for(const a of navLinks) {
    if(a.hash==="#"+item) a.setAttribute("aria-current","location");
    else a.removeAttribute("aria-current");
  }
}
const pageSections = ["projects","experience","playground","about","contact"];
function scrollNav(){
  if(id("home").hidden) return;
  navState(pageSections.filter(key=>id(key).getBoundingClientRect().top<155).pop()||"top");
}
document.addEventListener("scroll",scrollNav,{passive:true});
function toggleMenu(show){
  id("menu").setAttribute("aria-expanded",show);
  id("menu").innerHTML=icon(show?"X":"Menu");
  id("navigation").classList.toggle("open",show);
}
id("menu").onclick=()=>toggleMenu(!id("navigation").classList.contains("open"));
document.addEventListener("click",e=>{
  if(!e.composedPath().includes(id("menu")) && id("navigation").classList.contains("open")) toggleMenu(false);
});
document.addEventListener("keydown",e=>{
  if(e.key==="Escape" && id("navigation").classList.contains("open")) {toggleMenu(false); id("menu").focus();}
});

function themeIcon(){
  const dark=document.documentElement.dataset.theme==="dark";
  id("theme").innerHTML=icon(dark?"Sun":"Moon");
  id("theme").title="Switch to "+(dark?"light":"dark")+" mode";
  id("theme").setAttribute("aria-label",id("theme").title);
}
id("theme").onclick=()=>{
  const theme=document.documentElement.dataset.theme==="dark"?"light":"dark";
  document.documentElement.dataset.theme=theme;
  try { localStorage.setItem("theme",theme); } catch {}
  themeIcon();
  window.dispatchEvent(new Event("palette"));
};
themeIcon();

function route(event){
  const [view,slug]=location.hash.slice(1).split("/");
  const project=view==="project" && findProject(slug);
  const library=(view==="projects" && slug==="all") || (view==="project" && !project);
  const fromLibrary=!event || event.oldURL?.endsWith("#projects/all") || !featured.includes(project?.slug);
  id("home").hidden=Boolean(project||library);
  id("library").hidden=!library;
  id("detail").hidden=!project;
  document.title=project?project.title+" | Chhatrapathi Sivaji":library?"Projects | Chhatrapathi Sivaji":homeTitle;
  if(library) filterLibrary();
  if(project) projectView(project,fromLibrary?"#projects/all":"#projects");
  if(!project) id("detail").replaceChildren();
  if(project || library) navState("projects");
  if(view==="playground" && slug) selectLab(slug);
  if(view==="community") id("community").querySelector("details").open=true;
  let target=project?id("detail"):library?id("library"):
    [...pageSections,"hero","education","community","skills","main"].includes(view)?id(view):id("top");
  if(view==="experience" && slug==="tiger-analytics"){
    const index = roles.findIndex(([company,role])=>company==="Tiger Analytics" && role==="Data Analyst");
    const role = id("roles").children[index];
    if(role){
      role.open=true;
      target=role;
    }
  }
  if(event && target!==id("top")){
    target.tabIndex=-1;
    target.focus({preventScroll:true});
  }
  if(target===id("top") && event) document.querySelector(".brand").focus({preventScroll:true});
  if(project||library||target===id("top")) window.scrollTo(0,0);
  else target.scrollIntoView();
  scrollNav();
}
history.scrollRestoration = "manual";
window.addEventListener("hashchange",route);
window.addEventListener("DOMContentLoaded",()=>route());
id("reveal").onclick=()=>{
  const address="chhatrapathisivaji"+"@"+"gmail.com";
  const link=document.createElement("a");
  link.href="mailto:"+address;
  link.className="textlink";
  link.textContent=address;
  id("reveal").replaceWith(link);
};

document.querySelector("form").onsubmit=async e=>{
  e.preventDefault();
  const form=e.currentTarget;
  const submit=form.querySelector("button");
  if(submit.disabled) return;
  submit.disabled=true;
  id("delivery").textContent="Sending…";
  try {
    const response=await fetch(form.action,{method:"POST",body:new FormData(form),headers:{Accept:"application/json"},signal:AbortSignal.timeout(20000)});
    if(!response.ok) throw new Error("Submission failed");
    form.reset();
    id("delivery").textContent="Thanks, your message was sent.";
  } catch {
    id("delivery").textContent="Delivery couldn't be confirmed. Please try again or use the email link.";
  } finally {
    submit.disabled=false;
  }
};
