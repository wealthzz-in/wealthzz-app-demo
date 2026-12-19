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
 function paint(){
  const name=current()
  const list=events.filter(e=>name==='All'||e.child===name)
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
     const i=children.indexOf(events[0].child)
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
 if(family)window.addEventListener('click',e=>{if(e.target.closest('button'))paint()})
 window.addEventListener('pageshow',load)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()})
})()
