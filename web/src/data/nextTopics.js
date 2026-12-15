// What comes after the first week in each track (the week engine pulls from these queues).
// CLG lives in clgSem6.js; Core CS and the React/Node part of Fullstack are generated from
// the app's own roadmaps into weekQueues.json (scripts/build-week-queues.mjs).
import generated from './weekQueues.json' with { type: 'json' };

const PY = 'https://docs.python.org/3';
const NP = 'https://numpy.org/doc/stable';
const PD = 'https://pandas.pydata.org/docs/user_guide';
const SK = 'https://scikit-learn.org/stable/modules';
const W = 'https://en.wikipedia.org/wiki/';
const GFG = 'https://www.geeksforgeeks.org/dsa';
const PYQ = 'https://gate2026.iitg.ac.in/exam-papers-and-syllabus.html';
const yt = (id, list, index) => `https://www.youtube.com/watch?v=${id}&list=${list}&index=${index}`;

const group = (prefix, title, rows) => ({ title, items: rows.map(([t, url], i) => ({ id: `${prefix}-${i + 1}`, title: t, url })) });

// ---- AIML: rest of Python, the data stack, then ML basics --------------------------------
const AIML = [
  group('aiml-oop', 'Python: OOP, files and modules', [
    ['Classes and objects', `${PY}/tutorial/classes.html#a-first-look-at-classes`],
    ['Inheritance', `${PY}/tutorial/classes.html#inheritance`],
    ['Special (dunder) methods', `${PY}/reference/datamodel.html#special-method-names`],
    ['List, set and dict comprehensions', `${PY}/tutorial/datastructures.html#list-comprehensions`],
    ['Decorators', 'https://peps.python.org/pep-0318/'],
    ['Reading and writing files', `${PY}/tutorial/inputoutput.html#reading-and-writing-files`],
    ['Packages and virtual environments', `${PY}/tutorial/venv.html`],
  ]),
  group('aiml-np', 'NumPy', [
    ['NumPy basics: arrays', `${NP}/user/absolute_beginners.html`],
    ['Indexing and slicing', `${NP}/user/basics.indexing.html`],
    ['Broadcasting', `${NP}/user/basics.broadcasting.html`],
    ['Linear algebra with NumPy', `${NP}/reference/routines.linalg.html`],
  ]),
  group('aiml-pd', 'Pandas', [
    ['10 minutes to pandas', `${PD}/10min.html`],
    ['Selecting and indexing data', `${PD}/indexing.html`],
    ['Missing data', `${PD}/missing_data.html`],
    ['Group by: split-apply-combine', `${PD}/groupby.html`],
    ['Merge, join and concatenate', `${PD}/merging.html`],
  ]),
  group('aiml-viz', 'Visualization', [
    ['Matplotlib quick start', 'https://matplotlib.org/stable/users/explain/quick_start.html'],
    ['Seaborn tutorial', 'https://seaborn.pydata.org/tutorial.html'],
  ]),
  group('aiml-ml', 'Machine learning basics (scikit-learn)', [
    ['What is ML: Google ML Crash Course', 'https://developers.google.com/machine-learning/crash-course'],
    ['scikit-learn: getting started', 'https://scikit-learn.org/stable/getting_started.html'],
    ['Preprocessing and pipelines', `${SK}/preprocessing.html`],
    ['Linear regression', `${SK}/linear_model.html#ordinary-least-squares`],
    ['Logistic regression', `${SK}/linear_model.html#logistic-regression`],
    ['Train/test split and cross-validation', `${SK}/cross_validation.html`],
    ['Evaluation metrics', `${SK}/model_evaluation.html`],
    ['k-nearest neighbours', `${SK}/neighbors.html`],
    ['Naive Bayes', `${SK}/naive_bayes.html`],
    ['Decision trees', `${SK}/tree.html`],
    ['Support vector machines', `${SK}/svm.html`],
    ['k-means clustering', `${SK}/clustering.html#k-means`],
    ['PCA', `${SK}/decomposition.html#principal-component-analysis-pca`],
  ]),
];

// ---- Fullstack: Namaste JavaScript Season 2, then React and Node (generated) ------------
const NJS2 = 'PLlasXeu85E9eWOpw9jxHOQyGMRiBZ60aX';
const FULLSTACK = [
  group('fullstack-njs2', 'Namaste JavaScript, Season 2', [
    ['S2 EP-01 Callback Hell', yt('yEKtJGha3yM', NJS2, 2)],
    ['S2 EP-02 Promises', yt('ap-6PPAuK1Y', NJS2, 3)],
    ['S2 EP-03 Creating a Promise, Chaining & Error Handling', yt('U74BJcr8NeQ', NJS2, 4)],
    ['S2 EP-04 async await', yt('6nv3qy3oNkc', NJS2, 6)],
    ['S2 EP-05 Promise APIs + Interview Questions', yt('DlTVt1rZjIo', NJS2, 5)],
    ['S2 EP-06 this keyword in JavaScript', yt('9T4z98JcHR0', NJS2, 8)],
  ]),
  ...generated.fullstack,
];

// ---- IITM BS: MLF weeks 5 to 12 (official week titles, first lecture of each week) -------
const MLF = 'PLZ2ps__7DhBammhVmBE9f5eezTj2kDfTN';
const SEEK = 'https://seek.onlinedegree.iitm.ac.in/';
const IITM = [
  group('iitm-mlf', 'MLF, weeks 5 to 12', [
    ['Week 5 Linear Algebra: symmetric matrices', yt('G6A3PDivChQ', MLF, 32)],
    ['Week 6 Singular value decomposition; PCA in image processing', yt('fTErMgNIKHQ', MLF, 38)],
    ['Week 7 Unconstrained optimisation', yt('K5vOOARxVyU', MLF, 45)],
    ['Week 8 Convex sets, functions and optimisation problems', yt('LYZPWUppGGc', MLF, 50)],
    ['Graded assignments, weeks 5 to 8', SEEK],
    ['Week 9 Constrained optimisation, Lagrange multipliers; logistic regression', yt('fFJHsQBo6NE', MLF, 58)],
    ['Week 10 Probabilistic models in machine learning', yt('c9LZ0Uw9wpE', MLF, 66)],
    ['Week 11 Exponential family of distributions', yt('K1-JKrms2SU', MLF, 78)],
    ['Week 12 Parameter estimation; Expectation Maximization', yt('yNPMeKXjISQ', MLF, 86)],
    ['Graded assignments, weeks 9 to 12', SEEK],
  ]),
];

// ---- GATE DA: one syllabus section per week (week 1 was Section 4) -----------------------
const GATE = [
  group('gate-ps', 'Week 2: Probability and Statistics', [
    ['Counting: permutations and combinations', `${W}Combination`],
    ['Probability axioms, sample space, events', `${W}Probability_axioms`],
    ['Independent and mutually exclusive events', `${W}Independence_(probability_theory)`],
    ['Marginal, conditional and joint probability', `${W}Conditional_probability`],
    ["Bayes' theorem", `${W}Bayes%27_theorem`],
    ['Conditional expectation and variance', `${W}Conditional_expectation`],
    ['Mean, median, mode, standard deviation', `${W}Summary_statistics`],
    ['Correlation and covariance', `${W}Covariance`],
    ['Discrete random variables, PMF: uniform, Bernoulli, binomial', `${W}Binomial_distribution`],
    ['Continuous random variables, PDF, CDF', `${W}Probability_density_function`],
    ['Exponential, Poisson, normal, standard normal', `${W}Normal_distribution`],
    ['t-distribution and chi-squared distribution', `${W}Student%27s_t-distribution`],
    ['Central limit theorem', `${W}Central_limit_theorem`],
    ['Confidence intervals', `${W}Confidence_interval`],
    ['z-test, t-test, chi-squared test', `${W}Student%27s_t-test`],
    ['Previous year questions: Probability and Statistics', PYQ],
  ]),
  group('gate-la', 'Week 3: Linear Algebra', [
    ['Vector spaces and subspaces', `${W}Vector_space`],
    ['Linear dependence and independence', `${W}Linear_independence`],
    ['Projection, orthogonal and idempotent matrices', `${W}Projection_(linear_algebra)`],
    ['Partitioned matrices', `${W}Block_matrix`],
    ['Quadratic forms', `${W}Quadratic_form`],
    ['Systems of linear equations, Gaussian elimination', `${W}Gaussian_elimination`],
    ['Determinant, rank and nullity', `${W}Rank%E2%80%93nullity_theorem`],
    ['Eigenvalues and eigenvectors', `${W}Eigenvalues_and_eigenvectors`],
    ['LU decomposition', `${W}LU_decomposition`],
    ['Singular value decomposition', `${W}Singular_value_decomposition`],
    ['Previous year questions: Linear Algebra', PYQ],
  ]),
  group('gate-calc', 'Week 4: Calculus and Optimization', [
    ['Functions of a single variable; limits', `${W}Limit_of_a_function`],
    ['Continuity and differentiability', `${W}Differentiable_function`],
    ['Taylor series', `${W}Taylor_series`],
    ['Maxima and minima', `${W}Maximum_and_minimum`],
    ['Optimization of a single variable', `${W}Mathematical_optimization`],
    ['Previous year questions: Calculus and Optimization', PYQ],
  ]),
  group('gate-db', 'Week 5: Database Management and Warehousing', [
    ['ER model', `${W}Entity%E2%80%93relationship_model`],
    ['Relational model and relational algebra', `${W}Relational_algebra`],
    ['Tuple relational calculus', `${W}Tuple_relational_calculus`],
    ['SQL', `${W}SQL`],
    ['Integrity constraints', `${W}Data_integrity`],
    ['Normal forms', `${W}Database_normalization`],
    ['File organization and indexing', `${W}Database_index`],
    ['Data transformation: normalization, discretization, sampling, compression', `${W}Data_transformation_(statistics)`],
    ['Data warehouse: multidimensional schemas (star, snowflake)', `${W}Star_schema`],
    ['Concept hierarchies; measures: categorization and computation', `${W}OLAP_cube`],
    ['Previous year questions: DBMS and Warehousing', PYQ],
  ]),
  group('gate-ml', 'Week 6: Machine Learning', [
    ['Regression vs classification; simple and multiple linear regression', `${W}Linear_regression`],
    ['Ridge regression', `${W}Ridge_regression`],
    ['Logistic regression', `${W}Logistic_regression`],
    ['k-nearest neighbour', `${W}K-nearest_neighbors_algorithm`],
    ['Naive Bayes classifier', `${W}Naive_Bayes_classifier`],
    ['Linear discriminant analysis', `${W}Linear_discriminant_analysis`],
    ['Support vector machine', `${W}Support_vector_machine`],
    ['Decision trees', `${W}Decision_tree_learning`],
    ['Bias-variance trade-off', `${W}Bias%E2%80%93variance_tradeoff`],
    ['Cross-validation: LOO and k-fold', `${W}Cross-validation_(statistics)`],
    ['Multi-layer perceptron, feed-forward network', `${W}Multilayer_perceptron`],
    ['k-means and k-medoids', `${W}K-means_clustering`],
    ['Hierarchical clustering: single and complete linkage', `${W}Hierarchical_clustering`],
    ['Dimensionality reduction: PCA', `${W}Principal_component_analysis`],
    ['Previous year questions: Machine Learning', PYQ],
  ]),
  group('gate-ai', 'Week 7: Artificial Intelligence', [
    ['Uninformed search (BFS, DFS, uniform cost)', `${GFG}/uniform-cost-search-dijkstra-for-large-graphs/`],
    ['Informed search: A*, heuristics', `${W}A*_search_algorithm`],
    ['Adversarial search: minimax, alpha-beta', `${W}Alpha%E2%80%93beta_pruning`],
    ['Propositional logic', `${W}Propositional_logic`],
    ['Predicate (first-order) logic', `${W}First-order_logic`],
    ['Conditional independence; Bayesian networks', `${W}Bayesian_network`],
    ['Exact inference: variable elimination', `${W}Variable_elimination`],
    ['Approximate inference through sampling', `${W}Gibbs_sampling`],
    ['Previous year questions: AI', PYQ],
  ]),
  group('gate-rev', 'Week 8: Revision and mock tests', [
    ['Full-length GATE DA previous year paper', PYQ],
    ['Revise weak sections from the week reviews', PYQ],
  ]),
];

// ---- Core CS: OS, then CN (generated from the takeUforward roadmaps) ---------------------
const CORECS = generated.corecs;

export const NEXT = {
  aiml: { groups: AIML },
  fullstack: { groups: FULLSTACK, subtitle: 'Namaste JavaScript, then React and Node.js (Chai aur Code)' },
  iitm: { groups: IITM, subtitle: 'MLF (BSCS2004), weeks 1 to 12' },
  corecs: { groups: CORECS, subtitle: 'DBMS (CodeHelp), then OS and CN (takeUforward)' },
  gate: { groups: GATE, subtitle: 'GATE DA, one syllabus section per week' },
};
