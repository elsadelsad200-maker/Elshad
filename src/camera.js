function render(dt){
if(mode==='menu'){
let width=Math.max(4.9,6*camera.aspect),z=width/(.81*camera.aspect)
camera.position.set(0,1.7,z);camera.lookAt(0,1.15,0)
heroes.forEach((f,i)=>{f.pos.set((i-1.5)*width*.216,0,0);f.root.rotation.y=(1.5-i)*.14+sin(t*.8+i)*.15;pose(f,t+i)})
}else{
let d=distance(P),v=direction(P),goal=Math.atan2(-v.x,-v.z)
yaw+=Math.atan2(sin(goal-yaw),cos(goal-yaw))*Math.min(1,dt*7)
let cin=Math.max(P.ult,E.ult),s=sin(yaw),q=cos(yaw),offset=(cin?4.4:3.3)*Math.min(1,camera.aspect),back=5.4+Math.min(2,d*.16)+Math.max(0,1-camera.aspect)*3
camera.position.copy(P.pos).add(new V(s*back+q*offset,cin?2.05:2.95,q*back-s*offset))
let target=P.pos.clone().lerp(E.pos,.41);target.y=1.13+P.air*.72+E.air*.16+shake*(random()-.5);shake*=.78;camera.lookAt(target)
if(shared){let mid=P.pos.clone().lerp(E.pos,.5);mid.y=1;let back=Math.max(6,(d+3)*1.5/camera.aspect)
camera.position.copy(mid).add(new V(-v.z*back,back*.38,v.x*back));camera.lookAt(mid)}
for(let [f,id] of [[P,'a'],[E,'b']]){let bars=$(id).querySelectorAll('b');bars[0].style.width=f.hp+'%';bars[0].style.background=f.hp<25?'#ff4657':accent(f);bars[1].style.width=f.en+'%';bars[1].style.background='#ffda85'}
$('clock').textContent=training?'∞':Math.max(0,Math.ceil(time))
$('modeLabel').textContent=(training?'ANTRENMAN':gameType===3?'KAT '+(streak+1):gameType===2?'TUR '+(streak+1)+' / 3':'RAUNT '+round)+(P.rage?' · UYANIŞ '+Math.ceil(P.rage)+' sn':'')
$('trainingReset').hidden=!training
for(let b of $('buttons').children){let k=b.dataset.k;b.classList.toggle('ready',k==='o'&&P.en>=100);b.textContent=k==='h'?P.special?P.special.toFixed(1)+' sn':['Akıntı','Alev','Yıldırım','Yenile'][P.id]:k==='u'||k==='i'?P[k]>0?P[k].toFixed(1)+' sn':data[P.id][k==='u'?5:6]:k==='j'&&P.air>.1?'Dalış':k==='o'?P.en>=100?'ULTİ':Math.floor(P.en)+'%':b.name;b.style.opacity=P.en<({u:20,h:25,i:30,l:8,o:100}[k]||0)||P[k]>0?.6:1}
$('stats').textContent=training?'Hasar '+Math.round(total)+' · En iyi seri '+peak:gameType===3?'Güç +%'+power*12+' · Zırh ×'+armor:P.window>0&&P.combo>1?P.combo+' VURUŞ':''
let range=distance(P);$('range').textContent=range.toFixed(1)+' m　·　'+Math.floor(P.en)+' enerji'+(P.id===1?(range<=2.25?'　·　Basınç menzilinde':'　·　Basınç ≤ 2,25 m'):'')
$('range').style.color=P.id===1&&range<=2.25?'#aaff95':'white'
if((notice-=dt)<=0)$('msg').textContent=''
}
if(ice.visible)gems.forEach((o,i)=>{o.position.y=2+.52*sin(t*2+i);o.rotation.y=t})
sparks.rotation.y=t*.034;sparks.position.y=arena?4*cos(t*.32):0;weather(t);renderer.render(scene,camera)}
