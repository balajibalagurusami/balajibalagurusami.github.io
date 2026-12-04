
const L=8, GAP=3, P=270, EQ=1e-8;
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
export function q1BeamModel(first){
  const a=clamp(first,0,L-GAP), b=a+GAP;
  const RB=P*(a+b)/L, RA=2*P-RB;
  const v=(x,side=1)=>RA-P*([a,b].filter(p=>side<0?p<x-EQ:p<=x+EQ).length);
  const m=x=>RA*x-P*(Math.max(0,x-a)+Math.max(0,x-b));
  const points=[...new Set([0,a,b,L])];
  const spans=points.slice(0,-1).map((lo,i)=>{
    const hi=points[i+1], vl=v(lo,1), vr=v(hi,-1);
    return {lo,hi,vl,vr};
  });
  const vPeak=Math.max(...spans.flatMap(({vl,vr})=>[Math.abs(vl),Math.abs(vr)]));
  const mPeak=Math.max(m(a),m(b));
  return {a,b,P,RA,RB,v,m,spans,vPeak,mPeak};
}
const f=(n,d=2)=>new Intl.NumberFormat('en-IN',{minimumFractionDigits:d,maximumFractionDigits:d}).format(Math.abs(n)<0.000001?0:n);
const signed=n=>(n>0.000001?'+':'')+f(n);
const css=`
:host{display:block;margin:1rem 0;color:#17324a;--surface:#fff;--pale:#eff7f7;--line:#c6d9e1;--muted:#435d71;--shear:#077777;--moment:#2359a3;--load:#9b4420}
*{box-sizing:border-box}.panel{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:clamp(10px,3vw,18px);min-width:0}
h2{font-size:1.3rem;line-height:1.25;margin:0 0 .35rem}p{margin:.45rem 0}.lede,.hint{color:var(--muted);font-size:.9rem}.bar{display:flex;flex-wrap:wrap;justify-content:space-between;gap:.3rem .8rem;align-items:center;margin-top:.75rem}.position{display:flex;justify-content:space-between;gap:.4rem;flex-wrap:wrap}
label{font-weight:650}.readout{font-variant-numeric:tabular-nums;font-weight:650}.switch{font-size:.88rem;display:inline-flex;flex-wrap:nowrap;align-items:center;gap:.35rem;min-height:36px}
input[type=range]{display:block;width:100%;margin:.25rem 0;min-height:34px;accent-color:var(--shear);cursor:pointer;padding:0}
input[type=checkbox]{accent-color:var(--shear);width:1rem;height:1rem;margin:0}button{font:600 .84rem/1.2 system-ui,sans-serif;color:inherit;border:1px solid var(--line);border-radius:7px;background:var(--pale);padding:.4rem .65rem;cursor:pointer;min-height:38px}
button:hover{border-color:var(--shear)}:focus-visible{outline:2px solid var(--moment);outline-offset:3px}.presets{display:flex;gap:.4rem;flex-wrap:wrap;margin:.35rem 0 .65rem}
figure{margin:.5rem 0}figcaption{font-weight:700;font-size:.92rem;margin-top:.65rem}svg{display:block;width:100%;height:auto;font:13px system-ui,sans-serif;overflow:visible}svg text{fill:currentColor}svg .dim{fill:var(--muted)}svg .axis{stroke:var(--muted);stroke-width:1}svg .grid{stroke:var(--line);stroke-width:1}svg .cmark{stroke:var(--load);stroke-width:1;stroke-dasharray:4 3}svg .shear{stroke:var(--shear);fill:none}svg .moment{stroke:var(--moment);fill:none}svg .shearfill{fill:var(--shear);opacity:.1}svg .momentfill{fill:var(--moment);opacity:.1}
svg .load{stroke:var(--load);fill:none;stroke-width:2.2}svg .loadtext{fill:var(--load);font-weight:700}svg .peak{fill:var(--moment)}svg .dot{fill:var(--shear)}#beam{touch-action:none;cursor:ew-resize;user-select:none;background:var(--pale);border-radius:7px}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(143px,100%),1fr));gap:.5rem;margin:.75rem 0}.cell{background:var(--pale);border:1px solid var(--line);border-radius:7px;padding:.45rem .55rem}.cell small,.cell output{display:block}.cell output{font-weight:750;font-size:.96rem;font-variant-numeric:tabular-nums}.cell .aux{color:var(--muted)}
details{font-size:.89rem;margin-top:.6rem}summary{cursor:pointer;color:var(--muted);font-weight:650}
@media(prefers-color-scheme:dark){:host{color:#e6f2f7;--surface:#17242e;--pale:#203440;--line:#496472;--muted:#b7cbd8;--shear:#70ddd0;--moment:#9ec7ff;--load:#ffb092}}
@media print{:host{display:none!important}}
`;
const X=x=>46+x*418/L, T=x=>Number(x).toFixed(3);
const yline=(x,y1,y2,cls='grid')=>'<path class="'+cls+'" d="M'+T(X(x))+' '+y1+'V'+y2+'"/>';
const txt=(x,y,s,anchor='middle',cls='')=>'<text x="'+T(x)+'" y="'+y+'" text-anchor="'+anchor+'" class="'+cls+'">'+s+'</text>';
const rect=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="transparent"/>';
const path=(d,cls,extra='')=>'<path class="'+cls+'" d="'+d+'" '+extra+'/>';
function beamSvg(o){
  let r=path('M46 87H464','axis');
  for(const x of [0,L]){
    const p=X(x);r+=path('M'+p+' 88l-7 11h14z','axis','fill="none"');
  }
  for(const x of [o.a,o.b]){
    const p=X(x);r+=path('M'+p+' 23V86l-4 -6m4 6 4 -6','load');
  }
  const pair=(o.a+o.b)/2, px=X(pair);
  r+=txt(clamp(px,106,405),17,f(o.P,0)+' kN each','middle','loadtext');
  r+=txt(X(0),117,'A')+txt(X(L),117,'B');
  return r+rect(0,0,500,125);
}
function graphSvg(o,moment){
  const zero=moment?109:69, limit=moment?900:500;
  const Y=v=>zero-v*(moment?77:50)/limit, M=(x,v)=>T(X(x))+' '+T(Y(v));
  const top=moment?20:16, bottom=moment?109:119;
  let r='';
  for(const x of [0,2,4,6,8]){
    r+=yline(x,top,bottom)+txt(X(x),141,x===8?'8 m':x,'middle','dim');
  }
  r+=yline(o.a,top,bottom,'cmark');
  for(const value of (moment?[limit,limit/2,0]:[limit,0,-limit])){
    r+=path('M46 '+T(Y(value))+'H464',value?'grid':'axis')+txt(42,Y(value)+4,f(value,0),'end','dim');
  }
  if(moment){
    let d='M'+M(0,0);
    for(const {hi} of o.spans)d+='L'+M(hi,o.m(hi));
    r+=path(d+'Z','momentfill')+path(d,'moment','stroke-width="2.5" stroke-linejoin="round"');
    r+='<circle class="peak" cx="'+T(X(o.a))+'" cy="'+T(Y(o.m(o.a)))+'" r="4"/>';
  }else{
    let d='M'+M(0,0);
    for(const {lo,hi,vl,vr} of o.spans){d+='L'+M(lo,vl)+'L'+M(hi,vr)}
    d+='L'+M(L,0);
    r+=path(d+'Z','shearfill')+path(d,'shear','stroke-width="2.5" stroke-linejoin="round"');
    r+='<circle class="dot" cx="'+T(X(o.a))+'" cy="'+T(Y(o.v(o.a)))+'" r="3.5"/>';
  }
  return r;
}
if(typeof customElements!=='undefined'){
 class Q1LoadMover extends HTMLElement{
  connectedCallback(){
    if(this.shadowRoot)return;
    const root=this.attachShadow({mode:'open'});
    root.innerHTML=`<style>${css}</style><section class="panel" aria-labelledby="title">
      <h2 id="title">Move the wheel loads</h2>
      <p class="lede">Drag either axle on the beam or use the slider. The wheels stay 3 m apart. Each load is already factored at 270 kN; there is no distributed load.</p>
      <div class="bar"><label for="x">First axle position from A</label></div>
      <input id="x" type="range" min="0" max="5" step="0.01" value="2.00">
      <div class="position readout"><span id="axles"></span></div>
      <div class="presets"><button type="button" data-x="0.01">Near A</button><button type="button" data-x="2">Given Q1 position</button><button type="button" data-x="2.5">Centre pair</button><button type="button" data-x="4.99">Near B</button></div>
      <svg id="beam" viewBox="0 0 500 125" role="img" aria-label="Simply supported 8 m beam with two moving wheel loads"></svg>
      <figure><figcaption>Shear force (kN)</figcaption><svg id="sfd" viewBox="0 0 500 148" role="img" aria-label="Shear force diagram"></svg></figure>
      <figure><figcaption>Bending moment (kN·m)</figcaption><svg id="bmd" viewBox="0 0 500 148" role="img" aria-label="Bending moment diagram"></svg></figure>
      <div class="stats">
      <div class="cell"><small>Reactions at A / B</small><output id="reactions"></output></div>
      <div class="cell"><small>Shear just after wheel 1</small><output id="vfirst"></output></div>
      <div class="cell"><small>Moment under wheel 1</small><output id="mfirst"></output></div>
      <div class="cell"><small>Peak absolute shear / sagging moment</small><output id="peaks"></output></div>
      </div>
      <p class="hint">Both diagrams share the same distance axis. The dashed line follows wheel 1; the dots mark the shear just after that wheel and the moment directly under it.</p>
      <details><summary>How to read the diagrams</summary><p>There is no distributed load: shear stays constant and moment is a straight line between the wheels. Each wheel drops shear by 270 kN, changing the slope of the moment diagram without a jump in moment. An axle placed exactly on a support combines with the support reaction, so use <b>Near A</b> or <b>Near B</b> to see the limit just inside the beam.</p></details>
      </section>`;
    const g=id=>root.getElementById(id);
    const slider=g('x'), beam=g('beam');
    let live, drag=null;
    const update=()=>{
      live=q1BeamModel(Number(slider.value));
      const o=live;
      g('axles').textContent='Wheel 1: '+f(o.a)+' m  ·  Wheel 2: '+f(o.b)+' m';
      slider.setAttribute('aria-valuetext',f(o.a)+' metres from A');
      beam.innerHTML=beamSvg(o);g('sfd').innerHTML=graphSvg(o,false);g('bmd').innerHTML=graphSvg(o,true);
      g('reactions').textContent=f(o.RA)+' / '+f(o.RB)+' kN';
      g('vfirst').textContent=signed(o.v(o.a))+' kN';
      g('mfirst').textContent=f(o.m(o.a))+' kN·m';
      g('peaks').textContent=f(o.vPeak)+' kN / '+f(o.mPeak)+' kN·m';
    };
    const set=x=>{slider.value=clamp(x,0,L-GAP).toFixed(2);update()};
    const coord=e=>{
      const matrix=beam.getScreenCTM();
      if(!matrix)return live.a;
      const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
      return (p.x-X(0))*L/418;
    };
    slider.addEventListener('input',update);
    root.querySelectorAll('[data-x]').forEach(btn=>btn.addEventListener('click',()=>set(Number(btn.dataset.x))));
    beam.addEventListener('pointerdown',e=>{
      if(!e.isPrimary || e.button!==0)return;
      const x=coord(e);
      drag={id:e.pointerId,offset:Math.abs(x-live.a)<=Math.abs(x-live.b)?0:GAP};
      beam.setPointerCapture(e.pointerId);set(x-drag.offset);
    });
    beam.addEventListener('pointermove',e=>{if(e.pointerId===drag?.id)set(coord(e)-drag.offset)});
    function release(e){if(e.pointerId===drag?.id)drag=null}
    for(const ev of ['pointerup','pointercancel','lostpointercapture'])beam.addEventListener(ev,release);
    update();
  }
 }
 customElements.define('q1-load-mover',Q1LoadMover);
}
