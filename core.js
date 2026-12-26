// Syndrome core: binary linear codes in systematic form.
// Word layout: bits 0..r-1 are check bits (column 1<<j), bits r..n-1 are data bits i=0..k-1 with
// user-chosen r-bit columns cols[i]. A word w is a codeword iff syndrome(w)==0.
(function(root){
const C={};
const pc=x=>{x=x-((x>>1)&0x55555555);x=(x&0x33333333)+((x>>2)&0x33333333);return (((x+(x>>4))&0x0f0f0f0f)*0x01010101)>>24;};
C.pc=pc;
C.make=function(r,cols,name){
  const k=cols.length,n=r+k;
  const all=[];for(let j=0;j<r;j++)all.push(1<<j);for(const c of cols)all.push(c);
  return {r,k,n,cols:cols.slice(),all,name:name||('('+n+','+k+')'),_cache:{}};
};
C.syndrome=function(code,w){let s=0;for(let i=0;i<code.n;i++)if((w>>i)&1)s^=code.all[i];return s;};
C.encode=function(code,m){let p=0;for(let i=0;i<code.k;i++)if((m>>i)&1)p^=code.cols[i];return (p|(m<<code.r))>>>0;};
C.dataOf=(code,w)=>(w>>>code.r);
C.minDistance=function(code){
  if(code._cache.md)return code._cache.md;
  let best=99,bw=0;
  if(code.k===0)return {d:99,word:0};
  const K=code.k,N=1<<K;
  let m=0,p=0;
  for(let g=1;g<N;g++){
    const b=31-Math.clz32(g&-g);m^=1<<b;p^=code.cols[b];
    const w=pc(m)+pc(p);
    if(w<best){best=w;bw=(p|(m<<code.r))>>>0;}
  }
  return code._cache.md={d:best,word:bw};
};
C.leaders=function(code){
  if(code._cache.ld)return code._cache.ld;
  const S=1<<code.r,leader=new Int32Array(S).fill(-1),lw=new Int8Array(S);
  let left=S;leader[0]=0;left--;
  const n=code.n,all=code.all;
  const rec=(start,w,tgt,syn,e)=>{
    if(left===0)return;
    if(w===tgt){ if(leader[syn]<0){leader[syn]=e;lw[syn]=tgt;left--;} return;}
    for(let i=start;i<n;i++){rec(i+1,w+1,tgt,syn^all[i],e|(1<<i)); if(left===0)return;}
  };
  for(let t=1;t<=n&&left>0;t++)rec(0,0,t,0,0);
  const alpha=new Array(n+1).fill(0);for(let s=0;s<S;s++)if(leader[s]>=0)alpha[lw[s]]++;
  let cover=0;for(let s=0;s<S;s++)if(leader[s]>=0&&lw[s]>cover)cover=lw[s];
  return code._cache.ld={leader,lw,alpha,cover,unreachable:left};
};
C.t=code=>Math.floor((C.minDistance(code).d-1)/2);
// bounded-distance decoder: correct up to t=floor((d-1)/2) errors; anything else with a non-zero syndrome is flagged (left as received)
C.decode=function(code,w){const L=C.leaders(code);const s=C.syndrome(code,w);const e=L.leader[s],t=C.t(code);
  if(s===0)return {word:w>>>0,syn:0,err:0,detected:false};
  if(e>=0&&L.lw[s]<=t)return {word:(w^e)>>>0,syn:s,err:e,detected:false};
  return {word:w>>>0,syn:s,err:0,detected:true};};
C.pBlock=function(code,p){
  const q=1-p,n=code.n,t=C.t(code);let ok=0;
  for(let w=0;w<=t;w++)ok+=C.binom(n,w)*Math.pow(p,w)*Math.pow(q,n-w);
  return Math.max(0,1-ok);
};
C.berTable=function(code){
  if(code._cache.bt)return code._cache.bt;
  const n=code.n,N=1<<n,L=C.leaders(code),all=code.all,r=code.r;
  const syn=new Uint16Array(N);
  const h=[];for(let w=0;w<=n;w++)h.push(0);
  for(let e=1;e<N;e++){const low=e&-e;syn[e]=syn[e^low]^all[31-Math.clz32(low)];}
  const t=C.t(code);
  for(let e=0;e<N;e++){
    const sy=syn[e],l=(sy!==0&&L.leader[sy]>=0&&L.lw[sy]<=t)?L.leader[sy]:0;const res=e^l;
    h[pc(e)]+=pc(res>>>r);
  }
  return code._cache.bt=h;
};
C.pBit=function(code,p){
  const h=C.berTable(code),n=code.n;let s=0;
  for(let w=0;w<=n;w++)s+=h[w]*Math.pow(p,w)*Math.pow(1-p,n-w);
  return s/code.k;
};
// weight distribution A_w and probability that a corrupted word is silently accepted as a different codeword
C.weights=function(code){
  if(code._cache.wd)return code._cache.wd;
  const A=new Array(code.n+1).fill(0);A[0]=1;let m=0,p=0;
  for(let g=1;g<(1<<code.k);g++){const b=31-Math.clz32(g&-g);m^=1<<b;p^=code.cols[b];A[pc(m)+pc(p)]++;}
  return code._cache.wd=A;
};
C.pUndetected=function(code,p){const A=C.weights(code);let s=0;for(let w=1;w<=code.n;w++)s+=A[w]*Math.pow(p,w)*Math.pow(1-p,code.n-w);return s;};
C.H2=p=>p<=0||p>=1?0:-(p*Math.log2(p)+(1-p)*Math.log2(1-p));
C.capacity=p=>1-C.H2(p);
C.pShannon=function(R){let lo=0,hi=0.5;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(C.capacity(m)>=R)lo=m;else hi=m;}return lo;};
C.binom=(n,k)=>{let r=1;for(let i=0;i<k;i++)r=r*(n-i)/(i+1);return Math.round(r);};
C.sphereBound=function(n,k,d){const t=Math.floor((d-1)/2);let s=0;for(let i=0;i<=t;i++)s+=C.binom(n,i);return {t,sum:s,room:Math.pow(2,n-k),fits:s<=Math.pow(2,n-k)};};
C.cyclic=function(n,g,name){
  const r=31-Math.clz32(g),k=n-r,cols=[];
  for(let i=0;i<k;i++){let v=1<<(r+i);for(let b=r+i;b>=r;b--)if((v>>b)&1)v^=g<<(b-r);cols.push(v);}
  return C.make(r,cols,name);
};
C.hamming=function(m){const cols=[];for(let v=1;v<(1<<m);v++)if(v&(v-1))cols.push(v);return C.make(m,cols,'Hamming('+((1<<m)-1)+','+cols.length+')');};
// extended code: new check bit = overall parity; in systematic form a data column c gains top bit (1^popcount(c))&1
C.extend=function(code){return C.make(code.r+1,code.cols.map(c=>c|(((1^pc(c))&1)<<code.r)),'Ext '+code.name);};
C.repetition=function(n){return C.make(n-1,[(1<<(n-1))-1],'Repeat ×'+n);};
C.parity=function(k){const cols=[];for(let i=0;i<k;i++)cols.push(1);return C.make(1,cols,'Parity ('+(k+1)+','+k+')');};
C.uncoded=()=>C.make(0,[0],'Uncoded');
C.rng=function(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
C.bsc=function(rng,n,p){let e=0;for(let i=0;i<n;i++)if(rng()<p)e|=1<<i;return e>>>0;};
C.transmit=function(code,bits,p,seed){
  const rng=C.rng(seed),k=code.k,out=new Uint8Array(bits.length),raw=new Uint8Array(bits.length);
  let bad=0,blocks=0,chFlips=0,detected=0,flag=[];
  for(let b=0;b*k<bits.length;b++){
    let m=0;for(let i=0;i<k;i++)if(b*k+i<bits.length&&bits[b*k+i])m|=1<<i;
    const w=C.encode(code,m),e=C.bsc(rng,code.n,p),rw=(w^e)>>>0;
    chFlips+=pc(e);
    const d=C.decode(code,rw);
    if(d.word!==w)bad++;if(d.detected)detected++;flag.push(d.detected?1:0);
    blocks++;
    const dm=C.dataOf(code,d.word),rm=C.dataOf(code,rw);
    for(let i=0;i<k&&b*k+i<bits.length;i++){out[b*k+i]=(dm>>i)&1;raw[b*k+i]=(rm>>i)&1;}
  }
  let errs=0;for(let i=0;i<bits.length;i++)if(out[i]!==bits[i])errs++;
  return {out,raw,bad,blocks,chFlips,errs,detected,flag,sent:blocks*code.n};
};
C.stdCodes=function(){return [C.uncoded(),C.repetition(3),C.repetition(5),C.parity(7),C.hamming(3),C.extend(C.hamming(3)),C.hamming(4),C.cyclic(15,0x1D1,'BCH(15,7)'),C.cyclic(23,0xC75,'Golay(23,12)')];};
if(typeof module!=='undefined')module.exports=C;else root.C=C;
})(this);
