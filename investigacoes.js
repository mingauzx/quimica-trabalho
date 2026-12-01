// Modelos didáticos para os três estudos de caso.
const indicatorSamples = [
  { ph: 3, type: 'ácido', shade: 'Rosa', color: '#cb557d' },
  { ph: 7, type: 'neutro', shade: 'Violeta', color: '#a673bf' },
  { ph: 10, type: 'básico', shade: 'Azul-esverdeado', color: '#4aaca0' }
];

function displayCase(workshop) {
  const control = workshop.querySelector('input, select');
  const value = Number(control.value);
  const drawing = workshop.querySelector('.instrument-drawing');
  let title;
  let detail;

  switch (workshop.dataset.workshop) {
    case 'maca': {
      const count = value ** 3;
      const cells = Array.from({ length: value ** 2 }, () => document.createElement('i'));
      drawing.replaceChildren(...cells);
      drawing.style.setProperty('--cuts', value);
      title = count === 1 ? '1 cubo' : count + ' cubos';
      detail = (24 * value) + ' cm² de área total';
      break;
    }
    case 'gas':
      drawing.style.setProperty('--fill', (value * 22) + '%');
      title = value + ' bar';
      detail = value + '× a concentração de referência';
      break;
    case 'repolho': {
      const sample = indicatorSamples[value];
      drawing.style.setProperty('--indicator', sample.color);
      title = 'pH ' + sample.ph + ' · ' + sample.type;
      detail = sample.shade + ' · pOH ' + (14 - sample.ph);
      break;
    }
  }
  workshop.querySelector('output strong').textContent = title;
  workshop.querySelector('output span').textContent = detail;
}

document.querySelectorAll('[data-workshop]').forEach(workshop => {
  const control = workshop.querySelector('input, select');
  control.addEventListener('input', () => displayCase(workshop));
  displayCase(workshop);
});

document.querySelectorAll('.case-challenge').forEach(challenge => {
  const buttons = challenge.querySelectorAll('button[data-choice]');
  const feedback = challenge.querySelector('.prediction-result');
  buttons.forEach(button => button.addEventListener('click', () => {
    const correct = button.dataset.choice === challenge.dataset.key;
    buttons.forEach(option => {
      option.setAttribute('aria-pressed', String(option === button));
      delete option.dataset.outcome;
    });
    button.dataset.outcome = correct ? 'correct' : 'incorrect';
    feedback.textContent = correct ? 'Previsão correta.' : 'Tente outra previsão ou consulte a explicação.';
  }));
});
