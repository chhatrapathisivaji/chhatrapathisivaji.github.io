const {test} = require("node:test");
const assert = require("node:assert/strict");
const {cases,score,compare,gate} = require("./benchmark.js");

test("each case and its paired outputs are complete",()=>{
  assert.equal(new Set(cases.map(c=>c.id)).size,cases.length);
  assert.equal(new Set(cases.map(c=>c.category)).size,8);
  for (const c of cases) {
    assert.equal(c.outputs.length,2);
    assert.equal(c.durations.length,2);
    assert.ok(c.durations.every(n=>n>0));
  }
});
test("pass rate and even and odd medians",()=>{
  const {base,next}=compare();
  assert.equal(base.passed,7);
  assert.equal(next.passed,10);
  assert.equal(base.median,865);
  assert.equal(next.median,1310);
  assert.equal(score(cases.slice(0,3),1).median,1180);
  assert.throws(()=>score([],0));
});
test("regression detection is independent of overall improvement",()=>{
  const report=compare();
  assert.deepEqual(report.regressions.map(r=>r.id),["idempotent"]);
  assert.equal(report.fixes.length,4);
  assert.equal(report.next.checks.find(r=>r.id==="missing").pass,false);
});
test("thresholds are inclusive and use unrounded rates",()=>{
  const report=compare();
  assert.deepEqual(gate(report,report.next.rate,1310,false),[]);
  assert.equal(gate(report,83.34,1309,true).length,3);
  assert.deepEqual(gate(report,80,1400,true),["new failures"]);
});
