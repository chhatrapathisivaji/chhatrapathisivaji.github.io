# Deterministic agent evaluation

[Run the dashboard](https://chhatrapathisivaji.github.io/#playground/evaluation) or use Node.js 20+ from this directory. No dependencies, model credentials or employer traces.

```sh
node --test benchmark.test.js
node -e 'const b=require("./benchmark"); const r=b.compare(); console.table(r.next.checks.map(({id,expected,actual,pass})=>({id,expected,actual,pass}))); console.log(b.gate(r,80,1500,true))'
```

Each synthetic test has a task, rule, expected canonical value, two recorded example outputs and simulated durations in milliseconds. The same evaluator runs on the site and the command line. Add a row to the cases array to extend the suite.

1. Compare each structured value against the expected string. No model judge or arbitrary code execution.
2. Count passes and sort durations to find median latency. Pair results by the same fixture.
3. Surface changed outcomes and evaluate minimum pass rate, latency budget and regression policy independently.

The supplied candidate passes 10/12 to the baseline's 7/12. It fixes four failures but introduces a retry-key regression. Default policy blocks the release. These are intentionally small counterexamples, not estimates of production accuracy or actual model latency.
