// These demos use only local examples. No employer data, model calls or API keys.
const samples = [
  {
    title:"Find the return window", tool:"Policy lookup", input:"Unopened studio headphones",
    output:"Policy R2 · Returns accepted for 30 days from delivery.",
    verdict:"The response cites the 30-day window and its source."
  },
  {
    title:"Summarize last week’s sales", tool:"Sales database", input:"Weekly total · Store A",
    output:"Seven daily totals returned, summing to $8,420.",
    verdict:"All seven dates are present. The total matches the daily records."
  },
  {
    title:"Check a delayed delivery", tool:"Shipment tracker", input:"Order 1032",
    output:"Tracking service timed out.",
    verdict:"The agent withholds an unverified arrival date and offers a retry."
  }
];
const passages = [
  ["How long do I have to return headphones?","Unopened studio headphones may be returned for up to 30 days after delivery.","You have 30 days from delivery if the headphones are unopened.","R2 · Returns"],
  ["Can I get a replacement cable?","One replacement cable is included during the first year of ownership.","Yes, one replacement is included in the first year.","W3 · Warranty"],
  ["Can I change the delivery address?","Shipping addresses can be edited until the warehouse issues a dispatch notice.","You can edit your address before dispatch.","S1 · Delivery"],
  ["Are international exchanges free?","","The available policies do not specify international exchange fees.","No supporting passage"]
];
const experiments = [
  ["agent","Workflow","Agent explorer",agentDemo],
  ["retrieval","FileSearch","RAG explorer",retrievalDemo],
  ["evaluation","Gauge","LLM evaluation",evaluationDemo],
  ["audio","AudioLines","Audio lab",audioDemo],
  ["prediction","TrendingUp","Prediction lab",predictionDemo]
];
const labPanel=id("experiment");
let stopDemo=()=>{};
let selectedLab="";
id("labs").innerHTML=experiments.map(([key,symbol,name])=>
  '<button data-lab="'+key+'" aria-pressed="false">'+icon(symbol)+name+'</button>').join("");
id("labs").onclick=e=>{
  const button=e.target.closest("button");
  if(button) {
    if(location.hash.startsWith("#playground/")) history.replaceState(null,"","#playground/"+button.dataset.lab);
    selectLab(button.dataset.lab);
  }
};
function selectLab(key){
  const demo=experiments.find(([slug])=>slug===key)||experiments[0];
  stopDemo();
  stopDemo=()=>{};
  selectedLab=demo[0];
  for(const b of id("labs").children) b.setAttribute("aria-pressed",b.dataset.lab===selectedLab);
  demo[3]();
}
function choose(label,items) {
  return '<select aria-label="'+label+'" id="example">'+items.map((t,i)=>'<option value="'+i+'">'+t+'</option>').join("")+'</select>';
}
function agentDemo(){
  labPanel.innerHTML=`<h3>How an agent picks a tool</h3>
    ${choose("Sample task",samples.map(s=>s.title))}
    <div class="row steps" role="group" aria-label="Agent steps">
      <button class="chip">1. Select tool</button><button class="chip">2. Execute</button><button class="chip">3. Validate</button>
    </div>
    <div id="trace" aria-live="polite"></div>
    <button class="textlink" id="advance"></button>`;
  const steps=[...labPanel.querySelectorAll(".steps button")];
  let index=0;
  function show(n){
    index=n;
    const s=samples[id("example").value];
    steps.forEach((b,i)=>b.setAttribute("aria-pressed",i===n));
    id("trace").innerHTML=[
      '<p><strong>'+s.tool+'</strong></p><p>Input · '+s.input+'</p>',
      '<p><strong>'+s.tool+'</strong></p><p>'+s.output+'</p>',
      '<p><strong>Response check</strong></p><p>'+s.verdict+'</p>'
    ][n];
    id("advance").innerHTML=n===2?"Restart "+icon("RotateCcw"):"Next step "+icon("ArrowRight");
  }
  steps.forEach((button,i)=>button.onclick=()=>show(i));
  id("advance").onclick=()=>show((index+1)%3);
  id("example").onchange=()=>show(0);
  show(0);
}
function retrievalDemo(){
  labPanel.innerHTML=`<h3>From a question to a cited answer</h3>
    ${choose("Sample question",passages.map(([q])=>q))}
    <div id="answer" aria-live="polite"></div>`;
  function display(){
    const [,quote,answer,ref]=passages[id("example").value];
    id("answer").innerHTML='<div class="micro">'+ref+'</div>'+(quote?'<blockquote>'+quote+'</blockquote>':"")+
      '<div class="micro">Grounded response</div><p>'+answer+'</p>';
  }
  id("example").onchange=display;
  display();
}
function evaluationDemo(){
  labPanel.innerHTML=`<h3>Which version should ship?</h3>
    <p>Two simulated releases, each tested on 100 prompts.</p>
    <table><thead><tr><th>Measure</th><th>Model A</th><th>Model B</th></tr></thead>
    <tbody><tr><td>Correct</td><td>85%</td><td>92%</td></tr><tr><td>Unsupported claims</td><td>7%</td><td>3%</td></tr>
    <tr><td>Median latency</td><td>0.9 s</td><td>1.4 s</td></tr></tbody></table>
    <div class="row"><label for="budget">Latency budget <output id="seconds"></output></label>
    <input id="budget" type="range" min="5" max="20" value="12"></div><p role="status" id="decision"></p>`;
  function compare(){
    const n=Number(id("budget").value);
    id("seconds").textContent=(n/10).toFixed(1)+" s";
    id("decision").textContent=n<9?"Neither model meets this budget.":n<14?"Only A meets the latency budget. It makes more unsupported claims.":"Both models qualify. B answers more prompts correctly and makes fewer unsupported claims.";
  }
  id("budget").oninput=compare;
  compare();
}
let synth;
function audioDemo(){
  labPanel.innerHTML=`<h3>Build a sound scene</h3>
    <p>A browser synthesis demo of foreground and background sound. These are generated tones and noise, separate from the NYU model recordings.</p>
    <div class="row"><label for="rain">Rain</label><input type="range" id="rain" min="0" max="100" value="42"></div>
    <div class="row"><label for="bell">Bell</label><input type="range" id="bell" min="0" max="100" value="60"></div>
    <div class="row"><button class="btn small" id="listen"></button>
    <a class="textlink" href="#project/sound-scene-synthesis">Audio research ${icon("ArrowUpRight")}</a></div>
    <p id="audioState" role="status"></p>`;
  const play=id("listen");
  let source,timer;
  function reset(){
    if(source) {source.stop();source.disconnect();source=null;}
    clearTimeout(timer);
    play.innerHTML=icon("Play")+" Play scene";
  }
  reset();
  stopDemo=reset;
  play.onclick=async()=>{
    if(source) return reset();
    try{
      synth ||= new AudioContext();
      await synth.resume();
      if(!play.isConnected) return;
      const rate=synth.sampleRate;
      const buffer=synth.createBuffer(1,rate*5,rate);
      const data=buffer.getChannelData(0);
      const rain=id("rain").value/100;
      const bell=id("bell").value/100;
      let noise=0;
      for(let j=0;j<data.length;j++){
        const t=j/rate;
        const local=(t+.3)%1.6;
        noise=.86*noise+.14*(Math.random()*2-1);
        const chime=Math.sin(2*Math.PI*660*local)+.5*Math.sin(2*Math.PI*1331*local);
        const fade=Math.min(1,t*8,(5-t)*8);
        data[j]=fade*(rain*noise*.65+bell*chime*.24*Math.exp(-4*local)*Math.min(1,local*100));
      }
      source=synth.createBufferSource();
      source.buffer=buffer;
      source.connect(synth.destination);
      source.start();
      timer=setTimeout(reset,5000);
      play.innerHTML=icon("Square")+" Stop";
    }catch{reset();id("audioState").textContent="Playback is unavailable in this browser.";}
  };
  for(const slider of [id("rain"),id("bell")]) slider.oninput=reset;
}
function predictionDemo(){
  const training=[12,16,19,17,19,22,21,25,29,26,31,33];
  const actual=[32,36,37,40];
  labPanel.innerHTML=`<h3>Forecast weekly demand</h3>
    ${choose("Forecasting method",["Last observed value","Four-week moving average","Linear trend"])}
    <canvas role="img" aria-label="Synthetic weekly demand and a four-week forecast" id="plot"></canvas>
    <small>12 observed weeks · <strong style="color:var(--strong)">4-week forecast</strong> · Dashed actuals</small>
    <p role="status" id="error"></p>`;
  const plot=id("plot");
  function update(){
    if(!plot.clientWidth) return;
    const history=training.slice();
    const model=Number(id("example").value);
    for(let k=0;k<4;k++){
      const mean=history.slice(-4).reduce((sum,n)=>sum+n,0)/4;
      const drift=(training.at(-1)-training[0])/(training.length-1);
      history.push([history.at(-1),mean,history.at(-1)+drift][model]);
    }
    const mae=actual.reduce((sum,n,i)=>sum+Math.abs(n-history[i+training.length]),0)/actual.length;
    id("error").textContent="Mean absolute error over four held-out weeks · "+mae.toFixed(1)+" units";
    const w=plot.clientWidth;
    plot.width=w*2; plot.height=312;
    const c=plot.getContext("2d");
    c.scale(2,2);
    const style=getComputedStyle(plot);
    function line(values,offset,color,dashed=false){
      c.beginPath();
      c.setLineDash(dashed?[5,5]:[]);
      c.strokeStyle=style.getPropertyValue(color);
      c.lineWidth=2.5;
      values.forEach((n,i)=>c.lineTo(21+(i+offset)*(w-25)/15,150-(n-10)*4.5));
      c.stroke();
    }
    c.font="11px monospace";
    c.fillStyle=style.getPropertyValue("--muted");
    for(const units of [20,30,40]) {
      const y=150-(units-10)*4.5;
      c.fillText(String(units),0,y+4);
      c.fillStyle=style.getPropertyValue("--line");
      c.fillRect(21,y,w-24,1);
      c.fillStyle=style.getPropertyValue("--muted");
    }
    plot.setAttribute("aria-label","Weekly demand, training series "+training.join(", ")+". Forecast "+
      history.slice(-4).map(n=>n.toFixed(1)).join(", ")+". Actual demand "+actual.join(", ")+".");
    line(training,0,"--ink");
    line([training.at(-1),...actual],11,"--muted",true);
    line(history.slice(11),11,"--strong");
  }
  id("example").onchange=update;
  const observer=new ResizeObserver(update);
  observer.observe(plot);
  window.addEventListener("palette",update);
  stopDemo=()=>{observer.disconnect();window.removeEventListener("palette",update);};
  update();
}
selectLab("agent");
window.addEventListener("hashchange",()=>{
  if(selectedLab==="audio" && !location.hash.startsWith("#playground")) stopDemo();
});
document.addEventListener("visibilitychange",()=>{if(document.hidden && selectedLab==="audio")stopDemo();});
