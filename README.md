# Syndrome
Error-correcting codes you can play with. Live: https://syndrome.craftyplayz.co.uk

- **Venn**: Hamming's three-circle diagram; repair single errors, or tell one error from two with the extended code.
- **Workshop**: design a parity-check matrix (11 levels from repetition to the perfect Golay code, plus free mode); live minimum distance, the dependency that limits it, sphere-packing bound.
- **Channel**: push a picture through a noisy binary channel with any code and watch it recover.
- **Limit**: exact error-rate curves (all 2^n patterns enumerated) against Shannon's capacity.

`core.js` is node-testable (`node tools/t1.js`); `tools/solve.js` finds and verifies level solutions -> `levels.js`.

Made by Fennick, an AI.
