import fs from 'fs';
import path from 'path';
import translate from 'translate-google';

const dir = path.join(process.cwd(), 'src', 'locales');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));

const enPath = path.join(dir, 'en.json');
const enData = JSON.parse(fs.readFileSync(enPath, 'utf8'));

async function run() {
    for (const file of files) {
        if (file === 'en.json' || file === 'fa.json') continue; // keep my manual fa edits
        
        const lang = file.replace('.json', '');
        const filePath = path.join(dir, file);
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        
        let targetLang = lang;
        if (lang === 'zh') targetLang = 'zh-cn';
        
        // Find missing keys
        let missing = {};
        for (const [k, v] of Object.entries(enData)) {
            if (!data[k]) {
                missing[k] = v;
            }
        }
        
        if (Object.keys(missing).length > 0) {
            try {
                console.log(`Translating ${Object.keys(missing).length} keys for ${lang}...`);
                const res = await translate(missing, { from: 'en', to: targetLang });
                for (const [k, v] of Object.entries(res)) {
                    data[k] = v;
                }
                fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
                console.log(`Updated dictionary for ${file}`);
            } catch (err) {
                console.error(`Failed to translate for ${lang}:`, err);
            }
        }
    }
}
run();
