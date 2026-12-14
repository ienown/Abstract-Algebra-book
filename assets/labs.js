// The experiments are entirely local. No stored or remote inputs.
(()=>{
'use strict'
const seq=(n,start=0)=>Array.from({length:n},(_,i)=>i+start)
const pos=(i,n,r=93)=>[128+r*Math.sin(i*2*Math.PI/n),128-r*Math.cos(i*2*Math.PI/n)].map(t=>+t.toFixed(2))
const line=([x,y],[u,v],att='')=>'<path d="M'+x+' '+y+'L'+u+' '+v+'" '+att+'/>'
const point=([x,y],r,att='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" '+att+'/>'
const label=([x,y],v,s=16,c='currentColor')=>'<text x="'+x+'" y="'+(+y+s*.325)+'" font-size="'+s+'" fill="'+c+'" stroke="none" text-anchor="middle">'+v+'</text>'
const draw=(html,alt)=>'<svg viewBox="0 0 256 256" class="visual" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" role="img" aria-label="'+alt+'" stroke-linejoin="round" stroke-linecap="round">'+html+'</svg>'
const select=(name,opts,def)=>'<label>'+name+'<select>'+opts.map(o=>'<option '+(o===def?'selected':'')+'>'+o+'</option>').join('')+'</select></label>'
const number=(name,v,min,max)=>'<label>'+name+'<input type="number" min="'+min+'" max="'+max+'" value="'+v+'" step="1" required></label>'
const btn=(text,cls='')=>'<button type="button" class="'+cls+'">'+text+'</button>'
const out='<div class="result" aria-live="polite"></div>'
const note=s=>'<p class="note">'+s+'</p>'
const accent='var(--copper)',teal='var(--teal)',paper='var(--surface)'
const fill=c=>'fill="'+c+'" stroke="none"'
const mod=(x,n)=>(x%n+n)%n
const set=A=>'{ '+A.join(', ')+' }'
const minus=n=>String(n).replace('-','−')
const radical=(a,b)=>(a?minus(a):'')+(b?(b<0?' − ':a?' + ':'')+(Math.abs(b)===1?'':Math.abs(b))+'√2':a?'':'0')
const labs={
 roots:el=>exchange(el,false),
 conjugate:el=>exchange(el,true),
 clock(el){
  el.innerHTML='<div class="inputs">'+select('模数',seq(23,2),12)+number('起点',10,0,11)+number('步数',17,-999,999)+btn('复原','reset')+'</div>'+out+note('顺时针为正，逆时针为负。虚线标起点，实线标终点，橙色弧线只画走完整圈后剩下的路。')
  const m=el.querySelector('select'), [start,steps]=el.querySelectorAll('input'), output=el.querySelector('.result')
  function update(){
   const n=+m.value, x=start.valueAsNumber,s=steps.valueAsNumber
   if(!start.validity.valid||!steps.validity.valid){output.textContent='请把起点设为 0 到 '+(n-1)+' 的整数，步数设为 −999 到 999 的整数。';return}
   const y=mod(x+s,n),rest=Math.abs(s%n)
   const arc=rest?'<path d="M'+pos(x,n,76)+' A76 76 0 '+(rest>n/2?1:0)+' '+(s>0?1:0)+' '+pos(y,n,76)+'" stroke="'+accent+'" stroke-width="3"/>':''
   const g=point([128,128],92)+seq(n).map(i=>line(pos(i,n,84),pos(i,n,92))+(i===y?point(pos(i,n,110),12,fill(teal)):'')+label(pos(i,n,110),i,16,i===y?paper:teal)).join('')+
    line([128,128],pos(x,n,86),'stroke-dasharray="4 5" stroke-width="2"')+arc+line([128,128],pos(y,n,75),'stroke="'+accent+'" stroke-width="3"')+point([128,128],5,fill(teal))
   output.innerHTML='<div class="display">'+draw(g,'模 '+n+'，从 '+x+' 出发，终点 '+y)+'<div><div class="big">'+x+(s>=0?' + ':' − ')+Math.abs(s)+' ≡ <b>'+y+'</b> (mod '+n+')</div>'+minus(x+s)+' = '+minus(Math.floor((x+s)/n))+' × '+n+' + '+y+'<br>走了 '+Math.floor(Math.abs(s)/n)+' 个整圈，再'+(s<0?'后退':'前进')+' '+rest+' 格，停在 <b>'+y+'</b>。</div></div>'
  }
  start.oninput=steps.oninput=update
  m.onchange=()=>{start.max=m.value-1;start.value=mod(+start.value,+m.value);update()}
  el.querySelector('button').onclick=()=>{m.value=12;start.value=10;steps.value=17;m.onchange()}
  update()
 },
 triangle(el){
  let map=[1,2,3], ops=[]
  el.innerHTML='<div class="inputs">'+btn('顺时针旋转 120°　r')+btn('沿竖轴翻转　s')+btn('复原','reset')+'</div>'+out+note('上、右下、左下三个固定位置分别是 1、2、3。甲、乙、丙跟着纸片移动。最近的操作写在最左边。')
  const [r,s,e]=el.querySelectorAll('button'), output=el.querySelector('.result')
  const positions=[[128,34],[216,186],[40,186]],colors=[teal,accent,'#4f739c']
  const names={'123':'e','231':'(123)','312':'(132)','132':'(23)','321':'(13)','213':'(12)'}
  function update(){
   const g=line([128,7],[128,235],'stroke-dasharray="4 5" opacity=".6"')+'<polygon points="'+positions.join(' ')+'" fill="var(--tint)" fill-opacity=".75" stroke-width="2"/>'+
    map.map((v,i)=>point(positions[v-1],18,fill(colors[i]))+label(positions[v-1],'甲乙丙'[i],18,'#fff')+label([[94,33],[216,220],[40,220]][i],i+1,18)).join('')
   const history=ops.length?(ops.slice(-10).reverse().join(' · ')+(ops.length>10?' · …':'')):'还没有移动'
   const status=map.map((x,i)=>(i+1)+' → '+x).join('，')
   output.innerHTML='<div class="display">'+draw(g,status)+'<div><b>第 '+ops.length+' 步</b>　'+history+'<div class="big">置换　'+names[map.join('')]+'</div>原位置 → 当前位置<br>'+status+'</div></div>'
  }
  r.onclick=()=>{map=map.map(v=>v%3+1);ops.push('r');update()}
  s.onclick=()=>{map=map.map(v=>v===1?v:5-v);ops.push('s');update()}
  e.onclick=()=>{map=[1,2,3];ops=[];update()}
  update()
 },
 cycle(el){
  el.innerHTML='<div class="inputs">'+select('每次前进',seq(12),4)+' 格'+btn('走一步')+btn('回到 0','reset')+'</div>'+out+note('实心圆标出能走到的位置。橙色外圈跟踪你现在停在哪一格。')
  let step=0
  const sel=el.querySelector('select'),[walk,reset]=el.querySelectorAll('button')
  function update(){
   const h=+sel.value,orbit=[0]
   for(let x=h;x;x=(x+h)%12)orbit.push(x)
   const n=orbit.length,cur=orbit[step%n]
   const g=point([128,128],95,'stroke-dasharray="3 5"')+'<polyline stroke-width="1.75" points="'+orbit.concat(0).map(i=>pos(i,12)).join(' ')+'"/>'+
    seq(12).map(i=>point(pos(i,12),15,fill(orbit.includes(i)?teal:'var(--faint)'))+label(pos(i,12),i,16,orbit.includes(i)?paper:'var(--muted)')).join('')+
    point(pos(cur,12),19,'stroke="'+accent+'" stroke-width="3"')
   el.querySelector('.result').innerHTML='<div class="display">'+draw(g,'轨道 '+orbit.join('、'))+'<div><b>第 '+step+' 步，停在 '+cur+'</b><br>第一次回到 0 要走 '+n+' 步。<br>'+orbit.concat(0).join(' → ')+'<br>生成的子群有 <b>'+n+'</b> 个元素。<br>⟨'+h+'⟩ = '+set(orbit.slice().sort((a,b)=>a-b))+'</div></div>'
  }
  sel.onchange=reset.onclick=()=>{step=0;update()};walk.onclick=()=>{step++;update()};update()
 },
 cosets(el){
  el.innerHTML='<div class="inputs">'+select('子群 H 的生成元',[1,2,3,4,6,0],4)+'</div>'+out+note('每一行是一个陪集。拿同一行的任意两个数相减，再模 12，结果一定回到第一行。')
  const sel=el.querySelector('select')
  sel.onchange=()=>{
   const d=+sel.value||12,n=12/d,base=seq(n).map(i=>i*d)
   const groups=seq(d).map((j)=>'<div class="'+['sea','umber','blue','wine'][j%4]+'" style="border-color:hsl('+(j*137+158)%360+' 42% 48%)">'+j+' + H = '+set(base.map(x=>x+j))+'</div>').join('')
   el.querySelector('.result').innerHTML='<div class="groups">'+groups+'</div><div style="margin-top:12px">'+d+' 个陪集，每个有 '+n+' 个元素，共 <b>'+d+' × '+n+' = 12</b> 个元素。</div>'
  }
  sel.onchange()
 },
 table(el){
  el.innerHTML='<div class="inputs">'+select('模数',seq(11,2),6)+'</div>'+out+note('绿色的 1 表示行、列两数互为乘法逆元。橙色的 0 表示两个非零数的乘积为零。可以试试模 5、6、7。')
  const sel=el.querySelector('select')
  sel.onchange=()=>{
   const n=+sel.value,units=[],zero=[]
   const rows=seq(n).map(x=>{
    let t='<tr><th scope="row">'+x+'</th>'
    for(let y=0;y<n;y++){
     const v=x*y%n
     if(v===1)units.push(x)
     if(x&&y&&!v&&!zero.includes(x))zero.push(x)
     t+='<td class="'+(v===1?'multiple':v===0&&x&&y?'factor':'')+'">'+v+'</td>'
    }
    return t+'</tr>'
   })
   el.querySelector('.result').innerHTML='<div class="data"><table class="mul" aria-label="模 '+n+' 乘法表"><thead><tr><th>×</th>'+seq(n).map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div><b>有逆元</b>　'+units.join('、')+'<br><strong class="change">零因子</strong>　'+(zero.join('、')||'没有')+'<br>模 '+n+' 整数环'+(zero.length?'不构成域。':'是一个域。')
  }
  sel.onchange()
 },
 poly:polynomial
}
function exchange(el,advanced){
 el.innerHTML=(advanced?'<div class="inputs">'+number('有理部分 a',3,-20,20)+number('√2 的系数 b',2,-20,20)+'</div>':'')+'<div class="exchange"><span></span>'+btn('交换 ⇄')+'<span></span></div>'+out+note(advanced?'这里用 −20 到 20 的整数试算。取 b = 0 时，这对共轭数重合。':'交换之后，和与积保持不变。若想消去差的符号变化，可以再平方。')
 const [u,v]=el.querySelectorAll('.exchange span'),btnSwap=el.querySelector('button'),output=el.querySelector('.result'),fields=[...el.querySelectorAll('input')]
 let flip=false
 function render(){
  const bad=fields.some(f=>!f.validity.valid)
  btnSwap.disabled=bad
  if(bad){u.textContent=v.textContent='…';output.textContent='请填写 −20 至 20 之间的整数。';return}
  const [a,b]=fields.map(f=>+f.value),sign=flip?-1:1
  u.textContent=advanced?radical(a,sign*b):'u = '+(flip?3:2)
  v.textContent=advanced?radical(a,-sign*b):'v = '+(flip?2:3)
  output.innerHTML='<div class="three"><div>和<em>'+minus(advanced?2*a:5)+'</em></div><div>积<em>'+minus(advanced?a*a-2*b*b:6)+'</em></div><div class="change">左减右<em>'+(advanced?radical(0,sign*2*b):minus(-sign))+'</em></div></div>'
 }
 btnSwap.onclick=()=>{flip=!flip;render()}
 fields.forEach(f=>f.oninput=()=>{flip=false;render()});render()
}
// Exact fractions keep every long-division step reversible, including non-monic divisors.
function rat(a,b=1n){
 let m=a<0n?-a:a,n=b<0n?-b:b
 while(n)[m,n]=[n,m%n]
 if(b<0n)m=-m
 return [a/m,b/m]
}
const multiply=([a,b],[c,d])=>rat(a*c,b*d),subtract=([a,b],[c,d])=>rat(a*d-b*c,b*d)
const trim=A=>{while(A.length&&A.at(-1)[0]===0n)A.pop();return A}
function fmt(A){
 let result=''
 for(let d=A.length-1;d>=0;d--){
  let [x,y]=A[d];if(!x)continue
  result+=x<0n?(result?' − ':'−'):(result?' + ':'')
  if(x<0n)x=-x
  if(!d||x!==1n||y!==1n)result+=y===1n?String(x):(d?'(':'')+x+'/'+y+(d?')':'')
  if(d)result+='x'+(d>1?'⁰¹²³⁴⁵⁶'[d]:'')
 }
 return result||'0'
}
function polynomial(el){
 el.innerHTML='<div class="coeffs"><label>被除式系数<input value="1,0,-2,1" maxlength="64" aria-label="被除式系数"></label><label>除式系数<input value="1,-1" maxlength="64" aria-label="除式系数"></label>'+btn('复原','reset')+'</div>'+note('按从高次到常数项输入整数，用逗号隔开，缺项补 0。例如 1,0,−2,1 表示 x³ − 2x + 1。最高六次，系数绝对值不超过 99。')+out
 const [a,b]=el.querySelectorAll('input'),output=el.querySelector('.result')
 function parse(field){
  const list=field.value.trim().replace(/[−－]/g,'-').split(/[,，]/).map(x=>x.trim())
  if(list.length>7||list.some(x=>!/^[-+]?\d{1,2}$/.test(x)))return null
  return trim(list.reverse().map(x=>rat(BigInt(x))))
 }
 function update(){
  const R=parse(a),D=parse(b)
  if(!R||!D){output.textContent='请在两栏分别填写 1 至 7 个整数，用逗号隔开，每个数最多两位。';return}
  if(!D.length){output.textContent='除式不能是零多项式。';return}
  const A=fmt(R),B=fmt(D),Q=seq(Math.max(0,R.length-D.length+1)).map(()=>rat(0n))
  let rows=''
  while(R.length>=D.length){
   const d=R.length-D.length, term=multiply(R.at(-1),D.at(-1).slice().reverse())
   Q[d]=term
   const row=seq(d).map(()=>rat(0n)).concat([term])
   const prod=seq(d).map(()=>rat(0n)).concat(D.map(x=>multiply(x,term)))
   let before=fmt(R)
   prod.forEach((v,i)=>R[i]=subtract(R[i],v));trim(R)
   rows+='<li>商添上 <span>'+fmt(row)+'</span>，乘回除式再相减。<br><span>('+before+') − ('+fmt(prod)+') = '+fmt(R)+'</span></li>'
  }
  output.innerHTML='<div class="mathline">('+A+') ÷ ('+B+')</div>'+(rows?'<ol class="poly-steps">'+rows+'</ol>':'被除式为零或次数较低，可以直接停下。<br>')+'<b>商</b>　'+fmt(Q)+'<br><b>余式</b>　'+fmt(R)+'<div class="mathline">'+A+' = ('+B+')('+fmt(Q)+') + ('+fmt(R)+')</div>'
 }
 a.oninput=b.oninput=update
 el.querySelector('button').onclick=()=>{a.value='1,0,-2,1';b.value='1,-1';update()}
 update()
}

// Second edition. Compute both routes, so one counterexample can disprove a rule.
function checkRoutes(el,ideal){
 const n=ideal?12:6
 el.innerHTML='<div class="inputs">'+select(ideal?'外层模数':'小钟刻度',ideal?[2,3,4,5,6]:[3,4],ideal?5:3)+select('输入 a',seq(n),ideal?7:4)+select('输入 b',seq(n),ideal?7:5)+btn('复原','reset')+'</div>'+out+note(ideal?'把十二个刻度按外层余数着色。每张卡片上方是原刻度，下方是外层余数。':'大钟固定六格。小钟读取大钟的标准代表，再对自己的刻度数取余。')
 const [m,A,B]=el.querySelectorAll('select')
 function drawRoutes(){
  const k=+m.value,a=+A.value,b=+B.value
  const clock=(q,v,cap)=>{
   const art=point([128,128],91)+seq(q).map(i=>line(pos(i,q,80),pos(i,q,92))+(i===v?point(pos(i,q,110),17,fill(teal)):'')+label(pos(i,q,110),i,23,i===v?paper:teal)).join('')+line([128,128],pos(v,q,75),'stroke="'+accent+'" stroke-width="4"')+point([128,128],6,fill(teal))
   return '<div>'+draw(art,cap+'指向 '+v)+'<div>'+cap+'</div></div>'
  }
  const painting=ideal?'<div class="band" aria-label="十二个数的分组">'+seq(n).map(i=>'<span style="--h:'+(167+(i%k)*137)%360+'" title="外层余数 '+i%k+'">'+i+'<small>余 '+i%k+'</small></span>').join('')+'</div>':'<div class="dials">'+clock(n,(a+b)%n,'六格钟先加')+clock(k,(a%k+b%k)%k,'小钟直接加')+'</div>'
  function evaluate(symbol,fn){
   const inner=fn(a,b)%n,l=inner%k,r=fn(a%k,b%k)%k
   const bad=seq(n).reduce((sum,x)=>sum+seq(n).filter(y=>(fn(x,y)%n)%k!==fn(x%k,y%k)%k).length,0)
   return '<div class="routes"><div><small>先在模 '+n+' 下'+(symbol==='+'?'相加':'相乘')+'</small>'+a+' '+symbol+' '+b+' → '+inner+'<br>再模 '+k+' 得 <strong>'+l+'</strong></div><div><small>先把两数分别模 '+k+'</small>'+a+' → '+a%k+'，'+b+' → '+b%k+'<br>'+a%k+' '+symbol+' '+b%k+' 模 '+k+' 得 <strong>'+r+'</strong></div></div><div class="verdict '+(l===r?'':'change')+'">'+(l===r?'这组结果相同。':'这组结果不同。')+'枚举全部 '+n*n+' 对输入，'+(bad?'有 '+bad+' 对不一致。':'每一对都一致。')+'</div>'
  }
  const rule=!ideal?(6%k===0?'这是加法同态，六格走满一圈正好是小钟的两圈。':'这不是加法同态。例如 4 和 5 就能给出反例。'):(12%k===0?'映到零的刻度有 '+seq(12).filter(i=>i%k===0).join('、')+'。它们组成理想，取商得到模 '+k+' 整数环。':'5 不能整除 12。按标准余数染色以后，不能把模 5 的运算当成这里的商环运算。')
  el.querySelector('.result').innerHTML=painting+evaluate('+',(x,y)=>x+y)+(ideal?evaluate('×',(x,y)=>x*y):'')+'<p class="note">'+rule+'</p>'
 }
 el.querySelectorAll('select').forEach(s=>s.onchange=drawRoutes)
 el.querySelector('button').onclick=()=>{m.value=ideal?5:3;A.value=ideal?7:4;B.value=ideal?7:5;drawRoutes()}
 drawRoutes()
}
function quotient(el){
 // r^i s^j is encoded as i + 3j. The action on a position x is i + (-1)^j x.
 const words=['e','r','r²','s','rs','r²s']
 const mult=(x,y)=>mod(x%3+(x<3?1:-1)*(y%3),3)+3*((x>=3)!==(y>=3))
 const choices=['H = {e, s}','N = {e, r, r²}']
 el.innerHTML='<div class="inputs">'+select('子群',choices,choices[0])+'</div><div class="factorselect inputs"></div>'+out+note('行头是左边的代表，列头是右边的代表。读每一格时先做右边的动作。箭头之后写出乘积所属的左陪集。')
 const sel=el.querySelector('select')
 function reset(){
  const normal=sel.selectedIndex===1
  const names=normal?['N','sN']:['H','rH','r²H'],groups=normal?[[0,1,2],[3,4,5]]:[[0,3],[1,4],[2,5]]
  const group=x=>normal?+(x>=3):x%3
  const pane=el.querySelector('.factorselect')
  pane.innerHTML=select('左盒',names,names[0])+select('右盒',names,names[1])
  const [A,B]=pane.querySelectorAll('select')
  function compare(){
   const X=groups[A.selectedIndex],Y=groups[B.selectedIndex],seen=new Set()
   const head='<thead><tr><th>·</th>'+Y.map(y=>'<th scope="col">'+words[y]+'</th>').join('')+'</tr></thead>'
   const rows=X.map(x=>'<tr><th scope="row">'+words[x]+'</th>'+Y.map(y=>{
    const z=mult(x,y),j=group(z);seen.add(names[j])
    return '<td class="'+(j===0?'multiple':j===1?'':'factor')+'">'+words[z]+' → '+names[j]+'</td>'
   }).join('')+'</tr>').join('')
   el.querySelector('.result').innerHTML='<div>'+names.map((name,i)=>name+' = { '+groups[i].map(j=>words[j]).join(', ')+' }').join('　')+'</div><div class="data"><table aria-label="所有代表的乘法">'+head+'<tbody>'+rows+'</tbody></table></div><b>'+A.value+' · '+B.value+'　</b>'+(seen.size>1?'可能落入 '+Array.from(seen).join(' 或 ')+'，因代表而变。':'本组总落入 '+Array.from(seen)[0]+'。')+note(normal?'对 N 而言，四种盒子组合都给出唯一结果，商群有两个元素。':'H 和 rH 的乘积就有两个去向，因此不能靠代表相乘定义商群。即使某一格没有歧义，整张表仍不合格。')
  }
  A.onchange=B.onchange=compare;compare()
 }
 sel.onchange=reset;reset()
}
function four(el){
 const names=['0','1','α','α + 1'],ops=['＋','×','÷']
 el.innerHTML='<div class="inputs">'+select('左编号',seq(4),2)+select('运算',ops,'×')+select('右编号',seq(4),2)+btn('复原','reset')+'</div>'+out+note('编号 0、1、2、3 在四元域分别代表 0、1、α、α + 1。除法指乘以右边数的乘法逆元。')
 const [a,op,b]=el.querySelectorAll('select')
 // Bits are coefficients of 1 and α. Replace α² by α+1.
 const mul=(x,y)=>((x&1)?y:0)^((x&2)?((y&1?2:0)^(y&2?3:0)):0)
 function result(){
  const x=+a.value,y=+b.value,mode=op.selectedIndex
  function side(isField){
   const unit=isField?names:['0','1','2','3'],product=isField?mul:(x,y)=>x*y%4
   const inv=seq(4).find(z=>product(y,z)===1)
   const z=mode===0?(isField?x^y:(x+y)%4):mode===1?product(x,y):inv===undefined?null:product(x,inv)
   const show=v=>v===3&&isField?'(α + 1)':unit[v]
   const work=z===null?(y?'2 × 2 = 0，2 没有乘法逆元。':'不能除以零。'):mode===2?'右边的逆元是 '+unit[inv]+'，改算 '+show(x)+' × '+show(inv)+'。':isField?(mode===0?'同类项系数对 2 取余。':'展开后用 α² = α + 1 代换，系数模 2。'):'把整数运算的结果对 4 取余。'
   return '<div><small>'+(isField?'四元域':'模 4 整数环')+'</small>'+show(x)+' '+ops[mode]+' '+show(y)+'<strong>'+(z===null?'无定义':'= '+unit[z])+'</strong>'+work+'</div>'
  }
  el.querySelector('.result').innerHTML='<div class="routes calc">'+side(false)+side(true)+'</div>'
 }
 a.onchange=op.onchange=b.onchange=result
 el.querySelector('button').onclick=()=>{a.value=b.value='2';op.value='×';result()}
 result()
}
function permute(el){
 const sets=[['√2','−√2','√3','−√3'],['√2','−√2'],['2','3']]
 const labels=['(x² − 2)(x² − 3)','x² − 2','x² − 5x + 6']
 let original,image,pick=-1
 el.innerHTML='<div class="inputs">'+select('多项式',labels,labels[0])+btn('复原','reset')+'</div>'+note('上方的原数不动。依次点两张去向卡，交换这两个数的去向。再点一次选中的卡可取消。')+'<div class="rootcards"></div>'+out
 const sel=el.querySelector('select'),cards=el.querySelector('.rootcards')
 function reset(){
  pick=-1;original=sets[sel.selectedIndex];image=original.slice()
  cards.innerHTML=original.map((x,i)=>'<div><span>'+x+' ↓</span>'+btn(x)+'</div>').join('')
  cards.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
    if(pick<0)pick=i
    else{[image[i],image[pick]]=[image[pick],image[i]];pick=-1}
    render()
  })
  render()
 }
 function render(){
  const rational=sel.selectedIndex===2
  cards.querySelectorAll('button').forEach((b,i)=>{
    b.textContent=image[i];b.setAttribute('aria-pressed',String(i===pick));b.setAttribute('aria-label','把 '+original[i]+' 送到 '+image[i])
  })
  const checks=original.map((v,i)=>rational?image[i]===v:image[i].at(-1)===v.at(-1))
  const valid=checks.every(Boolean),bad=checks.indexOf(false)
  const msg=valid?(rational?'两个有理数都保持原位。':'每个数的平方都保持不变，每对相反数仍互为相反数。'):(rational?'有理数 '+original[bad]+' 被送到了 '+image[bad]+'，但底域中的数必须逐个固定。':original[bad]+' 的平方是 '+original[bad].at(-1)+'，而 '+image[bad]+' 的平方是 '+image[bad].at(-1)+'。')
  el.querySelector('.result').innerHTML='<b class="'+(valid?'':'change')+'">'+(valid?'通过关系检查。':'这种交换不合法。')+'</b>'+msg+note(pick>=0?'已选中第 '+(pick+1)+' 张去向卡，请选择另一张。':sel.selectedIndex===0?'24 种排法只有 4 种通过检查。下文将证明这 4 种都能实现。':rational?'两个根的和与积都不变，仍不足以保证可以交换它们。':'两种排法分别对应恒等映射与共轭。')
 }
 sel.onchange=el.querySelector('.reset').onclick=reset;reset()
}
function bisect(el){
 let k=0,lo=0
 el.innerHTML='<div class="inputs">'+btn('二分一步')+btn('退一步','reset')+btn('复原','reset')+'</div>'+out+note('橙点是这次准备检查的中点，绿色线段是会留下的一半。最多演算 24 步。读数显示近似值，符号判断使用精确的整数计算。')
 const [next,back,reset]=el.querySelectorAll('button')
 function state(){
   const den=2**k,L=lo/den,U=(lo+1)/den,p=BigInt(2*lo+1),q=BigInt(2*den)
   const num=p**5n-4n*p*q**4n+2n*q**5n
   return {L,U,M:(L+U)/2,pos:num>0n,value:Number(num)/Number(q**5n)}
 }
 const fmt=x=>String(+x.toFixed(10))
 function render(){
  const {L,U,M,pos,value}=state()
  const small=pos?M:L,large=pos?U:M
  next.disabled=k>=24;back.disabled=reset.disabled=k===0
  const bar='<svg viewBox="0 0 440 94" role="img" aria-label="当前区间保留'+(pos?'右':'左')+'半段" fill="none" stroke="currentColor" stroke-linecap="round">'+line([32,44],[408,44],'stroke-width="5" opacity=".18"')+line(pos?[220,44]:[32,44],pos?[408,44]:[220,44],'stroke-width="5" stroke="var(--teal)"')+point([32,44],5,fill(teal))+point([408,44],5,fill(teal))+point([220,44],7,fill(accent))+label([48,18],'左端 ＋',17)+label([220,18],'中点 '+(pos?'＋':'−'),17,accent)+label([396,18],'右端 −',17)+label([pos?314:126,75],'保留这一半',18,teal)+'</svg>'
  el.querySelector('.result').innerHTML='<b>已二分 '+k+' 次</b>　区间长度为 1 / '+2**k+'<div class="bracket">'+bar+'</div><div>当前区间　('+fmt(L)+', '+fmt(U)+')<br>中点 m = '+fmt(M)+'，f(m) ≈ '+(Math.abs(value)<.00001?value.toExponential(5):fmt(value))+'</div><p class="note">'+(k===24?'已完成 24 步，当前区间长度小于 0.00000006。':'中点的函数值为'+(pos?'正，替换左端':'负，替换右端')+'。下一步的区间为 ('+fmt(small)+', '+fmt(large)+')。')+'</p>'
 }
 next.onclick=()=>{if(k>=24)return;lo=2*lo+Number(state().pos);k++;render()}
 back.onclick=()=>{if(k){k--;lo=Math.floor(lo/2);render()}}
 reset.onclick=()=>{k=0;lo=0;render()};render()
}
Object.assign(labs,{hom:el=>checkRoutes(el,false),ideal:el=>checkRoutes(el,true),quotient,four,permute,bisect})


document.querySelectorAll('[data-lab]').forEach(el=>labs[el.dataset.lab](el))
})()
