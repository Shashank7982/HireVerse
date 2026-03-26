const fs = require('fs');
const path = require('path');

function processDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDir(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.jsx')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      const lucideMatch = content.match(/import\s+{([^}]+)}\s+from\s+['"]lucide-react['"]/);
      if (lucideMatch) {
        let modified = false;
        
        const icons = lucideMatch[1]
          .split(',')
          .map(i => i.split(' as ')[0].trim())
          .filter(i => i && i !== 'type' && !i.startsWith('type '));
          
        for (const icon of icons) {
          const regex = new RegExp('<(' + icon + ')(\\s|>)', 'g');
          
          if (regex.test(content)) {
            content = content.replace(regex, (match, p1, p2) => {
              if (match.includes('suppressHydrationWarning')) return match;
              return '<' + p1 + ' suppressHydrationWarning' + p2;
            });
            content = content.replace(/suppressHydrationWarning suppressHydrationWarning/g, 'suppressHydrationWarning');
            modified = true;
          }
        }
        
        if (modified) {
          fs.writeFileSync(fullPath, content);
          console.log('Updated ' + fullPath);
        }
      }
    }
  }
}

processDir(path.join(__dirname, 'app'));
processDir(path.join(__dirname, 'components'));
