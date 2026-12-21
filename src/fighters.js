function model(id){
let base=group(scene),root=group(base),body=group(root,0,1,0),head=group(body,0,.9,0),[, ,a,k,h]=data[id],legs=[],arms=[],tails=[]
ball(base,0x151932,0,.015,0,.61,.014,.35)
ball(body,k,0,.37,0,.38,.51,.24);rod(body,ink,0,.04,0,.305,.115,.25);cube(body,steel,0,.04,.26,.16,.09,.03)
rod(body,k,0,.72,0,.335,.19,.3);rod(body,id===3?0xb39d62:a,0,.81,0,.34,.025,.31)
cube(body,a,0,.45,-.243,.042,.38,.025).rotation.z=.6
cube(body,a,.075,.45,-.243,.042,.38,.025).rotation.z=-.6
ball(head,skin,0,.115,0,.265,.31,.245);ball(head,h,0,.245,-.035,.32,.31,.31)
for(let i=0;i<23;i++){
let t=i*2.4,y=i<13?.33:.45;
let spike=mesh(head,cone,h,.215*sin(t),y,.21*cos(t),.12,.36+.14*sin(i*3.1+id),.115);spike.rotation.order='YXZ';spike.rotation.y=t;spike.rotation.x=i<13?2.17:.82;spike.rotation.z=.37
}
for(let s of [-1,1]){
let eye=cube(head,0xfff5ec,.113*s,.107,.222,.116,.054,.032);eye.rotation.z=s*.21
cube(head,id===1?'#ff1414':a,.104*s,.106,.245,.044,.055,.018)
cube(head,ink,.113*s,.148,.242,.145,.022,.02).rotation.z=s*.26
let leg=group(root,s*.17,1,0),knee=group(leg,0,-.47,.035);legs.push([leg,knee])
ball(leg,ink,0,-.23,0,.178,.33,.175);rod(knee,0x181c32,0,-.22,0,.118,.43,.12)
cube(knee,id===3?0x36492c:k,0,-.43,.055,.249,.17,.386)
cube(knee,steel,0,-.49,.055,.25,.04,.39)
let arm=group(body,.36*s,.62,0),fore=group(arm,0,-.365,0);arms.push([arm,fore])
ball(arm,k,0,-.14,0,.165,.263,.16);rod(fore,id===2?0xe4ecff:skin,0,-.145,0,.096,.29,.095);ball(fore,ink,0,-.326,0,.108,.13,.11)
let flap=group(body,s*.16,.14,-.18);tails.push(flap);cube(flap,k,0,-.36,0,.335,id===2?.35:.8,.062).rotation.z=s*.18
}
let weapon=group(arms[1][1],0,-.325,0)
if(id===2){rod(weapon,steel,0,0,0,.041,2.95,.041);for(let s of [-1,1])rod(weapon,a,0,s*1.38,0,.053,.17,.053)}
else{
rod(weapon,ink,0,0,0,.046,.48,.046);rod(weapon,0xbc9259,0,.19,0,.12,.042,.12)
cube(weapon,id===1?0xbb0e19:id===3?ink:steel,0,.93,0,.067,1.48,.042)
cube(weapon,id===1?'#ff4536':id===3?a:'#effaff',.035,.93,0,.012,1.48,.041)
mesh(weapon,cone,id===1?0xdc2633:steel,0,1.735,0,.046,.15,.03)}
let hook=group(root),links=[]
if(id===1){
rod(hook,0x342232,0,0,0,.052,.85,.052)
let shape=new T.Shape();shape.moveTo(-.05,.33);shape.bezierCurveTo(.1,.65,.64,.58,.77,-.05);shape.quadraticCurveTo(.47,.33,-.05,.26)
mesh(hook,new T.ExtrudeGeometry(shape,{depth:.055,bevelThickness:.012,bevelSize:.015,bevelSegments:1}),0xd3d8e2,0,0,0)
for(let i=0;i<20;i++)links.push(mesh(root,new T.TorusGeometry(.048,.014,4,8),steel,0,0,0,1,1.65,1))
}
let aura=group(root)
for(let i=0;i<12;i++){let ang=i*pi/6;let o=mesh(aura,cone,a,.58*sin(ang),0,.55*cos(ang),.042,.46,.042);o.rotation.z=.28*sin(ang);o.rotation.x=.28*cos(ang)}
return {base,aura,root,body,head,arms,legs,tails,weapon,hook,links,id,pos:base.position}}
let heroes=data.map((_,i)=>model(i)),clone=model(3);clone.base.visible=false
function pose(f,t,menu=false){
f.root.position.y=f.air||0
let run=f.run||0,swing=sin(t*14)*run,h=f.hit||0,sw=sin(h*pi),d=f.dash>0
f.aura.visible=f.rage>0||f.ult>0||d||f.en>=100||f.id===1||f.cast>0
f.aura.children.forEach((o,i)=>{let v=(i*.415+t*1.24)%1;o.position.y=.2+v*1.9;o.scale.y=(f.ult>0||f.rage>0?1.35:f.cast>0?.68:.28)*sin(v*pi);o.scale.x=o.scale.z=.032*sin(v*pi)})
f.body.rotation.x=d?.65:f.stun>0?-.35:run*.26;f.body.rotation.y=sw*1.1-.23
f.body.position.y=1+sin(t*3)*.016+Math.abs(swing)*.063
for(let i=0;i<2;i++){
let s=i?1:-1,[leg,knee]=f.legs[i],[arm,fore]=f.arms[i]
leg.rotation.x=-.15+s*swing*.83;leg.rotation.z=s*.16;knee.rotation.x=.25+Math.max(0,-s*swing)*.84
arm.rotation.z=s*(.29+sw*.45);arm.rotation.x=f.guard?-1.35:i?-sw*1.7+swing*.5:f.cast>0?-1.57:-swing*.65
fore.rotation.x=f.guard?-1.04:-.28;f.tails[i].rotation.x=.39+run*.65+.1*sin(t*5+i)}
f.weapon.rotation.y=0;f.weapon.rotation.x=f.shield>0?pi/2:1.92+sw*.8;f.weapon.rotation.z=f.shield>0?t*22:-.57+sw*1.8
if(f.air>0){f.legs[0][0].rotation.x=-1.1;f.legs[0][1].rotation.x=1.6;f.legs[1][0].rotation.x=f.dive?-1.17:.32;f.body.rotation.x=f.dive?.57:-.19;f.arms[1][0].rotation.x=f.dive?-1.42:-2.6}
if(f.shield>0){f.weapon.rotation.set(0,0,t*22);f.arms[1][0].rotation.x=-1.5}
if(f.id===1){
let z=f.chain||0;f.hook.position.set(-.62,1.02,.32+z);f.hook.rotation.z=z?t*19:.3
f.links.forEach((o,i)=>{let u=i/19;o.scale.y=1.65+z*.55;o.position.set(-.6-.18*sin(u*pi),.9-.25*u-.47*sin(u*pi),.14+u*(z+.18));o.rotation.x=z?pi/2:0;o.rotation.y=i%2*1.2})}}
