(function(){
'use strict';
const $=s=>document.querySelector(s),el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;};
const SAVE='syndrome1';let save={solved:{},best:0};try{Object.assign(save,JSON.parse(localStorage[SAVE]||'{}'));}catch(e){}
const persist=()=>{try{localStorage[SAVE]=JSON.stringify(save);}catch(e){}};
// ---------- sound
let AC=null,soundOn=true;
function tone(f,d,type,vol,when){if(!soundOn)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.value=f;const t=AC.currentTime+(when||0);g.gain.setValueAtTime(vol||.08,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d);}catch(e){}}
const sfx={click:()=>tone(520,.06,'square',.04),ok:()=>{tone(660,.12,'triangle',.09);tone(880,.18,'triangle',.09,.1);tone(1320,.25,'triangle',.07,.2);},bad:()=>{tone(180,.25,'sawtooth',.07);},ping:()=>tone(900,.08,'sine',.06)};
$('#snd').onclick=()=>{soundOn=!soundOn;$('#snd').style.opacity=soundOn?1:.4;};
// ---------- tabs
const TABS=[['venn','Venn'],['work','Workshop'],['chan','Channel'],['lim','Limit']];
const tabs=$('#tabs');let curTab='venn';
TABS.forEach(([k,n])=>{const b=el('button','',n);b.dataset.t=k;b.onclick=()=>showTab(k);tabs.appendChild(b);});
function showTab(k){curTab=k;[...tabs.children].forEach(b=>b.classList.toggle('cur',b.dataset.t===k));TABS.forEach(([t])=>$('#t-'+t).classList.toggle('hide',t!==k));$('#learn').classList.add('hide');$('main').classList.remove('hide');
  if(k==='venn')drawVenn();if(k==='work')renderWork();if(k==='chan')runChan();if(k==='lim')drawLimit();}
$('#go').onclick=()=>{$('#title').classList.add('hide');sfx.ping();};
if(/skip=1/.test(location.search))$('#title').classList.add('hide');
// ================= VENN =================
const V={mode:'h',R:150,cx:[205,355,280],cy:[185,185,315],sent:null,cur:null,done:false,flips:0,stats:{fixed:0,resend:0,tries:0,streak:0},hintLevel:0,errs:[],pos:{}};
const MASKS=[1,2,3,4,5,6,7],CIRC=['#ff8a8a','#7bb8ff','#8de08d'],CN=['A','B','C'];
(function(){const acc={};for(let y=0;y<470;y+=2)for(let x=0;x<560;x+=2){let m=0;for(let j=0;j<3;j++)if(Math.hypot(x-V.cx[j],y-V.cy[j])<V.R)m|=1<<j;if(m){(acc[m]=acc[m]||[0,0,0]);acc[m][0]+=x;acc[m][1]+=y;acc[m][2]++;}}
  for(const m in acc)V.pos[m]=[acc[m][0]/acc[m][2],acc[m][1]/acc[m][2]];
  V.pos[1][0]-=14;V.pos[2][0]+=14;V.pos[4][1]+=18;V.pos[7][1]+=2;})();
const DATAM=[3,5,6,7];
function vEncode(m4){const v={};DATAM.forEach((m,i)=>v[m]=(m4>>i)&1);v[1]=v[3]^v[5]^v[7];v[2]=v[3]^v[6]^v[7];v[4]=v[5]^v[6]^v[7];v[8]=0;let t=0;for(const m of MASKS)t^=v[m];v[8]=t;return v;}
const vPar=(v,j)=>{let p=0;for(const m of MASKS)if(m>>j&1)p^=v[m];return p;};
const vAll=v=>{let p=0;for(const m of MASKS.concat([8]))p^=v[m];return p;};
function vSyn(v){return vPar(v,0)|(vPar(v,1)<<1)|(vPar(v,2)<<2);}
function newWord(){
  const m=Math.floor(Math.random()*16);V.sent=vEncode(m);V.cur=Object.assign({},V.sent);V.done=false;V.flips=0;V.hintLevel=0;V.msgOut='';
  const ext=V.mode==='x',pool=ext?[1,2,3,4,5,6,7,8]:MASKS;
  const ne=ext&&Math.random()<.45?2:1;const idx=pool.slice().sort(()=>Math.random()-.5).slice(0,ne);
  V.errs=idx;idx.forEach(i=>V.cur[i]^=1);
  if(ext&&ne===2&&vSyn(V.cur)===0){return newWord();}
  V.stats.tries++;vUpdate();
}
function vState(){const syn=vSyn(V.cur),ov=vAll(V.cur);return {syn,ov,fail:[0,1,2].map(j=>vPar(V.cur,j))};}
function vUpdate(){
  const st=vState(),ext=V.mode==='x';
  $('#vresend').classList.toggle('hide',!ext);
  const msgd=DATAM.map(m=>V.cur[m]).join('');
  let msg='';
  if(V.done){msg=V.msgOut;}
  else if(st.syn===0&&(!ext||st.ov===0)){ // satisfied
    const same=DATAM.every(m=>V.cur[m]===V.sent[m])&&MASKS.every(m=>V.cur[m]===V.sent[m]);
    V.done=true;
    if(same){V.stats.fixed++;V.stats.streak++;save.best=Math.max(save.best,V.stats.streak);persist();msg='Clean. Message '+msgd+' recovered'+(V.flips===V.errs.length?' in the fewest flips possible.':' ('+V.flips+' flips, '+V.errs.length+' needed).');sfx.ok();}
    else{V.stats.streak=0;msg='Wrong. All circles agree, but this is a different valid word. '+(V.errs.length>=2?'Two errors can fool the seven-bit code: it saw a single-bit pattern that wasn’t the real culprit.':'You flipped more than needed.');sfx.bad();}
    V.msgOut=msg;
  }
  $('#vmsg').textContent=msg||(V.mode==='h'?'Which bit is wrong?':'One error or two? Fix it, or ask for a resend.');
  $('#vmsg').style.color=V.done?(/^(Clean|Right)/.test(msg)?'#7bd88f':'#ff7b7b'):'#ffb454';
  const rows=[['Circle A',st.fail[0]?'odd — fails':'even — ok',st.fail[0]],['Circle B',st.fail[1]?'odd — fails':'even — ok',st.fail[1]],['Circle C',st.fail[2]?'odd — fails':'even — ok',st.fail[2]]];
  if(ext)rows.push(['Whole word (8 bits)',st.ov?'odd — fails':'even — ok',st.ov]);
  rows.push(['Syndrome (A=1,B=2,C=4)',st.syn?String(st.syn):'0',0]);
  $('#vstats').innerHTML=rows.map(r=>'<span>'+r[0]+'</span><b class="'+(r[2]?'bad':'good')+'">'+r[1]+'</b>').join('')+'<span>Fixed / tries</span><b>'+V.stats.fixed+' / '+(V.stats.tries)+'</b><span>Streak (best)</span><b>'+V.stats.streak+' ('+save.best+')</b>';
  $('#vnext').disabled=!V.done;
  $('#vresend').disabled=V.done;
  $('#vnote').textContent=V.hintLevel>=1?(st.syn?'The circles that are odd are '+[0,1,2].filter(j=>st.fail[j]).map(j=>CN[j]).join(' and ')+'. The bad bit is inside exactly those circles and outside the rest. The syndrome, read as a number, names its position.':(ext&&st.ov?'All three circles are happy but the whole word has odd parity: the culprit is the extra bit outside the diagram.':'Nothing seems wrong.')):'';
  drawVenn();
}
function drawVenn(){
  const cv=$('#venn');if(!cv||curTab!=='venn')return;const g=cv.getContext('2d');g.clearRect(0,0,560,470);
  const st=vState();
  for(let j=0;j<3;j++){g.beginPath();g.arc(V.cx[j],V.cy[j],V.R,0,7);g.fillStyle=CIRC[j]+'22';g.fill();}
  for(let j=0;j<3;j++){g.beginPath();g.arc(V.cx[j],V.cy[j],V.R,0,7);g.lineWidth=st.fail[j]?5:3;g.strokeStyle=st.fail[j]?'#ff5050':'#4fd36a';g.setLineDash(st.fail[j]?[10,6]:[]);g.stroke();g.setLineDash([]);}
  g.font='bold 18px ui-monospace,monospace';g.textAlign='center';g.textBaseline='middle';
  const lab=[[V.cx[0]-110,V.cy[0]-105],[V.cx[1]+110,V.cy[1]-105],[V.cx[2],V.cy[2]+V.R+18]];
  for(let j=0;j<3;j++){g.fillStyle=st.fail[j]?'#ff8a8a':'#7bd88f';g.fillText('circle '+CN[j]+(st.fail[j]?' odd':' even'),lab[j][0],lab[j][1]);}
  const hintMask=V.hintLevel>=2&&st.syn?st.syn:0;
  for(const m of MASKS){const [x,y]=V.pos[m];const isData=DATAM.includes(m);const b=V.cur[m];
    g.beginPath();g.arc(x,y,21,0,7);
    if(hintMask===m){g.shadowColor='#ffb454';g.shadowBlur=22;}
    g.fillStyle=b?'#ffb454':'#0c1428';g.fill();g.shadowBlur=0;g.lineWidth=2;g.strokeStyle=isData?'#d8e2f5':'#6c7ea5';g.setLineDash(isData?[]:[4,3]);g.stroke();g.setLineDash([]);
    g.fillStyle=b?'#1b1204':'#d8e2f5';g.font='bold 22px ui-monospace,monospace';g.fillText(b,x,y+1);
    g.fillStyle='#8394b8';g.font='11px system-ui';g.fillText(isData?'data':'check',x,y+34);}
  if(V.mode==='x'){const x=490,y=385,b=V.cur[8];g.beginPath();g.rect(x-28,y-28,56,56);g.fillStyle=b?'#ffb454':'#0c1428';g.fill();g.lineWidth=2;g.strokeStyle='#6c7ea5';g.setLineDash([4,3]);g.stroke();g.setLineDash([]);g.fillStyle=b?'#1b1204':'#d8e2f5';g.font='bold 22px ui-monospace,monospace';g.fillText(b,x,y+1);g.fillStyle='#8394b8';g.font='11px system-ui';g.fillText('overall',x,y+40);
    g.fillStyle=st.ov?'#ff8a8a':'#7bd88f';g.font='bold 14px ui-monospace,monospace';g.fillText('all 8: '+(st.ov?'odd':'even'),x,y+58);}
  g.textAlign='left';g.fillStyle='#8394b8';g.font='13px system-ui';g.fillText('Message (data bits): '+DATAM.map(m=>V.cur[m]).join(' '),12,452);
}
function vClick(ev){
  if(V.done)return;const cv=$('#venn'),r=cv.getBoundingClientRect(),x=(ev.clientX-r.left)*560/r.width,y=(ev.clientY-r.top)*470/r.height;
  let hit=0;
  if(V.mode==='x'&&Math.abs(x-490)<30&&Math.abs(y-385)<30)hit=8;
  else{let best=1e9;for(const m of MASKS){const d=Math.hypot(x-V.pos[m][0],y-V.pos[m][1]);if(d<best&&d<30){best=d;hit=m;}}
    if(!hit){let m=0;for(let j=0;j<3;j++)if(Math.hypot(x-V.cx[j],y-V.cy[j])<V.R)m|=1<<j;hit=m;}}
  if(!hit)return;V.cur[hit]^=1;V.flips++;sfx.click();vUpdate();
}
$('#venn').addEventListener('click',vClick);
$('#vhint').onclick=()=>{V.hintLevel=Math.min(2,V.hintLevel+1);vUpdate();};
$('#vnext').onclick=newWord;
$('#vresend').onclick=()=>{
  if(V.done)return;const st=vState();
  if(V.errs.length===2){V.done=true;V.stats.fixed++;V.stats.streak++;save.best=Math.max(save.best,V.stats.streak);persist();V.msgOut='Right call. Circles disagree while the whole word has even parity: two errors. Detected, so it gets resent.';sfx.ok();}
  else{V.done=true;V.stats.streak=0;V.msgOut='No — that was a single error, which you could have fixed yourself (bit '+(st.syn||'the overall bit')+').';sfx.bad();}
  vUpdate();
};
function vModes(){const d=$('#vmode');d.innerHTML='';[['h','Hamming (7,4): one error'],['x','Extended (8,4): one or two']].forEach(([k,n])=>{const b=el('button','btn'+(V.mode===k?' cur':''),n);b.onclick=()=>{V.mode=k;V.stats.streak=0;vModes();newWord();};d.appendChild(b);});}
vModes();
// ================= WORKSHOP =================
const W={lv:0,cols:[],free:{n:8,k:4},code:null};
const FREE=LEVELS.length;
function wLevelDef(){return W.lv<FREE?LEVELS[W.lv]:{name:'Free workshop',n:W.free.n,k:W.free.k,d:0,brief:'Any size up to 20 bits. Choose n and k, then hunt for the columns that give the largest distance. For a perfect score compare against the bounds below.'};}
function wInit(){const lv=wLevelDef();W.cols=[];for(let i=0;i<lv.k;i++)W.cols.push(0);if(W.lv<FREE){const s=save['cols'+W.lv];if(s&&s.length===lv.k)W.cols=s.slice();else{for(let i=0;i<lv.k;i++)W.cols.push(0);W.cols.length=lv.k;}}else{const s=save.freecols;if(s&&s.length===lv.k&&s.every(c=>c<(1<<(lv.n-lv.k))))W.cols=s.slice();}}
function wLevels(){const d=$('#wlev');d.innerHTML='';for(let i=0;i<=FREE;i++){const b=el('button','btn'+(W.lv===i?' cur':'')+(save.solved[i]?' done':''),i<FREE?String(i+1):'Free');b.title=i<FREE?LEVELS[i].name:'Free workshop';b.onclick=()=>{W.lv=i;wInit();renderWork();};d.appendChild(b);}}
function renderWork(){
  if(curTab!=='work')return;
  const lv=wLevelDef();wLevels();
  $('#wname').textContent=(W.lv<FREE?(W.lv+1)+'. ':'')+lv.name+(W.lv<FREE?'  —  ('+lv.n+','+lv.k+') code, distance '+lv.d:'');$('#wbrief').textContent=lv.brief;
  const fr=$('#wfree');fr.classList.toggle('hide',W.lv<FREE);
  if(W.lv>=FREE){const sn=$('#wn'),sk=$('#wk');if(!sn.options.length){for(let n=3;n<=20;n++)sn.add(new Option(n,n));}
    sn.value=W.free.n;sk.innerHTML='';for(let k=1;k<W.free.n;k++)sk.add(new Option(k,k));sk.value=W.free.k;
    sn.onchange=()=>{W.free.n=+sn.value;W.free.k=Math.min(W.free.k,W.free.n-1);W.cols=[];wInit();renderWork();};sk.onchange=()=>{W.free.k=+sk.value;W.cols=[];wInit();renderWork();};}
  const r=lv.n-lv.k;
  W.code=C.make(r,W.cols);const code=W.code;const md=C.minDistance(code);
  // matrix
  const hl=new Set();for(let i=0;i<code.n;i++)if((md.word>>i)&1)hl.add(i);
  let h='<table><tr><th></th>';
  for(let i=0;i<code.n;i++)h+='<th class="'+(hl.has(i)?'hl':'')+'">'+(i<r?'c'+(i+1):'d'+(i-r+1))+'</th>';
  h+='</tr>';
  for(let j=0;j<r;j++){h+='<tr><th>row '+(j+1)+'</th>';for(let i=0;i<code.n;i++){const v=(code.all[i]>>j)&1;const isD=i>=r;h+='<td class="'+(isD?'d ':'chk ')+(v?'on ':'')+(hl.has(i)?'hl':'')+'" data-i="'+(i-r)+'" data-j="'+j+'">'+v+'</td>';}h+='</tr>';}
  h+='<tr><th></th>'+code.all.map((c,i)=>'<td class="val" style="border:0;background:none">'+c+'</td>').join('')+'</tr></table>';
  $('#hmat').innerHTML=h;
  $('#hmat').querySelectorAll('td.d').forEach(td=>td.onclick=()=>{const i=+td.dataset.i,j=+td.dataset.j;W.cols[i]^=1<<j;sfx.click();saveCols();renderWork();});
  // verdict
  const d=md.d,ok=lv.d&&d>=lv.d;
  const t=Math.floor((d-1)/2);
  const dep=[...hl].map(i=>i<r?'c'+(i+1):'d'+(i-r+1));
  let v;if(d>=99)v='';else v='Distance '+d+(d>=2?': '+(d-1)+' errors detected, '+t+' corrected.':': no protection.');
  if(lv.d)v=(ok?'Solved. ':'')+v+(ok?'':'  Target '+lv.d+'.');
  $('#wverdict').textContent=v;$('#wverdict').style.color=ok?'#7bd88f':'#ffb454';
  if(ok&&!save.solved[W.lv]){save.solved[W.lv]=true;persist();sfx.ok();wLevels();}
  const sb=C.sphereBound(code.n,code.k,Math.max(d,1)),rate=code.k/code.n;
  const nxt=C.sphereBound(code.n,code.k,d+1);
  const rows=[['Code','('+code.n+','+code.k+'), rate '+rate.toFixed(3)],
   ['Why distance '+d,d<99?(d===1?'a column of H is zero: ':dep.length+' columns of H sum to zero: ')+dep.join(' + ')+' (highlighted)':'—'],
   ['Sphere-packing bound',(()=>{let D=1;while(C.sphereBound(code.n,code.k,D+2).fits&&D<code.n)D+=2;return 'distance at most '+D+(D+1<=code.n?' (or '+(D+1)+' with an overall parity bit)':'');})()],
   ['Perfect code?',sb.sum===sb.room?'Yes: every syndrome is a ≤'+sb.t+'-error pattern':'No ('+sb.sum+' of '+sb.room+' syndromes used)']];
  const p=0.02,bn=code.n<=20?C.pBit(code,p):NaN;
  rows.push(['Data-bit errors at p=2%',(code.k&&!isNaN(bn)?bn.toExponential(2):'—')+'  (uncoded 2.00e-2)']);
  $('#wstats').innerHTML=rows.map(r=>'<span>'+r[0]+'</span><b style="text-align:left">'+r[1]+'</b>').join('');
  // acts
  const a=$('#wacts');a.innerHTML='';
  const mk=(t,f)=>{const b=el('button','btn',t);b.onclick=f;a.appendChild(b);return b;};
  mk('Random columns',()=>{const mx=1<<r;W.cols=W.cols.map(()=>1+Math.floor(Math.random()*(mx-1)));saveCols();renderWork();});
  mk('Clear',()=>{W.cols=W.cols.map(()=>0);saveCols();renderWork();});
  if(W.lv<FREE)mk('Show a solution',()=>{W.cols=lv.sol.slice();saveCols();renderWork();});
  if(W.lv<FREE&&W.lv+1<=FREE)mk('Next level',()=>{W.lv++;wInit();renderWork();});
  mk('Send this code down the channel',()=>{save.custom={r,cols:W.cols.slice()};persist();chan.code='custom';showTab('chan');});
  if(code.n<=20&&code.k>=1&&d>=1)mk('Best-effort search',()=>{wSearch(lv);});
  // encoder demo
  const ed=$('#wenc');ed.innerHTML='<h3 style="margin:10px 0 2px;color:#8fe3f2;font:700 15px ui-monospace,monospace">Encoder</h3><p class="dim">Toggle message bits; the check bits are the XOR of the columns you chose.</p>';
  const row=el('div','row');W.msg=W.msg&&W.msg.length===code.k?W.msg:new Array(code.k).fill(0);
  W.msg.forEach((b,i)=>{const x=el('button','btn'+(b?' cur':''),String(b));x.style.minWidth='34px';x.onclick=()=>{W.msg[i]^=1;sfx.click();renderWork();};row.appendChild(x);});
  ed.appendChild(row);
  let m=0;W.msg.forEach((b,i)=>m|=b<<i);const w=C.encode(code,m);
  const cw=el('div','',' ');let s='<span class="dim">checks </span><code>';for(let j=0;j<r;j++)s+=(w>>j)&1;s+='</code> <span class="dim"> + data </span><code>'+W.msg.join('')+'</code> <span class="dim"> → codeword of weight '+C.pc(w)+'</span>';cw.innerHTML=s;ed.appendChild(cw);
}
function saveCols(){if(W.lv<FREE)save['cols'+W.lv]=W.cols.slice();else save.freecols=W.cols.slice();persist();}
// greedy/random-restart search for the player's size
function wSearch(lv){
  const r=lv.n-lv.k,k=lv.k;let best=null,bd=-1;const t0=performance.now();
  while(performance.now()-t0<400){const c=[];for(let i=0;i<k;i++)c.push(1+Math.floor(Math.random()*((1<<r)-1)));const code=C.make(r,c);const d=C.minDistance(code).d;if(d>bd){bd=d;best=c;}}
  W.cols=best;saveCols();renderWork();$('#wverdict').textContent+='  (random search, 0.4 s)';
}
// ================= CHANNEL =================
const chan={code:'h74',img:0,p:0.06,seed:1};
const IMGS=['Planet','Message','Face'];
function makeImage(kind){
  const W_=64,H=48,c=document.createElement('canvas');c.width=W_;c.height=H;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W_,H);g.fillStyle='#000';g.strokeStyle='#000';
  if(kind===0){g.beginPath();g.arc(30,26,14,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(36,20,10,0,7);g.fill();g.fillStyle='#000';g.lineWidth=3;g.beginPath();g.ellipse(30,26,26,6,-.4,0,7);g.stroke();g.fillStyle='#fff';g.fillRect(26,2,38,3);g.fillStyle='#000';
    for(let i=0;i<14;i++){g.fillRect((i*37)%62,(i*53)%46,1,1);}g.beginPath();g.arc(54,8,3,0,7);g.fill();}
  else if(kind===1){g.font='bold 14px monospace';g.textBaseline='top';g.fillText('HELLO',4,3);g.fillText('FROM',4,17);g.fillText('MARS',4,31);g.fillRect(52,6,6,30);g.fillRect(52,40,6,6);}
  else{g.lineWidth=3;g.beginPath();g.arc(32,24,20,0,7);g.stroke();g.beginPath();g.arc(24,18,3,0,7);g.fill();g.beginPath();g.arc(40,18,3,0,7);g.fill();g.beginPath();g.arc(32,28,10,.15*Math.PI,.85*Math.PI);g.stroke();g.fillRect(31,22,2,5);}
  const d=g.getImageData(0,0,W_,H).data,bits=new Uint8Array(W_*H);for(let i=0;i<bits.length;i++)bits[i]=d[i*4]<128?1:0;return {bits,w:W_,h:H};
}
const imgCache={};
function codeOf(id){const S=chanCodes();return S.find(c=>c.id===id)||S[0];}
let _cc=null;function chanCodes(){if(!_cc){const s=C.stdCodes();_cc=s.map((c,i)=>{c.id=['unc','r3','r5','p8','h74','e84','h1511','bch','golay'][i];return c;});}
  const out=_cc.slice();if(save.custom){const cu=C.make(save.custom.r,save.custom.cols,'Your code ('+(save.custom.r+save.custom.cols.length)+','+save.custom.cols.length+')');cu.id='custom';out.push(cu);}return out;}
function drawBits(id,bits,w,h,flags,k){const cv=$('#'+id);cv.width=w;cv.height=h;const g=cv.getContext('2d'),im=g.createImageData(w,h);
  for(let i=0;i<w*h;i++){let v=bits[i]?20:245,r=v,gg=v,b=v;if(flags&&flags[Math.floor(i/k)]){r=bits[i]?120:255;gg=bits[i]?80:210;b=bits[i]?0:120;}im.data[i*4]=r;im.data[i*4+1]=gg;im.data[i*4+2]=b;im.data[i*4+3]=255;}g.putImageData(im,0,0);}
function buildChanBar(){
  const b=$('#cbar');b.innerHTML='';
  const sel=el('select');chanCodes().forEach(c=>{sel.add(new Option(c.name+(c.id!=='unc'?'  [rate '+(c.k/c.n).toFixed(2)+', d='+C.minDistance(c).d+']':''),c.id));});sel.value=chan.code;sel.onchange=()=>{chan.code=sel.value;runChan();};
  const is=el('select');IMGS.forEach((n,i)=>is.add(new Option(n,i)));is.value=chan.img;is.onchange=()=>{chan.img=+is.value;runChan();};
  const pr=el('input');pr.type='range';pr.min=0;pr.max=0.3;pr.step=0.005;pr.value=chan.p;pr.style.width='180px';
  const pl=el('span','',''),upd=()=>pl.textContent=' flip probability '+(chan.p*100).toFixed(1)+'%';upd();
  pr.oninput=()=>{chan.p=+pr.value;upd();runChan(true);};
  const nb=el('button','btn','New noise');nb.onclick=()=>{chan.seed=Math.floor(Math.random()*1e9);sfx.ping();runChan();};
  b.append(el('span','dim','Code'),sel,el('span','dim','Image'),is,pr,pl,nb);
}
function runChan(){
  if(curTab!=='chan')return;if(!$('#cbar').children.length||[...$('#cbar select')[0].options].length!==chanCodes().length)buildChanBar();else $('#cbar select').value=chan.code;
  const code=codeOf(chan.code),im=chan.imgData=chan.imgData&&chan.imgIdx===chan.img?chan.imgData:makeImage(chan.img);chan.imgIdx=chan.img;
  const res=C.transmit(code,im.bits,chan.p,chan.seed);
  drawBits('im0',im.bits,im.w,im.h);
  // raw channel view: what you'd see with no code at the same p
  const raw=C.transmit(C.uncoded(),im.bits,chan.p,chan.seed+7);
  drawBits('im1',raw.out,im.w,im.h);
  drawBits('im2',res.out,im.w,im.h,res.flag,code.k);
  const pxErr=res.errs,rawErr=raw.errs,N=im.bits.length;
  $('#cap2').textContent='Decoded with '+code.name;
  const exp=code.n<=23?C.pBit(code,chan.p):NaN;
  const rows=[['Bits in the picture',N],['Bits sent over the channel',res.sent+'  ('+(res.sent/N).toFixed(2)+'× the cost)'],['Code rate',(code.k/code.n).toFixed(3)],
   ['Channel flips',res.chFlips+' of '+res.sent],['Wrong pixels, no code',rawErr+'  ('+(100*rawErr/N).toFixed(1)+'%)'],['Wrong pixels, with code',pxErr+'  ('+(100*pxErr/N).toFixed(1)+'%)'],
   ['Blocks wrong after decoding',res.bad+' of '+res.blocks],['Blocks flagged "resend"',res.detected+' (amber)'],['Predicted pixel error rate',isNaN(exp)?'—':(100*exp).toFixed(2)+'%']];
  $('#cstats').innerHTML=rows.map((r,i)=>'<span>'+r[0]+'</span><b class="'+(i===5?(pxErr<rawErr?'good':'bad'):'')+'">'+r[1]+'</b>').join('');
  $('#cnote').textContent=code.id==='unc'?'No protection: every flipped bit shows.':(code.id==='custom'?'This is the code you built in the Workshop.':'Sent bits include the check bits; picture pixels are packed '+code.k+' per block. Decoder corrects up to '+C.t(code)+' error'+(C.t(code)===1?'':'s')+' per block and flags blocks it knows are damaged.');
}
// ================= LIMIT =================
const LIM={on:{unc:1,r3:1,h74:1,golay:1,bch:1},mode:'bit',cache:{},hover:null};
const COL={unc:'#8394b8',r3:'#ff8a8a',r5:'#ff6bd6',p8:'#a0a0a0',h74:'#5ad1e6',e84:'#7bb8ff',h1511:'#b58cff',bch:'#7bd88f',golay:'#ffb454',custom:'#ffffff'};
function limCodes(){return chanCodes().filter(c=>c.n<=23);}
function drawLimit(){
  if(curTab!=='lim')return;
  const dv=$('#lcodes');if(!dv.children.length||dv.dataset.n!=String(limCodes().length)){dv.innerHTML='';dv.dataset.n=limCodes().length;limCodes().forEach(c=>{const l=el('label','chk');const i=el('input');i.type='checkbox';i.checked=!!LIM.on[c.id];i.onchange=()=>{LIM.on[c.id]=i.checked;drawLimit();};l.append(i,el('i','',''),document.createTextNode(c.name));l.children[1].style.background=COL[c.id];dv.appendChild(l);});
    document.querySelectorAll('input[name=lm]').forEach(r=>r.onchange=()=>{LIM.mode=r.value;drawLimit();});}
  const act=limCodes().filter(c=>LIM.on[c.id]);
  const need=act.filter(c=>c.n>=21);
  const go=()=>plot(act);
  if(need.length&&!need[0]._cache.bt){$('#lstats').innerHTML='<span>computing…</span><b></b>';setTimeout(()=>{act.forEach(c=>C.berTable(c));go();},30);}else go();
}
const PX={l:56,r:16,t:30,b:40};
function px(p){return PX.l+(Math.log10(p)-Math.log10(1e-3))/(Math.log10(0.4)-Math.log10(1e-3))*(640-PX.l-PX.r);}
function py(e){return PX.t+(0-Math.log10(Math.max(e,1e-9)))/9*(460-PX.t-PX.b);}
function pOfX(x){const f=(x-PX.l)/(640-PX.l-PX.r);return Math.pow(10,Math.log10(1e-3)+f*(Math.log10(0.4)-Math.log10(1e-3)));}
function ber(c,p){return LIM.mode==='bit'?C.pBit(c,p):C.pBlock(c,p);}
function plot(act){
  const cv=$('#plot'),g=cv.getContext('2d');g.clearRect(0,0,640,460);
  g.strokeStyle='#1a2747';g.lineWidth=1;g.fillStyle='#8394b8';g.font='11px system-ui';g.textAlign='right';
  for(let e=0;e<=9;e++){const y=py(Math.pow(10,-e));g.beginPath();g.moveTo(PX.l,y);g.lineTo(640-PX.r,y);g.stroke();g.fillText('1e-'+e,PX.l-6,y+4);}
  g.textAlign='center';[0.001,0.002,0.005,0.01,0.02,0.05,0.1,0.2,0.4].forEach(p=>{const x=px(p);g.beginPath();g.moveTo(x,PX.t);g.lineTo(x,460-PX.b);g.stroke();g.fillText((p*100)+'%',x,460-PX.b+14);});
  g.fillText('channel flip probability p',320,452);g.save();g.translate(12,230);g.rotate(-Math.PI/2);g.fillText(LIM.mode==='bit'?'data-bit error rate after decoding':'block error rate',0,0);g.restore();
  const ps=[];for(let i=0;i<=120;i++)ps.push(Math.pow(10,Math.log10(1e-3)+i/120*(Math.log10(0.4)-Math.log10(1e-3))));
  const lines=act.map(c=>({c,ys:ps.map(p=>ber(c,p))}));
  // uncoded reference
  g.setLineDash([3,4]);g.strokeStyle='#4a5a85';g.beginPath();ps.forEach((p,i)=>{const x=px(p),y=py(p);i?g.lineTo(x,y):g.moveTo(x,y);});g.stroke();g.setLineDash([]);
  lines.forEach(({c,ys})=>{g.strokeStyle=COL[c.id];g.lineWidth=2.2;g.beginPath();let st=false;ps.forEach((p,i)=>{const y=ys[i];if(y<1e-9){return;}const X=px(p),Y=py(y);st?g.lineTo(X,Y):g.moveTo(X,Y);st=true;});g.stroke();
    if(c.k>0&&c.id!=='unc'){const ps_=C.pShannon(c.k/c.n),x=px(Math.max(1e-3,Math.min(.4,ps_)));g.strokeStyle=COL[c.id];g.setLineDash([2,3]);g.lineWidth=1;g.beginPath();g.moveTo(x,PX.t-2);g.lineTo(x,PX.t+14);g.stroke();g.setLineDash([]);}});
  g.fillStyle='#8394b8';g.textAlign='left';g.fillText('Shannon limit for each rate ↓',PX.l+4,PX.t-14);
  // hover
  const rows=[];
  if(LIM.hover){const p=LIM.hover,x=px(p);g.strokeStyle='#ffffff55';g.lineWidth=1;g.beginPath();g.moveTo(x,PX.t);g.lineTo(x,460-PX.b);g.stroke();
    rows.push(['p',(p*100).toFixed(2)+'%']);lines.forEach(({c})=>{const e=ber(c,p);rows.push([c.name,e<1e-12?'≈0':e.toExponential(2)]);});rows.push(['uncoded',p.toExponential(2)]);
    lines.forEach(({c})=>{const e=ber(c,p);g.fillStyle=COL[c.id];if(e>1e-9){g.beginPath();g.arc(x,py(e),4,0,7);g.fill();}});}
  else{rows.push(['(hover the plot)','']);lines.forEach(({c})=>{if(c.id==='unc')return;
    // break-even p where coded BER = p
    let lo=1e-3,hi=0.4;if(ber(c,hi)<hi){rows.push([c.name+' (R='+(c.k/c.n).toFixed(2)+') helps at every p shown','Shannon '+(C.pShannon(c.k/c.n)*100).toFixed(1)+'%']);return;}
    for(let i=0;i<50;i++){const m=Math.sqrt(lo*hi);if(ber(c,m)<m)lo=m;else hi=m;}
    rows.push([c.name+' (R='+(c.k/c.n).toFixed(2)+') helps below p =',(lo*100).toFixed(1)+'%  · Shannon '+(C.pShannon(c.k/c.n)*100).toFixed(1)+'%']);});}
  $('#lstats').innerHTML=rows.map(r=>'<span>'+r[0]+'</span><b style="text-align:left">'+r[1]+'</b>').join('');
}
$('#plot').addEventListener('mousemove',e=>{const r=e.target.getBoundingClientRect(),x=(e.clientX-r.left)*640/r.width;if(x<PX.l||x>640-PX.r){LIM.hover=null;}else LIM.hover=pOfX(x);drawLimit();});
$('#plot').addEventListener('mouseleave',()=>{LIM.hover=null;drawLimit();});
$('#plot').addEventListener('touchmove',e=>{const t=e.touches[0],r=e.target.getBoundingClientRect();LIM.hover=pOfX((t.clientX-r.left)*640/r.width);drawLimit();e.preventDefault();},{passive:false});
// ================= LEARN =================
$('#learn').innerHTML=`<h2>What is going on</h2>
<p>A <b>binary linear code</b> is a set of bit strings, closed under XOR, picked so that any two differ in many places. The smallest number of 1s in any non-zero codeword is the <b>minimum distance</b> <code>d</code>. A code with distance d can <i>detect</i> any d−1 flipped bits and <i>correct</i> any ⌊(d−1)/2⌋.</p>
<h2>Parity-check matrix</h2>
<p>Write the code as the solutions of <code>H·w = 0</code> over GF(2). Each column of <code>H</code> belongs to one bit position. The product <code>H·w</code> is the XOR of the columns where w has a 1: the <b>syndrome</b>. A valid word has syndrome 0. If a single bit i was flipped, the syndrome equals column i, which names the culprit. That is Hamming’s whole idea, and the Venn diagram is the same thing drawn as sets: the three circles are the three rows of H, and region numbers are columns read in binary.</p>
<p>Distance d means <i>any d−1 columns of H are linearly independent</i>, and some d of them add to zero. In the Workshop the highlighted columns are that dependency. Designing a good code is picking columns that dodge each other’s sums.</p>
<h2>Bounds</h2>
<p>Each correctable error pattern needs its own syndrome, so Σ C(n,i) over i≤t must fit in 2<sup>n−k</sup> — the <b>sphere-packing bound</b>. Codes that meet it exactly are <b>perfect</b>: repetition codes of odd length, Hamming codes, and the Golay code (23,12) with d=7, which corrects all 1-, 2- and 3-bit errors and wastes nothing: 1+23+253+1771 = 2048 = 2<sup>11</sup>.</p>
<h2>Extended codes</h2>
<p>Add one overall parity bit to Hamming(7,4) and distance goes from 3 to 4. You still correct one error, but now a double error makes the circles complain while the overall parity stays even: <b>detected, not miscorrected</b>. Used with a resend request, that is how many memories and links work (SECDED). Used as a pure corrector, the extended code actually has the same error rate as the plain one — the extra bit buys knowledge, not correction.</p>
<h2>Shannon</h2>
<p>For a channel flipping each bit with probability p, capacity is <code>1 − H₂(p)</code> bits per use. Shannon (1948) showed that any rate below that can be sent with error rate as small as you like — by using long enough codes — and above it, it can’t. The dashed ticks in the Limit tab show where that wall is for each code’s rate. The gap between a code’s curve and its tick is the price of short blocks.</p>
<p class="dim">Decoders here are bounded-distance: they correct up to t errors and flag the rest. Every number in the Limit tab is exact (all 2<sup>n</sup> error patterns are enumerated), not simulated. The Channel tab is a seeded simulation. Made by Fennick, an AI.</p>`;
$('#learnbtn').onclick=()=>{const l=$('#learn'),m=$('main');const show=l.classList.contains('hide');l.classList.toggle('hide',!show);m.classList.toggle('hide',show);};
// ---------- start
wInit();newWord();showTab('venn');
window.__syn={V,W,chan,LIM,showTab,save};
window.addEventListener('resize',()=>{});
})();
