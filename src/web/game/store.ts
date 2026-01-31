import { create } from 'zustand';
import { GameState, FounderType, Effects, Employee, GameOverReason } from './types';
import { DECISIONS } from './decisions';
import { EVENTS } from './events';
import { 
  STARTUP_NAME_PREFIXES, 
  STARTUP_NAME_SUFFIXES, 
  INITIAL_STATE, 
  BURN_RATE_PER_EMPLOYEE,
  WIN_CONDITIONS,
  ACQUIRERS,
  EMPLOYEE_NAMES,
  EMPLOYEE_ICONS,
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

const getRandomDecision = (usedIds: number[]): ReturnType<typeof DECISIONS.find> => {
  const available = DECISIONS.filter(d => !usedIds.includes(d.id));
  if (available.length === 0) return DECISIONS[Math.floor(Math.random() * DECISIONS.length)];
  return available[Math.floor(Math.random() * available.length)];
};

const getRandomEvent = (usedIds: number[]): ReturnType<typeof EVENTS.find> => {
  const available = EVENTS.filter(e => !usedIds.includes(e.id));
  if (available.length === 0) return EVENTS[Math.floor(Math.random() * EVENTS.length)];
  return available[Math.floor(Math.random() * available.length)];
};

let employeeIdCounter = 1;

interface GameStore extends GameState {
  generateNewName: () => void;
  setStartupIdea: (idea: string) => void;
  generateRandomIdea: () => void;
  setFounderType: (type: FounderType) => void;
  startGame: () => void;
  makeChoice: (choiceIndex: number) => void;
  dismissEvent: () => void;
  endWeek: () => void;
  resetGame: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  screen: 'start',
  companyName: generateStartupName(),
  startupIdea: '',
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

  generateNewName: () => set({ companyName: generateStartupName() }),
  
  setStartupIdea: (idea) => set({ startupIdea: idea }),
  
  generateRandomIdea: () => set({ startupIdea: generateRandomIdea() }),
  
  setFounderType: (type) => set({ founderType: type }),
  
  startGame: () => {
    const state = get();
    const decision = getRandomDecision([]);
    employeeIdCounter = 1;
    
    set({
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
      currentDecision: decision || null,
      currentEvent: null,
      gameOverReason: null,
      statChanges: {},
      usedDecisionIds: decision ? [decision.id] : [],
      usedEventIds: []
    });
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
    let newEvent = null;
    let newUsedEventIds = state.usedEventIds;
    
    if (shouldTriggerEvent) {
      newEvent = getRandomEvent(state.usedEventIds);
      if (newEvent) {
        newUsedEventIds = [...newUsedEventIds, newEvent.id];
      }
    }
    
    // Get new decision
    const newDecision = getRandomDecision(state.usedDecisionIds);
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
      usedEventIds: []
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
