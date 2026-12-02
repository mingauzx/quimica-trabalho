(() => {
  const desk = document.querySelector('.desk');
  const sampleButtons = desk.querySelectorAll('[data-open]');
  const trials = desk.querySelectorAll('[data-trial]');
  sampleButtons.forEach(button => {
    button.addEventListener('click', () => {
      sampleButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      trials.forEach(trial => { trial.hidden = trial.dataset.trial !== button.dataset.open; });
    });
  });

  const clock = document.getElementById('apple-time');
  const apple = desk.querySelector('.apple-study');
  function observeApple() {
    const minutes = Number(clock.value);
    apple.querySelector('.apple-half').style.setProperty('--warmth', minutes / 70);
    apple.querySelector('.cold').style.setProperty('--warmth', minutes / 245);
    document.getElementById('apple-clock').textContent = minutes + ' min';
    clock.setAttribute('aria-valuetext', minutes + ' minutos após o corte');
    const note = minutes === 0 ? 'As duas fatias acabaram de ser cortadas.' :
      minutes < 30 ? 'A fatia à temperatura ambiente começa a escurecer mais depressa.' :
      'As duas escurecem. O frio reduz a velocidade da reação, e a fatia refrigerada permanece mais clara.';
    document.getElementById('apple-result').textContent = note;
  }
  clock.addEventListener('input', observeApple);
  observeApple();

  const bottle = desk.querySelector('.soda-study');
  const foam = bottle.querySelector('.sparkles');
  for (let i = 0; i < 19; i++) {
    const bubble = document.createElement('i');
    bubble.style.setProperty('--x', (8 + i * 31 % 82) + '%');
    bubble.style.setProperty('--y', (4 + i * 23 % 85) + '%');
    bubble.style.setProperty('--delay', -i / 9 + 's');
    foam.append(bubble);
  }
  const uncork = document.getElementById('bottle-action');
  uncork.addEventListener('click', () => {
    const opened = bottle.classList.toggle('is-open');
    uncork.textContent = opened ? 'Testar com outra garrafa' : 'Abrir a garrafa';
    bottle.querySelector('.glass-label').textContent = opened ? 'Garrafa aberta' : 'Garrafa fechada';
    document.getElementById('bottle-result').textContent = opened ?
      'A pressão parcial de CO₂ caiu. Parte do gás dissolvido escapa em bolhas enquanto a bebida se aproxima de um novo equilíbrio.' :
      'Com a tampa fechada, o CO₂ dissolvido está em equilíbrio com o gás acima da bebida.';
  });

  const pigments = {
    agua: ['#a67abe', 'Extrato em água', 'Violeta. Em água pura, o extrato mostra a cor de referência para o meio neutro.'],
    vinagre: ['#de7592', 'Extrato em vinagre', 'Rosa. O ácido acético do vinagre deixa o meio ácido e altera a cor das antocianinas.'],
    bicarbonato: ['#669eaf', 'Extrato em bicarbonato', 'Azulado. O bicarbonato dissolvido torna o meio levemente básico e altera a cor das antocianinas.']
  };
  const pigment = desk.querySelector('.pigment-study');
  const liquids = desk.querySelectorAll('[data-liquid]');
  liquids.forEach(button => button.addEventListener('click', () => {
    const [color, label, observation] = pigments[button.dataset.liquid];
    pigment.style.setProperty('--pigment', color);
    pigment.querySelector('.glass-label').textContent = label;
    document.getElementById('pigment-result').textContent = observation;
    liquids.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  }));

  // Cada oficina tem sua própria referência durante a visita.
  document.querySelectorAll('[data-workshop]').forEach(workshop => {
    const controls = workshop.querySelector('.instrument-controls');
    const selector = controls.querySelector('input, select');
    const compare = document.createElement('div');
    compare.className = 'measurement';
    const pin = document.createElement('button');
    pin.type = 'button';
    pin.textContent = 'Guardar para comparar';
    const report = document.createElement('p');
    report.setAttribute('role', 'status');
    compare.append(pin, report);
    controls.append(compare);
    let saved = null;

    function showComparison() {
      if (saved === null) return;
      const current = Number(selector.value);
      const reference = 'Referência: ' + saved.label + '. ';
      if (current === saved.value) {
        report.textContent = reference + 'Mude a amostra ou o controle para comparar.';
        return;
      }
      const ratio = current / saved.value;
      switch (workshop.dataset.workshop) {
        case 'maca':
          report.textContent = reference + 'A área atual equivale a ' + percent(ratio) + ' da área guardada.';
          break;
        case 'gas':
          report.textContent = reference + 'A concentração atual equivale a ' + percent(ratio) + ' da concentração guardada.';
          break;
        case 'repolho': {
          const delta = indicatorSamples[current].ph - indicatorSamples[saved.value].ph;
          const factor = (10 ** Math.abs(delta)).toLocaleString('pt-BR');
          report.textContent = reference + 'A concentração de H₃O⁺ agora é ' + factor + ' vezes ' + (delta > 0 ? 'menor.' : 'maior.');
          break;
        }
      }
    }
    pin.addEventListener('click', () => {
      saved = { value: Number(selector.value), label: controls.querySelector('output strong').textContent };
      pin.textContent = 'Atualizar referência';
      showComparison();
    });
    selector.addEventListener('input', showComparison);
  });

  function percent(ratio) {
    return ratio.toLocaleString('pt-BR', {style: 'percent', maximumFractionDigits: 1});
  }
})();
