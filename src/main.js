home();let last=performance.now()
function frame(now){let dt=cl((now-last)/1000,0,.09);last=now;if(mode==='fight'||mode==='menu')t+=dt
if(mode==='fight'&&(role||shared))multiFrame(dt);else if(mode==='fight')simulate(dt)
if(role==='guest'&&mode!=='menu'){let old=P;P=E;E=old;render(dt);E=P;P=old}else render(dt);requestAnimationFrame(frame)}
requestAnimationFrame(frame)
