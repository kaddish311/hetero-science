// Section keys become public URL paths. Only publish confirmed public information.
type Item = {title:string, text:string, link?:string};
export const sections: {id:string, title:string, en:string, items:Item[]}[] = [
  {id:'people',title:'团队成员',en:'People',items:[]},
  {id:'publications',title:'科研成果',en:'Publications',items:[]},
  {id:'software',title:'科研软件',en:'Software',items:[]},
  {id:'news',title:'新闻动态',en:'News',items:[]},
  {id:'join',title:'招生招聘',en:'Join us',items:[]},
  {id:'contact',title:'联系我们',en:'Contact',items:[]}
];
export const published = sections.filter(s=>s.items.length);
