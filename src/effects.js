function wolf(g){
let k=0xbbc6de,head=group(g,0,1.35,1);ball(g,k,0,1,0,.64,.68,1.5);ball(head,k,0,0,0,.63,.64,.75);ball(head,0xe7ebf5,0,-.16,.57,.38,.29,.62);ball(head,ink,0,-.08,1.1,.19,.14,.12)
for(let s of [-1,1]){mesh(head,cone,k,.4*s,.52,0,.26,.8,.24).rotation.z=-s*.35;ball(head,'#21baff',s*.34,.09,.59,.17,.08,.09).rotation.z=s*.38;for(let z of [-1,1])ball(g,k,.44*s,.52,z*.85,.19,.57,.23).rotation.x=z*.7}
for(let i=0;i<16;i++)mesh(g,cone,i%2?k:0x7386a4,.6*sin(i*2.4),1.15+.54*cos(i*2.4),.4,.25,1,.25).rotation.x=-1.15}
function lightning(f,pos=f.foe.pos){
let a=f.foe,g=group(scene);g.position.copy(pos);for(let j=0;j<3;j++){let p=new V();for(let i=1;i<13;i++){let b=new V(random()*1.5-.75,i*.9,random()*1.5-.75);seg(rod(g,j?'#67ceff':'#ffffff',0,0,0),p,b,j?.065:.13);p=b}}
event(g,.36,u=>g.scale.set(1-u,1,1-u));ripple(pos,accent(f),4)}
function ripple(pos,k,r=2){let o=circle(scene,1,k);o.position.copy(pos);o.position.y=.06;event(o,.38,(u)=>{o.scale.set(.2+r*u,.2+r*u,.55*(1-u))})}
function burst(pos,k,n=12){let g=group(scene);g.position.copy(pos);g.position.y+=1
for(let i=0;i<n;i++){let o=mesh(g,cone,i%3?k:'#fff8d6',0,0,0,.045,.33,.045);o.userData.v=new V(random()-.5,random()-.4,random()-.5).normalize();o.quaternion.setFromUnitVectors(new V(0,1,0),o.userData.v)}
event(g,.32,u=>g.children.forEach(o=>{o.position.copy(o.userData.v).multiplyScalar(u*1.8);o.scale.set(.05*(1-u),.4*(1-u),.05*(1-u))}))}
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
 g.children[1].rotation.x=-.2+.19*sin(phase*4)
 for(let i of [2,3,4,5])g.children[i].rotation.x=sin(phase*5+i*pi)*.73
}
