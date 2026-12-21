// Cross sections [y, half-width, depth, forward offset, lateral offset].
function sculpt(g,color,rows,n=12){
 const geo=new T.BufferGeometry(),pos=[],faces=[]
 rows.forEach(([y,w,d,z=0,x=0],j)=>{
 for(let i=0;i<n;i++){
 const a=2*pi*i/n
 pos.push(x+w*sin(a),y,z+d*cos(a))
 if(j){
 const b=(j-1)*n+i,c=(j-1)*n+(i+1)%n
 faces.push(b,c,b+n,b+n,c,c+n)
 }
 }})
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(faces);geo.computeVertexNormals()
 return mesh(g,geo,color,0,0,0)
}
const edgeUniform={value:options.outline?1:0}
const cel=new T.ShaderMaterial({
 vertexColors:true,uniforms:{outline:edgeUniform},
 vertexShader:`varying vec3 paint, norm, eye;
 void main(){
 paint=color;norm=normalMatrix*normal;
 vec4 pos=modelViewMatrix*vec4(position,1.);
 eye=-pos.xyz;gl_Position=projectionMatrix*pos;}`,
 fragmentShader:`varying vec3 paint,norm,eye;
 uniform float outline;
 void main(){
 vec3 n=normalize(norm);float l=dot(n,normalize(vec3(.43,.72,.55)));
 float v=max(dot(n,normalize(eye)),0.);
 float ink=1.-outline*(1.-smoothstep(.05,.16,v));
 vec3 c=paint*(l>.48?1.14:l>-.16?.76:.41)*vec3(.97,.99,1.06);
 c+=vec3(.18,.4,.62)*pow(1.-v,3.)*max(0.,n.y+n.x*.52);
 gl_FragColor=vec4(mix(vec3(.003,.004,.011),c,ink),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
})
// Bake the rigid pieces of each bone into one vertex-coloured surface.
function bake(g,mat=cel){
 const p=[],n=[],colors=[],indices=[],v=new V(),normal=new T.Matrix3()
 for(let o of [...g.children]){
 if(!o.isMesh||o.isInstancedMesh||o.material===cel||o.userData.dynamic)continue
 o.updateMatrix();normal.getNormalMatrix(o.matrix)
 const geo=o.geometry,at=geo.attributes,offset=p.length/3
 for(let i=0;i<at.position.count;i++){
 v.fromBufferAttribute(at.position,i).applyMatrix4(o.matrix).toArray(p,p.length)
 v.fromBufferAttribute(at.normal,i).applyNormalMatrix(normal).toArray(n,n.length)
 o.material.color.toArray(colors,colors.length)
 }
 const count=geo.index?.count??at.position.count
 for(let i=0;i<count;i++)indices.push(offset+(geo.index?geo.index.getX(i):i))
 o.removeFromParent()
 }
 if(!p.length)return
 const geo=new T.BufferGeometry()
 for(let [k,a] of [['position',p],['normal',n],['color',colors]])geo.setAttribute(k,new T.Float32BufferAttribute(a,3))
 geo.setIndex(indices);g.add(new T.Mesh(geo,mat))
}
function boneBake(g){
 for(let node of g.children)if(node.isGroup)boneBake(node)
 bake(g)
}
function hairStyle(hair,id,h){
 const high=[0x254889,0xfa2936,0x51daff,0x263445][id]
 sculpt(hair,h,[[-.105,.08,.08,-.117],[.01,.195,.18,-.06],[.13,.221,.203,-.028],[.216,.155,.17,-.04],[.248,.025,.03]],18)
 for(let i=0;i<28;i++){
 let a=i*2.4,fore=cos(a)>.53,raised=id===2||i>=(id===3?24:20)||id===1&&i%2
 const l=raised?.16+.071*cos(7*i):fore?.148+.036*sin(4*i)+(id===3?.019:0):.32+.053*sin(i)
 let lock=group(hair,.126*sin(a),raised?.122:.177,.117*cos(a)-.02)
 lock.rotation.y=a
 let rows=[[0,.067,.049],[l*.38,.092,.061,.064,.02],[l*.74,.05,.027,.098,.044],[l,.001,.001,fore&&!raised?.13:.18,.111]]
 if(!raised)rows=rows.map(([y,...v])=>[-y,...v]).reverse()
 sculpt(lock,i%4===0?high:h,rows,5)
 let strand=lock.children[0];strand.updateMatrix();lock.updateMatrix();strand.applyMatrix4(lock.matrix);hair.add(strand);lock.removeFromParent()
 }
}
function model(id,alternate=false){
 const base=group(scene),root=group(base),body=group(root,0,1,0),head=group(body,0,1,0),hair=group(head),legs=[],arms=[],tails=[],eyes=[],brows=[]
 const [, ,a,coat,h]=data[id],k=alternate?0x726587:coat,trim=id===2?0xe6efff:k,tone=[0xffd1b6,0xf2ac85,0xffcba6,0xecc1a8][id],w=[.318,.37,.305,.34][id]
 const shadow=ball(base,0x101225,0,.014,0,.56,.012,.32);shadow.userData.dynamic=true
 sculpt(body,ink,[[-.1,.19,.133],[.05,.268,.17],[.3,.218,.131],[.61,w,.185],[.7,w*.83,.129],[.76,.11,.109]])
 sculpt(body,k,[[.06,.278,.176],[.15,.266,.17],[.32,.234,.14],[.56,w+.024,.19],[.68,w+.01,.167],[.714,.18,.135]])
 sculpt(body,ink,[[.022,.29,.18],[.134,.29,.18]])
 cube(body,steel,0,.08,.183,.13,.076,.016)
 rod(body,tone,0,.78,0,.1,.24,.1)
 if(id===0||id===3){
 ball(body,k,0,.69,-.18,.315,.24,.205)
 sculpt(body,k,[[.6,.24,.18],[.77,.274,.222],[.828,.286,.25]])
 sculpt(body,id===3?0xc99354:a,[[.81,.285,.244],[.824,.289,.25]])
 }
 cube(body,ink,0,.435,.172,.18,.537,.039)
 for(let i=0;i<4;i++)cube(body,steel,0,.24+i*.107,.201,.056,.011,.008)
 for(let s of [-1,1]){
 let lapel=group(body,s*.11,.18,.19);lapel.rotation.z=-s*.15
 cube(lapel,trim,0,.225,0,.107,.53,.048)
 cube(lapel,a,-s*.054,.225,.026,.014,.53,.006)
 for(let j=0;j<3;j++)ball(lapel,id===3?0xdca96c:steel,.019*s,.095+j*.116,.027,.014)
 cube(body,a,s*.06,.47,-.195,.028,.25,.018).rotation.z=-s*.52
 cube(body,steel,s*.093,.42,-.19,.016,.18,.015).rotation.z=-s*.52
 }
 sculpt(head,tone,[[-.189,.018,.026,.113],[-.145,.102,.119,.055],[-.072,.165,.17,.023],[.028,.185,.195],[.132,.17,.151],[.166,.069,.08]],20)
 sculpt(head,tone,[[-.087,.013,.013,.186],[-.073,.021,.026,.2],[.006,.009,.007,.19]],5)
 cube(head,0x8c5051,0,-.116,.187,.067,.007,.006)
 hairStyle(hair,id,h)
 for(let s of [-1,1]){
 ball(head,tone,.176*s,-.037,-.009,.031,.058,.031)
 const eye=group(head,s*.078,-.028,.177);eye.rotation.order='YXZ';eye.rotation.y=s*.42;eye.rotation.z=s*.19;eyes.push(eye)
 ball(eye,0xfffaff,0,0,0,.058,.021,.009)
 ball(eye,ink,-.008*s,0,.008,.022,.023,.004)
 ball(eye,a,-.008*s,-.002,.012,.018,.019,.003)
 ball(eye,ink,-.008*s,0,.015,.009,.015,.002)
 ball(eye,0xffffff,-.012*s,.007,.018,.005)
 cube(eye,ink,.004*s,.018,.012,.124,.009,.006)
 let brow=group(head,s*.079,.013,.181);brow.rotation.order='YXZ';brow.rotation.y=s*.42
 cube(brow,h,0,0,0,.109,.014,.009);brows.push(brow)
 const leg=group(root,s*.144,1,0),knee=group(leg,0,-.465,.027);legs.push([leg,knee])
 const bulk=id===2?.119:.151
 sculpt(leg,ink,[[-.53,.095,.09],[-.43,bulk,.132],[-.4,bulk*.88,.129],[-.36,bulk,.14],[-.18,bulk,.157],[.028,.121,.119]])
 sculpt(knee,id===3?0x24332d:ink,[[-.46,.092,.093],[-.33,.081,.084],[-.119,.112,.121],[.018,.108,.103]])
 for(let j=0;j<4;j++)rod(knee,id===0?0xf8f3ec:j===1?a:trim,0,-.214-.034*j,0,.11-j*.003,.032,.12-j*.003).rotation.z=.09*s
 sculpt(knee,id===3?0x25372b:k,[[-.524,.111,.183,.058],[-.451,.112,.19,.073],[-.391,.097,.142,.031],[-.343,.082,.087]])
 ball(knee,ink,0,-.513,.065,.119,.036,.209)
 const arm=group(body,(w+.025)*s,.624,0),fore=group(arm,0,-.353,0);arms.push([arm,fore])
 sculpt(arm,trim,[[-.4,.088,.091],[-.29,.096,.1],[-.14,.117,.115],[.02,.128,.125],[.075,.061,.078],[.085,.001,.001]])
 for(let j=0;j<2;j++)rod(arm,j?ink:a,0,-.09-j*.036,0,.127,j?.038:.013,.124)
 sculpt(fore,ink,[[-.32,.066,.062],[-.17,.089,.087],[-.05,.099,.1],[.03,.075,.079]])
 cube(fore,id===1?0x303444:trim,.063*s,-.129,0,.057,.22,.118).rotation.z=-s*.095
 rod(fore,a,0,-.244,0,.078,.019,.081)
 ball(fore,ink,0,-.333,0,.075,.093,.082)
 for(let j=0;j<4;j++)ball(fore,id===1?ink:tone,-s*.041,-.3-.027*j,.044,.034,.014,.041)
 ball(fore,tone,-s*.056,-.306,-.027,.031,.049,.027)
 const flap=group(body,s*.142,.15,-.144);tails.push(flap)
 let len=[.8,.34,.23,.94][id]
 for(let j=0;j<2;j++){
 const panel=group(flap,s*j*.119,0,j*.097)
 panel.rotation.z=s*(.19+j*.082);panel.rotation.y=-s*j*1.18
 cube(panel,k,0,-len*.5,0,.31,len,.035)
 cube(panel,j?a:ink,0,-len*.94,0,.311,.019,.038)
 }
 }
 const weapon=group(root),hook=group(root)
 if(id===2){
 rod(weapon,steel,0,0,0,.033,2.67,.033);rod(weapon,ink,0,0,0,.041,.58,.041)
 for(let s of [-1,1])for(let j=0;j<4;j++)rod(weapon,j%2?ink:a,0,s*(1.32-j*.058),0,.048,.057,.048)
 }else{
 rod(weapon,ink,0,0,0,.042,.48,.042);rod(weapon,id===1?ink:0xbc9259,0,.19,0,.103,.042,.103)
 for(let j=0;j<9;j++)rod(weapon,id===0?0xf5f4e9:a,0,-.216+j*.045,0,.044,.022,.045).rotation.z=.31
 const blade=[[.205,.048,.019],[.87,.043,.016,0,.022],[1.56,.034,.014,0,.088],[1.69,.001,.001,0,.14]]
 sculpt(weapon,id===1?0xb51a2f:id===3?ink:steel,blade,6)
 sculpt(weapon,id===0?'#ffffff':a,blade.map(([y,w,d,z,x=0])=>[y,w*.17,d,0,x-w*.86]),5)
 }
 if(id===1){
 rod(hook,0x342232,0,0,0,.042,.79,.042)
 for(let j=0;j<9;j++)rod(hook,0xbe263a,0,-.34+j*.07,0,.045,.035,.047)
 const shape=new T.Shape();shape.moveTo(-.05,.33);shape.bezierCurveTo(.1,.65,.64,.58,.77,-.05);shape.quadraticCurveTo(.47,.33,-.05,.26)
 mesh(hook,new T.ExtrudeGeometry(shape,{depth:.044,bevelThickness:.012,bevelSize:.015,bevelSegments:1}),0xd3d8e2,0,0,0)
 }
 boneBake(root)
 let links
 if(id===1){
 links=new T.InstancedMesh(new T.TorusGeometry(.041,.012,5,10),mats[steel],105)
 links.frustumCulled=false;root.add(links)}
 let aura=group(root)
 for(let i=0;i<10;i++){let ang=i*pi/5;mesh(aura,cone,a,.58*sin(ang),0,.55*cos(ang),.042,.46,.042).rotation.z=.28*sin(ang)}
 const f={base,aura,root,body,head,hair,eyes,brows,arms,legs,tails,weapon,hook,links,id,pos:base.position}
 makeRibbon(f)
 return f
}
const dummy=new T.Object3D(),matrix=new T.Matrix4()
function hand(f,i){
 const arm=f.arms[i][1]
 arm.updateWorldMatrix(true,false)
 return f.root.worldToLocal(new V(0,-.33,0).applyMatrix4(arm.matrixWorld))
}
function kama(f,time){
 const start=hand(f,0),hook=f.hook,z=f.chain||0
 hook.position.copy(start);hook.position.z+=z
 hook.position.x-=.12;hook.position.y+=Math.min(.32,z*.16)
 hook.rotation.set(.3,z?time*15:pi,z?time*21:-.2)
 let end=hook.localToWorld(new V(0,-.395,0));f.root.worldToLocal(end)
 const sag=z?.12+.06*sin(time*10):.28
 const count=f.links.count=cl(Math.ceil((start.distanceTo(end)+sag*2)/.132),6,105)
 let last=start
 for(let i=0;i<count;i++){
 const u=(i+1)/count,p=start.clone().lerp(end,u)
 p.y-=sin(u*pi)*sag;p.x-=sin(u*pi)*.19
 dummy.position.copy(last).lerp(p,.5)
 dummy.quaternion.setFromUnitVectors(up,p.clone().sub(last).normalize());dummy.rotateY(i%2*pi/2)
 dummy.scale.set(1,p.distanceTo(last)/.082+.37,1);dummy.updateMatrix()
 f.links.setMatrixAt(i,dummy.matrix);last=p
 }
 f.links.instanceMatrix.needsUpdate=true
}
function makeRibbon(f){
 const geo=new T.BufferGeometry(),arr=new Float32Array(60),idx=[]
 for(let i=0;i<18;i+=2)idx.push(i,i+1,i+2,i+1,i+3,i+2)
 geo.setIndex(idx);geo.setAttribute('position',new T.BufferAttribute(arr,3))
 f.trail=new T.Mesh(geo,new T.MeshBasicMaterial({color:accentColor(f),transparent:true,opacity:.42,side:T.DoubleSide,depthWrite:false}))
 f.trail.visible=false;f.trail.frustumCulled=false;scene.add(f.trail)
}
function accentColor(f){return data[f.id][2]}
function ribbon(f){
 const trail=f.trail,geo=trail.geometry,attr=geo.attributes.position
 if(!f.hit&&!f.shield){trail.visible=false;return}
 const a=f.weapon.localToWorld(new V(0,f.id===2?-1.33:.22,0)),b=f.weapon.localToWorld(new V(0,f.id===2?1.33:1.64,0))
 attr.array.copyWithin(6,0,54);a.toArray(attr.array,0);b.toArray(attr.array,3)
 if(!trail.visible)for(let i=6;i<60;i+=6)attr.array.copyWithin(i,0,6)
 attr.needsUpdate=true;trail.visible=true
}
let heroes=data.map((_,i)=>model(i))
function pose(f,t,menu=false){
 const id=f.id,run=f.run||0,swing=sin(t*[14,12,17,13][id])*run,d=f.dash>0||f.action?.name==='Rush'
 const attack=f.action?.name,sw=sin((1-(f.hit||0))*pi)*(f.hit?1:0),sign=f.sequence%2?1:-1
 const kick=(id===3&&f.sequence===2||!id&&f.sequence===3)&&sw
 const bend=attack==='JumpStart'||f.land||attack==='Awakening'
 const crouch=bend?.15:0,air=f.air>0
 f.root.position.y=f.air||0
 f.aura.visible=!!(f.rage||f.ult||d||f.cast)
 if(f.aura.visible)f.aura.children.forEach((o,i)=>{let v=(i*.415+t*1.24)%1;o.position.y=.2+v*1.9;o.scale.y=(f.rage?.83:.34)*sin(v*pi);o.scale.x=o.scale.z=.028*sin(v*pi)})
 f.body.rotation.set(f.down?-1.16:d?.71:f.stun?-.31:air?-.15:run*.28+.06+sw*.16,sw*sign*1.12-[.24,.36,.18,.27][id],-.08*swing)
 f.body.position.y=1+sin(t*3+id)*.012+Math.abs(swing)*.043-crouch-(f.down?.55:0)
 f.head.rotation.set(-f.body.rotation.x*.62,-f.body.rotation.y*.58+sin(t*1.3)*.08,menu?-.062:0)
 f.hair.rotation.x=.065*sin(t*4)+run*.22;f.hair.position.y=f.rage?.026:0
 for(let i=0;i<2;i++){
 const s=i?1:-1,[leg,knee]=f.legs[i],[arm,fore]=f.arms[i]
 f.eyes[i].scale.y=(t+id)%4<.105?.07:1
 f.brows[i].rotation.z=s*(.26+sw*.16)
 leg.position.y=1-crouch
 leg.rotation.x=air?(i?.22:-1.08):kick&&i?-kick*1.7:-.18+s*swing*.85-crouch*3.5+s*.13
 leg.rotation.z=s*(.18+sw*.14)
 knee.rotation.x=air?(i?.48:1.41):.32+Math.max(0,-s*swing)*.94+crouch*6.9
 arm.rotation.z=s*(.21+sw*.44)
 arm.rotation.x=f.guard?-1.32:f.shield?-1.29:i?-sw*1.59+swing*.58-.22:attack==='Heal'?-.32:f.cast||attack==='Pressure'||attack==='Claw'?-1.5:-swing*.65-.14
 fore.rotation.x=f.guard?-1.04:f.shield?-.26:attack==='Pressure'&&!i?-.09:-.31
 if(f.shield)arm.rotation.z=-s*.54
 if(f.chain&&!i)arm.rotation.x=-1.21
 f.tails[i].rotation.x=.29+(d?1:run*.74)+.11*sin(t*5+i)
 }
 f.weapon.position.copy(hand(f,1))
 f.weapon.rotation.set(id===2?1.21:1.96-.56*sw,-sw*sign*1.5,.04+sw*sign*.65,'YXZ')
 if(menu)f.weapon.rotation.set(1.83,-.89,.14)
 if(f.shield){f.weapon.position.set(0,1.3,.86);f.weapon.rotation.set(0,0,t*27)}
 if(id===1)kama(f,t)
 ribbon(f)
}
