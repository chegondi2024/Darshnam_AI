const fs = require('fs');
const path = require('path');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            results = results.concat(walk(file));
        } else {
            if (file.endsWith('.jsx')) results.push(file);
        }
    });
    return results;
}

const files = walk('src');

files.forEach(file => {
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    for (let i = 0; i < lines.length - 3; i++) {
        const l1 = lines[i].trim();
        const l2 = lines[i+1].trim();
        const l3 = lines[i+2].trim();
        const l4 = lines[i+3].trim();
        
        // Exact match for the duplicate pattern
        if (l1 === ');' && l2 === '};' && l3 === ');' && l4 === '};') {
            console.log(`FOUND DUPLICATE in ${file} at line ${i + 1}`);
        }
    }
});
