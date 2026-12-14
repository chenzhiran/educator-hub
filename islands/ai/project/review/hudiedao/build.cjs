const fs = require('fs');
const read = p=>fs.readFileSync(p,'utf8');
const html = read('src/page.html')
.replace('/*LICENSE*/',()=> '/* '+read('assets/three-license.txt')+' */')
.replace('/*THREE*/',()=>read('assets/three.min.js').replace(/^console.warn.*\n/,'!'))
.replace('/*ART*/',()=>fs.readFileSync('assets/courtyard.png').toString('base64'))
.replace('/*APP*/',()=> ['world','model','hands','skin','motion','explore','play'].map(p=>read('src/'+p+'.js')).join('\n'))
.replace(/@(left|right)Mesh@/g,(_,side)=>fs.readFileSync('assets/'+side+'.mesh').toString('base64'));
fs.writeFileSync('index.html',html);
