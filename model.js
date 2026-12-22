'use strict';
const Model=(()=>{
 const DAY=86400000, SHIFT=8*3600000, key='day-meter-v1';
 const deep=x=>JSON.parse(JSON.stringify(x));
 function date(t=Date.now()){return new Date(t+SHIFT).toISOString().slice(0,10)}
 function at(s){return Date.parse(s+'T00:00:00+08:00')}
 function days(y,m){return new Date(Date.UTC(y,m,0)).getUTCDate()}
 function plusYear(s,n=1){let [y,m,d]=s.split('-').map(Number);return date(Date.UTC(y+n,m-1,Math.min(d,days(y+n,m)))-SHIFT)}
 function next(a,t=Date.now()){
  const [h,m,sec=0]=a.time.split(':').map(Number),today=at(date(t)),weekday=new Date(today+SHIFT).getUTCDay();
  const stamp=today+((a.day-weekday+7)%7)*DAY+(h*60+m)*60000+sec*1000;
  return stamp>t?stamp:stamp+7*DAY
 }
 function roll(a,t=Date.now()){if(a.reset<=t){a.left=100;a.reset=next(a,t);return true}return false}
 // Anchored to the first observed Monday. Never replay an old balance after rollover.
 const weeklyPresets=[
  {name:'账号 A',day:1,time:'15:09:24',left:80},
  {name:'账号 B',day:1,time:'15:03:24',left:66}
 ];
 function weeklyAccounts(t=Date.now()){
  return weeklyPresets.map(p=>{
   const a={...p,reset:next(p,at('2026-12-28'))};
   roll(a,t);
   return a
  })
 }
 function upgrade(s,t=Date.now()){
  const old=[['主账号',1,'10:00',72],['副账号',4,'18:00',45]];
  const fresh=weeklyAccounts(t);
  s.accounts.forEach((a,i)=>{
   const [name,day,time,left]=old[i];
   if(a.day===day&&a.time===time){
    const prev=a.left;
    if(a.name===name)a.name=fresh[i].name;
    a.day=fresh[i].day;a.time=fresh[i].time;a.reset=fresh[i].reset;
    if(prev===left||t>=next(fresh[i],at('2026-12-28')))a.left=fresh[i].left
   }else if(a.time.length===5){
    a.time+=':00'
   }
   roll(a,t)
  });
  return s
 }
 const defaults=()=>({
  version:1,theme:'lake',demo:true,
  accounts:weeklyAccounts(),
  food:[900,1300],rent:600,water:[80,80,110,120,160,200,260,260,200,150,100,80],api:[.3,.7],
  subs:[{id:'bili',name:'哔哩哔哩大会员',fee:0,term:12,end:''},{id:'qq',name:'QQ 超级会员',fee:120,term:12,end:''},{id:'ak',name:'AK 加速器',fee:90,term:24,end:''}],
  car:{name:'购车计划',start:'2027-03-01',costs:[150000,5000,5000,6500,500,3000],fuel:0,renew:0,enabled:false},extras:[]
 });
 const names=['裸车价','智驾','首年保险','购置税','上牌','车身贴膜'];
 const sum=a=>a.reduce((a,b)=>a+b,0);
 function termStart(s){const [y,m,d]=s.end.split('-').map(Number),a=new Date(Date.UTC(y,m-1-s.term,1));return date(Date.UTC(a.getUTCFullYear(),a.getUTCMonth(),Math.min(d,days(a.getUTCFullYear(),a.getUTCMonth()+1)))-SHIFT)}
 function membership(s,t=Date.now()){
  if(!s.end)return null;
  const end=at(s.end)+DAY,start=at(termStart(s))+DAY;
  return {remaining:Math.max(0,Math.ceil((end-t)/DAY)),percent:Math.min(100,Math.max(0,(end-t)/(end-start)*100)),start,end}
 }
 function report(s,t=Date.now()){
  const ds=date(t),[y,m]=ds.split('-').map(Number),yr=days(y,2)===29?366:365,md=days(y,m),tod=at(ds),mo=at(ds.slice(0,7)+'-01'),year=at(y+'-01-01');
  const periods=[[tod,tod+DAY],[mo,mo+md*DAY],[year,year+yr*DAY]];
  const rows=[];
  function add(id,name,desc,icon,values,range=null){rows.push({id,name,desc,icon,values,range})}
  function rates(fee,unit){return unit==='day'?[fee,fee*md,fee*yr]:unit==='month'?[fee/md,fee,fee*12]:[fee/yr,fee/12,fee]}
  function interval(id,name,desc,icon,pair,unit){const low=rates(pair[0],unit),high=rates(pair[1],unit);add(id,name,desc,icon,low.map((v,i)=>(v+high[i])/2),[low,high])}
  interval('food','餐饮','每月 ¥'+s.food.join(' – '),'food',s.food,'month');
  add('rent','房租','每月固定','home',rates(s.rent,'month'));
  add('water','水电费',m+' 月预算 · 随季节变化','water',[s.water[m-1]/md,s.water[m-1],sum(s.water)]);
  interval('api','DeepSeek API','每天 ¥'+s.api.join(' – '),'api',s.api,'day');
  for(const sub of s.subs){
   let info=membership(sub,t);
   const values=info?periods.map(([a,b])=>sub.fee*Math.max(0,Math.min(b,info.end)-Math.max(a,info.start))/(info.end-info.start)):rates(sub.fee*12/sub.term,'year');
   add(sub.id,sub.name,sub.fee?'¥'+sub.fee+' / '+sub.term+'个月':'待填写价格',sub.id,values)
  }
  for(const x of s.extras)add(x.id,x.name,'每'+({day:'天',month:'月',year:'年'})[x.unit]+' ¥'+x.fee,'other',rates(x.fee,x.unit));
  const c=s.car;
  if(c.enabled){
   let fuel=[0,0,0],ins=[0,0,0];
   for(let i=0;i<yr;i++){
    const stamp=year+i*DAY,d=date(stamp);if(d<c.start)continue;
    let month=Number(d.slice(5,7)),f=c.fuel/days(y,month),n=y-Number(c.start.slice(0,4));
    if(plusYear(c.start,n)>d)n--;
    let annual=n>=1?c.renew*DAY/(at(plusYear(c.start,n+1))-at(plusYear(c.start,n))):0;
    for(const k of [2,...(month===m?[1]:[]),...(ds===d?[0]:[])]){fuel[k]+=f;ins[k]+=annual}
   }
   add('car','用车油费','购车日起按月分摊','car',fuel);add('renew','车辆续保','次年起按保单年度分摊','shield',ins)
  }
  const totals=[0,1,2].map(i=>sum(rows.map(r=>r.values[i])));
  const oneOff=periods.map(([a,b])=>c.enabled&&at(c.start)>=a&&at(c.start)<b?sum(c.costs):0);
  return {rows,totals,oneOff,tod,md,yr}
 }
 function validate(s){
  const num=x=>Number.isFinite(x)&&x>=0&&x<=1e9,arr=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(num),pair=a=>arr(a,2)&&a[0]<=a[1],str=v=>typeof v==='string'&&v.trim().length&&v.length<=40,
   validDate=v=>typeof v==='string'&&/^20\d\d-\d\d-\d\d$/.test(v)&&Number.isFinite(at(v))&&date(at(v))===v;
  const c=s.car;
  if(s.version!==1||!['lake','sunset','night'].includes(s.theme)||typeof s.demo!=='boolean'||!pair(s.food)||!pair(s.api)||!num(s.rent)||!arr(s.water,12)||
   !Array.isArray(s.accounts)||s.accounts.length!==2||!s.accounts.every(a=>str(a.name)&&Number.isInteger(a.left)&&a.left>=0&&a.left<=100&&Number.isInteger(a.day)&&a.day>=0&&a.day<=6&&typeof a.time==='string'&&/^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(a.time)&&num(a.reset/100000)&&a.reset>0)||
   !Array.isArray(s.subs)||s.subs.length!==3||!s.subs.every((v,i)=>v.id===['bili','qq','ak'][i]&&str(v.name)&&num(v.fee)&&Number.isInteger(v.term)&&v.term>0&&v.term<=120&&(v.end===''||validDate(v.end)))||
   !str(c.name)||!validDate(c.start)||!arr(c.costs,6)||!num(c.fuel)||!num(c.renew)||typeof c.enabled!=='boolean'||
   !Array.isArray(s.extras)||s.extras.length>200||!s.extras.every(x=>str(x.name)&&num(x.fee)&&['day','month','year'].includes(x.unit)&&/^x\d{1,16}$/.test(x.id))||new Set(s.extras.map(x=>x.id)).size!==s.extras.length)throw Error('数据格式有误，请检查金额、日期和上下限');
  return s
 }
 return {key,DAY,SHIFT,deep,date,at,days,next,roll,weeklyAccounts,upgrade,defaults,names,sum,membership,report,validate}
})();
if(typeof module!=='undefined')module.exports=Model;