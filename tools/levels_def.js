const C=require('../core.js');
module.exports=[
 {name:'Say it three times',n:3,k:1,d:3,brief:'One data bit, two check bits. Make a code that can correct any single flipped bit.'},
 {name:'The parity bit',n:5,k:4,d:2,brief:'One check bit for four data bits. It can’t fix an error, but it can notice one. Distance 2.'},
 {name:'Hamming’s seven',n:7,k:4,d:3,brief:'Three checks, four data bits. Give each data bit a different column from 1 to 7 — not the three already used by the checks. Correct any one error.'},
 {name:'Shortened',n:6,k:3,d:3,brief:'Three checks and three data bits — you have spare columns this time. Distance 3.'},
 {name:'Catch two, fix one',n:8,k:4,d:4,brief:'Add a fourth check. Now any single error is fixable and any double error is noticed. Distance 4.'},
 {name:'Eleven in fifteen',n:15,k:11,d:3,brief:'Four checks protect eleven data bits. Every non-trivial column must be used exactly once: a perfect code.'},
 {name:'Wide parity',n:12,k:8,d:3,brief:'Four checks for eight data bits. Distance 3 is easy; room enough to try for 4 if you like.'},
 {name:'Ten and five',n:10,k:5,d:4,brief:'Five checks, five data bits. No three columns of H may add up to zero. Distance 4.'},
 {name:'Sixteen',n:16,k:11,d:4,brief:'Five checks, eleven data bits, distance 4. Hint: if every column has an odd number of ones, no three can cancel.'},
 {name:'BCH fifteen',n:15,k:7,d:5,brief:'Eight checks, seven data bits. Correct any two errors. No four columns of H may sum to zero.',ref:()=>C.cyclic(15,0x1D1)},
 {name:'The Golay code',n:23,k:12,d:7,brief:'Eleven checks, twelve data bits, correct any three errors and waste nothing: the only non-trivial perfect multi-error code. Very hard by hand; the cyclic polynomial x^11 + x^10 + x^6 + x^5 + x^4 + x^2 + 1 builds it.',ref:()=>C.cyclic(23,0xC75)}
];
