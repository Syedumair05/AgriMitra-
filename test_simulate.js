const fs = require('fs');

async function test() {
  const window = {};
  global.window = window;
  global.document = {
    querySelectorAll: () => [],
    createElement: () => ({ style: {} }),
    body: { appendChild: () => {} }
  };
  global.$ = (s) => null;
  global.$$ = (s) => [];

  // load all scripts
  eval(fs.readFileSync('./js/language.js', 'utf8'));
  eval(fs.readFileSync('./js/data-engine.js', 'utf8'));
  eval(fs.readFileSync('./js/profit-calculator.js', 'utf8'));
  eval(fs.readFileSync('./js/entity-extractor.js', 'utf8'));

  try {
    const combinedText = "1000 kg tomatoes";
    const res = await EntityExtractor.extract(combinedText, "");
    console.log(res);
  } catch (e) {
    console.error("ERROR CAUGHT", e);
  }
}
test();
