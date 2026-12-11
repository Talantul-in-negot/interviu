export type Difficulty = 'easy' | 'medium' | 'hard';

export type Category =
  | 'oop'
  | 'collections'
  | 'java8'
  | 'design-patterns'
  | 'maven'
  | 'spring'
  | 'sql'
  | 'jpa-hibernate'
  | 'rest-api'
  | 'testing'
  | 'tools'
  | 'cloud-docker'
  | 'angular'
  | 'ai-python'
  | 'clean-code-solid';

export interface Question {
  id: string;
  text: string;
  category: Category;
  difficulty: Difficulty;
  tags: string[];
  answerMd: string;
  interviewerNote?: string;
  followUps?: string[];
  /** true for questions the user added themselves (vs. the seed bank) */
  custom?: boolean;
}

export const CATEGORY_LABELS: Record<Category, string> = {
  oop: 'OOP (Java)',
  collections: 'Java Collections',
  java8: 'Java 7 & 8 / Streams',
  'design-patterns': 'Design Patterns',
  maven: 'Maven',
  spring: 'Spring Framework',
  sql: 'SQL & baze de date',
  'jpa-hibernate': 'JPA & Hibernate',
  'rest-api': 'Web Services & REST',
  testing: 'Unit Testing',
  tools: 'Git, SonarQube, Jira',
  'cloud-docker': 'Cloud, Docker, Kubernetes',
  angular: 'UI — Angular',
  'ai-python': 'AI & Python',
  'clean-code-solid': 'Clean Code & SOLID',
};

export const CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[];
