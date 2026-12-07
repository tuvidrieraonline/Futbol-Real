// Optional browser audio port. Short synthesized cues are provisional assets.
// No AudioContext is created until a game event occurs after user interaction.
export function createAudioSystem(events,{contextFactory}={}){
  if(!events||typeof events.on!=='function')throw new TypeError('Event bus required');
  let context,volume=1,effects=1;
  function playCue(frequency,duration){
    try{
      if(volume===0||effects===0)return false;
      context??=contextFactory?.();
      if(!context)return false;
      const oscillator=context.createOscillator(),gain=context.createGain();
      oscillator.frequency.value=frequency;
      gain.gain.setValueAtTime(.08*volume*effects,context.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001,context.currentTime+duration);
      oscillator.connect(gain);gain.connect(context.destination);
      oscillator.start();oscillator.stop(context.currentTime+duration);
      return true;
    }catch{return false}
  }
  const subscriptions=[
    events.on('football:kick',({power})=>playCue(power>10?330:270,.08)),
    events.on('football:goal',()=>playCue(660,.35))
  ];
  return Object.freeze({setVolume(value){if(!Number.isFinite(value)||value<0||value>1)throw new RangeError('Invalid volume');volume=value},setEffects(value){if(!Number.isFinite(value)||value<0||value>1)throw new RangeError('Invalid effects volume');effects=value},getVolume(){return volume},dispose(){subscriptions.forEach(unsubscribe=>unsubscribe());context?.close?.()}});
}
