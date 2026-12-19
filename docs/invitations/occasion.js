(()=>{
const root=id('flow'),dock=id('dock'),editor=id('editing')
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const money=n=>'₹'+n.toLocaleString('en-IN',{maximumFractionDigits:2})
const products=['Fixed deposits','Mutual funds','Digital gold'],colors=['#00634e','#64c2a3','#aca0d3']
const states=['Attending','Maybe','Declined','Awaiting']
const family=['Family','Friends','Colleagues','Neighbours']
const home='../studio-201/'+(new URLSearchParams(location.search).get('from')==='home'?'home.html#ready':'family.html')
const contacts=['Neha Joshi','Kabir Mehta','Ira Fernandes','Rehan Ali','Vikram Shah','Sara D’Souza','Meera Rao','Aditya Iyer','Ritu Patil','Zoya Khan','Sanjay Shah','Maya Das','Aditi Kulkarni','Rohit Sen','Rina Jain','Tara Nair'].map((name,i)=>({name,phone:'00000'+String(10001+i),group:family[i%4]}))
const data={contacts,step:1,allocation:[40,40,20],goal:'',rsvp:true,deadline:'',published:false,kind:'Upanayana'}
const prefix='wz-events-2-'+demoChild
const tour=new URLSearchParams(location.search).has('tour')
const eventId=new URLSearchParams(location.search).get('event')
const key=tour?'sample-event-'+demoChild:prefix+(eventId&&/^\d+$/.test(eventId)?'-'+eventId:'')
const plural=(n,t,pl=t+'s')=>n+' '+(n===1?t:pl)
function eventUrl(k){
 const url=new URL(location.href)
 url.searchParams.delete('tour');url.searchParams.set('event',k===prefix?'':k.slice(prefix.length+1))
 return url.href
}
async function library(){
 if(tour){location.href=eventUrl(prefix);return}
 if(!db)return warn('This browser doesn’t support local drafts.')
 save()
 const req=db.transaction('events').objectStore('events').openCursor()
 let items=[]
 req.onsuccess=()=>{
  const cur=req.result
  if(cur){
   if(cur.key===prefix||cur.key.startsWith(prefix+'-')){
    const o=cur.value
    items.push('<a class="line" href="'+esc(eventUrl(cur.key))+'"><span>'+esc(o.label||o.kind)+'<small>'+esc(o.when||'')+'</small></span>'+(o.contacts.some(g=>g.sent)?'Published':'Draft')+' →</a>')
   }
   cur.continue();return
  }
  root.innerHTML='<div class="top"><a class="brand" href="'+home+'">wealthzz</a>'+b('Close','closeLibrary')+'</div><div class="paper">'+intro(demoChild+'’s occasions','Saved on this browser only.')+items.reverse().join('')+next('Create an occasion','newEvent')+'</div>'
 }
}
let d=data,page=1,active=0,filter='All',query='',custom='',adding=false,guestSplit,amount=0,note='',reply,adults,children,back=11,editReturn=0,cardURL='',pending=false
let db,redraw
const b=(t,a,cl='text')=>'<button type="button" class="'+cl+'" data-do="'+a+'">'+esc(t)+'</button>'
const next=(t,a)=>b(t,a,'next')
const chip=(t,a,on)=>'<button data-do="'+a+'" aria-pressed="'+!!on+'">'+esc(t)+'</button>'
const hint=t=>'<div class="hint">'+t+'</div>'
const line=(x,y)=>'<div class="line"><span>'+esc(x)+'</span><b>'+esc(y)+'</b></div>'
const fld=(k,t,v='',type='text',more='')=>'<label>'+t+'<input type="'+type+'" id="w'+k+'" value="'+esc(v)+'" '+more+'></label>'
const check=(k,t,on)=>'<label class="check"><input type="checkbox" id="w'+k+'" '+(on?'checked':'')+'>'+t+'</label>'
const intro=(t,p='')=>'<h1>'+esc(t)+'</h1><p>'+esc(p)+'</p>'
const select=()=>d.contacts.filter(g=>g.selected&&!g.sent)
const sent=()=>d.contacts.filter(g=>g.sent)
const gifts=()=>sent().filter(g=>g.gift)
const status=g=>g.reply||'Awaiting'
const title=()=>get('title')||d.custom||demoChild+'’s celebration'
const warn=t=>{id('err').textContent=t;id('err').scrollIntoView({block:'nearest'})}
const movements=['','Occasion','Details','Gallery','Personalise','Investment mix','Private goal','RSVP','Guests','Review','Share','Dashboard','Guest list']
const defaults={Aarav:[4,14],Mira:[2,8],Ishaan:[7,21],Diya:[10,3]}
function birthday(){
 const [m,day]=defaults[demoChild],now=new Date(),dt=new Date(now.getFullYear(),m,day)
 if(iso(dt)<iso(now))dt.setFullYear(dt.getFullYear()+1)
 return iso(dt)
}
function save(){
 d.label=title();d.when=dates();d.step=page<=12?page:11
 if(!db)return
 const design=snapshot();if(design.base instanceof HTMLCanvasElement)design.base=design.base.toDataURL();const obj={...d,design}
 try{const t=db.transaction('events','readwrite')
 t.objectStore('events').put(obj,key)
 t.onabort=()=>pending=true}catch{pending=true}
}
function chooseOccasion(k){
 d.kind=k
 const name=k==='Custom occasion'?custom:demoChild+'’s '+k
 id('kind').value=[...id('kind').options].some(o=>o.value===k)?k:'Custom occasion'
 id('title').value=name;d.custom=name
 id('body').value='Join us as we celebrate this special occasion with family and friends.'
 id('intro').value='With joy, we invite you to'
 id('motif').selectedIndex=({Baptism:4,Aqiqah:2,Upanayana:0,Birthday:5})[k]??6
 fixedArt=true
 if(k==='Birthday')id('date').value=birthday()
 render()
}
function details(){
 return intro('When and where?',d.kind==='Birthday'?'We’ve suggested '+demoChild+'’s next birthday. Change it to the party date if needed.':'These details appear on the invitation and in your message.')+
 fld('title','Invitation title',title())+'<div class="flex">'+fld('date','Date',get('date'),'date')+fld('time','Time',get('time'),'time')+'</div>'+
 fld('venue','Venue and address',get('venue'))+fld('maps','Google Maps link · optional',get('maps'),'url','placeholder="https://maps.app.goo.gl/…"')+
 check('qr','Include a directions QR on the card',id('qr').checked)+fld('hosts','Hosted by',get('hosts'))+next('Choose a design','continue')
}
function split(arr,sum){
 return '<div id="split">'+mix(arr,sum)+'</div>'+products.map((n,i)=>'<label><span class="dot" style="background:'+colors[i]+'"></span>'+n+'<b style="float:right" id="percent'+i+'">'+arr[i]+'%</b><input type="range" data-split="'+i+'" min="0" max="100" value="'+arr[i]+'"></label>').join('')
}
function mix(arr,sum){
 const cents=arr.map(x=>Math.floor(x*sum))
 cents[2]=Math.round(sum*100)-cents[0]-cents[1]
 return '<div class="mix">'+arr.map((n,i)=>'<i style="width:'+n+'%;background:'+colors[i]+'"></i>').join('')+'</div><div class="flex">'+cents.map((n,i)=>'<small>'+money(n/100)+'</small>').join('')+'</div>'
}
function picker(){
 return intro('Who’s invited?', 'Search sample contacts or add a fictional household. Entries stay on this browser. Only checked contacts will be included.')+
 '<div class="flex">'+b('Import sample contacts','import')+b('+ Add manually','manual')+'</div>'+
 (adding?fld('person','Guest name')+fld('number','Indian mobile number','','tel')+b('Add to selection','add','solid'):'')+
 '<div class="chips">'+family.concat(d.extra||[]).map((name,i)=>chip(name,'group:'+i,d.contacts.some(g=>(g.group===name||g.tags?.includes(i))&&!g.sent)&&d.contacts.filter(g=>(g.group===name||g.tags?.includes(i))&&!g.sent).every(g=>g.selected))).join('')+'</div>'+
 b('Save selection as group','groupSave')+searchBox()+'<div class="flex">'+b('Select visible','visible')+b('Clear selection','clear')+'</div><div class="list" id="people"></div>'+next('Review selection','continue')
}
function searchBox(){return '<input id="search" type="search" placeholder="Search name or number" aria-label="Search guests" value="'+esc(query)+'">'}
function matches(g){return (g.name+' '+g.phone).toLowerCase().includes(query.trim().toLowerCase())}
function people(){
 let html=''
 d.contacts.forEach((g,i)=>{
 if(!matches(g))return
 if(page===8){
 if(!d.imported&&!g.manual&&!g.sent)return
 html+='<label class="line"><input type="checkbox" data-pick="'+i+'" '+(g.selected||g.sent?'checked':'')+(g.sent?' disabled':'')+'><span><b>'+esc(g.name)+'</b><small>+91 '+esc(g.phone)+'</small></span><small>'+esc(g.sent?'Invited':g.group)+'</small></label>'
 }else if(g.sent&&(filter==='All'||status(g)===filter)){
 html+='<button class="line" data-do="person:'+i+'"><span><b>'+esc(g.name)+'</b><small>'+esc(g.group)+(g.reply==='Attending'?' · '+(g.adults+g.children)+' people':'')+(g.reminded?' · Reminded':'')+'</small></span>'+esc(d.rsvp?status(g):'Invited')+' →</button>'
 }
 })
 id('people').innerHTML=html||hint(page===8&&!d.imported?'Import the fictional address book to start.':'No matching guests.')
 if(page===8)root.querySelector('.next').textContent='Review selection ('+select().length+')'
}
function dashboard(){
 const list=sent(),yes=list.filter(g=>g.reply==='Attending'),sum=k=>yes.reduce((a,g)=>a+g[k],0)
 const total=gifts().reduce((n,g)=>n+g.gift.amount,0)
 return intro(title(),dates()+' · '+get('venue'))+
 '<div class="hero"><small>'+(d.rsvp?'Confirmed headcount':'Invited households')+'</small><span class="big">'+(d.rsvp?sum('adults')+sum('children'):list.length)+'</span><div class="headcount">'+(d.rsvp?'<span>'+plural(sum('adults'),'adult')+'</span><span>'+plural(sum('children'),'child','children')+'</span>':'')+'</div></div>'+
 '<div class="flex"><h3>'+plural(list.length,'invitation')+'</h3>'+b('Manage guests','go:12')+'</div>'+
 (d.rsvp?'<div class="summary">'+states.map((s,i)=>'<button data-do="filter:'+i+'"><b>'+list.filter(g=>status(g)===s).length+'</b>'+s+'</button>').join('')+'</div>':'')+
 '<div class="flex"><h3>Family only</h3>'+b('View blessings','go:16')+'</div>'+line(plural(gifts().length,'blessing'),money(total))+
 (d.goal?line('Private goal',money(+d.goal))+'<progress style="width:100%;accent-color:#00664f" value="'+total+'" max="'+d.goal+'"></progress>':'')+
 next('Preview as a guest','first')+b('Invite more guests','go:8')
}
function guest(){
 const g=d.contacts[active]
 return intro('Hello, '+g.name.split(' ')[0],get('intro'))+'<h3>'+esc(title())+'</h3><p>'+esc(dates())+'<br>'+esc(get('venue'))+'</p>'+
 (link?'<a target="_blank" rel="noopener noreferrer" href="'+esc(link)+'">Get directions ↗</a>':'')+
 (d.rsvp?'<h3>Will you join us?</h3>'+(d.deadline?'<small>Please respond by '+esc(d.deadline)+'</small>':'')+
 '<div class="chips">'+['Attending','Maybe','Declined'].map((s,i)=>chip(['Attending','Maybe','Can’t attend'][i],'reply:'+i,s===reply)).join('')+'</div>'+
 (reply==='Attending'?['Adults','Children'].map((n,i)=>'<div class="line">'+n+'<div class="counter">'+b('−','minus:'+i,'')+(i?children:adults)+b('+','plus:'+i,'')+'</div></div>').join(''):'')+
 next(g.reply?'Update RSVP':'Send RSVP','rsvp'):'')+
 '<p>Sending a blessing is optional and separate from attendance.</p>'+b(g.gift?'View your blessing':'Send a blessing','bless','solid')
}
function opening(){
 return '<div class="occasionHero"><small>Planning for '+esc(demoChild)+'</small><h1>What are we<br>celebrating?</h1><svg aria-hidden="true" viewBox="0 0 150 140">'+Array.from({length:33},(_,i)=>'<path d="M'+(i*3)+' 150C160 '+(105-i*2)+' '+(18+i*4)+' 50 170 '+(i*4-38)+'" fill="none" stroke="#83d7b9" stroke-width=".55"/>').join('')+'</svg></div>'+
 '<div class="tile">'+['Birthday','Upanayana','Baptism','Aqiqah','Naming ceremony','Graduation','Family gathering','Custom occasion'].map((k,i)=>chip(k,'kind:'+k,d.kind===k)).join('')+'</div>'+
 (d.kind==='Custom occasion'?fld('custom','Your occasion title',custom):'')+next('Add occasion details','continue')
}
function content(){
 const g=d.contacts[active]
 switch(page){
 case 1:return opening()
 case 2:return details()
 case 5:return intro('Suggest an investment mix','Guests can change the split or send a message without money.')+'<h3>Example gift · ₹1,000</h3>'+split(d.allocation,1000)+hint('Adjust one slider and the other two rebalance to keep the total at 100%.')+next('Continue','continue')
 case 6:return intro('A goal just for you','Optional. Only the managing adults see this amount and its progress.')+fld('goal','Target in rupees',d.goal,'number','min="1" placeholder="1,00,000"')+next('Continue','continue')+b('Skip this step','skip')
 case 7:return intro('Plan for your guests','Collect one reply per household and count adults and children separately.')+check('rsvp','Request an RSVP',d.rsvp)+(d.rsvp?fld('deadline','Reply by · optional',d.deadline,'date','max="'+get('date')+'"')+hint('Guests can change their answer. The reply date is a reminder, not a lock.'):'')+next('Select guests','continue')
 case 8:return picker()
 case 9:return intro('Ready to publish?',title())+line('When',dates())+line('Venue',get('venue'))+line('New invitations',select().length)+line('RSVP',d.rsvp?'Enabled':'Off')+line('Suggested split',d.allocation.join(' / ')+' %')+hint('Local demo only. Publishing prepares the invitation. No messages are sent.')+b('Review selected names','go:8')+(!d.published?b('Edit invitation','edit'):'')+next(d.published?'Prepare invitations':'Publish demo invitation','continue')
 case 10:return intro('Share invitations','Each household receives its own invitation in this simulation.')+'<div class="hint" style="white-space:pre-wrap">'+esc([get('intro'),title(),dates(),get('venue'),link,get('hosts')].filter(Boolean).join('\n'))+'</div><h3>'+select().length+' selected</h3><div class="list">'+select().map(x=>line(x.name,'•••• '+x.phone.slice(-4))).join('')+'</div>'+next('Simulate sending to '+select().length,'send')
 case 11:return dashboard()
 case 12:return intro('Guest list',plural(sent().length,'invited household')+'. Tap a name to preview their invitation and edit their response.')+searchBox()+(d.rsvp?'<div class="chips">'+['All',...states].map((s,i)=>chip(s,'filter:'+(i-1),filter===s)).join('')+'</div>':'')+'<div class="list" id="people"></div>'+next('Invite more guests','go:8')+(d.rsvp?b('Remind all awaiting replies','remind'):'')
 case 13:return guest()
 case 14:return intro('A blessing for '+demoChild,'From '+g.name+' · Gifts are optional.')+'<label>Your message<textarea id="wish" rows="3" maxlength="400">'+esc(note)+'</textarea></label>'+check('include','Include an investment gift',amount>0)+(amount?fld('gift','Amount in rupees',amount,'number','min="1"')+'<h3>Choose your split</h3>'+split(guestSplit,amount):'')+next('Review blessing','reviewGift')
 case 15:return intro('Review your blessing','From '+g.name)+hint(esc(note))+(amount?line('Demo gift',money(amount))+products.map((x,i)=>line(x,money(amount*guestSplit[i]/100))).join(''):'')+next('Send demo blessing','gift')+b('Edit blessing','go:14')
 case 16:return intro('Received blessings','Visible only to the managing adults.')+(gifts().map(x=>line(x.name,money(x.gift.amount))+hint(esc(x.gift.note))).join('')||hint('No blessings yet. Open a guest preview to try sending one.'))+next('Back to dashboard','go:11')
 case 17:return intro('Thank you, '+g.name.split(' ')[0],g.gift?'Your blessing is recorded in this preview.':'Your RSVP has been updated.')+(g.reply?line('RSVP',g.reply):'')+(g.gift?hint(esc(g.gift.note))+line('Demo gift',money(g.gift.amount)):'')+next('Back to invitation','go:13')
 }
}
function screen(){
 const edit=page===3||page===4
 root.hidden=edit;editor.hidden=!edit
 if(edit){
 dock.innerHTML=b('← Back','back')+'<small>3.0'+page+' · '+movements[page]+'</small>'+b(page===3?'Next →':'Use this design →','continue','solid')
 editor.append(dock);editor.dataset.stage=page;tab(page===3?0:2);render();return
 }
 const guestMode=[13,14,15,17].includes(page)
 const caption=guestMode?'Guest preview':page===16?'Blessings':movements[page]
 const top='<div class="top"><a class="brand" href="'+home+'">wealthzz</a>'+b(guestMode?'Host view':[1,11].includes(page)?'My occasions':sent().length?'Dashboard':'Save & exit',guestMode?'go:11':[1,11].includes(page)?'library':sent().length?'go:11':'exit')+'</div>'
 const bar=page<=10?'<div class="bar">'+Array.from({length:10},(_,i)=>'<i class="'+(i<page?'done':'')+'"></i>').join('')+'</div>':''
 const info='<div class="paper"><div class="flex">'+(page===11?b('← Home','back'):b('← Back','back'))+'<span class="kicker">'+caption+'</span></div>'+bar+content()+'<div role="status" id="err"></div></div>'
 const side='<div class="side '+(page===13?'guest':'')+'"><button type="button" class="enlarge" data-do="enlarge" aria-label="Open full invitation"><img alt="Invitation preview" class="invite" src="'+cardURL+'"></button><small>'+(guestMode?'Tap invitation to enlarge':'Invitation preview · '+esc(demoChild))+'</small></div>'
 root.dataset.page=page
 root.innerHTML=top+'<div class="layout">'+info+side+'</div>'
 if(!guestMode&&page!==1){
  root.querySelector('.paper>.flex').insertAdjacentHTML('beforeend',b('Preview','enlarge'))
 }
 if(page===13){
  const actions=document.createElement('div')
  actions.className='guestActions'
  actions.innerHTML=(link?'<a target="_blank" rel="noopener noreferrer" href="'+esc(link)+'">Directions ↗</a>':'')+b(d.rsvp?(d.contacts[active].reply?'Update RSVP':'RSVP'):'View details','respond','solid')
  root.append(actions)
 }
 if(page===8||page===12)people()
 if(page<=10){
 const panel=root.querySelector('.paper')
 const foot=document.createElement('div')
 foot.className='stepFooter'
 if(page===6)foot.append(panel.querySelector('[data-do="skip"]'))
 foot.append(panel.querySelector('.next'))
 panel.append(foot)
 }
 if(pending)warn('Local saving is unavailable. Keep this page open.')
}
function refresh(){render();cardURL=card.toDataURL('image/jpeg',.92)}
function recordPage(replace=false){
 const route={occasion:key,page,active,editReturn,filter,depth:replace?0:(history.state?.depth||0)+1}
 history[replace?'replaceState':'pushState'](route,'')
}
window.addEventListener('popstate',e=>{
 const r=e.state
 if(!r||r.occasion!==key)return
 document.querySelectorAll('dialog[open]').forEach(el=>el.close())
 active=r.active;filter=r.filter;editReturn=r.editReturn
 if(r.page===13){const guest=d.contacts[active];reply=guest?.reply||'';adults=guest?.adults??1;children=guest?.children??0}
 go(r.page,true)
})
function go(n,restoring=false){
 if(page<=4)refresh()
 page=n;query='';if(n!==12)filter='All'
 if(!restoring)recordPage();screen();save();id('occasionViewport').scrollTop=0
}
function detailsToCard(){
 for(const k of ['title','date','time','hosts','venue','maps'])id(k).value=id('w'+k).value
 id('qr').checked=id('wqr').checked;updateMap();refresh()
 root.querySelector('img').src=cardURL
}
function openGuest(i){
 active=i
 const g=d.contacts[i]
 reply=g.reply||'';adults=g.adults??1;children=g.children??0
 guestSplit=d.allocation.slice();amount=0;note=''
 go(13)
}
function ready(){
 if(!get('title')&&!base)return 'Enter a title before continuing.'
 
 if(!get('date')||!get('time')||!get('venue'))return 'Add the date, time and venue.'
 if(get('maps')&&!link||id('qr').checked&&!qr)return 'Check the Maps link or turn off the QR.'
 if(overflow)return 'Shorten the text to fit the invitation.'
 return ''
}
function advance(){
 if(page===1&&d.kind==='Custom occasion'){
 custom=id('wcustom').value.trim()
 if(!custom)return warn('Enter the occasion title.')
 chooseOccasion(d.kind)
 }
 if(page===2){detailsToCard();d.details={title:get("title"),date:get("date"),time:get("time"),venue:get("venue"),maps:get("maps"),hosts:get("hosts")};if(ready())return warn(ready())}
 if(page===4){
 if(base&&d.details){
  for(const [field,value] of Object.entries(d.details))if(!get(field))id(field).value=value
  updateMap()
 }
 if(ready()){id('notice').textContent=ready();tab(!get('venue')||get('maps')&&!link?3:1);return}
 if(editReturn){editReturn=0;return go(9)}
 }
 if(page===6){
 const n=id('wgoal').value
 if(n&&(!Number.isSafeInteger(+n)||+n<1))return warn('Enter a positive whole amount.')
 d.goal=n
 }
 if(page===7){
 d.deadline=id('wdeadline')?.value||''
 if(d.deadline>get('date'))return warn('Choose a date on or before the occasion.')
 }
 if(page===8&&!select().length)return warn('Choose at least one new guest.')
 if(page===9)d.published=true
 go(page+1)
}
function act(e){
 const btn=e.target.closest('[data-do]');if(!btn)return
 const [a,arg]=btn.dataset.do.split(':'),i=+arg,g=d.contacts[active]
 switch(a){
 case 'respond':root.querySelector('.paper').scrollIntoView({block:'start'});return
 case 'enlarge':{
 const viewer=document.createElement('dialog')
 viewer.className='fullCard'
 viewer.innerHTML='<button>Close</button><img alt="Full invitation" src="'+cardURL+'">'
 document.body.append(viewer);viewer.onclose=()=>viewer.remove()
 viewer.onclick=ev=>{if(ev.target.tagName==='BUTTON'||ev.target===viewer)viewer.close();else viewer.classList.toggle('zoom')}
 viewer.showModal();return
 }
 case 'back':
 if(history.state?.occasion===key&&history.state.depth>0&&page!==11){history.back();return}
 if(page===1){save();location.href=home;return}
 if(page===11){location.href=home;return}
 if(page===8&&sent().length)return go(11)
 if(page===13)return go(12)
 if(page===17)return go(13)
 if(page===16)return go(11)
 return go(page-1)
 case 'library':return library()
 case 'closeLibrary':return screen()
 case 'newEvent':location.href=eventUrl(prefix+'-'+Date.now());return
 case 'exit':if(page===2)detailsToCard();save();location.href=home;return
 case 'go':return go(i)
 case 'kind':
 if(arg!==d.kind){custom='';chooseOccasion(arg);refresh()}
 break
 case 'continue':return advance()
 case 'edit':editReturn=9;return go(4)
 case 'skip':d.goal='';return go(7)
 case 'import':d.imported=true;break
 case 'manual':adding=!adding;break
 case 'add':{
 const name=id('wperson').value.trim(),phone=id('wnumber').value.replace(/\D/g,'').replace(/^91(?=\d{10}$)/,'')
 if(!name||phone.length!==10)return warn('Enter a name and a 10-digit number.')
 if(d.contacts.some(g=>g.phone===phone))return warn('This number is already listed.')
 d.contacts.push({name,phone,group:'Manual',selected:true,manual:true});adding=false;query='';break
 }
 case 'group':{
 d.imported=true;const members=d.contacts.filter(g=>!g.sent&&(i<4?g.group===family[i]:g.tags?.includes(i)))
 const toggle=!members.every(g=>g.selected)
 members.forEach(g=>g.selected=toggle);break
 }
 case 'groupSave':{
 if(!select().length)return warn('Select contacts first.')
 const name=prompt('Group name')?.trim();if(!name)return
 d.extra??=[];d.extra.push(name)
 select().forEach(g=>{g.tags??=[];g.tags.push(d.extra.length+3)});break
 }
 case 'visible':d.contacts.filter(g=>!g.sent&&(d.imported||g.manual)&&matches(g)).forEach(g=>g.selected=true);break
 case 'clear':select().forEach(g=>g.selected=false);break
 case 'send':
 if(!select().length)return warn('Choose at least one guest.')
 select().forEach(g=>{g.sent=true;g.selected=false});return go(11)
 case 'filter':filter=states[i]||'All';if(page!==12)return go(12);break
 case 'person':return openGuest(i)
 case 'first':return openGuest(d.contacts.findIndex(x=>x.sent&&!x.reply)>=0?d.contacts.findIndex(x=>x.sent&&!x.reply):d.contacts.findIndex(x=>x.sent))
 case 'remind':{
 const group=sent().filter(g=>!g.reply&&!g.reminded)
 group.forEach(g=>g.reminded=true);save();people();return warn(group.length+' reminders simulated.')
 }
 case 'reply':reply=states[i];break
 case 'plus':if(i)children++;else adults++;break
 case 'minus':if(i)children=Math.max(0,children-1);else adults=Math.max(0,adults-1);break
 case 'rsvp':
 if(!reply)return warn('Select your response.')
 if(reply==='Attending'&&!adults&&!children)return warn('Add at least one person.')
 Object.assign(g,{reply,adults,children});return go(17)
 case 'bless':return go(g.gift?17:14)
 case 'reviewGift':
 note=id('wish').value.trim()
 if(!note&&!amount)return warn('Write a blessing or include a gift.')
 if(id('winclude').checked&&(!Number.isSafeInteger(amount)||amount<1))return warn('Choose a positive whole amount.')
 return go(15)
 case 'gift':g.gift={note,amount,split:guestSplit};return go(17)
 }
 screen();save()
}
root.onclick=dock.onclick=act
root.oninput=e=>{
 const t=e.target
 if(t.id==='wcustom'){custom=t.value;d.custom=custom;id('title').value=custom;clearTimeout(redraw);redraw=setTimeout(()=>{if(page===1){refresh();root.querySelector('img').src=cardURL}},140)}
 if(t.id==='search'){query=t.value;people();return}
 if(page===2){
  for(const k of ['title','date','time','hosts','venue','maps'])id(k).value=id('w'+k).value
  clearTimeout(redraw);redraw=setTimeout(()=>{if(page===2)detailsToCard()},130);return
 }
 if(t.id==='wish')note=t.value
 if(t.id==='wgift'){amount=Number(t.value);id('split').innerHTML=mix(guestSplit,amount)}
 if(t.dataset.split!==undefined){
 const arr=page===5?d.allocation:guestSplit,i=+t.dataset.split,j=(i+1)%3,k=(i+2)%3
 arr[i]=+t.value
 arr[j]=Math.round((100-arr[i])*(arr[j]+arr[k]?arr[j]/(arr[j]+arr[k]):.5));arr[k]=100-arr[i]-arr[j]
 arr.forEach((v,x)=>{root.querySelector('[data-split="'+x+'"]').value=v;id('percent'+x).textContent=v+'%'})
 id('split').innerHTML=mix(arr,page===5?1000:amount)
 }
}
root.onchange=e=>{
 const t=e.target
 if(t.id==='wrsvp'){d.rsvp=t.checked;screen()}
 if(t.id==='winclude'){amount=t.checked?1000:0;screen()}
 if(t.dataset.pick!==undefined){d.contacts[+t.dataset.pick].selected=t.checked;const y=id('people').scrollTop;screen();id('people').scrollTop=y}
 if(t.id==='wgoal')d.goal=t.value
 if(t.id==='wdeadline')d.deadline=t.value
 save()
}
id('kind').addEventListener('change',()=>{
 if(get('kind')==='Birthday'){id('date').value=birthday();render()}
})
window.addEventListener('pagehide',()=>{if(db&&page<=12)save()})
async function init(){
 await document.fonts.ready
 try{
 const req=indexedDB.open('wealthzzOccasions',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('events')
 db=await new Promise((ok,no)=>{req.onsuccess=()=>ok(req.result);req.onerror=no})
 const r=db.transaction('events').objectStore('events').get(key)
 const obj=await new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=no})
 if(!obj&&tour){
  chooseOccasion('Birthday')
  d.imported=d.published=true;d.goal='100000';page=11
  d.contacts.forEach((g,i)=>{
   g.sent=true
   if(i>=4)g.reply=i<12?'Attending':i<14?'Maybe':'Declined'
   if(g.reply==='Attending'){g.adults=i===5?1:2;g.children=i%3}
  })
  d.contacts[4].gift={amount:2500,split:[40,40,20],note:'Happy birthday, Aarav!'.replace('Aarav',demoChild)}
  d.contacts[6].gift={amount:0,note:'Wishing you a lifetime of adventures!'}
  d.contacts[7].gift={amount:5000,split:[50,30,20],note:'With love, always.'}
  save()
 }
 if(!obj&&!tour){
 const historyReq=db.transaction('events').objectStore('events').openCursor(null,'prev')
 await new Promise(ok=>{historyReq.onsuccess=()=>{
  const cur=historyReq.result
  if(!cur)return ok()
  if(cur.key===prefix||cur.key.startsWith(prefix+'-')){
   const o=cur.value
   d.extra=o.extra||[]
   d.contacts=o.contacts.map(({name,phone,group,manual,tags})=>({name,phone,group,manual,tags}))
   return ok()
  }
  cur.continue()
 };historyReq.onerror=ok})
 }
 if(obj){
 d=obj;page=d.step
 let s=d.design;if(typeof s.base==="string"){const img=new Image();img.src=s.base;await img.decode();s.base=img}
 ;({fixedArt,mode,photo,base,selected,offset}=s)
 fields.forEach((f,i)=>{if(f.type==='checkbox')f.checked=s.values[i];else f.value=s.values[i]})
 updateMap();custom=d.custom||''
 }
 }catch{pending=true}
 refresh();screen();recordPage(true)
}
init()
})()

