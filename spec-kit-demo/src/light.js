// A circular, diffused light perpendicular to the image plane.
// Fix the texture in local space, then centre and scale it with the reel.
const lamp=$('spotlight')
function lightScene(unit,center){
  const diameter=unit*3.54
  lamp.style.width=lamp.style.height=diameter+'px'
  lamp.style.top=center+'px'
  if(lamp.dataset.lit)return
  const n=1024
  lamp.width=lamp.height=n
  const ctx=lamp.getContext('2d',{alpha:false})
  if(!ctx)return
  const image=ctx.createImageData(n,n)
  const buf=image.data
  let seed=9147, k=0
  const random=()=>{
    seed=Math.imul(1664525,seed)+1013904223|0
    return (seed>>>0)/4294967296
  }
  // Precompute a radial profile so the light falls off equally on every axis.
  const falloff=Float32Array.from({length:4097},(_,i)=>{
    const d2=i/4096
    return Math.exp(-3.9*d2-4.4*d2*d2)
  })
  for(let j=0;j<n;j++){
    const y=(2*j+1)/n-1
    for(let i=0;i<n;i++){
      const x=(2*i+1)/n-1
      const intensity=falloff[Math.min(4096,Math.round((x*x+y*y)*4096))]
      const grain=(random()+random()-1)*10*Math.sqrt(intensity)
      buf[k++]=149*intensity+grain
      buf[k++]=130*intensity+grain
      buf[k++]=107*intensity+grain
      buf[k++]=255
    }
  }
  ctx.putImageData(image,0,0)
  lamp.dataset.lit='1'
}
function dimScene(progress){
  const change=smooth(progress*1.36)
  lamp.style.opacity=1-change
  lamp.style.transform='scale('+(1+.22*change)+')'
  $('stage').style.setProperty('--lit',change)
}
