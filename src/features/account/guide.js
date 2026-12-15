export function mountGuide(narration, course, unitStatus) {
  const guide = document.querySelector('#guide');
  const picker = guide.querySelector('#guide-unit');
  const tips = guide.querySelector('#course-guide');
  const references = guide.querySelector('#guide-resources');
  guide.querySelector('#guide-course').textContent = `Grade ${course.grade} ${course.subject}`;
  guide.querySelector('#voice-note').textContent = course.narration
    ? 'Cedar and Marin are AI voices for Grade 1 Maths and Unit Reviews. Your browser reads any lines without recordings.'
    : 'This course uses your browser’s voice. Your choice here applies to Grade 1 Maths only.';
  const units = course.units.filter(unit => course.homeGuide?.[unit.id]?.length);
  guide.querySelector('.guide-practice').hidden = !units.length;
  for (const [index, unit] of course.units.entries()) {
    if (units.includes(unit)) picker.add(new Option(`Unit ${index + 1} · ${unit.title}`, unit.id));
  }
  function showTips() {
    tips.replaceChildren(...(course.homeGuide?.[picker.value] ?? []).map(text => {
      const paragraph = document.createElement('p');
      paragraph.textContent = text;
      return paragraph;
    }));
  }
  picker.addEventListener('change', showTips);
  references.hidden = !course.homeReferences?.length;
  for (const { label, url } of course.homeReferences ?? []) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.textContent = label;
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    item.append(link);
    references.querySelector('ul').append(item);
  }
  guide.addEventListener('close', narration.stop);
  document.querySelector('#grown').addEventListener('click', () => {
    narration.stop();
    picker.value = (units.find(unit => unitStatus(unit.id).active) ?? units[0])?.id ?? '';
    showTips();
    guide.showModal();
    guide.querySelector('.guide-body').scrollTop = 0;
  });
  const install = document.querySelector('#install');
  let installPrompt;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    install.hidden = false;
  });
  install.addEventListener('click', async () => {
    if (!installPrompt) return;
    const result = await installPrompt.prompt().catch(() => null);
    installPrompt = null;
    install.hidden = true;
    if (result?.outcome === 'accepted') guide.close();
  });
}
