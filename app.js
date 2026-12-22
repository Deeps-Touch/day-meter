'use strict';
const M=Model,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],money=(x,d=2)=>'¥'+x.toLocaleString('zh-CN',{minimumFractionDigits:d,maximumFractionDigits:d}),esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels=['今日','本月','全年'],week='日一二三四五六',themeNames={lake:'青山湖畔',sunset:'橘色日落',night:'星夜蓝调'},gradients=['#d5f2e9,#278f8c','#ffe0a7,#bd5b4b','#737cb1,#142d56'];
const paths={
 palette:'M12 3a9 9 0 1 0 0 18c2.4 0 3.2-1.6 2.2-3.2-1.2-2 .2-3.5 2.2-3.5h1.8C23 14.3 22 3 12 3ZM7 12h.1M9 8h.1M14 7h.1M17 10h.1',
 down:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',plus:'M12 5v14M5 12h14',
 settings:'M10 2h4l.6 2.6 2.6 1.5 2.5-.7 2 3.4-2 1.9v2.6l2 1.9-2 3.4-2.5-.7-2.6 1.5L14 22h-4l-.6-2.6-2.6-1.5-2.5.7-2-3.4 2-1.9v-2.6l-2-1.9 2-3.4 2.5.7 2.6-1.5ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
 food:'M4 3v6a3 3 0 0 0 6 0V3M7 3v18M19 21V3c-4 2-5 6-5 11h5',
 home:'M3 10 12 3l9 7v10H3ZM9 20v-7h6v7',water:'M12 2Q4 12 4 15a8 7 0 0 0 16 0Q20 12 12 2ZM8 15q0 3 3 3',
 api:'M3 10q4 0 7 3c2-4 5-5 7-4q2 0 4-4l-1 6q2 0 2 2l-3 .3C16 23 5 20 3 10ZM14 12h.2',
 bili:'M4 7h16q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 2-2ZM7 3l4 4m6-4-4 4m-5 5v3m8-3v3',
 qq:'M3 6l5 4 4-7 4 7 5-4-2 11H5ZM6 21h12',ak:'M14 2 4 14h7l-1 8 10-12h-7Z',other:'M3 5h18v14H3ZM3 10h18m-5 4h2',
 car:'M3 18v-6l2-1 2-6h10l2 6 2 1v6ZM5 11h14M7 15h1m8 0h1M5 18v2m14-2v2',
 shield:'m12 2 8 3v6q0 7-8 11-8-4-8-11V5Zm-4 9 3 3 5-5',
 edit:'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1ZM14 6l4 4',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2',check:'m5 12 4 4L19 6'
};
const colors={food:'#ed9946',home:'#5485e4',water:'#27afbd',api:'#6881eb',bili:'#ee709c',qq:'#e5a12f',ak:'#8d74db',car:'#27aa87',shield:'#5281ae',other:'#4ca090'};
const icon=i=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[i]}"/></svg>`;
const tile=i=>`<span class="tile" style="--color:${colors[i]}">${icon(i)}</span>`;
const knot=`<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true">${Array.from({length:6},(_,i)=>`<path transform="rotate(${i*60} 16 16)" d="M11 18.9V9.4A7 7 0 0 1 24 6L16 10.25"/>`).join('')}</svg>`;
$$('[data-icon]').forEach(e=>e.outerHTML=icon(e.dataset.icon));
function scene(){
 let seed=47,rand=()=>((seed=seed*16807%2147483647)/2147483647);
 let trees=(count,start,end,base,slope,size)=>Array.from({length:count},(_,i)=>{
  const x=start+(end-start)*rand(),y=base+(x-start)*slope,h=size*(.18+rand()*.8)*(.33+.85*(x-start)/(end-start));
  return `<use href="#pine" transform="translate(${x} ${y-h*34}) scale(${h})"/>`
 }).join('');
 $('#pines').innerHTML=trees(98,647,850,231,-.32,3.15)+trees(34,711,848,237,-.24,1.9);
 $('#forest').innerHTML=trees(135,647,855,177,-.26,1.17)+trees(120,436,224,170,.24,1.1);
 $('#glints').innerHTML=Array.from({length:110},(_,i)=>`<rect x="${i<38?555+rand()*55:280+rand()*540}" y="${170+rand()*76}" width="${3+rand()*35}" height="${.45+rand()}" rx="1" fill="${i<38?'var(--sun)':'var(--cloud)'}" opacity="${.15+rand()*.5}"/>`).join('')
}
scene();
let s=M.defaults(),period=1,day='',report,page,saveForm,toastTimer,stored=false;
function toast(msg){clearTimeout(toastTimer);$('#toast').textContent=msg;$('#toast').hidden=false;toastTimer=setTimeout(()=>$('#toast').hidden=true,3200)}
function persist(){try{localStorage.setItem(M.key,JSON.stringify(s));stored=true;return true}catch{stored=false;toast('浏览器禁止保存，请及时导出备份');return false}}
try{let raw=localStorage.getItem(M.key);if(raw){s=M.upgrade(M.validate(JSON.parse(raw)));stored=true;if(JSON.stringify(s)!==raw)persist()}}catch{toast('本机数据无法读取，暂用示例')}
function theme(){
 document.documentElement.dataset.theme=s.theme;
 $('#themes').innerHTML=Object.entries(themeNames).map(([k,name],i)=>`<button data-theme-id="${k}" class="${s.theme===k?'active':''}"><span style="background:linear-gradient(135deg,${gradients[i]})" class="swatch"></span>${name}${s.theme===k?icon('check'):''}</button>`).join('')
}
function localStatus(){
 $('#demo').hidden=!s.demo;
 $('#status').textContent=(s.demo?'示例数据 · ':'')+(stored?'已保存到此浏览器':'仅在此浏览器计算')+' · 北京时间 · 金额均为估算'
}
function countdown(ms){
 const n=Math.max(0,Math.ceil(ms/1000)),pad=x=>String(x).padStart(2,'0');
 return (n>=86400?Math.floor(n/86400)+'天 ':'')+[Math.floor(n/3600)%24,Math.floor(n/60)%60,n%60].map(pad).join(':')
}
function tick(){
 const now=Date.now();let changed=false;
 for(let a of s.accounts)if(M.roll(a,now))changed=true;
 if(changed)persist();
 if(day!==M.date(now)||changed){render();return}
 if(page!=='home')return;
 const current=report.totals[0]*(now-report.tod)/M.DAY;
 const [whole,part]=current.toFixed(4).split('.');
 $('#live').innerHTML='<span>¥</span><div>'+Number(whole).toLocaleString('zh-CN')+'.'+part.slice(0,2)+'<em>'+part.slice(2)+'</em></div>';
 s.accounts.forEach((a,i)=>$('#count'+i).textContent=countdown(a.reset-now)+' 后重置')
}
function costPanel(all){
 const total=report.totals[period],rs=[...report.rows].sort((a,b)=>b.values[period]-a.values[period]);
 return `<section class="panel"><div class="panelHead"><h2>${all?'开销项目':'开销分布'}</h2><div class="seg">${['日','月','年'].map((v,i)=>`<button data-period="${i}" aria-pressed="${period===i}" class="${period===i?'active':''}">${v}</button>`).join('')}</div></div>
 <div class="legend">${rs.filter(r=>r.values[period]>0).map(r=>`<span title="${esc(r.name)} · ${money(r.values[period])}" style="flex:${r.values[period]};background:${colors[r.icon]}"></span>`).join('')}</div>
 ${(all?rs:rs.slice(0,6)).map(r=>`<button class="costRow" data-edit="${r.id}"><span class="rowName">${tile(r.icon)}<span><b>${esc(r.name)}</b><small>${r.range?r.desc+(all?' · '+labels[period]+money(r.range[0][period])+' – '+money(r.range[1][period]):''):r.desc}</small></span></span><strong>${money(r.values[period])}</strong><span class="pct">${total?(r.values[period]*100/total).toFixed(1):'0.0'}%</span>${icon('right')}</button>`).join('')}
 ${all?`<div class="lines"><b>${labels[period]}合计</b><b>${money(total)}</b></div>`:`<div class="panelFoot"><a class="text" href="#cost">查看全部 ${rs.length} 项 ${icon('right')}</a></div>`}</section>`
}
function quotas(){return `<section class="panel"><div class="panelHead"><h2>ChatGPT 额度</h2><span class="chip">剩余额度 · GMT+8</span></div>
 ${s.accounts.map((a,i)=>`<div class="quota" style="--track:var(--bar${i?'2':''})"><div class="between"><div class="accountTitle">${knot}<b>${esc(a.name)}</b><button class="edit" title="编辑刷新时间" aria-label="编辑${esc(a.name)}刷新时间" data-edit="account${i}">${icon('edit')}</button></div><strong id="left${i}">${a.left}%</strong></div>
 <input type="range" min="0" max="100" step="1" data-slider="${i}" aria-label="${esc(a.name)}剩余额度" value="${a.left}" style="--value:${a.left}%">
 <div class="between time"><span>${icon('clock')}每周${week[a.day]} ${a.time}</span><span id="count${i}"></span></div><div class="nextReset">下次重置 ${M.date(a.reset)}</div></div>`).join('')}</section>`}
function subs(mobile=false){return `<section class="panel ${mobile?'mobileSubs':''}"><div class="panelHead"><h2>会员与订阅</h2><small>有效期</small></div>${s.subs.map(x=>{
 let m=M.membership(x),left=m?Date.now()<m.start?'尚未生效':m.remaining?'剩余 '+m.remaining+' 天':'已到期':'设置到期日';
 return `<div class="subscription"><button data-edit="${x.id}" class="subLine"><span class="between"><span class="rowName">${tile(x.id)}<span><b class="subName">${esc(x.name)}</b><small>${x.fee?money(x.fee,x.fee%1?2:0)+' / '+x.term+'个月':'填写年费'}</small></span></span><span class="text">${left}${icon('right')}</span></span>
 ${m?`<span class="bar"><i style="width:${m.percent}%;background:${colors[x.id]}"></i></span>`:''}<span class="tip">${m?x.end+' 到期 · '+m.percent.toFixed(1)+'% · '+left:x.fee?'点击查看每小时、每日和年度成本':'点击填写到期日和金额'}</span></button></div>`}).join('')}</section>`}
function overview(){
 $('#totals').innerHTML=report.totals.map((v,i)=>`<div><label>${labels[i]}预计</label><strong>${money(v)}</strong></div>`).join('');
 return `<div class="grid overview">${costPanel(false)}<div class="stack">${quotas()}${subs()}</div>${subs(true)}</div>`
}
function line(k,v){return `<div class="lines"><span>${k}</span><b>${v}</b></div>`}
function costs(){
 const overview=report.totals.map((v,i)=>{let spread=report.rows.reduce((z,r)=>z+(r.range?(r.range[1][i]-r.range[0][i])/2:0),0);return `<div class="panel"><span>${labels[i]}预计</span><b class="big">${money(v)}</b><small>区间 ${money(v-spread)} – ${money(v+spread)}</small></div>`}).join('');
 return `<div class="summary">${overview}</div><div class="grid">${costPanel(true)}<div class="stack"><section class="panel"><h2>DeepSeek API</h2><p class="note">按每天 ${money(s.api[0])} – ${money(s.api[1])} 估算</p>${labels.map((v,i)=>{let r=report.rows.find(x=>x.id==='api');return line(v,money(r.range[0][i])+' – '+money(r.range[1][i]))}).join('')}<button class="text gap" data-edit="api">编辑每日范围 ${icon('edit')}</button></section>${subs()}<section class="panel"><h2>怎么算的</h2><p class="note gap">区间项目取上下限的平均值。月费按当月天数均摊，日费按实际日历累加。水电按每月预算计算。会员填写到期日后只分摊有效期内的费用，未填写时按连续订阅估算。</p><p class="note gap">首页随北京时间累计今日分摊额。购车一次性支出单独列在购车计划里。所有金额均为预算估计。</p></section></div></div>`
}
function cars(){
 const c=s.car,total=M.sum(c.costs),left=Math.round((M.at(c.start)-report.tod)/M.DAY);
 return `<div class="summary"><div class="panel">购车一次性支出<b class="big">${money(total,0)}</b><small>约 ${(total/10000).toFixed(2)} 万元 · 含首年保险</small></div><div class="panel">计划购车日<b class="big">${c.start}</b><small>${left>0?'还有 '+left+' 天':left===0?'就是今天':'已过 '+(-left)+' 天'}</small></div><div class="panel">次年起每月用车预算<b class="big">${money(c.fuel+c.renew/12)}</b><small>月均油费 + 续保年费 ÷ 12</small></div></div>
 <div class="grid"><section class="panel"><div class="panelHead"><h2>${esc(c.name)}</h2><button class="text" data-edit="car">编辑计划 ${icon('edit')}</button></div>${c.costs.map((v,i)=>line(M.names[i],money(v))).join('')}${line('合计',money(total))}</section>
 <section class="panel"><div class="panelHead"><h2>用车开销</h2><span class="chip">${c.enabled?'已启用':'未启用'}</span></div>${line('每月油费',c.fuel?money(c.fuel):'待填写')}${line('次年续保 / 年',c.renew?money(c.renew):'待填写')}${line('购车当年总预算',money(total+(c.enabled?M.report(s,M.at(c.start)).rows.find(r=>r.id==='car').values[2]:0)))}<p class="note mutedBox">启用后，油费从购车当天开始纳入日常开销。首年保险已计入购车款，满一年后才开始分摊续保费。购车款不计入首页的日常开销。</p><button class="text gap" data-edit="car">设置油费与续保 ${icon('right')}</button></section></div>`
}
function render(){
 day=M.date();report=M.report(s);page=['cost','car'].includes(location.hash.slice(1))?location.hash.slice(1):'home';
 theme();localStatus();
 $('#date').textContent=day.slice(0,4)+'年'+Number(day.slice(5,7))+'月'+Number(day.slice(8))+'日  星期'+week[new Date(Date.now()+M.SHIFT).getUTCDay()];
 $('#title').textContent={home:'今日总览',cost:'开销明细',car:'购车计划'}[page];
 $('#hero').hidden=page!=='home';
 $('#add').innerHTML=page==='car'?icon('edit')+'编辑计划':icon('plus')+'添加开销';
 $$('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+page));
 $('#view').innerHTML=page==='home'?overview():page==='cost'?costs():cars();
 tick()
}
const dialog=$('#dialog'),form=$('#form');
const field=(key,title,value,type='number',extra='')=>`<label>${title}<input name="${key}" type="${type}" value="${esc(value)}" ${type==='number'?'min="0" max="1000000000" step="0.01"':type==='text'?'maxlength="40"':type==='date'?'min="2000-01-01" max="2099-12-31"':''} ${extra.includes('optional')?'':'required'} ${extra}></label>`;
const select=(key,title,values,cur)=>`<label>${title}<select name="${key}">${Object.entries(values).map(([k,v])=>`<option value="${k}" ${String(cur)===k?'selected':''}>${v}</option>`).join('')}</select></label>`;
function openForm(title,html,save,del,ok='保存'){
 $('#dialogTitle').textContent=title;$('#fields').innerHTML=html;$('#error').textContent='';saveForm=save;
 $('#actions').innerHTML=(del?'<button type="button" class="danger" id="delete">删除项目</button>':'')+'<button type="button" class="secondary" id="cancel">'+(save?'取消':'关闭')+'</button>'+(save?'<button class="primary" type="submit">'+ok+'</button>':'');
 $('#cancel').onclick=()=>dialog.close();if(del)$('#delete').onclick=()=>{const n=M.deep(s);del(n);apply(n)};
 if(!dialog.open)dialog.showModal()
}
function apply(n){
 M.validate(n);s=n;const ok=persist();dialog.close();render();if(ok)toast('已保存到此浏览器')
}
form.onsubmit=e=>{e.preventDefault();if(!saveForm)return;try{
 let data=Object.fromEntries(new FormData(form));let n=M.deep(s);saveForm(n,data);apply(n)
}catch(err){$('#error').textContent=err.message}};
function edit(id){
 const r=report.rows.find(r=>r.id===id);
 if(id.startsWith('account')){
  let i=Number(id.slice(-1)),a=s.accounts[i];
  return openForm('设置每周刷新',field('name','账号别名',a.name,'text')+`<div class="pair">${select('day','刷新日',Array.from(week,x=>'每周'+x),a.day)}${field('time','北京时间（时分秒）',a.time,'time','step="1"')}</div>`+field('left','当前剩余百分比',a.left,'number')+'<p class="note">按北京时间每周重置到 100%。拖动首页滑块即可校准，不会连接 ChatGPT 账号。</p>',(n,d)=>{
    const a=n.accounts[i];Object.assign(a,{name:d.name.trim(),day:+d.day,time:d.time.length===5?d.time+':00':d.time,left:+d.left});a.reset=M.next(a)
  })
 }
 if(['api','food'].includes(id))return openForm(r.name+' · '+(id==='api'?'每天':'每月'),`<div class="pair">${field('lo','最低金额（元）',s[id][0])}${field('hi','最高金额（元）',s[id][1])}</div><p class="note">取中间值作为预计开销。输入相同金额可改成固定开销。</p>`,(n,d)=>{n[id]=[+d.lo,+d.hi]});
 if(id==='rent')return openForm('房租',field('rent','每月房租（元）',s.rent),(n,d)=>n.rent=+d.rent);
 if(id==='water')return openForm('水电费 · 每月预算',`<div class="trio">${s.water.map((v,i)=>field('m'+i,(i+1)+'月（元）',v)).join('')}</div><p class="note">按月份自动切换预算，可用实际账单逐月校正。</p>`,(n,d)=>{n.water=n.water.map((_,i)=>+d['m'+i])});
 let sub=s.subs.find(v=>v.id===id);
 if(sub){
  const info=M.membership(sub),daily=info?sub.fee/((info.end-info.start)/M.DAY):sub.fee*12/sub.term/report.yr;
  return openForm(sub.name,`<div class="pair">${field('fee','整期价格（元）',sub.fee)}${field('term','购买月数',sub.term)}</div>`+field('end','到期日期（可选，含当天）',sub.end,'date','optional')+`<div class="mutedBox" id="rate">${line('每小时',money(daily/24,5))}${line('每日',money(daily,4))}${line('月均',money(sub.fee/sub.term))}${line('年均',money(sub.fee/sub.term*12))}</div>`+'<p class="note">不填到期日按连续续订估算。填入日期后，按购买月数反推生效日，到期后停止计费。</p>',(n,d)=>Object.assign(n.subs.find(v=>v.id===id),{fee:+d.fee,term:+d.term,end:d.end}));}
 if(['car','renew'].includes(id)){
  const c=s.car;
  return openForm('编辑购车计划',`<div class="pair">${field('name','车型',c.name,'text')}${field('start','购车日',c.start,'date')}</div><div class="pair">${c.costs.map((v,i)=>field('c'+i,M.names[i]+'（元）',v)).join('')}${field('fuel','月油费（元）',c.fuel)}${field('renew','次年续保（元/年）',c.renew)}</div><label class="check"><input type="checkbox" name="enabled" ${c.enabled?'checked':''}>将用车开销纳入日常预算</label>`,(n,d)=>{n.car={name:d.name.trim(),start:d.start,costs:c.costs.map((_,i)=>+d['c'+i]),fuel:+d.fuel,renew:+d.renew,enabled:!!d.enabled}})
 }
 const x=s.extras.find(x=>x.id===id);
 openForm(x?'修改开销':'添加开销',field('name','开销名称',x?.name||'','text','placeholder="例如 手机话费"')+`<div class="pair">${field('fee','金额（元）',x?.fee??'')}${select('unit','计费周期',{day:'每天',month:'每月',year:'每年'},x?.unit||'month')}</div>`,(n,d)=>{
  const v={name:d.name.trim(),fee:+d.fee,unit:d.unit,id:x?.id||'x'+Date.now()};
  if(x)n.extras[n.extras.findIndex(y=>y.id===id)]=v;else n.extras.push(v)
 },x?n=>n.extras=n.extras.filter(v=>v.id!==id):null)
}
function confirmImport(n){
 openForm('载入预算',`<p class="note">将用这份预算替换当前浏览器里的额度、开销和计划。需要保留原数据时，请先导出备份。</p><div class="mutedBox">${line('账号',n.accounts.length+' 个')}${line('月租',money(n.rent))}${line('购车计划',esc(n.car.name))}</div>`,target=>{Object.assign(target,n)},null,'确认载入')
}
function settings(){
 openForm('数据与备份',`<p class="note">所有修改仅保存在当前浏览器。清除网站数据或更换设备前请导出 JSON。备份包含个人信息，请妥善保存。</p><button type="button" class="secondary" id="export">导出 JSON 备份</button><label>从文件导入<input type="file" id="import" accept=".json,application/json"></label><p class="note">首次打开显示示例值。按实际情况调整后可关闭示例标记。时间均按北京时间计算。</p><button type="button" class="secondary" id="preset">同步账号 A、B 的每周重置时间</button><button type="button" id="flag" class="secondary">${s.demo?'标记为我的数据':'标记为示例数据'}</button>`,null);
 $('#preset').onclick=()=>{
  const accounts=M.weeklyAccounts();
  openForm('同步每周重置时间','<p class="note">仅更新两组额度与刷新时间，其他开销和设置保持不变。</p>'+accounts.map(a=>line(a.name,'每周一 '+a.time+' · '+a.left+'%')).join(''),n=>{n.accounts=M.weeklyAccounts()},null,'确认同步')
 };
 $('#flag').onclick=()=>{s.demo=!s.demo;apply(s)};
 $('#export').onclick=()=>{const a=document.createElement('a');a.download='day-meter-'+day+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(s,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
 $('#import').onchange=async e=>{try{let file=e.target.files[0];if(!file)return;if(file.size>200000)throw Error();confirmImport(M.upgrade(M.validate(JSON.parse(await file.text()))))}catch{$('#error').textContent='无法读取，请选择日度导出的有效 JSON 备份。'}}
}
$('#demo').onclick=settings;
$('#fields').addEventListener('input',()=>{
 if(!$('#rate'))return;
 const {fee,term,end}=Object.fromEntries(new FormData(form));
 if(!Number.isInteger(+term)||+term<1||+term>120||+fee<0||!Number.isFinite(+fee))return;
 const info=M.membership({fee:+fee,term:+term,end}),v=info?+fee/((info.end-info.start)/M.DAY):+fee*12/term/report.yr;
 $('#rate').innerHTML=line('每小时',money(v/24,5))+line('每日',money(v,4))+line('月均',money(fee/term))+line('年均',money(fee/term*12))
});
$('#close').onclick=()=>dialog.close();$('#data').onclick=$('#backup').onclick=settings;
$('#add').onclick=()=>edit(page==='car'?'car':'new');
$('#view').addEventListener('input',e=>{
 const el=e.target;if(!el.matches('[data-slider]'))return;
 const i=el.dataset.slider;s.accounts[i].left=Number(el.value);el.style.setProperty('--value',el.value+'%');$('#left'+i).textContent=el.value+'%';persist();localStatus()
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button'),menu=$('#themes');
 menu.hidden=b?.id==='theme'?!menu.hidden:true;$('#theme').setAttribute('aria-expanded',String(!menu.hidden));
 if(!b)return;
 if(b.dataset.themeId){s.theme=b.dataset.themeId;theme();persist();localStatus()}
 if(b.dataset.period!==undefined){period=Number(b.dataset.period);render()}
 if(b.dataset.edit)edit(b.dataset.edit)
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('#themes').hidden=true;$('#theme').setAttribute('aria-expanded','false')}});
window.addEventListener('hashchange',()=>{render();scrollTo(0,0)});
window.addEventListener('storage',e=>{if(e.key===M.key&&e.newValue&&!dialog.open)try{s=M.upgrade(M.validate(JSON.parse(e.newValue)));render()}catch{}});
window.addEventListener('pageshow',tick);
let incoming=null;
if(location.hash.startsWith('#setup=')){
 const raw=location.hash.slice(7);history.replaceState(null,'',location.pathname+'#home');
 try{incoming=M.upgrade(M.validate(JSON.parse(decodeURIComponent(raw))))}catch{toast('预算文件格式不正确')}
}
render();setInterval(tick,1000);
if(incoming){if(stored)confirmImport(incoming);else apply(incoming)}
