// CLG track queue: B.Tech VI semester (R22, CSE Data Science), electives chosen:
// PE-II = Ensemble Models and Feature Engineering (EMFE, Unit I is already in the first week),
// OE-II = Hazardous Waste Management, plus the three core theory subjects.
// Units are interleaved (Unit II of every subject, then Unit III, ...) so the week engine
// pulls the semester forward evenly. Format per topic: [title, link].

const W = 'https://en.wikipedia.org/wiki/';
const MDN = 'https://developer.mozilla.org/en-US/docs/';
const TAB = 'https://help.tableau.com/current/pro/desktop/en-us/';

const SUBJECTS = {
  emfe: { name: 'EMFE (PE)', units: {
    2: ['Gradients', [
      ['Gradient boosting and regularization by shrinkage', `${W}Gradient_boosting`],
      ['Gradient boosting: train and run time complexity', 'https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingClassifier.html'],
      ['XGBoost: boosting and randomization', 'https://xgboost.readthedocs.io/en/stable/tutorials/model.html'],
      ['AdaBoost geometric intuition', `${W}AdaBoost`],
      ['Stacking models', 'https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.StackingClassifier.html'],
      ['Cascading classifiers', `${W}Cascading_classifiers`],
      ['Kaggle competitions vs real world', 'https://www.kaggle.com/competitions'],
    ]],
    3: ['Feature Engineering', [
      ['Featurization and feature engineering', `${W}Feature_engineering`],
      ['Moving window for time series data', 'https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rolling.html'],
      ['Fourier decomposition', `${W}Fourier_analysis`],
      ['Deep learning features with LSTM', `${W}Long_short-term_memory`],
      ['Image histogram', `${W}Image_histogram`],
      ['Key points: SIFT', `${W}Scale-invariant_feature_transform`],
      ['Deep learning features with CNN', `${W}Convolutional_neural_network`],
    ]],
    4: ['Case Study: Facebook Friend Recommendation', [
      ['Problem definition: friend recommendation as link prediction', `${W}Link_prediction`],
      ['Graphs: node, vertex, edge, directed edge, path', `${W}Graph_(discrete_mathematics)`],
      ['Data format, limitations, business constraints and metrics', 'https://www.kaggle.com/c/FacebookRecruiting'],
      ['Mapping to a supervised classification problem', 'https://networkx.org/documentation/stable/reference/algorithms/link_prediction.html'],
    ]],
    5: ['EDA and Graph Features', [
      ['EDA: follower / following stats, train-test split', `${W}Exploratory_data_analysis`],
      ['Jaccard and cosine similarity', `${W}Jaccard_index`],
      ['PageRank', `${W}PageRank`],
      ['Shortest path and connected components', `${W}Component_(graph_theory)`],
      ['Adamic-Adar index', `${W}Adamic%E2%80%93Adar_index`],
      ['Katz centrality', `${W}Katz_centrality`],
      ['HITS score', `${W}HITS_algorithm`],
      ['Weight features and modeling', 'https://networkx.org/documentation/stable/reference/algorithms/link_analysis.html'],
    ]],
  } },
  hwm: { name: 'Hazardous Waste Mgmt (OE)', units: {
    1: ['Introduction', [
      ['Need for hazardous waste management, sources, effects on community', `${W}Hazardous_waste`],
      ['Classification, storage and collection of hazardous wastes', 'https://www.epa.gov/hw/learn-basics-hazardous-waste'],
      ['Problems in developing countries; protecting public health and environment', `${W}Waste_management_in_India`],
    ]],
    2: ['Characterization, Storage, Transport and Processing', [
      ['Characterization, inventory and source reduction', 'https://www.epa.gov/hw/defining-hazardous-waste-listed-characteristic-and-mixed-radiological-wastes'],
      ['Handling, storage and the waste compatibility chart', `${W}Compatibility_(chemical)`],
      ['Physical, chemical and thermal treatment', `${W}Waste_treatment`],
      ['Solidification, chemical fixation, encapsulation', 'https://www.epa.gov/remedytech'],
      ['Incineration', `${W}Incineration`],
    ]],
    3: ['Nuclear Waste', [
      ['Nuclear waste: characteristics and types', `${W}Radioactive_waste`],
      ['Uranium mining and processing', `${W}Uranium_mining`],
      ['Power reactors, fuel fabrication wastes, spent fuel', `${W}Spent_nuclear_fuel`],
      ['Decommissioning of nuclear power reactors', `${W}Nuclear_decommissioning`],
      ['Health and environmental effects', `${W}Radioactive_contamination`],
    ]],
    4: ['Management of Hazardous Wastes', [
      ['Identifying hazardous waste; components of a management plan', 'https://www.epa.gov/hwgenerators'],
      ['Waste minimization; disposal practices in Indian industries', `${W}Waste_minimisation`],
      ['Emergency response: national and regional response teams and plans', 'https://www.epa.gov/emergency-response/national-response-system'],
      ['Secured landfill', `${W}Landfill`],
    ]],
    5: ['Natural Resource Damage Assessment and Restoration', [
      ['NRDA laws, regulations and agencies', 'https://darrp.noaa.gov/'],
      ['Groundwater hydrology and contamination processes', `${W}Groundwater_pollution`],
      ['Groundwater contamination detection, analysis and monitoring', `${W}Groundwater_remediation`],
      ['Hazard Ranking System', 'https://www.epa.gov/superfund/hazard-ranking-system-hrs'],
      ['Remedial investigations and feasibility studies', `${W}Superfund`],
    ]],
  } },
  wt: { name: 'Web Technologies', units: {
    1: ['HTML and CSS', [
      ['HTML: lists, tables, images', `${MDN}Learn_web_development/Core/Structuring_content`],
      ['HTML forms and frames', `${MDN}Learn_web_development/Extensions/Forms`],
      ['CSS syntax, selectors, backgrounds, borders, box model', `${MDN}Learn_web_development/Core/Styling_basics`],
      ['CSS display, position, z-index, overflow, float, inline-block', `${MDN}Learn_web_development/Core/CSS_layout`],
      ['Dropdowns, navigation bar, website layout', 'https://www.w3schools.com/css/css_navbar.asp'],
    ]],
    2: ['JavaScript and XML', [
      ['JavaScript basics: variables, scope, operators, conditions, loops, functions', 'https://javascript.info/first-steps'],
      ['Array, String, Date and RegExp objects', 'https://javascript.info/data-types'],
      ['Event handlers: keyboard, mouse, form, window', 'https://javascript.info/events'],
      ['Document Object Model', 'https://javascript.info/document'],
      ['XML: tree, syntax, elements, attributes, namespaces', 'https://www.w3schools.com/xml/'],
      ['XML DOM, DTD, Schema and form validation', 'https://www.w3schools.com/xml/xml_dtd_intro.asp'],
      ['XMLHttpRequest, dynamic HTML and Ajax', `${MDN}Web/API/XMLHttpRequest`],
    ]],
    3: ['Servlets', [
      ['Web app in Eclipse; servlet lifecycle and Servlet API', 'https://www.geeksforgeeks.org/java/life-cycle-of-a-servlet/'],
      ['Reading servlet parameters, init parameters, HTTP request and response', 'https://jakarta.ee/specifications/servlet/'],
      ['Session management: hidden fields, cookies, sessions, URL rewriting', 'https://en.wikipedia.org/wiki/Session_(computer_networking)'],
      ['RequestDispatcher and JDBC from a servlet', 'https://docs.oracle.com/javase/tutorial/jdbc/basics/index.html'],
    ]],
    4: ['JSP', [
      ['JSP anatomy, processing, declarations, directives, expressions', 'https://www.geeksforgeeks.org/advance-java/introduction-to-jsp/'],
      ['Implicit objects and JavaBeans in JSP', 'https://en.wikipedia.org/wiki/Jakarta_Server_Pages'],
      ['Sessions and JDBC from JSP', 'https://docs.oracle.com/javase/tutorial/jdbc/basics/index.html'],
      ['MVC architecture and application design', `${W}Model%E2%80%93view%E2%80%93controller`],
    ]],
    5: ['Hibernate', [
      ['ORM overview; Hibernate architecture and API', `${W}Object%E2%80%93relational_mapping`],
      ['Configuration, sessions, persistent classes, mapping files', 'https://docs.hibernate.org/orm/current/userguide/html_single/'],
      ['O/R mappings and annotations', 'https://hibernate.org/orm/documentation/'],
      ['Hibernate Query Language (HQL)', 'https://docs.hibernate.org/orm/current/querylanguage/html_single/'],
    ]],
  } },
  bd: { name: 'Big Data Computing', units: {
    1: ['Data Management and Analysis', [
      ['Big data, enabling technologies, sources and types of data', `${W}Big_data`],
      ['Data preprocessing, collection and APIs, exploring and fixing data', `${W}Data_preprocessing`],
      ['Data storage and management; multiple data sources', `${W}Data_management`],
      ['Summary statistics, central tendency, distributions, variance', `${W}Summary_statistics`],
    ]],
    2: ['Hadoop', [
      ['Hadoop stack, history and ecosystem', 'https://hadoop.apache.org/'],
      ['HDFS concepts, design and data flow', 'https://hadoop.apache.org/docs/stable/hadoop-project-dist/hadoop-hdfs/HdfsDesign.html'],
      ['MapReduce: developing an application, how it works', 'https://hadoop.apache.org/docs/stable/hadoop-mapreduce-client/hadoop-mapreduce-client-core/MapReduceTutorial.html'],
    ]],
    3: ['Frameworks', [
      ['Pig and its data processing operators', 'https://pig.apache.org/'],
      ['Hive services, HiveQL, querying data', 'https://hive.apache.org/'],
      ['HBase fundamentals', 'https://hbase.apache.org/book.html'],
      ['Design of ZooKeeper', 'https://zookeeper.apache.org/doc/current/index.html'],
    ]],
    4: ['Tableau', [
      ['Connecting Tableau to data sources; navigating Tableau', 'https://help.tableau.com/current/guides/get-started-tutorial/en-us/get-started-tutorial-home.htm'],
      ['Basic graphs, Show Me, shelves and the Marks card', `${TAB}buildmanual_shelves.htm`],
      ['Aggregation, granularity and level of detail', `${TAB}calculations_calculatedfields_lod.htm`],
      ['Creating calculated fields', `${TAB}calculations_calculatedfields_create.htm`],
    ]],
    5: ['Data Visualization', [
      ['Preparing data for visualization', 'https://help.tableau.com/current/prep/en-us/prep_get_started.htm'],
      ['Visualization tools: Tableau, QlikView, D3', 'https://d3js.org/'],
      ['Drawing insights from visualizations', `${W}Data_and_information_visualization`],
    ]],
  } },
  mob: { name: 'Management and OB', units: {
    1: ['Introduction to Management', [
      ['Management: nature, importance and functions', `${W}Management`],
      ["Taylor's scientific management", `${W}Scientific_management`],
      ["Fayol's principles of management", `${W}Henri_Fayol`],
      ['Social responsibilities of management', `${W}Corporate_social_responsibility`],
      ["Motivation: Maslow's hierarchy of needs", `${W}Maslow%27s_hierarchy_of_needs`],
      ["Herzberg's two-factor theory; McGregor's Theory X and Y", `${W}Two-factor_theory`],
      ['Leadership styles', `${W}Leadership_style`],
      ['Planning, types of plans, decision making', `${W}Decision-making`],
    ]],
    2: ['Organizing', [
      ['Principles of organization; organization chart', `${W}Organizational_chart`],
      ['Line, line and staff, functional, committee, matrix organizations', `${W}Organizational_structure`],
      ['Virtual, cellular, team, boundaryless, inverted pyramid, lean and flat', `${W}Flat_organization`],
    ]],
    3: ['Introduction to Organizational Behaviour', [
      ['OB: definition, history, nature, scope, links to social sciences', `${W}Organizational_behavior`],
      ['Approaches: human resource, contingency, productivity, systems', `${W}Contingency_theory`],
      ['Models: autocratic, custodial, supportive, collegial, system', `${W}Systems_theory`],
    ]],
    4: ['Perception, Personality, Culture and Climate', [
      ['Perception and perceptual selectivity', `${W}Perception`],
      ['Personality: determinants, Big Five, psychometric tests', `${W}Big_Five_personality_traits`],
      ['Organizational culture', `${W}Organizational_culture`],
      ['Organizational climate', `${W}Organisation_climate`],
    ]],
    5: ['Interpersonal Skills, Teams, Ethics', [
      ['Communication: process, channels, barriers', `${W}Communication`],
      ['Teams and groups; five-stage model', `${W}Tuckman%27s_stages_of_group_development`],
      ['Transactional analysis', `${W}Transactional_analysis`],
      ['Business ethics: marketing, advertising, finance, accounting', `${W}Business_ethics`],
    ]],
  } },
};

const ORDER = ['emfe', 'hwm', 'wt', 'bd', 'mob'];
const ROMAN = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V' };

// Groups for the syllabus queue: Unit I of the subjects not started yet, then Unit II of all, ...
export const CLG_NEXT = [];
for (let u = 1; u <= 5; u += 1) {
  for (const code of ORDER) {
    const unit = SUBJECTS[code].units[u];
    if (!unit) continue;
    const [title, topics] = unit;
    CLG_NEXT.push({
      title: `${SUBJECTS[code].name} · Unit ${ROMAN[u]}: ${title}`,
      items: topics.map(([t, url], i) => ({ id: `clg-${code}-u${u}-${i + 1}`, title: t, url })),
    });
  }
}

export const CLG_SUBTITLE = 'Sem VI (R22): EMFE (PE), Hazardous Waste Mgmt (OE), Web Tech, Big Data, Management & OB';
