const fs = require('fs');

const logPath = 'C:\\Users\\ManiKiranChegondi\\.gemini\\antigravity-ide\\brain\\19a56c68-da2e-4993-a67b-3d2f3e557a4f\\.system_generated\\logs\\transcript.jsonl';
const fileContent = fs.readFileSync(logPath, 'utf8');
const lines = fileContent.trim().split('\n');

for (const line of lines) {
    if (line.includes('"step_index":253')) {
        fs.writeFileSync('d:\\MY DATA\\Projects\\Working\\Darshnam_AI\\scratch\\raw_line_253.txt', line, 'utf8');
        console.log("Wrote raw line 253 to scratch/raw_line_253.txt");
        break;
    }
}
