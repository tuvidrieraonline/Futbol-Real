// Stage 01 protocol boundary only. No network service or multiplayer claim.
// A future authoritative server can validate commands before applying them.
export const COMMAND_VERSION=1;
const ACTIONS=new Set(['move','pass','shoot','tackle']);
export function validateCommand(command){
  if(!command||typeof command!=='object'||Array.isArray(command))throw new TypeError('Command must be an object');
  if(command.version!==COMMAND_VERSION)throw new RangeError('Unsupported command version');
  if(!Number.isSafeInteger(command.sequence)||command.sequence<0)throw new RangeError('Invalid sequence');
  if(typeof command.playerId!=='string'||!command.playerId.trim()||command.playerId.length>64)throw new RangeError('Invalid player ID');
  if(!ACTIONS.has(command.action))throw new RangeError('Unsupported action');
  return Object.freeze({version:COMMAND_VERSION,sequence:command.sequence,playerId:command.playerId,action:command.action});
}
