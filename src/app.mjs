import capture from './sample.json' with {type:'json'}
import {sample,validate,parsePlan,cohorts,actions,compare,batches,limits,member} from './model.mjs'
import {load,initial,key} from './storage.mjs'
import {esc,icon,ib,btn,flag,verdict,name,phaseLabel,runName,pct,idstr,num,panelTitle,comparison,metrics,cohortsTable,modelRows,planView,issuesView,logView,reportView,empty,colors,outColors,outcomes} from './ui.mjs'
const $=s=>document.querySelector(s)
const app=$('#app'),modal=$('#modal')
const demo={...capture,id:'sample',phase:'complete',cursor:batches(sample).length}
let ws,corrupt=false,volatile=false
try{ws=load(localStorage.getItem(key))}catch(e){ws=initial();if(e.name==='SecurityError')volatile=true;else corrupt=true}
let page='home',tab='overview',previous,report,selected=0,mode='plan',filter='',timer,worker,limit,progress,zoom=false
const record=id=>id==='sample'?demo:ws.runs.find(r=>r.id===Number(id))
const current=()=>record(ws.current)
const analysis=()=>current()?.phase==='complete'?compare(ws.plan,current().result):null
const rows=()=>analysis()?.rows??preview()
function preview(){
  const restored=current()?.phase==='rewound'?current().result:null
  const list=modelRows(ws.plan)
  return restored?list.map((m,i)=>({...m,before:restored.before[i],after:restored.after[i]})):list
}
function save(){
  if(corrupt)return
  try{localStorage.setItem(key,JSON.stringify(ws));volatile=false}catch{volatile=true}
}
function notify(text){
  clearTimeout(timer);$('#notice').textContent=text
  timer=setTimeout(()=>$('#notice').textContent='',3900)
}
function resetView(){
  page='home';tab='overview';filter='';selected=0;zoom=false;mode='plan'
  save();render();scrollTo(0,0)
}
function usePlan(plan){ws.current=null;ws.plan=validate(plan);resetView()}
function openRecord(r){ws.current=r.id;ws.plan=r.plan;resetView()}
function nav(){
  const link=(id,text,ic)=>btn('nav:'+id,text,ic,'navlink',page===id||page==='report'&&id==='reports'?'aria-current="page"':'')
  return `<header><div class="wrap top">
    <button class="brand" data-cmd="nav:home"><img src="/logo.svg" alt="">Relay</button>
    <nav>${link('home','Rehearsal','LayoutDashboard')}${link('history','Run history','History')}${link('reports','Reports','FileText')}</nav>
    <div class="utilities"><span class="local"><i></i>Local Tevm</span>${btn('guide','Guide','BookOpen','quiet')}</div>
  </div></header>`
}
function hero(p,r){
  const primary=r?.phase==='paused'?btn('resume','Resume run','Play','primary'):p.count?btn('run','Run rehearsal','Play','primary'):btn('sample','Load sample','RefreshCw','primary')
  return `<section class="hero">
    <div class="eyebrow">${icon('Sprout',17)} Meadow Co-op</div>
    <h1>Season dues migration</h1>
    <div class="meta"><span>V1 ${icon('ArrowRight',14)} V2</span><i></i>${num(p.count)} members<i></i>${batches(p).length} batches</div>
    <div class="actions">${worker?(r.rewind?'':btn('pause','Pause','Pause','primary'))+btn('cancel','Cancel','Square','outline'):primary+btn('edit','Edit plan','SlidersHorizontal','outline')}</div>
    <div class="hero-status">${icon(r?.id==='sample'?'FlaskConical':'Clock3',15)}${r?.id==='sample'?'Sample run':r?.phase==='complete'?runName(r):phaseLabel(r)}</div>
  </section>`
}
function tabs(data,r){
  return `<div class="toolbar"><div class="tabs" aria-label="Rehearsal sections">
  ${[['overview','Overview','Grid2x2'],['plan','Migration plan','ListChecks'],['exceptions','Exceptions','Inbox'],['log','Activity log','Activity']].map(([id,label,ic])=>btn('tab:'+id,label+(id==='exceptions'&&data?.issues.length?`<span class="count">${data.issues.length}</span>`:''),ic,'tab',tab===id?'aria-current="page"':'')).join('')}
  </div>
  <div class="actions">${data?btn('rewind','Rewind','Undo2','quiet small')+btn('report','View report','FileText','outline small'):!worker&&r?.id!=='sample'?btn('sample','Load sample','RefreshCw','quiet small'):''}</div></div>`
}
function mosaic(list,data){
  const groups=mode==='plan'?cohorts:outcomes,palette=mode==='plan'?colors:outColors
  const group=m=>mode==='plan'?m.status:groups.indexOf(m.outcome)
  const counts=groups.map((c,i)=>list.filter(r=>group(r)===i).length)
  const toggle=`<div class="controls">${data?`<label class="select"><select id="mode" aria-label="Group members by"><option value="plan">By plan</option><option value="outcome" ${mode==='outcome'?'selected':''}>By outcome</option></select>${icon('ChevronDown',15)}</label>`:''}${ib('zoom',zoom?'Collapse mosaic':'Expand mosaic',zoom?'Minimize2':'Maximize2')}</div>`
  return `<section class="card mosaic">
    ${panelTitle('Population mosaic','',toggle)}
    <div id="grid" class="grid" role="group" aria-label="Member roster. Use arrow keys to navigate.">
    ${list.map(m=>`<button data-cell="${m.id}" aria-label="${idstr(m.id)} ${name(m.id)}, ${cohorts[m.status]}${m.outcome?', '+m.outcome:''}" tabindex="${selected===m.id?0:-1}" aria-pressed="${selected===m.id}" style="--color:${palette[group(m)]}" class="cell ${m.problems?.length?'warn':''} ${filter&&filter!==groups[group(m)]?'dim':''}"></button>`).join('')}
    </div>
    <div class="legend">${groups.map((c,i)=>btn('filter:'+i,`<i class="chip" style="--color:${palette[i]}"></i>${c} <b>${counts[i]}</b>`,'','legend-btn',`aria-pressed="${filter===c}" ${counts[i]?'':'disabled'}`)).join('')}</div>
    <div class="mosaic-foot"><span>${filter?btn('clear','Clear highlight','X','link'):`${icon('ScanLine',16)} 1 tile = 1 member`}</span>${btn('find','Find member','Search','link')}</div>
    <div id="tip" hidden></div>
  </section>`
}
function overview(data,r){
  const list=data?.rows||preview()
  if(!list.length)return empty('No members yet','Increase the population in Edit plan or explore Meadow Co-op.',btn('sample','Load sample','Users','primary'))
  if(!selected||selected>list.length)selected=data?.issues[0]?.id||ws.plan.omit||1
  return `<div class="dashboard ${zoom?'wide':''}">${mosaic(list,data)}${comparison(list[selected-1],r,ws.plan)}</div>
    ${data?`<div class="summary"><h2>Run summary</h2>${verdict(data)}</div>${metrics(data)}${cohortsTable(list)}`:''}`
}
function status(r){
  if(worker)return `<section class="card running" role="status"><div class="between"><b id="phase">Starting Tevm…</b><span id="detail">Creating fresh clients</span></div><progress id="bar" max="100" value="3"></progress><small>Keep this tab open. Batch checkpoints are saved locally.</small></section>`
  if(r?.phase==='paused')return `<div class="banner">Paused at batch ${r.cursor} of ${batches(r.plan).length}. Resume rebuilds the saved prefix on fresh clients. ${btn('cancel','Cancel run','Square','outline small')}</div>`
  if(r?.phase==='cancelled')return '<div class="banner">Run cancelled. Both clients were discarded. You can start again.</div>'
  if(r?.phase==='failed')return `<div class="banner danger" role="alert">Run failed · ${esc(r.error)}. Check the plan or retry on fresh clients. ${btn('retry','Retry','RefreshCw','small outline')}</div>`
  if(r?.phase==='rewound')return `<div class="banner success">Simulator rewound. Both clients match V1 again. Your original report is in history.${r.plan.omit?btn('fix','Include omitted member','UserRound','outline small'):''}</div>`
  if(!r&&ws.plan.count)return '<div class="banner">Plan preview · Modeled values only. Run the rehearsal to verify them in Tevm.</div>'
  return ''
}
function home(){
  const r=current(),data=analysis()
  return hero(ws.plan,r)+tabs(data,r)+status(r)+(tab==='overview'?overview(data,r):tab==='plan'?planView(ws.plan,r):tab==='exceptions'?issuesView(data,r):logView(r))
}
function library(){
  const reports=page==='reports',list=[...ws.runs,demo].filter(r=>!reports||r.phase==='complete')
  return `<div class="page-heading"><div><h1>${reports?'Reports':'Run history'}</h1><p>${reports?'Review, print or export completed comparisons.':'The last eight runs in this browser, plus the built-in sample.'}</p></div>
  ${reports?'':btn('reset','Reset workspace','Trash2','outline')}</div><div class="card library">
  ${list.map(r=>{
    const d=r.phase==='complete'?compare(r.plan,r.result):null
    return `<article><div class="run-icon">${icon(reports?'FileText':'History',20)}</div><div><h3>${runName(r)}</h3><small>${num(r.plan.count)} members · +${pct(r.plan)}% · ${r.plan.omit?'Omit '+idstr(r.plan.omit):'Full roster'}</small>${r.error?`<p class="loss">${esc(r.error)}</p>`:''}</div>
    ${d?verdict(d):flag(phaseLabel(r))}${btn((reports?'report:':'open:')+r.id,reports?'View report':'Open','ArrowUpRight','outline small')}</article>`
  }).join('')}</div>`
}
function render(){
  app.innerHTML=nav()+`<main class="wrap">${corrupt?`<div class="banner danger" role="alert">Saved data could not be read. Saving is suspended. ${btn('recover','Recovery options','Info','outline small')}</div>`:volatile?'<div class="banner">Storage unavailable. This session is temporary.</div>':''}${page==='home'?home():page==='report'?reportView(report):library()}</main><footer class="wrap"><span>${icon('Database',14)} Synthetic data · Local simulation</span>${btn('sample','Load sample','RefreshCw','link')}${btn('reset','Reset','RotateCcw','link')}</footer>`
  if(worker){
    for(const el of app.querySelectorAll('[data-cmd]'))if(!['pause','cancel','guide','find','prev','next','zoom','clear'].includes(el.dataset.cmd)&&!el.dataset.cmd.startsWith('filter:'))el.disabled=true
    if(progress)updateProgress(progress)
  }
}
function selectMember(id,focus=false){
  const item=rows()[id-1]
  if(!item)return
  const old=$('.cell[aria-pressed="true"]')
  if(old){old.setAttribute('aria-pressed','false');old.tabIndex=-1}
  selected=id
  const next=$('[data-cell="'+id+'"]')
  next.setAttribute('aria-pressed','true');next.tabIndex=0
  $('#inspector').outerHTML=comparison(item,current(),ws.plan)
  if(focus)next.focus({preventScroll:true})
  if(!focus&&innerWidth<=820)$('#inspector').scrollIntoView({block:'nearest'})
}
function updateProgress(p){
  progress=p
  $('#phase').textContent=p.phase;$('#detail').textContent=p.detail
  $('#bar').value=({Starting:4,Seeding:16,Checking:28,Comparing:80,'Testing journeys':92})[p.phase]||(30+45*p.completed/Math.max(1,p.total))
}
function finish(r,phase,error){
  clearTimeout(limit);worker?.terminate();worker=null;progress=null
  r.phase=phase
  if(error)r.error=error
  resetView()
  if(phase==='complete')notify(analysis().go?'Go · All members verified':'No-go · One exception found')
}
function execute(plan,{resume=false,rewind=false}={}){
  if(worker||!plan.count)return
  const r=resume?current():{id:Date.now(),plan:validate(plan),cursor:0,rewind}
  if(!resume)ws.runs=[r,...ws.runs].slice(0,limits.history)
  ws.current=r.id;ws.plan=r.plan;r.phase='running';save()
  try{
    const w=worker=new Worker('/worker.js')
    resetView()
    w.onerror=e=>{e.preventDefault();finish(r,'failed',e.message||'Worker unavailable')}
    w.onmessage=({data})=>{
      if(worker!==w)return
      if(data.progress){r.cursor=data.progress.cursor;updateProgress(data.progress);save()}
      else if(data.error)finish(r,'failed',data.error)
      else if(data.result?.paused){r.cursor=data.result.cursor;finish(r,'paused')}
      else{r.result=data.result;finish(r,r.rewind?'rewound':'complete')}
    }
    limit=setTimeout(()=>finish(r,'failed','Two-minute execution limit reached'),limits.runtime)
    w.postMessage({plan:r.plan,cursor:r.cursor,rewind:r.rewind})
  }catch(e){finish(r,'failed',e.message)}
}

// The DOM is rebuilt from the active plan and immutable completed records.
// Delegation keeps all controls available after switching runs.
function download(filename,content){
  const anchor=document.createElement('a')
  const data=typeof content==='string'?content:JSON.stringify(content,null,2)
  anchor.href=URL.createObjectURL(new Blob([data],{type:'application/json'}))
  anchor.download=filename
  anchor.click()
  setTimeout(()=>URL.revokeObjectURL(anchor.href),30000)
}
function dialog(title,body){
  modal.innerHTML=`<div class="panel-title"><h2 id="dialog-title">${title}</h2>${ib('close','Close','X')}</div>${body}`
  modal.setAttribute('aria-labelledby','dialog-title')
  modal.showModal()
}
function confirmAction(title,copy,cmd,text){
  dialog(title,`<p>${copy}</p><div class="actions">${btn('close','Keep current view','','outline')}${btn(cmd,text,'','primary')}</div>`)
}
function edit(){
  const plan=ws.plan
  dialog('Edit migration plan',`
    <p>Preview a new plan with deterministic accounts. Saved runs stay in history.</p>
    <form id="edit">
      <label>Members<input autofocus required name="count" type="number" min="0" max="1000" value="${plan.count}"></label>
      <label>Second-half increase (%)<input required name="increase" type="number" min=".01" step=".01" max="50" value="${pct(plan)}"></label>
      <label>Batch size<select name="batch">${[25,50,100,200].map(n=>`<option ${n===plan.batch?'selected':''}>${n}</option>`).join('')}</select></label>
      <label>Omit member ID<input name="omit" type="number" min="1" max="1000" placeholder="None" value="${plan.omit??''}"></label>
      <small>Leave the ID blank to migrate everyone. Set it to 642 in the sample to reproduce the credit loss.</small>
      <p role="alert" id="error"></p>
      <div class="actions"><label class="outline file">${icon('Upload')}Import plan<input id="file" type="file" accept=".json,application/json"></label>
      <button class="primary" type="submit">Apply plan ${icon('ArrowRight')}</button></div>
    </form>`)
  const apply=plan=>{validate(plan);modal.close();usePlan(plan)}
  $('#edit').onsubmit=e=>{
    e.preventDefault()
    const f=new FormData(e.target)
    const omit=f.get('omit')
    try{apply({version:2,count:Number(f.get('count')),bps:Math.round(Number(f.get('increase'))*100),
      batch:Number(f.get('batch')),omit:omit===''?null:Number(omit)})}
    catch(e){$('#error').textContent=e.message}
  }
  $('#file').onchange=async e=>{
    const input=e.target,file=input.files[0]
    if(!file)return
    try{
      if(file.size>limits.file)throw Error('Plan exceeds the 4 KB limit.')
      const plan=parsePlan(await file.text())
      if(modal.open&&input.isConnected)apply(plan)
    }catch(error){
      if(modal.open&&input.isConnected)$('#error').textContent=error.message
      input.value=''
    }
  }
}
function find(){
  dialog('Find member',`<form id="lookup"><label>Name or member ID<input autocomplete="off" autofocus type="search" placeholder="Search ${num(ws.plan.count)} members"></label><div id="matches"></div></form>`)
  const list=rows(),input=$('#lookup input')
  function match(){
    const q=input.value.trim().toLowerCase().replace(/^#/,'')
    const found=list.filter(m=>!q||Number(q)===m.id||name(m.id).toLowerCase().includes(q)).slice(0,6)
    $('#matches').innerHTML=found.map(m=>btn('member:'+m.id,`<b>${name(m.id)}</b>${idstr(m.id)} · ${cohorts[m.status]}`,'UserRound','quiet')).join('')||'<p>No matching member.</p>'
  }
  input.oninput=match
  $('#lookup').onsubmit=e=>{e.preventDefault();$('#matches button')?.click()}
  match()
}
function guide(){
  dialog('Rehearsal guide',`
    <p>Relay compares two versions of Meadow Co-op’s dues contract on separate local Tevm chains. Each credit (cr) is a whole synthetic unit.</p>
    <h3>1. Explore the sample</h3>
    <p>The sample is a recorded Tevm run. Use the arrow keys on the mosaic, find a member by name or ID, or highlight a plan with the legend.</p>
    <h3>2. Investigate the omission</h3>
    <p>Open Exceptions. Maya Chen’s 120 credits are staged in V2. Skipping her batch entry prevents redemption. The activity log shows actual contract receipts and sampled journeys.</p>
    <h3>3. Correct and verify</h3>
    <p>Include &amp; replay checks the whole roster again. Use View report to review the decision. Rewind rebuilds the simulator at V1 and cannot undo live transactions.</p>
    <h3>Local workspace</h3>
    <p>Edit plan accepts exported plan JSON up to 4 KB. Each run has a two-minute limit. Resume reconstructs completed batches from saved inputs. The last eight runs stay in this browser. Use one tab per workspace.</p>
    ${btn('close','Got it','Check','primary')}`)
}
function showReport(r){
  previous=page
  report=r
  page='report'
  render()
  scrollTo(0,0)
}
function refresh(cmd){
  render()
  app.querySelector(`[data-cmd="${cmd}"]`)?.focus({preventScroll:true})
}
function command(cmd){
  const [action,arg]=cmd.split(':')
  const r=current()
  switch(action){
    case 'nav':page=arg;refresh(cmd);scrollTo(0,0);break
    case 'tab':tab=arg;refresh(cmd);break
    case 'sample':openRecord(demo);break
    case 'open':openRecord(record(arg));break
    case 'report':showReport(arg?record(arg):r);break
    case 'back':page=previous;render();scrollTo(0,0);break
    case 'print':window.print();break
    case 'json':{
      const {rows,go,totals,issues}=compare(report.plan,report.result)
      download('relay-report-'+report.id+'.json',{
        version:1,run:report.id,plan:report.plan,decision:go?'go':'no-go',exceptions:issues.map(m=>m.id),
        fields:['dues','credit','rightsMask','migrated'],rightsBits:actions,cohorts,totals,rows,evidence:report.result
      })
      break
    }
    case 'export-plan':download('relay-plan.json',ws.plan);break
    case 'guide':guide();break
    case 'edit':edit();break
    case 'fix':usePlan({...ws.plan,omit:null});break
    case 'correct':execute({...ws.plan,omit:null});break
    case 'retry':case 'run':execute(ws.plan,{rewind:action==='retry'&&r.rewind});break
    case 'rewind':confirmAction('Rewind simulator?', 'Rebuild both Tevm clients at the original V1 state. This creates a separate history entry and cannot reverse a real transaction.','restore','Rewind simulator');break
    case 'restore':modal.close();execute(ws.plan,{rewind:true});break
    case 'pause':
      worker.postMessage({type:'pause'})
      $('[data-cmd="pause"]').disabled=true
      notify('Pausing at the next checkpoint…')
      break
    case 'resume':execute(ws.plan,{resume:true});break
    case 'cancel':finish(r,'cancelled');break
    case 'close':modal.close();break
    case 'zoom':zoom=!zoom;refresh(cmd);break
    case 'filter':{
      const group=(mode==='plan'?cohorts:outcomes)[Number(arg)]
      filter=filter===group?'':group
      refresh(cmd)
      break
    }
    case 'clear':filter='';refresh('zoom');break
    case 'find':find();break
    case 'member':
      modal.close()
      tab='overview';filter='';selected=Number(arg);render()
      $('#inspector').scrollIntoView({block:'nearest'})
      $('.cell[aria-pressed="true"]').focus({preventScroll:true})
      break
    case 'next':case 'prev':
      selectMember(selected+(action==='next'?1:-1))
      $(`[data-cmd="${cmd}"]:not(:disabled)`)?.focus({preventScroll:true})
      break
    case 'recover':
      dialog('Recover saved data',`<p>This browser contains an invalid or unsupported workspace. Download the original data for inspection before resetting. Saving will stay off until reset.</p><div class="actions">${btn('backup','Download backup','Download','outline')}${btn('reset','Reset workspace','Trash2','primary')}</div>`)
      break
    case 'backup':download('relay-recovery.json',localStorage.getItem(key));break
    case 'reset':
      confirmAction('Reset workspace?', 'This removes the local plan and all saved runs from this browser. The sample will be restored.','erase','Reset workspace')
      break
    case 'erase':modal.close();corrupt=false;ws=initial();resetView();notify('Sample restored');break
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled)return
  if(b.dataset.cell)selectMember(Number(b.dataset.cell))
  else if(b.dataset.cmd)command(b.dataset.cmd)
})
app.addEventListener('change',e=>{
  if(e.target.id==='mode'){mode=e.target.value;filter='';render();$('#mode').focus({preventScroll:true})}
})
app.addEventListener('keydown',e=>{
  if(!e.target.matches('.cell'))return
  const columns=getComputedStyle($('#grid')).gridTemplateColumns.split(' ').length
  const id=({ArrowUp:selected-columns,ArrowDown:selected+columns,ArrowRight:selected+1,ArrowLeft:selected-1,Home:1,End:ws.plan.count})[e.key]
  if(id===undefined)return
  e.preventDefault()
  selectMember(Math.max(1,Math.min(ws.plan.count,id)),true)
  $('.cell[aria-pressed="true"]').scrollIntoView({block:'nearest'})
})
app.addEventListener('pointerover',e=>{
  const tip=$('#tip')
  if(!tip)return
  const b=e.target.closest('.cell')
  tip.hidden=!b||e.pointerType==='touch'
  if(tip.hidden)return
  const bounds=b.getBoundingClientRect(),area=$('.mosaic').getBoundingClientRect()
  tip.textContent=b.getAttribute('aria-label')
  tip.style.top=(bounds.top-area.top-9)+'px'
  tip.style.left=Math.max(10,Math.min(bounds.left-area.left-50,area.width-tip.offsetWidth-10))+'px'
})
app.addEventListener('pointerleave',()=>{if($('#tip'))$('#tip').hidden=true})
save()
render()
