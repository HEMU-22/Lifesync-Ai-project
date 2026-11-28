const fs = require('fs');
const file = 'frontend-react/src/pages/Campus.jsx';
let content = fs.readFileSync(file, 'utf8');

const regex = /\s*\{\/\* Breadcrumb matching reference \*\/\}\s*<div className="text-xs font-semibold text-blue-600 flex items-center gap-1\.5">\s*<button onClick=\{onCancel\} className="hover:underline">Profile<\/button>\s*<ChevronRight size=\{12\} className="text-slate-400" \/>\s*<span className="text-slate-500">Edit Profile<\/span>\s*<\/div>/;

if (regex.test(content)) {
  content = content.replace(regex, '');
  fs.writeFileSync(file, content, 'utf8');
  console.log('Successfully removed inner duplicate breadcrumb!');
} else {
  console.log('Regex did not match');
}

