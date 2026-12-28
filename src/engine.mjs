import {createSeason} from './client.mjs'
import {roster,validate,batches,expected,chunks,actions} from './model.mjs'

const decode=w=>[String(w%2n**80n), String((w>>80n)%2n**64n),Number((w>>144n)&255n),!!(w>>152n)]
const addresses=list=>list.map(m=>m.address)
const stageName=['','V1','V2']
async function inspect(client,all){
  const result=[]
  for(const group of chunks(all,100)){
    const raw=await client.read('inspect',[addresses(group)])
    result.push(...raw.map(decode))
  }
  return result
}
async function journey(client,m,action,row){
  let value
  try {
    value=String(await client.read('journey',[action],m.address))
  }catch(e){
    if(!e.message.includes('execution reverted: custom error 0x90b01694')) throw e
    value='Ineligible'
  }
  const expect=row[2]&action ? (action===8?row[1]:action===4?row[0]:'1') : 'Ineligible'
  if(value!==expect) throw Error('Journey disagrees with rights for #'+m.id)
  return value
}

// A cursor refers to a deterministic prefix, never to a different or shared VM.
export async function rehearse(input,{cursor=0,rewind=false,notify=()=>{},stop=()=>false,checkpoint=async()=>{}}={}){
  const started=performance.now()
  const plan=validate(input)
  const all=roster(plan), groups=batches(plan)
  if(!all.length) throw Error('Empty population. Load a sample or add members.')
  if(!Number.isInteger(cursor)||cursor<0||cursor>groups.length) throw Error('Invalid batch cursor')
  const receipts=[]
  let completed=0
  const progress=(phase,detail='')=>notify({phase,detail,completed,total:groups.length,cursor:Math.max(cursor,completed)})
  progress('Starting','Creating two isolated Tevm clients')
  const clients=await Promise.all([createSeason(1),createSeason(2)])
  const write=async(v,action,args,size)=>{
    const receipt=await clients[v-1].write(action,args)
    receipts.push({...receipt,version:stageName[v],size})
  }
  const paused=()=>({paused:true,cursor:Math.max(cursor,completed),receipts})
  const [left,right]=clients
  let seeded=0
  for(const group of chunks(all,200)){
    const params=[addresses(group),...['rate','credit','status'].map(k=>group.map(m=>m[k]))]
    await Promise.all([1,2].map(v=>write(v,'seed',params,group.length)))
    seeded+=group.length
    progress('Seeding',seeded+' / '+all.length+' members on both clients')
    await checkpoint()
    if(stop()) return paused()
  }
  progress('Checking','Verifying identical starting states')
  const [before,initial]=await Promise.all(clients.map(c=>inspect(c,all)))
  if(JSON.stringify(before)!==JSON.stringify(initial) || before.some((r,i)=>r[3]||expected(all[i],0).some((n,j)=>n!==r[j])))
    throw Error('Seed verification failed. Clients must start from identical semantic state.')
  if(rewind)return {before,after:initial,receipts,journeys:[],migrated:0,resumedAt:0,ms:Math.round(performance.now()-started)}
  const archived=all.filter(m=>m.status===4)
  for(const group of chunks(archived,200)) await write(2,'stage',[addresses(group)],group.length)
  let written=0
  for(const group of groups){
    if(stop()) return paused()
    await write(2,'migrate',[addresses(group),plan.bps],group.length)
    written+=group.length
    if(await right.read('migrated')!==BigInt(written)) throw Error('Batch count mismatch')
    completed++
    progress(completed<=cursor?'Rebuilding':'Migrating','Batch '+completed+' / '+groups.length)
    await checkpoint()
  }
  if(stop())return paused()
  progress('Comparing','Reading dues, balances and four rights per member')
  const [baseline,after]=await Promise.all(clients.map(c=>inspect(c,all)))
  if(JSON.stringify(before)!==JSON.stringify(baseline)) throw Error('V1 changed during V2 migration')
  const journeys=[]
  const probes=new Set([plan.omit,...[0,1,2,3,4].map(s=>all.find(m=>m.status===s)?.id)])
  for(const id of probes){
    if(!id)continue
    if(stop())return paused()
    const m=all[id-1]
    progress('Testing journeys','Member #'+id)
    for(const [index,action] of actions.entries()){
      const results=await Promise.all([journey(left,m,1<<index,before[id-1]),journey(right,m,1<<index,after[id-1])])
      journeys.push({id,action,before:results[0],after:results[1]})
    }
  }
  return {before,after,receipts,journeys,migrated:Number(await right.read('migrated')),resumedAt:cursor,ms:Math.round(performance.now()-started)}
}
