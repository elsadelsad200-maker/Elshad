function render(dt){
if(mode==='menu'){

camera.fov=42;camera.updateProjectionMatrix()
const portrait=camera.aspect<1
if(page==='home'){
 let f=heroes[featured],z=portrait?3.14:2.58
 camera.position.set(0,1.62,z);camera.lookAt(0,1.49,0)
 heroes.forEach(x=>x.base.visible=x===f)
 f.pos.set(z*.768*camera.aspect*(portrait?.226:.205),0,0)
 f.root.rotation.y=-.65+sin(t*.7)*.083;pose(f,t,true)
}else if(page==='map'){
 heroes.forEach(f=>f.base.visible=false)
 camera.position.set(13*sin(t*.12),9.4,13*cos(t*.12));camera.lookAt(0,1.2,0)
}else{
 let width=Math.max(4.9,6*camera.aspect),z=width/(.81*camera.aspect)
 camera.position.set(0,1.7,z);camera.lookAt(0,1.12,0)
 heroes.forEach((f,i)=>{f.base.visible=true;f.pos.set((i-1.5)*width*.216,0,0);f.root.rotation.y=(1.5-i)*.14+sin(t*.8+i)*.15;pose(f,t+i)})
}
}else{
let d=distance(P),v=direction(P),goal=Math.atan2(-v.x,-v.z)
yaw+=Math.atan2(sin(goal-yaw),cos(goal-yaw))*Math.min(1,dt*7*options.sensitivity)
let cin=options.calm?0:Math.max(P.ult,E.ult),s=sin(yaw),q=cos(yaw),offset=(cin?4.4:3.3)*Math.min(1,camera.aspect),back=5.4+Math.min(2,d*.16)+Math.max(0,1-camera.aspect)*3
camera.position.copy(P.pos).add(new V(s*back+q*offset,cin?2.05:2.95,q*back-s*offset))
let target=P.pos.clone().lerp(E.pos,.41);target.y=1.13+P.air*.72+E.air*.16+shake*(random()-.5);shake*=Math.exp(-dt*13)
const caster=P.ult?P:E
if(cin>1.58){
 const face=bodyPoint(caster,1.97)
 const amount=cl((2-cin)*9)*cl((cin-1.58)*9)
 camera.position.lerp(face.clone().addScaledVector(facing(caster),1.03),amount)
 target.lerp(face,amount)
}
if(!cin){
 const pivot=bodyPoint(P,1.75),arm=camera.position.clone().sub(pivot)
 for(let i=1;i<=20;i++){
 let sample=pivot.clone().addScaledVector(arm,i/20)
 if(blockAt(sample,.26)){camera.position.copy(pivot).addScaledVector(arm,Math.max(.17,(i-1)/20));camera.position.y+=1.15;break}
 }}
camera.fov+=(43+Math.min(8,d*.45)+(P.dash?5:0)-camera.fov)*cl(dt*5)
camera.updateProjectionMatrix();camera.lookAt(target)
if(shared){let mid=P.pos.clone().lerp(E.pos,.5);mid.y=1;let back=Math.max(6,(d+3)*1.5/camera.aspect)
camera.position.copy(mid).add(new V(-v.z*back,back*.38,v.x*back));camera.lookAt(mid)}
for(let [f,id] of [[P,'a'],[E,'b']]){let bars=$(id).querySelectorAll('b');bars[0].style.width=f.hp+'%';bars[0].style.background=f.hp<25?'#ff4657':accent(f);bars[1].style.width=f.en+'%';bars[1].style.background='#ffda85'
 f.lagHP=Math.max(f.hp,f.lagHP-dt*19)
 $(id).querySelector('mark').style.width=f.lagHP+'%'
 $(id).querySelector('output').textContent=Math.ceil(f.hp)
 $(id).querySelector('.guard').style.width=cl(f.guardHP/(rules[f.id].stats[2]*10))*48+'%'
}
$('clock').textContent=training?'∞':Math.max(0,Math.ceil(time))
$('modeLabel').textContent=(training?'ANTRENMAN':gameType===3?'KAT '+(streak+1):gameType===2?'TUR '+(streak+1)+' / 2':gameType===4?'SKOR '+streak:'RAUNT '+round)+(P.rage?' · UYANIŞ '+Math.ceil(P.rage)+' sn':'')
$('trainingReset').hidden=!training
paintButtons(P)
let enemy=bodyPoint(E).project(camera)
$('offscreen').textContent=enemy.x>1?'Rakip ›':enemy.x< -1?'‹ Rakip':''
$('stats').textContent=training?'Hasar '+Math.round(total)+' · En iyi seri '+peak:gameType===3?'Güç +%'+power*12+' · Zırh ×'+armor:P.window>0&&P.combo>1?P.combo+' VURUŞ · '+Math.round(P.comboDamage)+' hasar':''
let range=distance(P);$('range').textContent=range.toFixed(1)+' m　·　'+Math.floor(P.en)+' enerji'+(P.id===1?(pressureTarget(P)?'　·　Basınç menzilinde':'　·　Basınç için yaklaş'):'')
$('range').style.color=P.id===1&&pressureTarget(P)?'#aaff95':'white'
if((notice-=dt)<=0)$('msg').textContent=''
}
for(const [i,ring] of boxes.entries()){
 ring.visible=mode==='fight'&&training&&practice.boxes
 if(ring.visible){const f=i?E:P;ring.position.copy(f.pos);ring.position.y=.05;const r=f.shield?2.15:rules[f.id].reach;ring.scale.set(r,r,.4)}
}
if(ice.visible)gems.forEach((o,i)=>{o.position.y=2+.52*sin(t*2+i);o.rotation.y=t})
sparks.rotation.y=t*.034;sparks.position.y=arena?4*cos(t*.32):0;weather(t);renderer.render(scene,camera)}

const boxes=[circle(scene,1,"#99ffbb"),circle(scene,1,"#ff9999")]
