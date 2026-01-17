export const calcProjectTotal = (expenses) => {
  return (expenses || []).reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
};

export const calcBalances = (participants, expenses) => {
  const balances = {};
  for (const p of participants || []) {
    balances[p.id] = 0;
  }

  for (const e of expenses || []) {
    const amount = Number(e.amount) || 0;
    const paidBy = e.paidByParticipantId;
    const split = Array.isArray(e.splitBetweenParticipantIds) ? e.splitBetweenParticipantIds : [];

    if (!amount || !paidBy || split.length === 0) continue;

    const share = amount / split.length;

    for (const pid of split) {
      if (balances[pid] === undefined) continue;
      balances[pid] -= share;
    }

    if (balances[paidBy] !== undefined) {
      balances[paidBy] += amount;
    }
  }

  return balances;
};
