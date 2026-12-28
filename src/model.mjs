export const sample = Object.freeze({version:2, count:1000, bps:1200, batch:100, omit:642})
export const cohorts = ['Active','Expired','Pending','Grandfathered','Archived']
export const actions = ['Access','Vote','Renew','Redeem']
export const limits = {file:4096, runtime:120000, history:8}
export function validate(plan) {
  if(!plan || plan.version!==2 || Object.keys(plan).sort().join()!=='batch,bps,count,omit,version')
    throw Error('Expected a Relay v2 plan with count, bps, batch and omit only.')
  const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max
  if(!integer(plan.count,0,1000)) throw Error('Choose 0 to 1,000 members.')
  if(!integer(plan.bps,1,5000)) throw Error('Choose a second-half increase between 0.01% and 50%.')
  if(![25,50,100,200].includes(plan.batch)) throw Error('Use batches of 25, 50, 100 or 200.')
  if(plan.omit!==null && !integer(plan.omit,1,plan.count)) throw Error('The omitted ID must be in this population.')
  return {...plan}
}
export function parsePlan(raw) {
  if(typeof raw!=='string'||raw.length>limits.file) throw Error('Plan exceeds the 4 KB limit.')
  try{return validate(JSON.parse(raw))}catch(e){if(e instanceof SyntaxError)throw Error('Invalid JSON. Import an exported plan file.');throw e}
}
export function member(id) {
  // A fixed ordering keeps every ID stable when the roster grows.
  const n=(Math.imul(id,73)+Math.imul(id*id,11)+Math.floor(id/7)*19)%100
  const status=(id===642 || id%25===7) ? 4 : n<48 ? 0 : n<60 ? 1 : n<77 ? 2 : 3
  return {id,address:'0x'+(65536+id).toString(16).padStart(40,'0'),status,
    rate:String([800,1200,1500,1800,2400][id%5]),
    credit:String(id===642 ? 120 : (status===4 ? 1+id%9 : id%6)*20)}
}
export function roster(plan){
  validate(plan)
  return Array.from({length:plan.count},(_,i)=>member(i+1))
}
export function chunks(items,n){
  const groups=[]
  for(let i=0;i<items.length;i+=n) groups.push(items.slice(i,i+n))
  return groups
}
export function batches(plan){
  return chunks(roster(plan).filter(m=>m.id!==plan.omit),plan.batch)
}
export function expected(m,bps){
  const base=BigInt(m.rate)
  const repriced=m.status===0||m.status===1
  const dues=repriced ? base*(20000n+BigInt(bps))/20000n : m.status===3 ? base : 0n
  const mask=[7,4,0,7,0][m.status]+(BigInt(m.credit)>0n?8:0)
  return [String(dues),m.credit,mask]
}
export const sum=(values)=>String(values.reduce((a,b)=>a+BigInt(b),0n))
export function compare(plan,evidence) {
  const rows=roster(plan).map((m,i)=>{
    const before=evidence.before[i], after=evidence.after[i], model=expected(m,plan.bps)
    const problems=[]
    if(!after[3]) problems.push('Member omitted')
    if(after[0]!==model[0]) problems.push('Incorrect dues')
    if(after[1]!==model[1]) problems.push('Credit mismatch')
    if(after[2]!==model[2]) problems.push('Rights changed')
    const outcome=problems.length?'Exception':before[0]!==after[0]?'Dues changed':'Unchanged'
    return {...m,before,after,model,problems,outcome}
  })
  const totals={}
  for(const k of ['before','after','model']){
    totals[k]=[0,1].map(index=>sum(rows.map(r=>r[k][index])))
  }
  const issues=rows.filter(m=>m.problems.length)
  const go=rows.length>0 && !issues.length && evidence.migrated===rows.length &&
    totals.model.every((n,i)=>n===totals.after[i])
  return {rows,totals,issues,go}
}
