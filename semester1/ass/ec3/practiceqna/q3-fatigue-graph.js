const CYCLES_PER_YEAR=200*8*5, REF_CYCLES=5e6, REF_STRENGTH=59, GAMMA=1.15, Z=4.20e6;
const MIN_Y=1,MAX_Y=100,MIN_M=100,MAX_M=900;
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const rawStrength=years=>REF_STRENGTH*Math.cbrt(REF_CYCLES/(CYCLES_PER_YEAR*years));
export function fatigueModel(years,moment){
  const cycles=CYCLES_PER_YEAR*years, strength=rawStrength(years), design=strength/GAMMA;
  const stress=moment*1e6/Z, utilisation=stress/design;
  const limitYears=(REF_CYCLES/CYCLES_PER_YEAR)*(REF_STRENGTH/(GAMMA*stress))**3;
  return {years,moment,cycles,strength,design,stress,utilisation,limitYears,pass:utilisation<=1+1e-12};
}
const fm=new Intl.NumberFormat('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
const fi=new Intl.NumberFormat('en-IN',{maximumFractionDigits:0});
const f=n=>fm.format(n),i=n=>fi.format(n);
const style=`
:host{display:block;margin:1rem 0;color:#17324a;--surface:#fff;--pale:#eff7f7;--line:#c6d9e1;--muted:#435d71;--capacity:#067579;--demand:#994122;--pass:#17613a;--fail:#a83121}
*{box-sizing:border-box}.panel{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:clamp(10px,3vw,18px);min-width:0}
h2{font-size:1.3rem;line-height:1.25;margin:0 0 .35rem}p{margin:.45rem 0}.hint{color:var(--muted);font-size:.9rem}
.sliders{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(226px,100%),1fr));gap:.4rem .85rem;margin:.75rem 0 .35rem}
label{display:block;font-weight:650}.readout{font-variant-numeric:tabular-nums;font-size:.94rem}
input[type=range]{display:block;width:100%;min-height:36px;margin:.12rem 0;padding:0;accent-color:var(--capacity);cursor:pointer}
.presets,.legend{display:flex;flex-wrap:wrap;gap:.35rem .65rem}.presets{margin:.4rem 0 .65rem}
button{font:600 .84rem/1.2 system-ui,sans-serif;color:inherit;border:1px solid var(--line);border-radius:7px;background:var(--pale);padding:.38rem .6rem;cursor:pointer;min-height:38px}
button:hover{border-color:var(--capacity)}:focus-visible{outline:2px solid var(--capacity);outline-offset:3px}
figure{margin:.65rem 0}figcaption{font-weight:700;font-size:.94rem}.legend{color:var(--muted);font-size:.83rem}.legend span{display:inline-flex;align-items:center;gap:.3rem}.key{display:inline-block;width:1.3rem;border-top:3px solid var(--capacity)}.key-demand{border-top:3px dashed var(--demand)}
svg{display:block;width:100%;height:auto;font:14px system-ui,sans-serif;overflow:visible;touch-action:pan-y;cursor:ew-resize}
svg text{fill:currentColor}.axis{stroke:var(--muted);stroke-width:1}.grid{stroke:var(--line);stroke-width:1}.cursor{stroke:var(--muted);stroke-width:1;stroke-dasharray:3 3}.capline,.demline{fill:none;stroke-width:2.8}.capline{stroke:var(--capacity)}.demline{stroke:var(--demand);stroke-dasharray:7 4}.dot1{fill:var(--capacity)}.dot2{fill:var(--demand)}.cross{fill:var(--surface);stroke:var(--demand);stroke-width:2}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(145px,100%),1fr));gap:.42rem;margin:.7rem 0}.cell{background:var(--pale);border:1px solid var(--line);border-radius:7px;padding:.44rem .53rem}.cell small,.cell output{display:block}.cell output{font-weight:750;font-size:.97rem;font-variant-numeric:tabular-nums}
.status{font-weight:740}.status[data-pass="true"]{color:var(--pass)}.status[data-pass="false"]{color:var(--fail)}details{font-size:.89rem;margin-top:.6rem}summary{cursor:pointer;color:var(--muted);font-weight:650}
@media(prefers-color-scheme:dark){:host{color:#e6f2f7;--surface:#17242e;--pale:#203440;--line:#496472;--muted:#b7cbd8;--capacity:#70ddd0;--demand:#ffb092;--pass:#93e4a8;--fail:#ffb199}}
@media print{:host{display:none!important}}
`;
const X=y=>52+414*(y-MIN_Y)/(MAX_Y-MIN_Y), Y=s=>177-149*s/450;
const path=(d,c)=>'<path class="'+c+'" d="'+d+'"/>';
const label=(x,y,t,a='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+a+'">'+t+'</text>';
const dot=(x,y,c,r=4)=>'<circle class="'+c+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
const capacityPath=Array.from({length:199},(_,j)=>{const yr=1+j/2;return (j?'L':'M')+X(yr).toFixed(2)+' '+Y(rawStrength(yr)/GAMMA).toFixed(2)}).join('');
function chart(m){
  let s='';
  for(const v of [0,100,200,300,400]){
    s+=path('M52 '+Y(v)+'H466',v===0?'axis':'grid')+label(45,Y(v)+5,v,'end');
  }
  for(const yr of [1,20,40,60,80,100]){
    s+=path('M'+X(yr)+' 28V177','grid')+label(X(yr),197,yr);
  }
  s+=label(52,19,'Stress (N/mm²)','start')+label(259,218,'Service life (years)');
  s+=path(capacityPath,'capline')+path('M52 '+Y(m.stress)+'H466','demline');
  s+=path('M'+X(m.years)+' 28V177','cursor');
  if(m.limitYears>=MIN_Y&&m.limitYears<=MAX_Y)s+=dot(X(m.limitYears),Y(m.stress),'cross',5);
  s+=dot(X(m.years),Y(m.design),'dot1',4.8)+dot(X(m.years),Y(m.stress),'dot2',3.6);
  return s;
}
if(typeof customElements!=='undefined'){
  class Q3FatigueGraph extends HTMLElement{
    connectedCallback(){
      if(this.shadowRoot)return;
      const root=this.attachShadow({mode:'open'});
      root.innerHTML=`<style>${style}</style><section class="panel" aria-labelledby="title">
       <h2 id="title">Explore the fatigue limit</h2>
       <p class="hint">Change the service life or bending-moment range. The graph compares the actual stress range with the design fatigue strength.</p>
       <div class="sliders">
        <div><label for="years">Service life: <output class="readout" id="years-out"></output></label><input id="years" type="range" min="1" max="100" step="1" value="30"></div>
        <div><label for="moment">Bending-moment range: <output class="readout" id="moment-out"></output></label><input id="moment" type="range" min="100" max="900" step="5" value="520"></div>
       </div>
       <div class="presets"><button type="button" data-years="30" data-reset>Given Q3 values</button><button type="button" data-years="44">44 years</button><button type="button" data-years="45">45 years</button></div>
       <figure><figcaption>Design fatigue strength vs actual stress range</figcaption><svg id="graph" viewBox="0 0 500 226" role="img" aria-label="Fatigue design strength curve and actual stress range against service life"></svg>
       <div class="legend"><span><i class="key"></i>Design fatigue strength</span><span><i class="key key-demand"></i>Actual stress range</span></div></figure>
       <div class="stats"><div class="cell"><small>Stress cycles</small><output id="cycles"></output></div><div class="cell"><small>Fatigue strength before factor</small><output id="strength"></output></div><div class="cell"><small>Design fatigue strength</small><output id="design"></output></div><div class="cell"><small>Actual stress range</small><output id="stress"></output></div><div class="cell"><small>Stress / design strength</small><output class="status" id="verdict"></output></div><div class="cell"><small>Equal strength and stress at</small><output id="limit"></output></div></div>
       <p class="hint">The hollow dot shows where the two lines meet, when that point is within the graph. The vertical line marks the selected service life. The activity is fixed at 8,000 cycles per year.</p>
       <details><summary>How this graph is calculated</summary><p>Q3 assumes 200 operating days/year × 8 hours/day × 5 trips/hour, with one stress cycle per trip. Fatigue strength = 59 × ∛(5,000,000 / cycles). Divide by 1.15 to get design fatigue strength. Actual stress range = moment range × 10⁶ ÷ (4.20 × 10⁶). This is the simplified check used in the exercise.</p></details>
      </section>`;
      const g=id=>root.getElementById(id), life=g('years'), moment=g('moment'), graph=g('graph');
      let dragging=null;
      function update(){
        const m=fatigueModel(+life.value,+moment.value);
        g('years-out').textContent=i(m.years)+' years';g('moment-out').textContent=i(m.moment)+' kN·m';
        life.setAttribute('aria-valuetext',i(m.years)+' years');moment.setAttribute('aria-valuetext',i(m.moment)+' kilonewton metres');
        graph.innerHTML=chart(m);
        g('cycles').textContent=i(m.cycles);g('strength').textContent=f(m.strength)+' N/mm²';g('design').textContent=f(m.design)+' N/mm²';g('stress').textContent=f(m.stress)+' N/mm²';
        g('verdict').dataset.pass=String(m.pass);g('verdict').textContent=m.utilisation.toFixed(3)+' · '+(m.pass?'Passes':'Does not pass');
        g('limit').textContent=m.limitYears*CYCLES_PER_YEAR>REF_CYCLES?'Beyond formula range':f(m.limitYears)+' years';
      }
      function choose(e){
        const matrix=graph.getScreenCTM();if(!matrix)return;
        const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
        life.value=clamp(Math.round(MIN_Y+(p.x-52)*(MAX_Y-MIN_Y)/414),MIN_Y,MAX_Y);update();
      }
      life.addEventListener('input',update);moment.addEventListener('input',update);
      root.querySelectorAll('[data-years]').forEach(b=>b.addEventListener('click',()=>{life.value=b.dataset.years;if(b.hasAttribute('data-reset'))moment.value='520';update()}));
      graph.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;dragging=e.pointerId;graph.setPointerCapture(e.pointerId);choose(e)});
      graph.addEventListener('pointermove',e=>{if(dragging===e.pointerId)choose(e)});
      for(const ev of ['pointerup','pointercancel','lostpointercapture'])graph.addEventListener(ev,e=>{if(dragging===e.pointerId)dragging=null});
      update();
    }
  }
  customElements.define('q3-fatigue-graph',Q3FatigueGraph);
}
