const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path'),fs=require('node:fs')
const assert=require('node:assert/strict')
const out=path.resolve(__dirname,'../../../work/aspect')
const url=pathToFileURL(path.resolve(__dirname,'../../index.html')).href
const sizes=[[600,800],[800,800],[1280,720],[450,800],[1440,320],[180,1080],[1024,768],[1200,800]]
const errors=[]
fs.mkdirSync(out,{recursive:true})
async function fixtures(p){
  const data=await p.evaluate(async sizes=>{
    const photos=[...document.querySelectorAll('.picture img')]
    await Promise.all(photos.map(img=>img.decode()))
    return sizes.map(([w,h],i)=>{
      const img=photos[i%photos.length]
      const c=document.createElement('canvas')
      c.width=w;c.height=h
      const ctx=c.getContext('2d')
      const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight)
      const iw=img.naturalWidth*scale,ih=img.naturalHeight*scale
      ctx.drawImage(img,(w-iw)/2,(h-ih)/2,iw,ih)
      return c.toDataURL('image/jpeg',.87).split(',')[1]
    })
  },sizes)
  return data.map((s,i)=>({name:'photo-'+i+'.jpg',mimeType:'image/jpeg',buffer:Buffer.from(s,'base64')}))
}
async function snap(p,name){
  await p.screenshot({path:path.join(out,name+'.jpg'),quality:91})
}
async function verifyBackdrop(p,id){
  const canvas=p.locator('canvas[data-backdrop-for="'+id+'"]')
  await canvas.waitFor({state:'visible'})
  assert(await canvas.evaluate(el=>{
    const box=el.getBoundingClientRect(),parent=el.parentElement.getBoundingClientRect()
    return box.left<=parent.left&&box.top<=parent.top&&box.right>=parent.right&&box.bottom>=parent.bottom&&
      getComputedStyle(el).filter.includes('blur(')
  }),id+' backdrop does not fill preview')
}
async function verify(p,idx){
  await p.waitForFunction(i=>Number(document.querySelector('#count strong').textContent)===i+1,idx)
  await p.waitForFunction(()=>[...document.querySelectorAll('#track img')].every(img=>img.naturalWidth&&img.complete))
  await p.evaluate(async()=>{await Promise.all(document.querySelector('#track').getAnimations().map(a=>a.finished))})
  const rows=await p.evaluate(()=>[...document.querySelectorAll('.frame')].map(e=>{
    const pic=e.querySelector('button'),img=pic.querySelector('img'),box=pic.getBoundingClientRect()
    const back=e.querySelector('canvas.photo-backdrop')
    return {
      x:box.x,right:box.right,w:box.width,h:box.height,offset:Number(e.dataset.offset),
      ratio:img.naturalWidth/img.naturalHeight,fit:getComputedStyle(img).objectFit,
      background:back?back.getContext('2d').getImageData(24,16,1,1).data[3]:0,
      count:e.querySelector('.holes').childElementCount
    }
  }))
  const width=p.viewportSize().width
  const active=rows.find(r=>r.offset===0)
  assert(Math.abs(active.x+active.w/2-width/2)<1,'off centre '+JSON.stringify(active))
  assert(rows[0].x<0 && rows.at(-1).right>width,'gap at film edge')
  const gaps=[]
  for(const [i,r] of rows.entries()){
    const [w,h]=sizes[(idx+r.offset%sizes.length+sizes.length)%sizes.length]
    assert(Math.abs(r.ratio-w/h)<.001,'wrong photo order')
    assert.equal(r.fit,'contain')
    const requested=r.ratio*r.h
    if(requested>=Math.max(82,r.h*.36)&&requested<=width*(width<=760 ? .91 : .80)+.1){
      assert(Math.abs(requested-r.w)<1,'unnecessary padding')
    }else if(Math.abs(requested-r.w)>1)assert.equal(r.background,255,'missing blurred fill')
    assert(r.count>=2)
    if(i){
      const gap=r.x-rows[i-1].right
      assert(gap>=6.9&&gap<=22.1,'bad gap '+gap)
      gaps.push(gap)
    }
  }
  return gaps
}
async function main(){
  const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome'})
  try{
    const page=async(opts={})=>{
      const p=await browser.newPage({offline:true,viewport:{width:1366,height:768},...opts})
      p.on('pageerror',e=>errors.push(e.message))
      p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
      p.setDefaultTimeout(9500)
      return p
    }
    const p=await page()
    await p.goto(url)
    const files=await fixtures(p)
    await p.click('#edit')
    await p.setInputFiles('#files',files)
    await p.waitForSelector('#thumbs button:nth-child(8)')
    await p.fill('#inputText','风吹过海边的傍晚。')
    await p.waitForFunction(()=>document.querySelector('.editPic canvas').getContext('2d').getImageData(24,16,1,1).data[3]===255)
    await verifyBackdrop(p,'preview')
    await snap(p,'editor')
    await p.click('#save')
    await p.waitForSelector('#editor',{state:'hidden'})
    await p.reload()
    await p.waitForFunction(()=>document.querySelector('#shotsLeft').textContent==='08')
    const grip=await p.locator('#grip').boundingBox()
    await p.mouse.move(grip.x+grip.width/2,grip.y+grip.height/2)
    await p.mouse.down()
    await p.mouse.move(grip.x+215,grip.y+grip.height/2)
    await p.mouse.up()
    await p.waitForSelector('body.minimal:not(.rolled)')
    const gaps=[]
    for(let i=0;i<8;i++){
      if(i)await p.click('#next')
      gaps.push(...await verify(p,i))
      if([0,1,2,4,5].includes(i))await snap(p,'frame-'+i)
    }
    assert(Math.max(...gaps)-Math.min(...gaps)>3)
    await p.click('#next')
    await verify(p,0)
    await p.mouse.click(15,15)
    await p.locator('.frame[data-offset="1"] .picture').click()
    await verify(p,1)
    await p.click('#prev')
    await verify(p,0)
    console.log('PASS 8 种片幅，预览、重载、手拉、点击、连续翻片和首尾回环，桌面间距',Math.min(...gaps),Math.max(...gaps))
    const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#download')])
    const copy=path.join(out,'mixed.html')
    await dl.saveAs(copy)
    await p.click('#changeStock')
    await p.click('button[data-stock="ilford-hp5-plus"]')
    await p.waitForSelector('#proof[data-ready=true]')
    await verifyBackdrop(p,'proof')
    await p.hover('#compare')
    await p.mouse.down()
    await verifyBackdrop(p,'rawProof')
    await p.mouse.up()
    await p.click('#applyStock')
    await p.waitForFunction(()=>document.querySelector('.frame:not(.side) img').dataset.ready==='true')
    await verify(p,0)
    await p.click('#changeStock')
    await p.click('button[data-stock="original"]')
    await p.click('#applyStock')
    await verify(p,0)
    console.log('PASS 切换黑白胶卷及还原照片后保持个人胶卷的间距与尺寸')
    // Compare the same physical picture on both sides of a midpoint transition.
    await p.click('#flow')
    const crossing=await p.evaluate(()=>new Promise(resolve=>{
      const target=document.querySelector('.frame[data-offset="1"]')
      let x=target.getBoundingClientRect().left,last=performance.now()
      function sample(t){
        const now=target.getBoundingClientRect().left
        if(target.dataset.offset==='0')return resolve({move:x-now,dt:t-last,connected:target.isConnected})
        x=now;last=t;requestAnimationFrame(sample)
      }
      requestAnimationFrame(sample)
    }))
    assert(crossing.connected&&crossing.move>=-.1&&crossing.move<.12*crossing.dt+1,JSON.stringify(crossing))
    await p.keyboard.press('Space')
    const paused=await p.locator('#track').getAttribute('style')
    await p.waitForTimeout(250)
    assert.equal(await p.locator('#track').getAttribute('style'),paused)
    await p.click('#next')
    await verify(p,2)
    console.log('PASS 走片跨越中心无跳动，暂停保留相对位移，接管后重新居中')
    await p.close()
    const m=await page({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
    await m.goto(pathToFileURL(copy).href)
    await m.tap('#skipIntro')
    await verify(m,0)
    const client=await m.context().newCDPSession(m)
    const film=await m.locator('#film').boundingBox()
    const y=film.y+film.height*.5
    for(const x of [250,191,120])await client.send('Input.dispatchTouchEvent',{type:x===250?'touchStart':'touchMove',touchPoints:[{x,y}]})
    await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    await verify(m,1)
    await snap(m,'phone')
    for(const [width,height] of [[320,568],[844,390],[768,1024],[1920,1080],[390,844]]){
      await m.setViewportSize({width,height})
      await m.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
      for(let i=1;i<=8;i++){
        await m.tap('#next')
        await verify(m,(i+1)%8)
        if(i===1&&width===390)await snap(m,'phone-wide')
      }
    }
    console.log('PASS 离线导出、触摸翻片、减少动态效果、手机横竖屏和平板及大屏')
    assert.deepEqual(errors,[])
    console.log('OK',browser.version())
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
