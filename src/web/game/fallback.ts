import { Decision, GameEvent } from './types';

// Trimmed fallback decisions when AI is unavailable
export const FALLBACK_DECISIONS: Decision[] = [
  {
    id: 1,
    title: "Engineers Want to Rewrite Everything",
    description: "Your engineering team is convinced a complete rewrite will solve all problems. They're very passionate about this.",
    choices: [
      { 
        text: "Let them do it", 
        effects: { morale: 20, features: -2, bugs: -3 },
        resultText: "Team morale skyrockets! Feature velocity... not so much."
      },
      { 
        text: "Refuse outright", 
        effects: { morale: -15 },
        resultText: "Two engineers start 'casually' browsing LinkedIn."
      },
      { 
        text: "Compromise: One component", 
        effects: { morale: 5, features: -1 },
        resultText: "The compromise satisfies nobody equally."
      }
    ]
  },
  {
    id: 2,
    title: "VC Offers Meeting",
    description: "A mid-tier VC wants to chat. They've invested in 3 competitors and 2 have pivoted to crypto.",
    choices: [
      { 
        text: "Take the meeting", 
        effects: { hype: 10, cash: 100000 },
        resultText: "They're 'super excited' and will 'circle back soon.'"
      },
      { 
        text: "Ghost them", 
        effects: { morale: 5 },
        resultText: "Your team appreciates not wasting time on tire-kickers."
      },
      { 
        text: "Pivot to fit their thesis", 
        effects: { hype: 25, cash: 250000, features: -3 },
        resultText: "You pivoted to match their thesis. They invested!"
      }
    ]
  },
  {
    id: 3,
    title: "Improve Office Culture?",
    description: "The team keeps hinting about 'improving the office culture' while staring at empty corners.",
    choices: [
      { 
        text: "Buy something fun", 
        effects: { cash: -5000, morale: 15 },
        resultText: "Productivity drops 20%. Morale up 50%. Worth it?"
      },
      { 
        text: "No frivolous expenses", 
        effects: { morale: -5 },
        resultText: "You're officially 'that kind of startup.'"
      },
      { 
        text: "Get something cheaper", 
        effects: { cash: -500, morale: 8 },
        resultText: "Nobody uses it but it photographs well for recruiting."
      }
    ]
  },
  {
    id: 4,
    title: "Hire Growth Expert?",
    description: "A 'growth expert' with impressive credentials and a mysterious past wants to join.",
    choices: [
      { 
        text: "Hire them", 
        effects: { hype: 30, users: 5000, addEmployee: { name: 'Growth Gary', role: 'marketing', icon: '📈' } },
        resultText: "Your social presence explodes. Whether that's good..."
      },
      { 
        text: "Pass", 
        effects: {},
        resultText: "They join a competitor. They're crushing it. You feel nothing."
      },
      { 
        text: "Hire an intern instead", 
        effects: { hype: 5, users: 500, addEmployee: { name: 'Intern Ian', role: 'intern', icon: '🎒' } },
        resultText: "Surprisingly effective for someone learning on the job."
      }
    ]
  },
  {
    id: 5,
    title: "Ship or Delay?",
    description: "The release has known issues. Marketing already announced the launch date.",
    choices: [
      { 
        text: "Ship it!", 
        effects: { bugs: 8, features: 2, hype: 15, users: 2000 },
        resultText: "Users love the feature! Also complaints about the bugs."
      },
      { 
        text: "Delay launch", 
        effects: { hype: -20, bugs: -5 },
        resultText: "Marketing is furious. Users who still remember you appreciate it."
      },
      { 
        text: "Crunch weekend", 
        effects: { morale: -25, features: 2, bugs: 2 },
        resultText: "Shipped on time! Two team members are 'taking some time off.'"
      }
    ]
  },
  {
    id: 6,
    title: "Competitor Copying You",
    description: "A well-funded competitor just launched something suspiciously similar to yours.",
    choices: [
      { 
        text: "Call them out publicly", 
        effects: { hype: 20, morale: 10 },
        resultText: "The drama is ENGAGED. Your fans love it."
      },
      { 
        text: "Focus on building", 
        effects: { features: 1, morale: 5 },
        resultText: "You shipped while they were copying. Sigma grindset."
      },
      { 
        text: "Copy them back", 
        effects: { features: 2, bugs: 3 },
        resultText: "Welcome to feature parity warfare. Nobody wins."
      }
    ]
  },
  {
    id: 7,
    title: "Remote vs Office",
    description: "Half the team wants full remote. The other half misses 'spontaneous collaboration.'",
    choices: [
      { 
        text: "Go full remote", 
        effects: { cash: 10000, morale: 15 },
        resultText: "Office lease terminated. Team members are scattered worldwide."
      },
      { 
        text: "Require in-office", 
        effects: { morale: -20, removeEmployee: true },
        resultText: "One person quit. The rest are 'quiet quitting.'"
      },
      { 
        text: "Hybrid approach", 
        effects: { morale: -5 },
        resultText: "Nobody is happy. This is the way."
      }
    ]
  },
  {
    id: 8,
    title: "Pricing Strategy",
    description: "Your pricing model needs work. Free users cost money but could convert... eventually.",
    choices: [
      { 
        text: "Full freemium", 
        effects: { users: 10000, cash: -20000, hype: 15 },
        resultText: "User count explodes! Revenue stays disappointingly flat."
      },
      { 
        text: "Premium only", 
        effects: { users: -2000, cash: 50000, hype: -10 },
        resultText: "Fewer users but they actually pay. Revolutionary concept."
      },
      { 
        text: "Aggressive upsells", 
        effects: { users: 3000, cash: 15000, hype: -5, morale: -5 },
        resultText: "Users hate the popups. CFO loves the metrics."
      }
    ]
  },
  {
    id: 9,
    title: "Technical Debt",
    description: "The codebase is held together by duct tape and prayers. Team is getting twitchy.",
    choices: [
      { 
        text: "Refactoring sprint", 
        effects: { features: -2, bugs: -10, morale: 15 },
        resultText: "Code is clean! Only took 3 sprints and 47 arguments."
      },
      { 
        text: "Keep shipping features", 
        effects: { features: 2, bugs: 5, morale: -10 },
        resultText: "Shipped features! Tech lead's eye is twitching though."
      },
      { 
        text: "Hire consultant to fix it", 
        effects: { cash: -30000, bugs: -5 },
        resultText: "Consultant rewrote everything in their favorite framework."
      }
    ]
  },
  {
    id: 10,
    title: "Speaking Opportunity",
    description: "You've been invited to speak at a conference. 15 minute slot, 500 attendees, no pay.",
    choices: [
      { 
        text: "Accept and prepare", 
        effects: { hype: 25, morale: 5, cash: -2000 },
        resultText: "Standing ovation! Also 47 new connection requests."
      },
      { 
        text: "Decline politely", 
        effects: {},
        resultText: "That's 15 hours of prep time you didn't waste. Wise."
      },
      { 
        text: "Send a team member", 
        effects: { hype: 10, morale: 10 },
        resultText: "They crushed it. Now they want a promotion."
      }
    ]
  }
];

// Trimmed fallback events when AI is unavailable
export const FALLBACK_EVENTS: GameEvent[] = [
  {
    id: 1,
    title: "Competitor Raises Huge Round",
    description: "Your biggest competitor just raised a massive round at an insane valuation. They have barely any users and a cool logo.",
    effects: { morale: -15, hype: 10 },
    icon: "💰"
  },
  {
    id: 2,
    title: "Viral Post!",
    description: "Your product screenshot went viral! 'Finally someone fixed this problem' with thousands of shares.",
    effects: { hype: 30, users: 5000 },
    icon: "🐦"
  },
  {
    id: 3,
    title: "Surprise Infrastructure Bill",
    description: "Someone left something running in a loop. The bill this month is eye-watering. Classic.",
    effects: { cash: -20000 },
    icon: "☁️"
  },
  {
    id: 4,
    title: "Team Member Rage-Quit",
    description: "A team member quit over 'irreconcilable differences' about something trivial.",
    effects: { morale: -10, removeEmployee: true },
    icon: "🚪"
  },
  {
    id: 5,
    title: "Press Coverage",
    description: "A major tech publication wants to cover your launch! Their writer actually understands your product.",
    effects: { hype: 35, users: 3000 },
    icon: "📰"
  },
  {
    id: 6,
    title: "Investor Ghosted",
    description: "After multiple meetings and 'we're super excited,' the investor just... stopped responding.",
    effects: { morale: -20 },
    icon: "👻"
  },
  {
    id: 7,
    title: "Product Hunt Success",
    description: "You made #1 on Product Hunt! For a Tuesday. Still counts. Sort of.",
    effects: { hype: 25, users: 4000 },
    icon: "🏆"
  },
  {
    id: 8,
    title: "Production Down",
    description: "Everything is down. The main system corrupted. Backups are... when did we last test backups?",
    effects: { bugs: 10, users: -2000, hype: -15 },
    icon: "🔥"
  },
  {
    id: 9,
    title: "Poached by Big Tech",
    description: "A big company offered your best person 3x salary. They're 'exploring their options.'",
    effects: { morale: -15, removeEmployee: true },
    icon: "🎣"
  },
  {
    id: 10,
    title: "Unexpected Revenue",
    description: "An enterprise lead from months ago finally signed! They just needed 47 approval meetings.",
    effects: { cash: 50000, hype: 10 },
    icon: "💎"
  }
];

// Generate a simple name from the startup idea when AI fails
export const generateFallbackName = (idea: string): { name: string; tagline: string } => {
  // Extract key words from the idea
  const words = idea.toLowerCase()
    .replace(/[^a-z\s]/g, '')
    .split(' ')
    .filter(w => w.length > 3 && !['that', 'with', 'from', 'this', 'your', 'their', 'about', 'like', 'want', 'people', 'someone'].includes(w));
  
  const prefixes = ['Smart', 'Super', 'Ultra', 'Hyper', 'Neo', 'Meta', 'Omni', 'Sync', 'Flow'];
  const suffixes = ['ify', 'ly', 'io', 'Hub', 'App', 'Labs', 'AI', 'Tech'];
  
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
  
  // Try to use a word from the idea, otherwise use generic
  const baseWord = words.length > 0 
    ? words[Math.floor(Math.random() * words.length)].charAt(0).toUpperCase() + 
      words[Math.floor(Math.random() * words.length)].slice(1)
    : 'Venture';
  
  const name = `${prefix}${baseWord}${suffix}`;
  const tagline = `"Disrupting ${words[0] || 'everything'}, one ${words[1] || 'solution'} at a time"`;
  
  return { name, tagline };
};
