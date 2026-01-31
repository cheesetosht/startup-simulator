export interface GeneratedContent {
  name: string;
  tagline: string;
  decisions: Decision[];
  events: GameEvent[];
}

export interface GameState {
  screen: 'start' | 'loading' | 'game' | 'event' | 'gameover';
  companyName: string;
  startupIdea: string;
  tagline: string;
  founderType: FounderType;
  week: number;
  cash: number;
  burnRate: number;
  runway: number;
  hype: number;
  morale: number;
  employees: Employee[];
  features: number;
  bugs: number;
  users: number;
  pivots: number;
  totalRaised: number;
  currentDecision: Decision | null;
  currentEvent: GameEvent | null;
  gameOverReason: GameOverReason | null;
  statChanges: StatChanges;
  usedDecisionIds: number[];
  usedEventIds: number[];
  isGenerating: boolean;
  generatedContent: GeneratedContent | null;
  usingFallback: boolean;
  generationError: string | null;
}

export type FounderType = 'technical' | 'business' | 'visionary';

export interface Employee {
  id: number;
  name: string;
  role: 'engineer' | 'designer' | 'marketing' | 'sales' | 'intern';
  icon: string;
}

export interface Decision {
  id: number;
  title: string;
  description: string;
  choices: Choice[];
}

export interface Choice {
  text: string;
  effects: Effects;
  resultText: string;
}

export interface Effects {
  cash?: number;
  hype?: number;
  morale?: number;
  features?: number;
  bugs?: number;
  users?: number;
  addEmployee?: Omit<Employee, 'id'>;
  removeEmployee?: boolean;
  runway?: number;
}

export interface GameEvent {
  id: number;
  title: string;
  description: string;
  effects: Effects;
  icon: string;
}

export interface StatChanges {
  cash?: 'up' | 'down' | null;
  hype?: 'up' | 'down' | null;
  morale?: 'up' | 'down' | null;
  runway?: 'up' | 'down' | null;
}

export type GameOverReason = 
  | { type: 'bankruptcy' }
  | { type: 'burnout' }
  | { type: 'fraud' }
  | { type: 'ipo'; valuation: number }
  | { type: 'acquisition'; buyer: string; amount: number };

export const FOUNDER_BONUSES: Record<FounderType, { stat: keyof Effects; description: string }> = {
  technical: { stat: 'features', description: '+1 feature/week' },
  business: { stat: 'cash', description: '+$20k/fundraise' },
  visionary: { stat: 'hype', description: '+5 hype/week' }
};
