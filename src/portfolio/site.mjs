import {language,localized} from '../platform/preferences.mjs';
import {identity,mark,navigation,languageLink} from '../platform/identity.mjs';
import {portfolioSections} from './architecture.mjs';
import {productHome} from './home.mjs';
const url=new URL(location.href);let store;try{store=sessionStorage}catch{}
const lang=language(url.search,store);document.documentElement.lang=lang;
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
function link(text,path,cls){const a=el('a',text,cls);a.href=localized(path,url,lang);return a}
function shell(cfg){const {ui}=cfg.edition,header=el('header'),bar=el('div',null,'bar'),nav=navigation(cfg),btn=el('button',ui.menu,'menu'),sw=languageLink(cfg);sw.className='language';nav.id='site-nav';btn.setAttribute('aria-controls',nav.id);function menu(v){header.dataset.open=String(v);btn.setAttribute('aria-expanded',String(v))}menu(false);btn.onclick=()=>menu(header.dataset.open!=='true');nav.onclick=()=>menu(false);header.onkeydown=e=>{if(e.key==='Escape'&&header.dataset.open==='true'){menu(false);btn.focus()}};bar.append(mark(cfg),btn,nav,sw);header.append(bar);return header}
async function render(){
 const cfg=await identity(lang),{pages:{home},ui}=cfg.edition;
 document.title=home.label+' · RISKⁱ';const meta=el('meta');meta.name='description';meta.content=home.intro;document.head.append(meta);
 const header=shell(cfg),skip=el('a',ui.skip,'skip'),main=el('main');skip.href='#main';main.id='main';main.tabIndex=-1;
 const footer=el('footer'),foot=el('div',null,'bar');foot.append(mark(cfg),el('span',ui.footer),link(ui.repo,ui.repoUrl));footer.append(foot);
 document.body.replaceChildren(skip,header,main,footer);
 productHome(main,portfolioSections(home.sections),{el,link,lang,ui,media:cfg.media,intro:home.intro});
 const fragment=['#plant','#technology'].includes(url.hash)?'applications':url.hash.slice(1);
 if(fragment)document.getElementById(fragment)?.scrollIntoView();
}
if(url.searchParams.get('classic')==='1')location.replace(localized('classic.html'+url.hash,url,lang));else render().catch(err=>{console.error(err);document.querySelector('main').append(el('p',lang==='en'?'Portfolio could not be loaded.':'Portfolio konnte nicht geladen werden.'))});
