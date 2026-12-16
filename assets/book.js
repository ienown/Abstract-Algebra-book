(()=>{
'use strict'
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s)), root=document.documentElement, header=$('.mast')
const get=k=>{try{return localStorage.getItem('algebra.v2.'+k)}catch{return ''}}
const set=(k,v)=>{try{localStorage.setItem('algebra.v2.'+k,v)}catch{}}
function theme(dark){
 root.classList.toggle('dark',dark)
 $('#theme').setAttribute('aria-pressed',String(dark))
}
theme(get('dark')==='true')
$('#theme').onclick=()=>{theme(!root.classList.contains('dark'));set('dark',root.classList.contains('dark'))}
const home=!!$('#chapters')
if(home){
 const search=$('#lookup')
 function find(){
  const q=search.value.trim().toLowerCase()
  for(let x of all('.termgroup dl>div'))x.hidden=!x.dataset.words.toLowerCase().includes(q)
  for(let g of all('.termgroup'))g.hidden=!g.querySelector('dl>div:not([hidden])')
  $('#empty').hidden=!!$('.termgroup:not([hidden])')
 }
 search.addEventListener('input',find)
 find()
} else {
 const side=$('.sidenav'),btn=$('.tocbtn')
 const sideButton=document.createElement('button')
 sideButton.id='sideToggle';sideButton.className='sideToggle'
 sideButton.setAttribute('aria-label','展开目录');sideButton.setAttribute('aria-expanded','false')
 sideButton.innerHTML='<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>'
 document.body.append(sideButton)
 function sideOpen(){return innerWidth<=870?side.classList.contains('visible'):!document.body.classList.contains('side-folded')}
 function show(open){
  if(innerWidth<=870)side.classList.toggle('visible',open)
  else document.body.classList.toggle('side-folded',!open)
  btn.setAttribute('aria-expanded',String(open))
  sideButton.setAttribute('aria-expanded',String(open))
  sideButton.setAttribute('aria-label',open?'收起目录':'展开目录')
 }
 sideButton.onclick=e=>{e.stopPropagation();show(!sideOpen())}
 show(sideOpen())
 btn.onclick=()=>show(!sideOpen())
 document.addEventListener('click',e=>{if(innerWidth<=870&&!btn.contains(e.target)&&!sideButton.contains(e.target))show(false)})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&innerWidth<=870)show(false)})
 addEventListener('resize',()=>show(sideOpen()),{passive:true})
 $('.print').onclick=()=>window.print()
 let closed=[]
 window.addEventListener('beforeprint',()=>{closed=all('details:not([open])');closed.forEach(x=>x.open=true)})
 window.addEventListener('afterprint',()=>closed.forEach(x=>x.open=false))
 let scale=Number(get('scale'))||0
 function resize(){
   const size=(innerWidth<700?17:18)+[0,2,4,-2][scale]
   root.style.setProperty('--size',size+'px')
   $('#size').title='调整字号（当前 '+size+' px）'
   // Large in-line formulas may scroll locally without widening the whole article.
   const width=$('article').clientWidth
   const math=all('.inmath'),sizes=math.map(span=>span.querySelector('.katex').offsetWidth)
   math.forEach((span,i)=>{
    span.classList.toggle('shortmath',sizes[i]>0&&sizes[i]<Math.min(170,width*.42)&&!span.closest('table'))
    span.classList.toggle('longmath',sizes[i]>width-62)
   })
 }
 $('#size').onclick=()=>{
  const here=document.elementFromPoint(innerWidth*.58,innerHeight*.36)?.closest('p,h2,h3,li')
  const top=here?.getBoundingClientRect().top
  scale=(scale+1)%4;set('scale',scale);resize()
  if(here)scrollBy(0,here.getBoundingClientRect().top-top)
 }
 resize()
 document.fonts.ready.then(resize)
 window.addEventListener('resize',resize)
 $('article').addEventListener('toggle',e=>{if(e.target.open)resize()},true)
}
const points=all(home?'.block':'article section'),links=all(home?'.mast nav a':'.sidenav nav a:not(:first-child)')
let lastY=scrollY
function locationChange(){
 const y=scrollY,down=y>lastY+2,up=y<lastY-2
 if(down&&y>110){header.classList.add('mast-hidden');root.classList.add('mast-hidden')}
 else if(up||y<60){header.classList.remove('mast-hidden');root.classList.remove('mast-hidden')}
 lastY=y
 const current=points.filter(s=>s.getBoundingClientRect().top<Math.min(innerHeight*.34,235)).length-1
 const atBottom=innerHeight+scrollY>=root.scrollHeight-3
 const actual=atBottom?links.length-1:Math.max(0,current)
 links.forEach((a,i)=>{
   a.classList.toggle(home?'selected':'active',actual===i)
   if(actual===i)a.setAttribute('aria-current','location')
   else a.removeAttribute('aria-current')
 })
 if(!home)$('#progress').style.width=(100*scrollY/Math.max(1,root.scrollHeight-innerHeight))+'%'
}
window.addEventListener('scroll',locationChange,{passive:true})
locationChange()
})()
