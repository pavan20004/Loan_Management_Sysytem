
const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
    fs.readdirSync(dir).forEach(f => {
        let dirPath = path.join(dir, f);
        let isDirectory = fs.statSync(dirPath).isDirectory();
        isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
    });
}

walkDir('frontend/src', (filePath) => {
    if (!filePath.endsWith('.jsx')) return;
    let content = fs.readFileSync(filePath, 'utf8');
    
    content = content.replace(/\([^\]*?)\/g, (match, p1) => {
        return '\' + p1.replace(/\?\{/g, '\\\$\\{') + '\';
    });
    
    content = content.replace(/>\?\{/g, '>?{');
    content = content.replace(/ \?\{/g, ' ?{');
    content = content.replace(/\(\?\)/g, '(?)');
    content = content.replace(/Up to \?([0-9\.]+)/g, 'Up to ?\');
    content = content.replace(/<h5>\?\{/g, '<h5>?{');
    content = content.replace(/- \?\{/g, '- ?{');
    
    fs.writeFileSync(filePath, content);
});

