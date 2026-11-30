import {en,shell} from './ui.mjs';
// Compatibility only; normal entry points render the platform without JavaScript.
if(new URLSearchParams(location.search).get('classic')==='1'){
  location.replace('./classic.html'+location.hash);
}else{
  document.querySelector('header').replaceChildren();shell();
  if(en)for(const e of document.querySelectorAll('[data-en]'))e.textContent=e.dataset.en;
}
