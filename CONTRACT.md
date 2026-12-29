# Contract

`settle({ people, expenses })`

- `people`: list of unique names
- `expenses`: list of `{ what, payer, paise }`. `paise` is a positive whole number. Everyone shares each expense.

Returns `{ ok: true, totalPaise, balances: [{ name, paise }], transfers: [{ from, to, paise }] }`
or `{ ok: false, error }`. A positive balance means that person is owed money.
