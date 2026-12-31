import React,{useState} from 'react';
import {DEFAULT_CONFIG,RANGES} from './galleryConfig';

export function GallerySettings({config,onChange,onReset,onPresent,photos,centerpiece=false,lightEnvironment=false,onReplayEntrance}){
 const [open,setOpen]=useState(false),[copy,setCopy]=useState(''),[fallback,setFallback]=useState(''),[photoId,setPhotoId]=useState(photos[0]?.id||'');
 const change=(key,value)=>onChange({...config,[key]:value});
 const range=(key,label,unit='')=><label className="sg-setting" key={key}><span>{label}<small>{unit}</small></span><div className="sg-range"><input aria-label={label} data-setting={key} type="range" min={RANGES[key][0]} max={RANGES[key][1]} step={RANGES[key][2]} value={config[key]} onChange={event=>change(key,Number(event.target.value))}/><input aria-label={`${label}数值`} type="number" min={RANGES[key][0]} max={RANGES[key][1]} step={RANGES[key][2]} value={config[key]} onChange={event=>{if(event.target.value!=='')change(key,Number(event.target.value))}}/></div></label>;
 const check=(key,label)=><label className="sg-check" key={key}><span>{label}</span><input data-setting={key} type="checkbox" checked={config[key]} onChange={event=>change(key,event.target.checked)}/></label>;
 const select=(key,label,options)=><label className="sg-select" key={key}><span>{label}</span><select data-setting={key} value={config[key]} onChange={event=>change(key,event.target.value)}>{options.map(([value,text])=><option key={value} value={value}>{text}</option>)}</select></label>;
 const position=config.objectPositions[photoId]||photos.find(photo=>photo.id===photoId)?.objectPosition||{x:50,y:50};
 async function copyConfig(){
  const json=JSON.stringify(config,null,2);
  try{await navigator.clipboard.writeText(json);setCopy('已复制配置 JSON');setFallback('')}
  catch{setFallback(json);setCopy('请在下方选择并复制配置')}
 }
 return <aside className="sg-settings" aria-label="Gallery Settings">
  <button className="sg-settings-toggle" aria-expanded={open} aria-controls="sg-settings-panel" onClick={()=>setOpen(value=>!value)}>Gallery Settings <span aria-hidden="true">{open?'−':'+'}</span></button>
  {open&&<div id="sg-settings-panel" className="sg-settings-panel">
   <p className="sg-settings-note">参数实时生效并保存在此浏览器。空间单位为 CSS px（缩放前），透视后视觉尺寸会变化。</p>
   <details open><summary>图片外观</summary>
    {range('imageWidth','图片宽度','px')}
    {select('aspect','图片比例',[['3:4','3:4'],['2:3','2:3'],['1:1','1:1'],['4:3','4:3'],['original','原图']])}
    {range('cornerRadius','圆角','px')}{range('spacing','图片间距','弧度')}
    {select('fit','裁切方式',[['cover','Cover · 居中裁切'],['contain','Contain · 完整图片']])}
    {range('opacity','图片透明度')}{!lightEnvironment&&range('farBrightness','远景亮度')}
    {check('border','显示边框')}
    {config.border&&<><label className="sg-select"><span>边框颜色</span><input aria-label="边框颜色" type="color" value={config.borderColor} onChange={event=>change('borderColor',event.target.value)}/></label>{range('borderWidth','边框粗细','px')}</>}
    {!lightEnvironment&&<>{check('shadow','显示阴影')}{config.shadow&&range('shadowStrength','阴影强度')}</>}
   </details>
   {lightEnvironment&&<details open><summary>浅色环境 · 阴影与空气透视</summary>
    {range('shadowIntensity','Shadow Intensity','阴影强度')}
    {range('shadowSoftness','Shadow Softness','阴影柔和度 · px')}
    {range('farOpacity','Far Opacity','远景透明度')}
    {range('farContrast','Far Contrast','远景对比度')}
    {range('farSaturation','Far Saturation','远景饱和度')}
    {range('depthFade','Depth Fade','空气透视强度')}
   </details>}
   <details><summary>单张照片裁切焦点</summary>
    <label className="sg-select"><span>选择照片</span><select aria-label="选择裁切照片" value={photoId} onChange={event=>setPhotoId(event.target.value)}>{photos.map(photo=><option key={photo.id} value={photo.id}>{photo.alt}</option>)}</select></label>
    {['x','y'].map(axis=><label className="sg-setting" key={axis}><span>{axis==='x'?'水平焦点':'垂直焦点'}<output>{position[axis]}%</output></span><input aria-label={axis==='x'?'水平焦点':'垂直焦点'} type="range" min="0" max="100" value={position[axis]} onChange={event=>change('objectPositions',{...config.objectPositions,[photoId]:{...position,[axis]:Number(event.target.value)}})}/></label>)}
   </details>
   <details open><summary>三维空间</summary>
    {range('radius','螺旋半径','px')}{range('pitch','螺距','px / 弧度')}{range('verticalSpan','纵向跨度','参考 px')}{range('phase','轨道相位','弧度')}
    {range('orientation','随轨道转向','0 = 面向相机')}
    {range('cameraFov','相机 FOV','°')}{range('cameraDistance','相机距离','px')}{range('perspectiveStrength','透视距离倍率')}
    {range('cameraYaw','相机水平角度','°')}{range('cameraTilt','相机俯仰','°')}{range('cameraX','相机横向位置','px')}{range('cameraY','相机纵向位置','px')}
    <label className="sg-select"><span>轨道纵向方向</span><select aria-label="轨道纵向方向" value={config.trackDirection} onChange={event=>change('trackDirection',Number(event.target.value))}><option value="1">向下延伸</option><option value="-1">向上延伸</option></select></label>
   </details>
   {centerpiece&&<details open><summary>中央贝果</summary>{range('centerWidth','贝果大小','px')}{range('centerY','贝果上下位置','px')}{range('centerClearance','前方照片避让','px')}</details>}
   {onReplayEntrance&&<details open><summary>Spiral Reveal · 入场动画</summary>
    {range('revealDuration','Reveal Duration','总时长 · 秒')}
    {range('revealStagger','Reveal Stagger','错峰间隔 · 秒')}
    {range('revealSpeed','Reveal Speed','沿轨道速度倍率')}
    {select('revealEasing','Reveal Easing',[['easeOutSine','柔和减速'],['easeOutCubic','快速展开后减速'],['linear','匀速预览']])}
    {select('revealDirection','Reveal Direction',[['down','从上向下'],['up','从下向上']])}
    {range('revealOvershoot','Reveal Overshoot','收尾惯性 · 弧度')}
    <p className="sg-settings-note">修改入场参数会立即重播。速度调整轨道行程，总时长独立控制；较大的错峰会自动压缩以保证按时结束。</p>
    <button className="sg-replay" onClick={onReplayEntrance}>Replay Entrance</button>
   </details>}
   <details open><summary>交互手感</summary>
    {select('dragAxis','拖动方向',[['both','横向 + 纵向'],['vertical','纵向'],['horizontal','横向']])}
    {range('dragSensitivity','拖动灵敏度','弧度 / px')}{range('wheelSensitivity','滚轮灵敏度')}
    {range('momentum','释放惯性倍率')}{range('friction','摩擦阻尼','每秒')}{range('maxVelocity','最大速度','弧度 / 秒')}{range('stopThreshold','停止阈值','弧度 / 秒')}
    {check('reverse','反转输入方向')}
   </details>
   <details><summary>辅助与详情</summary>{check('showTrack','显示轨道辅助线')}{check('showFps','显示 FPS')}{check('closeOnBackdrop','点击遮罩关闭详情')}</details>
   <div className="sg-settings-actions"><button onClick={onReset}>恢复默认</button><button onClick={copyConfig}>复制 JSON</button><button onClick={onPresent}>纯展示模式</button></div>
   <p className="sg-config-status" role="status">{copy||'参数已自动保存在此浏览器'}</p>
   {fallback&&<textarea aria-label="当前配置 JSON" readOnly value={fallback} onFocus={event=>event.target.select()}/>}
   <p className="sg-settings-note">纯展示模式隐藏调试界面，按 G 返回。惯性不会自动播放，也不会强制吸附。</p>
  </div>}
 </aside>;
}
