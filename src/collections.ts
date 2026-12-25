import {repo} from './content';
import type {Label} from './content';
type Action={url:string; label:Label};
export type Row={title:Label; text:Label; action?:Action};
type Article={intro:Label; rows:Row[]; terms?:Label};
// Team-specific records go here only when supplied for publication.
export const profiles:Record<string,Row[]>={
  'about/':[], 'people/':[], 'about/facilities/':[], 'about/history/':[],
  'results/':[], 'results/projects/':[], 'results/software/':[], 'results/patents/':[], 'results/awards/':[],
  'news/':[], 'news/events/':[], 'news/releases/':[],
  'connect/':[], 'connect/jobs/':[], 'connect/partners/':[], 'connect/contact/':[]
};
const go=(url:string,zh:string,en:string):Action=>({url,label:[zh,en]});
const row=(zh:string,en:string,a:string,b:string,action?:Action):Row=>({title:[zh,en],text:[a,b],action});
const data=go('resources/datasets/','查看稀疏矩阵数据集','Browse sparse matrix datasets');
const plot=go('visual/','探索交互曲面','Explore the surfaces');
const docs=go('resources/','阅读编程与软件文档','Browse programming guides');
const code=go(repo+'/tree/main/src','浏览网站源代码','Browse the source code');
const cuda=go('https://docs.nvidia.com/cuda/cuda-programming-guide/','CUDA 编程指南','CUDA Programming Guide');
const petsc=go('https://petsc.org/release/manual/ksp/','PETSc 线性求解器手册','PETSc linear solver manual');
const mpi=go('https://www.mpi-forum.org/docs/','MPI 标准文档','MPI standards');
const kokkos=go('https://kokkos.org/kokkos-core-wiki/','Kokkos 核心文档','Kokkos Core documentation');
const torch=go('https://docs.pytorch.org/tutorials/','PyTorch 官方教程','PyTorch tutorials');
const matrix=go('https://math.nist.gov/MatrixMarket/formats.html','矩阵文件格式说明','Matrix Market formats');
const fno=go('https://arxiv.org/abs/2010.08895','阅读原论文','Read the paper');
const collection=go('https://sparse.tamu.edu/','检索 SuiteSparse 矩阵集','Search the SuiteSparse collection');
const feedback=go(repo+'/issues','查看或提交公开问题','View or open a public issue');
const initial=go(repo+'/commit/58264d007db2ab7fc0eee6ca39bf2682a4452315','查看首版记录','View the first release');
const bilingual=go(repo+'/commit/8f5daa5d034e82cf1bb6eb26ed740d62b11a3755','查看双语版本记录','View the bilingual release');

export const articles:Record<string,Article>={
  'about/':{
    intro:['异构超级科学智算团队研究如何协调算法、软件和硬件，让大规模科学模拟在可接受的时间内给出可信的结果。',
      'How can algorithms, software and hardware work together to produce trustworthy numerical results as simulations grow? This question connects the research interests of the Heterogeneous Supercomputing and Scientific AI Group.'],
    rows:[
      row('从物理问题出发','Start with a physical problem',
        '对连续的物理场进行数值模拟时，可以用网格描述空间变化。网格越细，越能分辨局部细节，需要处理的未知数也越多。',
        'In simulations of continuous fields, a finer grid can resolve more spatial detail, but it also adds unknowns to the model.',go('research/numerics/','科学计算','Scientific computing')),
      row('把计算分给不同处理器','Distribute the work',
        '网格上的相邻关系决定了数据访问顺序。处理器之间怎样分工、数据放在哪里、何时交换边界值，会直接影响求解时间。',
        'Grid connectivity determines which data each update reads. The division of work, placement of data and timing of boundary exchanges all affect the time to solution.',go('#systems','系统与架构','Systems and architecture')),
      row('检验结果','Check the result',
        '比较两种算法时，先把输入、边界条件和精度要求对齐，再检查残差与误差。对学习模型，还要考察输入条件改变以后，预测是否依然可靠。',
        'Compare methods with the same inputs, boundary conditions and accuracy targets. Check residuals and errors separately. For a learned model, also test predictions under different input conditions.',go('#models','算法与模型','Algorithms and models'))
    ]},
  'people/':{intro:['',''],rows:[]},
  'about/facilities/':{
    intro:['科学可视化工具在浏览器中实时绘制曲面，可以调整参数并保存当前图像。',
      'The surface explorer renders mathematical functions in your browser. Adjust parameters and save the current view.'],
    terms:['可视化 曲面','visualization surfaces'],
    rows:[
      row('曲面实验','Surface explorer','用相位、宽度和频率分别控制三种曲面，保存当前视图用于比较。','Explore phase, width and frequency in three surface models. Save a snapshot of each configuration for comparison.',plot)
    ]},
  'about/history/':{
    intro:['网站建设记录','Website milestones'],
    rows:[
      row('2026.12.25','25 Dec 2026','中文首页与研究方向页面上线，科学可视化工具支持交互调节曲面参数。','The Chinese home page, research pages and interactive surface explorer went online.',initial),
      row('2026.12.25','25 Dec 2026','中英文站点改为独立页面，同一栏目可以直接切换语言。','Chinese and English sections gained separate addresses with direct links between translations.',bilingual),
      row('2026.12.26','26 Dec 2026','六个研究方向和五类科研成果在首页集中展示。','The home page brought together six research topics and five categories of research outputs.',go('#research','浏览研究方向','Explore research topics'))
    ]},
  'research/heterogeneous/':{
    intro:['处理器擅长的工作各不相同。异构计算研究怎样拆分任务、放置数据，让不同类型的处理器协同完成一次求解。','Heterogeneous computing divides a problem across different processors. Task boundaries and data placement determine how much of their combined capacity a solver can use.'],
    terms:['CPU GPU CUDA 负载均衡 数据传输','CPU GPU CUDA load balancing data transfer'],
    rows:[
      row('行数相同，工作量相同吗？','Do equal row counts mean equal work?',
        '稀疏矩阵与向量相乘时，一行的乘加次数取决于非零元素的数量。把许多长行分给同一组线程，其他线程就可能提前结束并等待。',
        'In a sparse matrix–vector product, the number of multiply-adds in a row depends on its nonzero count. A few long rows on one worker can leave its peers idle.',collection),
      row('数据搬运的代价','The cost of moving data',
        '连续求解时，可以让矩阵留在加速器上，只更新变化的向量。如果每一步都传回完整中间结果，传输可能占去大部分时间。',
        'For repeated solves, the matrix can remain on the accelerator while only changing vectors are updated. Copying every intermediate result back to the host may dominate the runtime.',cuda),
      row('怎样比较两种分工','Compare two schedules',
        '选取一张规则网格矩阵和一张行长差异较大的矩阵，分别按行数和非零元素数分块。记录最慢分块耗时，同时把预处理、传输和同步计入总时间。',
        'Take a regular grid matrix and a matrix with uneven row lengths. Partition each by row count and by nonzero count. Measure the slowest partition and include setup, transfer and synchronization in the total.',data)
    ]},
  'research/architecture/':{
    intro:['同样数量的浮点运算，在不同存储布局下可能需要完全不同的时间。智算系统与架构研究计算单元、缓存和内存之间的数据流动。','The same number of operations can take very different amounts of time depending on data layout. Systems research follows data through compute units, caches and memory.'],
    terms:['访存 带宽 缓存 Roofline 算术强度','Roofline bandwidth cache arithmetic intensity'],
    rows:[
      row('估计算术强度','Estimate arithmetic intensity','把浮点运算次数除以跨越某一级存储边界的字节数，得到算术强度。分析时要说明字节数来自主存、缓存还是设备之间的传输。','Divide floating-point operations by bytes crossing a particular memory boundary. State whether the byte count measures main memory traffic, cache traffic or transfers between devices.'),
      row('识别带宽限制','Identify a bandwidth limit','在简化的屋顶线模型中，性能上限取峰值算力与带宽乘以算术强度二者中的较小值。实测值离上限较远时，还要检查访问延迟和并行度。','The basic Roofline bound is the smaller of peak compute throughput and bandwidth times arithmetic intensity. If measured throughput falls well below it, inspect latency and available parallelism.',cuda),
      row('减少重复读取','Reuse neighboring values','网格更新时，相邻位置会用到相同的数据。尝试调整分块尺寸，让更多数据在缓存中复用，并比较每次更新需要从主存读取的字节数。','Neighboring grid updates share data. Vary the tile size and measure how many bytes each update reads from main memory as cache reuse changes.',kokkos)
    ]},
  'research/supercomputing/':{
    intro:['把模拟分布到更多计算节点后，每个节点承担的工作变少，节点之间的数据交换却可能变得更频繁。怎样判断增加节点是否值得？','More nodes can reduce the work per node while increasing the cost of exchanging data. Scaling experiments show when extra resources still shorten a simulation.'],
    terms:['MPI 强扩展 弱扩展 通信 并行','MPI strong weak scaling parallel communication'],
    rows:[
      row('相邻区域如何通信','Exchange boundary data','把一张二维网格切成若干子区域。更新边缘网格点之前，节点需要取得相邻区域的边界值。提前发起通信，可以在等待时先计算内部点。','Split a two-dimensional grid into subdomains. Before updating an edge, each node needs values from its neighbor. Posting exchanges early can leave time to update the interior while messages are in flight.',mpi),
      row('固定问题规模','Strong scaling','保持全局网格和收敛标准不变。如果单节点耗时为 T₁，使用 p 个节点耗时为 Tₚ，那么强扩展并行效率为 T₁ / (p × Tₚ)。','Keep the global grid and stopping criterion fixed. If one node takes T₁ and p nodes take Tₚ, strong scaling efficiency is T₁ / (p × Tₚ).'),
      row('固定每个节点的工作量','Weak scaling','让网格总量随节点数增长，保持每个节点的网格点数近似不变。分别记录每步耗时和所需迭代次数，判断变化来自通信还是收敛过程。','Grow the global grid in proportion to the node count. Track time per step and iteration count separately to distinguish communication overhead from changes in convergence.',data)
    ]},
  'research/software/':{
    intro:['高性能计算软件把数学问题、数据结构与执行方式连接起来。清晰的接口让同一组测试可以在不同处理器和求解器上重复运行。','High-performance software connects mathematical operators, data structures and execution strategies. Clear interfaces let the same test run on multiple processors and solvers.'],
    terms:['PETSc Kokkos 并行 求解器 性能可移植性','PETSc Kokkos solver portability benchmarks'],
    rows:[
      row('把算子与求解器分开','Separate operators from solvers','实现一次矩阵与向量相乘的接口后，迭代算法就可以调用它。规则网格也可以直接根据邻接关系计算，不必显式存下每个非零元素。','A solver can call a common interface for a matrix–vector product. On a regular grid the same operation can use neighbor indices directly, without storing each nonzero entry.',petsc),
      row('同一算法，不同后端','One algorithm, multiple backends','比较串行、共享内存与加速器实现时，固定输入和初始值。并行归约可能改变浮点加法顺序，应使用明确的误差容限核对结果。','Compare serial, shared-memory and accelerator implementations with identical inputs and initial values. Parallel reductions can reorder floating-point sums, so validate results with an explicit tolerance.',kokkos),
      row('让实验可以重跑','Make a run repeatable','保存输入文件、软件版本、编译参数与线程数。先核对残差，再统计多次运行的中位耗时，并注明是否包括数据读写。','Record input files, software versions, compiler flags and thread counts. Verify the residual first. Then report the median runtime and state whether it includes input and output.',docs)
    ]},
  'research/numerics/':{
    intro:['从微分方程得到数值解，需要选择网格、近似微分算子，再求解离散方程。每一步都会影响最终误差。','A numerical solution starts with a mesh, a discrete approximation to a differential operator and a solver for the resulting equations. Each stage affects accuracy.'],
    terms:['泊松方程 稀疏矩阵 有限差分 雅可比 线性代数','Poisson sparse matrix finite differences Jacobi linear algebra'],
    rows:[
      row('从网格到矩阵','From a grid to a matrix','在二维规则网格上用中心差分离散泊松方程，每个内部点最多只关联自身和四个邻点，因此矩阵每行最多有五个非零元素。','With centered differences for the Poisson equation on a regular two-dimensional grid, each interior point couples to itself and at most four neighbors. The resulting matrix has at most five nonzeros per row.',data),
      row('怎样判断迭代收敛','Measure convergence','相对残差 ‖b − Au‖₂ / ‖b‖₂ 衡量当前解满足离散方程的程度。它很小时，离散方程可能已解得足够精确，但网格仍可能太粗。','The relative residual ‖b − Au‖₂ / ‖b‖₂ measures how closely the current solution satisfies the discrete system. A small value can still coexist with a large discretization error on a coarse grid.',petsc),
      row('区分两种误差','Distinguish two errors','先固定网格增加迭代次数，观察求解误差的影响。再将各网格求解到相近的残差水平，比较相同物理位置的数值解，检查网格是否足够细。','First increase the iteration count on one mesh to isolate solver error. Then solve on different meshes to similar residuals and compare solutions at matching physical locations to examine grid resolution.')
    ]},
  'research/ai/':{
    intro:['科学智能研究如何从数据中学习物理场的演化规律，并检验模型在新条件下的预测能力。','Scientific machine learning studies how physical fields evolve and how well a model predicts their behavior under new conditions.'],
    terms:['AI 机器学习 神经算子 物理约束 模型 泛化','AI machine learning neural operator generalization physics'],
    rows:[
      row('定义预测目标','Define the prediction task','把初始状态作为输入，预测同一网格上稍后时刻的物理场。生成样本时同时保存边界条件、网格间距和时间步长。','Use an initial state to predict a field at a later time on the same grid. Record boundary conditions, grid spacing and time step with each sample.'),
      row('隔离测试条件','Hold out physical conditions','按初始条件划分样本，留出一组专门用于测试。同一次模拟中的相邻网格点高度相关，随机拆开它们容易高估泛化能力。','Reserve a set of initial conditions for testing. Neighboring samples from one simulation are correlated, so randomly splitting individual points can overstate generalization.',torch),
      row('用方程检验预测','Check predictions against the equation','除了预测误差，还可以把预测值代回离散方程，绘制残差的空间分布。区域内部和边界附近的误差值得分别检查。','In addition to prediction error, substitute predictions back into the discrete equations and map the residual. Inspect interior errors separately from those near the boundary.',fno)
    ]},
  'results/':{
    intro:['相关文献选读。以下论文来自外部研究者，分别介绍稀疏矩阵基准与偏微分方程的学习方法。','Selected reading from other research groups on sparse matrix benchmarks and learning solution operators for partial differential equations.'],
    terms:['学术论文 参考文献 稀疏矩阵 神经算子','papers bibliography sparse neural operator'],
    rows:[
      row('稀疏矩阵基准','The University of Florida Sparse Matrix Collection','Davis 与 Hu 在 2011 年介绍了这一矩阵集合。阅读时可以比较矩阵的来源、规模和稀疏结构，思考怎样选择能代表实际应用的测试样本。','Davis and Hu introduced this collection in 2011. Compare the origins, sizes and sparsity patterns of its matrices when choosing representative benchmarks.',go('https://sparse.tamu.edu/about','查看文献与引用信息','View the publication and citation')),
      row('傅里叶神经算子','Fourier Neural Operator for Parametric Partial Differential Equations','Li 等人研究如何学习从输入函数到方程解的映射。可以对照文中的实验设置，考察训练网格与测试网格分辨率不同时如何评估误差。','Li and colleagues study mappings from input functions to solutions. Look at how their experiments measure prediction error when training and test grids have different resolutions.',fno)
    ]},
  'results/projects/':{intro:['',''],rows:[]},
  'results/software/':{intro:['',''],rows:[]},
  'results/patents/':{
    intro:['外部资源 · 公开专利文献检索','External resource · Public patent search'],
    terms:['专利 文献 检索 WIPO','patent search WIPO'],
    rows:[
      row('世界知识产权组织','World Intellectual Property Organization','在专利检索系统中，可以按申请人、发明人或公布号定位一份文献。查阅技术内容时，可以结合附图对照说明书和权利要求。','Search PATENTSCOPE by applicant, inventor or publication number. Read the drawings alongside the description and claims to understand the technical details.',go('https://www.wipo.int/en/web/patentscope','访问专利检索系统','Open PATENTSCOPE'))
    ]},
  'results/awards/':{
    intro:['外部资料 · 高性能计算领域奖项','External reference · Awards in high-performance computing'],
    terms:['戈登 贝尔奖 并行','ACM Gordon Bell parallel'],
    rows:[
      row('戈登·贝尔奖','ACM Gordon Bell Prize','这一奖项关注并行计算在实际科学与工程问题中的进展。以 2015 年的获奖工作为例，可以从地球内部过程模拟中了解计算规模、求解方法和科学问题之间的联系。','The prize recognizes achievements in parallel computing. The 2015 work on geological processes illustrates how the scientific question, numerical method and scale of a simulation fit together.',go('https://www.acm.org/binaries/content/assets/press-room/news-releases/2015/pdfs/bell-prize-2015.pdf','查阅计算机协会获奖公告','Read the ACM announcement'))
    ]},
  'news/':{
    intro:['网站动态','Site news'],
    rows:[
      row('2026.12.25','25 Dec 2026','中英文官网开放访问。不同语言的同一研究方向可以通过页首语言按钮直接切换。','The website launched in Chinese and English. Use the language control in the header to move between corresponding research pages.',bilingual)
    ]},
  'news/events/':{
    intro:['高性能计算领域的公开会议与学术资源。日程、地点和参会信息由各会议主办方发布。','Public conferences and technical programs in high-performance computing. The organizers publish schedules, venues and registration details.'],
    terms:['会议 学术交流 SC ISC','conference SC ISC'],
    rows:[
      row('国际高性能计算大会','ISC High Performance','会议涵盖高性能计算、人工智能与量子计算。在主办方网站可查阅专题、报告安排与参会方式。','The conference covers high-performance computing, AI and quantum computing. Visit the organizer for program themes, presentations and attendance information.',go('https://isc-hpc.com/','访问大会官网','Visit ISC')),
      row('超级计算大会回顾','SC26 conference archive','2026 年 11 月，超级计算大会在美国芝加哥举行。通过大会日程，可以按专题查找技术论文、教程与报告。','SC26 took place in Chicago in November 2026. Browse the conference program for technical papers, tutorials and presentations by topic.',go('https://sc26.conference-program.com/','查看大会议程','View the SC26 program'))
    ]},
  'news/releases/':{
    intro:['开放工具发布','Public tool releases'],
    rows:[
      row('交互曲面图','Interactive surface plots','波场叠加、高斯曲面与径向振荡均可调整参数。选好视图后，可以下载当前图像。','Adjust wave superposition, Gaussian surfaces and radial oscillations, then save the selected view as a PNG image.',plot)
    ]},
  'resources/':{
    intro:['从共享内存并行到跨节点通信，再到加速器编程与线性求解，下面按用途整理标准组织和软件项目发布的原始文档。','A guide to primary documentation for shared memory, distributed computing, accelerators and numerical solvers.'],
    terms:['标准 教程 OpenMP MPI CUDA PETSc Kokkos PyTorch 文档','programming reference OpenMP MPI CUDA PETSc Kokkos PyTorch'],
    rows:[
      row('共享内存并行','Shared memory','OpenMP 规范定义并行区域、循环分工与归约。可以从并行计算一个向量的平方和开始，检查变量的共享与私有属性。','The OpenMP specification covers parallel regions, work sharing and reductions. Start with the sum of squared vector entries and identify which variables are shared and which are private.',go('https://www.openmp.org/specifications/','OpenMP 规范','OpenMP specifications')),
      row('进程间通信','Message passing','MPI 标准覆盖点对点通信与集合通信。对网格程序，可以先阅读非阻塞收发与等待操作，再研究全局归约。','The MPI standard covers point-to-point and collective communication. For grid solvers, start with nonblocking operations and completion before studying global reductions.',mpi),
      row('加速器编程','Accelerators','CUDA 编程指南说明线程层次、存储空间与异步执行。结合矩阵行列布局阅读内存访问相关章节。','The CUDA guide explains thread hierarchies, memory spaces and asynchronous execution. Relate its memory access examples to row and column layouts.',cuda),
      row('性能可移植性','Performance portability','Kokkos 将执行空间与存储空间分开描述。可用同一组网格更新操作比较不同数据布局。','Kokkos separates execution spaces from memory spaces. Compare alternative data layouts using the same grid update.',kokkos),
      row('线性系统求解','Linear solvers','PETSc 手册介绍迭代求解器、预条件器和收敛判据。用统一的输入矩阵和停止条件比较算法。','The PETSc manual covers iterative methods, preconditioning and convergence tests. Compare algorithms with common matrices and stopping criteria.',petsc),
      row('科学机器学习','Scientific machine learning','PyTorch 教程介绍张量、自动微分和模型训练。可以先用网格数据练习张量形状转换，再构造预测任务。','PyTorch tutorials introduce tensors, automatic differentiation and training. Practice reshaping grid data into tensors before defining a prediction task.',torch)
    ]},
  'resources/datasets/':{
    intro:['稀疏矩阵数据集与文件格式','Sparse matrix datasets and file formats'],
    terms:['数据集 MTX Matrix Market 稀疏矩阵 SuiteSparse','data MTX Matrix Market sparse SuiteSparse'],
    rows:[
      row('稀疏矩阵集','Sparse matrix collection','外部的 SuiteSparse 矩阵集收录来自不同应用的稀疏矩阵。建议选择相近规模但非零分布不同的样本进行比较。','The external SuiteSparse collection contains matrices from many applications. Choose examples of comparable size but with different sparsity patterns.',collection),
      row('矩阵文件格式','Matrix file formats','读取 Matrix Market 坐标格式文件时，先核对矩阵维度和存储条目数。行列下标从 1 开始，导入从零编号的软件时要转换下标。','When reading a Matrix Market coordinate file, check the dimensions and number of stored entries. Convert the one-based row and column indices when working with zero-based arrays.',matrix)
    ]},
  'visual/':{
    intro:['选择一个曲面并拖动滑块。三种图像都由数学函数实时生成，滑块数值表示参数在可调范围内的相对位置。','Choose a surface and move the slider. Each plot is generated from a mathematical function. The percentage shows the position within the adjustable range.'],
    terms:['高斯曲面 波场 相位 可视化 频率 图像 下载','Gaussian wave phase visualization radial frequency PNG'],
    rows:[
      row('波场叠加','Wave superposition','改变其中一组波的相位，观察相邻波峰在何处增强、抵消。滑块从一端到另一端对应一个完整的相位周期。','Move the phase of one wave through a full cycle. Look for regions where neighboring waves reinforce or cancel one another.'),
      row('高斯曲面','Gaussian surface','两个峰的位置固定。增大宽度时，比较峰之间的低谷如何变化，以及两个峰在何处开始连成一片。','Two Gaussian components have fixed centers. Increase their widths and watch the valley between the peaks gradually fill in.'),
      row('径向振荡','Radial oscillation','提高频率会缩小相邻环之间的距离。离中心越远，振幅越小。可以沿半径比较波峰的间距与高度。','Higher frequency brings neighboring rings closer together. The amplitude decreases away from the center. Compare the distance and height of successive peaks along a radius.')
    ]},
  'connect/':{
    intro:['研究准备指南','Preparing for research'],
    rows:[
      row('从一个可复现的问题开始','Start with a reproducible question','选择一个感兴趣的研究方向。写清输入条件、预期结果和判断方法，再设计一次只改变一个变量的对照实验。','Choose a topic and write down its inputs, expected outcome and evaluation method. Design a comparison that changes one variable at a time.',go('#research','浏览研究方向','Explore research topics')),
      row('练习记录与分析','Practice experimental reporting','比较不同规模矩阵的求解时间，记录输入、迭代次数和残差，分析矩阵结构对性能的影响。','Compare solution times for matrices of different sizes. Record inputs, iteration counts and residuals to study how matrix structure affects performance.',data)
    ]},
  'connect/jobs/':{
    intro:['科研与工程实践','Research and engineering practice'],
    rows:[
      row('并行软件实践','Parallel software','可以选取一个熟悉的计算内核，给出串行基线、并行实现、精度验证和计时方式。用实际数据解释优化前后的差异。','Choose a kernel and document a serial baseline, a parallel implementation, accuracy checks and the timing method. Use measured results to explain the effect of each change.',docs),
      row('科学建模实践','Scientific modeling','围绕一个可复现的算例，说明模型假设与适用条件。展示一组误差较大的输入，分析误差可能来自网格、迭代还是模型本身。','Document the assumptions and scope of a reproducible model. Show an input where its error is large and examine whether the mesh, iteration or model is responsible.',go('research/ai/','科学智能研究方向','Explore AI for science'))
    ]},
  'connect/partners/':{
    intro:['技术讨论可以从一个小规模、可公开复现的算例开始。先说明科学问题和评价方法，再比较不同实现的结果。','A small, publicly reproducible case is a useful starting point for technical discussions. Define the scientific problem and evaluation method before comparing implementations.'],
    rows:[
      row('应用与算法','Applications and algorithms','说明方程、边界条件、数据规模和精度要求。给出一个小型输入与参考输出，便于核对不同求解方法是否在处理同一个问题。','Specify equations, boundary conditions, data size and accuracy requirements. A small input and reference output help establish that two solvers address the same problem.',data),
      row('计算与系统','Computing systems','比较运行时间时，注明硬件、编译选项以及数据是否已经驻留设备。将预处理、求解和结果传输分开记录。','When comparing runtimes, record hardware, compiler options and initial data placement. Measure setup, solution and result transfers separately.',go('research/software/','了解软件测试方法','Explore software testing methods'))
    ]},
  'connect/contact/':{
    intro:['网站与开放工具反馈','Website and open tool feedback'],
    terms:['联系 反馈 问题 报错','contact feedback issues bugs'],
    rows:[
      row('公开问题反馈','Public issue tracker','遇到链接失效、图像显示异常或计算结果无法复现时，可在网站仓库提交问题。附上页面地址、浏览器版本和复现步骤。这里的内容对所有人可见，请勿上传简历、个人证件或未公开数据。','Report broken links, display errors or problems reproducing a calculation in the site repository. Include the page address, browser version and steps. Reports are public. Keep résumés, identity documents and unpublished data private.',feedback),
      row('源码与版本','Source and versions','网站源代码和修改记录均可公开查阅。核对实验差异时，可同时记录所使用的版本与参数。','The source and revision history are public. Record the revision and experiment settings when comparing results across versions.',code)
    ]}
};
