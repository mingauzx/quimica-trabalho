// Experiências de aprendizagem: modelos ilustrativos, não dados experimentais.
const $ = (id) => document.getElementById(id);
const progress = $('progress');
window.addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = (max > 0 ? (scrollY / max * 100) : 0) + '%';
}, {passive:true});

const sections = [...document.querySelectorAll('main > [data-page]')];
const navigation = [...$('main-nav').querySelectorAll('a')];

const learningPath = ['explorar', 'cinética', 'equilibrio', 'ph', 'enem'];
const chapterLabels = new Map(navigation.map(link => [
  decodeURIComponent(link.hash.slice(1)), link.textContent.trim()
]));
chapterLabels.set('explorar', 'Conteúdos');

function chapterLink(id, forward) {
  const link = document.createElement('a');
  link.href = '#' + id;
  const label = chapterLabels.get(id);
  link.className = forward ? 'chapter-next' : 'chapter-previous';
  link.textContent = forward ? label + ' →' : '← ' + label;
  return link;
}

learningPath.slice(1).forEach((id, index) => {
  const section = $(id);
  const controls = document.createElement('nav');
  controls.className = 'chapter-nav';
  controls.setAttribute('aria-label', 'Navegação entre conteúdos');
  controls.append(chapterLink(learningPath[index], false));
  const next = learningPath[index + 2];
  if (next) controls.append(chapterLink(next, true));
  (section.querySelector(':scope > .shell') || section).append(controls);
});

function showPage() {
  let targetId = 'inicio';
  try {
    targetId = decodeURIComponent(location.hash.slice(1)) || targetId;
  } catch {
    // A malformed shared link falls back to the home page.
  }

  const target = $(targetId);
  const page = target?.closest('[data-page]')?.dataset.page || 'inicio';
  sections.forEach(section => { section.hidden = section.dataset.page !== page; });
  navigation.forEach(link => {
    if (decodeURIComponent(link.hash.slice(1)) === page) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  if (targetId === 'explorar' || (target && target.id !== page && target.closest('[data-page]'))) {
    target.scrollIntoView({ behavior: 'instant' });
  } else {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

window.addEventListener('hashchange', showPage);
showPage();

const particles = $('particles');
for (let i=0;i<31;i++) {
  const p=document.createElement('span'); p.className='particle';
  p.style.setProperty('--x', (6 + (i*37.71)%86)+'%');
  p.style.setProperty('--y', (12+(i*26.29)%72)+'%');
  p.style.setProperty('--dx', (Math.sin(i*2.3)*65).toFixed(0)+'px');
  p.style.setProperty('--dy', (Math.cos(i*1.4)*55).toFixed(0)+'px');
  p.style.setProperty('--delay',(-i*.43)+'s');
  particles.append(p);
}
function updateKinetics() {
  const temp = Number($('temperature').value);
  const surface = $('surface').checked;
  const catalyst = $('catalyst').checked;
  // Índice relativo escolhido apenas para exibir o efeito conceitual.
  const factor = (1 + (temp - 40)/85) * (surface?1.5:1) * (catalyst?1.65:1);
  const value = Math.max(.3, factor);
  $('temperature-value').textContent = `${temp} °C`;
  $('speed-value').textContent = `${value.toFixed(1).replace('.',',')}×`;
  $('speed-bar').style.width = Math.min(value/3.8*100,100)+'%';
  particles.querySelectorAll('.particle').forEach(p=>p.style.setProperty('--duration',Math.max(1.2,8/value)+'s'));
}
['temperature','surface','catalyst'].forEach(id=>$(id).addEventListener('input',updateKinetics));
updateKinetics();

const responses={
  normal:'No equilíbrio dinâmico, as reações direta e inversa ocorrem à mesma velocidade.',
  reagent:'Ao adicionar um reagente, o sistema tende a consumi-lo; isso pode favorecer a reação direta e a formação de C.',
  product:'Ao retirar o produto C, o sistema tende a repor a quantidade removida, favorecendo a reação direta.'
};
document.querySelectorAll('.perturb').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('.perturb').forEach(other=>other.classList.remove('active'));
  btn.classList.add('active');
  const current=btn.dataset.equilibrium;
  $('equilibrium-response').textContent=responses[current];
  $('product-symbol').classList.toggle('highlight',current!=='normal');
  $('reactant-symbol').classList.toggle('highlight',current==='reagent');
}));

function fmt(number){return number.toFixed(1).replace('.',',')}
function updatePH(value){
  let n=Math.min(14,Math.max(0,Number(value)));
  $('ph-slider').value=String(n);
  $('ph-value').textContent=fmt(n);
  $('poh-value').textContent=fmt(14-n);
  $('h-value').textContent=`1 × 10${toSuperscript(-n)}`;
  const acidic=n<7, basic=n>7;
  const kind=acidic?'Ácido':(basic?'Básico':'Neutro');
  const color=acidic?'#ffb08e':basic?'#9bb4ff':'#b7f0c3';
  $('ph-type').textContent=kind;
  $('ph-type').style.color=color;
  $('ph-value').style.color=color;
  $('ph-tip').textContent=acidic?'pH abaixo de 7: há maior concentração de H₃O⁺ do que de OH⁻ na solução.':basic?'pH acima de 7: a solução possui maior concentração de OH⁻ do que de H₃O⁺.':'pH 7 indica neutralidade a 25 °C: concentrações de H₃O⁺ e OH⁻ são iguais.';
}
function toSuperscript(n){return [...String(n)].map(c=>({'-':'⁻','.':'·','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'}[c]||c)).join('')}
$('ph-slider').addEventListener('input',e=>updatePH(e.target.value));
document.querySelectorAll('.substance').forEach(btn=>btn.addEventListener('click',()=>{
  updatePH(btn.dataset.ph);
  $('ph-slider').focus({preventScroll:true});
}));
updatePH(7);

document.querySelectorAll('.q-tab').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('.q-tab').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.question').forEach(q=>{q.hidden=btn.dataset.filter!=='all'&&q.dataset.category!==btn.dataset.filter});
}));

document.querySelectorAll('.question[data-answer]').forEach(question => {
  const options = question.querySelector('.exam-options');
  const feedback = question.querySelector('.exam-feedback');

  function checkAnswer() {
    const selected = options.querySelector('input:checked');
    if (!selected) return;

    const correct = selected.value === question.dataset.answer;
    options.dataset.result = correct ? 'correct' : 'incorrect';
    feedback.textContent = correct ? 'Resposta correta!' : 'Resposta incorreta. Tente outra alternativa.';
  }

  options.addEventListener('change', checkAnswer);
  window.addEventListener('pageshow', checkAnswer);
});
