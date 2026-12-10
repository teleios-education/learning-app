export function mountGuide(narration, course) {
  const guide = document.querySelector('#guide');
  document.querySelector('#grade-one-guide').hidden = course.id !== 'grade-1-maths';
  if (course.homeGuide?.length) {
    const section = document.querySelector('#course-guide');
    const heading = document.createElement('h3');
    heading.textContent = 'Try it away from the screen';
    section.append(heading);
    for (const activity of course.homeGuide) {
      const paragraph = document.createElement('p');
      paragraph.textContent = activity;
      section.append(paragraph);
    }
    if (course.homeReferences?.length) {
      const references = document.createElement('ul');
      for (const { label, url } of course.homeReferences) {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.textContent = label;
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        item.append(link);
        references.append(item);
      }
      section.append(references);
    }
    section.hidden = false;
  }
  guide.addEventListener('close', narration.stop);
  document.querySelector('#grown').addEventListener('click', () => {
    narration.stop();
    if (narration.available) narration.updateVoicePicker();
    guide.showModal();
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
