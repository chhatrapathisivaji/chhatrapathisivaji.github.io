// All interactions run locally. The benchmark uses fixed synthetic traces.
const experiments = [
  ["evaluation","Gauge","Release review","agent-evaluation",releaseReview],
  ["agent","Workflow","Agent workflow","agent-evaluation",agentWorkflow],
  ["retrieval","FileSearch","Document search","production-rag",retrieval],
  ["api","CodeXml","Booking API","reservation-api",booking],
  ["prediction","TrendingUp","Demand forecast","forecasting",forecast],
  ["audio","AudioLines","Audio research","sound-scene-synthesis",audioResearch]
];
const labBody = id("experiment");
const labMenu = id("labs");
let activeLab;
labMenu.innerHTML = experiments.map(([key,symbol,title])=>
  '<button data-lab="'+key+'">'+icon(symbol)+title+'</button>').join("");
for (const button of labMenu.children) {
  button.onclick=()=>{
    const key=button.dataset.lab;
    history.replaceState(null,"","#playground/"+key);
    selectLab(key);
  };
}

function setEngineering(enabled) {
  id("engLab").setAttribute("aria-pressed",enabled);
  id("tryLab").setAttribute("aria-pressed",!enabled);
  labBody.classList.toggle("engineering",enabled);
}
id("engLab").onclick=()=>setEngineering(true);
id("tryLab").onclick=()=>setEngineering(false);

function selectLab(key) {
  const [name,,,slug,mount] = experiments.find(item=>item[0]===key) || experiments[0];
  if (name===activeLab) return;
  activeLab=name;
  labBody.querySelector("audio")?.pause();
  for (const button of labMenu.children) button.setAttribute("aria-pressed",button.dataset.lab===name);
  mount();
  const link=publicLinks[slug];
  labBody.insertAdjacentHTML("beforeend",'<div class="row lab-links">'+related(slug)+
    (link?'<a class="textlink" href="'+link[1]+'" target="_blank" rel="noopener">'+link[0]+icon("ArrowUpRight")+'</a>':"")+'</div>');
}

function labTitle(type,question) {
  return '<div class="micro">'+type+'</div><h3>'+question+'</h3>';
}
function choices(key,items) {
  return '<div class="row choices" id="'+key+'">'+items.map(label=>'<button class="chip">'+label+'</button>').join("")+'</div>';
}
function bindChoices(key,change) {
  const buttons=[...id(key).children];
  buttons.forEach((button,i)=>button.onclick=()=>{
    buttons.forEach(b=>b.setAttribute("aria-pressed",b===button));
    change(i);
  });
  buttons[0].click();
}

function releaseReview() {
  const report=Benchmark.compare();
  const {base,next,regressions,fixes}=report;
  const versions=[base,next];
  const series=(value,label)=>versions.map((v,i)=>[i?"Candidate":"Baseline",value(v),label(v)]);
  const rows=[...next.checks].sort((a,b)=>Number(a.pass)-Number(b.pass));
  labBody.innerHTML=labTitle("Synthetic benchmark · 12 paired tests","Would you ship this model?")+`
    <div class="compare">
      ${bars("Tests passed",series(v=>v.rate,v=>v.passed+"/"+v.checks.length),100)}
      ${bars("Median response",series(v=>v.median,v=>v.median+" ms"),2000)}
    </div>
    <p>The candidate fixes ${fixes.length} failures, but breaks a previously passing test. A booking times out and the agent retries with a new ID. That could create a second booking.</p>
    <div class="row decision">
      <button class="btn small" id="hold">${icon("Pause")} Hold release</button>
      <button class="btn small outline" id="ship">${icon("ArrowUp")} Ship it</button>
    </div>
    <div class="verdict" role="status" id="decision"></div>
    <div class="technical">
      <h4>Release policy</h4>
      <div class="compare">
        <label>Minimum pass rate <output id="pct"></output><input id="minimum" type="range" min="50" max="100" value="80"></label>
        <label>Median budget <output id="budget"></output><input id="limit" type="range" min="500" max="2500" step="50" value="1500"></label>
      </div>
      <label class="check"><input type="checkbox" id="block" checked> Block any new failure</label>
      <p id="policy" role="status"></p>
    </div>
    <details><summary>Test results · ${regressions.length} regression, ${next.checks.length-next.passed-regressions.length} persistent failure${icon("ChevronDown")}</summary>
      <div class="case-table-wrap"><table>
        <thead><tr><th>Test</th><th>Expected</th><th>Baseline</th><th>Candidate</th></tr></thead>
        <tbody>${rows.map(r=>`<tr><td><strong>${r.input}</strong><br>${r.rule}<small class="technical">${r.category}</small></td>
          <td>${r.expected}</td><td>${r.outputs[0]}</td><td>${r.actual}<br><strong class="${r.pass?"ok":"fault"}">${r.pass?"Pass":regressions.includes(r)?"Regression":"Fail"}</strong></td></tr>`).join("")}</tbody>
      </table></div></details>
    <p class="technical">The grader compares each output to a fixed reference. A regression is a baseline pass that became a failure. Each version runs against the same 12 cases across eight categories.</p>`;
  let vote;
  function decide() {
    const min=id("minimum").valueAsNumber, limit=id("limit").valueAsNumber;
    const failures=Benchmark.gate(report,min,limit,id("block").checked);
    id("pct").value=min+"%";
    id("budget").value=limit+" ms";
    id("policy").textContent=next.rate.toFixed(1)+"% passed at "+next.median+" ms. "+
      (failures.length?"Blocked by "+failures.join(", ")+".":"All release checks passed.");
    id("decision").textContent=vote===undefined?"":(vote===!failures.length?"Matches the policy. ":"Differs from the policy. ")+
      (failures.length?"Hold for "+failures.join(", ")+".":"This policy allows release.")+
      " The retry should reuse r1. The candidate sent r2.";
  }
  id("ship").onclick=()=>{vote=true;decide();};
  id("hold").onclick=()=>{vote=false;decide();};
  for (const key of ["minimum","limit","block"]) id(key).oninput=decide;
  decide();
}

function agentWorkflow() {
  const sales={East:[915,974,1011,1320,1400,1490,1310],West:[855,945,795,860,1210,1420,1675],Central:[713,905,1208,850,1108,1057,1350]};
  labBody.innerHTML=labTitle("Simulated tool calls · weekly sales","Can the agent trust the total?")+`
    <div class="row">Report for <select aria-label="Sales region" id="area"><option>East</option><option>West</option><option>Central</option></select></div>
    ${choices("fault",["Complete week","Tool timeout","Missing day"])}
    <div role="status" id="trace"></div>
    <button class="btn small" id="repair">${icon("RotateCcw")} <span></span></button>
    <pre class="technical" id="traceJson"></pre>`;
  let fault=0;
  function run(recovered=false) {
    const area=id("area").value;
    const timedOut=fault===1&&!recovered;
    const rows=timedOut?[]:sales[area].slice(0,fault===2&&!recovered?6:7);
    const valid=rows.length===7;
    const total=valid?rows.reduce((a,b)=>a+b,0):null;
    id("trace").innerHTML=`<ol class="trace">${[
      ["Plan",area+" sales"],["Query",timedOut?"Timed out":rows.length+" rows"],
      ["Validate",timedOut?"Skipped":rows.length+"/7 days"],["Report",valid?"Published":"Withheld"]
    ].map(([label,result])=>"<li><small>"+label+"</small><strong>"+result+"</strong></li>").join("")}</ol>
    <p>${valid?"Weekly sales totaled <strong>$"+total.toLocaleString("en-US")+"</strong>. All seven daily totals are present.":timedOut?"The sales tool did not respond. The report is on hold until the agent gets a result.":"Sunday is missing. Publishing six days as a full week would understate revenue."}</p>`;
    id("repair").hidden=valid;
    id("repair").querySelector("span").textContent=timedOut?"Retry lookup":"Recover Sunday";
    id("traceJson").textContent=JSON.stringify({tool:"weekly_sales",area,attempt:recovered?2:1,daily:rows,total},null,2);
  }
  id("repair").onclick=()=>run(true);
  id("area").onchange=()=>run();
  bindChoices("fault",i=>{fault=i;run();});
}
function retrieval() {
  const docs=[
    ["R2","Returns","Return unopened headphones within 30 days of delivery.",[1,0,0,0]],
    ["W3","Warranty","Cable defects are covered for one year.",[0,1,0,0]],
    ["S4","Domestic shipping","Standard domestic shipping takes five business days.",[0,0,1,0]]
  ];
  const queries=[
    ["How long do I have to send them back?",[1,0,0,0],"A refund is available for 90 days."],
    ["Are cable defects covered?",[0,1,0,0],"All parts have lifetime coverage."],
    ["What does international shipping cost?",[0,0,0,1],"International shipping is free."]
  ];
  labBody.innerHTML=labTitle("Local retrieval · three sample policies","Which answer has evidence?")+
    choices("questions",["Send it back","Cable damage","International fees"])+
    '<p id="question"></p>'+choices("searchType",["Hybrid","Keywords only"])+
    '<div id="answers" role="status"></div><div class="technical" id="ranks"></div>';
  let query=0, hybrid=true;
  const words=s=>new Set(s.toLowerCase().match(/[a-z]+/g).filter(w=>w.length>3));
  function search() {
    const [question,vector,claim]=queries[query];
    const terms=words(question);
    // Single-intent unit vectors: their dot product equals cosine similarity.
    const results=docs.map(([ref,name,passage,features])=>{
      const tokens=words(passage);
      const overlap=[...terms].filter(w=>tokens.has(w)).length/terms.size;
      const intent=features.reduce((n,f,i)=>n+f*vector[i],0);
      return {ref,name,passage,score:hybrid?0.35*overlap+0.65*intent:overlap};
    }).sort((a,b)=>b.score-a.score);
    const best=results[0];
    id("question").textContent=question;
    id("answers").innerHTML=`<div class="compare">
      <div><small>Unsupported claim</small><p>${claim}</p></div>
      <div><small>Grounded response</small><p><strong>${best.score>=0.5?best.passage+" ["+best.ref+"]":"Insufficient evidence."}</strong></p></div>
      </div><details><summary>Source passages${icon("ChevronDown")}</summary>
      ${results.map(r=>"<p><strong>"+r.ref+" · "+r.name+"</strong><br>"+r.passage+"</p>").join("")}</details>`;
    id("ranks").innerHTML=bars("Retrieval scores",results.map(r=>[r.ref,r.score,r.score.toFixed(2)]),1)+
      '<p>Threshold 0.50. Keyword coverage counts matching query terms longer than three letters. Hybrid ranking uses 35% coverage and 65% cosine similarity on hand-labeled intent vectors. The example uses fixed claims and extracts passages locally.</p>';
  }
  bindChoices("questions",i=>{query=i;search();});
  bindChoices("searchType",i=>{hybrid=i===0;search();});
}

function booking() {
  labBody.innerHTML=labTitle("Browser simulation · Spring Boot contract","Who gets the last slot?")+`
    <p>Sam and Lee both want the same time. Only one reservation can succeed.</p>
    <div class="row"><button class="btn small" id="sam">Book for Sam</button>
      <button class="btn small outline" id="lee">Book for Lee</button>
      <button class="textlink" id="resetSlot">${icon("RotateCcw")} Reset</button></div>
    <div class="technical">
      <label>POST /slots/1/reservations<textarea id="payload" spellcheck="false" rows="3"></textarea></label>
      <button class="btn small" id="post">${icon("Send")} Send request</button>
    </div>
    <div class="verdict" id="response" role="status"></div>
    <button id="retrySlot" class="textlink">${icon("RotateCcw")} Retry winning request</button>
    <pre class="technical" id="responseJson"></pre>
    <p class="technical">The Java service serializes the check and write within one JVM. The concurrency test runs 32 contenders against the same slot. This browser example stores a single booking in memory.</p>`;
  let owner;
  const sam={customer:"sam",requestId:"r1"};
  const valid=v=>typeof v==="string" && /^[a-zA-Z0-9_-]{1,32}$/.test(v);
  function show(status,message) {
    id("response").textContent=status+" · "+message;
    id("responseJson").textContent="GET /slots/1  →  "+JSON.stringify({available:!owner});
    id("retrySlot").hidden=!owner;
  }
  function reserve(data) {
    if (!valid(data?.customer)||!valid(data?.requestId)) {
      show("400 INVALID","Both identifiers need 1 to 32 letters, digits, underscores or hyphens.");
    } else if (!owner) {
      owner=data;
      show("201 CREATED","Slot reserved for "+owner.customer+".");
    } else if (owner.customer===data.customer && owner.requestId===data.requestId) {
      show("200 REPLAY","Same request. "+owner.customer+" still has one booking.");
    } else {
      show("409 CONFLICT","Already reserved for "+owner.customer+". No change.");
    }
  }
  function send(data) {
    id("payload").value=JSON.stringify(data,null,2);
    reserve(data);
  }
  id("sam").onclick=()=>send(sam);
  id("lee").onclick=()=>send({customer:"lee",requestId:"r2"});
  id("retrySlot").onclick=()=>send(owner);
  id("post").onclick=()=>{
    let data;
    try {data=JSON.parse(id("payload").value);}
    catch {show("400 BAD REQUEST","Malformed JSON.");return;}
    reserve(data);
  };
  id("resetSlot").onclick=()=>{
    owner=null;
    id("payload").value=JSON.stringify(sam,null,2);
    show("Available","One slot left.");
  };
  id("resetSlot").click();
}

function forecast() {
  labBody.innerHTML=labTitle("Synthetic demand · four-week backtest","How much inventory would you order?")+
    choices("models",["Linear trend","4-week average"])+`
    <label class="check"><input type="checkbox" id="spike"> Promotion in week 15</label>
    <div id="chart"></div>
    <div class="row legend"><span>Actual units</span><span>Forecast</span><span>One RMSE band</span></div>
    <p role="status" id="stock"></p><div id="errors" class="technical"></div>`;
  const train=[91,101,98,116,112,128,123,138,152,142,157,165];
  function render(model) {
    const actual=[169,180,id("spike").checked?254:178,192];
    function predict(data,horizon) {
      if(model) return data.slice(-4).reduce((a,b)=>a+b)/4;
      const mid=(data.length-1)/2;
      const mean=data.reduce((a,b)=>a+b)/data.length;
      const slope=data.reduce((s,v,i)=>s+(i-mid)*(v-mean),0)/data.reduce((s,v,i)=>s+(i-mid)**2,0);
      return mean+slope*(mid+horizon);
    }
    const forecasts=actual.map((_,i)=>Math.round(predict(train,i+1)));
    const residuals=train.slice(4).map((v,i)=>v-predict(train.slice(0,i+4),1));
    const rmse=Math.sqrt(residuals.reduce((s,e)=>s+e*e,0)/residuals.length);
    const gaps=actual.map((v,i)=>v-forecasts[i]);
    const mae=gaps.reduce((s,v)=>s+Math.abs(v),0)/gaps.length;
    const short=gaps.reduce((s,v)=>s+Math.max(0,v),0);
    const excess=gaps.reduce((s,v)=>s+Math.max(0,-v),0);
    const points=(series,start=0)=>series.map((v,i)=>[14+(i+start)*42,258-v*.88]);
    const area=[...points(forecasts.map(v=>v+rmse),12),...points(forecasts.map(v=>v-rmse),12).reverse()];
    id("chart").innerHTML=`<svg viewBox="0 0 664 224" role="img" aria-label="Weekly demand and forecast for weeks 13 through 16">
      <path d="M14 44H650 M14 110H650 M14 176H650 M497 8V198" stroke="var(--line)" stroke-dasharray="5 5"/>
      <polygon points="${area.join(" ")}" fill="var(--flame)" opacity=".23"/>
      <polyline fill="none" stroke="currentColor" stroke-width="3" points="${points([...train,...actual]).join(" ")}"/>
      <polyline fill="none" stroke="var(--flame)" stroke-width="4" points="${points([train.at(-1),...forecasts],11).join(" ")}"/>
      ${points(actual,12).map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="5" fill="currentColor"><title>Week ${13+i}: ${actual[i]} units</title></circle>`).join("")}
      <g fill="currentColor" font-size="18"><text x="12" y="219">Week 1</text><text x="408" y="219">Week 12</text><text x="566" y="219">Week 16</text></g></svg>`;
    id("stock").innerHTML=`Order <strong>${forecasts.join(", ")} units</strong> for weeks 13 to 16. With no carryover, demand exceeds supply by ${short} units across understocked weeks. Surplus stock totals ${excess} units. Average absolute error: ${mae} units.`;
    id("errors").innerHTML=`<p>Trained on weeks 1 to 12. The band uses one rolling one-step RMSE (±${rmse.toFixed(1)} units), not a confidence interval. The promotion changes only held-out observations.</p>
      <div class="case-table-wrap"><table><thead><tr><th>Week</th><th>Actual</th><th>Order</th><th>Shortfall</th></tr></thead>
      <tbody>${actual.map((v,i)=>`<tr><td>${13+i}</td><td>${v}</td><td>${forecasts[i]}</td><td>${Math.max(0,gaps[i])}</td></tr>`).join("")}</tbody></table></div>`;
  }
  bindChoices("models",i=>{
    id("spike").onchange=()=>render(i);
    render(i);
  });
}

function audioResearch() {
  // Relative RMS energy for each 1% of the original recordings.
  const clips=[
    ["hammer","TangoFlux","Prompt: “Hammer slowly hitting the wooden table.”",[3,0,61,60,14,3,1,0,100,38,5,2,3,1,0,1,2,1,0,71,66,8,3,1,0,94,76,13,4,1,0,0,87,59,11,4,1,0,0,3,3,1,0,4,15,9,56,18,7,2,1,0,48,15,5,2,1,0,0,45,18,6,3,1,1,1,1,0,0,2,1,3,1,1,0,0,0,0,0,0,0,0,0,56,20,8,2,1,3,7,2,0,1,0,0,74,18,7,2,2]],
    ["wavelet","Wavelet VAE","Reconstruction of sample 013 from the wavelet experiment.",[1,1,1,1,1,1,1,1,1,1,2,22,64,2,1,1,2,25,65,2,2,1,1,2,55,43,2,1,1,2,19,84,2,2,2,1,2,100,1,2,1,1,2,31,75,2,1,1,2,4,74,2,2,1,1,2,45,50,2,1,1,2,32,92,2,2,2,2,1,100,14,2,1,1,2,81,48,2,1,1,2,1,82,2,2,1,1,2,50,22,2,1,1,1,1,1,1,1,1,1]]
  ];
  labBody.innerHTML=labTitle("Project recordings · machine listening","Sound synthesis and reconstruction")+
    choices("clips",clips.map(c=>c[1]))+`
      <p id="caption"></p>
      <div class="wave" aria-hidden="true" id="wave"></div>
      <audio id="track" preload="metadata" controls></audio>
      <p>These recordings come from separate experiments with different inputs.</p>
      <div class="technical">
        ${bars("Fréchet Audio Distance · lower is better",[["AudioLDM",62.68,"62.68"],["+ Tango2",53.59,"53.59"],["+ TangoFlux",51.08,"51.08"]],70)}
        <p>These scores compare generation pipelines against a 60-sample development set. They measure distributional similarity, not the quality of either individual clip.</p>
      </div>`;
  const audio=id("track");
  const wave=id("wave");
  audio.ontimeupdate=()=>{
    const position=audio.currentTime/audio.duration*100;
    [...wave.children].forEach((bar,i)=>bar.classList.toggle("heard",i<position));
  };
  bindChoices("clips",i=>{
    audio.pause();
    const [name,title,caption,values]=clips[i];
    id("caption").textContent=caption;
    audio.src="assets/audio/"+name+".wav";
    audio.setAttribute("aria-label",title+" recording");
    wave.innerHTML=values.map(n=>'<i style="height:'+(4+n*0.96)+'%"></i>').join("");
  });
}

selectLab("evaluation");
