import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MENU_ROUTES, createMenuNavigation } from '../src/menu.js';

test('all twelve routes are registered; keyboard, click and controller adapter share navigation',()=>{
  assert.deepEqual(Object.keys(MENU_ROUTES),['continue','new','load','quick','training','solo','friends','online','settings','controls','profile','credits']);
  const selected=[],events={},doc={activeElement:null};
  const buttons=Object.keys(MENU_ROUTES).map(route=>({dataset:{menu:route},hidden:false,disabled:false,closest:()=>null,
    addEventListener(type,callback){this[type]=callback},focus(){doc.activeElement=this},click(){this.clickHandler()},clickHandler(){this['click-event']?.()}}));
  const root={ownerDocument:doc,querySelectorAll(selector){return selector==='[data-menu]'?buttons:buttons},addEventListener(type,callback){events[type]=callback}};
  let back=0;const nav=createMenuNavigation(root,{onSelect:route=>selected.push(route),onBack:()=>back++});
  nav.focusFirst();assert.equal(doc.activeElement.dataset.menu,'continue');
  nav.move(1);nav.activate();assert.deepEqual(selected,['new']);
  events.keydown({key:'ArrowUp',preventDefault(){}});assert.equal(doc.activeElement.dataset.menu,'continue');
  events.keydown({key:'Escape',preventDefault(){}});assert.equal(back,1);
  buttons[7].click();assert.equal(selected.at(-1),'online');
  buttons[7].hidden=true;assert.equal(nav.move(1),true);
});

test('visible menu markup maps one-to-one to implemented route contract',()=>{
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const actual=[...html.matchAll(/data-menu="([^"]+)"/g)].map(match=>match[1]);
  assert.deepEqual(actual,Object.keys(MENU_ROUTES));
  for(const id of ['menuBtn','phoneMenu','homeResume','menuResume','menuPanel','creatorForm','loadForm','settingsForm'])
    assert.match(html,new RegExp(`id="${id}"`));
});
