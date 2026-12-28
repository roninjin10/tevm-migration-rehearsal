import assert from 'node:assert/strict'
import {test} from 'node:test'
import {rehearse} from '../src/engine.mjs'
import {createSeason} from '../src/client.mjs'
import {sample,compare,member,roster} from '../src/model.mjs'
import recorded from '../src/sample.json' with {type:'json'}

test('interrupt, resume, detect the omission and replay all 1,000 accounts',async()=>{
  let checkpoint=0
  const partial=await rehearse(sample,{
    notify:p=>{checkpoint=p.completed},
    stop:()=>checkpoint===1
  })
  assert.equal(partial.paused,true)
  assert.equal(partial.cursor,1)
  assert.equal(partial.receipts.filter(r=>r.action==='migrate').length,1)
  const rebuilt=[]
  const result=await rehearse(sample,{cursor:partial.cursor,notify:p=>{
    if(p.phase==='Rebuilding')rebuilt.push(p.completed)
  }})
  assert.deepEqual(rebuilt,[1])
  assert.equal(result.resumedAt,1)
  assert.equal(result.migrated,999)
  assert.deepEqual(sample,recorded.plan)
  for(const field of ['before','after','journeys'])assert.deepEqual(result[field],recorded.result[field])
  const observed=compare(sample,result)
  assert.equal(observed.go,false)
  assert.deepEqual(observed.issues.map(m=>m.id),[642])
  assert.deepEqual(result.before[641],['0','120',8,false])
  assert.deepEqual(result.after[641],['0','0',0,false])
  assert.deepEqual(result.journeys.find(j=>j.id===642&&j.action==='Redeem'),
    {id:642,action:'Redeem',before:'120',after:'Ineligible'})
  const migrations=result.receipts.filter(r=>r.action==='migrate')
  assert.equal(migrations.length,10)
  assert.equal(migrations.reduce((n,r)=>n+r.size,0),999)
  assert.ok(result.receipts.every(r=>r.status==='success'&&Number(r.gas)>0&&r.logs===1))
  const fixed={...sample,omit:null}
  const replay=await rehearse(fixed)
  assert.equal(replay.migrated,1000)
  assert.deepEqual(replay.before,result.before)
  const report=compare(fixed,replay)
  assert.ok(report.go)
  let dues=0,credits=0
  for(const m of roster(fixed)){
    const due=[0,1].includes(m.status)?Math.floor(Number(m.rate)*106/100):m.status===3?Number(m.rate):0
    const rights=[7,4,0,7,0][m.status]|(Number(m.credit)>0?8:0)
    assert.deepEqual(replay.after[m.id-1],[String(due),m.credit,rights,true])
    dues+=due
    credits+=Number(m.credit)
  }
  assert.deepEqual(report.totals.after,[String(dues),String(credits)])
  assert.deepEqual(observed.totals.after,[String(dues),String(credits-120)])
  console.log(process.version,process.platform,process.arch,'1000 members, resume',result.ms,'ms, replay',replay.ms,'ms',report.totals)
})
test('rebuild the baseline and reject invalid runs',async()=>{
  const plan={...sample,count:12,omit:7}
  const result=await rehearse(plan,{rewind:true})
  assert.deepEqual(result.before,result.after)
  assert.equal(result.migrated,0)
  assert.deepEqual(result.after[6],['0','160',8,false])
  await assert.rejects(rehearse({...plan,count:0,omit:null}),/Empty/)
  await assert.rejects(rehearse(plan,{cursor:2}),/cursor/)
})
test('contract refuses duplicate migration and changes stay isolated',async()=>{
  const right=await createSeason(2),other=await createSeason(2)
  const m=member(2)
  await right.write('seed',[[m.address],[m.rate],[m.credit],[m.status]])
  await right.write('migrate',[[m.address],1200])
  // eth_call exercises the same duplicate guard without recording a second transaction.
  await assert.rejects(right.read('migrate',[[m.address],1200]),/revert/i)
  assert.equal(await right.read('migrated'),1n)
  assert.equal(await other.read('migrated'),0n)
  await assert.rejects(other.read('inspect',[[m.address]]),/revert/i)
})
