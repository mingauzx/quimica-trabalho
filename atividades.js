(() => {
  const get = id => document.getElementById(id);
  const mystery = get('amostra-misteriosa');
  const samples = [
    { id: 'agua', ph: '7,0', shade: 'violeta', color: '#9d76ae', reason: 'A água pura é neutra a 25 °C.' },
    { id: 'base', ph: '8,3', shade: 'azulada', color: '#699ab6', reason: 'A solução de bicarbonato é levemente básica.' },
    { id: 'limao', ph: '2,3', shade: 'rosa', color: '#d97991', reason: 'O suco de limão é ácido.' }
  ];
  let order;
  let round;
  let examined;
  let solved;
  const next = get('next-sample');
  const indicator = get('indicator-test');
  const meter = get('meter-test');
  const choices = mystery.querySelectorAll('[data-guess]');

  function startGame() {
    order = [...samples];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    round = 0;
    openSample();
  }

  function openSample() {
    examined = new Set();
    solved = false;
    const letter = 'ABC'[round];
    get('case-counter').textContent = 'Amostra ' + (round + 1) + ' de 3';
    get('sample-letter').textContent = letter;
    get('meter-number').textContent = '—';
    get('lab-evidence').textContent = 'Frasco ' + letter + '. Escolha um teste para colher a primeira pista.';
    get('mystery-feedback').textContent = '';
    mystery.style.removeProperty('--strip');
    choices.forEach(button => { button.disabled = true; });
    indicator.disabled = false;
    meter.disabled = false;
    next.hidden = true;
  }

  function test(tool) {
    const sample = order[round];
    examined.add(tool);
    if (tool === 'indicator') {
      indicator.disabled = true;
      mystery.style.setProperty('--strip', sample.color);
    } else {
      meter.disabled = true;
      get('meter-number').textContent = sample.ph;
    }
    const clues = [];
    if (examined.has('indicator')) clues.push('O indicador ficou com uma tonalidade ' + sample.shade + '.');
    if (examined.has('meter')) clues.push('O medidor marcou pH ' + sample.ph + ' a 25 °C.');
    get('lab-evidence').textContent = clues.join(' ');
    choices.forEach(button => { button.disabled = false; });
  }

  indicator.addEventListener('click', () => test('indicator'));
  meter.addEventListener('click', () => test('meter'));
  choices.forEach(button => button.addEventListener('click', () => {
    if (solved || !examined.size) return;
    const sample = order[round];
    if (button.dataset.guess !== sample.id) {
      get('mystery-feedback').textContent = 'Essa identificação não combina com a pista. Lembre que o limão é ácido e o bicarbonato em água é básico.';
      return;
    }
    solved = true;
    const last = round === order.length - 1;
    get('mystery-feedback').textContent = 'Acertou! ' + sample.reason + (last ? ' Você identificou os três frascos.' : '');
    choices.forEach(option => { option.disabled = true; });
    indicator.disabled = true;
    meter.disabled = true;
    next.hidden = false;
    next.textContent = last ? 'Embaralhar e jogar de novo' : 'Próxima amostra →';
    next.focus({ preventScroll: true });
  }));
  next.addEventListener('click', () => {
    if (round === order.length - 1) startGame();
    else { round++; openSample(); }
    indicator.focus({ preventScroll: true });
  });
  startGame();

  // Ambos os marcadores devem mostrar o mesmo x, mesmo quando as curvas têm comprimentos diferentes.
  function chartCursor(chart, firstX, lastX) {
    const namespace = 'http://www.w3.org/2000/svg';
    const guide = document.createElementNS(namespace, 'line');
    guide.setAttribute('y1', '27');
    guide.setAttribute('y2', '143');
    guide.setAttribute('class', 'cursor-line');
    chart.append(guide);
    const marks = ['.chart-first', '.chart-second'].map((selector, index) => {
      const curve = chart.querySelector(selector);
      const dot = document.createElementNS(namespace, 'circle');
      dot.setAttribute('r', index ? '3.2' : '5');
      dot.setAttribute('class', 'cursor-dot cursor-' + index);
      chart.append(dot);
      return {curve, dot};
    });
    return function move(percentage) {
      const x = firstX + (lastX - firstX) * percentage / 100;
      guide.setAttribute('x1', x);
      guide.setAttribute('x2', x);
      marks.forEach(({curve, dot}) => {
        let low = 0;
        let high = curve.getTotalLength();
        for (let i = 0; i < 14; i++) {
          const mid = (low + high) / 2;
          if (curve.getPointAtLength(mid).x < x) low = mid;
          else high = mid;
        }
        const point = curve.getPointAtLength((low + high) / 2);
        dot.setAttribute('cx', x);
        dot.setAttribute('cy', point.y);
      });
    };
  }

  function wireGraph(slider, output, charts, message) {
    function update() {
      const value = Number(slider.value);
      charts.forEach(move => move(value));
      output.textContent = message(value);
      slider.setAttribute('aria-valuetext', value + '% do percurso. ' + output.textContent);
    }
    slider.addEventListener('input', update);
    update();
  }

  wireGraph(get('energy-position'), get('energy-reading'),
    [chartCursor(document.querySelector('.energy-chart svg'), 46, 308)], value => {
      if (value === 0) return 'Reagentes. Os dois caminhos partem do mesmo nível de energia.';
      if (value === 100) return 'Produtos. Os dois caminhos chegam ao mesmo nível final de energia.';
      if (value < 44) return 'Subida. A energia aumenta nos dois caminhos.';
      if (value < 54) return 'Perto do pico. Com catalisador, a barreira de energia é menor.';
      return 'Descida. Os dois caminhos se aproximam da energia dos produtos.';
    });
  wireGraph(get('equilibrium-time'), get('equilibrium-reading'),
    [...document.querySelectorAll('.atlas-graphs svg')].map(chart => chartCursor(chart, 40, 312)), value => {
      if (value === 0) return 'Início. Predominam os reagentes e a reação direta é mais rápida.';
      if (value < 65) return 'Transição. Os produtos se acumulam e as velocidades direta e inversa se aproximam.';
      return 'Equilíbrio. As velocidades se igualam. As concentrações ficam constantes, cada uma em seu próprio nível.';
    });

  let stage = 0;
  const rack = document.querySelector('.flask-rack');
  const dilutions = ['0,01', '0,001', '0,0001', '0,00001'];
  const flasks = dilutions.map((_, index) => {
    const flask = document.createElement('li');
    const select = document.createElement('button');
    select.type = 'button';
    select.innerHTML = '<i class="lab-flask" aria-hidden="true"></i><span>Frasco ' + (index + 1) + '</span>';
    select.style.setProperty('--strength', String(.88 - index * .21));
    select.addEventListener('click', () => inspect(index));
    flask.append(select);
    rack.append(flask);
    return select;
  });
  function inspect(index) {
    flasks.forEach((button, n) => button.setAttribute('aria-pressed', String(n === index)));
    const note = index ? ' A concentração caiu para 1/' + (10 ** index).toLocaleString('pt-BR') + ' da inicial.' : ' Esta é a solução inicial.';
    get('dilution-reading').textContent = 'Frasco ' + (index + 1) + ' · pH ≈ ' + (2 + index) + ' · [H₃O⁺] ≈ ' + dilutions[index] + ' mol/L.' + note;
  }
  function prepare() {
    flasks.forEach((button, n) => { button.disabled = n > stage; });
    get('dilute').disabled = stage === 3;
    get('reset-dilution').disabled = stage === 0;
    inspect(stage);
  }
  get('dilute').addEventListener('click', () => { if (stage < 3) { stage++; prepare(); } });
  get('reset-dilution').addEventListener('click', () => { stage = 0; prepare(); });
  prepare();
})();
