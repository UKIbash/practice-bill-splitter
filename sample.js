// Labelled sample, deleted at merge 2.
export const settle = () => ({ ok: true, totalPaise: 90000,
  balances: [{ name: 'Asha', paise: 60000 }, { name: 'Ravi', paise: -30000 }, { name: 'Meera', paise: -30000 }],
  transfers: [{ from: 'Ravi', to: 'Asha', paise: 30000 }, { from: 'Meera', to: 'Asha', paise: 30000 }] });
