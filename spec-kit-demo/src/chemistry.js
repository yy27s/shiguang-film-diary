// 手调的 sRGB 外观，不是乳剂测量值。描述、S 曲线、饱和度、暖调、洋红、黑位、颗粒、暗部冷调。
// 单色模式的最后两列为红、绿通道权重。正色片对红色不敏感。
const recipes={
 c50:['晴日细颗粒 · 暖色光晕',.14,1.09,5,1,4,.57,7],
 cine4:['日光平衡 · 柔和红晕',.13,1.06,7,1,8,.95,11],
 fire125:['橙红高光 · 透亮暗部',.43,1.26,14,5,9,1.56,13],
 hred:['红鳞暖调 · 猩红光晕',.41,1,8,3,6,1.4,2],
 redrum:['深红阴影 · 琥珀高光',.29,1.08,9,2,7,1.52,3],
 phoenixBlue:['冷暖色交换 · 青蓝暖橙',.37,1.23,1,2,6,1.32,7],
 cold:['钨丝灯平衡 · 蓝调',.16,1,-13,1,7,1.14,12],
 em:['柔和色彩 · 暖色高光',.15,.97,6,2,9,1.16,5],
 cn:['鲜活色彩 · 暖色对比',.29,1.21,9,2,6,1.24,6],
 lomo92:['褪色蓝调 · 复古颗粒',.17,.84,-5,3,15,1.58,11],
 sunkiss:['琥珀夕阳 · 柔和颗粒',.14,.93,16,3,15,1.48,6],
 metropolis:['高反差灰绿 · 突出红色',.44,.43,0,-5,8,1.24,5],
 orwo5:['灰棕低饱和 · 明显颗粒',.13,.64,7,-2,15,1.54,7],
 orwo4:['暖棕影调 · 柔和色彩',.18,.82,9,1,10,1.32,7],
 aero:['航空彩负 · 红色鲜亮',.29,1.18,7,4,5,.68,8],
 aeroIR:['假彩红外 · 绯红植被',.38,1.24,-4,4,4,1.12,5],
 fuji400:['鲜明蓝绿 · 偏暖高光',.27,1.14,4,-1,5,1.08,7],
 vel100:['饱和红蓝 · 细腻亮部',.46,1.39,2,4,2,.54,7],
 kchrome:['深红与金黄 · 浓黑暗部',.5,1.17,8,1,2,.64,6],
 pvc:['鲜明色彩 · 温暖肤色',.2,1.17,9,2,7,.81,8],
 reala:['自然色彩 · 细颗粒',.12,1,-1,-2,5,.52,3],
 natura:['高感日常 · 颗粒与暖光',.15,.98,6,-2,10,1.2,9],
 astia:['柔润肤色 · 淡雅反转',.19,.95,2,1,5,.59,4],
 fortia:['樱粉暖调 · 浓艳色彩',.47,1.58,4,5,2,.63,7],
 soft:['柔和黑白 · 低反差',-.04,0,0,0,12,.92,0,.29,.58],
 extend:['延伸红感 · 明暗分离',.34,0,0,0,4,.89,0,.45,.49],
 tmax:['细密颗粒 · 清晰灰阶',.28,0,0,0,4,.61,0,.33,.58],
 fom100:['细颗粒 · 经典黑白',.32,0,0,0,5,.81,0,.31,.59],
 fom200:['柔和中间调 · 细密颗粒',.21,0,0,0,7,.84,0,.3,.59],
 fom400:['厚重颗粒 · 深黑暗部',.37,0,0,0,5,1.3,0,.32,.56],
 gp3:['复古灰阶 · 柔和反差',.21,0,0,0,9,1.06,0,.31,.58],
 shd:['经典黑白 · 中等反差',.25,0,0,0,6,1.14,0,.3,.58],
 neutral:['自然色彩 · 柔和高光',.14,.98,3,0,6,1,3],
 muted:['低饱和 · 柔灰暗部',.09,.84,3,-2,10,1.18,4],
 warm:['暖阳 · 明亮中间调',.19,1.09,10,2,7,1.1,3],
 vivid:['鲜艳色彩 · 浓郁暗部',.32,1.22,4,1,4,1.05,5],
 gold:['金黄日光 · 暖红肤色',.22,1.15,15,1,7,1.2,5],
 plus:['橙黄暖调 · 柔和颗粒',.15,1.04,12,3,11,1.25,3],
 ultra:['浓蓝天空 · 鲜明暖色',.32,1.26,6,2,4,1.16,12],
 pro:['自然肤色 · 轻暖中调',.12,.96,7,2,6,.76,5],
 p160:['细腻肤色 · 柔和低反差',-.08,.84,7,2,8,.55,4],
 p400:['温润肤色 · 柔和高光',.06,.92,9,3,10,.84,7],
 p800:['琥珀暖调 · 可见颗粒',.13,1.01,12,4,9,1.1,9],
 ektar:['高饱和红蓝 · 细颗粒',.37,1.29,3,3,3,.45,7],
 e100:['清冷通透 · 纯净白色',.39,1.09,-4,0,2,.48,4],
 fuji:['清透青绿 · 清淡肤色',.14,1.04,-2,-4,7,.87,5],
 superia:['浓绿与蓝 · 鲜亮对比',.29,1.18,0,-5,5,1.04,8],
 proh:['薄荷绿暗部 · 粉彩肤色',-.09,.82,0,-4,13,.76,9],
 velvia:['浓艳红绿 · 深邃暗部',.51,1.48,3,3,1,.51,5],
 provia:['平衡冷调 · 清晰层次',.34,1.15,-3,0,3,.56,5],
 chrome:['明快通透 · 高反差',.39,1.17,0,0,2,.7,5],
 instax:['明亮肤色 · 奶白高光',.17,.95,2,3,14,.71,6],
 polaroid:['乳白暖光 · 蓝绿暗部',-.06,.81,8,3,22,1,16],
 fire:['烈橙色 · 强反差光晕',.53,1.33,15,5,3,1.66,17],
 fire2:['暖红色 · 较细颗粒',.32,1.2,10,3,5,1.11,10],
 v50:['日光平衡 · 细腻暗部',.11,1.04,3,0,6,.43,6],
 v250:['柔暖日光 · 青色阴影',.09,1.02,6,1,9,.78,12],
 v200:['灯光平衡 · 清冷阴影',.11,.98,-8,1,7,.74,13],
 v500:['冷蓝阴影 · 柔暖亮部',.08,.95,-4,1,11,1,18],
 day:['电影日光 · 暖色光晕',.15,1.05,6,1,7,.9,10],
 night:['钨丝灯光 · 蓝调红晕',.22,1.09,-12,2,6,1.08,19],
 red:['红鳞效果 · 琥珀黄高光',.27,1,11,2,7,1.18,3],
 purple:['绿色转紫 · 冷青天空',.28,1.15,0,2,5,1.15,5],
 aqua:['蓝橙互换 · 青色植被',.31,1.16,1,0,6,1.25,7],
 metro:['低饱和 · 高反差保留红色',.44,.46,0,-4,10,1.22,5],
 retro:['复古橄榄绿 · 褪色暖调',.16,.73,9,-4,15,1.43,5],
 cross:['交叉冲洗 · 黄绿亮部',.48,1.3,13,-9,3,1.28,19],
 blue:['冷蓝色调',.18,1.03,-18,2,8,1,8],
 pink:['糖果粉色调',.08,.96,5,16,14,.95,5],
 teal:['深色蓝绿调',.19,1.09,-9,-10,6,1,10],
 violet:['冷蓝紫调',.19,1,-13,12,6,1,9],
 rose:['玫瑰暖调',.19,1,13,10,7,1,8],
 leak:['暖调漏光',.15,1.09,8,2,10,1.02,4],
 bw:['传统黑白 · 银盐颗粒',.25,0,0,0,6,1.12,0,.29,.6],
 fine:['细颗粒 · 清晰灰阶',.33,0,0,0,3,.65,0,.31,.58],
 ortho:['正色黑白 · 红色压暗',.37,0,0,0,3,.88,0,.04,.64],
 hard:['浓黑高反差',.59,0,0,0,2,1.19,0,.26,.61],
 paper:['柔灰黑白 · 纸面质感',-.09,0,0,0,16,1.7,0,.26,.58],
 infra:['红外近似 · 明亮植被',.43,0,0,0,4,.95,0,.62,.48],
 xx:['电影黑白 · 硬朗影调',.38,0,0,0,5,1.34,0,.32,.61],
 acros:['绵密灰阶 · 细腻暗部',.19,0,0,0,4,.49,0,.26,.61],
 hp:['宽容灰阶 · 柔和颗粒',.19,0,0,0,8,1.23,0,.31,.57],
 fp:['丰富中间调 · 细颗粒',.24,0,0,0,5,.78,0,.3,.58],
 delta:['通透灰阶 · 清晰细节',.31,0,0,0,4,.69,0,.32,.58],
 push:['高感黑白 · 粗颗粒',.37,0,0,0,9,1.92,0,.31,.56],
 xp:['染料黑白 · 平滑高光',.13,0,0,0,8,.62,0,.31,.58],
 tx:['纪实黑白 · 深黑粗颗粒',.45,0,0,0,4,1.45,0,.28,.59],
 instantBW:['即时黑白 · 柔灰高光',.18,0,0,0,15,.94,0,.31,.59]
}
const motifs={jelly:'三色渐变',stereo:'红蓝渐变',heart:'红心',iceheart:'冰蓝心形',snow:'飘雪',alien:'绿色外星人',ufo:'飞碟',paw:'猫爪',prism:'棱镜光',rainbow:'彩虹光',stars:'蓝色星尘',laser:'蓝绿激光',nebula:'星云',web:'蓝色光网',scratches:'彩色划痕',streak:'细划痕',bolt:'蓝色闪电',redbolt:'红色闪电',whitebolt:'白色闪电',bubbles:'气泡',dots:'绿光斑',sunset:'上暖下冷',patch:'彩色光斑',sunrise:'上冷下暖',clover:'三叶草',emerald:'绿光网',paper:'纸纹',smile:'颜文字',spark:'星芒',cat:'猫咪',spiral:'螺旋光',bokeh:'散景',halo:'光圈'}

Object.assign(motifs,{apollo:'蓝黄渐变',letters:'数字与字母',glitch:'黑白电视干扰纹'})
// Pure canvas pipeline. The same code runs in a worker or on the page as a fallback.
function expose(canvas,bitmap,stock,profile,seed){
  const {width:w,height:h}=canvas
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(bitmap,0,0,w,h)
  const pixels=ctx.getImageData(0,0,w,h),data=pixels.data
  const {preset:p,effect:fx}=stock
  const [,contrast,sat,warm,tint,lift,grain,cool,red=.26,green=.61]=profile
  const clip=x=>Math.min(255,Math.max(0,x))
  const strength=grain*(2.9+Math.log2(1+(parseFloat(stock.iso)||200)/50)*1.6)
  const patternSeed=seed
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const tone=new Float32Array(256),rt=new Float32Array(256),gt=new Float32Array(256),bt=new Float32Array(256)
  for(let i=0;i<256;i++){
    const x=i/255,mid=4*x*(1-x),shade=(1-x)*(1-x),soft=1-x*x
    tone[i]=lift+(248-lift+Math.min(6,contrast*17))*(x+contrast*x*(1-x)*(2*x-1)*2)
    rt[i]=warm*mid+tint*soft-cool*shade
    gt[i]=warm*.21*mid-tint*.61*soft+cool*.26*shade
    bt[i]=-warm*mid+tint*.35*soft+cool*shade
  }
  const glow={day:.57,c50:.31,cine4:.59,night:.94,fire:.85,fire2:.52,fire125:.76,hred:.73}[p]
  const mask=glow?ctx.createImageData(w,h):null
  for(let j=0;j<data.length;j+=4){
    let r=data[j],g=data[j+1],b=data[j+2]
    const l=clip(Math.round(r*red+g*green+b*(1-red-green)))
    const noise=(random()+random()+random()-1.5)*strength*(.57+l*(255-l)/23000)
    if(!sat){
      const y=tone[l]+noise+(p==='infra'?Math.max(0,g-(r+b)/2)*1.35:0)
      data[j]=data[j+1]=data[j+2]=y
      continue
    }
    if(mask){
      const hot=clip((Math.max(l,r*.9)-204)*5.2)
      mask.data[j]=hot;mask.data[j+1]=hot*.14;mask.data[j+3]=255
    }
    const chroma=sat*((p==='metro'||p==='metropolis')&&r>g*1.18&&r>b*1.16?1.95:1)
    let R=tone[l]+(r-l)*chroma+rt[l],G=tone[l]+(g-l)*chroma+gt[l],B=tone[l]+(b-l)*chroma+bt[l]
    if(p==='red'){R=1.31*l+28;G=.94*l-26;B=.56*l-47}
    if(p==='redrum'){R=1.35*l+36;G=1.07*l-37;B=.65*l-49}
    if(p==='hred'){R=1.28*l+29;G=.85*l-39;B=.56*l-31}
    if(p==='aqua'||p==='phoenixBlue'){R=.93*B+10;B=r*1.04;G=.82*g+.21*r}
    if(p==='aeroIR'){
      const leaf=Math.max(0,g-(r+b)*.5)
      R+=leaf*2.45;G-=leaf*1.62;B-=leaf*.61
    }
    if(p==='aero'||p==='kchrome')R+=Math.max(0,r-(g+b)*.5)*.18
    if(p==='purple'){
      const leaf=Math.max(0,g-(r+b)*.5),sky=Math.max(0,b-r)
      R+=leaf*1.5;G+=sky*.62-leaf*1.3;B+=leaf*2.35
    }
    if(p==='ektar'||p==='ultra'){R+=Math.max(0,r-g)*.14;B+=Math.max(0,b-g)*.18}
    if(p==='fuji'||p==='superia'||p==='proh')G+=Math.max(0,g-r)*.18
    data[j]=R+noise;data[j+1]=G+noise;data[j+2]=B+noise
  }
  ctx.putImageData(pixels,0,0)
  ctx.globalCompositeOperation='screen'
  if(mask){
    const lights=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas')
    lights.width=w;lights.height=h
    lights.getContext('2d').putImageData(mask,0,0)
    for(const size of [.004,.016]){
      ctx.filter='blur('+Math.max(1,size*Math.min(w,h))+'px)'
      ctx.globalAlpha=glow*(size<.01?.78:.48)
      ctx.drawImage(lights,0,0)
    }
    ctx.filter='none'
    ctx.globalAlpha=1
  }
  if(!fx&&p!=='leak')return
  // Pre-exposures stay registered to a frame when it is revisited.
  seed=(patternSeed+stock.id.length*601)>>>0
  ctx.scale(w/1000,w/1000)
  const H=h/w*1000,tau=2*Math.PI
  const disk=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()}
  const wash=(x,y,r,color)=>{
    const g=ctx.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color);g.addColorStop(1,'transparent')
    disk(x,y,r,g)
  }
  const stripes=(colors,x,y)=>{
    const g=ctx.createLinearGradient(0,0,x,y)
    colors.split(' ').forEach((c,i,a)=>g.addColorStop(i/(a.length-1),'#'+c))
    ctx.fillStyle=g;ctx.fillRect(0,0,1000,H)
  }
  const rainbow='d71f51 994cee 326eef 12bdb2 e89432 e53530'
  ctx.globalAlpha=.49
  if(fx==='apollo')stripes('235ecc 2b4b80 ffc341',950,H*.25)
  if(fx==='letters'){
    ctx.fillStyle='#fff';ctx.font='bold 30px monospace'
    for(let i=0;i<40;i++)ctx.fillText('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(random()*36)],random()*950,random()*H)
  }
  if(fx==='glitch'){
    for(let i=0;i<170;i++){
      ctx.fillStyle='rgba(255,255,255,'+random()+')'
      ctx.fillRect(random()*700,H*(i%2?.27:.75)+random()*37,random()*420,random()*2)
    }
  }
  if(p==='leak'){wash(38,H*.74,460,'#ff3715');wash(0,H*.61,185,'#ffab16');wash(976,0,365,'#bf214d')}
  if(fx==='jelly')stripes('29b375 2857b2 fe7015',0,H)
  if(fx==='stereo')stripes('ca3122 a72647 235cdf',1000,0)
  if(fx==='rainbow'||fx==='prism')stripes(rainbow,1000,fx==='prism'?H:0)
  if(fx==='sunset'||fx==='sunrise')stripes(fx==='sunset'?'fa6124 040109 1f71df':'1f71df 040109 fa6124',0,H)
  if(fx==='patch'||fx==='prism'||fx==='bokeh'){
    for(let i=0;i<24;i++){
      const c='#'+rainbow.split(' ')[i%6]
      if(fx==='bokeh')disk(random()*1000,random()*H,random()*43+7,c+'88')
      else wash(random()*1000,random()*H,random()*220+75,c)
    }
  }
  if(fx==='stars'||fx==='nebula'||fx==='snow'||fx==='dots'){
    const color=fx==='dots'?'#59ff29':fx==='snow'?'#ffffff':fx==='nebula'?'#39ccff':'#4a7bff'
    if(fx==='nebula'||fx==='stars')for(let i=0;i<6;i++)wash(random()*1000,random()*H,210,color+'aa')
    for(let i=0;i<(fx==='dots'?36:340);i++){
      let x=random()*1000,y=random()*H,r=random()**3*(fx==='dots'?10:3)+.45
      wash(x,y,r*3,color);disk(x,y,r,color)
    }
  }
  if(['bolt','whitebolt','redbolt','web','emerald','scratches','streak','laser','paper'].includes(fx)){
    const bolt=fx.endsWith('bolt'),mesh=fx==='web'||fx==='emerald'
    const c=({bolt:'#add5ff',whitebolt:'#fff',redbolt:'#ff532e',web:'#58a4eb',emerald:'#42e97d'})[fx]
    for(let n=0;n<(bolt?2:mesh?18:fx==='laser'?5:90);n++){
      let x=random()*1000,y=0
      ctx.beginPath();ctx.moveTo(x,y)
      if(bolt||mesh)for(let k=0;k<34;k++){x+=random()*64-32;y+=H/32;ctx.lineTo(x,y)}
      else ctx.lineTo(x+(random()-.5)*(fx==='streak'?50:760),H)
      ctx.strokeStyle=c||(fx==='laser'?n%2?'#3bff67':'#2181ff':fx==='scratches'?'hsl('+random()*360+' 80% 68%)':'#ddd')
      ctx.lineWidth=bolt?2.7:mesh?1.5:fx==='laser'?6:random()*.82
      ctx.shadowBlur=bolt?16:6;ctx.shadowColor=ctx.strokeStyle;ctx.stroke()
      if(bolt){ctx.lineWidth=7;ctx.globalAlpha=.25;ctx.stroke();ctx.globalAlpha=.72}
    }
  }
  if(fx==='bubbles'||fx==='halo'||fx==='spiral'){
    ctx.strokeStyle='#ffc795';ctx.lineWidth=2
    for(let i=0;i<(fx==='bubbles'?64:5);i++){
      const x=random()*1000,y=random()*H
      ctx.beginPath()
      if(fx==='spiral')for(let t=0;t<28;t+=.09)ctx.lineTo(x+5*t*Math.cos(t),y+5*t*Math.sin(t))
      else ctx.arc(x,y,random()*(fx==='halo'?160:44)+10,0,tau)
      ctx.stroke()
    }
  }
  const symbol={paw:'🐾',clover:'♣',heart:'♥',iceheart:'♥',smile:'(˘◡˘)',cat:'=^.^=',spark:'✧',alien:'👽',ufo:'🛸'}[fx]
  if(symbol){
    ctx.fillStyle=({iceheart:'#6abaff',heart:'#ff354a',alien:'#65ff68',clover:'#fff'})[fx]||'#ffd5bc'
    for(let i=0;i<15;i++){
      ctx.font=(20+random()*32)+'px Arial, sans-serif'
      ctx.fillText(symbol,random()*970,random()*H)
    }
  }
}
