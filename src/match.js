let mode='menu',sel=-1,P,E,level=2,time=0,round=0,t=0,yaw=0,shake=0,wait=0,notice=0,ai=0,side=1,keys={},jx=0,jy=0,sound,events=[],score=[0,0],seed=0
function beep(f,d=.12,b=50){if(!sound||muted)return;let o=sound.createOscillator(),g=sound.createGain();o.type='triangle';o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(b,sound.currentTime+d);g.gain.value=.19;g.gain.exponentialRampToValueAtTime(.001,sound.currentTime+d);o.connect(g);g.connect(sound.destination);o.start();o.stop(sound.currentTime+d)}
const direction=f=>f.foe.pos.clone().sub(f.pos).normalize(),distance=f=>f.pos.distanceTo(f.foe.pos),accent=f=>data[f.id][2]
function say(s,k='white',dur=.85){$('msg').textContent=s;$('msg').style.color=k;notice=dur}
function event(o,d,fn){let e={o,d,left:d,fn};events.push(e);return e}
function clearFX(){freeze=0;for(let f of [P,E])if(f){cancel(f);f.trail.visible=false;removeClone(f)};document.querySelectorAll(".float").forEach(o=>o.remove());events.forEach(a=>a.o.removeFromParent());events=[]}
function reset(f){resetCombat(f);f.root.position.y=0;Object.assign(f,{parry:0,held:false,special:0,rage:0,awoken:false,air:0,vy:0,jumpCd:0,dive:false,queued:null,move:null,block:false,hp:100,en:50,run:0,stun:0,hit:0,dash:0,shield:0,guard:false,cast:0,chain:0,cd:0,bind:0,inv:0,combo:0,window:0,ult:0,u:0,i:0,velocity:new V(),dir:new V(),spin:false});f.base.visible=true}
function home(){disconnect();clearKeys();
mode='menu';sel=-1;streak=0;clearFX();$('menu').hidden=false;$('hud').hidden=$('modal').hidden=true;$('full').hidden=false
$('cards').innerHTML=''
heroes.forEach((f,i)=>{reset(f);let a=data[i],b=document.createElement('button');b.style.setProperty('--a',a[2]);b.innerHTML=a[0]+'<span>'+a[1]+'</span>';b.onclick=()=>{if(sel<0){sel=i;b.classList.add("selected");b.style.background=a[2]+'44';$('tip').textContent=a[0]+' seçildi  /  Rakibini seç'}else if(i!==sel){power=armor=0;life=100;energy=50;P=heroes[sel];E=f;score=[0,0];streak=0;start()}else home()};$('cards').append(b)})}
function difficulty(){level=(level+1)%3;$('level').textContent='Seviye · '+['Kolay','Normal','Zor'][level]}
function start(){
document.body.classList.toggle('shared',shared)
acc=0

try{sound??=new AudioContext; sound.resume()}catch{}
setArena();clearFX();heroes.forEach(f=>f.base.visible=false);reset(P);reset(E);peak=total=0
if(gameType===3){P.hp=life;P.en=energy;E.en=Math.min(100,35+streak*8)}
side=0;E.block=false;P.foe=E;E.foe=P;P.pos.set(0,0,4);E.pos.set(0,0,-4)
mode='fight';yaw=0;time=options.round;wait=training?.2:1.4;if(training){P.en=100;if(P.id===3)P.hp=65};ai=.3;P.root.rotation.y=pi;E.root.rotation.y=0;round=score[0]+score[1]+1;clearKeys()
$('menu').hidden=$('modal').hidden=$('full').hidden=true;$('hud').hidden=false
for(let [f,id,j] of (role==='guest'?[[E,'a',1],[P,'b',0]]:[[P,'a',0],[E,'b',1]])){$(id).innerHTML=data[f.id][0]+'　'+('◆'.repeat(score[j])+'◇'.repeat(2-score[j]))+'<i><b></b></i><i><b></b></i>';$(id).style.color=accent(f);if(role)$(id).firstChild.textContent=(id==='a'?nick():friend)+' · '+$(id).firstChild.textContent}
$('buttons').style.setProperty('--a',accent(role==='guest'?E:P));say(training?'ANTRENMAN':gameType===3?'KAT '+(streak+1):gameType===2?'TUR '+(streak+1)+' / 3':'RAUNT '+round,'#ffe7b0',1.3);beep(240,.26,610)}
function popup(title,text,btn,fn){$('resume').hidden=false;$('modal').hidden=false;$('title').textContent=title;$('info').innerHTML=text;$('resume').textContent=btn;$('resume').onclick=()=>{$('modal').hidden=true;fn()}}
function guide(){popup('Arena rehberi','Ruh Kulesi · Her katı 90 saniyede kazan. Canın ve enerjin sonraki kata taşınır. Her zaferde 15 can kazan ve bir güç seç. Rakipler giderek güçlenir.<br><br>Düello · İki raunt alan kazanır. Joystick ile hareket et. Yakında Vur tuşunu basılı tutarak kombo yap. Atıl ile kaçış 8 enerji, teknikler 20 ve 30, ulti 100 enerji harcar.<br><br>'+data.map(a=>'<strong style="color:'+a[2]+'">'+a[0]+'</strong>　'+a.slice(5).join(' · ')).join('<br>')+'<br><br>H · Ek teknik (25 enerji) — Kaito yana kayarak üç atış yapar, Akira alev çemberi kurar, Raizen gökten yıldırım çağırır, Kuro can yeniler.<br>Son anda Koru ile saldırıyı savuştur. Can %32’ye düşünce 8 saniye güçlenirsin.<br>Zıpla ve havadayken Vur ile dalış yap. Zinciri fırlattıktan hemen sonra Basınç tuşuna dokunabilirsin.<br>Boşluk zıpla · WASD hareket · J vur · K koru · L atıl · U / I teknik · O ulti · Esc mola','Tamam',()=>{})}
function stopGame(){if(mode!=='fight')return;if(role||shared){send({pause:1});pauseBoth();return}mode='pause';clearKeys();popup('Mola','<strong>'+data[P.id][0]+'</strong>　'+['Çember kapanana kadar darbe alma. Kurt saldırısı can da yeniler.','Zincirle rakibini çek. Avuç basıncı yalnızca yakında işler ve savunmayı kırar.','Kalkan açıkken gelen atışları savuştur. Atıl tuşu hızını artırır.','Sarmaşık rakibi sabitler. Ardından klonla saldır.'][P.id]+'<br><br>U · '+data[P.id][5]+'　I · '+data[P.id][6]+'　O · '+data[P.id][7],'Devam et',()=>mode='fight')}
function ascend(choice){
 if(choice===0)life=Math.min(100,life+35)
 if(choice===1)power++
 if(choice===2)armor++
 let i=(E.id+1)%4
 E=heroes[i===P.id?(i+1)%4:i];start()
}
function finish(){
if(gameType===3){
 mode='end'
 let summary='En iyi kombo '+peak+'   ·   Hasar '+Math.round(total)
 if(P.hp<=E.hp){
 popup('Kule yolculuğu bitti',streak+' kat geçtin · Rekor '+best+'<br>'+summary,'Yeniden dene',()=>{streak=power=armor=0;life=100;energy=50;start()});return
 }
 streak++;best=Math.max(best,streak)
 try{localStorage.setItem('soulTower4',best)}catch{}
 life=Math.min(100,P.hp+15);energy=P.en
 popup(streak+'. kat geçildi',summary+'<br>Yeni kat · '+Math.ceil(life)+' can · '+Math.floor(energy)+' enerji<br>Bir güç seç ve devam et<br><button onclick="ascend(1)">Güç +%12</button><button onclick="ascend(2)">Zırh +%10</button>','Şifa +35 can',()=>ascend(0));return
}

if(training){start();return}
if(gameType===2){
mode='end';let won=P.hp>E.hp;if(won)streak++
popup(!won?'Elendin':streak===3?'Turnuva şampiyonu':'Rakip yenildi',data[P.id][0]+' · '+streak+' / 3 zafer',won&&streak<3?'Sıradaki rakip':'Yeni turnuva',()=>{if(!won||streak===3)streak=0;let i=(E.id+1)%4;if(i===P.id)i=(i+1)%4;E=heroes[i];start()});return}
mode='end';let winner=P.hp>E.hp?0:E.hp>P.hp?1:-1;if(winner>=0)score[winner]++;let done=score.includes(2)
if(role||shared){
 let label=winner<0?'Berabere':data[winner?E.id:P.id][0]+' kazandı'
 popup(label,data[P.id][0]+' '+score.join(' — ')+' '+data[E.id][0]+(role==='guest'?'<br>Oda sahibi bekleniyor':''),done?'Rövanş':'Sonraki raunt',()=>{if(done)score=[0,0];send({next:score});start()})
 $('resume').hidden=role==='guest';return}
popup(winner<0?'Berabere':done?winner?'Yenildin':'Zafer!':winner?'Raunt rakibin':'Raunt senin',data[P.id][0]+'　'+score.join(' — ')+'　'+data[E.id][0],done?'Rövanş':'Sonraki raunt',()=>{if(done)score=[0,0];streak=0;start()});beep(330,.55,winner?80:820)}
