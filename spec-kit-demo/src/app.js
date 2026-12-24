(() => {
'use strict'
const $ = id => document.getElementById(id)
const all = selector => [...document.querySelectorAll(selector)]
const make = (tag,cls,text) => {
  const el = document.createElement(tag)
  if (cls) el.className=cls
  if (text!=null) el.textContent=text
  return el
}
const pad = n => String(n).padStart(2,'0')
function icon(id) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('aria-hidden','true')
  svg.setAttribute('class','icon')
  const use = document.createElementNS(svg.namespaceURI,'use')
  use.setAttribute('href','#i-'+id)
  svg.append(use)
  return svg
}
function label(el,text) {
  el.title = text
  el.setAttribute('aria-label',text)
}
const embedded = JSON.parse($('data').textContent)
const readOnly=!!embedded.copy
$('data').textContent='__EMBEDDED_ROLL__'
const shell = readOnly ? '' : '<!doctype html>\n'+document.documentElement.outerHTML
$('data').remove()
all('[data-icon]').forEach(el=>el.prepend(icon(el.dataset.icon)))
let toastTimer
function notify(message,ms=2800) {
  if(isClean())return
  clearTimeout(toastTimer)
  $('toast').textContent=message
  $('toast').hidden=false
  toastTimer=setTimeout(()=>$('toast').hidden=true,ms)
}
let roll=embedded, demo= !readOnly || !!embedded.demo
let index=readOnly?0:6, initialCover=!readOnly
let playing=false, autoTimer, ended=false
let soundOn=false, audio, musicTimer, master
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const total=()=>roll.frames.length
const wrap=n=>(n%total()+total())%total()
const current=()=>roll.frames[index]

function storage(save) {
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('shiguang-annual-diary-1',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('rolls')
    req.onerror=req.onblocked=()=>reject(new Error('无法打开本地存储'))
    req.onsuccess=()=>{
      const db=req.result
      try {
        const tx=db.transaction('rolls',save===undefined?'readonly':'readwrite')
        const table=tx.objectStore('rolls')
        const op=save===null?table.delete('personal'):save?table.put(save,'personal'):table.get('personal')
        tx.oncomplete=()=>{db.close(); resolve(op.result)}
        tx.onabort=()=>{db.close(); reject(tx.error)}
      } catch(e) {db.close();reject(e)}
    }
  })
}

const edgeCode = (top,num) => {
  const el=make('div','rim '+(top?'top':'bottom'))
  el.setAttribute('aria-hidden','true')
  el.append(make('i','',top?edgeName(chosen):num),make('i','',top?num:'FILM  DIARY'),make('i',top?'':'barcode',top?'35MM  '+num+'A':''))
  return el
}
function bindFrame(el,offset){
  const pic=el.querySelector('button')
  el.classList.toggle('side',!!offset)
  pic.tabIndex=offset?-1:0
  if(offset){
    pic.setAttribute('aria-hidden','true')
    pic.removeAttribute('aria-label')
    pic.removeAttribute('title')
  }else{
    pic.removeAttribute('aria-hidden')
    pic.setAttribute('aria-label','查看第 '+pad(index+1)+' 张完整照片')
  }
  pic.onclick=()=>{
    const distance=Array.prototype.indexOf.call($('track').children,el)-2
    if(distance)step(distance)
    else openPhoto()
  }
}
function frameAt(offset) {
  const idx=wrap(index+offset), frame=roll.frames[idx], num=pad(idx+1)
  const el=make('div','frame'+(offset?' side':''))
  const pic=make('button','picture'+(demo?'':' personal'))
  const img=make('img')
  img.alt=frame.text||'第 '+num+' 张照片'
  paintPhoto(img,frame,chosen,false,!offset)
  img.draggable=false
  pic.append(img)
  if (frame.date) {
    const parts=frame.date.slice(2).split('-')
    pic.append(make('span','dateback',"'"+parts.join('  ')))
  }
  if(total()===1 && offset) pic.style.visibility='hidden'
  el.append(edgeCode(true,num),pic,edgeCode(false,num))
  bindFrame(el,offset)
  for(const side of ['top','bottom']){
    const strip=make('div','holes '+side)
    strip.setAttribute('aria-hidden','true')
    el.append(strip)
  }
  return el
}
function perforate(){
  const card=$('track').firstElementChild
  if(!card)return
  const n=Math.max(10,Math.round(card.getBoundingClientRect().width / Math.max(22,Math.min(56,innerWidth*.0305))))
  all('.holes').forEach(el=>{
    if(el.children.length===n)return
    el.replaceChildren(...Array.from({length:n},()=>make('i')))
  })
}
let slide=null
function cancelSlide() {
  if (slide) { slide.cancel(); slide=null }
  $('track').style.transform=''
}
function showFrame(direction=0,drag=0) {
  cancelSlide()
  const rail=$('track')
  const hadFocus=rail.contains(document.activeElement)
  rail.replaceChildren(...[-2,-1,0,1,2].map(frameAt))
  perforate()
  if(hadFocus) rail.children[2].querySelector('button').focus({preventScroll:true})
  if(direction && !motion.matches) {
    const start=direction*rail.children[2].getBoundingClientRect().width+drag
    slide=rail.animate([{transform:'translateX('+start+'px)'},{transform:'translateX(0px)'}],{duration:450,easing:'cubic-bezier(.22,.75,.2,1)'})
  }
  describeFrame()
  if(direction && !motion.matches) $('memory').animate([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:380})
}
function frameTime(frame,short=false){
  const date=frame.date?.slice(short?5:0).replace(/-/g,'.')
  return [date,frame.time].filter(Boolean).join(' ')
}
function describeFrame(){
  const frame=current()
  const when=frameTime(frame)
  $('caption').textContent=frame.text
  $('caption').scrollTop=0
  $('caption').hidden=!frame.text
  $('metadata').hidden=!(when||frame.place)
  $('date').textContent=when
  $('date').dateTime=[frame.date,frame.time].filter(Boolean).join('T')
  $('date').hidden=!when
  $('between').hidden=!(when && frame.place)
  $('location').hidden=!frame.place
  $('place').textContent=frame.place
  $('count').replaceChildren(make('strong','',pad(index+1)),make('i','','/'),document.createTextNode(pad(total())))
  $('count').setAttribute('aria-label','第 '+(index+1)+' 张，共 '+total()+' 张')
  if($('lightbox').open) showLarge()
}
function renderRoll(){
  endFlow()
  resetLab()
  renderStock()
  $('filmStats').textContent=(demo?'示例胶卷':'年度胶卷')+'  /  '+pad(total())+' 张'
  $('shotsLeft').textContent=pad(total())
  document.title='拾光胶卷'
  $('edit').replaceChildren(icon(demo?'plus':'edit'),document.createTextNode(demo?'制作胶卷':'编辑胶卷'))
  $('guide').hidden=readOnly
  $('clearLine').hidden=readOnly||demo
  $('demoNote').hidden=!demo
  $('credits').hidden=!demo
  $('edit').hidden=$('download').hidden=readOnly
  $('readOnlyFull').hidden=!readOnly
  $('overview').title=demo?'示例胶卷 · 底片总览':'我的胶卷 · 底片总览'
  for(const key of ['prev','next','play','speed','flow','startFlow','rate'])$(key).disabled=total()<2
  for(const el of all('.edge'))el.hidden=total()<2
  ended=false
  showFrame()
  refreshIntro()
}
function stop(completed=false) {
  endFlow()
  playing=false
  playbackView(false)
  clearTimeout(autoTimer)
  $('play').replaceChildren(icon('play'))
  $('play').title=completed?'重新放映':'自动放映　空格'
  $('play').setAttribute('aria-label',completed?'重新放映':'自动放映')
  $('memory').setAttribute('aria-live','polite')
  if(completed) {ended=true; notify('放映结束 · 点播放可从头再看')}
}
function schedule(){
  clearTimeout(autoTimer)
  if(!playing)return
  autoTimer=setTimeout(()=>{
    if(index===total()-1){stop(true);return}
    index++
    showFrame(1)
    schedule()
  },Number($('speed').value)*1000)
}
function play(){
  if(total()<2)return
  endFlow()
  if(playing){stop();return}
  if(ended||index===total()-1||(initialCover&&demo)){index=0; showFrame()}
  initialCover=false
  ended=false
  playing=true
  playbackView(true)
  $('memory').setAttribute('aria-live','off')
  $('play').replaceChildren(icon('pause'))
  $('play').title='暂停放映　空格'
  $('play').setAttribute('aria-label','暂停放映')
  schedule()
}
function step(dir,drag=0) {
  if(total()===1)return
  if(flowMode&&!motion.matches)drag-=phase*pitch
  initialCover=false
  stop()
  ended=false
  index=wrap(index+dir)
  showFrame(dir,drag)
}
$('prev').onclick=$('goBack').onclick=$('largerPrev').onclick=()=>step(-1)
$('next').onclick=$('goNext').onclick=$('largerNext').onclick=()=>step(1)
$('play').onclick=play
$('speed').onchange=schedule
window.addEventListener('resize',perforate)

function attachSwipe(el,move){
  let start,blockedUntil=0
  const release=e=>{
    if(!start||e.pointerId!==start.id)return
    const dx=e.clientX-start.x
    const swiped=start.xOnly && e.type!=='pointercancel' && (Math.abs(dx)>Math.min(65,innerWidth*.105) || (Math.abs(dx)>18 && performance.now()-start.t<250))
    if(start.xOnly)blockedUntil=performance.now()+340
    if(swiped)step(dx<0?1:-1,move?start.drag:0)
    else if(move&&start.xOnly){
      $('track').style.transform=''
      if(!motion.matches)$('track').animate([{transform:'translateX('+start.drag+'px)'},{transform:'none'}],{duration:180})
    }
    start=null
  }
  el.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0 || e.target.closest('.edge,.close') || total()<2)return
    if(running&&!isClean())endFlow(true)
    start={x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId,xOnly:false,drag:0,base:flowMode&&!motion.matches?-phase*pitch:0}
  })
  el.addEventListener('pointermove',e=>{
    if(!start||e.pointerId!==start.id)return
    const dx=e.clientX-start.x,dy=e.clientY-start.y
    if(!start.xOnly) {
      if(Math.max(Math.abs(dx),Math.abs(dy))<8)return
      if(Math.abs(dx)<Math.abs(dy)){start=null;return}
      start.xOnly=true
      stop()
      cancelSlide()
      el.setPointerCapture(e.pointerId)
    }
    if(move&&!motion.matches){
      const cap=$('track').firstElementChild.offsetWidth*.9
      start.drag=Math.max(-cap,Math.min(cap,dx+start.base))
      $('track').style.transform='translateX('+start.drag+'px)'
    }
  })
  el.addEventListener('pointerup',release)
  el.addEventListener('pointercancel',release)
  // Horizontal gestures belong to the reel. Leave vertical panning and pinch zoom native.
  el.addEventListener('touchmove',e=>{
    if(start?.xOnly && e.touches.length===1 && e.cancelable)e.preventDefault()
  },{passive:false})
  el.addEventListener('click',e=>{if(performance.now()<blockedUntil && e.detail){e.stopPropagation();e.preventDefault()}},true)
}
attachSwipe($('film'),true)
attachSwipe($('lightbox'),false)
function modal(id){stop();$('toast').hidden=true;$(id).showModal()}
for(const btn of all('.close'))btn.onclick=()=>btn.closest('dialog').close()
for(const box of all('dialog:not(#editor)'))box.onclick=e=>{if(e.target===box)box.close()}
$('about').onclick=()=>modal('info')
function showLarge(){
  const frame=current()
  paintPhoto($('large'),frame,chosen,false,true)
  const info=[frameTime(frame),frame.place].filter(Boolean).join(' · ')
  $('largeText').textContent=[frame.text,info].filter(Boolean).join('\n')||pad(index+1)+' / '+pad(total())
}
function openPhoto(){modal('lightbox');showLarge()}
$('lightbox').onclose=()=>clearPending($('large'))
$('gallery').onclose=()=>$('grid').replaceChildren()
$('overview').onclick=()=>{
  $('galleryMeta').textContent=roll.year+'  /  '+(demo?'示例胶卷':'我的胶卷')+'  ·  '+total()+' 张'
  $('grid').replaceChildren(...roll.frames.map((f,i)=>{
    const btn=make('button',i===index?'selected':'')
    const img=make('img')
    paintPhoto(img,f,chosen,true)
    img.alt=f.text||'底片 '+pad(i+1)
    img.loading='lazy'
    const when=frameTime(f,true)
    btn.append(img,make('small','',pad(i+1)+(when?'   /   '+when:'')+(f.place?'  '+f.place:'')))
    btn.onclick=()=>{index=i;initialCover=false;ended=false;showFrame();$('gallery').close()}
    return btn
  }))
  modal('gallery')
  $('grid').children[index].scrollIntoView({block:'nearest'})
}
async function fullscreen(){
  try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen()
    else openPhoto()
  }catch{openPhoto()}
}
$('full').onclick=$('readOnlyFull').onclick=fullscreen
document.addEventListener('fullscreenchange',()=>{
  for(const el of [$('full'),$('readOnlyFull')]){
    el.replaceChildren(icon(document.fullscreenElement?'less':'full'))
    label(el,document.fullscreenElement?'退出全屏':'全屏放映')
  }
})
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.target.matches('input,textarea,select'))return
  if(document.querySelector('dialog[open]:not(#lightbox)'))return
  if(onCover()){
    if(e.key==='ArrowRight'||((e.code==='Space'||e.key==='Enter')&&!e.target.closest('button'))){
      e.preventDefault()
      if(!e.repeat)openRoll()
    }
    return
  }
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault()
    step(e.key==='ArrowLeft'?-1:1)
  } else if (e.code==='Space'&&!$('lightbox').open&&!e.repeat) {
    if(e.target.matches('button:focus-visible')&&e.target!==$('play')&&
       !(e.target.matches('.picture')&&(playing||running)))return
    e.preventDefault()
    if(e.target===$('flow')||(flowMode&&e.target!==$('play')))toggleFlow()
    else play()
  }
})
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){stop();if(soundOn)toggleSound()}
})
/* A quiet, original four-bar piano-like phrase. Audio is opt-in. */
async function toggleSound(){
  const btn=$('sound')
  if(soundOn){
    clearInterval(musicTimer)
    master.gain.setTargetAtTime(0,audio.currentTime,.08)
    soundOn=false
  }else{
    try {
      audio=audio||new AudioContext()
      await audio.resume()
      if(soundOn)return
      master=audio.createGain()
      master.gain.value=.16
      master.connect(audio.destination)
      const notes=[48,55,64,67,71,67,64,55,45,52,60,64,67,64,60,52,41,48,57,60,64,60,57,48,43,50,59,62,69,67,62,59]
      let beat=0
      function tone(){
        const osc=audio.createOscillator(),amp=audio.createGain(),t=audio.currentTime
        osc.frequency.value=440*Math.pow(2,(notes[beat%notes.length]-69)/12)
        amp.gain.setValueAtTime(0,t)
        amp.gain.linearRampToValueAtTime(beat%4===0?.48:.31,t+.024)
        amp.gain.exponentialRampToValueAtTime(.0001,t+2.75)
        osc.connect(amp).connect(master)
        osc.start(t);osc.stop(t+2.8)
        beat++
      }
      tone()
      musicTimer=setInterval(tone,525)
      soundOn=true
    }catch{notify('当前浏览器无法播放音乐');return}
  }
  label(btn,soundOn?'关闭背景音乐':'开启背景音乐')
  btn.setAttribute('aria-pressed',String(soundOn))
}
$('sound').onclick=toggleSound
/*STOCKS*/
/*INTRO*/
/*EDITOR*/
async function init(){
  renderRoll()
  if(readOnly)return
  try{
    const saved=await storage()
    if(saved?.frames?.length && !$('editor').open){
      roll=saved;demo=false;index=0;renderRoll()
    }
  }catch{notify('本地存储不可用，制作后请导出胶卷',5200)}
}
init()
})()
