function ripple(pos,k,r=2){let o=circle(scene,1,k);o.position.copy(pos);o.position.y=.06;event(o,.38,(u)=>{o.scale.set(.2+r*u,.2+r*u,.55*(1-u))})}
function burst(pos,k,n=12){let g=group(scene);g.position.copy(pos);g.position.y+=1
for(let i=0;i<n;i++){let o=mesh(g,cone,i%3?k:'#fff8d6',0,0,0,.045,.33,.045);o.userData.v=new V(random()-.5,random()-.4,random()-.5).normalize();o.quaternion.setFromUnitVectors(new V(0,1,0),o.userData.v)}
event(g,.32,u=>g.children.forEach(o=>{o.position.copy(o.userData.v).multiplyScalar(u*1.8);o.scale.set(.05*(1-u),.4*(1-u),.05*(1-u))}))}
function hurt(f,n,force=1,pierce=false){
let a=f.foe;if(a.inv>0||a.hp<=0)return false
if(a.parry>0&&a.guard&&!pierce){a.parry=0;a.inv=.31;a.en=cl(a.en+14,0,100);f.stun=.63;f.spin=false;f.hit=0;burst(a.pos,'#fff399',28);ripple(a.pos,'#ffe393',2.7);say('TAM SAVUNMA','#ffef8a');beep(1040,.3,520);return false}
if(gameType===3)n*=f===P?1+.12*power:(1+.14*streak)*Math.pow(.9,armor)
if(f.rage>0)n*=1.2
let block=(a.guard||a.shield>0)&&!pierce,k=block?'#f6e7ac':accent(f)
if(block)n*=.15
else{a.stun=.21;a.hit=0;a.spin=false;f.combo=f.window>0?f.combo+1:1;f.window=.86;if(f.combo>=2&&f===P)say(f.combo+' VURUŞ',k,.5)}
if(f===P){peak=Math.max(peak,f.combo);total+=Math.min(n,a.hp)}
a.velocity.copy(direction(f)).multiplyScalar(force*(block?1:5));a.hp=Math.max(0,a.hp-n);floatHit(a,n,block)
if(!training&&a.hp<=32&&a.hp>0&&!a.awoken){a.awoken=true;a.rage=8;a.en=Math.min(100,a.en+25);ripple(a.pos,accent(a),4);say(data[a.id][0].toUpperCase()+' · UYANIŞ',accent(a),1.3)}a.en=Math.min(100,a.en+n*.9);f.en=Math.min(100,f.en+(block?2:7));shake=block?.04:.15;burst(a.pos,k);beep(block?630:170,.14,40);return !block}
function floatHit(f,n,block){
let el=document.createElement('div');el.className='float';$('hud').appendChild(el);el.textContent=block?'BLOK':'−'+Math.round(n);el.style.color=block?'#a8dfff':f===P?'#ff9a96':'#ffe59b'
let v=f.pos.clone().setY(2.6+f.air).project(camera);el.style.left=cl(50+v.x*50,8,90)+'%';el.style.top=cl(50-v.y*50,24,70)+'%';setTimeout(()=>el.remove(),700)}
function wolf(g){
let k=0xbbc6de,head=group(g,0,1.35,1);ball(g,k,0,1,0,.64,.68,1.5);ball(head,k,0,0,0,.63,.64,.75);ball(head,0xe7ebf5,0,-.16,.57,.38,.29,.62);ball(head,ink,0,-.08,1.1,.19,.14,.12)
for(let s of [-1,1]){mesh(head,cone,k,.4*s,.52,0,.26,.8,.24).rotation.z=-s*.35;ball(head,'#21baff',s*.34,.09,.59,.17,.08,.09).rotation.z=s*.38;for(let z of [-1,1])ball(g,k,.44*s,.52,z*.85,.19,.57,.23).rotation.x=z*.7}
for(let i=0;i<16;i++)mesh(g,cone,i%2?k:0x7386a4,.6*sin(i*2.4),1.15+.54*cos(i*2.4),.4,.25,1,.25).rotation.x=-1.15}
function shoot(f,type){
let g=group(scene),v=direction(f),a=f.foe,k=accent(f),speed=type==='wolf'?15:type==='bolt'?23:16,origin=f.pos.clone()
g.position.copy(origin);g.rotation.y=Math.atan2(v.x,v.z)
if(type==='wolf')wolf(g)
else if(type==='vine'){for(let i=0;i<13;i++)ball(g,i%2?k:0x528338,.12*sin(i),.3+.14*cos(i),-i*.24,.11,.11,.24)}
else{ball(g,k,0,1.25,0,.33,.33,.59);ball(g,'#ffffff',0,1.31,.25,.22,.22,.45);for(let i=0;i<6;i++)cube(g,k,.29*cos(i),1.25+.29*sin(i),-.65,.035,.035,1.5)}
event(g,1.7,(u,dt,ev)=>{g.position.addScaledVector(v,dt*speed);if(type==='bolt')g.rotateZ(dt*11)
if(a.air<(type==='vine'?.48:type==='wolf'?2.4:1.45)&&g.position.distanceTo(a.pos)<(type==='wolf'?1.75:1)&&a.inv<=0){
if(a.shield>0){burst(a.pos,'#8ceaff');say('SAVUŞTURMA',accent(a))}
else if(hurt(f,type==='wolf'?34:type==='vine'?6:13,type==='wolf'?4:1)&&type==='vine')a.bind=1.55
ev.left=0}})}
function chain(f,ulti=false){
let g=group(scene),a=f.foe,d=distance(f),target=a.pos.clone(),caught=false,once=false
event(g,.58,u=>{f.chain=(caught?distance(f):d*Math.min(1,u*2.1))*Math.min(1,(1-u)*6)
if(u>=.47&&!once){once=true;if(a.air<1.35&&a.pos.distanceTo(target)<2.3&&d<13&&hurt(f,ulti?4:8,0,ulti)){caught=true;a.stun=.58}}
if(caught)a.pos.copy(f.pos).lerp(target,Math.max(1.55/Math.max(1.55,d),1-2*(u-.47)))
if(u>.96)f.chain=0})}
function lightning(f){
let a=f.foe,g=group(scene);g.position.copy(a.pos);for(let j=0;j<3;j++){let p=new V();for(let i=1;i<13;i++){let b=new V(random()*1.5-.75,i*.9,random()*1.5-.75);seg(rod(g,j?'#67ceff':'#ffffff',0,0,0),p,b,j?.065:.13);p=b}}
event(g,.36,u=>g.scale.set(1-u,1,1-u));ripple(a.pos,accent(f),4)}
function ulti(f){
let a=f.foe,k=accent(f);f.ult=1.35;f.inv=1.15;f.cd=1.45;f.en=0;say(data[f.id][7].toLocaleUpperCase('tr'),k,1.3);ripple(f.pos,k,4);beep(130,.6,900)
let g=group(scene),last=-1
if(f.id===1)chain(f,true)
if(f.id===3){ball(g,ink,0,0,0,.8,.65,.8);for(let i=-2;i<=2;i++){mesh(g,cone,ink,i*.33,.12,1,.22,1.75,.2).rotation.x=1.35;ball(g,k,i*.33,.29,1,.06,.06,.7)}}
event(g,1.3,(u,dt,ev)=>{
if(f.id===2){let i=Math.min(7,Math.floor(u*8));if(i!==last){last=i;if(i<7){let end=a.pos.clone().add(new V(sin(i*3)*1.8,0,cos(i*3)*1.8));let beam=rod(scene,k,0,0,0);seg(beam,f.pos.clone().setY(1),end.clone().setY(1),.1);event(beam,.1,()=>{});f.pos.copy(end);hurt(f,3,0)}else{lightning(f);hurt(f,15,3)}}return}
if(f.id===3){g.position.copy(f.pos).lerp(a.pos,Math.min(1,u*1.6));g.position.y=1;g.rotation.y=Math.atan2(direction(f).x,direction(f).z)}
if(last<0&&u>.56){last=1
if(f.id===0){shoot(f,'wolf');f.hp=Math.min(100,f.hp+10)}
if(f.id===1){for(let i=0;i<16;i++){let flame=mesh(scene,cone,i%2?k:'#ffb53a',f.pos.x+2.7*sin(i*pi/8),0,f.pos.z+2.7*cos(i*pi/8),.6,5,.6);event(flame,.51,v=>flame.scale.y=8*sin(v*pi))}if(distance(f)<4)hurt(f,34,4,true)}
if(f.id===3&&distance(f)<16&&hurt(f,32,3,true))f.hp=Math.min(100,f.hp+8)
}})}
function act(f,key){
if(key===' '){
if(wait>0||mode!=='fight'||f.air||f.jumpCd||f.stun||f.bind||f.ult||f.spin||f.chain||f.dash)return
f.vy=9.6;f.air=.01;f.jumpCd=.94;f.guard=false;ripple(f.pos,accent(f),1.15);beep(200,.22,780);return}
if(wait>0||mode!=='fight'||f.stun>0||f.cd>0||f.guard||f.ult>0)return
let a=f.foe,d=distance(f),k=accent(f),id=f.id
if(key==='h'){
if(f.special>0||f.en<25){if(f===P)say(f.special?'Teknik hazırlanıyor':'25 enerji gerek');return}
if(id===3&&f.hp>=100){if(f===P)say('Canın zaten dolu');return}
f.en-=25;f.special=5;f.cd=.52;f.cast=.44;beep(280,.35,760)
if(id===0){f.bind=0;f.inv=.54;f.dir=direction(f).applyAxisAngle(new V(0,1,0),pi/2);f.dash=.44;for(let j=-1;j<=1;j++){let g=group(scene);event(g,.12+j*.08+.1,(u,dt,ev)=>{if(ev.left<=0)shoot(f,'water')})}}
if(id===1){let g=group(scene);g.position.copy(a.pos);let ring=circle(g,2.4,k);ring.position.y=.1
for(let i=0;i<9;i++)mesh(g,cone,i%2?k:'#ff9c36',1.5*sin(i*.698),0,1.5*cos(i*.698),.69,1,.69)
let fired=false;event(g,1.16,u=>{g.children.slice(1).forEach(o=>o.scale.y=u<.5?.16:6*sin((u-.5)*pi*2));if(u>=.5&&!fired){fired=true;if(a.pos.distanceTo(g.position)<2.6)hurt(f,20,2)}})}
if(id===2){let g=group(scene);g.position.copy(a.pos);circle(g,1.8,k);event(g,.44,(u,dt,ev)=>{if(ev.left<=0){if(g.position.distanceTo(a.pos)<1.85){lightning(f);hurt(f,18,.3);if(!a.guard&&!a.inv&&!a.shield)a.stun=.65}else ripple(g.position,k,2)}})}
if(id===3){let g=group(scene);let hp=f.hp;event(g,2,(u,dt,ev)=>{if(f.stun){ev.left=0;return}f.hp=Math.min(100,hp+u*22);if(random()<.2)ripple(f.pos,k,.9)});say('YENİLENME',k)}
return}

if(key==='j'&&f.air>.12){if(!f.dive){f.dive=true;f.vy=-6;f.cd=.54;beep(420,.21,50)}return}
if(key==='j'){
let arc=group(scene);arc.position.copy(f.pos);arc.position.y=1.32;arc.rotation.y=Math.atan2(direction(f).x,direction(f).z)
for(let i=0;i<16;i++){let w=i*.12-.9;cube(arc,i%4?k:'#fff6da',1.95*sin(w),.25*sin(w*2),1.95*cos(w),.25,.045,.045).rotation.y=w}
event(arc,.27,u=>arc.children.forEach((o,i)=>o.visible=u>i/24&&u<i/24+.33))
f.hit=1;f.cd=.37;beep(330,.08);return}
if(key==='l'){if(f.bind>0||f.en<8)return;f.dash=.17;f.inv=.2;f.cd=.34;f.en-=8;f.dir=f.move?.length()>.15?f.move.clone().normalize():direction(f);beep(180,.15,650);return}
if(key==='o'){if(f.en>=99.99)ulti(f);else if(f===P)say('Ulti için 100 enerji gerek');return}
let first=key==='u',cost=first?20:30
if(f[key]>0||f.en<cost){if(f===P)say(f[key]>0?'Teknik hazırlanıyor':'Enerji yetersiz');return}
if(id===1&&first&&d>13){if(f===P)say('Zincir menzili 13 m');return}
if(id===1&&!first&&(d>2.25||Math.abs(a.air-f.air)>1.1)){if(f===P)say('Basınç için yaklaş','#ffbb94');return}
f.en-=cost;f[key]=first?2.1:4;f.cast=.45;f.cd=.43;beep(360,.23,870)
if(first){if(id===1){chain(f);f.cd=.58}else shoot(f,['water','','bolt','vine'][id]);return}
if(id===0){let g=group(scene);g.position.copy(f.pos);f.spin=true;f.cd=.74
for(let i=0;i<42;i++){let v=i*pi/21;cube(g,i%3?'#8edfff':'#ffffff',3.2*sin(v),1+.24*sin(v*2),3.2*cos(v),.51,.057,.07).rotation.y=v}
event(g,.7,(u,dt,ev)=>{if(!f.spin){ev.left=0;return}g.children.forEach((o,i)=>o.visible=i<=u*42);if(ev.left<=0){if(d<5&&a.pos.distanceTo(g.position)<3.5)hurt(f,24,3);f.spin=false}})}
if(id===1){let blast=ball(scene,'#fff6e1',a.pos.x,1+a.air,a.pos.z,.1);event(blast,.24,u=>blast.scale.setScalar(.8*sin(pi*u)));for(let i=0;i<3;i++){let wave=circle(scene,1,'#fff1ce');wave.position.copy(a.pos).setY(1);wave.quaternion.setFromUnitVectors(new V(0,0,1),direction(f));event(wave,.36,u=>{let r=.2+u*(i+1);wave.scale.set(r,r,1-u)})}beep(90,.45,23);ripple(a.pos,'#ffe3c9',3);burst(a.pos,'#fff7ee',28);hurt(f,23,4,true)}
if(id===2){f.shield=2;let q=circle(scene,1.2,k);q.rotation.x=0;event(q,2,u=>{q.position.copy(f.pos).addScaledVector(direction(f),.8);q.position.y=1.25;q.rotation.y=f.root.rotation.y})}
if(id===3){clone.base.visible=true;clone.pos.copy(f.pos);clone.run=1;clone.hit=0;let g=group(scene)
event(g,1.45,(u,dt,ev)=>{let v=a.pos.clone().sub(clone.pos);clone.pos.addScaledVector(v.clone().normalize(),dt*13);clone.root.rotation.y=Math.atan2(v.x,v.z);pose(clone,t);if(v.length()<1.5&&a.air<.8){if(hurt(f,14,0))a.stun=.65;ev.left=0}if(ev.left<=0){burst(clone.pos,k);clone.base.visible=false}})}
}
