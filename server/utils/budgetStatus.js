const WARNING_PERCENT = 80;

const computeBudgetStatus = (limitPaise, spentPaise) => {
  let status = 'ok';

  if (spentPaise > limitPaise) {
    status = 'exceeded';
  } else if (spentPaise === limitPaise) {
    status = 'limit_reached';
  } else if (spentPaise * 100 >= limitPaise * WARNING_PERCENT) {
    status = 'warning';
  }

  return {
    spentPaise,
    remainingPaise: limitPaise - spentPaise,
    percentUsed: Math.round((spentPaise / limitPaise) * 1000) / 10,
    status
  };
};

module.exports = {
  computeBudgetStatus,
  WARNING_PERCENT
};