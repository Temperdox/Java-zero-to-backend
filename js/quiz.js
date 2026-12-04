// End-of-module quiz with an explanation for every answer.
import { mod, save, quizScore, isRequired } from './store.js';
import { esc, announce } from './layout.js';

export function renderQuiz(container, { moduleId, questions, onSubmitted }) {
  const m = mod(moduleId);
  const required = isRequired('quiz', moduleId);
  const done = m.quiz && m.quiz.submitted;
  const uid = `q${moduleId}`;

  container.className = 'panel reveal';
  container.innerHTML = `
    <h2 id="${uid}-h">Module quiz ${required ? '<span class="badge badge-redo"><i class="fa-solid fa-rotate-left" aria-hidden="true"></i> Redo required</span>' : ''}</h2>
    <p>${questions.length} questions. Your first submission counts toward the module score (30 percent), and every answer comes with an explanation.</p>
    <form novalidate aria-labelledby="${uid}-h">
      ${questions.map((q, qi) => `
        <fieldset class="q" id="${uid}-${qi}">
          <legend>${qi + 1}. ${esc(q.q)}</legend>
          ${q.options.map((o, oi) => `
            <label class="opt" data-q="${qi}" data-o="${oi}">
              <input type="radio" name="${uid}-${qi}" value="${oi}">
              <span><span class="text">${esc(o.t)}</span><span class="why" hidden></span></span>
            </label>`).join('')}
        </fieldset>`).join('')}
      <p class="field error-text" role="alert" hidden></p>
      <div class="btn-row"><button type="submit" class="btn btn-primary"><i class="fa-solid fa-check" aria-hidden="true"></i> Submit answers</button></div>
    </form>
    <div class="quiz-result" role="status" aria-live="polite"></div>`;

  const form = container.querySelector('form');
  const error = form.querySelector('.error-text');

  function reveal(answers) {
    questions.forEach((q, qi) => {
      form.querySelectorAll(`input[name="${uid}-${qi}"]`).forEach((input) => {
        input.disabled = true;
        input.checked = Number(input.value) === answers[qi];
      });
      q.options.forEach((o, oi) => {
        const label = form.querySelector(`label[data-q="${qi}"][data-o="${oi}"]`);
        const why = label.querySelector('.why');
        const isAnswer = oi === q.answer;
        const chosen = oi === answers[qi];
        if (isAnswer) label.classList.add('correct');
        if (chosen && !isAnswer) label.classList.add('wrong');
        why.hidden = false;
        const verdict = isAnswer ? (chosen ? 'Your answer, correct.' : 'Correct answer.') : chosen ? 'Your answer.' : '';
        why.innerHTML = `${verdict ? `<span class="verdict">${verdict}</span> ` : ''}${esc(o.why)}`;
      });
    });
    form.querySelector('button[type="submit"]').hidden = true;
    const score = quizScore(m.quiz);
    container.querySelector('.quiz-result').innerHTML = `<p><strong>Quiz score: ${m.quiz.correct} of ${m.quiz.total} (${score} percent).</strong> Read the explanations above; they show why each option is right or not.</p>`;
  }

  if (done) {
    reveal(m.quiz.answers);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (m.quiz && m.quiz.submitted) return;
    const answers = questions.map((q, qi) => {
      const checked = form.querySelector(`input[name="${uid}-${qi}"]:checked`);
      return checked ? Number(checked.value) : null;
    });
    const missing = answers.findIndex((a) => a === null);
    if (missing >= 0) {
      error.hidden = false;
      error.textContent = `Please answer question ${missing + 1} before submitting.`;
      form.querySelector(`#${uid}-${missing} input`).focus();
      return;
    }
    error.hidden = true;
    const correct = answers.filter((a, i) => a === questions[i].answer).length;
    m.quiz = { submitted: true, answers, correct, total: questions.length, at: new Date().toISOString() };
    save();
    reveal(answers);
    announce(`Quiz submitted. ${correct} of ${questions.length} correct.`);
    onSubmitted && onSubmitted();
  });
}
