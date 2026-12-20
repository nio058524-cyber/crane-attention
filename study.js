'use strict';
const select = selector => document.querySelector(selector);
const periods = ['0–10','10–20','20–30','30–40','40–50','50–60'];
document.querySelectorAll('.lanes').forEach(lanes=>{
  const lane=document.createElement('div');
  lane.className='lane';
  periods.forEach((time,i)=>{
    const segment=document.createElement('span');
    segment.textContent=i+1;
    segment.title=time+' min';
    lane.append(segment);
  });
  lanes.append(lane);
});
const positions = [[1,13,19,28,42,55],[4,7,23,36,45,52],[6,14,25,31,39,51],
  [2,11,17,37,44,54],[5,9,20,34,49,56],[3,15,22,30,43,57]];
periods.forEach((time,i)=>{
  const block=document.createElement('div');
  block.className='block';
  block.textContent=time+' min';
  const dots=document.createElement('div');
  dots.className='dots';
  dots.setAttribute('aria-label','54次区外，6次越界');
  for(let k=0;k<60;k++){
    const dot=document.createElement('i');
    if(positions[i].includes(k))dot.className='signal';
    dots.append(dot);
  }
  block.append(dots);
  select('#blocks').append(block);
});
const sectionLinks=Array.from(document.querySelectorAll('nav a[href^="#"]'));
function activeSection(){
  const current=sectionLinks.filter(a=>select(a.hash).getBoundingClientRect().top<135).pop();
  sectionLinks.forEach(a=>a.classList.toggle('active',a===current));
}
window.addEventListener('scroll',activeSection,{passive:true});
activeSection();

// All canvas coordinates use a 720 by 420 drawing plane. Foot points are on the ground.
const view=select('#view');
const ctx=view.getContext('2d');
ctx.scale(2,2);
const ground=document.createElement('canvas');
ground.width=view.width;
ground.height=view.height;
let g=ground.getContext('2d');
g.scale(2,2);
function box(x,y,w,h,color){
  g.fillStyle=color;
  g.fillRect(x,y,w,h);
}
function path(points,color,width=1,dash=[]){
  g.beginPath();
  points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
  g.strokeStyle=color;
  g.lineWidth=width;
  g.setLineDash(dash);
  g.stroke();
  g.setLineDash([]);
}
function polygon(points,fill){
  g.beginPath();
  points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
  g.closePath();
  g.fillStyle=fill;
  g.fill();
}
function ellipse(x,y,rx,ry,color,angle=0){
  g.fillStyle=color;
  g.beginPath();
  g.ellipse(x,y,rx,ry,angle,0,Math.PI*2);
  g.fill();
}
function beam(x,y,w,h,depth,top,side,front){
  box(x,y,w,h,top);
  polygon([[x,y+h],[x+w,y+h],[x+w-depth*.25,y+h+depth],[x-depth*.25,y+h+depth]],front);
  polygon([[x,y],[x,y+h],[x-depth*.25,y+h+depth],[x-depth*.25,y+depth]],side);
  path([[x,y+h],[x+w,y+h]],'#ffffff75',1.2);
}
function barrier(x,y,len,rotation){
  g.save();g.translate(x,y);g.rotate(rotation);
  box(0,-4,len,8,'#273136');
  for(let i=1;i<len-8;i+=16)polygon([[i,-4],[i+8,-4],[i+4,4],[i-4,4]],'#fcd16d');
  g.restore();
}
function cone(x,y){
  ellipse(x-5,y,13,4,'#28383c44');
  box(x-6,y-3,12,7,'#384042');
  polygon([[x-5,y],[x-1,y-16],[x+1,y-16],[x+5,y]],'#e86735');
  box(x-2.8,y-8,5.6,3,'#fff7dc');
}
function floorScene(){
  const concrete=g.createLinearGradient(0,0,600,420);
  concrete.addColorStop(0,'#9aa7a6'); concrete.addColorStop(1,'#d8d9cc');
  box(0,0,720,420,concrete);
  for(let i=0;i<720;i+=144)path([[i,0],[i,420]],'#71868667',1.3);
  for(let i=15;i<420;i+=96)path([[0,i],[720,i]],'#76838273',1.2);
  let seed=48;
  function next(){seed=seed*16807%2147483647;return seed/2147483647}
  for(let i=0;i<22000;i++)box(next()*720,next()*420,1+next()*2,.8,next()<.5?'#ffffff24':'#39494e1a');
  polygon([[0,50],[155,0],[422,0],[0,252]],'#20414a22');
  polygon([[0,370],[270,420],[0,420]],'#19323930');
  for(let i=0;i<2;i++){
    const y=i*202+45;
    box(8,y+22,130,91,'#1d32364a');
    for(let j=0;j<7;j++){
      beam(20,y+j*12,124,10,6,'#92785b','#4e493f','#6f5e4c');
      path([[22,y+j*12+5],[142,y+j*12+5]],'#dbc291',1);
    }
    for(const x of [39,115])box(x,y,5,88,'#314b4e');
  }
  for(let i=0;i<5;i++)beam(570,10+i*10,165,8,4,'#63757c','#293c42','#35464e');
  for(let x of [588,675])box(x,10,5,54,'#b48d48');
  for(let i=0;i<9;i++){
    const x=i*83;
    path([[x,385],[x+36,417]],'#26363425',5);
    box(x,366,5,23,'#3b4544');
    box(x,366,5,7,'#ffcb63');
  }
  path([[0,369],[720,369]],'#f4b642',4);
  path([[0,379],[720,379]],'#e3ae44',2);
  box(0,399,720,21,'#486169');
  for(let i=0;i<720;i+=10)box(i,399,1.5,21,'#74959a');
  box(238,134,264,168,'#edbb5730');
  barrier(238,134,264,0);barrier(238,302,264,0);
  barrier(238,134,168,Math.PI/2);barrier(502,134,168,Math.PI/2);
  for(let x of [228,512])for(let y of [127,310])cone(x,y);
  path([[315,201],[424,201],[424,246],[315,246],[315,201]],'#fff9df',2,[10,5]);
  for(let x of [328,401])beam(x,206,12,35,4,'#957456','#59462f','#6f593f');
  box(306,268,124,25,'#263e40dc');
  g.fillStyle='#fff8db';g.font='bold 15px "Microsoft YaHei",sans-serif';g.fillText('落点警戒区',330,286);
  path([[0,0],[0,420]],'#152f39',16);
  path([[720,0],[720,420]],'#152f39',16);
}
floorScene();g=ctx;
function loadBeam(t){
  const x=236+16*t, y=78+7*t;
  g.save();g.translate(x,y);
  polygon([[-85,38],[25,38],[38,51],[-84,54]],'#22373b48');
  path([[0,-180],[0,-42]],'#253739',3);
  path([[5,-180],[5,-42]],'#31464c',2);
  beam(-7,-52,19,14,7,'#f4b744','#644b28','#d08726');
  path([[2,-31],[2,-24],[-44,0]],'#313937',2);
  path([[2,-24],[43,0]],'#313937',2);
  for(let i=0;i<3;i++)beam(-60,i*8,120,7,7,'#b4c7cf','#435a60','#586a70');
  for(const pos of [-43,38])box(pos,0,5,30,'#bc7724');
  path([[-42,22],[2,-24],[42,22]],'#3b433f',2);
  g.restore();
}
const crossing=3200;
const duration=6000;
const tracks={
  empty:['无人时段无需按键，按键计为无人时段误按。',3],
  pass:['行人沿警戒区外侧经过，全程无需按键。',3.8],
  turn:['行人接近警戒线后转向离开，无需按键。',3.45],
  enter:['行人首次进入警戒区时，按一次报告键。',4.15]
};
let track='enter';
function feet(t){
  if(track==='pass')return [566,347-39*t];
  if(track==='turn'){
    if(t<2.7)return [662-50*t,330-35*t];
    return [527-5*Math.sin((t-2.7)*2),235.5-38*(t-2.7)];
  }
  return [662-50*t,330-35*t];
}
function worker(t,still){
  const [x,y]=feet(t),stride=Math.sin(t*10);
  if(still){
    const points=[];
    for(let q=0;q<t;q+=.05)points.push(feet(q));
    path(points,'#d04917',3,[7,6]);
  }
  g.save();g.translate(x,y);
  ellipse(-9,0,20,5,'#132b3047',-.22);
  for(let side of [-1,1]){
    const k=side*stride;
    path([[side*4,-18],[side*5+k*3,-10],[side*5+k*3,k*3-2]],'#253945',6);
    ellipse(side*5+k*3-2,k*3-1,5,3,'#272d2f');
    path([[side*7,-32],[side*11-k*3,-22],[side*11-k*6,-17]],'#263e48',5);
  }
  box(-8,-36,16,20,'#e95817');
  box(-8,-22,16,3,'#fff5c5');box(-6,-36,3,13,'#fff5c5');box(3,-36,3,13,'#fff5c5');
  ellipse(0,-38,7,6,'#8a583f');ellipse(-1,-42,10,6,'#ffbe2d');ellipse(0,-45,8,6,'#ffda5b');
  g.restore();
}
function paint(ms,still=false){
  g.drawImage(ground,0,0,720,420);
  loadBeam(ms/1000);
  if(track!=='empty')worker(ms/1000,still);
  select('#clock').textContent=(ms/1000).toFixed(2)+' s';
}
const pickers=Array.from(document.querySelectorAll('[data-track]'));
const play=select('#play'),report=select('#report'),feedback=select('#feedback');
let frame,started=0,active=false,pressed=false;
function reset(which){
  cancelAnimationFrame(frame);active=false;pressed=false;track=which;
  pickers.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.track===track)));
  select('#rule').textContent=tracks[track][0];
  play.textContent='播放演示';report.disabled=true;
  feedback.textContent='单次演示 6 秒';
  paint(tracks[track][1]*1000,true);
}
function finish(){
  active=false;report.disabled=true;play.textContent='重新播放';
  if(!pressed)feedback.textContent=track==='enter'?'漏报 · 未在窗口内按键':track==='empty'?'正确 · 无人时保持观察':'正确拒绝 · 行人未越界';
}
function tick(now){
  const elapsed=Math.max(0,now-started);
  paint(Math.min(duration,elapsed));
  if(elapsed>=duration){finish();return;}
  frame=requestAnimationFrame(tick);
}
function begin(){
  reset(track);active=true;started=performance.now();
  play.textContent='重新播放';report.disabled=false;feedback.textContent='正在播放';
  paint(0);frame=requestAnimationFrame(tick);
}
function respond(){
  if(!active||pressed)return;
  const elapsed=performance.now()-started;
  if(elapsed>=duration){finish();return;}
  let message;
  if(track==='empty')message='无人时误按';
  else if(track!=='enter')message='虚警 · 行人尚在区外';
  else {
    const rt=Math.round(elapsed-crossing);
    if(rt<150){feedback.textContent='提前反应 · 仍可继续报告';return;}
    message=rt<=1800?'命中 · '+rt+' ms':'迟按 · 本次记为漏报';
  }
  feedback.textContent=message;pressed=true;report.disabled=true;
}
pickers.forEach(b=>b.addEventListener('click',()=>reset(b.dataset.track)));
play.addEventListener('click',begin);report.addEventListener('click',respond);
reset(track);

const cues=[
[0,'首次越界','行人双脚中心的地面投影首次进入警戒区，记为 0 秒。事件编号用于匹配三路记录。'],
[.42,'首次注视','示例中，司机在越界后 420 ms 首次注视行人。该时刻只表明视线落到行人上。'],
[.86,'按键报告','越界后 860 ms 按键，本次计为命中。此刻的近红外读数不能代表本次判断引起的完整氧合反应。'],
[1.8,'报告窗口结束','示例中的有效报告窗口至此结束。血流动力学反应仍在发展，近红外分析需要更长的时间范围。'],
[5.5,'氧合反应示意峰值','图示的氧合反应在越界数秒后达到峰值。实际分析按完整时间序列建模，避免用固定峰值时刻代替个体响应。'],
[10,'下一事件出现','示例中，下一名行人此时出现。上一事件的响应尚未完全消退，分析时需同时考虑相邻事件的影响。'],
[15,'回落阶段','示意曲线逐渐回到基线附近。真实记录还包含同期吊运、后续行人事件及全身生理波动。']
];
const cueKeys=document.querySelectorAll('[data-cue]');
function moveCue(s){
  const entry=cues.filter(c=>c[0]<=s).pop();
  select('#scrub').value=s;
  select('#cursorLine').style.left=(s*5)+'%';
  select('#second').textContent=s.toFixed(2)+' s';
  select('#milestone').textContent=entry[1];
  select('#story').textContent=entry[2];
  cueKeys.forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.cue)===entry[0])));
}
cueKeys.forEach(button=>button.addEventListener('click',()=>moveCue(Number(button.dataset.cue))));
select('#scrub').addEventListener('input',e=>moveCue(Number(e.target.value)));
