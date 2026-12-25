// Decode originals locally. Only the current job enters the worker, so cancelled
// previews and offscreen contact sheets never fill a worker message queue.
function labThread(){
  self.onmessage=async({data:{bitmap,stock,params,seed}})=>{
    try{
      const c=new OffscreenCanvas(bitmap.width,bitmap.height)
      expose(c,bitmap,stock,params,seed)
      bitmap.close()
      self.postMessage(await c.convertToBlob({type:'image/jpeg',quality:.97}))
    }catch{self.postMessage(null)}
  }
}
let lab,processing=false,epoch=0
const jobs=[],cache=new Map(),frameKeys=new WeakMap()
let frameNumber=0
function getLab(){
  if(lab===undefined){
    lab=null
    if(typeof OffscreenCanvas!=='undefined' && typeof Worker!=='undefined'){
      const url=URL.createObjectURL(new Blob([expose.toString(),'\n(',labThread.toString(),')()'],{type:'text/javascript'}))
      try{ lab=new Worker(url) }catch{}finally{URL.revokeObjectURL(url)}
    }
  }
  return lab
}
async function processFrame(job){
  const {frame,stock,thumb,seed}=job,params=recipes[stock.preset]
  const original=new Image()
  original.src=frame.src
  await original.decode()
  const scale=thumb?Math.min(1,360/Math.max(original.width,original.height)):1
  const w=Math.max(1,Math.round(original.width*scale)),h=Math.max(1,Math.round(original.height*scale))
  if(getLab()&&typeof createImageBitmap==='function'){
    try{
      const bitmap=await createImageBitmap(original,{resizeWidth:w,resizeHeight:h,resizeQuality:'high'})
      const photo=await new Promise(resolve=>{
        lab.onmessage=e=>resolve(e.data)
        lab.onerror=()=>resolve(null)
        lab.postMessage({bitmap,stock,params,seed},[bitmap])
      })
      if(photo)return photo
    }catch{}
    lab.terminate();lab=null
  }
  const surface=make('canvas')
  surface.width=w;surface.height=h
  expose(surface,original,stock,params,seed)
  return new Promise(resolve=>surface.toBlob(resolve,'image/jpeg',.97))
}
// Use a small, soft copy of the rendered pixels. No second filter job or
// additional photo data is stored in the roll or its export.
function addBackdrop(img){
  const surface=make('canvas','photo-backdrop')
  surface.dataset.backdropFor=img.id||'photo'
  surface.setAttribute('aria-hidden','true')
  surface.width=48
  surface.height=32
  img.before(surface)
  const draw=()=>{
    if(img.naturalWidth)surface.getContext('2d').drawImage(img,0,0,48,32)
  }
  img.onload=draw
  if(img.complete)draw()
}
addBackdrop($('preview'))
addBackdrop($('rawProof'))
addBackdrop($('proof'))
function present(img,key,url){
  if(img.dataset.render!==key)return
  img.src=url
  img.dataset.ready='true'
  if(img===$('proof'))$('proofStatus').hidden=true
}
function resetLab(){
  epoch++
  jobs.length=0
  for(const url of cache.values())URL.revokeObjectURL(url)
  cache.clear()
  inView.disconnect()
}
async function drain(){
  if(processing)return
  processing=true
  while(jobs.length){
    const job=jobs.shift(),{targets,key}=job
    if(!targets.some(i=>i.isConnected&&i.dataset.render===key))continue
    try{
      const blob=await processFrame(job)
      if(job.epoch!==epoch)continue
      const url=URL.createObjectURL(blob)
      cache.set(key,url)
      if(cache.size>32){
        const oldest=cache.keys().next().value
        URL.revokeObjectURL(cache.get(oldest));cache.delete(oldest)
      }
      for(const img of targets)present(img,key,url)
    }catch{
      for(const img of targets)if(img.dataset.render===key){
        img.src=job.frame.src
        img.dataset.ready='fallback'
        if(img===$('proof'))$('proofStatus').textContent='未能预览，正在显示原片'
        else notify('此照片暂时无法模拟，保留原片')
      }
    }
  }
  processing=false
}
const thumbnails=new WeakMap()
const inView=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(!isIntersecting)continue
    inView.unobserve(target)
    const job=thumbnails.get(target)
    if(job)queuePhoto(job)
    thumbnails.delete(target)
  }
},{rootMargin:'200px'})
function queuePhoto(job){
  const {key,targets:[img]}=job
  if(job.epoch!==epoch)return
  if(cache.has(key)){
    const url=cache.get(key)
    cache.delete(key);cache.set(key,url);present(img,key,url)
    return
  }
  const same=jobs.find(j=>j.key===key)
  if(same)same.targets.push(img)
  else if(job.priority)jobs.unshift(job)
  else jobs.push(job)
  queueMicrotask(drain)
}
function paintPhoto(img,frame,stock=chosen,thumb=false,priority=false){
  inView.unobserve(img)
  if(!frameKeys.has(frame))frameKeys.set(frame,++frameNumber)
  const key=frameKeys.get(frame)+':'+stock.id+(thumb?':s':'')
  img.dataset.render=key
  img.dataset.ready=String(stock===originalStock)
  if(stock===originalStock){img.src=frame.src;return}
  if(img!==$('proof'))img.removeAttribute('src')
  const seed=(frame.src.length*157+frame.src.charCodeAt(frame.src.length>>1))>>>0
  const job={frame,stock,thumb,priority,key,targets:[img],seed,epoch}
  if(thumb){thumbnails.set(img,job);inView.observe(img)}
  else queuePhoto(job)
}
function clearPending(img){
  img.removeAttribute('src')
  const surface=img.previousElementSibling
  if(surface?.classList.contains('photo-backdrop'))surface.getContext('2d').clearRect(0,0,48,32)
  delete img.dataset.render
}
