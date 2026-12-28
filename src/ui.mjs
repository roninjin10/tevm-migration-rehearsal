import {createElement,LayoutDashboard,History,FileText,CircleHelp,BookOpen,Play,Settings2,Users,Layers,ArrowRight,ArrowLeft,
  ChevronDown,ChevronLeft,ChevronRight,ArrowUpRight,RotateCcw,Undo2,Grid2x2,Grid3x3,UserRound,Inbox,ListChecks,Activity,
  Sprout,Search,X,Check,CircleAlert,TriangleAlert,CircleCheck,ArrowDown,Minus,Download,Upload,Trash2,Printer,
  Pause,Square,Clock3,Wallet,Coins,ShieldCheck,RefreshCw,FlaskConical,Database,ChevronUp,Info,ExternalLink,
  Maximize2,Minimize2,PanelTop,Boxes,ScrollText,FileJson,Hash,SlidersHorizontal,ChartNoAxesColumn,ScanLine} from 'lucide'
import {actions,cohorts,compare,expected,batches,roster,sum} from './model.mjs'
const icons={LayoutDashboard,History,FileText,CircleHelp,BookOpen,Play,Settings2,Users,Layers,ArrowRight,ArrowLeft,ChevronDown,ChevronLeft,ChevronRight,ArrowUpRight,RotateCcw,Undo2,Grid2x2,Grid3x3,UserRound,Inbox,ListChecks,Activity,Sprout,Search,X,Check,CircleAlert,TriangleAlert,CircleCheck,ArrowDown,Minus,Download,Upload,Trash2,Printer,Pause,Square,Clock3,Wallet,Coins,ShieldCheck,RefreshCw,FlaskConical,Database,ChevronUp,Info,ExternalLink,Maximize2,Minimize2,PanelTop,Boxes,ScrollText,FileJson,Hash,SlidersHorizontal,ChartNoAxesColumn,ScanLine}
export const icon=(name,size=17)=>{
  const el=createElement(icons[name])
  el.setAttribute('width',size)
  el.setAttribute('height',size)
  el.setAttribute('stroke-width',1.85)
  el.setAttribute('aria-hidden','true')
  return el.outerHTML
}
export const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const num=v=>BigInt(v).toLocaleString('en-US')
export const pct=p=>String(Math.floor(p.bps/100))+(p.bps%100?'.'+String(p.bps%100).padStart(2,'0').replace(/0$/,''):'')
export const idstr=n=>'#'+String(n).padStart(4,'0')
export const btn=(cmd,label,ic='',cls='',attr='')=>`<button type="button" data-cmd="${cmd}" class="${cls}" ${attr}>${ic?icon(ic):''}${label}</button>`
export const ib=(cmd,label,ic,attr='')=>btn(cmd,'',ic,'icon',`title="${label}" aria-label="${label}" ${attr}`)
export const runName=r=>r.id==='sample'?'Sample run':new Date(r.id).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',second:'2-digit'})
export const name=id=>id===642?'Maya Chen':['Ada','Kai','Cleo','Jude','Sofia','Rory','Remi','Mae','Theo','Inez','Yuki','Luca','Mika','Nina','Milo','Jia','Lin','Rosa','Ravi','Ida','Jay','Anya','Ira','Alex','Pia','Eli','Lea','Finn','Ken','Lina','Kit','Max'][id%32]+' '+['Shaw','Evans','Martin','Zhang','Lee','Stone','Cole','Berg','Bell','James','Wood','King','Park','Rivera','Rao','Chan','Khan','Costa','Liu','Moore','Quinn','Reed','Zhou','Mori','Patel','Kim','Ortiz','Freeman','Smith','Sato','Hsu','Singh'][Math.floor(id/32)]
// Sixteen-pixel portraits use a small set of original indexed palettes.
export function avatar(id){
  const palettes=[['332844','574162','ffcd9f','e89b7e','7051d9','b4a1ff'],['3d2c4c','764951','c98760','ab6952','278888','8cd4ca'],['302842','c66c4c','ffcea7','e79d7e','447cbe','81adf4']]
  const colors=palettes[id%3]
  const pixels=[
    '      1111      ',
    '    11222211    ',
    '   1222222211   ',
    '  122222212211  ',
    '  122221331211  ',
    '  111113333111  ',
    '  113333333311  ',
    '  134313331341  ',
    '  143313331331  ',
    '  114443334411  ',
    '  111334433111  ',
    '  111143341111  ',
    '  115533335511  ',
    '  155653356551  ',
    ' 15555566555551 ',
    '1555555555555551']
  if(id%2)for(const y of [10,11,12])pixels[y]=pixels[y].replace(/^  11/,'    ').replace(/11  $/,'    ')
  return `<svg class="avatar" viewBox="0 -1 16 17" aria-hidden="true" shape-rendering="crispEdges">${pixels.map((line,y)=>[...line].map((c,x)=>c===' '?'':`<path fill="#${colors[Number(c)-1]}" d="M${x} ${y}h1v1h-1z"/>`).join('')).join('')}</svg>`
}
export const flag=(text,tone='')=>`<span class="flag ${tone}">${text}</span>`
export function verdict(data){
  return data.go ? flag('Go','good') : flag('No-go','bad')
}
export function phaseLabel(run){
  return ({paused:'Paused',cancelled:'Cancelled',failed:'Failed',running:'Running',rewound:'Rewound'})[run?.phase]||'Ready'
}
export const answer=(value)=>`<span class="right ${value?'allowed':''}">${icon(value?'Check':'Minus',14)}${value?'Yes':'No'}</span>`
export const outcomes=['Dues changed','Unchanged','Exception']
export const colors=['#8673e9','#67b0ef','#f3b355','#57c8ad','#b1b9cb']
export const outColors=['#8975e9','#5ec7b0','#ed526a']
export function panelTitle(label,ic,extra=''){
  return `<div class="panel-title"><h2>${ic?icon(ic,19):''}${label}</h2>${extra}</div>`
}
export function comparison(m,run,plan){
  const done=run?.phase==='complete',rewound=run?.phase==='rewound'
  const row=(label,l,r,bad=false)=>`<tr><td>${label}</td><td>${l}</td><td class="${bad?'loss':''}">${r}</td></tr>`
  const before=m.before,after=m.after
  const issue=m.problems?.length
  return `<aside id="inspector" class="card inspector">
    ${panelTitle('Member details','UserRound',`<div class="controls">${ib('prev','Previous member','ChevronLeft',m.id===1?'disabled':'')}${ib('next','Next member','ChevronRight',m.id===plan.count?'disabled':'')}</div>`)}
    <div class="person">${avatar(m.id)}<div><b>${name(m.id)}</b><small>Member ${idstr(m.id)}</small></div>${flag(cohorts[m.status])}</div>
    <table class="comparison"><thead><tr><th>${done||rewound?'Field':'Model'}</th><th>${done?'Before':rewound?'Baseline':'V1'}</th><th>${done?'After':rewound?'Restored':'Expected V2'}</th></tr></thead><tbody>
    ${row('Season dues',num(before[0])+' cr',num(after[0])+' cr',done&&m.model[0]!==after[0])}
    ${row('Credit balance',num(before[1])+' cr',num(after[1])+' cr',done&&after[1]!==before[1])}
    ${actions.map((a,i)=>row(['Access','Voting','Renewal','Redemption'][i],answer(before[2]&1<<i),answer(after[2]&1<<i),done&&!!((before[2]^after[2])&1<<i))).join('')}
    </tbody></table>
    ${done&&issue ? btn('tab:exceptions',`<strong>${before[1]!==after[1]?'Credit lost':'Member omitted'}</strong>View exception ${icon('ArrowRight',15)}`,'TriangleAlert','callout danger'):
      `<div class="callout ${done||rewound?'success':'muted'}">${icon(done||rewound?'CircleCheck':'Info',17)}${done?'All rights preserved':rewound?'Baseline restored':'Modeled values · Run to verify'}</div>`}
  </aside>`
}
export function metrics(data){
  const {totals,issues,rows}=data
  const lost=BigInt(totals.before[1])-BigInt(totals.after[1])
  const delta=BigInt(totals.after[0])-BigInt(totals.before[0])
  const metric=(i,k,n,d,tone='')=>`<div><div class="metric-name">${icon(i,17)}${k}</div><div class="metric">${num(n)} <small class="${tone}">${d}</small></div></div>`
  return `<div class="card metrics">
    ${metric('Users','Migrated',rows.filter(m=>m.after[3]).length,'of '+num(rows.length))}
    ${metric('Coins','Total dues',totals.after[0],(delta>0?'+':'')+num(delta)+' cr','positive')}
    ${metric('Wallet','Total credits',totals.after[1],lost?'−'+num(lost)+' cr':'Preserved',lost?'loss':'positive')}
    ${metric('ShieldCheck','Rights preserved',rows.filter(m=>m.before[2]===m.after[2]).length,'of '+num(rows.length))}
  </div>`
}
export function cohortsTable(rows){
  return `<div class="card cohorts">${panelTitle('Cohort breakdown','Users')}
   <div class="overflow"><table><thead><tr><th>Plan</th><th>Members</th><th>Dues changed</th><th>Before (cr)</th><th>After (cr)</th><th>Exceptions</th></tr></thead>
   <tbody>${cohorts.map((c,i)=>{
    const rs=rows.filter(r=>r.status===i)
    return `<tr><td><i class="chip" style="--color:${colors[i]}"></i>${c}</td><td>${rs.length}</td><td>${rs.filter(r=>r.before[0]!==r.after[0]).length}</td><td>${num(sum(rs.map(r=>r.before[0])))}</td><td>${num(sum(rs.map(r=>r.after[0])))}</td><td>${rs.filter(r=>r.problems.length).length}</td></tr>`
   }).join('')}</tbody></table></div></div>`
}
export function empty(title,description,buttons='',ic='Inbox'){
  return `<section class="card empty">${icon(ic,30)}<h2>${title}</h2><p>${description}</p><div class="actions">${buttons}</div></section>`
}
export function modelRows(plan){
  return roster(plan).map(m=>({...m,before:expected(m,0),after:expected(m,plan.bps)}))
}
export function planView(plan,run){
  const groups=batches(plan)
  const last=run?.phase==='complete'?groups.length:run?.cursor||0
  return `<div class="card prose">
   ${panelTitle('Migration plan','ListChecks',btn('export-plan','Export plan','Download','outline small'))}
   <p>Seed ${num(plan.count)} synthetic members on both contracts. Verify identical dues, credit and rights. Stage archived credit in V2, then carry it back as each member migrates.</p>
   <div class="formula">V2 dues = V1 dues + floor(V1 dues × ${plan.bps} ÷ 20,000)</div>
   <p>The ${pct(plan)}% increase applies to the second half for active and expired members. Grandfathered rates stay fixed. Pending and archived members owe zero. Balances and rights must stay intact.</p>
   ${plan.omit?`<div class="callout danger">${icon('TriangleAlert')}Deliberate omission · ${name(plan.omit)} ${idstr(plan.omit)} ${btn('fix','Include member','UserRound','small outline')}</div>`:''}
   </div>
   <section class="card">${panelTitle('Batch sequence','Layers',flag(last+' / '+groups.length+' completed'))}
   <div class="overflow"><table><thead><tr><th>Batch</th><th>Member range</th><th>Size</th><th>Status</th></tr></thead><tbody>
   ${groups.map((g,i)=>`<tr><td>${String(i+1).padStart(2,'0')}</td><td>${idstr(g[0].id)} – ${idstr(g.at(-1).id)}</td><td>${g.length}</td><td>${i<last?'Completed':'Planned'}</td></tr>`).join('')}
   </tbody></table></div></section>`
}
export function issuesView(data,run){
  if(!data)return empty('No comparison yet','Run the migration to check every account against the plan.')
  if(!data.issues.length)return empty('No exceptions','All members migrated with the expected dues, credit and rights.',btn('report','View report','FileText','outline'),'CircleCheck')
  return data.issues.map(m=>`<article class="card prose">
    ${panelTitle(m.problems.join(' · '),'TriangleAlert',flag('Blocking','bad'))}
    <div class="person">${avatar(m.id)}<div><b>${name(m.id)} · ${idstr(m.id)}</b><small>${cohorts[m.status]}</small></div>${btn('member:'+m.id,'Inspect member','Search','small outline')}</div>
    <p>${!m.after[3]?'This account was left out of the V2 batches. ':''}${m.before[1]!==m.after[1]?'Its '+m.before[1]+' credits are still staged. Redemption is unavailable until the account migrates.':''}${m.after[0]!==m.model[0]?'Expected '+m.model[0]+' cr in dues. V2 returned '+m.after[0]+' cr.':''}</p>
    <div class="overflow"><table><thead><tr><th>Journey</th><th>V1 result</th><th>V2 result</th></tr></thead><tbody>${run.result.journeys.filter(j=>j.id===m.id).map(j=>`<tr><td>${esc(j.action)}</td><td>${j.before}</td><td>${j.after}</td></tr>`).join('')}</tbody></table></div>
    <p>Rebuild both clients with the full roster to verify the correction. The original run stays in history.</p>
    <div class="actions">${btn('correct','Include & replay','Play','primary')}${btn('rewind','Rewind simulator','Undo2','outline')}</div>
    </article>`).join('')
}
export function logView(run){
  if(!run?.result)return empty('No completed execution','Receipts and read-only journey results appear here once a run finishes.')
  const {receipts,journeys}=run.result
  return `<section class="card prose">${panelTitle('Transaction receipts','ScrollText',flag(receipts.length+' mined'))}
  <p>Stateful calls on separate local chains. Block numbers are per client. Each transaction emitted one event.</p>
  <div class="overflow"><table><thead><tr><th>Contract</th><th>Block</th><th>Action</th><th>Members</th><th>Gas used</th><th>Transaction</th></tr></thead><tbody>${receipts.map(r=>`<tr><td>${r.version}</td><td>${r.block}</td><td>${r.action}</td><td>${r.size}</td><td>${num(r.gas)}</td><td><details><summary>${r.hash.slice(0,10)}…</summary><code>${r.hash}</code></details></td></tr>`).join('')}</tbody></table></div></section>
  ${journeys.length?`<section class="card prose">${panelTitle('Member journeys','Activity')}<p>Read-only eth_call from each sampled address. Access and voting return 1 when allowed. Renewal returns dues and redemption returns available credit. Ineligible indicates a contract revert.</p>
  <div class="overflow"><table><thead><tr><th>Member</th><th>Action</th><th>V1</th><th>V2</th></tr></thead><tbody>${journeys.map(j=>`<tr><td>${btn('member:'+j.id,idstr(j.id),'','link')}</td><td>${esc(j.action)}</td><td>${j.before}</td><td>${j.after}</td></tr>`).join('')}</tbody></table></div></section>`:''}`
}
export function reportView(record){
  const {result,plan}=record
  const data=compare(plan,result)
  return `<div class="page-heading"><div>${btn('back','Back','ArrowLeft','link')}<h1>Migration report</h1></div>
    <div class="actions">${btn('json','Export JSON','Download','outline')}${btn('print','Print report','Printer','primary')}</div></div>
    <article class="card prose report">
    ${panelTitle('Season dues migration',null,verdict(data))}
    <p>Meadow Co-op · V1 → V2 · ${runName(record)} · ${num(plan.count)} members · ${result.ms} ms</p>
    <h3>${data.go?'Every member matches the reference model.':'Hold the migration. '+data.issues.length+' unresolved exception(s).'}</h3>
    ${data.issues.map(m=>`<p>${idstr(m.id)} ${name(m.id)} · ${m.problems.join(', ')}. Credit ${m.before[1]} → ${m.after[1]} cr. Include this member and replay before proceeding.</p>`).join('')}
    <div class="overflow"><table><thead><tr><th>Metric</th><th>V1</th><th>Expected V2</th><th>Observed V2</th></tr></thead>
    <tbody>${['Dues (cr)','Credit (cr)'].map((v,i)=>`<tr><td>${v}</td>${['before','model','after'].map(k=>`<td>${num(data.totals[k][i])}</td>`).join('')}</tr>`).join('')}
    <tr><td>Members migrated</td><td>0</td><td>${plan.count}</td><td>${result.migrated}</td></tr>
    ${actions.map((a,i)=>`<tr><td>${a} rights</td>${['before','model','after'].map(k=>`<td>${data.rows.filter(r=>r[k][2]&1<<i).length}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <h3>Scope and assumptions</h3>
    <p>Second-half increase of ${pct(plan)}% on active and expired dues, rounded down in whole credits. Grandfathered plans are fixed. Pending and archived dues are zero. All existing credit and rights must survive.</p>
    <p>${batches(plan).length} batches of up to ${plan.batch}. ${plan.omit?'Omitted '+idstr(plan.omit)+'.':'Full roster.'} ${result.receipts.length} mined transactions. ${result.journeys.length} paired journey checks. Both clients were seeded equally and every member was read back.</p>
    <p>A go decision covers this synthetic scenario only. A simulator rewind cannot reverse a real transaction.</p>
    </article>${cohortsTable(data.rows)}`
}
