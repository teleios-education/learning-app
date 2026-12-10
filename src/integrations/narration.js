import { readBrowserValue, writeBrowserValue } from './browser-storage.js';

export function createNarration() {
  const ifeRecording = new Audio('./IfeMath.m4a');
  ifeRecording.preload = 'none';
  const sounds = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  const voicePicker = document.querySelector('#narration-voice');
  const voiceKey = 'number-explorers:narration-voice';
  let voiceChoice = readBrowserValue(voiceKey) || '';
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

  function updateVoicePicker() {
    const options = englishVoices().map(voice => new Option(
      `${voice.name} (${voice.lang})`, voice.voiceURI,
    ));
    voicePicker.replaceChildren(new Option('Automatic', ''), ...options);
    if (options.some(option => option.value === voiceChoice)) voicePicker.value = voiceChoice;
  }

  function speak(text) {
    stop();
    if (!sounds) return;
    const voices = englishVoices();
    const voice = voices.find(option => option.voiceURI === voiceChoice) ?? voices[0];
    const speech = new SpeechSynthesisUtterance(text);
    if (voice) speech.voice = voice;
    speech.lang = voice?.lang || 'en-GB';
    speech.rate = 0.94;
    speechSynthesis.speak(speech);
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

  async function playClip(filename, fallbackText) {
    stop();
    const audio = new Audio(`./${filename}`);
    clipAudio = audio;
    try {
      await audio.play();
    } catch (error) {
      if (clipAudio === audio && error.name !== 'AbortError') speak(fallbackText);
    }
  }

  if (sounds) {
    document.querySelector('#voice-settings').hidden = false;
    updateVoicePicker();
    speechSynthesis.addEventListener('voiceschanged', updateVoicePicker);
    voicePicker.addEventListener('change', () => {
      voiceChoice = voicePicker.value;
      writeBrowserValue(voiceKey, voiceChoice);
    });
    document.querySelector('#preview-voice').addEventListener('click', () => {
      speak('Hello! I’m here to help you count. Let’s find three toys together.');
    });
  }

  function stop() {
    clipAudio?.pause();
    clipAudio = null;
    stopIfe();
    if (sounds) speechSynthesis.cancel();
  }

  return { available: sounds, speak, stop, updateVoicePicker, playClip, playRecording: playIfe };
}
