import { readBrowserValue, writeBrowserValue } from './browser-storage.js';
import { m01VoiceSamples } from '../curriculum/grade-1-maths/m01-narration.js';

export function createNarration(clips = {}) {
  const ifeRecording = new Audio('./IfeMath.m4a');
  ifeRecording.preload = 'none';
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

  function stopIfe() {
    ifeRecording.pause();
    if (ifeRecording.currentTime > 0) ifeRecording.currentTime = 0;
    const button = document.querySelector('#hear-ife');
    if (button) button.textContent = 'Hear it with Ife';
  }

  ifeRecording.addEventListener('ended', stopIfe);

  async function playIfe(button) {
    if (!ifeRecording.paused) return stopIfe();
    stop();
    button.textContent = 'Stop recording';
    try {
      await ifeRecording.play();
    } catch (error) {
      if (error.name !== 'AbortError' && button.isConnected) {
        button.textContent = 'Try recording again';
      }
    }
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
    stopIfe();
    if (sounds) speechSynthesis.cancel();
  }

  return { available: sounds || Object.keys(clips).length > 0, hasClip, speak, stop, playRecording: playIfe };
}
