export type DomainId = 'java' | 'python' | 'ml' | 'genai' | 'claude' | 'backend' | 'cloud';

export interface CategoryDef {
  id: string;
  label: string;
  /** Optional subdomain. Categories of one group must be next to each other; they show under one heading in the pickers. */
  group?: string;
}

export interface DomainDef {
  id: DomainId;
  label: string;
  /** Short description used on the home page, e.g. "întrebări despre {description}". */
  description: string;
  categories: CategoryDef[];
}

export const DOMAINS: DomainDef[] = [
  {
    id: 'java',
    label: 'Java / Spring',
    description: 'Java, Spring, SQL și Angular',
    categories: [
      { id: 'oop', label: 'OOP (Java)', group: 'Java' },
      { id: 'collections', label: 'Java Collections', group: 'Java' },
      { id: 'java8', label: 'Java 7 & 8 / Streams', group: 'Java' },
      { id: 'design-patterns', label: 'Design Patterns', group: 'Java' },
      { id: 'clean-code-solid', label: 'Clean Code & SOLID', group: 'Java' },
      { id: 'testing', label: 'Unit Testing', group: 'Java' },
      { id: 'spring', label: 'Spring Framework', group: 'Spring' },
      { id: 'jpa-hibernate', label: 'JPA & Hibernate', group: 'Spring' },
      { id: 'rest-api', label: 'Web Services & REST', group: 'Spring' },
      { id: 'sql', label: 'SQL & baze de date', group: 'SQL' },
      { id: 'angular', label: 'UI — Angular', group: 'Frontend' },
      { id: 'maven', label: 'Maven', group: 'Unelte & DevOps' },
      { id: 'tools', label: 'Git, SonarQube, Jira', group: 'Unelte & DevOps' },
      { id: 'cloud-docker', label: 'Cloud, Docker, Kubernetes', group: 'Unelte & DevOps' },
    ],
  },
  {
    id: 'python',
    label: 'Python',
    description: 'Python',
    categories: [
      { id: 'py-basics', label: 'Bazele limbajului' },
      { id: 'py-functions', label: 'Funcții, generatoare, decoratori' },
      { id: 'py-oop', label: 'OOP în Python' },
      { id: 'py-internals', label: 'Internals: memorie, hashing, typing' },
      { id: 'py-concurrency', label: 'Concurență: GIL, threads, async' },
      { id: 'py-practice', label: 'Excepții, fișiere, module, testare' },
      { id: 'py-data', label: 'Pandas & NumPy' },
      { id: 'py-coding', label: 'Probleme de cod' },
    ],
  },
  {
    id: 'ml',
    label: 'Machine Learning',
    description: 'Machine Learning și Deep Learning',
    categories: [
      { id: 'ml-fundamentals', label: 'Fundamente ML' },
      { id: 'ml-algorithms', label: 'Algoritmi clasici' },
      { id: 'ml-unsupervised', label: 'Clustering & reducerea dimensionalității' },
      { id: 'ml-metrics', label: 'Metrici, evaluare & statistică' },
      { id: 'ml-deep-learning', label: 'Deep Learning' },
      { id: 'ml-nlp', label: 'NLP clasic' },
      { id: 'ml-rl', label: 'Reinforcement Learning' },
      { id: 'ml-production', label: 'ML în producție' },
    ],
  },
  {
    id: 'genai',
    label: 'GenAI & LLM',
    description: 'GenAI, LLM, RAG și agenți',
    categories: [
      { id: 'llm-fundamentals', label: 'Fundamente LLM & Transformers' },
      { id: 'prompting', label: 'Prompt engineering' },
      { id: 'embeddings-vectordb', label: 'Embeddings & baze vectoriale' },
      { id: 'rag', label: 'RAG' },
      { id: 'graphrag', label: 'GraphRAG & knowledge graphs' },
      { id: 'agents', label: 'Agenți & orchestrare' },
      { id: 'llm-frameworks', label: 'Framework-uri (LangChain, LlamaIndex...)' },
      { id: 'llm-eval', label: 'Evaluarea LLM & RAG' },
      { id: 'fine-tuning', label: 'Fine-tuning & serving' },
      { id: 'llm-security', label: 'Securitate & guardrails' },
    ],
  },
  {
    id: 'claude',
    label: 'Claude',
    description: 'Claude și ecosistemul Anthropic',
    categories: [
      { id: 'claude-models-api', label: 'Modele & Messages API' },
      { id: 'claude-tool-use', label: 'Tool use & structured outputs' },
      { id: 'claude-prompting', label: 'Prompting & extended thinking' },
      { id: 'claude-cost-perf', label: 'Prompt caching, batching, costuri' },
      { id: 'claude-agents', label: 'Agent SDK, Claude Code & skills' },
      { id: 'mcp', label: 'MCP & protocoale de agenți' },
    ],
  },
  {
    id: 'backend',
    label: 'FastAPI & Backend',
    description: 'FastAPI și backend',
    categories: [
      { id: 'fastapi', label: 'FastAPI' },
      { id: 'pydantic', label: 'Pydantic & validare' },
      { id: 'api-design', label: 'Design de API & HTTP' },
      { id: 'auth-security', label: 'Autentificare & autorizare' },
      { id: 'data-infra', label: 'Baze de date, cache & mesagerie' },
    ],
  },
  {
    id: 'cloud',
    label: 'Cloud & DevOps',
    description: 'Cloud și DevOps',
    categories: [
      { id: 'docker', label: 'Docker & containere' },
      { id: 'kubernetes', label: 'Kubernetes' },
      { id: 'cloud-fundamentals', label: 'Cloud: compute, storage, IAM' },
      { id: 'cicd', label: 'CI/CD & Git' },
      { id: 'secrets-config', label: 'Configurare & secrete' },
      { id: 'observability', label: 'Observabilitate & operare' },
    ],
  },
];

export const DEFAULT_DOMAIN: DomainId = 'java';

export const DOMAIN_BY_ID = new Map(DOMAINS.map((d) => [d.id, d]));

export const DOMAIN_OF_CATEGORY: Record<string, DomainId> = Object.fromEntries(
  DOMAINS.flatMap((d) => d.categories.map((c) => [c.id, d.id])),
);

export function isDomainId(x: unknown): x is DomainId {
  return typeof x === 'string' && DOMAIN_BY_ID.has(x as DomainId);
}
