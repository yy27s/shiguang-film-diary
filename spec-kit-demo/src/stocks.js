const catalog=__CATALOG__
const originalStock={id:'original',brand:'拾光',name:'400',iso:'400',kind:['原片'],alias:'原图 默认 无滤镜 shiguang'}
const setting='shiguang-film-stock-v1'
let chosen=originalStock,candidate=chosen,category=''
try{
  const saved=readOnly?embedded.stockId:localStorage.getItem(setting)
  chosen=catalog.find(s=>s.id===saved)||originalStock
}catch{}
const aliasMap={
 Kodak:'柯达 柯達 科达',Fujifilm:'富士 Fuji 拍立得',Ilford:'伊尔福 伊爾福 依尔福',Lucky:'乐凯 樂凱',Shanghai:'上海 申光',Polaroid:'宝丽来 拍立得 拍立得相纸',
 CineStill:'电影卷 电影胶片',Harman:'哈曼 凤凰',Rollei:'禄来',Lomography:'乐魔 洛莫 Lomo',Kentmere:'肯特米尔 肯特梅尔',AgfaPhoto:'爱克发 爱克法',Agfa:'爱克发',Foma:'福马 福玛',Ferrania:'菲拉尼亚',ADOX:'爱多士',ORWO:'奥尔沃',Svema:'斯维玛',FPP:'Film Photography Project'
}
const toneNames={黑白:'BLACK & WHITE',彩负:'COLOR NEGATIVE',反转:'REVERSAL FILM',即时:'INSTANT FILM',电影:'MOTION PICTURE',特效:'SPECIAL EFFECT'}
const palette={
 gold:'ffc225 d8341d',plus:'ffc52e b12226',ultra:'ffbf1d 163995',p160:'ffca42 3b8559',p400:'ffca42 8a284c',p800:'ffbf2d a14727',pro:'ffc739 843333',ektar:'ffc435 b51831',e100:'ffc332 114671',tx:'f2bd24 252427',v50:'191b1e f5c135',v250:'181a1e f37929',v200:'1c1c1e 4bafd1',v500:'18191e 4065a5',xx:'2c2f36 dddad1',
 day:'ee8948 1a303c',night:'202426 eb4b35',fire:'ed5927 29242c',fire2:'232122 f05b26',fuji:'eeeae0 008350',superia:'008152 e2e5d3',velvia:'008553 792366',provia:'00895a 183965',proh:'e1e5ce 19845a',acros:'eeeee3 101f1a',hp:'e9e8dc 298453',fp:'e6e6e0 594d86',delta:'171a1c e1dcd5',push:'20252b a65187',xp:'f6ebd3 80294d',bw:'eeeee7 303334',ortho:'e2dbce c73839',aqua:'2fb3b8 143040',purple:'ab76b8 3c215d',red:'cf3421 331a19',metro:'838178 33353a',polaroid:'f7f4e7 c64736',instax:'f7f2ed 39a482',retro:'ecc598 355042'
}
Object.assign(palette,{
 c50:'ffc13e 2c333a',cine4:'ab422e 142630',hred:'c43626 282420',fire125:'f6ae23 91262b',
 phoenixBlue:'62bacd 212d38',redrum:'602e28 dfa246',metropolis:'a09889 292f33',sunkiss:'f2b845 742e39',
 vel100:'008553 82296c',fuji400:'ecefe7 008541',orwo4:'19446b ece1ca',orwo5:'556457 ece1ca',kchrome:'f9ba27 b62821'
})
function ink(c){
  const [r,g,b]=c.match(/../g).map(x=>parseInt(x,16))
  return r*.3+g*.59+b*.11>144?'#201b17':'#fffaed'
}
function dress(el,s){
  let colors=palette[s.preset]||(s.kind.includes('黑白')?'dadbd8 343335':s.kind.includes('反转')?'274c6f edeae2':'ece3d1 a14129')
  if(s.brand==='Kodak'&&s.kind[0]==='黑白')colors='ffbf26 262225'
  if(s.brand==='CineStill'&&s.name==='50D')colors='ffba38 132933'
  if(s.brand==='Lucky')colors=s.kind.includes('黑白')?'eae6de b42123':'f6c830 c92527'
  if(s.brand==='Shanghai')colors='ebe7d8 184174'
  if(s.brand==='Foma')colors='e2e1d1 263457'
  if(s===originalStock)colors='ffbe32 e34a21'
  const [a,b]=colors.split(' ')
  el.style.setProperty('--bodyCan','#'+a)
  el.style.setProperty('--bandCan','#'+b)
  el.style.setProperty('--inkCan',ink(a))
  el.style.setProperty('--bandInk',ink(b))
}
const fullName=s=>s.brand+' '+s.name
function edgeName(s){
  if(s===originalStock)return 'SG  400'
  let title=fullName(s).toUpperCase()
  if(title.length>23)title=s.name.toUpperCase()
  return title.length<=23?title:title.slice(0,22)+'…'
}
function renderStock(){
  const s=chosen,original=s===originalStock
  const selector=$('changeStock')
  label(selector,'换胶卷 · '+fullName(s))
  $('stockName').textContent=original?'':fullName(s)
  dress(selector,s)
  $('originalPrint').setAttribute('display',original?'inline':'none')
  $('customPrint').setAttribute('display',original?'none':'inline')
  $('leaderCode').textContent=edgeName(s)
  if(original)return
  dress($('customPrint'),s)
  const brand=s.brand.toUpperCase()
  const name=s.name.replace(/^Fujichrome |^Fujicolor |^Lomochrome /i,'').replace(new RegExp(' '+s.iso+'$'),'').toUpperCase()
  $('canBrand').textContent=brand
  $('canBrand').parentNode.setAttribute('font-size',Math.min(23,188/brand.length))
  $('canModel').textContent=name
  $('canModel').setAttribute('font-size',Math.min(62,Math.max(17,255/name.length)))
  $('canModel').setAttribute('textLength',Math.min(170,name.length*39))
  $('canModel').setAttribute('lengthAdjust','spacingAndGlyphs')
  $('canKind').textContent=toneNames[s.kind[0]]
  $('canIso').textContent=s.iso
  $('canIso').setAttribute('font-size',Math.min(65,172/s.iso.length))
  $('canCount').textContent=pad(total())
}
const popular=['gold-200','portra-400','800t','fujicolor-c200','hp5-plus','velvia-50','vision3-500t','tri-x-400','pro-400h','ektar-100','lomochrome-purple-xr','ultramax-400','phoenix-ii-200','gp3-100-pan','shd-100','provia-100f','superia-x-tra-400','portra-800']
function rank(s){
  const i=popular.indexOf(s.name.toLowerCase().replace('fujichrome ','').replaceAll(' ','-'))
  return i===-1?popular.length:i
}
const brands=[...new Set(catalog.map(s=>s.brand))].sort((a,b)=>a.localeCompare(b))
const sorted=[originalStock,...catalog.slice().sort((a,b)=>rank(a)-rank(b)||Number(!!a.archive)-Number(!!b.archive)||fullName(a).localeCompare(fullName(b)))]
const normalize=t=>t.normalize('NFD').toLowerCase().replace(/\+/g,'plus').replace(/[^a-z0-9\u0400-\u04ff\u3400-\u9fff]/g,'')
const keywords=new Map(sorted.map(s=>[s,normalize([fullName(s),s.alias,aliasMap[s.brand],...s.kind,s.archive?'经典 旧款':'','ISO '+s.iso,s.iso,s.name,s.brand+' '+s.name.replace(/^Fuji(color|chrome) /i,'')].join(' '))]))
for(const brand of brands)$('brandFilter').add(new Option(brand,brand))
for(const type of ['全部','彩负','黑白','反转','电影','特效','即时']){
  const el=make('button','',type)
  el.onclick=()=>{category=type==='全部'?'':type;listStocks()}
  $('stockTypes').append(el)
}
function listStocks(){
  const q=$('searchStock').value.trim().split(/\s+/).map(normalize)
  const brand=$('brandFilter').value
  const matches=sorted.filter(s=>(!brand||s.brand===brand)&&(!category||s.kind.includes(category))&&q.every(t=>keywords.get(s).includes(t)))
  const filtered=brand||category||q[0]
  $('libraryCount').textContent=filtered?'找到 '+matches.length+' 项':brands.length+' 个品牌及系列　/　'+catalog.length+' 款胶卷'
  for(const el of $('stockTypes').children)el.setAttribute('aria-pressed',String(el.textContent===(category||'全部')))
  const results=$('stockResults')
  results.replaceChildren(...matches.map(s=>{
    const item=make('button','stockRow')
    item.dataset.stock=s.id
    const canIcon=make('i','cassette')
    dress(canIcon,s)
    const desc=make('span')
    desc.append(make('b','',fullName(s)),make('small','',s===originalStock?'原片 · 保留原色':s.kind.join(' / ')+'  ·  ISO '+s.iso+(s.archive?'  ·  经典旧款':'')))
    item.append(canIcon,desc)
    if(s===chosen)item.append(make('em','','已装入'))
    item.append(icon('tick'))
    item.setAttribute('aria-pressed',String(s===candidate))
    item.onclick=()=>selectStock(s)
    return item
  }))
  if(!matches.length){
    const reset=make('button','bare','没有匹配的胶卷 · 清空筛选')
    reset.onclick=resetSearch
    results.append(reset)
  }
  results.scrollTop=0
}
function resetSearch(){
  $('searchStock').value=$('brandFilter').value=category=''
  listStocks()
}
function selectStock(s){
  candidate=s
  const orig=s===originalStock
  $('stockResults').querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false')
  $('stockResults').querySelector('[data-stock="'+s.id+'"]')?.setAttribute('aria-pressed','true')
  $('candidate').textContent=fullName(s)
  $('look').textContent=orig?'原片 · 不调整照片色彩':(motifs[s.effect]||recipes[s.preset][0])+'  /  ISO '+s.iso
  $('accuracy').replaceChildren(document.createTextNode(orig?'原片色彩':s.approx?'同类近似':'风格模拟'),make('span','',orig?' · 可随时恢复':' · 实拍受冲洗与扫描影响'))
  $('compare').hidden=orig
  dress($('miniRoll'),s)
  $('proofStatus').textContent='显影中…'
  $('proofStatus').hidden=orig
  paintPhoto($('proof'),current(),s,false,true)
}
function openLibrary(){
  if(grab||destination!==null)return
  modal('stockPicker')
  $('rawProof').src=current().src
  candidate=chosen
  resetSearch();selectStock(chosen)
  $('stockResults').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
}
$('changeStock').onclick=$('reel').onclick=openLibrary
$('searchStock').oninput=$('brandFilter').onchange=listStocks
$('applyStock').onclick=()=>{
  chosen=candidate
  let stored=true
  if(!readOnly)try{localStorage.setItem(setting,chosen.id)}catch{stored=false}
  $('stockPicker').close()
  renderStock();showFrame()
  if(!stored)notify('已换卷 · 当前浏览器无法记住选项')
  else if(!onCover())notify('已装入 '+fullName(chosen),1600)
}
const compare=$('compare')
function revealRaw(raw){
  $('proof').parentElement.classList.toggle('original',raw)
  compare.lastChild.textContent=raw?'原片':'按住看原片'
}
compare.onpointerdown=e=>{compare.setPointerCapture(e.pointerId);revealRaw(true)}
compare.onlostpointercapture=compare.onpointercancel=compare.onpointerup=()=>revealRaw(false)
compare.onkeydown=e=>{if(e.code==='Space'||e.key==='Enter'){e.preventDefault();revealRaw(true)}}
compare.onkeyup=compare.onblur=()=>revealRaw(false)
$('stockPicker').onclose=()=>{
  revealRaw(false)
  clearPending($('proof'));clearPending($('rawProof'))
  $('stockResults').replaceChildren()
}
