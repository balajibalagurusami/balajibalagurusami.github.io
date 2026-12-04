const SPAN=14, MIN=1, MAX=13, CRAB=190, SELF_PER_WHEEL=45;
const bound=(x,a,b)=>Math.max(a,Math.min(b,x));
export function craneModel(position,surgeFactor=1.5){
  const x=bound(position,MIN,MAX);
  const reactionA=CRAB*(SPAN-x)/SPAN, reactionB=CRAB*x/SPAN;
  const wheelA=SELF_PER_WHEEL+reactionA/2, wheelB=SELF_PER_WHEEL+reactionB/2;
  const longA=0.05*wheelA*surgeFactor, longB=0.05*wheelB*surgeFactor;
  return {x,reactionA,reactionB,wheelA,wheelB,longA,longB,lateral:0.10*CRAB/4*surgeFactor,maxWheel:Math.max(wheelA,wheelB),maxLong:Math.max(longA,longB)};
}
const fixed=new Intl.NumberFormat('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
const f=n=>fixed.format(n);
const css=`
:host{display:block;margin:1rem 0;color:#17324a;--surface:#fff;--pale:#eff7f7;--line:#c6d9e1;--muted:#435d71;--a:#077777;--b:#2459a3;--h:#9b4420}
*{box-sizing:border-box}.panel{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:clamp(10px,3vw,18px);min-width:0}
h2{font-size:1.3rem;line-height:1.25;margin:0 0 .35rem}p{margin:.45rem 0}.hint{color:var(--muted);font-size:.9rem}
.bar{display:flex;justify-content:space-between;flex-wrap:wrap;gap:.2rem 1rem;align-items:center;margin-top:.75rem}
label{font-weight:650}.switch{font-size:.88rem;display:inline-flex;align-items:center;gap:.35rem;min-height:36px}
input[type=range]{display:block;width:100%;margin:.25rem 0;min-height:34px;accent-color:var(--a);cursor:pointer;padding:0}
input[type=checkbox]{accent-color:var(--a);width:1rem;height:1rem;margin:0}.readout{font-weight:650;font-variant-numeric:tabular-nums}
.presets{display:flex;gap:.4rem;flex-wrap:wrap;margin:.4rem 0 .65rem}
button{font:600 .84rem/1.2 system-ui,sans-serif;color:inherit;border:1px solid var(--line);border-radius:7px;background:var(--pale);padding:.4rem .65rem;cursor:pointer;min-height:38px}
button:hover{border-color:var(--a)}:focus-visible{outline:2px solid var(--b);outline-offset:3px}
figure{margin:.55rem 0}figcaption{font-size:.94rem;font-weight:700;margin:.6rem 0 .12rem}
svg{width:100%;height:auto;display:block;font:14px system-ui,sans-serif;overflow:visible}svg text{fill:currentColor}.axis{stroke:var(--muted);stroke-width:1}.grid{stroke:var(--line);stroke-width:1}.guide{stroke:var(--muted);stroke-width:1;stroke-dasharray:4 4}
#bridge{touch-action:none;cursor:ew-resize;user-select:none;background:var(--pale);border-radius:7px}.path-a,.path-b,.path-h{fill:none;stroke-width:2.6}.path-a{stroke:var(--a)}.path-b{stroke:var(--b);stroke-dasharray:7 4}.path-h{stroke:var(--h);stroke-dasharray:2 4}.dot-a{fill:var(--a)}.dot-b{fill:var(--b)}.dot-h{fill:var(--h)}.accent{fill:var(--h)}
.legend{display:flex;gap:.25rem .8rem;flex-wrap:wrap;font-size:.82rem;color:var(--muted);padding-left:.1rem}.legend span{display:inline-flex;align-items:center;gap:.35rem}.key{display:inline-block;width:1.3rem;border-top:3px solid var(--a)}.key-b{border-top:3px dashed var(--b)}.key-h{border-top:3px dotted var(--h)}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(143px,100%),1fr));gap:.45rem;margin:.75rem 0}.cell{background:var(--pale);border:1px solid var(--line);border-radius:7px;padding:.43rem .54rem}.cell small,.cell output{display:block}.cell output{font-weight:750;font-size:.94rem;font-variant-numeric:tabular-nums}details{font-size:.89rem;margin-top:.6rem}summary{cursor:pointer;color:var(--muted);font-weight:650}
@media(prefers-color-scheme:dark){:host{color:#e6f2f7;--surface:#17242e;--pale:#203440;--line:#496472;--muted:#b7cbd8;--a:#70ddd0;--b:#9ec7ff;--h:#ffb092}}
@media print{:host{display:none!important}}
`;
const X=x=>48+412*x/SPAN;
const path=(d,c)=>'<path class="'+c+'" d="'+d+'"/>';
const label=(x,y,s,anchor='middle',c='')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" class="'+c+'">'+s+'</text>';
function bridge(x){
  const p=X(x), l=X(MIN), r=X(MAX);
  return path('M48 58H460 M48 58l-8 14h16z M460 58l-8 14h16z','axis')+
    path('M'+l+' 43V64 M'+r+' 43V64','guide')+
    '<circle class="accent" cx="'+p+'" cy="58" r="6"/>'+
    '<path stroke="var(--h)" stroke-width="2" fill="none" d="M'+p+' 22V51l-4 -6m4 6 4 -6"/>'+
    label(bound(p,116,386),17,'190 kN trolley + lifted load','middle','accent')+
    label(48,94,'Runway A','start')+label(460,94,'Runway B','end')+label(254,94,'14 m span');
}
function plot(o,surge,factor){
  const names=surge?['longA','longB','lateral']:['wheelA','wheelB'];
  const classes=['a','b','h'];
  const low=surge?0:40, high=surge?12:140;
  const Y=v=>141-(v-low)*119/(high-low);
  const left=craneModel(MIN,factor), right=craneModel(MAX,factor);
  let out='';
  for(const v of (surge?[0,3,6,9,12]:[40,60,80,100,120,140])){
    out+=path('M48 '+Y(v)+'H460',v===low?'axis':'grid')+label(42,Y(v)+4,v,'end');
  }
  for(const x of [1,4,7,10,13]){
    out+=path('M'+X(x)+' 22V141','grid')+label(X(x),161,x===13?'13 m':x);
  }
  out+=path('M'+X(o.x)+' 17V141','guide');
  for(const [i,key] of names.entries()){
    out+=path('M'+X(MIN)+' '+Y(left[key])+'L'+X(MAX)+' '+Y(right[key]),'path-'+classes[i]);
  }
  for(const [i,key] of names.entries()){
    const p=X(o.x), y=Y(o[key]), c='dot-'+classes[i];
    if(i===1)out+='<rect class="'+c+'" x="'+(p-4)+'" y="'+(y-4)+'" width="8" height="8"/>';
    else if(i===2)out+='<path class="'+c+'" d="M'+p+' '+(y-5)+'l5 5-5 5-5-5z"/>';
    else out+='<circle class="'+c+'" cx="'+p+'" cy="'+y+'" r="4.8" stroke="var(--surface)" stroke-width="1"/>';
  }
  return out+label(254,181,'Trolley distance from runway A');
}
if(typeof customElements!=='undefined') {
 class Q2LoadMover extends HTMLElement{
  connectedCallback(){
    if(this.shadowRoot)return;
    const root=this.attachShadow({mode:'open'});
    root.innerHTML=`<style>${css}</style><section class="panel" aria-labelledby="title">
     <h2 id="title">Move the crane trolley</h2>
     <p class="hint">Drag the trolley across the bridge or use the slider. The minimum hook approach is 1 m from either runway.</p>
     <div class="bar"><label for="position">Trolley distance from runway A</label><label class="switch"><input type="checkbox" id="factor" checked> Factor surge (×1.5)</label></div>
     <input type="range" id="position" min="1" max="13" step="0.01" value="1">
     <div class="readout" id="distance"></div>
     <div class="presets"><button type="button" data-x="1">Nearest A</button><button type="button" data-x="7">Midspan</button><button type="button" data-x="13">Nearest B</button></div>
     <svg id="bridge" viewBox="0 0 500 102" role="img" aria-label="Crane bridge with runways A and B and movable trolley"></svg>
     <figure><figcaption>Static wheel load (kN per wheel)</figcaption><svg id="wheels" viewBox="0 0 500 188" role="img" aria-label="Static wheel load against trolley position for both runways"></svg><div class="legend"><span><i class="key"></i>Runway A</span><span><i class="key key-b"></i>Runway B</span></div></figure>
     <figure><figcaption id="surge-title">Factored surge (kN per wheel)</figcaption><svg id="surge" viewBox="0 0 500 188" role="img" aria-label="Lateral and longitudinal surge per wheel against trolley position"></svg><div class="legend"><span><i class="key"></i>Longitudinal A</span><span><i class="key key-b"></i>Longitudinal B</span><span><i class="key key-h"></i>Lateral, all wheels</span></div></figure>
     <div class="stats"><div class="cell"><small>Static wheel load A / B</small><output id="static"></output></div><div class="cell"><small>Heavier wheel at this position</small><output id="maximum"></output></div><div class="cell"><small>Lateral surge per wheel</small><output id="lateral"></output></div><div class="cell"><small>Longitudinal surge A / B</small><output id="long"></output><small id="governing"></small></div></div>
     <p class="hint">The dashed vertical line shows the trolley position. Static wheel load is not factored. The lateral surge line stays flat because Q2 shares 10% of the combined trolley and lifted load equally across all four wheels.</p>
     <details><summary>How the numbers are calculated</summary><p>Each wheel takes 180/4 = 45 kN of crane self-weight. Each runway's two wheels share its reaction from the 190 kN lifted load and trolley. For a trolley at x metres from A, those runway reactions are 190(14 − x)/14 and 190x/14. The longitudinal comparison uses 5% of each side's wheel load; the design value uses the heavier side.</p></details>
    </section>`;
    const g=id=>root.getElementById(id);
    const slider=g('position'), factor=g('factor'), deck=g('bridge');
    let pointer=null;
    function update(){
      const scale=factor.checked?1.5:1, o=craneModel(Number(slider.value),scale);
      const side=Math.abs(o.wheelA-o.wheelB)<1e-7?'both equal':o.wheelA>o.wheelB?'A':'B';
      slider.setAttribute('aria-valuetext',f(o.x)+' metres from runway A');
      g('distance').textContent=f(o.x)+' m from A  ·  '+f(SPAN-o.x)+' m from B';
      g('surge-title').textContent=(factor.checked?'Factored':'Unfactored')+' surge (kN per wheel)';
      deck.innerHTML=bridge(o.x);g('wheels').innerHTML=plot(o,false,scale);g('surge').innerHTML=plot(o,true,scale);
      g('static').textContent=f(o.wheelA)+' / '+f(o.wheelB)+' kN';g('maximum').textContent=f(o.maxWheel)+' kN ('+side+')';
      g('lateral').textContent=f(o.lateral)+' kN';g('long').textContent=f(o.longA)+' / '+f(o.longB)+' kN';g('governing').textContent='Governing: '+f(o.maxLong)+' kN';
    }
    const set=x=>{slider.value=bound(x,MIN,MAX).toFixed(2);update()};
    function move(e){
      const m=deck.getScreenCTM();
      if(m){const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());set((p.x-48)*SPAN/412);}
    }
    deck.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;pointer=e.pointerId;deck.setPointerCapture(pointer);move(e)});
    deck.addEventListener('pointermove',e=>{if(pointer===e.pointerId)move(e)});
    for(const name of ['pointerup','pointercancel','lostpointercapture'])deck.addEventListener(name,e=>{if(pointer===e.pointerId)pointer=null});
    slider.addEventListener('input',update);factor.addEventListener('change',update);
    root.querySelectorAll('[data-x]').forEach(b=>b.addEventListener('click',()=>set(Number(b.dataset.x))));
    update();
  }
 }
 customElements.define('q2-load-mover',Q2LoadMover);
}
