function wolf(g){
let k=0xbbc6de,head=group(g,0,1.35,1);ball(g,k,0,1,0,.64,.68,1.5);ball(head,k,0,0,0,.63,.64,.75);ball(head,0xe7ebf5,0,-.16,.57,.38,.29,.62);ball(head,ink,0,-.08,1.1,.19,.14,.12)
for(let s of [-1,1]){mesh(head,cone,k,.4*s,.52,0,.26,.8,.24).rotation.z=-s*.35;ball(head,'#21baff',s*.34,.09,.59,.17,.08,.09).rotation.z=s*.38;for(let z of [-1,1])ball(g,k,.44*s,.52,z*.85,.19,.57,.23).rotation.x=z*.7}
for(let i=0;i<16;i++)mesh(g,cone,i%2?0xf1f6ff:0x7386a4,.6*sin(i*2.4),1.15+.54*cos(i*2.4),.4,.25,1,.25).rotation.x=-1.15
 const tail=g.userData.tail=group(g,0,1,-.96)
 ball(tail,k,0,.07,-.72,.25,.26,.9)
 mesh(tail,cone,0xe8f4ff,0,0,-1.53,.22,.68,.23).rotation.x=-1.32
 for(let i=2;i<=5;i++){
 const paw=g.children[i]
 for(let j=-1;j<=1;j++)mesh(paw,cone,'#7adfff',j*.46,-.87,.66,.19,.55,.26).rotation.x=1.65
 }
 const jaw=g.userData.jaw=group(head,0,-.3,.54)
 ball(jaw,0xe4ecff,0,-.08,.13,.29,.12,.46)
 for(let side of [-1,1])mesh(head,cone,0xffffff,side*.21,-.35,.91,.057,.22,.057).rotation.x=pi
}
function lightning(f,pos=f.foe.pos){
let a=f.foe,g=group(scene);g.position.copy(pos);for(let j=0;j<3;j++){let p=new V();for(let i=1;i<13;i++){let b=new V(random()*1.5-.75,i*.9,random()*1.5-.75);seg(rod(g,j?'#67ceff':'#ffffff',0,0,0),p,b,j?.065:.13);p=b}}
event(g,.36,u=>g.scale.set(1-u,1,1-u));ripple(pos,accent(f),4)}
function ripple(pos,k,r=2){let o=circle(scene,1,k);o.position.copy(pos);o.position.y=.06;event(o,.38,(u)=>{o.scale.set(.2+r*u,.2+r*u,.55*(1-u))})}

const shards=new T.InstancedMesh(cone,new T.MeshBasicMaterial(),240)
const pool=Array.from({length:240},()=>({p:new V(),v:new V(),color:new T.Color(),life:0}))
let cursor=0
shards.count=0;shards.frustumCulled=false;scene.add(shards)
function burst(pos,k,n=12){
 const count=Math.round(n*options.particles*(options.reduced?.42:1))
 for(let i=0;i<count;i++){
 const b=pool[cursor++%pool.length]
 b.p.copy(pos);b.p.y+=.96
 b.v.set(random()-.5,random()-.34,random()-.5).normalize().multiplyScalar(3+random()*4)
 b.life=.28+.14*random();b.color.set(i%3?k:'#ffefbd')
 }
}
function particles(dt){
 let count=0
 for(const b of pool){
 if(b.life<=0)continue
 b.life-=dt;b.v.y-=dt*13;b.p.addScaledVector(b.v,dt)
 dummy.position.copy(b.p);dummy.scale.set(.039,b.life,.039);dummy.lookAt(b.p.x+b.v.x,b.p.y+b.v.y,b.p.z+b.v.z)
 dummy.rotateX(pi/2)
 dummy.updateMatrix();shards.setMatrixAt(count,dummy.matrix);shards.setColorAt(count++,b.color)
 }
 shards.count=count;shards.instanceMatrix.needsUpdate=true
 if(shards.instanceColor)shards.instanceColor.needsUpdate=true
}
function floatHit(f,n,block){if(!options.numbers)return;
let el=document.createElement('div');el.className='float';$('hud').appendChild(el);el.textContent=n<0?"+"+Math.round(-n):block?'BLOK':'−'+Math.round(n);el.style.color=n<0?"#72ff97":block?'#a8dfff':f===P?'#ff9a96':'#ffe59b'
let v=f.pos.clone().setY(2.6+f.air).project(camera);el.style.left=cl(50+v.x*50,8,90)+'%';el.style.top=cl(50-v.y*50,24,70)+'%';setTimeout(()=>el.remove(),700)}
function electric(from,to){
 let g=group(scene),prev=from
 for(let i=1;i<=16;i++){
 const p=from.clone().lerp(to,i/16)
 if(i<16)p.add(new V(random()-.5,random()-.5,random()-.5).multiplyScalar(.53))
 seg(rod(g,'#b9f6ff',0,0,0),prev,p,.055)
 if(i%3===0)seg(rod(g,'#48c6ff',0,0,0),p,p.clone().add(new V(random()-.5,.6,random()-.5)),.026)
 prev=p
 }
 event(g,.19,()=>{})
}
function animateWolf(g,phase){
 g.userData.tail.rotation.y=sin(phase*3)*.63;g.userData.jaw.rotation.x=.22+.2*sin(phase*4);g.children[1].rotation.x=-.2+.19*sin(phase*4)
 for(let i of [2,3,4,5])g.children[i].rotation.x=sin(phase*5+i*pi)*.73
}

// The companion has its own world position and returns after a short flanking rush.
function updateSpirit(f,dt){
 if(f.id!==0)return
 if(!f.rage){if(f.spirit)f.spirit.visible=false;return}
 if(!f.spirit){
 f.spirit=group(scene);wolf(f.spirit);f.spirit.scale.setScalar(.76)
 }
 const g=f.spirit
 const forward=direction(f),side=new V(forward.z,0,-forward.x)
 const target=f.pos.clone().addScaledVector(side,1.55).addScaledVector(forward,-1.55)
 if(!g.visible){g.position.copy(target);g.visible=true}
 const age=8-f.rage
 if(f.rage<=5&&!f.spiritHeal){heal(f,6);f.spiritHeal=true}
 if(age<.6){g.scale.setScalar(.3+age*.76);g.children[1].rotation.x=-.65;return}
 if(age>1&&age<2.35||age>5&&age<6.35){
 target.copy(f.foe.pos).addScaledVector(side,.42)
 if(f.spiritCD<=0&&g.position.distanceTo(f.foe.pos)<1.58){
 hurt(f,4,.2);f.spiritCD=2
 }
 }
 f.spiritCD-=dt
 const v=target.sub(g.position)
 if(v.lengthSq()>.18)g.rotation.y=Math.atan2(v.x,v.z)
 g.position.add(v.clampLength(0,dt*12));constrain(g.position)
 animateWolf(g,age*3)
}
