let draft=[], selected=0, removed=[], busy=false, editSession=0, lastYear=roll.year
const error = text => { $('hint').textContent=text }
function controls(){
  $('save').disabled=!draft.length || busy
  $('undo').hidden=!removed.length
  $('earlier').disabled=busy||!selected
  $('later').disabled=busy||selected===draft.length-1
  for(const key of ['remove','undo','pickEmpty','add','inputYear'])$(key).disabled=busy
  $('position').textContent=draft.length?'第 '+(selected+1)+' 张 / 共 '+draft.length+' 张':''
}
function drawEditor(){
  controls()
  $('empty').hidden=!!draft.length
  $('fields').hidden=$('thumbs').hidden=$('add').hidden=!draft.length
  if(!draft.length){
    $('thumbs').replaceChildren()
    clearPending($('preview'))
    return
  }
  $('thumbs').replaceChildren(...draft.map((f,i)=>{
    const el=make('button',selected===i?'selected':'')
    const img=make('img')
    paintPhoto(img,f,chosen,true)
    img.alt='编辑第 '+(i+1)+' 张'
    img.draggable=false
    el.append(img,make('small','',pad(i+1)))
    el.onclick=()=>{
      if(!checkInputs())return
      selected=i
      drawEditor()
      $('thumbs').children[i].focus({preventScroll:true})
    }
    return el
  }))
  const row=$('thumbs'), thumb=row.children[selected]
  row.scrollLeft+=thumb.getBoundingClientRect().left-row.getBoundingClientRect().left-(row.clientWidth-thumb.offsetWidth)/2
  const f=draft[selected]
  paintPhoto($('preview'),f,chosen,false,true)
  $('inputText').value=f.text
  $('inputPlace').value=f.place
  $('inputDate').value=f.date
  $('inputTime').value=f.time||''
}
const yearBox=$('inputYear'), dayBox=$('inputDate')
function setLimits(year) {
  dayBox.min=year+'-01-01'
  dayBox.max=year+'-12-31'
}
function syncYear() {
  if(!yearBox.validity.valid)return
  const y=Number(yearBox.value)
  if(y===lastYear)return
  if(draft.some(f=>f.date.endsWith('02-29'))&&new Date(y,1,29).getMonth()!==1){
    error('这卷有 2 月 29 日。换到平年之前，请先修改这一天的日期。')
    return
  }
  lastYear=y
  for(const f of draft)if(f.date)f.date=y+f.date.slice(4)
  setLimits(y)
  if(draft[selected])dayBox.value=draft[selected].date
  error('')
}
function checkInputs(){
  if(!yearBox.reportValidity())return false
  syncYear()
  if(lastYear!==Number(yearBox.value)){yearBox.focus();return false}
  if(draft[selected] && !dayBox.validity.valid){
    error('请填写 '+lastYear+' 年的有效日期，或把日期清空。')
    dayBox.reportValidity()
    return false
  }
  if(draft[selected] && !$('inputTime').validity.valid){
    error('请填写有效的时间，或把时间清空。')
    $('inputTime').reportValidity()
    return false
  }
  return true
}
yearBox.onchange=syncYear
for(const [key,field] of [['inputText','text'],['inputPlace','place'],['inputDate','date'],['inputTime','time']]){
  $(key).oninput=()=>{if(draft[selected])draft[selected][field]=$(key).value; error('')}
}
$('edit').onclick=()=>{
  editSession++
  busy=false
  removed=[]
  draft=demo?[]:roll.frames.map(f=>({...f}))
  selected=demo?0:index
  $('editorTitle').textContent=demo?'制作我的胶卷':'编辑我的胶卷'
  lastYear=roll.year
  yearBox.value=lastYear
  setLimits(lastYear)
  error('')
  modal('editor')
  drawEditor()
}
$('editor').onclose=()=>{
  editSession++
  draft=[]
  removed=[]
  $('thumbs').replaceChildren()
  clearPending($('preview'))
  $('editor').classList.remove('drag')
}
function move(d){
  if(!checkInputs()||!draft[selected+d]||busy)return
  const target=selected+d
  ;[draft[target],draft[selected]]=[draft[selected],draft[target]]
  selected=target
  drawEditor()
}
$('earlier').onclick=()=>move(-1)
$('later').onclick=()=>move(1)
$('remove').onclick=()=>{
  if(busy||!draft.length)return
  removed.push({frame:draft.splice(selected,1)[0],idx:selected})
  selected=Math.max(0,Math.min(selected,draft.length-1))
  error('已移除一张，保存前可以撤销。')
  drawEditor()
}
$('undo').onclick=()=>{
  if(!removed.length||busy||!checkInputs())return
  const item=removed.pop()
  selected=Math.min(item.idx,draft.length)
  draft.splice(selected,0,item.frame)
  error('')
  drawEditor()
}
async function fromFile(file){
  if(file.type==='image/svg+xml'||(!file.type.startsWith('image/')&&!/\.(png|jpe?g|webp|gif|avif|bmp)$/i.test(file.name)))throw Error('format')
  const url=URL.createObjectURL(file)
  const img=new Image()
  try{
    img.src=url
    await img.decode()
    const scale=Math.min(1,1920/Math.max(img.naturalWidth,img.naturalHeight))
    const surface=document.createElement('canvas')
    surface.width=Math.max(1,Math.round(scale*img.naturalWidth))
    surface.height=Math.max(1,Math.round(scale*img.naturalHeight))
    const ctx=surface.getContext('2d')
    ctx.fillStyle='#f6f2e9'
    ctx.fillRect(0,0,surface.width,surface.height)
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(img,0,0,surface.width,surface.height)
    const ratio=surface.width/surface.height
    const src=surface.toDataURL('image/jpeg',.9)
    surface.width=0
    if(!src.startsWith('data:image/'))throw Error('decode')
    return {src,ratio,text:'',place:'',date:'',time:''}
  } finally {
    URL.revokeObjectURL(url)
    img.removeAttribute('src')
  }
}
async function addFiles(files){
  if(!files.length||busy||!checkInputs())return
  const session=editSession
  busy=true
  controls()
  const incoming=[]
  for(let i=0;i<files.length;i++){
    error('正在本地读取 '+(i+1)+' / '+files.length+' …')
    try{incoming.push(await fromFile(files[i]))}catch{}
    if(session!==editSession)return
  }
  if(incoming.length) {
    selected=draft.length
    draft.push(...incoming)
  }
  const failed=files.length-incoming.length
  busy=false
  error(failed?failed+' 张无法读取，请尝试 JPG、PNG 或 WebP 照片。':'')
  drawEditor()
}
$('add').onclick=$('pickEmpty').onclick=()=>{if(!busy&&checkInputs())$('files').click()}
$('files').onchange=()=>{
  const list=Array.from($('files').files)
  $('files').value=''
  addFiles(list)
}
document.addEventListener('dragover',e=>{
  if(!e.dataTransfer.types.includes('Files'))return
  e.preventDefault()
  if($('editor').open)$('editor').classList.add('drag')
})
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)$('editor').classList.remove('drag')})
document.addEventListener('drop',e=>{
  if(!e.dataTransfer.types.includes('Files'))return
  e.preventDefault()
  $('editor').classList.remove('drag')
  if(!$('editor').open && !document.querySelector('dialog[open]')&&!readOnly)$('edit').click()
  if($('editor').open)addFiles([...e.dataTransfer.files])
})
let committing=false
$('editor').addEventListener('cancel',e=>{if(committing)e.preventDefault()})
$('save').onclick=async()=>{
  if(!draft.length||busy||!checkInputs())return
  const next={year:lastYear,frames:draft.map(f=>({...f,text:f.text.trim(),place:f.place.trim()}))}
  for(const [i,f] of next.frames.entries()){
    if(f.date&&!f.date.startsWith(next.year+'-')){
      selected=i;drawEditor();error('请核对第 '+(i+1)+' 张的日期。');return
    }
  }
  const first=demo?0:selected
  committing=busy=true
  controls()
  $('editor').querySelector('.workarea').inert=true
  $('cancel').disabled=true
  let persisted=false
  try{await storage(next);persisted=true}catch{}
  $('cancel').disabled=false
  $('editor').querySelector('.workarea').inert=false
  committing=busy=false
  roll=next;demo=false;index=first
  $('editor').close()
  renderRoll()
  if(persisted)notify('已保存到此浏览器 · 共 '+total()+' 张照片')
  else notify('这次未能保存到浏览器。请在关闭前导出胶卷，以免丢失。',10000)
}
$('forget').onclick=async()=>{
  if(demo||readOnly||!confirm('确定清除这台设备上保存的个人胶卷吗？此操作无法撤销。如需保留，请先取消并导出胶卷。原始照片和已导出的文件不受影响。'))return
  try{
    await storage(null)
    roll=embedded
    demo=initialCover=true
    index=6
    $('grid').replaceChildren()
    $('info').close()
    renderRoll()
    notify('已清除本机胶卷')
  }catch{
    $('info').close()
    notify('清除失败，请检查浏览器的本地存储设置。',5000)
  }
}
$('download').onclick=()=>{
  if(readOnly)return
  stop()
  try {
    const data=JSON.stringify({copy:true,demo,year:roll.year,frames:roll.frames,stockId:chosen.id}).replace(/</g,'\\u003c')
    const html=shell.replace('__EMBEDDED_ROLL__',()=>data)
    const file=new Blob([html],{type:'text/html;charset=utf-8'})
    const url=URL.createObjectURL(file), link=make('a')
    link.href=url
    link.download=roll.year+'-年度回忆'+(demo?'-示例':'')+'.html'
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(()=>URL.revokeObjectURL(url),60000)
    notify('已生成离线放映文件，可在浏览器中打开。')
  } catch { notify('导出未完成，请释放一些存储空间后重试。',5000) }
}
