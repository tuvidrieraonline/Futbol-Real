// Main-menu navigation and route metadata. Selection callbacks own game state.
export const MENU_ROUTES=Object.freeze({
  continue:{title:'Continuar carrera',kind:'save'},
  new:{title:'Nueva carrera',kind:'career'},
  load:{title:'Cargar partida',kind:'save'},
  quick:{title:'Partido rápido',kind:'play'},
  training:{title:'Entrenamiento libre',kind:'play'},
  solo:{title:'Carrera individual',kind:'career'},
  friends:{title:'Carrera con amigos',kind:'future',dependency:'Etapa 30 · carrera cooperativa con amigos'},
  online:{title:'Universo online',kind:'future',dependency:'Etapa 31 · universo persistente y servidor autoritativo'},
  settings:{title:'Configuración',kind:'settings'},
  controls:{title:'Controles',kind:'info'},
  profile:{title:'Perfil',kind:'info'},
  credits:{title:'Créditos',kind:'info'}
});

export function createMenuNavigation(root,{onSelect,onBack}={}){
  if(!root||typeof root.querySelectorAll!=='function')throw new TypeError('Menu root required');
  const buttons=[...root.querySelectorAll('[data-menu]')];
  for(const button of buttons){
    if(!MENU_ROUTES[button.dataset.menu])throw new RangeError(`Unknown menu route ${button.dataset.menu}`);
    button.addEventListener('click',()=>onSelect?.(button.dataset.menu));
  }
  function available(){
    return [...root.querySelectorAll('button,input,select')].filter(el=>
      !el.disabled && !el.hidden && !el.closest('[hidden]'));
  }
  function move(delta){
    const items=available();if(!items.length)return false;
    const current=items.indexOf(root.ownerDocument.activeElement);
    items[(current+delta+items.length)%items.length].focus();
    return true;
  }
  function activate(){
    const current=root.ownerDocument.activeElement;
    if(available().includes(current)){current.click();return true}
    const first=available()[0];if(first){first.click();return true}return false;
  }
  root.addEventListener('keydown',event=>{
    if(['ArrowDown','ArrowRight'].includes(event.key)){event.preventDefault();move(1)}
    else if(['ArrowUp','ArrowLeft'].includes(event.key)){event.preventDefault();move(-1)}
    else if(event.key==='Escape'){event.preventDefault();onBack?.()}
  });
  return Object.freeze({move,activate,back:()=>onBack?.(),focusFirst:()=>available()[0]?.focus()});
}
