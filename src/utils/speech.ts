/**
 * Pronounce a given English word using the Web Speech API.
 * Uses a default clear en-US voice.
 */
export function pronounceWord(word: string): void {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    console.warn('Web Speech API is not supported in this browser.');
    return;
  }

  // Cancel any active speech first to prevent overlap
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(word);
  utterance.lang = 'en-US';
  utterance.rate = 0.9; // Slightly slower for better clarity
  
  // Try to find a premium or high-quality US English voice if available
  const voices = window.speechSynthesis.getVoices();
  const usVoice = voices.find(v => v.lang.startsWith('en-US') && v.name.includes('Natural')) ||
                  voices.find(v => v.lang.startsWith('en-US')) ||
                  voices.find(v => v.lang.startsWith('en'));
  
  if (usVoice) {
    utterance.voice = usVoice;
  }

  window.speechSynthesis.speak(utterance);
}
