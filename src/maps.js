let ruins=group(scene),shrine=group(scene),arena=2,training=false,streak=0,gameType=0
rod(ruins,0x394361,0,-.17,0,36,.32,36)
function circle(g,r,k,y=.012){let o=mesh(g,loop,k,0,y,0,r,r,.14);o.rotation.x=pi/2;return o}
for(let i of [3,12.8,13,14])circle(ruins,i,i===13?'#ffd2a5':0x697391)
for(let i=0;i<36;i++){let ang=i*pi/18;let o=cube(ruins,0x526080,7*sin(ang),.001,7*cos(ang),.025,.01,14);o.rotation.y=ang}
for(let i=0;i<55;i++){
let ang=i*2.4,r=17+random()*17,h=2+random()*10,g=group(ruins,r*sin(ang),0,r*cos(ang))
g.rotation.z=(random()-.5)*.22
rod(g,0x353450,0,h/2,0,.5,h,.5)
for(let j of [.1,.78,.98])rod(g,0x222842,0,h*j,0,.65,.19,.65)
if(i%3===0)rod(g,'#ffba81',0,h*.81,0,.52,.065,.52)
let rock=mesh(g,cone,0x272b46,2,.1,0,3,random()*8,3);rock.rotation.z=.45}
let moon=ball(scene,'#ffdfbf',-13,8,-34,4);moon.material.fog=false
let dust=new T.BufferGeometry(),points=Array.from({length:1050},()=>random()*40-20);dust.setAttribute('position',new T.Float32BufferAttribute(points,3));let sparks=new T.Points(dust,new T.PointsMaterial({size:.055,color:0xffe2bd}));scene.add(sparks)
rod(shrine,0x172d49,0,-.15,0,35,.29,35)
for(let i=0;i<48;i++){
 let ang=i*pi/24,r=13.5
 let tile=group(shrine,r*sin(ang),0,r*cos(ang));tile.rotation.y=ang
 cube(tile,0x543249,0,.01,0,1.72,.035,.86)
 cube(tile,'#ffbd8a',0,.05,0,.23,.03,.23).rotation.y=pi/4
 if(i%3===0){rod(tile,0x281831,0,.66,1,.11,1.35,.11);rod(tile,'#ff955f',0,1.56,1,.25,.58,.25);mesh(tile,cone,0x151526,0,1.99,1,.46,.33,.46)}
 if(i%12===0){
 let gate=group(tile,0,0,3)
 for(let s of [-1,1]){rod(gate,0xb52e26,3*s,3.4,0,.32,6.8,.32);rod(gate,0x10152a,3*s,.78,0,.42,1.56,.42);rod(gate,0xef8633,3*s,1.6,0,.36,.13,.36)}
 cube(gate,0xc83627,0,5.4,0,8.7,.37,.42);cube(gate,0xcc3927,0,6.62,0,10,.57,.6);cube(gate,0x191626,0,7.1,0,10.6,.38,.85)
 cube(gate,0x191626,0,5.98,0,1.07,1.29,.55);cube(gate,'#ffc678',0,5.98,-.32,.47,.47,.12).rotation.z=pi/4
 }
 let tree=group(tile,0,0,7+random()*6)
 rod(tree,0x23182c,0,2,0,.26,5,.26).rotation.z=.16
 for(let j=0;j<4;j++)ball(tree,[0x982954,0xce466e,0xff819e,0x742d59][j],sin(j*2+i)*1.6,4.9+cos(j*3+i)*1.2,cos(j)*1.8,2.1,1.4,2)
}
for(let r of [2,5.5,12.95])circle(shrine,r,'#967aa0')
for(let i=0;i<12;i++){let o=mesh(shrine,loop,0x806285,2*sin(i*pi/6),.012,2*cos(i*pi/6),.85,2.3,.16);o.rotation.order='YXZ';o.rotation.x=pi/2;o.rotation.y=i*pi/6}

const ice=group(scene),gems=[],oct=new T.OctahedronGeometry(1)
rod(ice,0x181735,0,-.16,0,36,.3,36)
for(let r of [2,2.15,6,12.7,13])circle(ice,r,r===13?'#7fffff':'#655ca3')
for(let j=0;j<24;j++){
 let a=j*pi/12,g=group(ice);g.rotation.y=a
 cube(g,0x474071,0,.004,9,.028,.01,6)
 cube(g,'#8aeaff',0,.01,12,.3,.015,.3).rotation.y=pi/4
 let h=3+4*(1+sin(j*7.7))
 let crystal=mesh(g,oct,j%2?0x402b80:0x216196,0,h*.4,19+j%3,2,h,2)
 crystal.rotation.z=.22*sin(j)
 let gem=mesh(g,oct,j%3?'#64ebff':'#ffaaff',0,2,14,.26,.8,.26)
 gems.push(gem)
}
let eclipse=group(ice,-9,8,-32)
ball(eclipse,'#130f37',0,0,0,4)
for(let r of [4.12,4.65,5.7])mesh(eclipse,loop,'#9ffaff',0,0,0,r,r,.1)
function setArena(){ice.visible=arena===2;moon.visible=!ice.visible;shrine.visible=arena===1;ruins.visible=!arena
document.body.style.background=arena?'linear-gradient(#080e2d,#512a56 36%,#f97888 58%,#21182f)':'linear-gradient(#171935,#a77b9e 37%,#ffcda6 55%,#354165)'
scene.fog.color.set(arena?0x653762:0xb59cb6);moon.material.color.set(arena?0xffb578:0xffdfbf)
sparks.material.color.set(arena?0xffabce:0xffe2bd);sparks.material.size=arena?.115:.055
if(ice.visible){
 document.body.style.background='linear-gradient(#060823,#392c79 34%,#51b9cb 55%,#171037)'
 scene.fog.color.set(0x393477);sparks.material.color.set(0x87ffff)
}
$('arena').textContent=ice.visible?'Ay Kristalleri':arena?'Kiraz Tapınağı':'Yıkık Sütunlar'}
let best=0,muted=false,peak=0,total=0,power=0,armor=0,life=100,energy=50
try{best=Number(localStorage.getItem('soulTower4'))||0}catch{}
function toggleSound(){muted=!muted;$('mute').textContent=muted?'Ses kapalı':'Ses açık'}
function tip(){$('tip').textContent=gameType===3?'Dövüşçünü seç   ·   Kule rekoru '+best+' kat':'Dövüşçünü seç'}
function changeMode(){gameType=(gameType+1)%4;training=gameType===1;$('type').textContent=['Düello','Antrenman','Ruh Kulesi'][gameType];$('level').hidden=training;home()}
setArena()
