export type Lang = 'zh' | 'en';
export type Label = [string, string];
export const team:Label = ['异构超级科学智算团队', 'Heterogeneous Supercomputing and Scientific AI Group'];
// Keep the footer space empty until an approved registration is available.
export const registration: {number:Label; link:string} = {number:['',''],link:''};
export const repo = 'https://github.com/kaddish311/hetero-science';
export const href = (lang:Lang, path='') =>
  import.meta.env.BASE_URL.replace(/\/$/,'') + '/' + (lang==='en'?'en/':'') + path;
export const translate = (lang:Lang) => (label:Label) => label[lang==='en'?1:0];

export type Link = { path:string; label:Label; icon?:string };
export type Menu = Link & {children:Link[]};
const item=(path:string,zh:string,en:string,icon?:string):Link=>({path,label:[zh,en],icon});

export const groups = [
  {id:'systems', label:['系统与架构','Systems & Architecture'] as Label, topics:[
    item('research/heterogeneous/','异构计算','Heterogeneous Computing','heterogeneous'),
    item('research/architecture/','智算系统与架构','AI Systems & Architecture','architecture')
  ]},
  {id:'parallel', label:['并行与软件','Parallel Computing & Software'] as Label, topics:[
    item('research/supercomputing/','超级计算','Supercomputing','supercomputing'),
    item('research/software/','高性能计算软件','High-Performance Computing Software','software')
  ]},
  {id:'models', label:['算法与模型','Algorithms & Models'] as Label, topics:[
    item('research/numerics/','科学计算','Scientific Computing','numerics'),
    item('research/ai/','科学智能','AI for Science','ai')
  ]}
];

export const sections:Menu[] = [
  {...item('about/','团队概况','About'), children:[
    item('about/','团队简介','Overview'),
    item('people/','团队成员','People'),
    item('about/facilities/','科研平台','Facilities'),
    item('about/history/','发展历程','History')
  ]},
  {...item('#research','研究方向','Research'), children:
    groups.map(g=>({path:'#'+g.id,label:g.label}))},
  {...item('#outputs','科研成果','Research Outputs'), children:[
    item('results/','学术论文','Publications','papers'),
    item('results/projects/','科研项目','Projects','projects'),
    item('results/software/','科研软件','Software','package'),
    item('results/patents/','发明专利','Patents','patents'),
    item('results/awards/','荣誉奖项','Awards','awards')
  ]},
  {...item('news/','新闻动态','News'), children:[
    item('news/','团队新闻','Group News'),
    item('news/events/','学术活动','Events'),
    item('news/releases/','成果发布','Research Highlights')
  ]},
  {...item('resources/','学术资源','Resources'), children:[
    item('resources/','编程与软件文档','Programming & Software Guides'),
    item('resources/datasets/','数据集','Datasets'),
    item('visual/','科学可视化','Scientific Visualization')
  ]},
  {...item('connect/','加入与联系','Get Involved'), children:[
    item('connect/','招生信息','Admissions'),
    item('connect/jobs/','人才招聘','Open Positions'),
    item('connect/partners/','合作交流','Collaboration'),
    item('connect/contact/','联系我们','Contact')
  ]}
];
export const textMenus=sections.filter(s=>!s.path.startsWith('#'));
export const outputs=sections.find(s=>s.path==='#outputs')!;
export const home = item('','首页','Home');
export const topics=groups.flatMap(group=>group.topics);
export const pages:Link[]=[home,...sections.flatMap(s=>s.path==='#research'?topics:s.children)];
export function sectionOf(path:string) {
  return sections.find(s=>s.path===path || s.children.some(c=>c.path===path) ||
    (s.path==='#research'&&path.startsWith('research/')));
}
export const roles:Label[]=[
  ['团队负责人','Group Leaders'],['教师与研究人员','Faculty and Researchers'],
  ['博士研究生','Doctoral Students'],['硕士研究生','Master’s Students'],
  ['本科生','Undergraduate Students'],['毕业成员','Alumni']
];
