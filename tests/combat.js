()=>{
 let report=[]
 function check(label,result){if(!result)throw Error(label);report.push(label)}
 function setup(i,j,d=1.55){
 training=true;gameType=1;practice.en=false;practice.hp=false;practice.dummy=0
 P=heroes[i];E=heroes[j];start();wait=0;P.hp=100;P.en=100;E.pos.z=4-d
 }
 function run(n){for(let i=0;i<n;i++)step(tick)}
 for(let fps of [30,60,120]){
 setup(2,1);act(P,'i');for(let i=0;i<fps*3;i++)simulate(1/fps)
 check('Kalkan '+fps+' fps '+E.hp,E.hp===86&&P.shield===0)
 }
 setup(2,0,4);act(P,'i');run(24);check('uzak',E.hp===100)
 E.pos.z=5.5;run(24);check('arka',E.hp===100)
 E.pos.z=2.5;E.inv=.35;run(16);check('kaçınma',E.hp===100)
 run(13);check('yaklaşan',E.hp===98)
 E.pos.z=-1;run(60);check('çıkan',E.hp===98)
 shoot(E,'water',12,20);run(22);check('mermi',P.hp===100)
 hurt(E,23,4,true,'pressure');check('kırılma',!P.shield&&P.hp===77)
 setup(1,2);act(E,'i');act(P,'i');run(17);check('basınç kalkan',E.hp===77&&!E.shield)
 setup(1,2,6);act(P,'i');check('uzak basınç',!P.cool.i&&P.en===100&&!P.action)
 act(P,'u');requestMove(P,'i');run(80);check('zincir basınç '+E.hp,E.hp===69&&P.cool.i>0)
 setup(1,2);act(P,'i');E.pos.z=-2;run(40);check('uzaklaşan',!P.cool.i&&P.en===100)
 setup(1,2);E.air=2;act(P,'i');check('havada',!P.action)
 setup(1,2);P.en=29;act(P,'i');check('enerji',!P.action)
 P.en=100;P.cool.i=1;act(P,'i');check('bekleme',!P.action)
 setup(1,2);act(P,'i');hurt(E,10);run(40);check('kesinti',E.hp===100&&!P.cool.i)
 setup(1,2,-1.6);act(P,'i');run(20);check('ters hedef',E.hp===77)
 setup(1,2);practice.dummy=1;act(P,'i');run(18);check('savunma kırıldı',E.hp===77&&!E.guard)
 setup(0,2);act(P,'i');run(44);check('360 öncesi',E.hp===100);run(4);check('360 sonrası',E.hp===76)
 setup(0,2);act(P,'i');run(25);hurt(E,5);run(50);check('çember kesildi',E.hp===100&&!P.spin)
 setup(0,2);act(P,'i');E.pos.z=-5;run(50);check('çemberden kaçtı',E.hp===100)
 setup(3,1);P.hp=40;act(P,'h');run(35);hurt(E,10);const after=P.hp;run(100);check('şifa durdu',P.hp===after&&after>30)
 setup(3,1);act(P,'i');run(130);check('klon',!P.shadow&&!P.copy.base.visible)
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(i!==j){
 for(let key of 'jbl uihoyngr'){
 setup(i,j,key==='i'?1.55:2)
 P.hp=30
 act(P,key);check([i,j,key].join('/'),!!P.action)
 run(180)
 check('temizlik '+[i,j,key],!P.action&&Number.isFinite(E.hp)&&!P.shadow)
 }}
 setup(1,0,2.4);E.pos.z+=.45;act(P,'i');run(20);check('yaklaşan basınç',E.hp===77)
 setup(1,0);P.pos.set(0,0,11);E.pos.set(0,0,12.68);act(P,'i');run(28)
 check('sınır basınç',E.hp===77&&E.pos.length()<=12.701)
 setup(2,1);act(P,'i');E.pos.z=5.6;hurt(E,7);run(10);check('arkadan kesinti',!P.shield&&P.hp===93)
 setup(1,3,6);act(P,'o');E.pos.x+=4;run(130);check('kaçan ulti',E.hp===100&&!P.ult)
 setup(2,1);act(P,'i');run(155);check('son adım öncesi',P.shield>0);run(1);check('son adım sonrası',!P.shield)
 setup(3,0);act(P,'i');run(2);shoot(E,'water',12,10);run(18);check('klon vuruldu',!P.shadow&&!P.copy.base.visible)
 for(let i=0;i<4;i++){
 const opponent=(i+1)%4
 setup(i,opponent)
 keys.k=true;run(6);hurt(E,15)
 check('tam savunma '+i,P.hp===100&&E.stun>0)
 run(30);hurt(E,10);check('basılı savunma '+i,P.hp<100&&P.hp>=98)
 setup(i,opponent)
 act(P,'b');run(25)
 check('ağır '+i,E.hp<=86&&E.down&&E.air)
 run(68);check('kalkış '+i,!E.down&&!E.stun&&!E.air)
 setup(i,opponent)
 act(P,' ');run(12);act(P,'j');check('havada saldırı '+i,P.action.name==='AirAttack')
 run(25);act(P,'l');check('hava atılışı '+i,P.airDash)
 run(74);check('iniş '+i,P.air===0&&!P.airDash)
 setup(i,opponent)
 keys.j=true;run(85);keys.j=false;check('seri '+i,P.sequence>=3&&E.hp<87)
 setup(i,opponent)
 act(P,'u');check('maliyet '+i,P.en===100-rules[i].skills.u.cost&&P.cool.u>0)
 setup(i,opponent)
 P.hp=30;act(P,'r');run(50);check('uyanış '+i,P.awoken&&P.rage>0)
 setup(i,opponent)
 act(P,'o');run(180);check('ulti temas '+i+' '+E.hp,E.hp<100&&!P.action)
 }
 home();return report.length
}
