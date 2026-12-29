import en from './en.json' with {type:'json'};
import {link as asset} from './model.mjs';

export function locale(url) {
  const path = url.pathname.slice(asset().length);
  const english = path === 'en' || path.startsWith('en/');
  const tr = text => english ? en[text] ?? text : text;
  const link = (target='') => asset((english?'en/':'')+target);
  const alternate = asset(english?path.slice(3):'en/'+path);
  return {english,tr,link,alternate,asset,
    topicURL: topic => link('research/#'+topic.id),
    paperURL: paper => link('papers/'+paper.id+'/')};
}
