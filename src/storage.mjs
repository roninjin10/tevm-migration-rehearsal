import {validate,limits,batches,sample} from './model.mjs'
export const key='relay.rehearsal'
export const initial=()=>({version:2,plan:{...sample},current:'sample',runs:[]})
const numeric=v=>typeof v==='string'&&/^\d{1,25}$/.test(v)
const readings=r=>Array.isArray(r)&&r.length===4&&numeric(r[0])&&numeric(r[1])&&Number.isInteger(r[2])&&r[2]>=0&&r[2]<16&&typeof r[3]==='boolean'
function check(test){if(!test)throw Error('This copy of the rehearsal workspace cannot be read.')}
export function load(raw){
  if(raw==null)return initial()
  check(raw.length<=1600000)
  const state=JSON.parse(raw)
  if(state.version===1){
    const {members,increaseBps,batchSize,skipId}=state
    return {version:2,plan:validate({version:2,count:members,bps:increaseBps,batch:batchSize,omit:skipId}),current:null,runs:[]}
  }
  check(state.version===2&&Array.isArray(state.runs)&&state.runs.length<=limits.history)
  validate(state.plan)
  for(const run of state.runs){
    validate(run.plan)
    check(Number.isSafeInteger(run.id)&&run.id>0&&run.id<8640000000000000)
    check(['running','paused','complete','cancelled','failed','rewound'].includes(run.phase))
    check(Number.isInteger(run.cursor)&&run.cursor>=0&&run.cursor<=batches(run.plan).length)
    if(run.phase==='running')run.phase='paused'
    if(run.phase==='complete'||run.phase==='rewound'){
      const result=run.result
      for(const rows of [result.before,result.after])check(rows.length===run.plan.count&&rows.every(readings))
      check(Number.isInteger(result.migrated)&&Number.isInteger(result.ms)&&Array.isArray(result.journeys)&&result.journeys.length<=24)
      check(Array.isArray(result.receipts)&&result.receipts.length<=60)
      for(const receipt of result.receipts)check(/^0x[a-f0-9]{64}$/.test(receipt.hash)&&numeric(receipt.gas)&&numeric(receipt.block)&&Number.isInteger(receipt.size)&&['migrate','stage','seed'].includes(receipt.action)&&['V1','V2'].includes(receipt.version))
      for(const j of result.journeys) check(Number.isInteger(j.id)&&typeof j.action==='string'&&[j.after,j.before].every(v=>v==='Ineligible'||numeric(v)))
    }else delete run.result
  }
  check(state.current===null||state.current==='sample'||state.runs.some(r=>r.id===state.current))
  if(state.current!==null) state.plan=state.current==='sample'?{...sample}:state.runs.find(r=>r.id===state.current).plan
  return state
}
