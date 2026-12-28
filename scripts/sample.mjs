import fs from 'node:fs'
import {strict as assert} from 'node:assert'
import {rehearse} from '../src/engine.mjs'
import {sample, compare} from '../src/model.mjs'
const result=await rehearse(sample,{notify:e=>console.log(e.phase,e.detail,Math.round(performance.now()))})
const {totals,issues}=compare(sample,result)
console.log(totals,issues,result.journeys.slice(0,4),result.receipts.length,result.ms)
assert.deepEqual(issues.map(r=>r.id),[642])
assert.equal(result.journeys[3].after,'Ineligible')
fs.writeFileSync('src/sample.json',JSON.stringify({plan:sample,result})+'\n')
const fixed={...sample,omit:null}
const replay=await rehearse(fixed)
const check=compare(fixed,replay)
assert.equal(check.go,true)
console.log('Corrected',check.totals,replay.ms)
