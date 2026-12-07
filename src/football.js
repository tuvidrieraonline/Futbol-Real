// Stable football domain interface; match.js owns the referee and actor rules.
import { createMatch, advanceMatch, recordGoal, passTarget, classifyRestart,
  beginPass, resolveOffside, cancelOffside, adjudicateContact, applyMatchRestart,
  isOffside } from './match.js';
export { createMatch, advanceMatch, recordGoal, passTarget, classifyRestart,
  beginPass, resolveOffside, cancelOffside, adjudicateContact, applyMatchRestart,
  isOffside };
