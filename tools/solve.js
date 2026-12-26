// find parity-check columns achieving distance d for (n,k): choose k distinct r-bit columns, weight>=2, such that
// any d-1 columns of full H (unit vectors included) are independent. DFS with pruning via "sums of <=d-2 columns" set.
const C=require('../core.js');
function solve(n,k,d,maxNodes=3e6){
  const r=n-k;let nodes=0;
  const unit=[];for(let j=0;j<r;j++)unit.push(1<<j);
  // reachable set: all XORs of <= d-2 chosen columns (including units); a new col must not be in it
  const cand=[];for(let v=1;v<(1<<r);v++)cand.push(v);
  const chosen=[];
  function sumsUpTo(cols,t){const set=new Set([0]);let layer=new Set([0]);const all=cols;
    // sets by exact count to avoid reuse: approximate with combos (small)
    const res=new Set();const rec=(st,cnt,x)=>{res.add(x);if(cnt===t)return;for(let i=st;i<all.length;i++)rec(i+1,cnt+1,x^all[i]);};rec(0,0,0);return res;}
  function dfs(start){
    if(chosen.length===k)return true;
    if(++nodes>maxNodes)return false;
    const base=unit.concat(chosen);
    const S=sumsUpTo(base,d-2);
    for(let i=start;i<cand.length;i++){
      if(d>2&&cand.length-i<k-chosen.length)break;
      const v=cand[i];if(S.has(v))continue;
      chosen.push(v);if(dfs(d<=2?i:i+1))return true;chosen.pop();
    }
    return false;
  }
  return dfs(0)?chosen.slice():null;
}
module.exports=solve;
if(require.main===module){
  const L=require('./levels_def.js');const out=[];
  for(const lv of L){
    let c=null;if(lv.ref)c=lv.ref();
    let cols=c?c.cols:solve(lv.n,lv.k,lv.d);
    if(!cols){console.log('FAIL',lv.name);continue;}
    const code=C.make(lv.n-lv.k,cols);const md=C.minDistance(code);
    console.log(lv.name.padEnd(22),lv.n,lv.k,'target',lv.d,'got',md.d,cols.join(','));
    out.push(Object.assign({},lv,{ref:undefined,sol:cols}));
  }
  require('fs').writeFileSync(__dirname+'/../levels.js','var LEVELS='+JSON.stringify(out,null,1)+';\nif(typeof module!=="undefined")module.exports=LEVELS;\n');
}
