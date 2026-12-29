const rupees = p => (p / 100).toLocaleString('en-IN', { style: 'currency', currency: 'INR' });
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

export function start(settle) {
  const people = ['Asha', 'Ravi', 'Meera'];
  const expenses = [{ what: 'Dinner', payer: 'Asha', paise: 90000 }];
  const name = el('input', { id: 'name', required: true, maxLength: 30, autocomplete: 'off' });
  const what = el('input', { id: 'what', required: true, maxLength: 40, autocomplete: 'off' });
  const amount = el('input', { id: 'amount', type: 'number', min: '0.01', step: '0.01', required: true });
  const payer = el('select', { id: 'payer' });
  const message = el('p', { role: 'alert', className: 'error' });
  const peopleList = el('p');
  const expenseList = el('ul');
  const answer = el('section', { ariaLive: 'polite' });
  const label = (text, input) => el('label', { htmlFor: input.id }, text, input);

  // Try the change first; keep it only if the engine accepts it.
  const attempt = (nextPeople, nextExpenses) => {
    const r = settle({ people: nextPeople, expenses: nextExpenses });
    message.textContent = r.ok ? '' : r.error;
    if (!r.ok) return false;
    people.splice(0, people.length, ...nextPeople);
    expenses.splice(0, expenses.length, ...nextExpenses);
    draw(r);
    return true;
  };

  const personForm = el('form', {}, label('Name', name), el('button', {}, 'Add person'));
  personForm.onsubmit = e => { e.preventDefault(); if (attempt([...people, name.value.trim()], expenses)) personForm.reset(); };
  const expenseForm = el('form', {}, label('What for', what), label('Amount in ₹', amount), label('Paid by', payer), el('button', {}, 'Add expense'));
  expenseForm.onsubmit = e => {
    e.preventDefault();
    if (attempt(people, [...expenses, { what: what.value.trim(), payer: payer.value, paise: Math.round(amount.value * 100) }])) { what.value = ''; amount.value = ''; what.focus(); }
  };

  function draw(r) {
    const chosen = payer.value;
    payer.replaceChildren(...people.map(p => el('option', { value: p }, p)));
    if (people.includes(chosen)) payer.value = chosen;
    peopleList.textContent = people.join(', ');
    expenseList.replaceChildren(...expenses.map((x, i) => {
      const remove = el('button', { type: 'button', ariaLabel: `Remove ${x.what}` }, 'Remove');
      remove.onclick = () => attempt(people, expenses.filter((_, j) => j !== i));
      return el('li', {}, `${x.what}: ${x.payer} paid ${rupees(x.paise)} `, remove);
    }));
    answer.replaceChildren(el('h2', {}, 'Who pays whom'),
      r.transfers.length ? el('ol', {}, ...r.transfers.map(t => el('li', {}, `${t.from} pays ${t.to} `, el('strong', {}, rupees(t.paise))))) : el('p', {}, 'Everyone is settled.'),
      el('p', {}, `Total: ${rupees(r.totalPaise)}`));
  }

  document.getElementById('app').append(el('h1', {}, 'Bill splitter'), answer, message,
    el('h2', {}, 'People'), peopleList, personForm, el('h2', {}, 'Expenses'), expenseList, expenseForm);
  attempt(people, expenses);
}
