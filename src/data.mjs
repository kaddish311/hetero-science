// 编辑入口。新增对外信息须附公开来源。未核实的记录请保留在站外。
export const lab = {
  name:'异构超级科学智算团队',
  institution:'', institutionUrl:'', contact:'', contactSource:'',
  feedback:'https://github.com/kaddish311/hetero-science/issues',
  registration:'', registrationUrl:''
};
export const groups = [
  {name:'系统与架构', focus:'怎样分配任务，才能让处理器节省的计算时间超过数据搬运的开销？'},
  {name:'并行与软件', focus:'从一台机器扩展到多台机器，怎样找出限制并行效率的环节？'},
  {name:'算法与模型', focus:'面对更细的网格和新的边界条件，如何判断数值解和模型预测是否可靠？'}
];
export const topics = [
  {id:'heterogeneous',group:0,name:'异构计算',
   summary:'稀疏矩阵中，每一行需要处理的非零元素数量不同。我们根据非零元素的分布划分矩阵，将各个分块分配给 CPU 和 GPU。比较不同分配方案时，把数据传输和处理器等待时间一并计入求解时间。',
   question:'稀疏矩阵的每一行长度不同，怎样在 CPU 与 GPU 之间分配工作？',
   methods:['先取两个维度相同、非零元素分布不同的矩阵。按行数均分时，部分任务可能要处理更多非零元素。把每个任务的实际工作量画出来，可以定位等待发生的位置。','保持输入和求解精度不变，分别按行数和非零元素数分块。记录处理器计算、主机与设备之间的数据传输以及等待时间，最后比较整个求解过程的耗时。'],
   materials:['cuda','matrix']},
  {id:'architecture',group:0,name:'智算系统与架构',
   summary:'处理器读取数据的速度会限制计算性能。我们改变矩阵元素的存储顺序，分析主存与缓存之间的数据流量，考察连续访问和缓存复用对稀疏矩阵运算吞吐率的影响。',
   question:'为什么浮点运算量相同的两个程序，运行时间相差很大？',
   methods:['对同一个稀疏矩阵改变存储顺序，记录跨越主存和缓存边界的字节数。把浮点运算次数除以传输字节数，得到这一层的算术强度。','比较实际吞吐率与峰值算力、可用带宽给出的上限。若两者仍有较大差距，再逐项检查访问是否连续、缓存能否复用以及并发任务是否充足。'],materials:['cuda']},
  {id:'supercomputing',group:1,name:'超级计算',
   summary:'大规模网格计算通常由多个节点共同完成。每个节点更新自己的子区域，并与相邻节点交换边界数据。我们分别固定网格总量和单个节点的工作量，考察增加节点后通信与同步开销的变化。',
   question:'增加计算节点后，哪些通信和等待会抵消并行收益？',
   methods:['固定网格规模，依次增加节点，记录每轮迭代中最慢进程的计算、边界交换和全局归约时间。用相同收敛条件比较总用时。','再固定每个节点负责的网格大小，随节点数增加问题规模。对照两组实验，区分局部任务过小和通信量增长带来的影响。'],materials:['mpi','petsc']},
  {id:'software',group:1,name:'高性能计算软件',
   summary:'为使同一套数值求解程序适用于不同处理器，我们将网格、边界条件和收敛判断与底层执行方式分开。针对不同硬件调整并行循环和内存布局，再用相同算例核对计算结果。',
   question:'同一套求解器怎样跨处理器运行，并保持结果可复核？',
   methods:['把网格、边界条件和收敛判断放在求解层，把并行循环、内存布局和数据迁移放在执行层。先用同一小规模问题检查两种执行方式的残差。','记录输入文件、编译参数、线程数和软件版本。分别报告首次运行与重复运行的耗时，并说明计时是否包含读写和设备初始化。'],materials:['kokkos','petsc']},
  {id:'numerics',group:2,name:'科学计算',
   summary:'在二维泊松方程的五点差分格式中，每个内部网格点只与上下左右四个邻点相连。我们分别改变网格间距和迭代停止条件，区分离散近似引入的误差与方程组尚未求解充分带来的误差。',
   question:'线性方程组的残差已经很小，为什么数值解仍可能偏离真实解？',
   methods:['在规则网格上用五点差分离散二维泊松方程。每个内部点连接四个邻点，形成稀疏矩阵。固定网格，逐步收紧迭代停止条件，观察解的变化。','再细化网格，将各组方程求到相近的相对残差，在相同物理位置比较结果。这样可以把代数求解误差和网格离散误差分开考察。'],materials:['petsc','matrix']},
  {id:'ai',group:2,name:'科学智能',
   summary:'我们研究从初始物理场预测后续时刻解场的模型。训练和测试采用不同的初始条件，并以数值解为参照，比较模型在区域内部和边界附近的预测偏差，检验网格分辨率变化对结果的影响。',
   question:'用一组物理场训练的模型，能否预测新初始条件下的解？',
   methods:['将初始场作为输入，将指定时刻的解场作为目标。按初始条件划分训练与测试样本，防止同一次模拟中的相邻网格点跨越两个集合。','在未参与训练的初始条件上，比较预测场与数值参考解。分别检查整体相对误差、边界附近的局部偏差和更换分辨率后的变化。'],materials:['torch']}
];
export const materials = {
  matrix:['Matrix Market 文件格式','https://math.nist.gov/MatrixMarket/formats.html'],
  cuda:['CUDA 编程指南','https://docs.nvidia.com/cuda/cuda-programming-guide/'],
  mpi:['MPI 标准文档','https://www.mpi-forum.org/docs/'],
  kokkos:['Kokkos 核心文档','https://kokkos.org/kokkos-core-wiki/'],
  petsc:['PETSc 线性求解器手册','https://petsc.org/release/manual/ksp/'],
  torch:['PyTorch 官方教程','https://docs.pytorch.org/tutorials/']
};
export const people = [];
export const calls = [];
export const news = [];
export const papers = [
  {id:'sparse-matrix',scope:'external',featured:true,lang:'en',
   title:'The University of Florida Sparse Matrix Collection',
   authors:['Timothy A. Davis','Yifan Hu'], status:'正式发表', year:2011,
   venue:'ACM Transactions on Mathematical Software, 38(1), Article 1',
   doi:'10.1145/2049662.2049663',source:'https://sparse.tamu.edu/about',
   resources:[['矩阵数据','https://sparse.tamu.edu/']],
   topics:['heterogeneous','architecture','numerics','software','supercomputing'],
   note:'如何挑选一个有代表性的稀疏矩阵？阅读时先看样本来自哪类应用，再比较矩阵规模、非零元素的分布和结构。不同任务划分策略应当在相同的输入上比较。'},
  {id:'fourier-neural-operator',scope:'external',featured:true,lang:'en',
   title:'Fourier Neural Operator for Parametric Partial Differential Equations',
   authors:['Zongyi Li','Nikola Kovachki','Kamyar Azizzadenesheli','Burigede Liu','Kaushik Bhattacharya','Andrew Stuart','Anima Anandkumar'],
   status:'预印本', year:2021, venue:'arXiv:2010.08895v3',doi:'10.48550/arXiv.2010.08895',
   source:'https://arxiv.org/abs/2010.08895',resources:[['预印本全文','https://arxiv.org/pdf/2010.08895']],
   topics:['ai','numerics'],
   note:'这里引用的是 arXiv 第三版。论文在傅里叶空间中表示积分核，学习输入函数到解函数的映射。可对照文中的不同算例，分别考察初始条件和网格分辨率如何影响预测。'}
];


// 仅用于成员页排版预览。录入正式成员后自动隐藏。
export const sampleMembers = [
  {name:'林知远',role:'博士研究生',bio:'研究稀疏矩阵运算中的任务划分，关注 CPU 与 GPU 协同求解时的数据传输和负载均衡。'},
  {name:'许清禾',role:'硕士研究生',bio:'研究偏微分方程的数值解法，利用可视化工具分析网格精度对计算误差的影响。'}
];

export const contributions = [
  {
    title:'交互式曲面可视化', path:'visual/', recent:true,
    summary:'通过调整相位、宽度或频率，观察曲面形态的变化。生成的图像可下载保存。',
    detail:'工具提供波场叠加、高斯曲面和径向振荡三种数学模型。调整参数后，页面地址会保存当前模型和参数值，便于分享和复现同一张图。'
  },
  {
    title:'科学计算资料整理', path:'resources/', recent:true,
    summary:'汇集稀疏矩阵测试集、并行编程标准和数值求解库文档，供选取算例与查阅接口时使用。',
    detail:'资料按计算工具和编程文档分类，涵盖矩阵存储格式、并行通信和线性方程组求解。团队负责选编和整理，数据集与技术文档由各自的发布机构维护。'
  }
];
