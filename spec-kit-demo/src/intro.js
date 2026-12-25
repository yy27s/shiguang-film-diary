// Pull the actual photo strip between two moving parts. Distances are CSS pixels.
const viewer=$('viewer'), stage=$('stage'), carrier=$('mechanism')
const film=$('film'), can=$('reel'), tongue=$('leader')
const foot=viewer.querySelector('footer')
const inside=[film,$('memory'),foot]
const onCover=()=>document.body.classList.contains('rolled')
const clamp01=n=>Math.min(1,Math.max(0,n))
const smooth=n=>{const t=clamp01(n);return t*t*(3-2*t)}
let geometry, pull=0, grab=null, animation=0, destination=null
// The pull layout survives playback. Only automatic hiding ends on pause.
let minimal=false, cleanMode=''
const isClean=()=>document.body.classList.contains('clean')
function syncClean(){
  document.body.classList.toggle('minimal',minimal)
  document.body.classList.toggle('clean',!!cleanMode)
  $('showControls').hidden=!!grab||destination!==null||(!cleanMode&&!minimal)
  $('showControls').textContent=cleanMode?'退出清屏':'显示全部工具'
  if(cleanMode||minimal)$('toast').hidden=true
}
function playbackView(active){
  if(cleanMode==='manual')return
  cleanMode=active?'auto':''
  syncClean()
}
function switchClean(enable,keyboard=false){
  if(grab||destination!==null)return
  if(enable)cleanMode=playing||running?'auto':'manual'
  else if(cleanMode)cleanMode=''
  else minimal=false
  syncClean()
  if(!enable&&keyboard)$(flowMode?'flow':playing||minimal?'play':'cleanScreen').focus({preventScroll:true})
}
$('cleanScreen').onclick=()=>switchClean(true)
$('showControls').onclick=e=>switchClean(false,!e.detail)
function restoreByTap(e){
  if((!cleanMode&&!minimal)||grab||destination!==null)return
  e.stopPropagation()
  e.preventDefault()
  switchClean(false)
}
// attachSwipe's click guard runs first, so finishing a swipe never restores the UI.
film.addEventListener('click',restoreByTap,true)
viewer.addEventListener('click',e=>{
  if(!e.target.closest('button,#reel,#film,header,footer'))restoreByTap(e)
},true) // Check before the playback buttons swap their SVG icons.
document.addEventListener('keydown',e=>{
  if(e.repeat||e.metaKey||e.altKey||e.ctrlKey||e.target.matches('input,textarea,select')||
     document.querySelector('dialog[open]')||grab||destination!==null)return
  if(e.key.toLowerCase()==='h'||(e.key==='Escape'&&(cleanMode||minimal))){
    e.preventDefault()
    switchClean(e.key!=='Escape'&&!cleanMode,true)
  }
})
function measureReel(){
  const w=viewer.clientWidth, h=viewer.clientHeight
  const mid=w/2, F=film.offsetHeight
  const narrow=w<=760 && w<h
  const shallow=h<510&&w>h
  const size=Math.min(w*.438,h*(shallow?.333:.357),440)
  const center=h*(narrow?.467:shallow?.463:.466)
  lightScene(size,center)
  const leg=mid+Math.max(size,F)*.16
  const goal=Math.min(148,w*.142,size*.43)
  const travel=leg+(F-size)*.70
  geometry={w,h,mid,F,size,leg,travel,goal,
    offset:center-(stage.offsetTop+stage.offsetHeight/2),
    centeredOffset:h/2-(stage.offsetTop+stage.offsetHeight/2),
    frame:film.querySelector('.frame:not(.side)').offsetWidth}
  can.style.width=size*240/280+'px'
  tongue.style.width=size*257/280+'px'
  $('pullPrompt').style.top=Math.min(center+size*.74+h*(narrow?.098:.087),h*(narrow?.805:.862))+'px'
}
function placeReel(distance){
  const {mid,F,size,travel,leg,goal,offset,frame}=geometry
  pull=Math.max(0,Math.min(travel,distance))
  const p=pull/travel
  const blend=smooth(p), rise=smooth(p*2.6)
  const height=size+(F-size)*blend
  const zoom=height/size
  const joint=mid-size*.027
  // Keep the printed grip under the pointer as the film grows into the full viewer.
  const right=joint+pull-(height-size)*.70
  const left=joint-leg*p
  const ratio=height/F
  const finalY=cleanMode?geometry.centeredOffset:0
  carrier.style.transform='translateY('+(offset*(1-blend)+finalY*blend)+'px) rotate('+(-5.5*(1-rise))+'deg)'
  can.style.transform='translate('+(left-height*236/280)+'px,-50%) scale('+zoom+')'
  tongue.style.transform='translate('+(right-1)+'px,-50%) scale('+zoom+')'
  $('shaft').setAttribute('transform','translate('+(Math.sin(pull/18)*19)+' 0)')
  const clear=1-smooth(pull/(goal*1.06))
  const hints=$('leadIn')
  hints.style.opacity=clear
  hints.inert=!!grab || destination!==null || clear<.8
  dimScene(p)
  if(pull>0){
    // Start at the right edge of the current picture and unmask it from the reel.
    const shift=Math.min(0,right-mid-frame*ratio*.5)
    const clipL=Math.max(0,mid+(left-mid-shift-3)/ratio)
    const clipR=Math.max(0,mid-(right-mid-shift+2)/ratio)
    film.style.visibility='visible'
    film.style.transform='translateX('+shift+'px) scale('+ratio+')'
    film.style.clipPath='inset(0 '+clipR+'px 0 '+clipL+'px)'
  }else film.style.visibility=''
  const captions=minimal?smooth((pull/goal-.15)/.85):smooth((p-.57)/.43)
  for(const block of [$('memory'),foot]){
    block.style.opacity=captions
    block.style.visibility=captions?'visible':''
  }
  viewer.classList.toggle('readyToOpen',pull>=goal && p<.76)
}
function refreshIntro(){
  if(!onCover())return
  const p=geometry?pull/geometry.travel:0
  measureReel()
  placeReel(p*geometry.travel)
  viewer.classList.add('positioned')
}
function endTravel(out,keyboard){
  destination=null
  animation=0
  viewer.classList.remove('pulling','readyToOpen')
  if(!out)minimal=false
  syncClean()
  if(out){
    document.body.classList.remove('rolled')
    viewer.classList.remove('positioned')
    for(const el of [...inside,carrier,can,tongue,$('leadIn')])el.removeAttribute('style')
    for(const el of inside)el.inert=false
    $('rewind').hidden=false
    $('leadIn').inert=true
    if(keyboard)film.querySelector('.frame:not(.side) button').focus({preventScroll:true})
    if(autoOpen){
      if(!document.hidden&&!document.querySelector('dialog[open]'))toggleFlow()
      else stop()
    }
  }else{
    measureReel()
    placeReel(0)
    if(keyboard)tongue.focus({preventScroll:true})
  }
}
function settle(out,keyboard=false,instant=false){
  cancelAnimationFrame(animation)
  const start=pull/geometry.travel, target=out?1:0
  if(motion.matches || instant || start===target){endTravel(out,keyboard);return}
  destination=out
  $('leadIn').inert=true
  const duration=out?Math.max(250,680*(1-start)**.55):Math.min(760,260+510*start)
  const begin=performance.now()
  function update(t){
    const u=clamp01((t-begin)/duration)
    const eased=out && start>.01?1-(1-u)**3:smooth(u)
    placeReel((start+(target-start)*eased)*geometry.travel)
    if(u<1)animation=requestAnimationFrame(update)
    else endTravel(out,keyboard)
  }
  animation=requestAnimationFrame(update)
}
function openRoll(keyboard=true,instant=false){
  if(onCover() && !grab && destination===null)settle(true,keyboard,instant)
}
function rewind(keyboard){
  if(onCover())return
  stop()
  $('toast').hidden=true
  cancelSlide()
  window.scrollTo(0,0)
  for(const el of inside)el.inert=true
  $('rewind').hidden=true
  document.body.classList.add('rolled')
  measureReel()
  placeReel(geometry.travel)
  viewer.classList.add('positioned')
  settle(false,keyboard)
}
function abandon(){
  if(!grab)return
  const id=grab.id
  grab=null
  if(tongue.hasPointerCapture(id))tongue.releasePointerCapture(id)
  settle(false)
}
tongue.addEventListener('pointerdown',event=>{
  if(!event.isPrimary||event.button!==0||grab||destination===true||!onCover())return
  if(destination===false){
    cancelAnimationFrame(animation)
    destination=null
  }
  grab={id:event.pointerId,x:event.clientX,y:event.clientY,from:pull,travelled:false}
  minimal=true
  syncClean()
  refreshIntro()
  tongue.setPointerCapture(event.pointerId)
  viewer.classList.add('pulling')
  $('leadIn').inert=true
})
function pullTo(event){
  if(!grab||event.pointerId!==grab.id)return
  const dx=event.clientX-grab.x,dy=event.clientY-grab.y
  if(Math.hypot(dx,dy)>6)grab.travelled=true
  if(grab.travelled)placeReel(grab.from+dx)
}
tongue.addEventListener('pointermove',pullTo)
tongue.addEventListener('pointerup',event=>{
  if(!grab||event.pointerId!==grab.id)return
  pullTo(event)
  const go=!grab.travelled||pull>=geometry.goal
  if(!grab.travelled){
    minimal=false
    syncClean()
    refreshIntro()
  }
  grab=null
  viewer.classList.remove('pulling')
  settle(go)
})
for(const type of ['pointercancel','lostpointercapture'])tongue.addEventListener(type,event=>{
  if(event.pointerId===grab?.id)abandon()
})
tongue.onclick=e=>{if(e.detail===0)openRoll()}
$('pullPrompt').onclick=e=>openRoll(!e.detail)
$('skipIntro').onclick=e=>openRoll(!e.detail,true)
$('rewind').onclick=e=>rewind(!e.detail)
document.addEventListener('keydown',e=>{if(e.key==='Escape')abandon()})
window.addEventListener('blur',abandon)
window.addEventListener('resize',()=>{
  if(!onCover())return
  abandon()
  refreshIntro()
})
document.fonts.ready.then(refreshIntro)
