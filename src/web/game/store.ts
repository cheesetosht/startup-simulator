import { create } from 'zustand';
import { GameState, FounderType, Effects, Employee, GameOverReason, Decision, GameEvent, GeneratedContent } from './types';
import { DECISIONS } from './decisions';
import { EVENTS } from './events';
import { FALLBACK_DECISIONS, FALLBACK_EVENTS, generateFallbackName } from './fallback';
import { 
  STARTUP_NAME_PREFIXES, 
  STARTUP_NAME_SUFFIXES, 
  INITIAL_STATE, 
  BURN_RATE_PER_EMPLOYEE,
  WIN_CONDITIONS,
  ACQUIRERS,
  RANDOM_STARTUP_IDEAS
} from './constants';

const generateStartupName = (): string => {
  const prefix = STARTUP_NAME_PREFIXES[Math.floor(Math.random() * STARTUP_NAME_PREFIXES.length)];
  const suffix = STARTUP_NAME_SUFFIXES[Math.floor(Math.random() * STARTUP_NAME_SUFFIXES.length)];
  return `${prefix}${suffix}`;
};

const generateRandomIdea = (): string => {
  return RANDOM_STARTUP_IDEAS[Math.floor(Math.random() * RANDOM_STARTUP_IDEAS.length)];
};

// Simple hash function for caching
const hashString = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return `startup_cache_${Math.abs(hash).toString(16)}`;
};

// Cache functions
const getCachedContent = (idea: string): GeneratedContent | null => {
  try {
    const key = hashString(idea.toLowerCase().trim());
    const cached = localStorage.getItem(key);
    if (cached) {
      const parsed = JSON.parse(cached);
      // Check if cache is valid (has required fields)
      if (parsed.name && parsed.decisions && parsed.events) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Cache read error:', e);
  }
  return null;
};

const setCachedContent = (idea: string, content: GeneratedContent): void => {
  try {
    const key = hashString(idea.toLowerCase().trim());
    localStorage.setItem(key, JSON.stringify(content));
  } catch (e) {
    console.error('Cache write error:', e);
  }
};

let employeeIdCounter = 1;

interface GameStore extends GameState {
  generateNewName: () => void;
  setStartupIdea: (idea: string) => void;
  generateRandomIdea: () => void;
  setFounderType: (type: FounderType) => void;
  startGame: () => void;
  generateStartup: (idea: string, forceRegenerate?: boolean) => Promise<void>;
  makeChoice: (choiceIndex: number) => void;
  dismissEvent: () => void;
  endWeek: () => void;
  resetGame: () => void;
  getDecisions: () => Decision[];
  getEvents: () => GameEvent[];
}

export const useGameStore = create<GameStore>((set, get) => ({
  screen: 'start',
  companyName: generateStartupName(),
  startupIdea: '',
  tagline: '',
  founderType: 'technical',
  week: 1,
  cash: INITIAL_STATE.cash,
  burnRate: INITIAL_STATE.burnRate,
  runway: INITIAL_STATE.runway,
  hype: INITIAL_STATE.hype,
  morale: INITIAL_STATE.morale,
  employees: [{ id: 0, name: 'You', role: 'engineer', icon: '👤' }],
  features: INITIAL_STATE.features,
  bugs: INITIAL_STATE.bugs,
  users: INITIAL_STATE.users,
  pivots: INITIAL_STATE.pivots,
  totalRaised: INITIAL_STATE.totalRaised,
  currentDecision: null,
  currentEvent: null,
  gameOverReason: null,
  statChanges: {},
  usedDecisionIds: [],
  usedEventIds: [],
  isGenerating: false,
  generatedContent: null,
  usingFallback: false,
  generationError: null,

  generateNewName: () => set({ companyName: generateStartupName() }),
  
  setStartupIdea: (idea) => set({ startupIdea: idea }),
  
  generateRandomIdea: () => set({ startupIdea: generateRandomIdea() }),
  
  setFounderType: (type) => set({ founderType: type }),
  
  // Helper to get current decisions (generated or fallback)
  getDecisions: () => {
    const state = get();
    if (state.generatedContent?.decisions?.length) {
      return state.generatedContent.decisions;
    }
    return state.usingFallback ? FALLBACK_DECISIONS : DECISIONS;
  },

  // Helper to get current events (generated or fallback)
  getEvents: () => {
    const state = get();
    if (state.generatedContent?.events?.length) {
      return state.generatedContent.events;
    }
    return state.usingFallback ? FALLBACK_EVENTS : EVENTS;
  },
  
  // AI generation function
  generateStartup: async (idea: string, forceRegenerate = false) => {
    set({ 
      screen: 'loading', 
      isGenerating: true, 
      generationError: null,
      usingFallback: false 
    });

    // Check cache first (unless forcing regeneration)
    if (!forceRegenerate) {
      const cached = getCachedContent(idea);
      if (cached) {
        console.log('Using cached content for:', idea.substring(0, 50));
        set({
          generatedContent: cached,
          companyName: cached.name,
          tagline: cached.tagline,
          isGenerating: false,
          screen: 'game',
          week: 1,
          cash: INITIAL_STATE.cash,
          burnRate: INITIAL_STATE.burnRate,
          runway: INITIAL_STATE.runway,
          hype: INITIAL_STATE.hype,
          morale: INITIAL_STATE.morale,
          employees: [{ id: 0, name: 'You', role: 'engineer', icon: '👤' }],
          features: INITIAL_STATE.features,
          bugs: INITIAL_STATE.bugs,
          users: INITIAL_STATE.users,
          pivots: INITIAL_STATE.pivots,
          totalRaised: INITIAL_STATE.totalRaised,
          currentDecision: cached.decisions[0] || null,
          currentEvent: null,
          gameOverReason: null,
          statChanges: {},
          usedDecisionIds: cached.decisions[0] ? [cached.decisions[0].id] : [],
          usedEventIds: []
        });
        employeeIdCounter = 1;
        return;
      }
    }

    // Try API call with retry
    let attempts = 0;
    const maxAttempts = 2;

    while (attempts < maxAttempts) {
      attempts++;
      try {
        const response = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ startupIdea: idea })
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || `HTTP ${response.status}`);
        }

        const content = await response.json() as GeneratedContent;

        // Validate response
        if (!content.name || !content.decisions?.length || !content.events?.length) {
          throw new Error('Invalid response structure');
        }

        // Cache the successful response
        setCachedContent(idea, content);

        // Start the game with generated content
        employeeIdCounter = 1;
        set({
          generatedContent: content,
          companyName: content.name,
          tagline: content.tagline,
          isGenerating: false,
          screen: 'game',
          week: 1,
          cash: INITIAL_STATE.cash,
          burnRate: INITIAL_STATE.burnRate,
          runway: INITIAL_STATE.runway,
          hype: INITIAL_STATE.hype,
          morale: INITIAL_STATE.morale,
          employees: [{ id: 0, name: 'You', role: 'engineer', icon: '👤' }],
          features: INITIAL_STATE.features,
          bugs: INITIAL_STATE.bugs,
          users: INITIAL_STATE.users,
          pivots: INITIAL_STATE.pivots,
          totalRaised: INITIAL_STATE.totalRaised,
          currentDecision: content.decisions[0] || null,
          currentEvent: null,
          gameOverReason: null,
          statChanges: {},
          usedDecisionIds: content.decisions[0] ? [content.decisions[0].id] : [],
          usedEventIds: []
        });
        return;

      } catch (error) {
        console.error(`Generation attempt ${attempts} failed:`, error);
        
        if (attempts >= maxAttempts) {
          // Use fallback content
          console.log('Using fallback content after', attempts, 'failed attempts');
          const fallback = generateFallbackName(idea);
          
          employeeIdCounter = 1;
          set({
            generatedContent: {
              name: fallback.name,
              tagline: fallback.tagline,
              decisions: FALLBACK_DECISIONS,
              events: FALLBACK_EVENTS
            },
            companyName: fallback.name,
            tagline: fallback.tagline,
            isGenerating: false,
            usingFallback: true,
            generationError: error instanceof Error ? error.message : 'Generation failed',
            screen: 'game',
            week: 1,
            cash: INITIAL_STATE.cash,
            burnRate: INITIAL_STATE.burnRate,
            runway: INITIAL_STATE.runway,
            hype: INITIAL_STATE.hype,
            morale: INITIAL_STATE.morale,
            employees: [{ id: 0, name: 'You', role: 'engineer', icon: '👤' }],
            features: INITIAL_STATE.features,
            bugs: INITIAL_STATE.bugs,
            users: INITIAL_STATE.users,
            pivots: INITIAL_STATE.pivots,
            totalRaised: INITIAL_STATE.totalRaised,
            currentDecision: FALLBACK_DECISIONS[0] || null,
            currentEvent: null,
            gameOverReason: null,
            statChanges: {},
            usedDecisionIds: FALLBACK_DECISIONS[0] ? [FALLBACK_DECISIONS[0].id] : [],
            usedEventIds: []
          });
        }
      }
    }
  },

  // Legacy startGame now delegates to generateStartup
  startGame: () => {
    const state = get();
    if (state.startupIdea.trim()) {
      state.generateStartup(state.startupIdea);
    }
  },

  makeChoice: (choiceIndex) => {
    const state = get();
    if (!state.currentDecision) return;
    
    const choice = state.currentDecision.choices[choiceIndex];
    const effects = choice.effects;
    
    // Apply effects
    const newState = applyEffects(state, effects);
    
    // Calculate stat changes for animation
    const statChanges = {
      cash: effects.cash ? (effects.cash > 0 ? 'up' : 'down') : null,
      hype: effects.hype ? (effects.hype > 0 ? 'up' : 'down') : null,
      morale: effects.morale ? (effects.morale > 0 ? 'up' : 'down') : null,
      runway: effects.runway ? (effects.runway > 0 ? 'up' : 'down') : null
    } as GameState['statChanges'];
    
    set({
      ...newState,
      currentDecision: null,
      statChanges
    });
    
    // Clear stat changes after animation
    setTimeout(() => {
      set({ statChanges: {} });
    }, 500);
  },

  dismissEvent: () => {
    set({ currentEvent: null, screen: 'game' });
  },

  endWeek: () => {
    const state = get();
    const decisions = state.getDecisions();
    const events = state.getEvents();
    
    // Apply weekly costs
    const employeeCount = state.employees.length;
    const weeklyBurn = (employeeCount * BURN_RATE_PER_EMPLOYEE) / 4; // Monthly to weekly
    let newCash = state.cash - weeklyBurn;
    let newHype = state.hype;
    let newFeatures = state.features;
    
    // Apply founder bonuses
    if (state.founderType === 'visionary') {
      newHype = Math.min(100, newHype + 2);
    }
    if (state.founderType === 'technical' && state.week % 2 === 0) {
      newFeatures += 1;
    }
    
    // Calculate runway
    const monthlyBurn = employeeCount * BURN_RATE_PER_EMPLOYEE;
    const newRunway = monthlyBurn > 0 ? Math.floor(newCash / monthlyBurn) : 99;
    
    // Decay hype slightly
    newHype = Math.max(0, newHype - 1);
    
    // Random event (30% chance)
    const shouldTriggerEvent = Math.random() < 0.3;
    let newEvent: GameEvent | null = null;
    let newUsedEventIds = state.usedEventIds;
    
    if (shouldTriggerEvent) {
      const availableEvents = events.filter(e => !state.usedEventIds.includes(e.id));
      if (availableEvents.length > 0) {
        newEvent = availableEvents[Math.floor(Math.random() * availableEvents.length)];
      } else if (events.length > 0) {
        newEvent = events[Math.floor(Math.random() * events.length)];
      }
      if (newEvent) {
        newUsedEventIds = [...newUsedEventIds, newEvent.id];
      }
    }
    
    // Get new decision
    const availableDecisions = decisions.filter(d => !state.usedDecisionIds.includes(d.id));
    let newDecision: Decision | null = null;
    if (availableDecisions.length > 0) {
      newDecision = availableDecisions[Math.floor(Math.random() * availableDecisions.length)];
    } else if (decisions.length > 0) {
      newDecision = decisions[Math.floor(Math.random() * decisions.length)];
    }
    const newUsedDecisionIds = newDecision 
      ? [...state.usedDecisionIds, newDecision.id] 
      : state.usedDecisionIds;
    
    // Apply event effects if event occurred
    let eventEffectState = {
      cash: newCash,
      hype: newHype,
      morale: state.morale,
      features: newFeatures,
      bugs: state.bugs,
      users: state.users,
      employees: state.employees,
      totalRaised: state.totalRaised
    };
    
    if (newEvent) {
      const applied = applyEffects({ ...state, ...eventEffectState }, newEvent.effects);
      eventEffectState = {
        cash: applied.cash ?? eventEffectState.cash,
        hype: applied.hype ?? eventEffectState.hype,
        morale: applied.morale ?? eventEffectState.morale,
        features: applied.features ?? eventEffectState.features,
        bugs: applied.bugs ?? eventEffectState.bugs,
        users: applied.users ?? eventEffectState.users,
        employees: applied.employees ?? eventEffectState.employees,
        totalRaised: applied.totalRaised ?? eventEffectState.totalRaised
      };
    }
    
    // Check game over conditions
    let gameOverReason: GameOverReason | null = null;
    
    // Bankruptcy
    if (eventEffectState.cash <= 0) {
      gameOverReason = { type: 'bankruptcy' };
    }
    // Burnout
    else if (eventEffectState.morale <= 0) {
      gameOverReason = { type: 'burnout' };
    }
    // Fraud (high hype, low product)
    else if (eventEffectState.hype > 90 && eventEffectState.features < 3) {
      gameOverReason = { type: 'fraud' };
    }
    // IPO Win
    else if (state.week >= WIN_CONDITIONS.ipoWeek && 
             eventEffectState.cash >= WIN_CONDITIONS.ipoValuation / 10 &&
             eventEffectState.users >= 50000) {
      gameOverReason = { 
        type: 'ipo', 
        valuation: eventEffectState.cash * 20 + eventEffectState.users * 100 
      };
    }
    // Acquisition Win
    else if (eventEffectState.hype >= WIN_CONDITIONS.acquisitionHype && 
             eventEffectState.features >= WIN_CONDITIONS.acquisitionFeatures) {
      const buyer = ACQUIRERS[Math.floor(Math.random() * ACQUIRERS.length)];
      const amount = eventEffectState.hype * 100000 + eventEffectState.features * 500000 + eventEffectState.users * 50;
      gameOverReason = { type: 'acquisition', buyer, amount };
    }
    
    const newRunwayCalculated = monthlyBurn > 0 ? Math.floor(eventEffectState.cash / monthlyBurn) : 99;
    
    set({
      week: state.week + 1,
      cash: eventEffectState.cash,
      hype: eventEffectState.hype,
      morale: eventEffectState.morale,
      features: eventEffectState.features,
      bugs: eventEffectState.bugs,
      users: eventEffectState.users,
      employees: eventEffectState.employees,
      runway: newRunwayCalculated,
      burnRate: monthlyBurn,
      totalRaised: eventEffectState.totalRaised,
      currentDecision: gameOverReason ? null : (newDecision || null),
      currentEvent: newEvent,
      usedDecisionIds: newUsedDecisionIds,
      usedEventIds: newUsedEventIds,
      screen: gameOverReason ? 'gameover' : (newEvent ? 'event' : 'game'),
      gameOverReason
    });
  },

  resetGame: () => {
    employeeIdCounter = 1;
    set({
      screen: 'start',
      companyName: generateStartupName(),
      startupIdea: '',
      tagline: '',
      founderType: 'technical',
      week: 1,
      cash: INITIAL_STATE.cash,
      burnRate: INITIAL_STATE.burnRate,
      runway: INITIAL_STATE.runway,
      hype: INITIAL_STATE.hype,
      morale: INITIAL_STATE.morale,
      employees: [{ id: 0, name: 'You', role: 'engineer', icon: '👤' }],
      features: INITIAL_STATE.features,
      bugs: INITIAL_STATE.bugs,
      users: INITIAL_STATE.users,
      pivots: INITIAL_STATE.pivots,
      totalRaised: INITIAL_STATE.totalRaised,
      currentDecision: null,
      currentEvent: null,
      gameOverReason: null,
      statChanges: {},
      usedDecisionIds: [],
      usedEventIds: [],
      isGenerating: false,
      generatedContent: null,
      usingFallback: false,
      generationError: null
    });
  }
}));

function applyEffects(state: GameState, effects: Effects): Partial<GameState> {
  let newEmployees = [...state.employees];
  
  // Add employee
  if (effects.addEmployee) {
    const newEmployee: Employee = {
      id: employeeIdCounter++,
      ...effects.addEmployee
    };
    newEmployees.push(newEmployee);
  }
  
  // Remove employee (remove last non-founder)
  if (effects.removeEmployee && newEmployees.length > 1) {
    newEmployees = newEmployees.slice(0, -1);
  }
  
  // Business founder bonus on cash increases
  let cashChange = effects.cash || 0;
  if (state.founderType === 'business' && cashChange > 0) {
    cashChange += 20000;
  }
  
  // Track total raised (only positive cash changes count as "raised")
  const newTotalRaised = cashChange > 0 ? state.totalRaised + cashChange : state.totalRaised;
  
  return {
    cash: Math.max(0, state.cash + cashChange),
    hype: Math.max(0, Math.min(100, state.hype + (effects.hype || 0))),
    morale: Math.max(0, Math.min(100, state.morale + (effects.morale || 0))),
    features: Math.max(0, state.features + (effects.features || 0)),
    bugs: Math.max(0, state.bugs + (effects.bugs || 0)),
    users: Math.max(0, state.users + (effects.users || 0)),
    employees: newEmployees,
    runway: state.runway + (effects.runway || 0),
    totalRaised: newTotalRaised
  };
}
