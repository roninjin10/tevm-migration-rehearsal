import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {validate,parsePlan,roster,compare,sample,batches,expected} from '../src/model.mjs'
import {initial,load} from '../src/storage.mjs'
import recorded from '../src/sample.json' with {type:'json'}

test('whole-credit arithmetic, rights and cohort rules',()=>{
  const m={rate:'1200',credit:'50'}
  const known=[
    ['1243','50',15],['1243','50',12],['0','50',8],['1200','50',15],['0','50',8]
  ]
  known.forEach((row,status)=>assert.deepEqual(expected({...m,status},725),row))
  assert.deepEqual(expected({...m,credit:'0',status:1},1),['1200','0',4])
})
test('bounded imports and stable identities across roster sizes',()=>{
  for(const values of [{count:1001},{count:3},{count:0,omit:0},{bps:0},{bps:5001},
    {bps:0.5},{omit:'4'},{batch:0},{version:1},{extra:42}]){
    assert.throws(()=>parsePlan(JSON.stringify({...sample,...values})))
  }
  assert.throws(()=>parsePlan(' '.repeat(4097)),/4 KB/)
  assert.throws(()=>parsePlan('{'),/Invalid JSON/)
  assert.deepEqual(parsePlan(JSON.stringify(sample)),sample)
  assert.deepEqual(batches({...sample,count:0,omit:null}),[])
  const all=roster(sample)
  assert.equal(new Set(all.map(m=>m.address)).size,1000)
  assert.deepEqual(roster({...sample,count:20,omit:null}),all.slice(0,20))
  assert.throws(()=>validate(null))
})
test('v1 upgrade, interrupted checkpoint and malformed local state',()=>{
  const prior=readFileSync(new URL('./plan-v1.json',import.meta.url),'utf8')
  const ws=load(prior)
  assert.deepEqual(ws.plan,{version:2,count:12,bps:725,batch:25,omit:7})
  ws.runs.push({id:1,phase:'running',cursor:1,plan:ws.plan})
  ws.current=1
  assert.equal(load(JSON.stringify(ws)).runs[0].phase,'paused')
  ws.runs[0].cursor=2
  assert.throws(()=>load(JSON.stringify(ws)))
  assert.throws(()=>load('{"version":3}'))
  assert.deepEqual(load(null),initial())
})
test('a missing account blocks approval even with matching totals',()=>{
  const result=structuredClone(recorded.result)
  const plan={...sample,omit:null}
  result.after[641]=['0','120',8,true]
  result.migrated=1000
  assert.ok(compare(plan,result).go)
  result.after[641][3]=false
  const report=compare(plan,result)
  assert.equal(report.go,false)
  assert.deepEqual(report.issues[0].problems,['Member omitted'])
  assert.deepEqual(report.totals.after,report.totals.model)
})
