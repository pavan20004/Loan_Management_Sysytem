const fs = require('fs');
const path = require('path');

const entityDir = 'src/main/java/com/example/loan/entity';

fs.readdirSync(entityDir).forEach(file => {
    if (file.endsWith('.java')) {
        const filePath = path.join(entityDir, file);
        let content = fs.readFileSync(filePath, 'utf8');

        if (content.includes('@Data')) {
            content = content.replace('@Data', '@Getter\n@Setter');
            
            if (!content.includes('import lombok.Getter;')) {
                content = content.replace('import lombok.Data;', 'import lombok.Getter;\nimport lombok.Setter;');
            }
            
            fs.writeFileSync(filePath, content);
            console.log(`Updated ${file}`);
        }
    }
});
