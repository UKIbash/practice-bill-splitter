export function settle({ people, expenses }) {
  if (people.length < 2) return { ok: false, error: 'Add at least two people.' };
  if (new Set(people).size !== people.length) return { ok: false, error: 'Each name must be different.' };

  const balance = new Map(people.map(p => [p, 0]));
  for (const { payer, paise } of expenses) {
    if (!balance.has(payer)) return { ok: false, error: `${payer} is not in the group.` };
    if (!Number.isSafeInteger(paise) || paise <= 0) return { ok: false, error: 'Enter an amount above zero.' };
    const share = Math.floor(paise / people.length);
    const leftover = paise % people.length;
    // The first people in the list each cover one leftover paisa, so nothing is lost.
    people.forEach((p, i) => balance.set(p, balance.get(p) - share - (i < leftover ? 1 : 0)));
    balance.set(payer, balance.get(payer) + paise);
  }

  const balances = people.map(name => ({ name, paise: balance.get(name) }));
  const owed = balances.filter(b => b.paise > 0).map(b => ({ ...b })).sort((a, b) => b.paise - a.paise);
  const owing = balances.filter(b => b.paise < 0).map(b => ({ name: b.name, paise: -b.paise })).sort((a, b) => b.paise - a.paise);
  const transfers = [];
  while (owed.length && owing.length) {
    const paise = Math.min(owed[0].paise, owing[0].paise);
    transfers.push({ from: owing[0].name, to: owed[0].name, paise });
    if (!(owed[0].paise -= paise)) owed.shift();
    if (!(owing[0].paise -= paise)) owing.shift();
  }
  return { ok: true, totalPaise: expenses.reduce((s, e) => s + e.paise, 0), balances, transfers };
}
