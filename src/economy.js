// Single-account ledger used by existing life actions. Amounts are integer pesos.
function amount(value){if(!Number.isSafeInteger(value)||value<=0)throw new RangeError('Invalid amount')}
export function spend(state,career,value){
  amount(value);
  if(state.money<value)return false;
  state.money-=value;
  career.expenses=(career.expenses||0)+value;
  return true;
}
export function earn(state,career,value){
  amount(value);
  state.money+=value;
  career.earnings=(career.earnings||0)+value;
}
