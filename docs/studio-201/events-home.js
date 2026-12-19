/* Both Home variants read the same events as the invitation studio. */
(()=>{
 const family=!!document.querySelector('#family')
 const find=s=>document.querySelector(s)
 const section=document.createElement('div')
 section.id='occasions'
 section.hidden=true
 const anchor=family?find('.account'):find('.quick')
 anchor.after(section)
 const children=['Aarav','Mira','Ishaan','Diya']
 let events=[]
 const money=n=>'₹'+n.toLocaleString('en-IN')
 const url=(name,num,view='')=>{
  const params=new URLSearchParams({child:name,event:num})
  if(!family)params.set('from','home')
  if(view)params.set('view',view)
  return '../invitations/occasion.html?'+params
 }
 function element(parent,tag,text,cls){
  const el=document.createElement(tag)
  if(cls)el.className=cls
  el.textContent=text;parent.append(el);return el
 }
 function current(){
  if(family)return names[chosen] || 'All'
  return children[Number(find('.bar select')?.value||0)]
 }
 const graph=document.createElement('section')
 graph.id='growth'
 graph.hidden=true
 find('.account').after(graph)
 const scopes=new Map()
 let metric='money'
 function chart(person,items){
  const published=items.filter(e=>e.published)
  graph.hidden=!published.length
  graph.replaceChildren()
  if(graph.hidden)return
  const top=element(graph,'div','','row')
  const tabs=element(top,'div','','measures')
  const selectScope=element(top,'select','')
  selectScope.setAttribute('aria-label','Filter by occasion')
  const selected=scopes.get(person)
  const index=published.findIndex(e=>e.child+':'+e.id===selected)
  selectScope.add(new Option('All time','-1'))
  published.forEach((e,i)=>selectScope.add(new Option(e.label+(e.when?' · '+e.when.split(' ·')[0]:''),String(i))))
  selectScope.value=String(index)
  const totalRow=element(graph,'div','','row graphValue')
  const value=element(totalRow,'strong','')
  const context=element(totalRow,'span','')
  const plot=element(graph,'div','','plot')
  const axis=element(graph,'div','','row dates')
  const detail=element(graph,'div','','graphNote')
  const options=[['money','Investments'],['count','Blessings']]
  for(const [key,text] of options){
   const btn=element(tabs,'button',text)
   btn.onclick=()=>{metric=key;renderGraph()}
  }
  selectScope.onchange=()=>{
   const e=published[+selectScope.value]
   scopes.set(person,e?e.child+':'+e.id:null);renderGraph()
  }
  function renderGraph(){
   const moneyMode=metric==='money'
   options.forEach(([key],i)=>tabs.children[i].setAttribute('aria-pressed',metric===key))
   const specific=published[+selectScope.value]
   selectScope.title=selectScope.selectedOptions[0].text
   const gifts=(specific?[specific]:published).flatMap(e=>e.gifts)
   const dated=new Map()
   let earlier=0,undated=false
   const amount=gifts.reduce((s,g)=>s+g.amount,0)
   for(const g of gifts){
    const v=moneyMode?g.amount:1
    if(!v)continue
    if(!Number.isFinite(g.receivedAt)){earlier+=v;undated=true;continue}
    dated.set(g.receivedAt,(dated.get(g.receivedAt)||0)+v)
   }
   const points=[{v:earlier}]
   for(const [time,delta] of [...dated].sort((a,b)=>a[0]-b[0]))points.push({v:points.at(-1).v+delta,time})
   const total=points.at(-1).v
   const display=v=>moneyMode?money(v):String(v)
   const count=gifts.length+' blessing'+(gifts.length===1?'':'s')
   context.textContent=moneyMode?count:money(amount)+' gifted'
   const now=new Date()
   const day=t=>new Date(t).toLocaleDateString('en-IN',{day:'numeric',month:'short',...(new Date(t).getFullYear()===now.getFullYear()?{}:{year:'2-digit'})})
   const shortTime=t=>new Date(t).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'})
   const sameDay=points.length>1&&day(points[1].time)===day(points.at(-1).time)
   const date=t=>sameDay?shortTime(t):day(t)
   const left=earlier?'Earlier':points.length>1?date(points[1].time):'Start'
   const right=points.length>1?date(points.at(-1).time):'Today'
   axis.replaceChildren()
   element(axis,'span',points.length===2&&!earlier?'Before first '+(moneyMode?'gift':'blessing'):left)
   element(axis,'span',right)
   const summary=!total?(moneyMode?'No investment gifts yet':'No blessings yet'):moneyMode?'Gift contributions · excludes returns':'Includes messages without money'
   detail.textContent=summary+(undated?' · Earlier entries have no date':'')
   const max=Math.max(1,total)
   const first=points[1]?.time,last=points.at(-1).time
   points.forEach((p,i)=>{
    p.x=i===0?6:points.length===2?200:24+260*(p.time-first)/(last-first)
    p.y=91-p.v/max*78
   })
   const line=points.map(({x,y},i)=>i?'H'+x+'V'+y:'M'+x+' '+y).join('')+'H312'
   plot.innerHTML='<svg width="100%" height="100%" viewBox="0 0 320 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="mintWash" x2="0" y2="1"><stop stop-color="#97e6c4" stop-opacity=".46"/><stop offset="1" stop-color="#97e6c4" stop-opacity=".03"/></linearGradient></defs><path d="M6 13H312M6 52H312M6 91H312" stroke="#dce7e1" stroke-dasharray="2 4"/><path fill="url(#mintWash)" d="'+line+'V94H6Z"/><path d="'+line+'" stroke="#00805c" fill="none" stroke-width="2" stroke-linejoin="round"/><path class="cursor" stroke="#629e8b" stroke-dasharray="3 3"/><circle r="5" fill="#007855" stroke="#cdf2e3" stroke-width="3"/></svg>'
   plot.setAttribute('role','slider')
   plot.tabIndex=0
   plot.setAttribute('aria-label',moneyMode?'Cumulative investment gifts':'Cumulative blessings')
   plot.setAttribute('aria-valuemin',0)
   plot.setAttribute('aria-valuemax',points.length-1)
   let pos=points.length-1
   function inspect(i,rest=false){
    pos=Math.max(0,Math.min(i,points.length-1))
    const p=points[pos],x=rest?312:p.x
    value.textContent=display(p.v)
    plot.querySelector('circle').setAttribute('cx',x)
    plot.querySelector('circle').setAttribute('cy',p.y)
    plot.querySelector('.cursor').setAttribute('d',rest?'':'M'+x+' 5V94')
    context.textContent=rest?(moneyMode?count:money(amount)+' gifted'):p.time?day(p.time)+' · '+shortTime(p.time):earlier?'Earlier':'Start'
    plot.setAttribute('aria-valuenow',pos)
    plot.setAttribute('aria-valuetext',context.textContent+' '+value.textContent)
   }
   function scrub(e){
    const r=plot.getBoundingClientRect(),x=(e.clientX-r.left)*320/r.width
    inspect(points.reduce((n,p,i)=>p.x<=x?i:n,0))
   }
   plot.onpointerdown=e=>{plot.setPointerCapture(e.pointerId);scrub(e)}
   plot.onpointermove=e=>{if(plot.hasPointerCapture(e.pointerId))scrub(e)}
   plot.onpointerup=plot.onpointercancel=plot.onblur=()=>inspect(points.length-1,true)
   plot.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();inspect(pos+(e.key==='ArrowRight'?1:-1))}}
   inspect(pos,true)
  }
  renderGraph()
 }

 function paint(){
  const name=current()
  const list=events.filter(e=>name==='All'||e.child===name)
  chart(name,list)
  section.replaceChildren()
  const show=events.length>0
  document.body.classList.toggle('with-events',show)
  section.hidden=!show
  for(let el=section.nextElementSibling;el;el=el.nextElementSibling)el.toggleAttribute('hidden',show)
  if(!show)return
  const gifts=list.flatMap(e=>e.gifts)
  if(family){
   find('#caption').textContent=(chosen?name+'’s':'Family')+' blessings'
   find('#value').textContent=money(gifts.reduce((n,g)=>n+g.amount,0))
  }
  const header=element(section,'div','','row')
  element(header,'h3',list.length===1?'Occasion':'Occasions')
  if(!list.length){element(section,'p','No occasions yet for '+name+'.');return}
  for(const e of list){
   const block=element(section,'article','')
   const link=element(block,'a','','eventLink')
   link.href=url(e.child,e.id,e.published?'manage':'')
   const title=element(link,'div','','row')
   element(title,'strong',e.label)
   element(title,'span',e.published?'Manage →':'Continue →')
   element(link,'small',[e.when,e.venue].filter(Boolean).join(' · '))
   if(!e.published){element(link,'small','Draft');continue}
   const counts=element(link,'div','','eventCounts')
   for(const [v,t] of [[e.invited,'Invited'],...(e.rsvp?[[e.headcount,'Attending'],[e.pending,'Awaiting']]:[]),[e.gifts.length,'Blessings']]){
    const col=element(counts,'div','')
    element(col,'b',String(v));element(col,'small',t)
   }
   const actions=element(block,'div','','row')
   element(actions,'span',money(e.gifts.reduce((n,g)=>n+g.amount,0))+' in gifts')
   element(actions,'a','Share again').href=url(e.child,e.id,'share')
  }
 }
 async function load(){
  const req=indexedDB.open('wealthzzOccasions',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('events')
  req.onsuccess=()=>{
   const db=req.result,rows=[]
   const cursor=db.transaction('events').objectStore('events').openCursor()
   cursor.onsuccess=()=>{
    const c=cursor.result
    if(c){
     const m=/^wz-events-2-(Aarav|Mira|Ishaan|Diya)(?:-(\d+))?$/.exec(c.key)
     if(m){
      const e=c.value,inv=e.contacts.filter(g=>g.sent),yes=inv.filter(g=>g.reply==='Attending')
      if(e.published||e.step!==1||e.edited)rows.push({
       child:m[1],id:m[2]||'',stamp:e.updatedAt||Number(m[2]||0),label:e.label||e.kind,when:e.when,venue:e.venue,
       published:e.published,rsvp:e.rsvp,invited:inv.length,headcount:yes.reduce((n,g)=>n+g.adults+g.children,0),
       pending:inv.filter(g=>!g.reply).length,gifts:inv.filter(g=>g.gift).map(g=>g.gift)
      })
     }
     c.continue();return
    }
    db.close()
    events=rows.sort((a,b)=>Number(b.published)-Number(a.published)||b.stamp-a.stamp)
    if(events.length&&!family&&location.hash!=='#resume'){
     const i=children.indexOf(find('.bar select')?current():events[0].child)
     sessionStorage.setItem('familyCount',Math.max(+sessionStorage.getItem('familyCount')||1,...events.map(e=>children.indexOf(e.child)+1)))
     if(location.hash!=='#ready')history.replaceState(null,'','#ready')
     showProgress()
     const pick=find('.bar select')
     if(pick){pick.value=i;pick.onchange()}
    }
    paint()
   }
  }
 }
 document.addEventListener('change',e=>{if(e.target.matches('.bar select'))paint()})
 document.addEventListener('click',e=>{
  const btn=e.target.closest('button')
  if(!btn)return
  if(!family&&location.hash==='#ready'&&(btn.matches('.account button')||btn.textContent.trim()==='Invite')){
   e.stopImmediatePropagation()
   location.href=url(current()||'Aarav',Date.now());return
  }
  
 },true)
 if(family)window.addEventListener('click',e=>{if(e.target.closest('[data-child],nav button,[data-target]'))paint()})
 window.addEventListener('pageshow',load)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()})
})()
