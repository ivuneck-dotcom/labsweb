const fs = require('node:fs');
const ts = require('typescript');
const files = ['data','Icon','Sidebar','SearchBar','CategoryTabs','AddTripButton','Calendar','Destinations','App'];
const source = files.map(name => fs.readFileSync('src/' + name + '.jsx','utf8')).join('\n');
const result = ts.transpileModule(source, {
  fileName:'app.jsx', reportDiagnostics:true,
  compilerOptions:{target:ts.ScriptTarget.ES2020,jsx:ts.JsxEmit.React}
});
if (result.diagnostics.length) throw Error(result.diagnostics.map(d => d.messageText).join('\n'));
fs.writeFileSync('app.js',result.outputText);
