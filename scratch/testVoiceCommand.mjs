// testVoiceCommand.mjs
// Mock minimal browser environment for speech synthesis
global.window = {
  speechSynthesis: {
    getVoices: () => [],
    cancel: () => console.log('[MockSpeech] cancel'),
    speak: (utterance) => console.log(`[MockSpeech] Speaking (${utterance.lang || 'en-US'}): ${utterance.text}`)
  }
};

import { handleVoiceCommand } from '../src/voiceCommand.js';

// Mock onCommand callback to capture dispatched commands
const onCommand = (cmd) => {
  console.log('Command dispatched:', cmd);
};

const testPhrases = [
  'What is the grid status?',
  'Open my passport',
  'Play suprabhatam',
  'I need emergency help',
  'What is the weather today?'
];

(async () => {
  for (const phrase of testPhrases) {
    console.log('\n--- Testing phrase:', phrase);
    await handleVoiceCommand(phrase, onCommand);
  }
})();
