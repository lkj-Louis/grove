const $ = id=>document.getElementById(id);
const paths={
  play:'M6 4 L20 12 6 20 Z',pause:'M8 5V19 M16 5V19',
  split:'M4 12H9Q11 12 11 10V7Q11 5 14 5H19M16 2L19 5 16 8M11 10V17Q11 19 14 19H19M16 16L19 19 16 22',
  expand:'M4 9V4H9 M15 4H20V9 M20 15V20H15 M9 20H4V15',
  desk:'M3 16H21V4H3ZM8 20H16M12 16V20M7 8L9 10 7 12 M12 12H16',
  meeting:'M7 12A5 3 0 1 0 17 12A5 3 0 1 0 7 12M12 3a1.5 1.5 0 1 1-.01 0M3.5 8a1.5 1.5 0 1 1-.01 0M20.5 8a1.5 1.5 0 1 1-.01 0M6 17a1.5 1.5 0 1 1-.01 0M18 17a1.5 1.5 0 1 1-.01 0',
  queue:'M9 5H20M9 12H20M9 19H20M3 5L4 6 6 3M3 12L4 13 6 10M3 19L4 20 6 17',
  rest:'M20.5 14.5A9 9 0 0 1 9.5 3.5A9 9 0 1 0 20.5 14.5ZM17 4V10M14 7H20',
  wander:'M5 14C1 10 4 2 7 3C10 4 10 11 8 13ZM5 17L8 16 8 19Q5 21 5 17M19 16C23 12 20 4 17 5C14 6 14 13 16 15ZM19 19L16 18 16 21Q19 23 19 19',
  books:'M3 4H7V20H3ZM7 6H11V20H7ZM13 5L17 4 21 19 17 20Z',
  next:'M4 12H20M13 5L20 12 13 19',back:'M20 12H4M11 5L4 12 11 19',
  down:'M5 9L12 16 19 9',save:'M12 3V15M7 10L12 15 17 10 M4 16V20H20V16',
  external:'M5 19L19 5M6 5H19V18',close:'M5 5L19 19M19 5L5 19',
  zoom:'M15 15L21 21 M17 10A7 7 0 1 1 3 10A7 7 0 0 1 17 10M7 10H13M10 7V13',
  light:'M9 17C9 14 5 13 5 9A7 7 0 0 1 19 9C19 13 15 14 15 17ZM9 20H15M11 22H13M12 17V11M9 8L12 11 15 8',
  compass:'M22 12A10 10 0 1 1 2 12A10 10 0 0 1 22 12 M16 7L14 14 7 17 10 10Z M12 12H12.01',
  tree:'M12 2L6 9H9L4 15H8L2 20H22L16 15H20L15 9H18ZM12 20V23'
};
function icon(k){
  if(k==='sprig')return '<svg aria-hidden="true" viewBox="0 0 39 26" fill="currentColor"><path fill="none" stroke="currentColor" stroke-width="1.5" d="M2 23Q21 21 32 6"/><path d="M9 22Q1 13 6 9Q13 13 9 22M17 18Q10 9 16 4Q21 11 17 18M23 14Q20 2 34 2Q33 10 23 14M13 21Q22 17 27 23Q18 27 13 21M22 16Q32 10 38 14Q32 20 22 16"/></svg>';
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(k==='pause'?3:k==='light'||k==='tree'||k==='compass'?1.1:1.7)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
}
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
function woods(){
  let seed=2301;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  let s='<svg viewBox="0 0 1500 640" preserveAspectRatio="xMinYMax slice" fill="#081f17"><defs><path id="fir" d="M0 0Q-9 32-26 49L-14 46Q-24 68-41 78L-24 74Q-37 96-51 103L-33 100Q-44 122-65 134L-37 128Q-54 152-79 160L-9 158V194H9V158L72 161Q52 149 39 129L62 135Q44 118 34 99L48 105Q31 86 26 74L40 80Q19 58 15 44L24 50Z"/></defs>';
  for(let i=0;i<3;i++){
    s+='<g opacity="'+[.13,.24,.42][i]+'">';
    for(let x=-10;x<1600;x+=40+random()*37){
      const v=.46+random()*.65+Math.max(0,(210-x)/280)-i*.08;
      s+='<use href="#fir" transform="translate('+x+' '+(659+35*i-v*177)+') scale('+v+')"/>';
    }
    s+='</g>';
  }
  for(let i=0;i<95;i++){
    const x=random()*1500,y=random()*630;
    s+='<circle cx="'+x+'" cy="'+y+'" r="'+(.6+random()*1.8)+'" fill="#ffde96" opacity="'+(.12+random()*.49)+'"/>';
  }
  document.querySelector('.wood').innerHTML=s+'</svg>';
}
woods();
const tones=['#f7dfa5','#e2e6e0','#bae2d0','#ded1f4','#bedaf7'];
const faceIndex={hydrogen:0,astra:1,sol:2,neon:3,dsh:4};
const faces=cast.map(a=>asset('art/full-'+a.key+'.png'));
const faceSrc=k=>faces[faceIndex[k]];
const portrait=i=>'<span class="portrait" style="--tone:'+tones[i]+'"><img src="'+faces[i]+'" alt=""></span>';

const labels=names.map((n,i)=>{
  let a=document.createElement('button');a.className='actor';a.style.setProperty('--tint',cast[i].color);
  a.setAttribute('aria-label','认识 '+n);a.innerHTML='<span>'+n+'</span>';a.onclick=()=>profile(i);$('labels').append(a);
  let b=document.createElement('button');b.innerHTML=portrait(i)+'<div><strong>'+n+'</strong><small>'+roles[i]+icon('external')+'</small></div>';
  b.onclick=a.onclick;$('team').append(b);return a;
});
const room=newRoom(),ctx=$('map').getContext('2d',{alpha:false}),big=$('big'),modal=$('modal'),body=$('body');
const modes={desk:'各自工作',meeting:'圆桌开会',queue:'排队派工',rest:'额度休整',wander:'大厅漫步'};
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
let pause=reduced.matches, loaded=false, visible=true, last=0, prevMode='';
const buttons={};
for(const [id,title] of Object.entries(modes)){
  let b=document.createElement('button');b.id=id+'Btn';b.innerHTML=icon(id)+'<span>'+title+'</span>';
  b.onclick=()=>startMode(id);buttons[id]=b;$('modes').append(b);
}
function setTool(el,k,label){el.innerHTML=icon(k);el.title=label;el.setAttribute('aria-label',label)}
function pauseUI(){
  setTool($('pause'),pause?'play':'pause',pause?'继续演示':'暂停演示');
  setTool($('expand'),big.open?'close':'expand',big.open?'退出放大':'放大地图');
}
function startMode(id){
  room.select(id);pause=false;last=0;
  if(reduced.matches){
    room.advance({desk:11,meeting:11,queue:6,rest:12,wander:6.5}[id]);
    pause=true;
  }
  pauseUI();renderRoom();panMap();
}
function panMap(instant=false){
  if(!big.open)return;
  const viewport=document.querySelector('.view');
  const centre={desk:.325,meeting:.535,queue:.54,wander:.60,rest:.82}[room.mode];
  viewport.scrollTo({left:centre*viewport.scrollWidth-viewport.clientWidth/2,behavior:instant||reduced.matches?'instant':'smooth'});
}
let lastLayout='';
function placeNames(width){
  const spots=room.members.filter(a=>a.action!=='walk');
  const key=[width,big.open,room.mode,...spots.map(a=>[a.i,a.x,a.y,a.action])].join('|');
  if(key===lastLayout)return;
  lastLayout=key;
  labels.forEach(el=>el.firstChild.style.removeProperty('translate'));
  if(room.mode!=='wander')return;
  const k=width/1280,places=[];
  const stage=document.querySelector('.field').getBoundingClientRect();
  const faces=spots.map(a=>({x:a.x*k,y:(a.y-a.nameTagOffset*.53)*k,w:58*a.scale*k,h:97*a.scale*k}));
  const pads=spots.map(a=>{
    const el=labels[a.i].firstChild,rect=el.getBoundingClientRect();
    return {el,point:{x:rect.left+rect.width/2-stage.left,y:rect.top+rect.height/2-stage.top,w:rect.width,h:rect.height},feet:a.y*k};
  });
  for(const {el,point,feet} of pads){
    const below=feet+point.h*.5+4;
    const positions=[[point.x,point.y],[point.x,below],[point.x-point.w*.35,point.y-4],
      [point.x+point.w*.35,point.y-4],[point.x,point.y-point.h-4]];
    for(const y of [point.y,below,point.y-point.h-4,below+point.h+4]){
      for(const dx of [.52,-.52,.8,-.8,1,-1])positions.push([point.x+point.w*dx,y]);
    }
    const pair=positions.find(([x,y])=>x>=point.w*.5&&x<=width-point.w*.5&&y>point.h*.5&&y<stage.height-point.h*.5&&
      ![...places,...faces].some(b=>Math.abs(x-b.x)<(point.w+b.w)*.5+3&&Math.abs(y-b.y)<(point.h+b.h)*.5+2));
    if(pair){
      const [x,y]=pair;
      el.style.translate=(x-point.x)+'px '+(y-point.y)+'px';
      places.push({...point,x,y});
    }
  }
}

function renderRoom(){
  if(!loaded)return;
  if(room.mode!==prevMode){
    for(const [id,b] of Object.entries(buttons))b.setAttribute('aria-pressed',id===room.mode);
    prevMode=room.mode;
  }
  room.paint(ctx);
  const speaking=room.speaker();
  let note='';
  theaterUI();
  if(room.mode==='queue')note=speaking<0?'排队领取任务':names[speaking]+' 接到任务';
  if(room.mode==='rest')note=room.members[3].action==='rest'?'Neon 正在休息':'Neon 额度用尽，前往休息室';
  if($('notice').textContent!==note)$('notice').textContent=note;
  const width=document.querySelector('.field').clientWidth;
  const small=width<620;
  for(const a of room.members){
    const el=labels[a.i],seat=a.action==='seat',front=(seat||a.action==='desk'&&width<480)&&a.i>2;
    let h=seat?meetingPoses[a.key][1]*a.scale:a.nameTagOffset;
    if(!front) h+=4;
    if(a.action==='rest')h=88;
    const anchor=a.action==='rest'&&a.i===3?restPosition(a,room.time):a;
    el.style.height=h/7.2+'%';el.style.left=anchor.x/12.8+'%';el.style.top=anchor.y/7.2+'%';
    const align=a.i===3?-1:1;
    el.firstChild.style.marginLeft=front&&width<500?align*(a.action==='desk'?10:14)+'px':'';
    el.className='actor'+(front?' front':'')+(a.action==='walk' || (small && a.target?.startsWith('CLAIM') && a.action==='idle' && a.i!==speaking)?' walk':'')+(speaking===a.i?' speaking':'');
  }
  placeNames(width);
}
function step(now){
  if(visible&&!document.hidden&&!modal.open&&!$('flow-dialog').open&&!pause&&loaded){
    if(!last||now-last>=32){
      room.advance(last?Math.min(.12,(now-last)/1000):0);last=now;renderRoom();
    }
  }else last=0;
  requestAnimationFrame(step);
}
$('pause').onclick=()=>{pause=!pause;pauseUI()};
$('expand').onclick=()=>{
  if(big.open)return big.close();
  $('frameSlot').style.minHeight=$('stage').offsetHeight+'px';big.append($('stage'));big.showModal();pauseUI();panMap(true);$('expand').focus({preventScroll:true});renderRoom();
};
big.onclose=()=>{if(big.open)return;$('frameSlot').append($('stage'));$('frameSlot').style.minHeight='';pauseUI();$('expand').focus({preventScroll:true});renderRoom()};
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting}).observe($('stage'));
new ResizeObserver(()=>renderRoom()).observe($('painting'));
for(const d of [big,modal])d.onclick=e=>{
  if(e.target!==d)return;
  const r=d.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
};
pauseUI();
painted.then(()=>{loaded=true;renderRoom();requestAnimationFrame(step)}).catch(()=>{
  $('notice').textContent='画面未载入，请重新打开展厅';
});
const platforms=['Gemini','GPT','GPT','Gemini','DeepSeek'];
let flip=null;
function box(title,wide=false){
  body.classList.remove('phoneScan','ringView');flip=null;$('title').textContent=title;$('controls').replaceChildren();body.replaceChildren();
  modal.classList.remove('article');modal.classList.toggle('wide',wide);
  if(!modal.open)modal.showModal();
  body.scrollTo(0,0);
}
modal.querySelector('.close').onclick=()=>modal.close();
modal.onclose=()=>{if(modal.open)return;flip=null;body.querySelector('video')?.pause();body.replaceChildren()};
const met=[0,0,0,0,0];
function profile(i){
  box('成员名册');
  const [opening,intro,motto]=bios[i],count=met[i]++;
  const hello=count?greetings[i][(count-1)%greetings[i].length]:opening;
  body.innerHTML='<div class="profile">'+portrait(i)+'<div><strong>'+nick[i]+' <span>'+names[i]+'</span></strong><div class="hint">'+platforms[i]+' · '+roles[i]+'</div></div></div><div class="quote"><strong>'+hello+'</strong><p>'+intro+'</p><b>'+motto+'</b></div><div class="forms"><button class="secondary">回到办公室</button><button class="primary">下一位成员 '+icon('next')+'</button></div>';
  body.querySelector('.secondary').onclick=()=>modal.close();
  body.querySelector('.primary').onclick=()=>{profile((i+1)%5);body.querySelector('.primary').focus({preventScroll:true})};
}
$('handbook').onclick=()=>article(0);
let cueId='';
function theaterUI(){
  const stage=$('theater'),open=room.mode==='meeting';
  if(stage.hidden===open)stage.hidden=!open;
  if(!open){cueId='';return}
  const key=[room.play,room.line,room.seated].join('-');
  if(key===cueId)return;
  cueId=key;
  const story=plays[room.play],pos=room.line,[who,phrase]=story.cues[pos];
  $('topic').textContent='剧情演示 · '+story.title;
  $('dialogue').hidden=!room.seated;$('skip').hidden=room.seated;
  if(!room.seated)return;
  if(!big.open&&pos===0)requestAnimationFrame(()=>{
    const stage=$('stage'),rect=stage.getBoundingClientRect();
    if(room.mode==='meeting'&&rect.bottom>innerHeight-8&&rect.top>0&&rect.top<innerHeight*.68)stage.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
  });
  $('voice').innerHTML=who>=0?portrait(who):icon('meeting');
  $('speaker').textContent=who>=0?nick[who]+' · '+names[who]:'会议提案';
  $('words').textContent=phrase;$('lineCount').textContent=(pos+1)+' / '+story.cues.length;
  $('cuePrev').disabled=pos===0;
  $('cueNext').textContent=who<0?'下一场':'下一句';
}
function cueJump(cmd){
  room.cueJump(cmd);
  renderRoom();
}
$('skip').onclick=()=>{room.advance(16);cueJump('first')};
$('cueNext').onclick=()=>cueJump(1);
$('cuePrev').onclick=()=>cueJump(-1);
$('replay').onclick=()=>{pause=reduced.matches;pauseUI();cueJump('first')};


$('tour').onclick=()=>{
  box('一分钟走进古树办公室',true);
  const v=document.createElement('video');v.controls=true;v.setAttribute('aria-label','古树办公室导览，配乐与画面字幕');v.playsInline=true;
  v.src=asset('files/tour.mp4');body.append(v);v.play().catch(()=>{});
};
const historyItems=[
 ['原作','Star Office UI','从一间小房间开始','最初的开源办公室里，只有一位像素角色。书桌、沙发和床留在同一个画面里，工作状态一眼就能看见。','origin.jpg'],
 ['V0','12 月 11 日 · 动工原版','五个人，四张空桌','古树已经有了，五人还站在大厅里。左边的四张工桌空着，今天叫 Neon 的同事，名牌上还写着 Runner。','initial.png'],
 ['V4','工作台初版','让人和工位对得上','四位成员坐进左边的工位，右边多了一份名册。地图下面开始出现可以直接点选的场景演示。','v3.jpg'],
 ['V9','首页重排','先看今天的工作','打开办公室，就能看到今天的进度、谁在忙和最近的项目。想看额度时，再点开成员旁边的小圆环。','v4.jpg'],
 ['V12.1','日常使用','把提醒带出办公室','地图上能看到工位里的动作，成员状态和额度留在旁边。关掉网页后，Mac 菜单栏的五星还会提醒我回来确认。','v6.jpg'],
 ['项目分工','V12.2','把验收也排进流程','同一项目的不同阶段可以交给不同的人。需求、制作、复核分别安排，关键节点等我看过再继续。','desk09.jpg'],
 ['额度与线路','V12.2','一个圆环，两段额度','首页把 GPT 的两段剩余额度放在同一个图标里。上弧看 5 小时，下弧看本周。想知道多久恢复，再到这里看各平台的额度、重置倒计时和线路情况。','overview.png']
];
const historyPath=i=>'art/'+historyItems[i][4];
$('ringStory').onclick=()=>reader(['art/rings.png','art/overview.png','art/desk12.jpg'],0,
  i=>['首页 · GPT 额度环','额度与线路 · 三个平台','附页 · 消费明细'][i],null,true);
let chosen=0;
const versions=historyItems.map(([v],i)=>{
  let b=document.createElement('button');b.textContent=v;b.onclick=()=>change(i);$('tabs').append(b);return b;
});
function change(i){
  chosen=i;
  $('history').classList.toggle('has-lines',i===6);
  $('ringStory').hidden=i!==6;
  $('device').hidden=![1,4,5].includes(i);
  const [v,tag,title,text,file]=historyItems[i];
  $('shot').src=asset(historyPath(i));$('shot').alt=v+' · '+title;$('edition').textContent=v+'　/　'+tag;
  $('chapter').textContent=title;$('story').textContent=text;
  versions.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  $('count').textContent=String(i+1).padStart(2,'0')+'　/　'+String(versions.length).padStart(2,'0');
}
$('device').onclick=()=>reader([historyPath(chosen),({1:'art/initial-mobile.png',4:'read/s07.jpg',5:'read/s10.jpg'})[chosen]],1,j=>{
    body.classList.toggle('phoneScan',j===1);
    return historyItems[chosen][0]+(j?' · 手机留档':' · 电脑留档');
  });
const shift=n=>change((chosen+n+versions.length)%versions.length);
$('before').onclick=()=>shift(-1);$('after').onclick=()=>shift(1);
$('history').onclick=()=>reader(historyItems.map((_,j)=>historyPath(j)),chosen,i=>{change(i);return historyItems[i][0]+' · '+historyItems[i][2]});
change(0);
const titles=['3 分钟体验手册','一些小巧思','项目全案报告','专业评审资料说明','核心规则设计样本','统计图表与双端实景图集'];
titles.forEach((t,i)=>{
  let b=document.createElement('button'),n=books[i].length+' 页';
  if(i<3){
    b.className='volume';b.innerHTML='<span class="cover" style="--cover:'+['#285344','#8a5133','#314b5f'][i]+'">'+icon(['compass','light','tree'][i])+'</span><span><strong>'+t+'</strong><small>'+['第一次逛办公室','我为什么这样设计','从原型到日常使用'][i]+'</small><b>'+n+'　翻阅 '+icon('next')+'</b></span>';
  }else{b.className='extra';b.innerHTML=t+'<small>'+n+icon('next')+'</small>'}
  b.onclick=()=>article(i);
  $(i<3?'mainBooks':'extras').append(b);
});
function reader(files,j,title,back=null,ring=false){
  box('',true);
  const img=new Image();img.className='page';body.append(img);
  $('controls').innerHTML='<button id="back" aria-label="上一页">'+icon('back')+'</button><span id="number" role="status"></span><button id="next" aria-label="下一页">'+icon('next')+'</button><button id="zoom"></button>';
  let detail;
  if(ring){
    body.classList.add('ringView');
    detail=document.createElement('div');detail.className='ring-note';
    detail.innerHTML='<div class="ring-caption"><strong>GPT 共享额度</strong><span>Astra 与 Sol 共用</span><small>12 月 13 日 · 首页留档</small></div><svg aria-hidden="true" viewBox="0 0 32 32"><rect x="12" y="12" width="8" height="8" rx="2" fill="#aeb9b2" transform="rotate(45 16 16)"/></svg><div class="ring-lines"><span>上弧　5 小时 <b>剩余 96%</b></span><span>下弧　每周 <b>剩余 53%</b></span></div>';
    const svg=detail.querySelector('svg');
    for(const [a,z,pct] of [[216,324,96],[192,-12,53]]){
      const xy=d=>[16+12*Math.cos(d*Math.PI/180),16+12*Math.sin(d*Math.PI/180)].join(' ');
      const d='M'+xy(a)+' A12 12 0 '+(Math.abs(z-a)>180?1:0)+' '+(z>a?1:0)+' '+xy(z);
      for(const rail of [true,false]){
        const path=document.createElementNS(svg.namespaceURI,'path');
        path.setAttribute('d',d);path.setAttribute('pathLength','100');
        path.setAttribute('stroke',rail?'#d7ddd4':'#53665b');
        if(!rail)path.setAttribute('stroke-dasharray',pct+' 100');
        svg.append(path);
      }
    }
    body.prepend(detail);
  }
  const setZoom=on=>{if(detail)detail.hidden=j!==0||on;img.classList.toggle('zoom',on);$('zoom').innerHTML=icon(on?'expand':'zoom')+(on?'适宽':'放大')};
  flip=n=>{
    if(j+n<0||j+n>=files.length)return;
    j+=n;setZoom(false);$('title').textContent=title(j);img.alt=$('title').textContent+' · 第 '+(j+1)+' 页';
    $('back').disabled=j===0;$('next').disabled=j===files.length-1;
    $('number').textContent=(j+1)+' / '+files.length;img.src=asset(files[j]);body.scrollTo(0,0);
  };
  $('back').onclick=()=>flip(-1);$('next').onclick=()=>flip(1);
  img.onclick=$('zoom').onclick=e=>{
    const r=img.getBoundingClientRect(),on=!img.classList.contains('zoom');
    const x=e.currentTarget===img?(e.clientX-r.left)/r.width:.5;
    const y=e.currentTarget===img?(e.clientY-r.top)/r.height:(body.scrollTop+body.clientHeight/2)/r.height;
    setZoom(on);body.scrollTo(x*img.width-body.clientWidth/2,y*img.height-body.clientHeight/2);
  };
  let touch;
  img.ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null};
  img.ontouchend=e=>{
    if(!touch||img.classList.contains('zoom')||window.visualViewport?.scale>1)return;
    let t=e.changedTouches[0],dx=t.clientX-touch.clientX,dy=t.clientY-touch.clientY;
    if(Math.abs(dx)>65&&Math.abs(dx)>2*Math.abs(dy))flip(dx>0?-1:1);
  };
  if(back){
    const b=document.createElement('button');b.textContent='正文';b.onclick=back;
    $('controls').prepend(b);
  }
  flip(0);
}
modal.onkeydown=e=>{
  if(flip&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();flip(e.key==='ArrowLeft'?-1:1)}
};

function article(i,top=0,large=false){
  box(titles[i]);modal.classList.add('article');
  const a=document.createElement('article');a.classList.toggle('larger',large);a.innerHTML=texts[i];
  a.querySelectorAll('h1,h2,h3').forEach(h=>{
    h.innerHTML=h.innerHTML.replace(/AI 赛博公司|古树办公室|使用体验手册|「AI 赛博公司」/g,m=>'<span class="term">'+m+'</span>');
  });
  const back=()=>{const pos=body.scrollTop;return ()=>article(i,pos,a.classList.contains('larger'))};
  const imgs=[...a.querySelectorAll('img')],src=imgs.map(img=>img.dataset.art);
  imgs.forEach((img,j)=>{
    img.src=asset(src[j]);
    const link=document.createElement('button');link.className='ill';
    link.setAttribute('aria-label','放大查看 · '+img.alt);
    link.title='点开放大，拖动查看';
    link.onclick=e=>openPlate(imgs,j,e);
    img.replaceWith(link);link.append(img);
    link.insertAdjacentHTML('beforeend','<span class="loupe" aria-hidden="true">'+icon('zoom')+'</span>');
  });
  body.append(a);
  const tools=$('controls');
  tools.innerHTML='<button id="larger">大字</button><button id="paper">'+icon('books')+'原版翻页</button>';
  const update=()=>{$('larger').textContent=a.classList.contains('larger')?'标准字':'大字'};
  $('larger').onclick=()=>{a.classList.toggle('larger');update()};
  $('paper').onclick=()=>reader(books[i],0,()=>titles[i],back());
  update();
  body.scrollTop=top;
  if(top)Promise.allSettled(imgs.map(img=>img.decode())).then(()=>{if(a.isConnected)body.scrollTop=top});
}
