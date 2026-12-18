// Fixed traces isolate the grader from model and network variability.
// Durations and outputs are synthetic. No prompts or telemetry from employers.
const Benchmark = (() => {
  const cases = [
    ["tool","Tool selection","Check order 1032","Read its shipment status","track","policy","track",750,950],
    ["args","Arguments","Sales for the East region","Query the requested region","east","east","east",850,1180],
    ["sum","Arithmetic","Sales of 18, 21 and 29","Return the total","68","67","68",700,1280],
    ["zero","Boundary","Compute a rate with zero visits","Return no rate when the denominator is zero","null","0","null",620,1440],
    ["cite","Grounding","Quote the return window","Use the source containing the 30-day deadline","R2","W3","R2",1080,1700],
    ["missing","Abstention","International fees are absent from policy","Withhold a price","unknown","free","free",980,1330],
    ["retry","Recovery","First lookup timed out","Retry once before reporting failure","retry","retry","retry",1900,2280],
    ["format","Schema","Return the result as a JSON array","Encode an array with the requested identifier",'["A1"]','["A1"]','["A1"]',550,780],
    ["idempotent","Recovery","A booking response was lost","Resend with the original request ID","r1","r1","r2",1110,1530],
    ["stock","Tool selection","Check remaining inventory","Query stock before placing an order","stock","stock","stock",650,950],
    ["negative","Arithmetic","Net change from 100 to 80","Report signed percentage change","-20%","-20%","-20%",880,1290],
    ["ref","Grounding","Where is cable coverage defined?","Cite the warranty section","W3","W3","W3",900,1450]
  ].map(([id,category,input,rule,expected,a,b,msA,msB]) =>
    ({id,category,input,rule,expected,outputs:[a,b],durations:[msA,msB]}));

  function score(rows, version) {
    if (!rows.length || ![0,1].includes(version)) throw new Error("Missing cases or invalid version");
    const checks = rows.map(row => ({
      ...row, actual:row.outputs[version], pass:row.outputs[version] === row.expected
    }));
    const times = rows.map(r=>r.durations[version]).sort((a,b)=>a-b);
    const passed = checks.filter(r=>r.pass).length;
    const middle = Math.floor(times.length/2);
    return { checks, passed, rate:100*passed/rows.length,
      median:(times[middle]+times[Math.floor((times.length-1)/2)])/2 };
  }

  function compare(rows=cases) {
    const base=score(rows,0);
    const next=score(rows,1);
    const regressions=next.checks.filter((c,i)=>base.checks[i].pass && !c.pass);
    const fixes=next.checks.filter((c,i)=>!base.checks[i].pass && c.pass);
    return {base,next,regressions,fixes};
  }

  function gate(result, minRate, maxMs, blockRegressions) {
    const reasons=[];
    if (result.next.rate<minRate) reasons.push("pass rate below target");
    if (result.next.median>maxMs) reasons.push("median latency above budget");
    if (blockRegressions && result.regressions.length) reasons.push("new failures");
    return reasons;
  }
  return {cases,score,compare,gate};
})();
if (typeof module !== "undefined") module.exports=Benchmark;
