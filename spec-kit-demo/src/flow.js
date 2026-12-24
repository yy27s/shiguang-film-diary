// Keep the nearest exposure as the current one. At the halfway mark the
// leftmost frame is recycled on the right without moving any visible photo.
let running=false,flowMode=false,autoOpen=false,phase=0,lastTime=0,advanceId=0,pitch=0
function updateTransport(){
  $('flow').setAttribute('aria-pressed',String(running))
  const text=running?'暂停滑动':flowMode?'继续滑动':'自动滑动'
  $('flow').replaceChildren(icon(running?'pause':'slide'),document.createTextNode(text))
  $('flow').title=text+' · 每格 '+$('rate').value+' 秒'
  $('flowRate').hidden=!flowMode
  $('film').classList.toggle('gliding',flowMode&&!motion.matches)
}
function endFlow(hold=false){
  autoOpen=false
  if(!flowMode)return
  cancelAnimationFrame(advanceId)
  lastTime=0
  running=false
  playbackView(false)
  if(!hold){
    phase=0
    flowMode=false
    $('track').style.transform=''
  }
  $('memory').setAttribute('aria-live','polite')
  updateTransport()
}
function rollForward(){
  const rail=$('track')
  index=wrap(index+1)
  rail.firstElementChild.remove()
  rail.append(frameAt(2))
  bindFrame(rail.children[1],-1)
  bindFrame(rail.children[2],0)
  perforate()
  describeFrame()
}
function tick(t){
  if(!running)return
  const elapsed=lastTime?Math.min(150,Math.max(0,t-lastTime)):0
  lastTime=t
  phase+=elapsed/(1000*Number($('rate').value))
  if(phase>=(motion.matches?1:.5)){
    phase-=1
    rollForward()
  }
  if(!motion.matches)$('track').style.transform='translate3d('+(-phase*pitch)+'px,0,0)'
  advanceId=requestAnimationFrame(tick)
}
function toggleFlow(){
  if(total()<2||onCover())return
  if(running){endFlow(true);return}
  if(!flowMode){stop();cancelSlide();phase=0}
  pitch=$('track').firstElementChild.getBoundingClientRect().width
  ended=initialCover=false
  running=flowMode=true
  playbackView(true)
  $('memory').setAttribute('aria-live','off')
  updateTransport()
  advanceId=requestAnimationFrame(tick)
}
$('startFlow').onclick=()=>{
  if(grab||destination!==null||total()<2)return
  autoOpen=true
  playbackView(true)
  openRoll(false)
}
$('flow').onclick=toggleFlow
$('rate').onchange=updateTransport
motion.addEventListener('change',()=>endFlow())
window.addEventListener('resize',()=>{
  if(flowMode){
    pitch=$('track').firstElementChild.getBoundingClientRect().width
    if(!motion.matches)$('track').style.transform='translate3d('+(-phase*pitch)+'px,0,0)'
  }
})
