export const profile = {
  name: 'Thiago Salles',
  fullName: 'Thiago Cunha de Moura Salles',
  role: 'Cloud Solution Architect',
  specialty: 'Data & AI',
  organization: 'Microsoft',
  location: 'São Paulo, Brazil',
  description:
    'Researcher and engineer working across applied machine learning, information retrieval, and AI systems. Cloud Solution Architect at Microsoft and researcher member of TILDIAR.',
  links: {
    github: 'https://github.com/tsalles',
    linkedin: 'https://www.linkedin.com/in/thiago-salles/',
    scholar: 'https://scholar.google.com/citations?user=XYWLYFoAAAAJ&hl=en',
    dblp: 'https://dblp.org/pid/62/7444.html',
    lattes: 'https://busca-cv-lattes.cnpq.br/curriculo/9409182398188499',
    tildiar: 'https://tildiar.dcc.ufmg.br/',
  },
  updatedOn: '2026-11-27',
} as const;

export const experience = [
  {
    organization: 'Microsoft',
    role: 'Cloud Solution Architect · Data & AI',
    dates: 'Mar 2025 — present',
    description:
      'Designing and engineering AI-based solutions, bringing together applied machine learning, information retrieval, and solution architecture.',
  },
  {
    organization: 'IBM',
    role: 'Technical Leader · Cloud Solution Architect',
    dates: 'Nov 2014 — Apr 2025',
    description:
      'Delivered AI and virtual-assistant solutions across banking, retail, and telecommunications. Work spanned solution architecture, evaluation and curation tools, Kubernetes, CI/CD, and operational monitoring.',
  },
  {
    organization: 'UOL',
    role: 'Systems Specialist · Java Developer',
    dates: 'Nov 2012 — Oct 2014',
    description:
      'Developed classification and clustering systems for e-commerce, offer acquisition, and feature engineering. Led a research committee and supported collaboration with UFMG.',
  },
  {
    organization: 'Synergia / UFMG',
    role: 'Java Developer',
    dates: '2008 — 2009',
    description:
      'Implemented use cases, tests, and fixes for the Minas Gerais public procurement portal.',
  },
] as const;

export const education = [
  { degree: 'PhD in Computer Science', institution: 'Universidade Federal de Minas Gerais', dates: '2011 — 2017' },
  { degree: "Master's in Computer Science", institution: 'Universidade Federal de Minas Gerais', dates: '2009 — 2011' },
  { degree: "Bachelor's in Computer Science", institution: 'Universidade Federal de Minas Gerais', dates: undefined },
] as const;

export interface Certification {
  title: string;
  issuer: string;
  earnedOn?: string;
  expiresOn?: string;
}

export const certifications: readonly Certification[] = [
  {
    title: 'Microsoft Certified: Azure AI Apps and Agents Developer Associate',
    issuer: 'Microsoft',
    earnedOn: '2026-06-30',
    expiresOn: '2027-06-30',
  },
  {
    title: 'Microsoft Certified: Machine Learning Operations Engineer Associate',
    issuer: 'Microsoft',
    earnedOn: '2026-07-08',
    expiresOn: '2027-07-08',
  },
  {
    title: 'Microsoft Certified: Azure AI Fundamentals',
    issuer: 'Microsoft',
    earnedOn: '2026-06-30',
  },
  {
    title: 'Certified Kubernetes Application Developer (CKAD)',
    issuer: 'The Linux Foundation / CNCF',
  },
  {
    title: 'IBM Cloud Pak for Data Solution Architect V2.5',
    issuer: 'IBM',
  },
  {
    title: 'IBM Watson Application Developer V3',
    issuer: 'IBM',
  },
];
