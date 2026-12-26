var LEVELS=[
 {
  "name": "Say it three times",
  "n": 3,
  "k": 1,
  "d": 3,
  "brief": "One data bit, two check bits. Make a code that can correct any single flipped bit.",
  "sol": [
   3
  ]
 },
 {
  "name": "The parity bit",
  "n": 5,
  "k": 4,
  "d": 2,
  "brief": "One check bit for four data bits. It can’t fix an error, but it can notice one. Distance 2.",
  "sol": [
   1,
   1,
   1,
   1
  ]
 },
 {
  "name": "Hamming’s seven",
  "n": 7,
  "k": 4,
  "d": 3,
  "brief": "Three checks, four data bits. Give each data bit a different column from 1 to 7 — not the three already used by the checks. Correct any one error.",
  "sol": [
   3,
   5,
   6,
   7
  ]
 },
 {
  "name": "Shortened",
  "n": 6,
  "k": 3,
  "d": 3,
  "brief": "Three checks and three data bits — you have spare columns this time. Distance 3.",
  "sol": [
   3,
   5,
   6
  ]
 },
 {
  "name": "Catch two, fix one",
  "n": 8,
  "k": 4,
  "d": 4,
  "brief": "Add a fourth check. Now any single error is fixable and any double error is noticed. Distance 4.",
  "sol": [
   7,
   11,
   13,
   14
  ]
 },
 {
  "name": "Eleven in fifteen",
  "n": 15,
  "k": 11,
  "d": 3,
  "brief": "Four checks protect eleven data bits. Every non-trivial column must be used exactly once: a perfect code.",
  "sol": [
   3,
   5,
   6,
   7,
   9,
   10,
   11,
   12,
   13,
   14,
   15
  ]
 },
 {
  "name": "Wide parity",
  "n": 12,
  "k": 8,
  "d": 3,
  "brief": "Four checks for eight data bits. Distance 3 is easy; room enough to try for 4 if you like.",
  "sol": [
   3,
   5,
   6,
   7,
   9,
   10,
   11,
   12
  ]
 },
 {
  "name": "Ten and five",
  "n": 10,
  "k": 5,
  "d": 4,
  "brief": "Five checks, five data bits. No three columns of H may add up to zero. Distance 4.",
  "sol": [
   7,
   11,
   13,
   14,
   19
  ]
 },
 {
  "name": "Sixteen",
  "n": 16,
  "k": 11,
  "d": 4,
  "brief": "Five checks, eleven data bits, distance 4. Hint: if every column has an odd number of ones, no three can cancel.",
  "sol": [
   7,
   11,
   13,
   14,
   19,
   21,
   22,
   25,
   26,
   28,
   31
  ]
 },
 {
  "name": "BCH fifteen",
  "n": 15,
  "k": 7,
  "d": 5,
  "brief": "Eight checks, seven data bits. Correct any two errors. No four columns of H may sum to zero.",
  "sol": [
   209,
   115,
   230,
   29,
   58,
   116,
   232
  ]
 },
 {
  "name": "The Golay code",
  "n": 23,
  "k": 12,
  "d": 7,
  "brief": "Eleven checks, twelve data bits, correct any three errors and waste nothing: the only non-trivial perfect multi-error code. Very hard by hand; the cyclic polynomial x^11 + x^10 + x^6 + x^5 + x^4 + x^2 + 1 builds it.",
  "sol": [
   1141,
   1183,
   1355,
   1763,
   435,
   870,
   1740,
   493,
   986,
   1972,
   797,
   1594
  ]
 }
];
if(typeof module!=="undefined")module.exports=LEVELS;
