const fs = require('fs');

const logPath = 'C:\\Users\\ManiKiranChegondi\\.gemini\\antigravity-ide\\brain\\19a56c68-da2e-4993-a67b-3d2f3e557a4f\\.system_generated\\logs\\transcript.jsonl';
const fileContent = fs.readFileSync(logPath, 'utf8');
const lines = fileContent.trim().split('\n');

// We want to find the tool calls of step 253, 249, 228 and extract their chunks cleanly
const targetSteps = [253, 249, 228];

let output = '';

for (const line of lines) {
    if (!line) continue;
    try {
        const obj = JSON.parse(line);
        if (targetSteps.includes(obj.step_index)) {
            output += `=========================================\n`;
            output += `STEP: ${obj.step_index}\n`;
            output += `=========================================\n`;
            if (obj.tool_calls) {
                for (const call of obj.tool_calls) {
                    output += `Tool Name: ${call.name}\n`;
                    if (call.args) {
                        const args = call.args;
                        output += `Description: ${args.Description || args.description || ''}\n\n`;
                        
                        let chunks = args.ReplacementChunks || args.replacementChunks;
                        if (typeof chunks === 'string') {
                            try {
                                chunks = JSON.parse(chunks);
                            } catch (e) {
                                output += `Failed to parse chunks string: ${e.message}\n`;
                            }
                        }
                        
                        if (Array.isArray(chunks)) {
                            chunks.forEach((chunk, idx) => {
                                output += `--- Chunk ${idx + 1} ---\n`;
                                output += `Lines: ${chunk.StartLine || chunk.startLine} -> ${chunk.EndLine || chunk.endLine}\n`;
                                output += `TargetContent:\n${chunk.TargetContent || chunk.targetContent}\n`;
                                output += `ReplacementContent:\n${chunk.ReplacementContent || chunk.replacementContent}\n`;
                                output += `-----------------------\n\n`;
                            });
                        } else {
                            output += `Chunks is not an array: ${typeof chunks}\n`;
                        }
                    }
                }
            }
            output += `\n\n`;
        }
    } catch (e) {
        // ignore malformed lines
    }
}

fs.writeFileSync('d:\\MY DATA\\Projects\\Working\\Darshnam_AI\\scratch\\chunks_output.txt', output, 'utf8');
console.log("Successfully wrote raw chunks to scratch/chunks_output.txt");
