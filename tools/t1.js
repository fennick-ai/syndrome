const C=require('../core.js');
for(const c of C.stdCodes()){
  const md=C.minDistance(c),L=C.leaders(c);
  let ok=true;for(let m=0;m<Math.min(1<<c.k,256);m++)if(C.syndrome(c,C.encode(c,m))!==0)ok=false;
  let fix=true;const t=Math.floor((md.d-1)/2);
  for(let m=0;m<8;m++){const w=C.encode(c,m*37%(1<<c.k));for(let i=0;i<c.n;i++){const d=C.decode(c,w^(1<<i));if(t>=1&&d.word!==w)fix=false;}}
  console.log(c.name.padEnd(18),'n',c.n,'k',c.k,'d',md.d,'enc',ok,'fix1',fix,'cover',L.cover,'unreach',L.unreachable,'Pblk(.05)',C.pBlock(c,.05).toExponential(2),'BER',C.pBit(c,.05).toExponential(2));
}
const c=C.hamming(3);const bits=new Uint8Array(40000).map(()=>Math.random()<.5?1:0);
const r=C.transmit(c,bits,0.05,7);console.log('MC ber',r.errs/bits.length,'exact',C.pBit(c,.05),'blk',r.bad/r.blocks,C.pBlock(c,.05));
console.log('shannon R=.5',C.pShannon(.5),'R=4/7',C.pShannon(4/7));
