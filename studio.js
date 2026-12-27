/* NAKAMA STUDIO — guest saves only */
(()=>{
'use strict';
const keys=['chouroku.v1','last409ends','last409run','403reel','403run','studio.profile','studio.manual'];
const all=['弔録','終電監視員','もういいよ。'],size=[43,5,3];

const page=document.currentScript.dataset.game,mem=new Map(),prefix='',bk='studio.backups',changedKey='studio.changed';
let oldTab=false,err='',available=true;
try{localStorage.getItem(changedKey)}catch{available=false}
function get(k){try{return available?localStorage.getItem(k):mem.get(k)??null}catch{return mem.get(k)??null}}
function set(k,v){if(available){if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v)}else if(v==null)mem.delete(k);else mem.set(k,v)}
const read=(k,d=null)=>{try{return JSON.parse(get(k))??d}catch{return d}};
const snapshot=(p=prefix)=>Object.fromEntries(keys.map(k=>[k,get(p+k)]));
const equal=(a,b)=>keys.every(k=>a[k]===b[k]);
const stamp=t=>new Date(t).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});

let changed=Number(get(changedKey))||0;
function noteChange(){changed=Math.max(Date.now(),changed+1);set(changedKey,String(changed));update()}
function backup(reason,p=prefix){
 if(oldTab)throw Error();const values=snapshot(p);if(!usable(values))throw Error();if(!Object.values(values).some(Boolean))return;
 const k=p+'studio.backups',lst=read(k,[]);
 if(lst.length&&equal(lst[0].values,values))return;
 const item={time:Date.now(),reason,values};
 set(k,JSON.stringify([item,...lst].slice(0,3)));
}
let backed=false;
function put(k,v){
 if(oldTab)throw Error('別のタブで記録が変わりました');
 if(!valid(k,v)){err='保存形式を確認してください';update();throw Error()}
 if(!keys.includes(k)||get(prefix+k)===v)return;
 if(!usable(snapshot())){err='端末の記録を保護するため保存を停止しました';update();throw Error()}
 if(!backed&&k!=='studio.profile'){try{backup('プレイ開始前');backed=true}catch{err='バックアップ用の空き容量が不足しています'}}
 try{set(prefix+k,v);noteChange()}catch(e){err='端末の保存容量を確認してください';update();throw e}
}

const validAlias=v=>typeof v==='string'&&/^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}々ー・A-Za-z0-9Ａ-Ｚａ-ｚ０-９]{1,8}$/u.test(v);
window.NSStore={get persistent(){return available&&!oldTab},validAlias,getItem(k){let v=get(k);if(valid(k,v))return v;err='読み込めない端末記録があります。';update();return null},setItem:put,removeItem:k=>put(k,null),backup,panelOpen:()=>panel.open,readFile,chouroku};
function parse(d,k,f){try{return JSON.parse(d[k])??f}catch{return f}}
function summary(d){
 let c=parse(d,keys[0],{}),train=parse(d,keys[2],{}),room=parse(d,keys[4],{}),p=parse(d,keys[5],{});
 let n=[c.ends,parse(d,keys[1],[]),parse(d,keys[3],[])].map((v,i)=>Array.isArray(v)?new Set(v.filter(x=>Number.isInteger(x)&&x>=0&&x<size[i])).size:0);
 let sum=n.reduce((x,y)=>x+y,0),mins=Math.floor((Number(p.seconds)||0)/60);
 return {n,sum,mins,detail:[c.auto?(['end0','end1','end2'].includes(c.auto.id)?'結末 '+(Number(c.auto.id.slice(-1))+1):c.auto.chapter===8?'真・序章':c.auto.chapter===7?'終章':c.auto.chapter===6?'第六章':c.auto.chapter===5?'第五章':c.auto.chapter===4?'第四章':c.auto.chapter===3?'第三章':c.auto.chapter===2?'第二章':c.auto.chapter?'第一章':'序章'):'',Number.isInteger(train.leg)?'区間 '+(train.leg+1):'',room.at?'探索中':''],title:sum===51?'夜明けの証人':n.every(Boolean)?'三夜の旅人':sum?'怪異の目撃者':'夜の訪問者'}
}
const schema={"nodes":{"intro":[4,0],"album":[4,0],"meet":[4,8],"reply":[1,8],"news":[2,8],"father":[2,8],"thread":[3,8],"again":[1,8],"lens":[1,0],"frame":[1,0],"drawer":[1,0],"depart":[3,1],"window":[1,1],"flower":[1,1],"enter":[2,2],"register":[3,2],"keys":[1,2],"unknown":[1,2],"stairs":[1,2],"bell":[1,2],"twice":[1,2],"mirror":[1,3],"letter":[3,3],"veil":[1,3],"unlocked":[1,3],"empty":[1,3],"cable":[1,4],"enlarger":[1,4],"light":[1,4],"print":[4,4],"reprint":[1,4],"paper":[1,5],"web":[1,5],"stand":[1,5],"repair":[1,5],"sewn":[3,8],"ready":[1,5],"altar":[1,5],"encounter":[3,5],"up":[2,6],"oath":[1,6],"focus":[1,6],"call":[1,5],"sister":[1,5],"death":[3,6],"erase":[3,8],"together":[4,5],"twins":[3,7],"after":[3,8],"explore":[1,0],"end0":[1,6],"end1":[1,8],"end2":[1,7]},"items":["依頼状","二眼レフ","白い糸","式次第","控室の鍵","鏡の伝言","姉の手紙","暗室の鍵","レリーズ","現像の覚え書き","試し焼き","礼拝堂の鍵","新聞の切り抜き","繋いだレリーズ"],"seen":["album","lens","frame","drawer","enter","window","flower","register","bell","keys","stairs","mirror","box","letter","veil","cable","bath","enlarger","light","altar","tripod","paper","web"]};
const owns=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
const num=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const only=(v,n)=>obj(v)&&Object.keys(v).every(k=>n.includes(k));
const exact=(v,n)=>only(v,n)&&Object.keys(v).length===n.length;
const list=(v,m,fn)=>Array.isArray(v)&&v.length<=m&&v.every(x=>fn(x));
const txt=v=>typeof v==='string'&&v.length<=512&&!/[<>&\u0000-\u0008]/.test(v);
const logs=v=>list(v,120,txt);
const flags=(v,n)=>only(v,n)&&Object.values(v).every(x=>typeof x==='boolean');
const slots10=Array.from({length:10},(_,i)=>String(i+1));
const lakePages={"mail": 0, "letter": 0, "call": 8, "father": 0, "road": 9, "pier": 9, "sign": 9, "ring": 9, "under": 9, "office": 10, "book": 10, "ink": 10, "clock": 10, "mic": 10, "static": 10, "slow": 10, "lock": 10, "unlock": 11, "red": 11, "memo": 11, "sort": 11, "series": 11, "noise": 11, "margin": 11, "faces": 11, "mistake": 8, "post": 10, "boat": 12, "count": 12, "proof": 12, "voice": 12, "bell": 12, "choice": 12, "advice": 8, "reverse": 11, "shore": 9, "smile": 9, "receipt": 0, "last": 8, "lost": 12, "erase2": 9, "e3": 12, "e4": 0, "e5": 9, "turn": 13, "voices": 22, "aya": 22, "gin": 23, "siblings": 13, "secretAsk": 8, "confide": 8, "quiet": 13, "deny": 8, "join": 13, "stop": 13, "umbrella": 13, "tag": 13, "fare": 13, "hatch": 14, "shed": 14, "coil": 14, "buckle": 14, "wood": 14, "ropeAsk": 14, "tie": 23, "leaveGin": 23, "killGin": 14, "safeBank": 15, "shrine": 15, "wheel": 15, "stone": 15, "knock": 15, "wrongBell": 15, "sisters": 15, "school": 16, "bag": 16, "board": 16, "roll": 16, "question": 16, "againRoll": 16, "attend": 16, "posthouse": 17, "stamp": 17, "boxes": 17, "letterbox": 17, "recordAsk": 22, "silence": 22, "repeat": 22, "leaveAya": 17, "forward": 17, "dam": 18, "gauge": 18, "phone2": 18, "fuse": 18, "sluice": 18, "passage": 18, "lower": 19, "gate": 19, "thread2": 19, "reflection": 19, "askDate": 8, "giveName": 8, "promise": 8, "trade": 8, "crossed": 20, "studio": 20, "portrait": 20, "camera": 20, "mirror": 20, "holdHand": 8, "hidden": 20, "hidden2": 8, "alone": 20, "exposed": 21, "tower": 21, "ropeEnd": 21, "town": 21, "ringOut": 21, "released": 9, "shoes": 12, "e6": 14, "deliver": 17, "e7": 17, "returnAll": 24, "emptyBoat": 21, "morning": 8, "e8": 20},lakeItems=["依頼状・湖", "運航札", "赤い浮輪", "裏の刻み", "乗船簿", "遅延票", "録音テープ", "父の覚書", "連続写真", "印画紙の余白", "集合写真", "未投函の葉書", "裏声の録音", "曲がった鉤", "麻紐", "渡船の心得", "舫い綱", "革の帯", "水門の口伝", "風車の紙", "奉納文", "刺繍の地図", "空の注文袋", "授業の記録", "出席簿の写し", "宛名の切れ端", "写真館の鍵", "切れたテープ", "水圧計の札", "写真館の予約", "銅線", "綴じ糸", "灯籠の映像", "家族写真", "乾板", "朝の乾板", "船頭の写真", "窓の母", "手鉤", "命綱", "修の封筒", "銀のレリーズ"],lakeMarks=['extended','oldFather','oldBell','oldTwins',...Array.from({length:16},(_,i)=>'ghost'+i)]
function lakeFrame(v){
 return exact(v,['chapter','id','page','pic','log','items','seen','digits','order'])&&v.chapter===2&&v.id==='lake'&&
 typeof v.page==='string'&&owns(lakePages,v.page)&&lakePages[v.page]===v.pic&&logs(v.log)&&
 list(v.items,lakeItems.length,x=>lakeItems.includes(x))&&list(v.seen,180,x=>typeof x==='string'&&(owns(lakePages,x)||lakeMarks.includes(x)))&&
 list(v.digits,4,x=>num(x,9))&&v.digits.length===4&&list(v.order,2,x=>num(x,2))&&new Set(v.order).size===v.order.length
}
function validPath(a,n){
 if(!Array.isArray(a)||a.length!==n)return false
 const bit=v=>v===null||num(v,1)
 return a.every((v,i)=>Array.isArray(v)&&[
 ()=>v.length===3&&num(v[0],2)&&bit(v[1])&&bit(v[2]),
 ()=>v.length===5&&(v[0]===0||num(v[0],8)&&v[0]>=4)&&num(v[1],3)&&num(v[2],2)&&(v[3]===null||Number.isInteger(v[3])&&v[3]>=-3&&v[3]<=6)&&num(v[4],1023),
 ()=>v.length===5&&(v[0]===0||num(v[0],14)&&v[0]>=10)&&v.slice(1,4).every(bit)&&num(v[4],7),
 ()=>(v.length===4||v.length===8&&num(v[4],5)&&num(v[5],3)&&num(v[6],255)&&num(v[7],31))&&num(v[0],22)&&v[0]>=16&&bit(v[1])&&bit(v[2])&&num(v[3],7),
 ()=>v.length===4&&num(v[0],28)&&v[0]>=24&&bit(v[1])&&bit(v[2])&&num(v[3],15),
 ()=>v.length===5&&num(v[0],34)&&v[0]>=30&&bit(v[1])&&bit(v[2])&&num(v[3],7)&&num(v[4],1)
 ][i]())
}
function validWing(w,d){
 if(!exact(w,['view','step','route','phone','solved','secrets','read','haunts','visits','vault']))return false
 const unique=(a,n)=>list(a,n,x=>num(x,n-1))&&new Set(a).size===a.length
 if(!unique(w.solved,8)||!unique(w.secrets,5)||!unique(w.read,16)||!unique(w.haunts,25)||!num(w.visits,Number.MAX_SAFE_INTEGER)||typeof w.vault!=='boolean')return false
 const {view:i,step:j,route:r,phone:p}=w
 if(!num(i+1,11)||!num(j,6)||!num(r+1,5)||!num(p+1,3)||![i,r,p].every(Number.isInteger))return false
 if(i<0)return j===0
 if(d<[3,3,3,4,4,5,5,6,3,7,6][i])return false
 if(i<8)return j<=3||j===4&&[2,3,4,6,7].includes(i)
 return i===9?j<6||p>=0:i===8?j<=1:j===0
}
function wardFrame(v){
 if(owns(v,'wing')){
  if(!validWing(v.wing,v.done))return false
  v={...v};delete v.wing
 }

 if(!exact(v,['chapter','id','past','pic','log','phase','r','p','done','seen','found','answers'])||v.id!=='ward'||!validPath(v.past,3)||!logs(v.log)||!num(v.pic,56)||!num(v.phase,8)||!num(v.r,7)||!num(v.p,6)||!num(v.done,7)||!list(v.seen,21,x=>num(x,20))||!list(v.found,3,x=>num(x,2))||!list(v.answers,2,x=>num(x,1)))return false
 const {phase:k,r,p,done:d,answers:a}=v
 if((r>d&&k!==8)||new Set(v.found).size!==v.found.length||new Set(v.seen).size!==v.seen.length)return false
 if(d===7&&a.length!==2)return false
 return [!d&&r===0,p===0,p<3,r===d-1&&p<[3,4,4,4,3,4,4][r],(r===1||r===3)&&d>r&&p===0,(r===1||r===3)&&d>r&&p<2&&a.length>(r===1?0:1),p<3&&v.found.includes(p),d===7&&p===0,d===7&&r<8&&p<(r===4?7:3)][k]
}

function houseFrame(v){
 if(!exact(v,['chapter','id','past','pic','log','phase','r','p','done','seen','found','answers','proof'])||v.id!=='house'||!validPath(v.past,4)||!num(v.pic,68)||!logs(v.log)||!num(v.phase,10)||!num(v.r,10)||!num(v.p,26)||!num(v.done,7)||!num(v.proof,3)||!list(v.seen,27,i=>num(i,26))||!list(v.found,4,i=>num(i,3))||!list(v.answers,2,i=>num(i,1)))return false
 const {phase:k,r,p,done:d,proof:m,answers:a}=v,limit=[0,1,3,5,6,7,8,8][d],required=+(d>=2)+ +(d>=5)
 if(a.length!==required&&!(a.length===required-1&&(d===2||d===5)&&(k===3||k===4&&p===a.length)))return false
 if(d<7&&m||r>limit&&!(d===7&&r===10))return false
 return [!d&&p<7,p===0,r===Math.floor(p/3)&&v.seen.includes(p),d>0&&p<[3,3,4,4,4,4,3][d-1],p<required,p<a.length,p<4&&v.found.includes(p),d===7&&m<3&&!p,d===7&&m>0&&!p,d===7&&m===3&&!p,d===7&&m===3&&r<6&&p<(r===5?7:3)][k]
}
function threadFrame(v){
 if(!exact(v,['chapter','id','past','pic','log','phase','r','p','done','seen','found','answers','reply'])||v.id!=='thread6'||!validPath(v.past,5)||!num(v.pic,76)||!logs(v.log)||!num(v.phase,9)||!num(v.r,5)||!num(v.p,17)||!num(v.done,6)||!num(v.reply,1)||!list(v.seen,18,i=>num(i,17))||!list(v.found,3,i=>num(i,2))||!list(v.answers,2,i=>num(i,1)))return false
 const {phase:k,r,p,done:d,answers:a}=v,required=+(d>=3)+ +(d>=5)
 if(a.length!==required&&!(a.length===required-1&&(d===3||d===5)&&(k===3||k===4&&p===a.length)))return false
 if(r>d||new Set(v.seen).size!==v.seen.length||new Set(v.found).size!==v.found.length||v.found.some(i=>[0,2,3][i]>=d)||v.reply&&d<3)return false
 return [!d&&p<5,p===0,r===Math.floor(p/3)&&v.seen.includes(p),r===d-1&&p<[4,5,5,5,5,8][r],p<required,p<a.length,p<3&&v.found.includes(p),d===6&&!p,d===6&&p<(r===5?6:3),r===3&&v.reply===1&&!p][k]
}
function lastFrame(v){
 if(!exact(v,['chapter','id','past','pic','log','phase','r','p','done','seen','found','answers'])||v.id!=='last7'||!validPath(v.past,6)||!num(v.pic,84)||!logs(v.log)||!num(v.phase,10)||!num(v.r,7)||!num(v.p,13)||!num(v.done,3)||!list(v.seen,9,i=>num(i,8))||!list(v.found,3,i=>num(i,2))||!list(v.answers,3,i=>num(i,1)))return false
 const {phase:k,r,p,done:d,answers:a}=v
 if(a.length!==d+ +(k===5&&r===d)||new Set(v.seen).size!==v.seen.length||new Set(v.found).size!==v.found.length||v.found.some(i=>i>=d))return false
 if(k<9&&(r>2||r>d)||k>=7&&d!==3)return false
 return [!d&&p<6,!p,r===Math.floor(p/3)&&v.seen.includes(p),r===d&&p<[3,3,4][r],!p,p===a[r],!p&&v.found.includes(r),p<8,!p,p<[3,4,4,4,4,4,3,14][r],p<6][k]
}
function frame(v,check=false){
 if(!check&&v?.chapter===8)return exact(v,['id','chapter','pos','high','pic','found','log'])&&v.id==='origin8'&&num(v.high,41)&&num(v.pos,v.high)&&num(v.pic,88)&&logs(v.log)&&list(v.found,4,i=>num(i,3))&&new Set(v.found).size===v.found.length
 if(!check&&v?.chapter===7)return lastFrame(v)
 if(!check&&v?.chapter===6)return threadFrame(v)
 if(!check&&v?.chapter===5)return houseFrame(v)
 if(!check&&v?.chapter===4)return wardFrame(v)
 if(!check&&(v?.chapter===2||v?.chapter===3)&&owns(v,'past')){
  if(!validPath(v.past,v.chapter-1))return false
  v={...v};delete v.past
 }

 if(!check&&v?.chapter===3){
 if(!exact(v,['chapter','id','pic','r','step','part','done','seen','votes','extra','log','prev'])||v.id!=='school3'||!num(v.pic,36)||!num(v.r,11)||!num(v.step,8)||!num(v.part,8)||!num(v.done,12)||!num(v.prev,8)||!logs(v.log)||!list(v.seen,36,n=>num(n,35))||!list(v.votes,3,n=>num(n,1))||!list(v.extra,3,n=>num(n,2)))return false
 let {step:k,r,part:p,done:d,votes:w}=v,cap=[4,8,11,12][w.length]
 if(d>cap||d<[0,4,8,11][w.length]||r>=cap)return false
 return [d===0,p===0,p<3,r===d-1&&p<(r===10?4:3),[3,7,10].includes(r)&&d>r&&p<5,[3,7,10].includes(r)&&d>r&&p<2&&w.length>[3,7,10].indexOf(r),r<3&&p<3,d===12,d===12&&r<6&&p<(r===5?7:3)][k]
 }
 if(!check&&v?.chapter===2)return lakeFrame(v);
 if(!only(v,['id','pos','items','seen','flags','log','chapter','room','pic','checkpoint'])||
 typeof v.id!=='string'||!owns(schema.nodes,v.id))return false;
 const [len,p]=schema.nodes[v.id];
 return num(v.pos,len-1)&&num(v.room,5)&&num(v.chapter,1)&&v.pic===(v.id==='explore'?v.room:p)&&
 list(v.items,48,x=>schema.items.includes(x))&&list(v.seen,64,x=>schema.seen.includes(x))&&
 flags(v.flags,['inside','father','bell'])&&logs(v.log)&&
 (!check||v.id==='altar'&&v.room===5&&v.pos===0)&&
 (!owns(v,'checkpoint')||!check&&frame(v.checkpoint,true))
}
function chouroku(v){
 return only(v,[...slots10,'alias','pics','ends','check','auto','trace','lake3','paths','origin8','read8'])&&!!v.auto&&Object.entries(v).every(([k,x])=>
 k==='alias'?validAlias(x):k==='origin8'?x?.chapter===8&&frame(x):k==='read8'?x===true:k==='paths'?only(x,['1','2','3','4','5','6'])&&Object.entries(x).every(([n,p])=>validPath(p,+n)):k==='lake3'?num(x,8)&&x>=4:k==='trace'?flags(x,['bell','father','twins']):k==='pics'?list(x,89,n=>num(n,88)):k==='ends'?list(x,43,n=>num(n,42)):frame(x,k==='check'))
}
function train(t){
 const eight=(v,m)=>list(v,8,n=>num(n,m))&&v.length===8;
 return exact(t,'easy leg risk trust score log self deck base k views ok visits flip call memo announcement tip tipKind cam'.split(' '))&&
 ['easy','self','flip','call'].every(k=>typeof t[k]==='boolean')&&num(t.leg,4)&&num(t.risk,2)&&num(t.trust,10)&&num(t.score,40)&&
 logs(t.log)&&list(t.deck,4,n=>num(n,3))&&new Set(t.deck).size===4&&eight(t.base,1)&&
 list(t.k,8,n=>n===-1||num(n,5))&&t.k.length===8&&eight(t.views,1e8)&&list(t.ok,8,n=>num(n,7))&&
 num(t.visits,2)&&txt(t.memo)&&txt(t.announcement)&&num(t.tip,7)&&num(t.tipKind,5)&&num(t.cam,7)
}
const tape=v=>exact(v,['f','at'])&&['room','hide'].includes(v.at)&&flags(v.f,['boot','call','cord','photo','seen','shoe','won']);
function manual(v){
 return only(v,['403','train'])&&Object.entries(v).every(([game,book])=>only(book,slots10)&&Object.values(book).every(s=>
 exact(s,['time','data'])&&num(s.time,8640000000000000)&&typeof s.data==='string'&&(game==='403'?tape:train)(JSON.parse(s.data))))
}
const validators=[chouroku,v=>list(v,5,x=>num(x,4)),train,v=>list(v,3,x=>num(x,2)),tape,
 v=>only(v,['seconds','nickname'])&&(!('seconds' in v)||num(v.seconds,1e10))&&(!('nickname' in v)||txt(v.nickname)&&v.nickname.length<=16),manual];
function valid(k,v){try{return v===null||typeof v==='string'&&v.length<=900000&&validators[keys.indexOf(k)](JSON.parse(v))}catch{return false}}
function usable(d){return exact(d,keys)&&keys.every(k=>valid(k,d[k]))}
async function readFile(file){
 if(!file||!file.size||file.size>1500000)throw Error('size');
 return JSON.parse(await file.text())
}
function download(name,v){
 const a=document.createElement('a'),blob=new Blob([JSON.stringify(v)],{type:'application/json'});
 if(blob.size>1500000)throw Error('size');
 a.href=URL.createObjectURL(blob);a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function offer(data){
 if(!available||!usable(data)||!Object.values(data).some(Boolean)||oldTab)throw Error('invalid');
 startDialog('記録の取り込み');el('h3','現在の記録');el('p',explain(snapshot()));
 el('h3','ファイルの記録');el('p',explain(data));
 el('p','空き枠も含め３作品すべてを置き換えます。今の記録は端末に控えます。',panel,'warn');
 action('３作品を置き換える',()=>{replace(data,'取り込み前');seconds=0;location.reload()},panel,'accent');
 action('キャンセル',openPanel)
}
function transfer(){
 el('h3','端末間の引き継ぎ');
 el('p','３作品の進行・履歴・表示名をまとめて移せます。自分で書き出したファイルだけを使ってください。');
 action('３作品を書き出す',()=>{flush();let data=snapshot();if(!usable(data)||!Object.values(data).some(Boolean)){alert('書き出す記録がありません。');return}download('Nakama-'+Date.now(),{format:'nakama-guest-v1',data})},panel,'accent');
 const file=el('input');file.type='file';file.accept='.json,application/json';file.hidden=true;
 file.onchange=async()=>{if(!file.files.length)return;try{
 const v=await readFile(file.files[0]);if(!exact(v,['format','data'])||v.format!=='nakama-guest-v1')throw Error();
 offer(v.data)
 }catch{alert('読み込めません。３作品用の記録ファイル（1.5 MB以内）を選んでください。記録は変更していません。')}finally{file.value=''}};
 action('３作品を取り込む',()=>file.click()).disabled=!available
}
function replace(d,reason,p=prefix){
 if(oldTab||!available||!usable(d))throw Error('形式不明');
 let before=snapshot(p);backup(reason,p);
 try{keys.forEach(k=>set(p+k,d[k]));noteChange()}catch(e){keys.forEach(k=>set(p+k,null));keys.forEach(k=>set(p+k,before[k]));throw e}
}
const panel=document.createElement('dialog'),button=document.createElement('button');
button.type='button';button.className='nsLaunch';button.onclick=()=>openPanel();
panel.id='nsPanel';panel.setAttribute('aria-label','マイページ');
document.addEventListener('keydown',e=>{if(panel.open)e.stopImmediatePropagation()},true);
let css=document.createElement('style');css.textContent=`
#nsPanel{background:#17151e;color:#f6eef9;box-sizing:border-box;width:min(94vw,480px);margin:auto;padding:20px;max-height:86svh;border:1px solid #716278;border-radius:9px;line-height:1.6;font:15px/1.65 system-ui,sans-serif;text-align:left}
#nsPanel::backdrop{background:#080510d9}#nsPanel h2{font:22px serif;letter-spacing:.14em;margin:4px 0 12px;color:#f4dfff}
#nsPanel h3{font-size:15px;color:#d9bcea;margin:18px 0 6px}#nsPanel p{font:14px/1.7 system-ui;margin:6px 0;color:#d7cfdb;white-space:pre-line}
#nsPanel button,#nsPanel input{box-sizing:border-box;width:100%;font:14px system-ui;padding:10px;margin:4px 0;min-height:42px;background:#292330;color:#f7ebff;border:1px solid #61556c;border-radius:5px}
#nsPanel .accent{color:#21182b;background:#dac3f1}#nsPanel .nsRow{display:flex;gap:7px;align-items:center}#nsPanel .nsRow button{flex:1}
#nsPanel progress{width:100%;height:8px;accent-color:#c4a4e1}#nsPanel .warn{color:#ffc6a9}#nsPanel details{border-top:1px solid #54485e;margin:10px 0;padding-top:9px}#nsPanel summary{cursor:pointer}
.nsLaunch{font:13px system-ui;min-height:36px;color:#e7d9f7;background:#241d32;border:1px solid #564661;padding:5px 9px;border-radius:4px;white-space:nowrap}#nsPanel button:disabled{opacity:.55}
@media(max-width:510px){header:has(.nsLaunch){flex-wrap:wrap;height:auto;gap:6px;padding:8px 0}header .nsLaunch{font-size:12px;padding:5px 7px}header nav:has(.nsLaunch){gap:9px;flex-wrap:wrap}}
`;document.head.append(css);document.body.append(panel);
document.querySelector(page==='index'?'header nav':'header').append(button);
function el(tag,text='',root=panel,cls=''){let x=document.createElement(tag);x.textContent=text;x.className=cls;root.append(x);return x}
function action(t,cb,r=panel,cls=''){let x=el('button',t,r,cls);x.onclick=async()=>{x.disabled=true;try{await cb()}catch(e){err='処理できませんでした。記録形式と端末の空き容量をご確認ください。';openPanel()}finally{x.disabled=false}};return x}

function update(){button.textContent=oldTab?'再読込が必要':!available||err?'保存を確認':'マイページ'}
const profile=()=>JSON.parse(window.NSStore.getItem(keys[5]))||{};
function explain(d){let a=summary(d);return all.map((n,j)=>n+'　'+a.n[j]+'/'+size[j]+'　'+a.detail[j]).join('\n')+'\nプレイ '+a.mins+' 分'}
function startDialog(t){panel.replaceChildren();el('h2',t);if(!panel.open)panel.showModal();panel.scrollTop=0}
function openPanel(){
 startDialog('マイページ');let p=profile(),sum=summary(snapshot());
 el('p',(p.nickname||'旅人')+'　／　'+sum.title+'　・　'+'ゲスト');
 if(!available)el('p','端末への保存が無効です。ページを閉じると進行が失われます。',panel,'warn');
 if(err)el('p',err,panel,'warn');
 if(oldTab){el('p','別のタブで記録が変わりました。古いタブからの上書きを停止しました。');action('読み直す',()=>location.reload());return}

 const change=el('details');el('summary','表示名を変更',change);let input=el('input','',change);input.placeholder='表示名（16文字まで）';input.value=p.nickname||'';input.maxLength=16;
 action('保存',()=>{put(keys[5],JSON.stringify({...profile(),nickname:input.value.replace(/[<>&]/g,'').trim().slice(0,16)}));openPanel()},change);
 el('h3','結末 '+sum.sum+' / 51　・　'+Math.floor(sum.mins/60)+' 時間 '+sum.mins%60+' 分');
 all.forEach((n,i)=>{el('p',n+'　'+sum.n[i]+'/'+size[i]+'　'+sum.detail[i]);const bar=el('progress');bar.max=size[i];bar.value=sum.n[i]});
 el('p','実績　'+(['四〇三号室の証人','最終列車の乗務員','一枚の弔い'].reverse().filter((t,i)=>sum.n[i]).join(' ／ ')||'未獲得'));
 if(page==='403'||page==='train')manualSection();

 transfer();
 const backups=el('details');el('summary','端末のバックアップ（直近３件）',backups);
 action('今の状態を控える',()=>{backup('手動記録');openPanel()},backups);
 read(bk,[]).filter(b=>b&&usable(b.values)).forEach((b,i)=>{el('p',stamp(b.time)+'　'+b.reason+'\n'+explain(b.values),backups);action('この記録に戻す',()=>{if(confirm('３作品の端末記録を戻します。')){replace(b.values,'復元前');seconds=0;location.reload()}},backups).disabled=!available});
 action('閉じる',()=>panel.close())
}
function manualSection(){
 let det=el('details');el('summary','手動保存・読込（10枠）',det);
 el('p','直近の自動保存地点を記録します。読み込んだら「続きから」を選んでください。',det);
 const k=page==='403'?keys[4]:keys[2],book=JSON.parse(window.NSStore.getItem(keys[6]))||{},list=book[page]||{};
 for(let i=1;i<=10;i++){let row=el('div','',det,'nsRow');el('span',String(i).padStart(2,'0'),row);
 action('保存',()=>{if(list[i]&&!confirm('記録 '+i+' を上書きしますか？'))return;backup('上書き前');list[i]={time:Date.now(),data:get(prefix+k)};book[page]=list;put(keys[6],JSON.stringify(book));openPanel()},row).disabled=!get(prefix+k);
 action(list[i]?stamp(list[i].time):'空き',()=>{if(!confirm('この進行を読み込みますか？'))return;backup('読込前');put(k,list[i].data);location.reload()},row).disabled=!list[i]}
}
let lastActivity=Date.now(),seconds=0;
function flush(){if(!seconds||oldTab)return;let p=profile();p.seconds=(p.seconds||0)+seconds;seconds=0;put(keys[5],JSON.stringify(p))}
if(page!=='index'){
 for(let n of ['pointerdown','keydown'])document.addEventListener(n,()=>lastActivity=Date.now());
 setInterval(()=>{if(!document.hidden&&!panel.open&&!oldTab&&Date.now()-lastActivity<120000&&++seconds>=30)flush()},1000);
 window.addEventListener('pagehide',flush)
}
window.addEventListener('storage',e=>{if(e.key===null||e.key===changedKey||keys.includes(e.key)){oldTab=true;update();openPanel()}});
window.addEventListener('pageshow',e=>{if(e.persisted&&(Number(get(changedKey))!==changed))location.reload()});

update()
})();
