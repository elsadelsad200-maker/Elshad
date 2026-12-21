function clearKeys(){remote=idle();pending=[];localKeys=[{},{}];keys={};jx=jy=0;$('nub').style.transform='none';document.querySelectorAll('.on').forEach(b=>b.classList.remove('on'))}
function press(k){keys[k]=true;if(mode==='fight'&&'jluioh '.includes(k)){
if(wait>0)return
if(role){if(pending.length<5)pending.push(k);return}
if(k!==' '&&k!=='j'&&(P.cd||P.stun||P.guard||P.ult)){P.queued={k,ttl:.78};say('Sırada · '+({u:data[P.id][5],i:data[P.id][6],o:'Ulti',h:'Ek teknik',l:'Atıl'}[k]),accent(P),.42)}
else act(P,k)}}
for(let [k,n] of Object.entries({' ':'Zıpla',h:'Teknik',u:'',i:'',o:'',l:'Atıl',k:'Koru',j:'Vur'})){let b=document.createElement('button');b.dataset.k=k;b.name=n;if(k===' ')b.id='jump';if(k==='h')b.id='extra';b.onpointerdown=ev=>{b.setPointerCapture(ev.pointerId);b.classList.add('on');press(k)};b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>{keys[k]=false;b.classList.remove('on')};$('buttons').append(b)}
let stick=$('stick')
stick.onpointerdown=ev=>{stick.setPointerCapture(ev.pointerId);stick.onpointermove(ev)}
stick.onpointermove=ev=>{if(!stick.hasPointerCapture(ev.pointerId))return;let r=stick.getBoundingClientRect(),x=(ev.clientX-r.left-r.width/2)/(.34*r.width),y=(ev.clientY-r.top-r.height/2)/(.34*r.height),l=Math.max(1,Math.hypot(x,y));jx=x/l;jy=y/l;$('nub').style.transform='translate('+jx*75+'%,'+jy*75+'%)'}
stick.onlostpointercapture=stick.onpointerup=stick.onpointercancel=()=>{jx=jy=0;$('nub').style.transform='none'}
onkeydown=ev=>{if(!$('lobby').hidden||ev.target.tagName==='INPUT')return;if(ev.key===' ')ev.preventDefault();if(ev.repeat)return;if(ev.key==='Escape'){if(mode==='pause')$('resume').click();else stopGame()}else press(ev.key.toLowerCase())};onkeyup=ev=>keys[ev.key.toLowerCase()]=false
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopGame()})
onblur=stopGame;oncontextmenu=()=>false
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else{await document.documentElement.requestFullscreen();await window.screen.orientation.lock('landscape')}}catch{}}
