(function(){

const $=s=>document.querySelector(s),places=['珠海 · 珠海站','珠海 · 华发商都','珠海 · 九洲港','珠海 · 珠海长隆','珠海 · 金湾机场']
const destination='横琴口岸'
const routes=[['16.5 公里　约 32 分钟',32],['12.8 公里　约 25 分钟',26],['22 公里　约 42 分钟',39],['7.6 公里　约 16 分钟',18],['42 公里　约 55 分钟',68]]
let origin=0,day=0,time=17,count=1,bag=1,pet=false,walk=false,toll=0,note='',stage=0,selected=0,status='',gate=0,pending=false,scale=1,confirmed=false
const gates=['西门临停区','北门接驾区'],drivers=['陈师傅','林师傅','周师傅']
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const fmt=n=>String(n).padStart(2,'0'),hour=i=>fmt(time)+':'+['30','50','10'][i]
function date(i){const d=new Date();d.setDate(d.getDate()+1+i);return (d.getMonth()+1)+'月'+d.getDate()+'日 周'+'日一二三四五六'[d.getDay()]}
function opts(arr,v){return arr.map((s,i)=>'<option value="'+i+'" '+(i===v?'selected':'')+'>'+s+'</option>').join('')}
const button=(s,fn,kind='primary')=>'<button class="'+kind+'" data-action="'+fn+'">'+s+'</button>'
const actions=(...buttons)=>'<div class=actions>'+buttons.join('')+'</div>'
const line=(a,b)=>'<div class="row line"><span>'+a+'</span><b>'+b+'</b></div>'
const back=(n,title)=>button('‹　'+title,'go('+n+')','back')
const choice=(s,checked,fn)=>'<label class=option><input type=checkbox '+(checked?'checked':'')+' data-field="'+fn+'">'+s+'</label>'
function trip(){return '<div class=soft><b>'+places[origin]+' → '+destination+'</b><br><small>'+date(day)+'　'+(stage<2?fmt(time)+':00–'+fmt(time+1)+':00':hour(selected))+'　'+count+' 人 · '+bag+' 件行李'+(pet?' · 带宠物':'')+'</small></div>'}

function go(n){stage=n;scale=1;render();$('aside').scrollTop=0;window.scrollTo(0,0)}
function search(){
return '<h1>去横琴口岸</h1><p>选择珠海市内的出发地，查找顺路的车主。</p><div class=field><label><i class=dot></i><select aria-label=出发地 data-field="origin">'+opts(places,origin)+'</select></label><label><i class="dot end"></i>横琴口岸<small style="margin-left:auto">固定目的地</small></label></div><div class=grid>'+
[['出发日期',Array.from({length:7},(_,i)=>date(i)),day,'day'],['出发时段',Array.from({length:16},(_,i)=>fmt(i+6)+':00 – '+fmt(i+7)+':00'),time-6,'time'],['乘车人数',['1 人','2 人','3 人'],count-1,'count'],['行李箱',['无行李箱','1 件','2 件'],bag,'bag']].map(([k,a,v,f],i)=>'<label><small>'+k+'</small><select data-field="'+f+'">'+opts(a,v)+'</select></label>').join('')+'</div><h3>同行偏好</h3>'+choice('携带宠物',pet,'pet')+choice('下车后步行不超过 500 米',walk,'walk')+actions(button('查找顺风车　→','go(1)'))+'<center class=muted>交互原型 · 地图、车主与费用均为模拟数据</center>'
}
function route(i){

 return {price:(routes[origin][1]+[0,6,-3][i])*count,meters:[800,300,400][i],seats:[2,3,1][i],bags:[1,2,1][i],pet:['需确认','可带宠物','不接宠物'][i]}
}
function matches(i){let r=route(i);return r.seats>=count&&r.bags>=bag&&(!walk||r.meters<=500)&&(!pet||i!==2)}
function results(){return back(0,'修改条件')+'<h1>符合条件的行程</h1>'+trip()+drivers.map((name,i)=>{
 let r=route(i);if(!matches(i))return ''
 return '<div class=card><div class=row><h3>'+hour(i)+' 出发</h3><b class=price>¥'+r.price+'</b></div>'+name+' · '+r.seats+' 个空座 · 可放 '+r.bags+' 件行李<br><small>下车步行 '+r.meters+' 米　'+(pet?'宠物：'+r.pet:'')+'</small>'+actions(button('查看同行条件','selected='+i+';go(2)','secondary'))+'</div>'}).join('')}
function fees(){const r=route(selected);return line('乘车费合计','¥'+r.price)+line('高速费',toll?'双方各半，按实际结算':'车主承担')+line('乘客预计支付','¥'+r.price+(toll?' + 实际高速费的一半':''))}
function detail(){let r=route(selected);return back(1,'返回行程列表')+'<h1>核对同行条件</h1>'+trip()+line('车主',drivers[selected])+line('行李空间','可放 '+r.bags+' 件')+line('下车步行',r.meters+' 米')+(pet?line('宠物同行',r.pet):'')+'<h3>费用约定</h3><select class=note data-field="toll">'+opts(['希望由车主承担高速费','愿意平分高速费'],toll)+'</select>'+fees()+'<p>以上为费用提议，等待车主同意后生效。</p><input class=note placeholder="给车主留言（选填）" maxlength=80 value="'+esc(note)+'" id="message">'+choice('我接受步行距离及上述费用提议',false,'accept')+'<div class=actions><button id=send disabled style="opacity:.45" class=primary data-action="go(3)">发送同行申请</button></div>'}
function reply(ok){
 if(stage===3){if(!ok){go(5);return}status='同行已确认，费用约定已生效。';go(4)}
 else{if(ok){gate=1-gate;confirmed=false}pending=false;status=ok?'车主已接受，新地点已生效。':'车主拒绝换点，原地点仍有效。';render()}
}
function simulate(){return '<div class=card><small>模拟车主回应 · '+drivers[selected]+'</small>'+actions(button('接受申请','reply(true)'),button('拒绝申请','reply(false)','secondary'))+'</div>'}
function review(){return '<details><summary>查看行程与费用'+(stage===4?'约定':'提议')+'</summary>'+trip()+fees()+line('步行距离',route(selected).meters+' 米')+(pet?line('携带宠物',stage===4?'已同意':'已提出'):'')+(note?'<p>留言：'+esc(note)+'</p>':'')+'</details>'}
function waiting(){return '<h1>同行申请已发出</h1><p>等待'+drivers[selected]+'确认，暂未约好同行。</p>'+trip()+'<div class=notice>等待确认：同行条件、费用提议'+(pet?'、宠物同行':'')+'</div>'+review()+simulate()+actions(button('撤回同行申请','go(2)','secondary'))}
function changeGate(){pending=true;status='';render()}
function pickup(){return '<h1>同行已确认，等待接驾</h1><p>'+drivers[selected]+' · '+['白色轿车','蓝色商务车','银色轿车'][selected]+' · '+hour(selected)+' 出发</p><div class=success>当前有效上车点<br><strong style="font-size:21px">'+places[origin]+' · '+gates[gate]+'</strong><br>'+ (gate?'从北门出来，沿右侧步道前往接驾区。':'从西门出来，沿地面停车标识前往临停区。')+'</div>'+
 (status?'<p>'+status+'</p>':'')+(pending?'<div class=notice>申请改到 '+gates[1-gate]+'，等待车主确认。<br>请仍在'+gates[gate]+'等候。</div>'+simulate()+actions(button('撤回换点申请','withdraw','secondary')):actions(button(confirmed?'已确认地点 ✓':'确认上车点','confirmed=true;render()'),button('申请换到'+(gate?'西门':'北门'),'changeGate()','secondary')))+review()+actions(button('联系车主','contact()','secondary'),button('取消行程','cancelAsk()','secondary'))}
function ask(title,text,ok,fn){$('dialog').innerHTML='<h3>'+title+'</h3><p>'+text+'</p>'+actions(button('返回','closeBox()','secondary'),button(ok,'closeBox();'+fn));$('dialog').showModal()}
function closeBox(){$('dialog').close()}
function contact(){ask('联系'+drivers[selected],'模拟消息：我会在'+gates[gate]+'等您。','模拟发送','sent()')}
function sent(){status='已模拟发送：我会在'+gates[gate]+'等您。';render()}
function cancelAsk(){ask('取消本次行程？','取消后，同行和费用约定同时失效。本次演示不会产生费用。','确认取消','clearTrip();go(6)')}
function clearTrip(){pending=false;gate=0;confirmed=false;status=''}
function resetAsk(){ask('重新开始？','将清除模拟行程和已填写的条件。','重新开始','location.reload()')}
function render(){
 let step=[0,1,2,2,3,1,0][stage]
 $('.steps').innerHTML=['选路线','找车主','核约定','等接驾'].map((s,i)=>'<span class="'+(i<=step?'active':'')+'"><b>'+(i<step?'✓':i+1)+'</b>'+s+'</span>').join('<hr>')
 $('article').innerHTML=[search,results,detail,waiting,pickup,()=>'<h1>车主未接受申请</h1><p>本次同行未成立，费用提议已失效。</p>'+actions(button('重新选择行程','go(1)')),()=>'<h1>行程已取消</h1><p>双方约定已解除，未产生费用。</p>'+actions(button('重新查找','go(0)'))][stage]()
 $('.maptag').textContent=stage===4?'接驾示意 · '+places[origin]:'行程路线示意'
 $('.summary').innerHTML=stage===4?'<small>双方约定地点</small><br><strong>'+gates[gate]+'</strong>':'<strong>'+routes[origin][0]+'</strong><br><small>预计路程 · 模拟数据</small>'
 draw()
}
function zoom(n){scale=Math.min(1.6,Math.max(.8,scale+n));draw()}
function draw(){
 const canvas=$('canvas'),w=canvas.clientWidth,h=canvas.clientHeight,c=canvas.getContext('2d')
 canvas.width=w*2;canvas.height=h*2;c.scale(2,2);c.fillStyle='#e8eef4';c.fillRect(0,0,w,h)
 c.translate(w/2,h/2);c.scale(scale,scale);c.translate(-w/2,-h/2)
 function path(points,color,width){c.beginPath();points.forEach(([x,y])=>c.lineTo(x*w,y*h));c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.strokeStyle=color;c.stroke()}
 function box(x,y,a,b,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,a,b,r);c.fill()}
 let seed=55;function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
 c.save();c.translate(w/2,h/2);c.rotate(-.32)
 for(let x=-1500;x<1500;x+=126)for(let y=-1500;y<1500;y+=86){
 box(x,y,121,81,6,rand()<.12?'#bae5ce':'#f8fafb')
 for(let k=0;k<3;k++)box(x+6+k*39,y+6,31,42+rand()*28,4,'#dfe7eb99')
 }
 c.restore()
 const river=[[-.2,.22],[.18,.36],[.33,.49],[.5,.51],[.66,.61],[.74,.81],[1.2,.96]]
 path(river,'#fff',h*.093);path(river,'#a9dafa',h*.08)
 for(let i=-2;i<6;i++){path([[i*.26,-.3],[i*.26+.36,1.4]],'white',10);path([[-.3,i*.27],[1.3,i*.27-.4]],'white',9)}
 function label(x,y,s,col){
 let a=x*w,b=y*h;c.font='bold '+(w<500?12:15)+'px Microsoft YaHei,sans-serif';let width=c.measureText(s).width+26
 c.shadowColor='#14356335';c.shadowBlur=10;box(a-width/2,b-56,width,35,10,'white');c.shadowBlur=0;c.textAlign='center';c.fillStyle='#183556';c.fillText(s,a,b-33)
 c.beginPath();c.arc(a,b,10,0,7);c.fillStyle=col;c.fill();c.strokeStyle='white';c.lineWidth=4;c.stroke()
 }
 if(stage===4){
 box(w*.32,h*.34,w*.34,h*.27,15,'#c3d5ed')
 c.fillStyle='#456385';c.font='bold 16px sans-serif';c.textAlign='center';c.fillText(places[origin].split(' · ')[1],w*.49,h*.49)
 path(gate?[[.42,.74],[.28,.74],[.28,.27],[.62,.27]]:[[.42,.74],[.28,.74],[.28,.54]],'#1763fa',5)
 label(.28,.54,'西门临停区',gate?'#8795a8':'#00ac79');label(.62,.27,'北门接驾区',gate?'#00ac79':'#8795a8');label(.42,.74,'你的位置','#1763fa')
 }else{
 let a=.24+origin*.033,b=.74
 const points=[[a,.71],[a+.12,.68],[.33,.56],[.51,.515],[.47,.39],[b,.3]]
 path(points,'white',13);path(points,'#1466ff',7)
 label(a,.71,places[origin].split(' · ')[1],'#10b782');label(b,.3,destination,'#ff7852')
 c.translate(.49*w,.45*h);c.rotate(1.25);c.shadowColor='#13345777';c.shadowBlur=12;box(-26,-14,52,28,10,'white');c.shadowBlur=0;box(-20,-11,34,22,6,'#193452');box(-14,-10,18,20,4,'white')
 }
}

document.addEventListener('change', ({target}) => {
 const value=Number(target.value)
 switch(target.dataset.field){
  case 'origin': origin=value; render(); break
  case 'day': day=value; break
  case 'time': time=value+6; break
  case 'count': count=value+1; break
  case 'bag': bag=value; break
  case 'pet': pet=target.checked; break
  case 'walk': walk=target.checked; break
  case 'toll': toll=value; render(); break
  case 'accept':
   $('#send').disabled=!target.checked
   $('#send').style.opacity=target.checked?1:.45
 }
})
document.addEventListener('input', ({target})=>{
 if(target.id==='message')note=target.value
})
const commands={
 reset:resetAsk, plus:()=>zoom(.2), minus:()=>zoom(-.2),
 'reply(true)':()=>reply(true), 'reply(false)':()=>reply(false),
 'changeGate()':changeGate, 'confirmed=true;render()':()=>{confirmed=true;render()},
 'contact()':contact, 'cancelAsk()':cancelAsk, 'closeBox()':closeBox,
 'closeBox();sent()':()=>{closeBox();sent()},
 'closeBox();clearTrip();go(6)':()=>{closeBox();clearTrip();go(6)},
 'closeBox();location.reload()':()=>location.reload(),
 withdraw:()=>{pending=false;status='申请已撤回，原地点仍有效。';render()}
}
for(let i=0;i<=6;i++)commands['go('+i+')']=()=>go(i)
drivers.forEach((driver,i)=>{commands['selected='+i+';go(2)']=()=>{selected=i;go(2)}})
document.addEventListener('click',event=>{
 const control=event.target.closest('button[data-action]')
 if(control) commands[control.dataset.action]?.()
})
window.addEventListener('resize',draw)
render()


})();