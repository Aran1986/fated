const fs = require('fs');
const lines = fs.readFileSync('server.ts', 'utf8').split('\n');

const res = lines.slice(3416); // Extracting from `import path from "path";` and below
const originalContent = 'import express from "express";\n' + res.join('\n');

fs.writeFileSync('server.ts', originalContent);
console.log('Restored server.ts');
