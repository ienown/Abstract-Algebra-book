(()=>{
'use strict'
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s)), root=document.documentElement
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
 function show(open){side.classList.toggle('visible',open);btn.setAttribute('aria-expanded',String(open))}
 btn.onclick=()=>show(!side.classList.contains('visible'))
 document.addEventListener('click',e=>{if(!btn.contains(e.target))show(false)})
 document.addEventListener('keydown',e=>{if(e.key==='Escape')show(false)})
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
function locationChange(){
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
