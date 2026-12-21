function update(f,dt,move,guard){
f.move=move;let a=f.foe,d=distance(f),v=direction(f)
for(let key of ['cd','stun','bind','inv','dash','cast','window','shield','ult','u','i','rage','parry','special'])f[key]=Math.max(0,f[key]-dt)
f.jumpCd=Math.max(0,f.jumpCd-dt)
if(f.air>0){
 f.vy-=23*dt;f.air=Math.max(0,f.air+f.vy*dt)
 if(f.dive&&d>1.45)f.pos.addScaledVector(v,dt*10)
 if(!f.air){ripple(f.pos,accent(f),f.dive?3:1);if(f.dive){burst(f.pos,accent(f));if(distance(f)<3.15&&a.air<.95)hurt(f,15,2);f.dive=false;f.cd=.28}}
}
f.guard=guard&&!f.air&&!f.cd&&!f.stun
if(f.guard&&!f.held)f.parry=.18
f.held=guard
f.en=training&&f===P?100:Math.min(100,f.en+dt*(f.rage?10:5))
f.root.rotation.y=f.spin?f.cd*9:Math.atan2(v.x,v.z)
if(f.hit>0){let old=f.hit;f.hit=Math.max(0,old-dt*3)
if(old>.54&&f.hit<=.54&&d<2.95&&Math.abs(f.air-a.air)<1.4){hurt(f,[8,10,7,8][f.id],f.combo%3===2?2:.47)}}
f.run=0
if(f.dash>0){f.pos.addScaledVector(f.dir,dt*(f.id===2?32:21));ripple(f.pos,accent(f),.64)}
else if(!f.stun&&!f.bind&&!f.spin&&!f.ult){f.run=Math.min(1,move.length());f.pos.addScaledVector(move.clone().clampLength(0,1),dt*[6.4,5.7,7.9,6][f.id]*(f.guard?.3:f.hit?.48:1))}
f.pos.addScaledVector(f.velocity,dt);f.velocity.multiplyScalar(Math.exp(-5*dt))
if(d<1.36&&!f.dash&&!a.dash)f.pos.addScaledVector(v,-(1.36-d)*.6)
f.pos.clampLength(0,12.7)
if(f.bind>0&&random()<.3)ripple(f.pos,'#9cf566',.75)
pose(f,t)}
function step(dt){
if(wait>0){pose(P,t);pose(E,t);wait-=dt;if(wait<=0)say('DÖVÜŞ!','#ffdc97',.6);return}
if(!training){time-=dt;ai-=dt}else{ai=10;side=0;E.block=false;time=90}
let x=jx+(keys.d?1:0)-(keys.a?1:0),z=jy+(keys.s?1:0)-(keys.w?1:0)
update(P,dt,new V(x*cos(yaw)+z*sin(yaw),0,-x*sin(yaw)+z*cos(yaw)),!!keys.k)
if(P.queued){
 let q=P.queued;q.ttl-=dt
 if(q.ttl<=0)P.queued=null
 else if(!P.cd&&!P.stun&&!P.guard&&!P.ult){P.queued=null;act(P,q.k)}
}else if(keys.j)act(P,'j')
let d=distance(E),v=direction(E)
if(ai<=0){if(level>0&&random()<.22)act(E,'h');if(level===2&&random()<.16)act(E,' ');ai=[.78,.48,.31][level]+random()*.28;side=random()-.5
E.block=random()<.14&&d<3
if(E.en>=100)act(E,'o')
else if(d<2.85)act(E,random()<.28?'i':'j')
else if(random()<.54)act(E,E.id===3&&random()<.44?'i':'u')
else if(d>6)act(E,'l')}
update(E,dt,training?new V():v.clone().multiplyScalar(d>2.25?[.47,.71,.92][level]:0).add(new V(v.z,0,-v.x).multiplyScalar(side)),E.block)
resolveEvents(dt)}
function resolveEvents(dt){
for(let i=events.length-1;i>=0;i--){let ev=events[i];ev.left-=dt;ev.fn(cl(1-ev.left/ev.d),dt,ev);if(ev.left<=0){ev.o.removeFromParent();events.splice(i,1)}}
if(P.hp<=0||E.hp<=0||time<=0)finish()}
