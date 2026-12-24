import { readBrowserValue, writeBrowserValue } from './browser-storage.js';
import { m01VoiceSamples } from '../curriculum/grade-1-maths/m01-narration.js';

export function createNarration(clips = {}) {
  const sounds = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  const voicePicker = document.querySelector('#narration-voice');
  const voiceKey = 'number-explorers:narration-voice';
  const savedVoice = readBrowserValue(voiceKey);
  voicePicker.value = Object.hasOwn(m01VoiceSamples, savedVoice) ? savedVoice : 'cedar';
  let clipAudio = null;

  function voiceRank(voice) {
    const locale = voice.lang.toLowerCase().replace('_', '-');
    const quality = /natural|neural|premium|enhanced|wavenet|studio/i.test(voice.name) ? 100
      : /google|siri|shelley|sandy|ava|serena|kate|allison|susan/i.test(voice.name) ? 40 : 0;
    const accent = /^en-(ng|gb)$/.test(locale) ? 15 : 0;
    return quality + accent + (voice.localService ? 5 : 0);
  }

  function englishVoices() {
    return speechSynthesis.getVoices()
      .filter(voice => /^en(?:[-_]|$)/i.test(voice.lang))
      .sort((a, b) => voiceRank(b) - voiceRank(a));
  }

  function speakWithBrowser(text) {
    stop();
    if (!sounds) return;
    const voice = englishVoices()[0];
    const speech = new SpeechSynthesisUtterance(text);
    if (voice) speech.voice = voice;
    speech.lang = voice?.lang || 'en-GB';
    speech.rate = 0.94;
    speechSynthesis.speak(speech);
  }

  function hasClip(text) {
    return Object.hasOwn(clips, text);
  }

  function speak(text) {
    if (hasClip(text)) return playClip(clips[text], text);
    speakWithBrowser(text);
  }

  async function playClip(clips, fallbackText) {
    stop();
    const audio = new Audio(`./${clips[voicePicker.value]}`);
    clipAudio = audio;
    try {
      await audio.play();
    } catch (error) {
      if (clipAudio === audio && error.name !== 'AbortError' && fallbackText) speakWithBrowser(fallbackText);
    }
  }

  voicePicker.addEventListener('change', () => {
    stop();
    writeBrowserValue(voiceKey, voicePicker.value);
  });
  document.querySelector('#preview-voice').addEventListener('click', () => playClip(m01VoiceSamples));

  function stop() {
    clipAudio?.pause();
    clipAudio = null;
    if (sounds) speechSynthesis.cancel();
  }

  return { browserAvailable: sounds, available: sounds || Object.keys(clips).length > 0, hasClip, speak, stop };
}
