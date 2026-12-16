// The article stays open under this dialog, so returning keeps its exact
// position, text size and focus. Coordinates are in original image pixels.
const openPlate=(()=>{
  const dlg=$('plate'),view=$('plateView'),photo=$('plateImage'),fit=$('plateFit'),
    less=$('plateLess'),more=$('plateMore'),prev=$('platePrev'),next=$('plateNext');
  let images=[],index=0,scale=1,min=1,w=0,h=0,x=0,y=0,epoch=0;
  const points=new Map(),cap=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const limit=(v,n,extent)=>extent<n?(n-extent)/2:cap(v,n-extent,0);
  const mid=()=>[view.clientWidth/2,view.clientHeight/2];
  const ready=()=>!!w && dlg.open;
  const atFit=()=>scale<=min+.00001;
  function paint(){
    if(!ready())return;
    const W=w*scale,H=h*scale;
    x=limit(x,view.clientWidth,W);y=limit(y,view.clientHeight,H);
    photo.style.width=W+'px';photo.style.height=H+'px';
    photo.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';
    view.dataset.fit=String(atFit());
    $('platePct').textContent=Math.round(scale*100)+'%';
    fit.textContent=atFit()?'看细节':'看全图';
    less.disabled=atFit();more.disabled=scale>=4;
  }
  function zoom(z,to=mid(),from=to){
    if(!ready())return;
    z=cap(z,min,4);
    x=to[0]-(from[0]-x)*z/scale;y=to[1]-(from[1]-y)*z/scale;
    scale=z;paint();
  }
  function measure(){
    min=Math.min(1,view.clientWidth/w,view.clientHeight/h);
  }
  const natural=()=>Math.max(1,min*1.36);
  function toggle(point=mid()){
    zoom(atFit()?natural():min,mid(),point);
  }
  async function show(j,focus){
    if(j<0||j>=images.length)return;
    const turn=++epoch;points.clear();index=j;w=0;photo.hidden=true;
    const source=images[j];
    $('plateTitle').textContent=source.alt;
    $('plateCount').textContent=(j+1)+' / '+images.length;
    prev.disabled=j===0;next.disabled=j===images.length-1;
    photo.alt=source.alt;photo.src=source.src;
    view.setAttribute('aria-busy','true');
    try{await photo.decode()}catch{
      if(turn===epoch){$('plateTitle').textContent='暂时无法显示这张图';view.removeAttribute('aria-busy')}
      return;
    }
    if(turn!==epoch||!dlg.open)return;
    w=photo.naturalWidth;h=photo.naturalHeight;measure();
    // A full chart is legible on a wide display. Narrow screens need a
    // detail view around the selected point, at a comfortable reading size.
    const chart=/^read\/g.*\.webp$/.test(source.dataset.art);
    const opening=chart?Math.max(min,Math.min(1,1500/w)):natural();
    scale=focus ? (chart&&min*w>=1200?min:opening) : min;
    const [fx,fy]=focus||[.5,.5];
    x=view.clientWidth/2-fx*w*scale;y=view.clientHeight/2-fy*h*scale;
    paint();photo.hidden=false;view.removeAttribute('aria-busy');
  }
  $('plateExit').onclick=()=>dlg.close();
  dlg.onclose=()=>{if(!dlg.open){epoch++;w=0;images=[];points.clear();photo.removeAttribute('src')}};
  dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
  prev.onclick=()=>show(index-1);next.onclick=()=>show(index+1);
  more.onclick=()=>zoom(scale*1.4);less.onclick=()=>zoom(scale/1.4);
  fit.onclick=()=>toggle();
  dlg.onkeydown=e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||!ready())return;
    const directions={ArrowRight:[-96,0],ArrowLeft:[96,0],ArrowDown:[0,-96],ArrowUp:[0,96]};
    if(e.key==='='||e.key==='+')zoom(scale*1.4);
    else if(e.key==='-')zoom(scale/1.4);
    else if(e.key==='0')zoom(min);
    else if(e.key==='1')zoom(1);
    else if(directions[e.key]){
      const [a,b]=directions[e.key];
      if(atFit()&&a)show(index-Math.sign(a));else{x+=a;y+=b;paint()}
    }else return;
    e.preventDefault();
  };
  const local=e=>{const r=view.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
  view.addEventListener('wheel',e=>{
    if(!ready())return;
    e.preventDefault();
    if(!e.ctrlKey&&e.deltaX!==0){x-=e.deltaX;y-=e.deltaY;paint();return}
    const factor=e.deltaMode===1?28:e.deltaMode===2?110:1;
    zoom(scale*Math.exp(-cap(e.deltaY*factor,-150,150)*(e.ctrlKey ? .01 : .0028)),local(e));
  },{passive:false});
  function gesture(){
    const [a,b]=[...points.values()];
    return b?{p:[(a[0]+b[0])/2,(a[1]+b[1])/2],d:Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))}:{p:a,d:1};
  }
  let down,dragged,pinch;
  view.onpointerdown=e=>{
    if(!ready()||e.button!==0||points.size>=2)return;
    view.setPointerCapture(e.pointerId);
    const p=local(e);points.set(e.pointerId,p);
    if(points.size===1){down=p;pinch=dragged=false}
    else pinch=dragged=true;
  };
  view.onpointermove=e=>{
    if(!points.has(e.pointerId))return;
    const a=gesture(),p=local(e);
    points.set(e.pointerId,p);
    const b=gesture();
    if(!dragged&&Math.hypot(p[0]-down[0],p[1]-down[1])>4)dragged=true;
    if(dragged){view.classList.add('grabbing');zoom(scale*b.d/a.d,b.p,a.p)}
  };
  function end(e){
    if(!points.delete(e.pointerId)||points.size)return;
    view.classList.remove('grabbing');
    if(e.type!=='pointerup')return;
    const p=local(e),dx=p[0]-down[0],dy=p[1]-down[1];
    if(!dragged)toggle(p);
    else if(!pinch&&atFit()&&Math.abs(dx)>70&&Math.abs(dx)>2*Math.abs(dy))show(index-Math.sign(dx));
  }
  view.onpointerup=view.onpointercancel=view.onlostpointercapture=end;
  let oldWidth=0,oldHeight=0;
  new ResizeObserver(()=>{
    if(ready()){
      const fitted=atFit();measure();
      zoom(fitted?min:scale,mid(),oldWidth?[oldWidth/2,oldHeight/2]:mid());
    }
    oldWidth=view.clientWidth;oldHeight=view.clientHeight;
  }).observe(view);
  return (all,j,e)=>{
    const node=all[j],r=node.getBoundingClientRect();
    // Only a tap on the illustration seeks a point. The corner control
    // and keyboard open at its centre.
    const fitRatio=Math.min(r.width/node.naturalWidth,r.height/node.naturalHeight);
    const visibleW=node.naturalWidth*fitRatio,visibleH=node.naturalHeight*fitRatio;
    const focus=e.detail&&e.target===node&&visibleW&&visibleH?
      [cap(.5+(e.clientX-r.left-r.width/2)/visibleW,0,1),cap(.5+(e.clientY-r.top-r.height/2)/visibleH,0,1)]:[.5,.5];
    images=all;
    dlg.showModal();oldWidth=view.clientWidth;oldHeight=view.clientHeight;
    show(j,focus);
  };
})();
