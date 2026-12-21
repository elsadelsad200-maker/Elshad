function blast(p,v){
 for(let i=0;i<4;i++){
 let o=mesh(scene,loop,'#edfcff',0,0,0)
 o.position.copy(p);o.quaternion.setFromUnitVectors(front,v)
 event(o,.3+i*.045,u=>{o.position.copy(p).addScaledVector(v,2*u);let r=.12+u*(1+i*.5);o.scale.set(r,r,1-u)})
 }
 ripple(p,'#d4ddeb',3);burst(p,'#cbd2dd',25);beep(107,.5,23)
}
function pressure(f,target,skill){
 beginMove(f,'Pressure',.53,(s,u,at,m)=>{
 if(m.done)return
 turn(f,target.pos.clone().sub(f.pos))
 const p=palm(f,target)
 if(at(.04)||at(.1))blastRing(p,facing(f))
 if(!at(.2))return
 m.done=true
 // Reservation only. Charge at contact, after the target had a chance to move.
 if(target.hp<=0||surface(p,target)>skill.range||f.en<skill.cost){
 if(f===P)say('Basınç menzil dışında');return}
 spend(f,'i');blast(p,facing(f))
 if(target.node)damageObject(target,50)
 else hurt(f,skill.damage,f.rage?6:4,true,'pressure')
 })
}
function blastRing(p,v){
 let o=mesh(scene,loop,'#ffffff',0,0,0);o.position.copy(p);o.quaternion.setFromUnitVectors(front,v)
 event(o,.13,u=>o.scale.set(.5-.42*u,.5-.42*u,1))
}
function chain(f,ultimate=false){
 const a=f.foe,start=f.pos.clone(),goal=a.pos.clone(),delta=goal.clone().sub(start),length=delta.length(),speed=f.rage?.8:1
 const duration=(ultimate?2:.74)*speed
 let caught=false,initial,anchor
 const m=beginMove(f,ultimate?'Ultimate':'Zincir',duration,(age,u,at,m)=>{
 const s=age/speed
 f.chain=Math.min(1,cl((s-.11)/.26),cl((.72-s)/.34))*length
 if(!caught&&s>=.11&&s<.41){
 const tip=start.clone().addScaledVector(m.dir,f.chain).setY(1.22+f.air)
 if(blockAt(tip,.22)){m.age=.41*speed;return}
 if(surface(tip,a)<.49&&!a.inv){
 caught=hurt(f,ultimate?4:8,0,ultimate)
 m.age=.4*speed
 if(caught){initial=a.pos.clone();a.stun=ultimate?1.18:.52;a.velocity.setScalar(0)}
 }}
 if(caught&&s<=.74){
 const end=f.pos.clone().addScaledVector(m.dir,1.5)
 a.pos.copy(initial).lerp(end,cl((s-.4)/.32));constrain(a.pos)
 f.chain=distance(f)*cl((.74-s)/.06)
 }
 if(!ultimate)return
 if(!caught&&s>.72){m.age=duration;f.inv=0;return}
 if(!caught)return
 for(let x of [.78,.93,1.08])if(at(x*speed)&&distance(f)<3){f.hit=1;hurt(f,4,0);a.stun=.39}
 if(at(1.22*speed))blastRing(palm(f,a),facing(f))
 if(at(1.39*speed)&&surface(palm(f,a),a)<=.66){
 blast(palm(f,a),m.dir);if(hurt(f,21,4,true,'pressure'))anchor=a.pos.clone()
 }
 if(anchor&&at(1.65*speed)){flames(a.pos);if(anchor.distanceTo(a.pos)<5)hurt(f,8,2)}
 },()=>{f.chain=0})
 f.cast=.5
}
function shield(f,skill){
 const a=f.foe,k=accent(f),g=group(scene)
 let next=.05,spent=0
 for(let r of [1.19,1.34,1.39])mesh(g,loop,r===1.34?'#e4ffff':k,0,0,0,r,r,.32)
 for(let i=0;i<28;i++){let t=i*pi/14;cube(g,i%2?'#48c6ff':'#b9f6ff',1.25*sin(t),1.25*cos(t),0,.035,.39,.035).rotation.z=-t+1.1+.35*sin(i*9)}
 f.shield=shieldRule.duration;f.guardHP=f.rage?155:90
 beginMove(f,'Shield',shieldRule.duration,(s,u,at,m)=>{
 f.shield=m.duration-s;g.position.copy(bodyPoint(f,1.3)).addScaledVector(m.dir,.86)
 g.rotation.set(0,f.root.rotation.y,s*11,'YXZ')
 if(!f.shield||s<next||spent>=shieldRule.cap||distance(f)>skill.range||!within(f,a.pos)||Math.abs(a.air-f.air)>1.25||a.inv)return
 next=s+shieldRule.interval;spent+=skill.damage
 hurt(f,skill.damage,.062,false,'contact')
 },()=>{g.removeFromParent();f.shield=0})
}
function natureCircle(f,skill){
 const g=group(scene),a=f.foe,center=a.pos.clone(),r=skill.range
 if(distance(f)>4.5)center.copy(f.pos).addScaledVector(direction(f),1.5)
 g.position.copy(center);f.spin=true
 for(let i=0;i<72;i++){
 let v=i*pi/36,o=cube(g,i%4?'#a2e4ff':'#ffffff',r*sin(v),1+.24*sin(v*2),r*cos(v),.31,.045,.07)
 o.rotation.y=v;o.visible=false}
 beginMove(f,'NatureCircle',.82,(s,u,at,m)=>{
 let progress=cl(s/.7)
 f.root.rotation.y=Math.atan2(m.dir.x,m.dir.z)+2*pi*progress
 g.children.forEach((o,i)=>o.visible=(i+1)<=progress*72)
 if(at(.77)){
 if(a.pos.distanceTo(center)<=r&&Math.abs(f.air-a.air)<1.45)hurt(f,skill.damage,3)
 for(let o of obstacles)if(o.pos.distanceTo(center)<=r)damageObject(o,50)
 ripple(center,'#efffff',4);beep(1400,.2,70)}
 },()=>{g.removeFromParent();f.spin=false})
}
function shoot(f,type,damage,range){
 const g=group(scene),v=direction(f),a=f.foe,k=accent(f),speed=type==='wolf'?17:type==='bolt'?25:type==='vine'&&f.rage?23:18
 const arc=type==='waterCut'||type==='fire',h=type==='vine'?.3:1.23
 g.position.copy(f.pos).setY(f.air);g.rotation.y=Math.atan2(v.x,v.z)
 if(type==='wolf')wolf(g)
 else if(type==='vine'){
 for(let i=0;i<13;i++){
 ball(g,i%2?k:0x415638,.12*sin(i),h+.14*cos(i),-i*.24,.11,.11,.24)
 mesh(g,cone,k,.12*sin(i),h+.12,-i*.24,.07,.4,.05).rotation.z=sin(i)
 }}
 else if(arc)for(let i=-14;i<=14;i++){
 let w=i*.088
 cube(g,i%3?k:type==='fire'?'#ffb24f':'#ffffff',1.42*sin(w),h+.37*sin(w),1.42*cos(w)-1,.18,.13,.11).rotation.y=w
 }
 else if(type==='kunai'){mesh(g,oct,steel,0,h,0,.12,.05,.45);rod(g,0x297934,0,h,-.5,.055,.42).rotation.x=pi/2}
 else{
 mesh(g,type==='bolt'?sphere:cone,k,0,h,0,.24,type==='bolt'?.24:1.1,.24).rotation.x=pi/2
 for(let i=0;i<7;i++)cube(g,i%2?'#ffffff':k,.18*cos(i),h+.18*sin(i),-.48,.027,.027,1.21)}
 let ev=event(g,range/speed,(u,dt,ev)=>{
 g.position.addScaledVector(v,dt*speed)
 if(type==='bolt'||type==='kunai')g.children.forEach(o=>o.rotation.z+=dt*14)
 if(type==='wolf')animateWolf(g,u*9)
 const p=g.position.clone();p.y+=h
 if(type==='waterCut')for(let other of events)if(['fire','vine'].includes(other.type)&&other.o.position.distanceTo(g.position)<1.8)other.left=0
 let wall=blockAt(p,.25)
 if(wall){if(arc||type==='wolf')damageObject(wall,damage);burst(g.position,k);ev.left=0;return}
 if(a.shadow&&a.shadow.pos.distanceTo(g.position)<1){removeClone(a);ev.left=0;return}
 if(surface(p,a)>(arc?(f.rage?1.45:1):type==='wolf'?1:.34)||a.inv)return
 if((a.shield&&within(a,v.clone().negate().add(a.pos)))||a.action?.name==='Tornado'&&type!=='wolf'){
 a.guardHP-=damage;if(a.guardHP<=0||type==='wolf')breakGuard(a)
 burst(a.pos,'#8ceaff');say('SAVUŞTURMA',accent(a))
 }else if(hurt(f,damage,type==='wolf'?4:.67)){
 if(type==='vine')a.bind=1.55
 if(type==='fire')a.burn=2
 if(type==='bolt')a.stun=.38
 }
 ev.left=0
 })
 ev.type=type
}
function removeClone(f){
 if(!f.shadow)return
 burst(f.shadow.pos,accent(f));f.shadow.trail.visible=false;f.shadow.base.visible=false;f.shadow=null
}
function summonClone(f,damage){
 removeClone(f)
 const c=f.copy??=model(3)
 reset(c);f.shadow=c;c.pos.copy(f.pos);c.run=1;c.foe=f.foe
 const a=f.foe,g=group(scene)
 event(g,1.8,(u,dt,ev)=>{
 if(f.shadow!==c){ev.left=0;return}
 let v=direction(c)
 if(u<.16)v.applyAxisAngle(up,.75)
 c.pos.addScaledVector(v,dt*(f.rage?16:12));constrain(c.pos);turn(c,v)
 c.hit=distance(c)<2.8?.6:0;c.sequence=2;pose(c,t)
 if(distance(c)<1.5&&a.air<.8){if(hurt(f,damage,0))a.stun=.55;ev.left=0}
 if(ev.left<=0)removeClone(f)
 })
}
function flames(p){
 let g=group(scene);g.position.copy(p)
 for(let i=0;i<14;i++)mesh(g,cone,i%2?'#ff4527':'#ffbd3e',1.7*sin(i),0,1.7*cos(i),.58,5,.58)
 event(g,.51,v=>g.scale.y=1.6*sin(v*pi))
}
function heal(f,n){
 const amount=Math.min(100-f.hp,n);f.hp+=amount
 if(amount>0)floatHit(f,-amount,false)
}
function ability(f,key,skill){
 const a=f.foe,id=f.id,k=accent(f),{damage,range}=skill
 if(key==='o'){ultimate(f,skill);return}
 if(key==='u'){
 if(id===1){chain(f);return}
 beginMove(f,'Cast',.43,(s,u,at)=>{if(at(.14))shoot(f,['water','','bolt','vine'][id],damage,range)});return}
 if(key==='i'){
 if(!id)natureCircle(f,skill)
 if(id===2)shield(f,skill)
 if(id===3){beginMove(f,'Cast',.43);summonClone(f,damage)}
 return}
 if(key==='h'){
 if(!id){
 f.bind=0;f.inv=.48;f.dir=direction(f).applyAxisAngle(up,pi/2);f.dash=.42
 beginMove(f,'Current',.56,(s,u,at)=>{for(let x of [.12,.22,.32])if(at(x))shoot(f,'water',damage,range)})
 }else if(id===3){
 f.healing=2
 beginMove(f,'Heal',2,(s,u,at)=>{if(at(.5)||at(1)||at(1.5)||at(2)){heal(f,damage/4*(f.rage?1.22:1));ripple(f.pos,k,1)}},()=>f.healing=0)
 }else{
 const p=a.pos.clone();if(id===1)f.bind=0
 ripple(p,k,range)
 beginMove(f,'Cast',.67,(s,u,at)=>{if(at(.49)){
 if(id===1)flames(p);else lightning(f,p)
 if(p.distanceTo(a.pos)<range&&hurt(f,damage,id===1?2:.3)&&id===2)a.stun=.65}})
 }return}
 if(key==='y'){
 if(id<2){f.bind=0;beginMove(f,'Cut',.49,(s,u,at)=>{f.hit=1-u;if(at(.2))shoot(f,id?'fire':'waterCut',damage,range)})}
 if(id===2)beginMove(f,'Conduction',.52,(s,u,at)=>{if(at(.21)&&distance(f)<=range&&!cover(f,a)){electric(bodyPoint(f),bodyPoint(a));hurt(f,damage,1)}})
 if(id===3)claw(f,damage,range*(f.rage?1.32:1))
 return}
 if(key==='n'){
 if(id===3){beginMove(f,'Cast',.32,(s,u,at)=>{if(at(.1))shoot(f,'kunai',damage,range)});return}
 if(!id)f.bind=0
 if(id===1)blast(f.pos,up);else ripple(f.pos,k,3)
 beginMove(f,'Rush',.48,(s,u,at,m)=>{
 if(u<.85){
 if(!id&&f.move?.length())m.dir.lerp(f.move,.032).normalize()
 f.pos.addScaledVector(m.dir,tick*range/.408);constrain(f.pos)
 if(Math.floor(s*60)%3===0)burst(f.pos,id===1?'#c4c8d1':k,4)
 }});return}
 if(key==='g'){
 if(id===1){
 f.bind=0
 beginMove(f,'Tornado',1.8,(s,u,at)=>{
 f.chain=2.55;f.root.rotation.y=s*18
 for(let x of [.2,.5,.8,1.1,1.4,1.7])if(at(x)){
 ripple(f.pos,k,range);if(distance(f)<range&&a.air<1.6)hurt(f,damage,.17)}
 });return}
 if(!id)shoot(f,'wolf',damage,range)
 beginMove(f,'Pursuit',id===2?1.1:.76,(s,u,at,m)=>{
 f.hit=1-u
 if(s<.49&&distance(f)>1.6){f.pos.addScaledVector(m.dir,range*tick/.49);constrain(f.pos)}
 for(let x of (id===2?[.46,.59,.71,.85,1]:[.51]))if(at(x)&&distance(f)<2.8&&Math.abs(f.air-a.air)<1.8){
 if(hurt(f,damage,x===1||id!==2?2:.1)&&id===2){
 if(x===.46){a.air=f.air=.01;a.vy=f.vy=6}
 if(x===1){a.vy=-10;lightning(f)}}
 }
 })
 }
}
function cover(f,a){
 const v=direction(f)
 for(let d=.4;d<distance(f);d+=.38)if(blockAt(bodyPoint(f).addScaledVector(v,d),.1))return true
 return false
}
function ultimate(f,{damage,range}){
 const a=f.foe,k=accent(f),id=f.id
 f.ult=2;f.inv=1.45;say(data[id][7].toLocaleUpperCase('tr'),k,1.3);ripple(f.pos,k,4);beep(130,.6,900)
 if(id===1){chain(f,true);return}
 const g=group(scene),target=a.pos.clone(),origin=f.pos.clone()
 let caught=false,spirit,ballCharge
 if(!id){
 spirit=group(g);wolf(spirit);spirit.scale.setScalar(1.65)
 spirit.position.copy(f.pos).addScaledVector(direction(f),-2.6);spirit.rotation.y=Math.atan2(direction(f).x,direction(f).z)
 ballCharge=ball(spirit,'#baf6ff',0,1.32,2.3,.01)
 }
 if(id===3)for(let i=0;i<13;i++)rod(g,i%2?k:ink,target.x+sin(i)*1.35,0,target.z+cos(i)*1.35,.11,.01,.11)
 beginMove(f,'Ultimate',2,(s,u,at,m)=>{
 f.ult=2-s
 if(!id){
 spirit.visible=s>.32;animateWolf(spirit,s);ballCharge.scale.setScalar(cl((s-.45)*.93)*cl((1.33-s)*8))
 if(at(1.18)){heal(f,10);blast(bodyPoint(f),m.dir)}
 if(s>=1.18){
 let d=(s-1.18)*36
 if(!m.done){
 let p=origin.clone().addScaledVector(m.dir,d)
 if(blockAt(p,.3))m.done=true
 if(!m.done&&p.distanceTo(a.pos)<2.15&&a.air<2.4){hurt(f,damage,5,true);m.done=true}
 for(let i=0;i<5;i++){
 let o=ball(g,i?'#419eff':'#e4ffff',p.x+.87*sin(i*4+s*23),1.28+.68*cos(i*4+s*23),p.z,.48,.49,1.28)
 o.rotation.y=spirit.rotation.y}
 burst(p,'#a8eaff',4)
 }}
 }else if(id===2){
 if(s>.28&&s<1.58&&target.distanceTo(origin)<range){
 let end=target.clone().add(new V(sin(s*10)*1.9,0,cos(s*10)*1.9))
 let old=bodyPoint(f)
 f.pos.add(end.sub(f.pos).clampLength(0,28*tick));constrain(f.pos)
 for(let i=0;i<7;i++)if(at(.52+i*.16)){electric(old,bodyPoint(a));if(distance(f)<3.3)hurt(f,3,0)}
 }
 if(at(1.56)){f.air=.01;f.vy=8}
 if(at(1.81)){lightning(f,target);if(target.distanceTo(a.pos)<3.3)hurt(f,damage,3)}
 }else{
 g.children.forEach(o=>o.scale.y=cl((s-.2)*4)*3*cl((1.6-s)*4))
 if(at(.53)&&distance(f)<range&&a.pos.distanceTo(target)<1.86&&a.air<1){
 caught=hurt(f,5,0);if(caught){a.bind=1.38;summonClone(f,6)}}
 if(caught){
 if(at(1.17)){a.air=.01;a.vy=6;hurt(f,5,0);f.pos.lerp(target,.72);constrain(f.pos)}
 if(s>1.18)drawClaw(g,f,a,s)
 if(at(1.73)&&distance(f)<5){hurt(f,damage,3,true);heal(f,8);burst(a.pos,k,30)}
 }}
 },()=>g.removeFromParent())
}
function drawClaw(g,f,a,s){
 if(!g.userData.hand){
 const hand=g.userData.hand=group(g)
 ball(hand,ink,0,0,0,.62,.57,.78)
 for(let i=-2;i<=2;i++){
 const digit=group(hand,i*.28,.24-.09*i*i,.45)
 digit.rotation.z=-i*.24
 rod(digit,ink,0,0,.41,.13,.92,.13).rotation.x=pi/2
 mesh(digit,cone,ink,0,-.17,.99,.135,.68,.13).rotation.x=2.36
 cube(digit,'#92ff61',0,.12,.43,.033,.031,.84)
 }
 g.userData.arm=rod(g,ink,0,0,0)
 }
 const hand=g.userData.hand
 const from=bodyPoint(f,1.44)
 hand.position.copy(from).lerp(bodyPoint(a),cl(s))
 hand.rotation.y=f.root.rotation.y
 seg(g.userData.arm,from,hand.position,.27)
}
function claw(f,damage,range){
 let g=group(scene),a=f.foe,caught=false
 beginMove(f,'Claw',.85,(s,u,at)=>{
 drawClaw(g,f,a,Math.min(cl(s/.34),range/Math.max(.01,distance(f)),cl((.85-s)/.25)))
 if(at(.34)&&distance(f)<range&&a.air<1.7&&!cover(f,a))caught=hurt(f,damage,0)
 if(caught&&s<.64){a.stun=.28;if(distance(f)>1.6)a.pos.addScaledVector(direction(f),-.25);constrain(a.pos)}
 },()=>g.removeFromParent())
}
