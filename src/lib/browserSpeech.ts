/**
 * Browser-native Arabic speech helper.
 * No MP3 files, external API, or audio-generation service are required.
 * The selected voice depends on voices installed by the learner's browser/OS.
 */
export function findArabicVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const arabicVoices = voices.filter((voice) => voice.lang.toLowerCase().startsWith('ar'))
  return arabicVoices.find((voice) => voice.lang.toLowerCase() === 'ar-sa')
    ?? arabicVoices.find((voice) => voice.lang.toLowerCase() === 'ar-eg')
    ?? arabicVoices[0]
    ?? null
}

export function makeArabicUtterance(
  text: string,
  voices: SpeechSynthesisVoice[],
  rate = 0.85,
  volume = 1,
): SpeechSynthesisUtterance {
  const utterance = new SpeechSynthesisUtterance(text)
  const voice = findArabicVoice(voices)
  utterance.lang = voice?.lang || 'ar-SA'
  if (voice) utterance.voice = voice
  utterance.rate = rate
  utterance.pitch = 1
  utterance.volume = volume
  return utterance
}

export function browserSpeechAvailable(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined'
}
