// Modelos didáticos para os três estudos de caso.
const indicatorSamples = [
  { ph: 3, type: 'ácido', shade: 'Rosa', color: '#cb557d' },
  { ph: 7, type: 'neutro', shade: 'Violeta', color: '#a673bf' },
  { ph: 10, type: 'básico', shade: 'Azul-esverdeado', color: '#4aaca0' }
];

function svgPart(tag, attributes) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  return element;
}

// Projeção isométrica. A aresta de cada pedaço diminui na mesma proporção
// em que o número de divisões aumenta. O espaço entre eles serve à leitura.
function drawApple(container, divisions) {
  const side = 86 / divisions;
  const gap = 7;
  const total = 86 + (divisions - 1) * gap;
  const project = (x, y, z) => [
    210 + (x - y) * 0.94,
    235 + (x + y - 2 * total) * 0.43 - z
  ].join(',');
  const pieces = document.createDocumentFragment();
  for (let layer = 0; layer < divisions; layer++) {
    for (let row = 0; row < divisions; row++) {
      for (let column = 0; column < divisions; column++) {
        const x = column * (side + gap);
        const y = row * (side + gap);
        const z = layer * (side + gap);
        const vertex = (dx, dy, dz) => project(x + dx * side, y + dy * side, z + dz * side);
        const peak = vertex(0, 0, 1);
        const east = vertex(1, 0, 1);
        const west = vertex(0, 1, 1);
        const front = vertex(1, 1, 1);
        const bottom = vertex(1, 1, 0);
        const group = svgPart('g', { class: 'fruit-piece' });
        group.style.setProperty('--slide-x', (row - column) * gap * .94 + 'px');
        group.style.setProperty('--slide-y', (layer - (column + row) * .43) * gap + 'px');
        const faces = [
          [[west, front, bottom, vertex(0, 1, 0)], '#e2b679'],
          [[front, east, vertex(1, 0, 0), bottom], '#c59259'],
          [[peak, east, front, west], '#f8dfaa']
        ];
        faces.forEach(([points, fill]) => {
          group.append(svgPart('polygon', { points: points.join(' '), fill, stroke: '#937346', 'stroke-width': .8, 'stroke-linejoin': 'round' }));
        });
        group.append(svgPart('polygon', { points: [peak, east, front, west].join(' '), fill: 'url(#fruit-grain)' }));
        pieces.append(group);
      }
    }
  }
  container.replaceChildren(pieces);
}

function drawDissolvedGas(container, pressure) {
  const dots = document.createDocumentFragment();
  for (let i = 0; i < pressure * 8; i++) {
    const cell = (i * 13) % 32;
    const x = 128 + (cell % 5) * 19 + Math.sin(cell) * 3;
    const y = 131 + Math.floor(cell / 5) * 15 + Math.cos(cell) * 3;
    dots.append(svgPart('circle', { cx: x, cy: y, r: 2.8, fill: '#d7f2ee' }));
  }
  container.replaceChildren(dots);
}

function displayCase(workshop) {
  const control = workshop.querySelector('input, select');
  const value = Number(control.value);
  const scene = workshop.querySelector('.instrument-visual');
  let title;
  let detail;

  switch (workshop.dataset.workshop) {
    case 'maca': {
      const count = value ** 3;
      drawApple(scene.querySelector('.cube-pieces'), value);
      title = (24 * value) + ' cm²';
      detail = (count === 1 ? '1 cubo' : count + ' cubos') + ' · ' + value + '× a área inicial';
      break;
    }
    case 'gas':
      drawDissolvedGas(scene.querySelector('.dissolved-points'), value);
      title = value + '×';
      detail = 'Concentração relativa a ' + value + ' bar, com temperatura fixa';
      break;
    case 'repolho': {
      const sample = indicatorSamples[value];
      scene.querySelectorAll('[data-sample]').forEach(glass => {
        glass.classList.toggle('sample-selected', Number(glass.dataset.sample) === value);
      });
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
