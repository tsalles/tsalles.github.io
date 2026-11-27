export type ProjectArea = 'platforms' | 'enterprise-ai' | 'research-systems';
export type ProjectStatus = 'active' | 'past';

export interface Project {
  slug: string;
  title: string;
  display: string;
  subtitle: string;
  area: ProjectArea;
  status: ProjectStatus;
  organization: string;
  region: string;
  role: string;
  summary: string;
  featured: boolean;
  tags: readonly string[];
  context: string;
  contributions: readonly string[];
  outcome: string;
  outcomeNote?: string;
  links: readonly { label: string; url: string }[];
}

export const projectAreas: Record<ProjectArea, string> = {
  platforms: 'AI platforms',
  'enterprise-ai': 'Enterprise AI',
  'research-systems': 'Research systems',
};

export const projectStatuses: Record<ProjectStatus, string> = {
  active: 'Active development',
  past: 'Past work',
};

export const projects: readonly Project[] = [
  {
    slug: 'kognition',
    title: 'Kognition',
    display: 'kognition',
    subtitle: 'A control plane for AI agents.',
    area: 'platforms',
    status: 'active',
    organization: 'Microsoft open source',
    region: 'Open source',
    role: 'Ideator, project lead & maintainer',
    summary: 'A declarative orchestration platform bringing agents, workflows, models, tools, memory, knowledge, and governance into a shared resource model.',
    featured: true,
    tags: ['AI agents', 'Orchestration', 'Governance'],
    context: 'AI applications need more than a model call. They need a way to define capabilities, coordinate execution, and make operational boundaries explicit. Kognition approaches that problem through a declarative resource model and a reconciling control plane.',
    contributions: [
      'Conceived the project and its approach to declarative AI-agent orchestration.',
      'Lead and maintain the official Microsoft open-source project.',
      'Guide the platform direction across agent resources, workflows, tools, memory, knowledge, and governance.',
    ],
    outcome: 'An open-source platform for defining and coordinating AI workloads, with public code and documentation.',
    outcomeNote: 'Kognition is under active development. APIs and deployment contracts can change; the project does not claim production readiness.',
    links: [
      { label: 'Source code', url: 'https://github.com/microsoft/kognition' },
      { label: 'Documentation', url: 'https://microsoft.github.io/kognition/' },
    ],
  },
  {
    slug: 'directv-whatsapp',
    title: 'DIRECTV',
    display: 'DIRECTV',
    subtitle: 'Customer service, across seven countries.',
    area: 'enterprise-ai',
    status: 'past',
    organization: 'IBM · DIRECTV',
    region: 'Argentina / Latin America',
    role: 'Technical leader & solution architect',
    summary: 'Deployment and configuration of the Kubernetes-backed WhatsApp infrastructure for a multi-country customer-service channel.',
    featured: true,
    tags: ['WhatsApp', 'Kubernetes', 'Customer experience'],
    context: 'DIRECTV expanded its digital customer-service experience with an IBM Watson-powered virtual assistant. The work connected a familiar messaging channel to a backend capable of supporting service across Latin American markets.',
    contributions: [
      'Was responsible for deployment and configuration of the complete WhatsApp backend on Kubernetes.',
      'Worked on solution architecture, Kubernetes resources, and deployment configuration.',
      'Configured CI/CD, monitoring, and alerting for the solution infrastructure.',
    ],
    outcome: 'The WhatsApp channel served seven countries and became the most important customer-service channel during the engagement.',
    outcomeNote: 'The seven-country scope and channel impact reflect my experience on the project. The public IBM reference describes the wider assistant solution, not an individual contribution or a WhatsApp-only traffic metric.',
    links: [
      { label: 'IBM project announcement', url: 'https://latam.newsroom.ibm.com/2023-08-24-DIRECTV-mejora-la-experiencia-de-sus-clientes-en-America-Latina-con-IBM-Cloud-y-Watson' },
    ],
  },
  {
    slug: 'bradesco-bia',
    title: 'Bradesco BIA',
    display: 'BIA',
    subtitle: 'Helping Watson speak Portuguese.',
    area: 'enterprise-ai',
    status: 'past',
    organization: 'IBM · Bradesco',
    region: 'Brazil',
    role: 'Solution engineer',
    summary: 'Engineering and evaluation work for Bradesco’s pioneering Brazilian Portuguese digital assistant powered by IBM Watson.',
    featured: true,
    tags: ['Conversational AI', 'Brazilian Portuguese', 'Evaluation'],
    context: 'Bradesco’s Watson journey started with an assistant helping bank employees and later expanded to customers. The challenge was not only understanding Portuguese, but building an assistant that could be evaluated and improved in a real banking context.',
    contributions: [
      'Worked on authoring, experimental analysis, and auditing tools for assistant development.',
      'Supported the design and implementation of the virtual assistant through solution engineering.',
      'Applied experimental analysis to continuous quality improvement.',
    ],
    outcome: 'In 2016, Bradesco became the first company in Brazil to train Watson in Portuguese, a milestone documented by IBM.',
    outcomeNote: 'The language milestone is a project-level achievement. My contribution focused on solution engineering, tooling, and evaluation.',
    links: [
      { label: 'IBM / Bradesco announcement', url: 'https://brasil.newsroom.ibm.com/2019-02-13-Com-BIA,-Bradesco-e-IBM-transformam-o-atendimento-de-milhoes-de-usuarios' },
    ],
  },
  {
    slug: 'lotte-assistant',
    title: 'Lotte digital assistant',
    display: 'LOTTE',
    subtitle: 'Multimodal assistance. A new language.',
    area: 'enterprise-ai',
    status: 'past',
    organization: 'IBM · Lotte',
    region: 'South Korea',
    role: 'Technical leader',
    summary: 'Technical leadership and quality engineering for a Korean-language, multimodal digital assistant powered by IBM Watson.',
    featured: true,
    tags: ['Multimodal AI', 'Korean language', 'Retail'],
    context: 'Lotte’s Watson initiative brought conversational AI into the retail experience in South Korea. The work called for architecture, integration, and quality practices that could support an assistant in a new language and a multimodal setting.',
    contributions: [
      'Led the design of end-to-end management and curation tooling for the machine-learning solution.',
      'Worked on architectural design, integration, and communication patterns.',
      'Assessed solution quality, proposed improvements, and guided the creation of high-quality ground truth.',
    ],
    outcome: 'The first Korean-language multimodal digital assistant powered by IBM Watson, based on my experience delivering the project.',
    outcomeNote: 'Public sources document the Lotte/Watson initiative and chat, voice, and image-search capabilities. The specific first-deployment milestone is my firsthand project account.',
    links: [
      { label: 'Lotte partnership announcement', url: 'https://www.lotte.co.kr/pr/newsView.do?srchNewsSeq=1091' },
      { label: 'Multimodal assistant coverage (Korean)', url: 'https://biz.chosun.com/site/data/html_dir/2018/04/04/2018040401553.html' },
    ],
  },
  {
    slug: 'shopping-uol',
    title: 'Shopping UOL',
    display: 'UOL',
    subtitle: 'Applied learning for e-commerce.',
    area: 'research-systems',
    status: 'past',
    organization: 'UOL',
    region: 'Brazil',
    role: 'Systems specialist & developer',
    summary: 'Classification, clustering, and offer acquisition connecting applied machine learning to an e-commerce comparison platform.',
    featured: false,
    tags: ['Classification', 'E-commerce', 'Data engineering'],
    context: 'An e-commerce comparison platform depends on useful, organized product information. This work brought classification, clustering, crawling, and feature engineering into the data flows behind Shopping UOL.',
    contributions: [
      'Designed a learning system for automatic offer organization and back-office workflows.',
      'Designed a data-acquisition component for crawling sellers’ offers.',
      'Led a research committee and acted as a focal point for collaboration with UFMG.',
    ],
    outcome: 'Applied research methods and learning systems to the operational data challenges of an e-commerce product.',
    links: [{ label: 'Professional background', url: 'https://www.linkedin.com/in/thiago-salles/' }],
  },
  {
    slug: 'inweb-search',
    title: 'Brazilian Search Engine',
    display: 'INWEB',
    subtitle: 'The infrastructure behind discovery.',
    area: 'research-systems',
    status: 'past',
    organization: 'INWEB · UFMG',
    region: 'Brazil',
    role: 'Crawler designer & developer',
    summary: 'Page-fetching infrastructure and a pipelined crawler architecture for research on search over the Brazilian web.',
    featured: false,
    tags: ['Information retrieval', 'Web crawling', 'C++'],
    context: 'Research on web search requires infrastructure that can fetch and process documents reliably. The Brazilian Search Engine initiative investigated search over the Brazilian web as part of INWEB.',
    contributions: [
      'Designed and implemented the page-fetching module and pipelined crawler architecture.',
      'Developed URL-rewrite rules to reduce redundant fetching of near-duplicate pages.',
      'Worked with C++, cURL, Boost, OpenMP, and HadoopPipes.',
    ],
    outcome: 'Built research infrastructure for acquiring web documents, including error handling and respect for the Robots Exclusion Protocol.',
    links: [{ label: 'Research background', url: 'https://www.linkedin.com/in/thiago-salles/details/projects/' }],
  },
  {
    slug: 'pbct',
    title: 'Brazilian Portal of Science and Technology',
    display: 'PBCT',
    subtitle: 'Making research connections visible.',
    area: 'research-systems',
    status: 'past',
    organization: 'INWEB · UFMG',
    region: 'Brazil',
    role: 'Backend designer & developer',
    summary: 'Curriculum acquisition, information extraction, and storage supporting the study of scientific collaboration networks.',
    featured: false,
    tags: ['Information extraction', 'Research infrastructure', 'C++'],
    context: 'The portal studied collaboration networks involving Brazilian researchers in the National Institutes of Science and Technology programme. It needed a dependable pipeline from researcher curricula to structured information.',
    contributions: [
      'Designed the backend architecture for the information pipeline.',
      'Implemented curriculum fetching, HTML extraction, and storage modules.',
      'Worked with C++, cURL, Boost, OpenMP, and Protocol Buffers.',
    ],
    outcome: 'Supported the transformation of curriculum information into data suitable for studying research collaboration.',
    links: [{ label: 'Research background', url: 'https://www.linkedin.com/in/thiago-salles/details/projects/' }],
  },
];
