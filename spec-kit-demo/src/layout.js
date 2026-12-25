// Positions are measured from the centre of the active photo, before any
// opening transform. Keep enough neighbours to fill both ends during a swipe.
let centres=new Map(), layoutRequest=0
const distanceTo=offset=>centres.get(offset)
function layoutStrip(advance=0,reset=false){
  const rail=$('track')
  if(reset){
    film.classList.toggle('custom',!demo)
    setStripHeight()
  }
  const available=film.clientWidth
  const ruler=getComputedStyle(film,'::before')
  const high=parseFloat(ruler.height),standard=parseFloat(ruler.width)
  const maxWidth=available*(available<=760 ? .91 : .80)
  const pitch=Math.max(22,Math.min(56,innerWidth*.0305))
  const cards=new Map()
  if(!reset)for(const card of rail.children)cards.set(Number(card.dataset.offset)-advance,card)
  const positions=new Map()
  const insert=(offset,edge)=>{
    const item=roll.frames[wrap(index+offset)]
    const ideal=high*(item.ratio||1.5)
    const photo=Math.min(maxWidth,Math.max(82,high*.36,ideal))
    // Each neighbour contributes half its spacing at the shared edge.
    const gap=Math.max(7,Math.min(22,high*.019+photo*.013))
    const width=demo?standard:photo+gap
    const centre=edge+Math.sign(offset)*width/2
    positions.set(offset,centre)
    const card=cards.get(offset)||frameAt(offset)
    cards.delete(offset)
    if(card.isConnected)bindFrame(card,offset)
    card.dataset.offset=offset
    card.style.left='calc(50% + '+(centre-width/2)+'px)'
    card.style.width=width+'px'
    if(!demo){
      card.style.setProperty('--gap',gap+'px')
      card.classList.toggle('compact',photo<250)
      card.classList.toggle('narrow',photo<160)
      const img=card.querySelector('.picture img')
      const extend=Math.abs(photo-ideal)>.5
      if(extend&&!img.previousElementSibling)addBackdrop(img)
      if(!extend&&img.previousElementSibling){
        img.onload=null
        img.previousElementSibling.remove()
      }
    }
    const n=Math.max(2,Math.round(width/pitch))
    for(const row of card.querySelectorAll('.holes')){
      if(row.children.length!==n)row.replaceChildren(...Array.from({length:n},()=>make('i')))
    }
    if(!card.isConnected){
      if(offset<0)rail.prepend(card)
      else rail.append(card)
    }
    return width
  }
  if(reset)rail.replaceChildren()
  const half=insert(0,0)/2
  for(const sign of [-1,1]){
    let edge=half,limit=available/2
    for(let n=1;n<=2||edge<limit;n++){
      const width=insert(sign*n,sign*edge)
      if(n===1)limit+=half+width/2
      edge+=width
    }
  }
  for(const card of cards.values())card.remove()
  centres=positions
}
function setStripHeight(){
  if(demo)return
  // Fit common landscape formats without letting a single panorama shrink the roll.
  let widest=1
  for(const f of roll.frames)widest=Math.max(widest,f.ratio||1)
  viewer.style.setProperty('--widest',Math.min(widest,16/9))
}
function resizeStrip(){
  if(!centres.size)return
  cancelSlide()
  layoutStrip()
  positionFlow()
}
function queueLayout(){
  if(layoutRequest)return
  layoutRequest=requestAnimationFrame(()=>{
    layoutRequest=0
    setStripHeight()
    resizeStrip()
    refreshIntro()
  })
}
