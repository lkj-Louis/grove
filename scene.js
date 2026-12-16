// Standalone replay. Atlas indices, feet, walk graph and layer depths match the office.
const asset = path => window.embedded?.[path] || path.replace(/^(art|files|read)[/]/, '$1-');
const names = ['Hydrogen','Astra','Sol','Neon','DeepSeek'];
const roles = ['需求与调度','架构与把关','开发与测试','研究与创意','核算与排障'];
const cast = Object.values(CYBER_ROSTER_CONFIG);
const deskFrames = [64,65,66,67,67,66,65,64,49,50,51,50,49,53,52,51,50,49];
const textures = {};
const loadArt = async (key,path) => {
  const img = new Image();
  img.src = asset(path);
  await img.decode();
  textures[key] = img;
};
const painted = Promise.all([
  loadArt('room','art/office_bg.webp'),
  ...['gemini_hydrogen','gpt_astra','gpt_sol','gemini_runner','deepseek_flash'].map((f,i)=>loadArt(i,'art/'+f+'.webp')),
  ...cast.slice(1).map(c=>loadArt(c.key,'art/desk_fg_'+c.key+'.png'))
]);

function atFrame(a,t){
  const s = Math.max(0,t-a.start);
  const phase = s+a.i*0.53;
  switch(a.action){
    case 'seat': return meetingPoses[a.key][0];
    case 'walk': return (a.left ? 16 : 8) + Math.floor(s*8)%8;
    case 'wave': return 24 + Math.floor(s*6)%4;
    case 'talk': return 48 + Math.floor(s*5)%6;
    case 'rest': return 40 + Math.min(Math.floor(s*4),[1,2].includes(a.i)?6:4);
    case 'desk': return deskFrames[Math.floor(phase*5)%deskFrames.length];
    default: return Math.floor(phase*4)%6;
  }
}
// Keep the feet and lap aligned with each stool. The standing atlas also
// provides matching eye, shoulder and speaking frames above the lap.
function seatedActor(c,a,speaking,t,talkTime){
  const [lift,seam]=[[25,74],[35,63],[35,63],[25,74],[13,82]][a.i];
  const blink=(t+a.i*.637)%(3.6+a.i*.22)<.17;
  const listening=[48,64,48,48,48][a.i];
  const gesture=[24,25,25,24,26][a.i];
  const phrase=[48,48,49,48,52,52,48,48,49,48,48,52];
  let face=speaking?(talkTime<.8?gesture:phrase[Math.floor(talkTime*3)%phrase.length]):listening;
  if(blink)face=51;
  const lap=meetingPoses[a.key][0],cut=seam+lift;
  c.save();c.translate(Math.round(a.x),Math.round(a.y));c.scale(a.scale,a.scale);c.imageSmoothingEnabled=false;
  const piece=(n,sy,h,dy)=>c.drawImage(textures[a.i],n%8*128,Math.floor(n/8)*138+sy,128,h,-64,-138+dy,128,h);
  piece(lap,cut-5,138-cut+5,cut-5);
  piece(face,0,seam+1,lift);
  c.restore();
}
// The walk ends on the rug. Only the sleeping pose moves onto the pillow,
// so getting up always uses the same clear aisle past the bedside table.
function restPosition(a,time){
  const r=Math.max(0,Math.min(1,(time-a.start-.44)/.56));
  const u=r*r*(3-2*r);
  return {x:a.x+(1179-a.x)*u,y:a.y+(567-a.y)*u-13*Math.sin(r*Math.PI)};
}
function newRoom(){
  let members = cast.map((cfg,i)=>({...cfg,...cfg.seat,i,action:'desk',start:0}));
  let mode = 'desk', time = 0, next = 0, finish = 0;
  let play=0,line=0,lineStart=0;
  function cueJump(dir){
    if(!finish||mode!=='meeting')return;
    if(dir==='first')line=0;
    else if(dir===1&&line===plays[play].cues.length-1){
      play=(play+1)%plays.length;line=0;
    }else line=Math.max(0,line+dir);
    lineStart=time;
  }
  const cue = (a,action) => {if(a.action!==action){a.action=action; a.start=time}};
  function travel(a,node,action,delay=0){
    const dest = CYBER_NAV_NODES[node];
    if(a.target===node && a.action==='walk' && a.path?.length){
      a.arrive=action; a.go=time; return;
    }
    a.target = node; a.arrive = action;
    a.path = findCorridorWaypoints(a.x,a.y,node);
    if(Math.hypot(a.x-dest.x,a.y-dest.y)<1){
      a.path = []; cue(a,action); return;
    }
    if(a.action==='walk'){cue(a,'idle');delay=0}
    a.go = time+delay;
  }
  function select(m){
    if(m==='wander'&&mode==='wander')return;
    time=0; next=0; finish=0;
    if(m==='meeting'){
      play=mode==='meeting'?(play+1)%plays.length:0;
      line=0;lineStart=0;
    }
    mode = m;
    members.forEach((a,i)=>{
      a.prior=null;a.start=a.action==='rest'?-2:0; a.roam=0; a.after=0; a.stop=0;
      if(m==='meeting'){
        travel(a,a.rtNode,'seat',[6.45,2.45,1.74,1.03,0][i]);
      }else if(m==='queue' && i){
        travel(a,'CLAIM_'+i,'idle',(4-i)*.81);
      }else if(m==='rest' && i===3){
        travel(a,'BED_SPOT','rest');
      }else if(m==='wander' && i){
        travel(a,['','H_WEST','H_CENTER','H_EAST','LAB_ENTRY'][i],'idle',(4-i)*.81);
      }else{
        travel(a,a.seatNode,m==='queue'?'talk':m==='wander'?'guard':m==='rest'&&!i?'idle':'desk',m==='desk'?[0,0,1.4,.88,1.95][i]:0);
      }
    });
  }
  // Reserve a time slot in the aisles before leaving a stop. Walkers do
  // not enter a narrow arch if the same tiles are already in use.
  function forecast(a,path,delay=0){
    let x=a.x,y=a.y,k=0;
    const samples=[];
    for(let n=0;n<=100;n++){
      samples.push([x,y]);
      if(n*.1<delay)continue;
      let delta=11.2;
      while(delta>0&&k<path.length){
        const next=path[k],dx=next.x-x,dy=next.y-y,d=Math.hypot(dx,dy);
        if(d>delta){x+=delta*dx/d;y+=delta*dy/d;break}
        delta-=d;x=next.x;y=next.y;k++;
      }
    }
    return samples;
  }
  function chooseWalk(a,options,preferred){
    const others=members.filter(b=>b!==a).map(b=>forecast(b,b.path,Math.max(0,b.go-time)));
    const pool=options.map(id=>({id,rank:(CYBER_NAV_NODES[id].region===preferred?1:0)+Math.random()}));
    for(const {id} of pool.sort((a,b)=>b.rank-a.rank)){
      const route=findCorridorWaypoints(a.x,a.y,id);
      const trace=forecast(a,route);
      if(others.every(path=>path.every(([x,y],t)=>{
        const [u,v]=trace[t];
        return (x-u)**2+(y-v)**2>50**2;
      })))return id;
    }
  }
  function tick(dt){
    time+=dt;
    for(const a of members){
      if(!a.path?.length || time<a.go) continue;
      // Leave space for the person in front when routes merge in a doorway.
      const turn=a.path[0];
      const yieldWay=members.some(b=>{
        if(b===a||!b.path?.length||time<b.go||Math.hypot(b.x-a.x,b.y-a.y)>58)return false;
        const vx=turn.x-a.x,vy=turn.y-a.y,bx=b.path[0].x-b.x,by=b.path[0].y-b.y;
        return vx*bx+vy*by>0&&(b.x-a.x)*vx+(b.y-a.y)*vy>0&&(b.x-a.x)*bx+(b.y-a.y)*by>0;
      });
      if(mode!=='wander'&&yieldWay){cue(a,'idle');continue}
      cue(a,'walk');
      let distance = (mode==='wander'?112:155)*dt;
      while(distance>0 && a.path.length){
        const p=a.path[0], dx=p.x-a.x, dy=p.y-a.y, d=Math.hypot(dx,dy);
        if(Math.abs(dx)>Math.abs(dy)*.42) a.left=dx<0;
        if(distance<d) {a.x+=dx*distance/d; a.y+=dy*distance/d;break}
        a.x=p.x; a.y=p.y; a.path.shift(); distance-=d;
      }
      if(!a.path.length) cue(a,a.arrive);
    }
    const settled=members.every(a=>!a.path?.length);
    if(mode==='meeting' && settled){
      if(!finish)finish=lineStart=time;
      const [who,words]=plays[play].cues[line];
      if(who>=0&&time-lineStart>Math.max(4.3,words.length*.17+.87))cueJump(1);
    }
    if(mode==='queue'){
      if(!finish && settled) finish=time+.85;
      if(finish && time>=finish && next<4){
        let a=members[++next];cue(a,'wave');a.stop=time+1.16;finish=time+2.35;
      }
      for(const a of members) if(a.stop && time>=a.stop) {a.stop=0;travel(a,a.seatNode,'desk')}
      if(next===4 && settled && members[4].action==='desk') select('desk');
    }
    if(mode==='wander'){
      for(const a of members.slice(1)) if(!a.path.length){
        if(!a.after){
          a.afterFirst=a.after=time+.85+Math.random()*1.4;
          if(a.roam&&Math.random()<.27)cue(a,'wave');
        }
        if(a.action==='wave'&&time-a.start>.84)cue(a,'idle');
        if(time>a.after){
          // Only the ten office stops. The lab has one narrow exit, so
          // leave it open for the current visitor until they clear the arch.
          const pool=CYBER_WANDER_NODES;
          const near=(n,m)=>Math.hypot(n.x-m.x,n.y-m.y);
          const allowed=pool.filter(id=>{
            const n=CYBER_NAV_NODES[id];
            if(id.startsWith('LAB')&&(a.x>880||members.some(b=>b!==a&&(b.target.startsWith('LAB')||b.x>880))))return false;
            if(near(a,n)<(time-a.afterFirst>1.3?60:146)||a.prior===id&&time-a.afterFirst<1.3)return false;
            if(id==='H_EAST'&&members.some(b=>b!==a&&b.x>880))return false;
            return members.every(b=>b===a||near(CYBER_NAV_NODES[b.target]||b,n)>74);
          });
          if(!allowed.length){a.after=time+.3;continue}
          const zones=['center','center','lab','center'];
          const prefer=zones[(a.roam+a.i)%zones.length];
          const id=chooseWalk(a,allowed,prefer);
          if(!id){a.after=time+.25+Math.random()*.25;continue}
          a.prior=a.target;a.after=0;a.roam++;
          travel(a,id,'idle');
        }
      }
    }
  }
  function advance(dt){
    while(dt>0){const step=Math.min(dt,1/60);tick(step);dt-=step}
  }
  function speaker(){
    if(mode==='meeting' && finish) return plays[play].cues[line][0];
    if(mode==='queue')return members.findIndex(a=>a.action==='wave');
    return -1;
  }
  function paint(c){
    const bg=textures.room;
    c.drawImage(bg,0,0);
    const stack=[];
    for(const a of members){
      stack.push([2600+.1*a.y,()=>{
        if(a.action==='seat'||a.action==='guard'){
          seatedActor(c,a,a.i===speaker(),time,time-lineStart);return;
        }
        const frame=atFrame(a,time), w=128*a.scale, h=138*a.scale;
        const sleep=a.action==='rest'&&a.i===3;
        const pos=sleep?restPosition(a,time):a;
        c.drawImage(textures[a.i],128*(frame%8),138*Math.floor(frame/8),128,138,Math.round(pos.x-w/2),Math.round(pos.y-h),Math.round(w),Math.round(h));
        if(sleep&&pos.x>1100){
          // Trace the existing turned-down edge of the quilt.
          c.save();c.beginPath();c.moveTo(1125,557);
          c.bezierCurveTo(1131,543,1145,550,1165,544);
          c.bezierCurveTo(1186,537,1204,546,1236,554);
          c.lineTo(1236,655);c.lineTo(1125,655);c.closePath();
          c.clip();c.drawImage(bg,0,0);c.restore();
        }
      }]);
      if(a.action==='desk') stack.push([2660,()=>deskLight(c,a,time)]);
    }
    for(const [key,x,y,d] of [['astra',98,329,2640],['sol',258,329,2640],['runner',98,491,2656],['deepseek',258,491,2656]]){
      stack.push([d,()=>c.drawImage(textures[key],x,y)]);
    }
    stack.push([2655,()=>{
      c.save();c.beginPath();c.ellipse(688,506,85,60,0,0,Math.PI*2);c.clip();c.drawImage(bg,0,0);c.restore();
    }]);
    for(const [,draw] of stack.sort((a,b)=>a[0]-b[0]))draw();
    c.save();c.beginPath();
    for(const [x,y,bottom] of [[465,295,452],[888,295,466]]){
      c.moveTo(x+1,bottom);c.lineTo(x+1,y+12);c.lineTo(x+4,y+2);c.lineTo(x+23,y+1);
      c.lineTo(x+26,y+6);c.lineTo(x+27,bottom);c.closePath();
    }
    c.clip();c.drawImage(bg,0,0);c.restore();
  }
  return {members,select,advance,paint,speaker,cueJump,get play(){return play},get line(){return line},get mode(){return mode},get time(){return time},get seated(){return !!finish&&mode==='meeting'}};
}
function deskLight(c,a,t){
  c.save();c.translate(a.x,a.y-(a.i?21:20));
  c.fillStyle='#123c32';c.strokeStyle='#f3d98d';c.lineWidth=1.5;
  c.beginPath();c.roundRect(-19,-11,38,22,4);c.fill();c.stroke();
  c.fillStyle=a.color;
  for(let j=0;j<3;j++){
    const len=7+Math.floor((t*13+11*j+a.i*7)%20);
    c.fillRect(-13,-6+j*5,len,2);
  }
  for(let j=0;j<3;j++){
    const p=(t*.68+j/3+a.i*.11)%1;
    c.globalAlpha=.9*Math.sin(p*Math.PI);c.fillStyle='#ffe49c';
    const x=(j===1?-1:1)*(22+5*j),y=3-24*p;
    c.fillRect(x-3,y,7,2);c.fillRect(x,y-3,2,7);
  }
  c.restore();
}
