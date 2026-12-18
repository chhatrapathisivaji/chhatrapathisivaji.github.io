const id = name => document.getElementById(name);
const icon = name => '<svg class="icon" aria-hidden="true"><use href="#' + name + '"/></svg>';
const homeTitle = document.title;
const roles = [
  {
    company:"Relic Solutions LLC", role:"Data Scientist", dates:"Jul 2026 – Present", place:"New York, NY",
    focus:"Cloud AI services, data quality and forecasting",
    contributions:[
      "I integrate Amazon Bedrock into Python services using FastAPI and Pydantic. I work with Lambda, S3, OpenSearch and DynamoDB for cloud processing, retrieval and storage.",
      "I built reusable Java components and Python pipelines for ingestion, transformation, validation and model execution. The workflow reduced manual data preparation by 35%.",
      "I identified more than a dozen recurring patterns in operational data and improved forecast accuracy by 24% relative to the prior workflow."
    ], stack:"Java · Python · FastAPI · Pydantic · AWS · Amazon Bedrock", work:["forecasting"]
  },
  {
    company:"Handshake AI", role:"AI Research Fellow", dates:"Oct 2025 – Jul 2026", place:"New York, NY · Contract",
    focus:"Agent evaluation, regression testing and retrieval",
    contributions:[
      "I engineered Python pipelines for 500+ daily evaluations, from prompt execution through code validation, failure classification and benchmark reporting.",
      "I standardized eight evaluation categories across releases. Code pass rates rose from roughly 60% to at least 85% on internal checks. Profiling and refactoring slow stages cut runtime per evaluation from 1.8 to 1.1 seconds.",
      "I built a LangChain application that combined hybrid retrieval with citations. It achieved 95% answer accuracy within 4.7 seconds on an internal set of protocol questions."
    ], stack:"Python · LangChain · Embeddings · Benchmark design · Failure analysis", work:["agent-evaluation","production-rag"]
  },
  {
    company:"Tiger Analytics", role:"Data Analyst", dates:"Jun 2022 – May 2023", place:"Chennai, India",
    focus:"Java services, credit risk and support automation",
    contributions:[
      "I built Spring Boot REST APIs and reusable Java processing modules, with JUnit tests for application logic. Spark and Hadoop batch jobs fed SQL workflows for validation and cohort analysis.",
      "I segmented more than a million customer records and built time-series forecasts to inform collections decisions. Backtesting estimated $4.5M in credit risk mitigation.",
      "I deployed a Tiny-RoBERTa classifier with Azure Bot Framework to route 10,000+ daily queries, cutting manual routing by 42%."
    ], stack:"Java · Spring Boot · JUnit · Spark · SQL · Azure · Python",work:["credit-risk"]
  },
  {
    company:"Tiger Analytics", role:"Data Science Intern", dates:"Oct 2021 – May 2022", place:"Chennai, India",
    focus:"Distributed processing and experimentation",
    contributions:[
      "I built PySpark and SQL workflows for more than 500 GB of industrial data. I used cohort analysis and A/B tests to examine retention, and translated anomalies into quality checks and dashboards for operations teams."
    ], stack:"PySpark · Spark SQL · Hive · Tableau · Python"
  },
  {
    company:"EPAM Systems",role:"Java Developer Trainee",dates:"Aug 2020 – Jun 2021",place:"Hyderabad, India",
    focus:"Java backend development, REST APIs and persistence",
    contributions:[
      "I developed modular Java 8 applications and REST endpoints in Spring Boot and Spring MVC. I separated HTTP handling from service logic and used dependency injection to connect components.",
      "I mapped relational entities with Spring Data JPA and Hibernate, implemented CRUD operations, and used JDBC and SQL for direct database access.",
      "I built reusable processing components using interfaces, generics, collections, streams and lambda expressions. I also implemented multithreaded processing and exception handling.",
      "I tested application logic with JUnit, debugged defects, and used Git, Maven and Gradle to manage source code, dependencies and builds."
    ],stack:"Java 8+ · OOP · Spring Boot · Spring MVC · JPA · Hibernate · JDBC · SQL · JUnit · Maven · Gradle"
  }
];

const domains = [
  ["Workflow","Agentic AI & evaluation","Agent workflows, tool selection, argument validation, execution checks, failure classification and regression analysis.", "Python · Benchmarking · Agent reliability", ["agent-evaluation","mastermind"]],
  ["BrainCircuit","Generative AI & retrieval","Hybrid retrieval, chunking, embeddings, citation grounding and multimodal generation.", "LangChain · LangGraph · Amazon Bedrock · OpenSearch · Hugging Face", ["production-rag","sound-scene-synthesis"]],
  ["CodeXml","Backend & application engineering","REST contracts, serialization, dependency injection, relational modeling and concurrency.", "Java · Python · JavaScript · Spring Boot · Spring MVC · Django REST · FastAPI · Hibernate · JDBC · JPA", ["reservation-api","intelliquest","library-management-system"]],
  ["ChartNoAxesCombined","Data science & experimentation","Forecasting, clustering, cohort analysis, hypothesis testing and A/B experiments.", "Python · SQL · R · scikit-learn · SciPy · Tableau", ["forecasting","credit-risk","nyc-salary-range-prediction"]],
  ["Network","Machine learning & research","Model selection, multimodal fusion, image classification and out-of-distribution detection.", "PyTorch · TensorFlow · Transformers · MLflow", ["wildlife-trafficking-ads","harmful-brain-activity-classification","fathomnet-visual-categorization"]],
  ["Database","Distributed data & storage","Building batch pipelines and queryable datasets for forecasting and inference.", "Spark · PySpark · Hadoop · Hive · Spark SQL · Databricks · PostgreSQL · MySQL · DynamoDB", ["wildlife-trafficking-ads","forecasting","intelliquest"]],
  ["Cloud","Cloud & deployment","Cloud-integrated AI services, containerized inference, load testing and autoscaling.", "AWS Lambda · S3 · Azure · Docker · Kubernetes", ["food11-ml-deployment","forecasting"]],
  ["GitBranch","Testing & delivery","Unit testing, concurrency tests, regression gates, CI/CD and runtime profiling.", "JUnit · MockMvc · Git · Gradle · Maven · Node.js", ["reservation-api","agent-evaluation"]]
];

function disclosure(title, body, open = false) {
  return '<details' + (open ? ' open' : '') + '><summary>' + title + icon('ChevronDown') +
    '</summary><div class="fold">' + body + '</div></details>';
}
const findProject = slug => projects.find(p => p.slug === slug);
const related = slug => '<a class="textlink" href="#project/' + slug + '">' + findProject(slug).title + icon("ArrowUpRight") + '</a>';
id("roles").innerHTML = roles.map((job,i)=>disclosure(
  `<div><small>${job.dates}</small><h3>${job.company}</h3><span>${job.role}</span>
  <p class="focus">${job.focus}</p></div>`,
  `<small>${job.place}</small>${job.contributions.map(text=>"<p>"+text+"</p>").join("")}
  <p class="tools">${job.stack}</p>${(job.work||[]).map(related).join("")}`,i===0)).join("");
id("domains").innerHTML = domains.map(([symbol,area,intro,tech,work])=>disclosure(
  '<div><h3>'+icon(symbol)+area+'</h3><p class="focus">'+tech+'</p></div>',
  '<p>'+intro+'</p>'+work.map(related).join(""))).join("");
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
    <div class="card-tools">${p.stack.slice(0,3).join(" · ")}</div>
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
    [p.title,p.summary,p.type,p.course,...p.stack,...catalog[p.slug],p.built,cardDescriptions[p.slug]].join(" ").toLowerCase().includes(q));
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

function bars(title, rows, max) {
  return '<div class="bars"><strong>'+title+'</strong>'+rows.map(([name,value,display])=>
    '<div><span>'+name+'</span><i><b style="width:'+100*value/max+'%"></b></i><strong>'+display+'</strong></div>'
  ).join("")+'</div>';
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
      ${lab?'<a class="textlink" href="#playground/'+lab+'">'+({evaluation:"Review a release",api:"Test a booking",prediction:"Compare forecasts",retrieval:"Search documents",audio:"Listen to samples"})[lab]+' '+icon("ArrowUpRight")+'</a>':""}
      ${p.slug==="agent-evaluation"?'<a class="textlink" href="#playground/agent">Trace an agent '+icon("ArrowUpRight")+'</a>':""}
      ${link?'<a class="textlink" href="'+link[1]+'" target="_blank" rel="noopener">'+link[0]+icon("ArrowUpRight")+'</a>':""}
    </div>
    ${p.slug==="agent-evaluation"?`<section class="case-section"><h2>Internal benchmark results</h2>
      <div class="compare">
        ${bars("Code test pass rate",[["Before",60,"~60%"],["After",85,"85%+"]],100)}
        ${bars("Time per evaluation",[["Before",1.8,"1.8 s"],["After",1.1,"1.1 s"]],2)}
      </div>
      <p>At 500 runs, saving 0.7 seconds per evaluation removes about 350 seconds of aggregate execution time. Wall-clock savings depend on how many jobs run in parallel.</p></section>`:""}
    ${p.pipeline?`<section class="case-section"><h2>${p.slug==="agent-evaluation"?"Evaluation pipeline":"System design"}</h2>
      <div class="steps" role="group" aria-label="System stages">${p.pipeline.map(([label],i)=>'<button><small>0'+(i+1)+'</small>'+label+(i===p.pipeline.length-1?icon("Check"):icon("ArrowRight"))+'</button>').join("")}</div>
      <p role="status" id="step"></p></section>`:""}
    ${p.articleSections ? renderArticleSections(p.articleSections) : [
      renderDetailBlock("Problem",d.problem),renderDetailBlock("Dataset",d.dataset),
      renderDetailList("Approach",d.approach),renderDetailList("Results",d.results),
      renderDetailBlock("My role",d.role),renderDetailList("Engineering trade-offs",d.takeaways)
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
const pageSections = ["projects","experience","playground","skills","about","contact"];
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
  if(view!=="playground") id("experiment").querySelector("audio")?.pause();
  if(view==="playground") selectLab(slug || "evaluation");
  if(view==="community") id("community").querySelector("details").open=true;
  let target=project?id("detail"):library?id("library"):
    [...pageSections,"hero","education","community","skills","main"].includes(view)?id(view):id("top");
  if(view==="experience" && slug==="tiger-analytics"){
    const index = roles.findIndex(({company,role})=>company==="Tiger Analytics" && role==="Data Analyst");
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
