const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],id=k=>document.getElementById(k)
const card=id('card'),ctx=card.getContext('2d')
const palettes=[
 ['Palace','#073e38','#fff4d5','#eeb767'],['Garden','#fff9e9','#25463c','#748755'],['Midnight','#172944','#fff6dc','#e4b66d'],['Clay','#963d2e','#fff0d7','#ffbe83'],['Lilac','#e8def6','#382856','#8054a4'],['Ink','#fbf8f2','#162d2a','#af683f']]
const styles=['Heirloom','Botanical','Moonrise','Folk','Modern','Letterpress']
const motifs=[0,1,6,3,5,6],fonts=['I','I','F','F','M','I']
const fields=all('section input,section textarea,section select')
const labels={photo:'Photo',art:'Artwork',intro:'Opening line',title:'Title',body:'Message',date:'Date & time',venue:'Venue',hosts:'Hosts',qr:'Map QR'}
const layout=[
 [100,184,256,350,428,488,577],[95,173,253,348,423,488,565],[126,212,290,391,468,526,592],
 [110,206,283,373,448,502,566],[103,151,254,363,448,504,582],[98,157,236,340,435,500,577]]
let fixedArt=false,mode=0,selected='title',offset={},photo=null,base=null,stack=[],boxes=[],drag=null,qr=null,link='',raf
const get=k=>id(k).value.trim()
function palette(i){['paper','ink','gold'].forEach((k,j)=>id(k).value=palettes[i][j+1])}
function choose(i){
 mode=i;palette(i);offset={};base=null;id('frame').checked=i!==4;id('font').value=fonts[i];if(!fixedArt)id('motif').selectedIndex=motifs[i]
}
const child=new URLSearchParams(location.search).get('child')||'Aarav'
const demoChild=['Aarav','Mira','Ishaan','Diya'].includes(child)?child:'Aarav'
for(const k of ['title','body'])id(k).value=id(k).value.replaceAll('Aarav',demoChild)
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
id('date').value=iso(new Date(Date.now()+30*86400000));id('kind').selectedIndex=1;choose(0)
function snapshot(){return {fixedArt,mode,photo,base,selected,offset:structuredClone(offset),values:fields.map(f=>f.type==='checkbox'?f.checked:f.value)}}
let before
function remember(v=snapshot()){stack.push(v);if(stack.length>18)stack.shift();id('undo').disabled=false}
id('undo').onclick=()=>{
 const old=stack.pop();if(!old)return
 ;({fixedArt,mode,photo,base,selected,offset}=old)
 fields.forEach((f,i)=>{if(f.type==='checkbox')f.checked=old.values[i];else f.value=old.values[i]})
 updateMap();render();before=snapshot()
}
function tab(i){all('section').forEach((el,j)=>el.hidden=j!==i);all('nav button').forEach((b,j)=>b.classList.toggle('active',i===j))}
all('nav button').forEach((b,i)=>b.onclick=()=>tab(i))
function dates(){
 let out=get('date')?new Date(get('date')+'T12:00').toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'}):''
 const t=get('time');if(t)out+=(out?'   ·   ':'')+new Date('2000-01-01T'+t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})
 return out
}
function updateMap(){
 qr=null;link=''
 try{
 const u=new URL(get('maps'))
 if(u.protocol!=='https:'||u.username||u.password||!(/^(maps\.app\.goo\.gl|maps\.google\.(com|co\.in))$/.test(u.hostname)||(/^((www\.)?google\.(com|co\.in)|goo\.gl)$/.test(u.hostname)&&/^\/maps(\/|$)/.test(u.pathname))))throw Error()
 link=u.href
 if(id('qr').checked){
 const q=qrcode(0,'M');q.addData(link);q.make();qr=q
 }
 }catch{}
 id('test').hidden=!link;id('test').href=link
 id('mapHint').textContent=link?(id('qr').checked&&!qr?'Use a shorter Maps share link for the QR.':'Link added. Check the destination before sharing.'):(get('maps')?'Use an HTTPS Google Maps share link.':'Paste the link from Google Maps → Share.')
}
function ornament(c,n,a,ink){
 c.lineWidth=1.65;c.strokeStyle=a;c.fillStyle=a
 function line(d){c.stroke(new Path2D(d))}
 function leaf(x,y,r,w,h,color=a){c.save();c.translate(x,y);c.rotate(r);c.fillStyle=color;c.beginPath();c.ellipse(0,0,w,h,0,0,7);c.fill();c.restore()}
 function flower(x,y,r){
 for(let i=0;i<12;i++){let t=i*Math.PI/6;leaf(x+Math.sin(t)*r*.64,y+Math.cos(t)*r*.64,-t,r*.28,r*.47,i%2?a:'#f28d39')}
 leaf(x,y,0,r*.42,r*.42,'#d35e24')
 }
 if(n===0){
 for(let k=-1;k<=1;k++){
 let x=k*127
 for(let j=0;j<=16;j++){let t=j/16;flower(x-63.5+t*127,-44+38*Math.sin(t*Math.PI),5.8)}
 for(let j=-2;j<=2;j++){
 let xx=x+63+j*10,yy=-30+12*(3-Math.abs(j))
 if(xx>193)continue
 line('M'+xx+' -43V'+yy)
 leaf(xx,yy+6,0,3.8,9,'#92aa65');flower(xx,yy,6)}
 }
 for(let j=-1;j<=1;j++){let x=j*127;line('M'+x+' -5v32');flower(x,29,8);leaf(x,44,0,2.8,5)}
 }else if(n===1){
 for(let s of [-1,1]){c.save();c.scale(s,1);line('M-9 37Q80 49 135 -34')
 for(let j=0;j<10;j++){let t=j/10,x=4+137*t-12*t*t,y=38+13*t-75*t*t
 leaf(x,y-10,-.53+t,4.3,15);leaf(x+9,y+6,1.7-t,4,14)
 if(j%3===1)leaf(x-5,y-8,0,4,5,ink)}
 c.restore()}
 }else if(n===2){
 let p=new Path2D('M12 -48 A51 51 0 1 0 49 18 A45 45 0 0 1 12 -48');c.fill(p)
 for(let [x,y,r] of [[27,-23,10],[63,-4,4],[-74,18,4],[-93,-27,6],[101,14,5]])c.fill(new Path2D('M'+x+' '+(y-r)+'l'+r*.27+' '+r*.73+' '+r*.73+' '+r*.27+' '+(-r*.73)+' '+r*.27+' '+(-r*.27)+' '+r*.73+' '+(-r*.27)+' '+(-r*.73)+' '+(-r*.73)+' '+(-r*.27)+' '+r*.73+' '+(-r*.27)+'Z'))
 }else if(n===3){for(let i=-3;i<=3;i++){c.save();c.translate(0,32);c.rotate(i*.46);line('M0 0Q-29 -38 0 -75Q29 -38 0 0Z');c.restore()}line('M-102 38H102')}
 else if(n===4){c.fillRect(-3,-43,6,86);c.fillRect(-28,-19,56,6)}
 else if(n===5){for(let i=-1;i<=1;i++){c.save();c.translate(i*69,Math.abs(i)*20-15);c.rotate(.22+i*.36);c.fillStyle=i===0?ink:a;c.fill(new Path2D('M0 -32L27 0L0 32L-27 0Z'));line('M0 32q-15 14 -37 8');c.restore()}}
}
function draw(canvas,i,thumb=false){
 const c=canvas.getContext('2d'),r=canvas.width/480
 c.setTransform(r,0,0,r,0,0)
 if(!thumb)boxes=[]
 const [paper,ink,gold]=thumb?palettes[i].slice(1):['paper','ink','gold'].map(get)
 const art=thumb&&!fixedArt?motifs[i]:id('motif').selectedIndex
 const face=thumb?fonts[i]:get('font'),pos=layout[i],left=i===4
 c.fillStyle=paper;c.fillRect(0,0,480,672)
 function imageFit(img,x,y,w,h){let f=Math.min(w/img.width,h/img.height);c.drawImage(img,x-img.width*f/2,y-img.height*f/2,img.width*f,img.height*f)}
 if(base&&!thumb)imageFit(base,240,336,480,672)
 c.strokeStyle=gold;c.lineWidth=1.2
 if(thumb?i!==4:id('frame').checked){
 c.strokeRect(17,17,446,638)
 if(i===0||i===3){c.strokeRect(23,23,434,626)
 for(let x of [34,446])for(let y of [34,638]){c.save();c.translate(x,y);c.rotate(.785);c.strokeRect(-6,-6,12,12);c.restore()}}
 if(i===2)c.stroke(new Path2D('M27 644V213C27 100 175 89 240 28C305 89 453 100 453 213V644Z'))
 if(i===5){c.beginPath();c.moveTo(178,389);c.lineTo(302,389);c.stroke()}
 }else if(i===4&&!base){c.fillStyle=gold;c.fillRect(36,36,87,6)}
 function place(k,x,y,w,h,fn){
 let o=thumb?{}:offset[k]||{},z=o.z||1
 z=Math.min(z,470/w,662/h)
 const px=Math.max(w*z/2+4,Math.min(476-w*z/2,x+(o.x||0))),py=Math.max(h*z/2+4,Math.min(668-h*z/2,y+(o.y||0)))
 if(!thumb)boxes.push({k,x:px,y:py,w:w*z,h:h*z,dx:px-x,dy:py-y})
 c.save();c.translate(px,py);c.scale(z,z);fn();c.restore()
 }
 if(art!==6)place('art',240,pos[0],art===0?394:300,114,()=>ornament(c,art,gold,ink))
 if(photo)place('photo',240,101,126,126,()=>{
 c.beginPath();c.arc(0,0,62,0,7);c.clip()
 let f=Math.max(124/photo.width,124/photo.height)
 c.drawImage(photo,-photo.width*f/2,-photo.height*f/2,photo.width*f,photo.height*f)
 })
 function text(k,v,y,size,f,maxH){
 if(base&&document.getElementById('flow')&&!thumb)return
 if(!v)return
 const width=left?404:386
 let lines=[]
 for(;size>=8;size--){
 c.font=(f==='M'?'550 ':'400 ')+size+'px '+f+',sans-serif'
 lines=[]
 for(const para of v.split('\n')){
 let line=''
 for(const word of para.split(/\s+/)){
 let next=line?line+' '+word:word
 if(c.measureText(next).width>width&&line){lines.push(line);line=word}else line=next
 }
 lines.push(line)
 }
 if(lines.length*size*1.18<=maxH&&lines.every(l=>c.measureText(l).width<=width))break
 }
 if(size<8&&!thumb)overflow=true
 if(!thumb&&size*(offset[k]?.z||1)<18)smallPrint=true
 const measured=Math.min(width,Math.max(...lines.map(l=>c.measureText(l).width)))
 place(k,left?38+measured/2:240,y,measured,lines.length*size*1.18,()=>{
 c.fillStyle=ink;c.textBaseline='middle';c.textAlign=left?'left':'center'
 lines.forEach((l,j)=>c.fillText(l,left?-measured/2:0,(j-(lines.length-1)/2)*size*1.18,width))
 })
 }
 const shift=qr&&!thumb?-32:0
 text('intro',get('intro'),pos[1],20,'M',38)
 text('title',get('title'),pos[2],left?62:56,face,111)
 text('body',get('body'),pos[3],21,'M',62)
 text('date',dates(),qr&&!thumb?438:pos[4],24,'F',42)
 text('venue',get('venue'),qr&&!thumb?483:pos[5],21,'M',52)
 text('hosts',get('hosts'),qr&&!thumb?525:pos[6],31,'C',44)
 if(qr&&!thumb)place('qr',240,594,92,92,()=>{
 c.fillStyle='white';c.fillRect(-46,-46,92,92)
 const n=qr.getModuleCount(),step=92/(n+8),unit=c.getTransform().a
 c.fillStyle='#000'
 const edge=v=>Math.round((v+4)*step*unit)/unit-46
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))c.fillRect(edge(x),edge(y),edge(x+1)-edge(x),edge(y+1)-edge(y))
 })
}
let smallPrint=false,overflow=false
function render(){
 smallPrint=false;overflow=false;draw(card,mode)
 id('notice').textContent=overflow?'Shorten the text or remove extra line breaks.':id('qr').checked&&!qr?'Add a valid Maps link for the QR.':smallPrint?'Small text on phones. Shorten the wording or increase the size.':''
 id('save').disabled=id('preview').disabled=overflow||(id('qr').checked&&!qr)
 id('undo').disabled=!stack.length
 id('clear').disabled=!base;id('remove').disabled=!photo
 id('dateHint').textContent=get('kind')==='Birthday'&&demoChild==='Aarav'?'Suggested from Aarav’s sample birthday, 14 May. Changing this date only changes the celebration.':''
 if(!boxes.some(b=>b.k===selected))selected=boxes[0]?.k
 id('layer').innerHTML=boxes.map(b=>'<option value="'+b.k+'">'+labels[b.k]+'</option>').join('')
 controls()
 cancelAnimationFrame(raf)
 raf=requestAnimationFrame(()=>{
 all('#gallery canvas').forEach((can,i)=>{draw(can,i,true);can.parentNode.classList.toggle('active',mode===i&&!base)})
 all('#palette button').forEach((b,i)=>b.classList.toggle('active',palettes[i][1]===get('paper')))
 })
}
function controls(){
 id('layer').value=selected||'';id('scale').disabled=!selected
 id('scale').value=Math.round((offset[selected]?.z||1)*100)
 $('output').textContent=selected?id('scale').value+'%':''
}
styles.forEach((name,i)=>{
 const b=document.createElement('button');b.innerHTML='<canvas width="240" height="336"></canvas>'+name
 b.onclick=()=>{remember();choose(i);render()};id('gallery').append(b)
 const sw=document.createElement('button');sw.title=palettes[i][0];sw.setAttribute('aria-label',sw.title)
 sw.style.background='linear-gradient(115deg,'+palettes[i][1]+' 60%,'+palettes[i][3]+' 60%)'
 sw.onclick=()=>{remember();palette(i);render()};id('palette').append(sw)
})
for(const f of fields){
 f.onfocus=()=>before=snapshot()
 f.oninput=()=>{
 if(before){remember(before);before=null}
 if(f.id==='motif')fixedArt=true
 if(f.id==='kind'){
 fixedArt=true
 const k=get('kind')
 id('title').value=k==='Custom occasion'?'':k==='Birthday'?'Aarav’s birthday':'Aarav’s '+k
 id('body').value='';id('motif').selectedIndex=({Upanayana:0,Baptism:4,Aqiqah:2,Birthday:5})[k]??6
 id('title').value=id('title').value.replaceAll('Aarav',demoChild)
 if(k==='Birthday'&&demoChild!=='Aarav')id('date').value=''
 if(k==='Birthday'&&demoChild==='Aarav'){const now=new Date(),d=new Date(now.getFullYear(),4,14);if(iso(d)<iso(now))d.setFullYear(d.getFullYear()+1);id('date').value=iso(d)}
 }
 if(f.id==='maps'||f.id==='qr')updateMap()
 if(f.id in labels)selected=f.id
 render()
 }
 f.onchange=()=>before=snapshot()
}
id('layer').onchange=e=>{selected=e.target.value;controls()}
id('scale').onpointerdown=()=>remember()
id('scale').oninput=e=>{if(selected){(offset[selected]??={}).z=+e.target.value/100;render()}}
id('reset').onclick=()=>{remember();offset={};render()}
function point(e){let b=card.getBoundingClientRect();return [(e.clientX-b.left)*480/b.width,(e.clientY-b.top)*672/b.height]}
card.onpointerdown=e=>{
 const [x,y]=point(e),hit=boxes.slice().reverse().find(b=>Math.abs(x-b.x)<b.w/2&&Math.abs(y-b.y)<b.h/2)
 if(!hit)return
 selected=hit.k;controls();drag={x:x-hit.dx,y:y-hit.dy,saved:false};card.setPointerCapture(e.pointerId)
}
card.onpointermove=e=>{
 if(!drag)return
 if(!drag.saved){remember();drag.saved=true}
 const [x,y]=point(e);offset[selected]={...offset[selected],x:x-drag.x,y:y-drag.y};render()
}
card.onlostpointercapture=card.onpointercancel=card.onpointerup=()=>drag=null
function clearCard(){
 fixedArt=true;choose(5);photo=null;id('motif').selectedIndex=6;id('frame').checked=false
 for(let k of ['intro','title','body','date','time','venue','hosts','maps'])id(k).value=''
 id('kind').selectedIndex=0;id('qr').checked=false;updateMap()
}
id('blank').onclick=()=>{remember();clearCard();render();tab(1);id('title').focus()}
let uploadMode
for(const k of ['photo','upload'])id(k).onclick=()=>{
 uploadMode=k;id('file').accept='image/png,image/jpeg'+(k==='upload'?',application/pdf':'');id('file').value='';id('file').click()
}
id('remove').onclick=()=>{remember();photo=null;render()}
id('clear').onclick=()=>{remember();base=null;render()}
let pdf
async function loadPDF(file){
 if(!pdf){await new Promise((ok,fail)=>{let s=document.createElement('script');s.src='pdf-local.js';s.onload=ok;s.onerror=fail;document.head.append(s)})
 pdf=await import(window.pdfSource);pdf.GlobalWorkerOptions.workerSrc=window.workerSource}
 const doc=await pdf.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false}).promise
 try{
 const page=await doc.getPage(1),v=page.getViewport({scale:1}),viewport=page.getViewport({scale:Math.min(1440/v.width,2016/v.height)})
 const out=document.createElement('canvas');out.width=viewport.width;out.height=viewport.height
 await page.render({canvasContext:out.getContext('2d'),viewport}).promise
 return out
 }finally{await doc.destroy()}
}
id('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 const isPhoto=uploadMode==='photo'
 try{
 id('notice').textContent='Opening file…'
 let img
 if(f.type==='application/pdf'&&!isPhoto)img=await loadPDF(f)
 else img=await createImageBitmap(f)
 remember()
 if(isPhoto){fixedArt=true;photo=img;selected='photo';id('motif').selectedIndex=6;delete offset.photo}
 else{clearCard();base=img;tab(3)}
 render()
 }catch{ id('notice').textContent='Unable to open this file. Try a JPG, PNG or unlocked PDF.' }
}
id('save').onclick=()=>{let a=document.createElement('a');a.download='wealthzz-invite.png';a.href=card.toDataURL();a.click()}
id('preview').onclick=()=>{
 const msg=[get('intro'),get('title'),get('body'),dates(),get('venue'),get('hosts'),link&&'Directions: '+link].filter(Boolean).join('\n')
 id('message').textContent=msg
 id('directions').hidden=!link;id('directions').href=link
 id('wa').href='https://wa.me/?text='+encodeURIComponent(msg)
 $('dialog img').src=card.toDataURL();$('dialog').showModal()
}
id('copy').onclick=async()=>{try{await navigator.clipboard.writeText(id('message').textContent);id('copy').textContent='Copied';setTimeout(()=>id('copy').textContent='Copy message',1600)}catch{prompt('Copy message',id('message').textContent)}}
id('close').onclick=()=>$('dialog').close()
render()
document.fonts.ready.then(render)

