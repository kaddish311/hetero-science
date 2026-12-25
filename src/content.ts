export const name = '异构超级科学智算团队';
export const repo = 'https://github.com/kaddish311/hetero-science';
export const url = (path = '') => import.meta.env.BASE_URL.replace(/\/$/, '') + '/' + path;
export const about = '从异构处理器到并行算法，探索高性能计算与人工智能在科学计算中的交叉应用。';
export const topics = [
  {
    id:'heterogeneous', title:'异构计算', en:'Heterogeneous Computing',
    intro:'研究 CPU、GPU 等处理器之间的任务划分、数据传输与协同执行。',
    question:'怎样分配任务，才能让不同处理器少等一会儿？',
    detail:'以稀疏矩阵与向量相乘为例，有的行只有几个非零元素，有的行却有数千个。按行平均分配任务，容易让一部分线程很早结束，另一部分仍在忙碌。',
    methods:['按非零元素数量对矩阵分块，比较不同分块策略的负载差异。','把任务拆成批次，用异步传输让数据搬运和计算在时间上重叠。','把预处理、传输和同步都计入总耗时，判断加速是否值得。'],
    keys:['异构并行','任务调度','内存访问'], resource:'cuda'
  },
  {
    id:'supercomputing', title:'超级计算', en:'Supercomputing',
    intro:'面向大规模并行系统，探索跨节点通信、负载均衡与可扩展性。',
    question:'计算节点增加一倍，求解时间能缩短一半吗？',
    detail:'模拟热量在物体中的传递时，可以把网格划分到不同节点。每一步更新都要交换相邻区域的边界值。节点越多，每个节点的计算量越小，通信的占比却可能上升。',
    methods:['固定问题规模，记录增加节点后的求解时间，观察强扩展性。','让每个节点处理相同规模的网格，测量弱扩展性。','分开统计计算、通信和同步时间，定位扩展效率下降的位置。'],
    keys:['分布式计算','MPI','性能分析'], resource:'mpi'
  },
  {
    id:'numerics', title:'科学计算', en:'Scientific Computing',
    intro:'围绕稀疏矩阵和数值线性代数，研究大规模科学问题的求解方法。',
    question:'怎样用有限的内存求解大规模线性方程组？',
    detail:'将连续的物理场离散成网格后，每个点往往只与少数邻居相关。方程组的系数矩阵因此含有大量零元素。利用这种结构，可以大幅减少存储和运算。',
    methods:['只存储非零元素和位置索引，比较不同稀疏格式的空间开销。','依据矩阵的对称性和正定性选择迭代方法。','同时记录残差、迭代次数和总耗时，评估预条件技术。'],
    keys:['稀疏矩阵','数值分析','迭代求解'], resource:'sparse'
  },
  {
    id:'ai', title:'科学智能', en:'AI for Science',
    intro:'结合物理模型与机器学习，探索科学数据建模与快速预测。',
    question:'学习模型能否预测未见过的物理条件？',
    detail:'以不同初始温度下的热扩散为例，模型可以学习从初始状态到后续温度场的映射。判断模型是否可靠，还要考察新的边界条件和更长的预测时间。',
    methods:['按物理条件分组划分训练和测试数据，减少相邻样本造成的信息泄漏。','比较学习模型与数值解在不同空间尺度上的误差。','检查边界条件和守恒关系，分析长时间预测中的误差积累。'],
    keys:['科学机器学习','代理模型','物理约束'], resource:'pytorch'
  },
  {
    id:'software', title:'高性能计算软件', en:'High-performance Software',
    intro:'研究数学软件库、并行求解器的设计、性能可移植性与可复现测试。',
    question:'同一套求解程序，如何适应不同的硬件环境？',
    detail:'科学软件常常同时面向个人工作站、计算集群和加速器。把数学问题与底层算子分开描述，便于更换执行后端，也能让算法之间的比较更加公平。',
    methods:['为矩阵、向量和求解器定义清晰的接口。','使用同一组输入和误差容限验证不同后端。','记录编译选项、软件版本和硬件配置，建立可重复的性能测试。'],
    keys:['数学软件','并行求解器','性能可移植性'], resource:'petsc'
  },
  {
    id:'architecture', title:'智算系统与架构', en:'Computing Systems & Architecture',
    intro:'从访存特征和计算密度出发，探索专用架构与软硬件协同设计。',
    question:'一个计算内核的速度，受算力还是带宽限制？',
    detail:'两个浮点运算次数相近的内核，可能有截然不同的运行时间。数据能否在片上反复使用，以及内存访问是否连续，都会改变实际吞吐率。',
    methods:['统计运算次数和传输字节数，估算算术强度。','对照机器带宽和峰值算力，判断主要性能瓶颈。','调整分块尺寸与数据布局，用实测结果检验分析。'],
    keys:['计算架构','存储层次','性能建模'], resource:'kokkos'
  }
];

export const resources = [
  ['cuda','CUDA Programming Guide','NVIDIA','GPU 编程模型、线程组织与内存层次。','https://docs.nvidia.com/cuda/cuda-programming-guide/'],
  ['mpi','MPI Forum','MPI Forum','消息传递接口标准及历次版本的规范文档。','https://www.mpi-forum.org/docs/'],
  ['sparse','SuiteSparse Matrix Collection','Texas A&M University','按规模、来源和结构特征检索稀疏矩阵。','https://sparse.tamu.edu/'],
  ['pytorch','PyTorch','PyTorch Foundation','张量运算、自动微分与模型训练文档。','https://docs.pytorch.org/docs/stable/'],
  ['petsc','PETSc','Argonne National Laboratory','并行向量、矩阵、线性及非线性求解器手册。','https://petsc.org/release/'],
  ['kokkos','Kokkos','Kokkos','面向异构平台的 C++ 并行编程与数据布局指南。','https://kokkos.org/kokkos-core-wiki/']
];

export const figures = [
  ['波场叠加','Wave superposition','多组正弦波在同一张网格上叠加。波峰相遇时局部抬升，波峰和波谷相遇时部分抵消。','z = Σ Aᵢ sin(kᵢ · r + φᵢ)'],
  ['高斯曲面','Gaussian surface','把两个不同宽度的高斯函数相加。改变宽度可以观察尖峰如何变得平缓，两个峰又如何逐渐重叠。','z = Σ Aᵢ exp(−‖r − cᵢ‖² / 2σᵢ²)'],
  ['径向振荡','Radial oscillation','振幅随半径衰减，波峰与波谷围绕中心交替排列。增加频率后，相邻波峰间的距离变小。','z = cos(ωr) exp(−r² / 2)']
];
