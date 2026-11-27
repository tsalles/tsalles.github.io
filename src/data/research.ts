export const researchThemes = [
  {
    id: 'temporal-robustness',
    number: '01',
    title: 'Learning from evolving data',
    shortLabel: 'Temporal robustness',
    question: 'What happens when the data changes, but the model does not?',
    description:
      'Text collections evolve. The meaning and frequency of terms, the balance between classes, and the relevance of training examples all change over time. My work investigates these effects and develops classification strategies that account for them.',
    keywords: ['Temporal effects', 'Document classification', 'Experimental analysis'],
  },
  {
    id: 'ensemble-learning',
    number: '02',
    title: 'Better classifiers, together',
    shortLabel: 'Ensemble learning',
    question: 'How can complementary learners make classification more effective?',
    description:
      'High-dimensional, noisy data challenges even strong learning algorithms. This line of work explores Random Forests, neighborhood-based learning, boosting, and stacking, including BROOF and LazyNN_RF.',
    keywords: ['Random Forests', 'Boosting & stacking', 'High-dimensional data'],
  },
  {
    id: 'retrieval-augmented-classification',
    number: '03',
    title: 'Retrieval meets classification',
    shortLabel: 'Retrieval & classification',
    question: 'How do we find the right answer in a very large label space?',
    description:
      'Ranking and retrieval offer useful ways to approach classification at scale. Recent coauthored work explores extreme multi-label classification through sparse and dense retrieval, label-space reduction, and RAG-enriched labels.',
    keywords: ['Information retrieval', 'Extreme multi-label learning', 'RAG-Labels'],
  },
] as const;

export type ResearchThemeId = (typeof researchThemes)[number]['id'];
