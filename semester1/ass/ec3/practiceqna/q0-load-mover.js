
const L=24, GAP=2.5, C=2, EQ=1e-8;
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
export function beamModel(first,factor=1.5){
  const a=clamp(first,0,L-GAP), b=a+GAP, w=30*factor, P=170*factor;
  const RB=w*L/2+P*(a+b)/L, RA=w*L+2*P-RB;
  const v=(x,side=1)=>RA-w*x-P*([a,b].filter(p=>side<0?p<x-EQ:p<=x+EQ).length);
  const m=x=>RA*x-w*x*x/2-P*(Math.max(0,x-a)+Math.max(0,x-b));
  const points=[...new Set([0,a,b,L])];
  const spans=points.slice(0,-1).map((lo,i)=>{
    const hi=points[i+1], vl=v(lo,1), vr=v(hi,-1);
    return {lo,hi,vl,vr};
  });
  const candidates=[...points,...spans.map(({lo,hi,vl})=>clamp(lo+vl/w,lo,hi))];
  const xPeak=candidates.reduce((best,x)=>m(x)>m(best)?x:best,0);
  const vPeak=Math.max(...spans.flatMap(({vl,vr})=>[Math.abs(vl),Math.abs(vr)]));
  const onC=[a,b].some(p=>Math.abs(p-C)<EQ);
  return {a,b,w,P,RA,RB,v,m,spans,xPeak,vPeak,onC};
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
  let r=yline(C,57,112,'cmark')+path('M46 87H464','axis');
  for(let x=0;x<=L;x+=1.5){
    const p=X(x);r+=path('M'+p+' 45V80l-2.4 -4m2.4 4 2.4 -4','axis');
  }
  for(const x of [0,L]){
    const p=X(x);r+=path('M'+p+' 88l-7 11h14z','axis','fill="none"');
  }
  for(const x of [o.a,o.b]){
    const p=X(x);r+=path('M'+p+' 23V86l-4 -6m4 6 4 -6','load');
  }
  const pair=(o.a+o.b)/2, px=X(pair);
  r+=txt(clamp(px,106,405),17,f(o.P,0)+' kN each','middle','loadtext');
  r+=txt(459,40,f(o.w,0)+' kN/m along full span','end','dim');
  r+=txt(X(0)-12,117,'A')+txt(X(C)+12,117,'C')+txt(X(L),117,'B');
  return r+rect(0,0,500,125);
}
function graphSvg(o,moment,factor){
  const zero=moment?109:69, limit=(moment?4200:700)*factor;
  const Y=v=>zero-v*(moment?77:50)/limit, M=(x,v)=>T(X(x))+' '+T(Y(v));
  const top=moment?20:16, bottom=moment?109:119;
  let r='';
  for(const x of [0,6,12,18,24]){
    r+=yline(x,top,bottom)+txt(X(x),141,x===24?'24 m':x,'middle','dim');
  }
  r+=yline(C,top,bottom,'cmark');
  for(const value of (moment?[limit,limit/2,0]:[limit,0,-limit])){
    r+=path('M46 '+T(Y(value))+'H464',value?'grid':'axis')+txt(42,Y(value)+4,f(value,0),'end','dim');
  }
  if(moment){
    let d='M'+M(0,0);
    for(const {lo,hi} of o.spans){
      const yl=o.m(lo), yr=o.m(hi), yc=2*o.m((lo+hi)/2)-(yl+yr)/2;
      d+='Q'+M((lo+hi)/2,yc)+' '+M(hi,yr);
    }
    r+=path(d+'Z','momentfill')+path(d,'moment','stroke-width="2.5" stroke-linejoin="round"');
    r+='<circle class="peak" cx="'+T(X(o.xPeak))+'" cy="'+T(Y(o.m(o.xPeak)))+'" r="4"/>';
  }else{
    let d='M'+M(0,0);
    for(const {lo,hi,vl,vr} of o.spans){d+='L'+M(lo,vl)+'L'+M(hi,vr)}
    d+='L'+M(L,0);
    r+=path(d+'Z','shearfill')+path(d,'shear','stroke-width="2.5" stroke-linejoin="round"');
    for(const v of (o.onC?[o.v(C,-1),o.v(C,1)]:[o.v(C)])){
      r+='<circle class="dot" cx="'+T(X(C))+'" cy="'+T(Y(v))+'" r="3.5"/>';
    }
  }
  return r;
}
if(typeof customElements!=='undefined'){
 class Q0LoadMover extends HTMLElement{
  connectedCallback(){
    if(this.shadowRoot)return;
    const root=this.attachShadow({mode:'open'});
    root.innerHTML=`<style>${css}</style><section class="panel" aria-labelledby="title">
      <h2 id="title">Move the loads</h2>
      <p class="lede">Drag either axle on the beam or use the slider. The second axle stays 2.5 m ahead of the first.</p>
      <div class="bar"><label for="x">First axle position from A</label><label class="switch"><input id="factor" type="checkbox" checked> Factored loads (×1.5)</label></div>
      <input id="x" type="range" min="0" max="21.5" step="0.01" value="5.00">
      <div class="position readout"><span id="axles"></span><span id="mode"></span></div>
      <div class="presets"><button type="button" data-x="0.01">Near A</button><button type="button" data-x="2">First axle at C</button><button type="button" data-x="10.75">Centre pair</button><button type="button" data-x="21.49">Near B</button></div>
      <svg id="beam" viewBox="0 0 500 125" role="img" aria-label="Beam with supports A and B, stiffener C and two moving axles"></svg>
      <figure><figcaption>Shear force (kN)</figcaption><svg id="sfd" viewBox="0 0 500 148" role="img" aria-label="Shear force diagram"></svg></figure>
      <figure><figcaption>Bending moment (kN·m)</figcaption><svg id="bmd" viewBox="0 0 500 148" role="img" aria-label="Bending moment diagram"></svg></figure>
      <div class="stats">
      <div class="cell"><small>Reactions at A / B</small><output id="reactions"></output></div>
      <div class="cell"><small>Shear at C</small><output id="atc"></output><small class="aux" id="atcHint"></small></div>
      <div class="cell"><small>Peak absolute shear</small><output id="vpeak"></output></div>
      <div class="cell"><small>Peak sagging moment</small><output id="mpeak"></output><small class="aux" id="mwhere"></small></div>
      </div>
      <p class="hint">Both diagrams share the same distance axis. The dashed line marks C (2.0 m from A); the dot on the moment diagram marks the peak.</p>
      <details><summary>How to read the diagrams</summary><p>The distributed load slopes the shear line and curves the moment line. Each axle drops shear by its load but does not create a jump in moment. An axle placed exactly on a support combines with the support reaction, so use <b>Near A</b> or <b>Near B</b> to see the limit just inside the beam.</p></details>
      </section>`;
    const g=id=>root.getElementById(id);
    const slider=g('x'), beam=g('beam'), checked=g('factor');
    let live, drag=null;
    const update=()=>{
      const factor=checked.checked?1.5:1;live=beamModel(Number(slider.value),factor);
      const o=live;
      g('axles').textContent='Axle 1: '+f(o.a)+' m  ·  Axle 2: '+f(o.b)+' m';
      g('mode').textContent=checked.checked?'Factored':'Unfactored';
      slider.setAttribute('aria-valuetext',f(o.a)+' metres from A');
      beam.innerHTML=beamSvg(o);g('sfd').innerHTML=graphSvg(o,false,factor);g('bmd').innerHTML=graphSvg(o,true,factor);
      g('reactions').textContent=f(o.RA)+' / '+f(o.RB)+' kN';
      g('atc').textContent=o.onC?signed(o.v(C,-1))+' / '+signed(o.v(C,1))+' kN':signed(o.v(C))+' kN';
      g('atcHint').textContent=o.onC?'Left / right of the axle at C':'';
      g('vpeak').textContent=f(o.vPeak)+' kN';
      g('mpeak').textContent=f(o.m(o.xPeak))+' kN·m';g('mwhere').textContent='at '+f(o.xPeak)+' m from A';
    };
    const set=x=>{slider.value=clamp(x,0,L-GAP).toFixed(2);update()};
    const coord=e=>{
      const matrix=beam.getScreenCTM();
      if(!matrix)return live.a;
      const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
      return (p.x-X(0))*L/418;
    };
    slider.addEventListener('input',update);checked.addEventListener('change',update);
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
 customElements.define('q0-load-mover',Q0LoadMover);
}
