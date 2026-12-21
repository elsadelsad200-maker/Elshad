()=>{
 let report=[]
 function check(label,result){if(!result)throw Error(label);report.push(label)}
 function setup(i,j,d=1.55){
 training=true;gameType=1;practice.en=false;practice.hp=false;practice.dummy=0
 P=heroes[i];E=heroes[j];start();wait=0;P.en=100;E.pos.z=4-d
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
 for(let key of 'jbl uiho yngr'.replace('o ','o')){
 setup(i,j,key==='i'?1.55:2)
 P.hp=30
 act(P,key);check([i,j,key].join('/'),!!P.action)
 run(180)
 check('temizlik '+[i,j,key],!P.action&&Number.isFinite(E.hp)&&!P.shadow)
 }}
 home();return report.length
}
