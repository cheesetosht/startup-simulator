import { Decision } from './types';

export const DECISIONS: Decision[] = [
  {
    id: 1,
    title: "Engineers Want to Rewrite in Rust",
    description: "Your engineering team is convinced Rust will solve all problems. They're very passionate about this.",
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
        text: "Compromise: One microservice", 
        effects: { morale: 5, features: -1 },
        resultText: "The auth service is now in Rust. Nobody can deploy it."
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
        resultText: "You're now an AI-blockchain-climate company. They invested!"
      }
    ]
  },
  {
    id: 3,
    title: "Ping Pong Table?",
    description: "The team keeps hinting about 'improving the office culture' while staring at empty corners.",
    choices: [
      { 
        text: "Buy the ping pong table", 
        effects: { cash: -5000, morale: 15 },
        resultText: "Productivity drops 20%. Morale up 50%. Worth it?"
      },
      { 
        text: "No frivolous expenses", 
        effects: { morale: -5 },
        resultText: "You're officially 'that kind of startup.'"
      },
      { 
        text: "Get a cheaper foosball table", 
        effects: { cash: -500, morale: 8 },
        resultText: "Nobody plays foosball but it photographs well for recruiting."
      }
    ]
  },
  {
    id: 4,
    title: "Hire Growth Hacker?",
    description: "A 'growth hacker' with 50k Twitter followers and a mysterious past wants to join.",
    choices: [
      { 
        text: "Hire them", 
        effects: { hype: 30, users: 5000, addEmployee: { name: 'Growth Gary', role: 'marketing', icon: '📈' } },
        resultText: "Your Twitter account now posts 47 times per day."
      },
      { 
        text: "Pass", 
        effects: {},
        resultText: "They join a competitor. They're crushing it. You feel nothing."
      },
      { 
        text: "Hire an intern instead", 
        effects: { hype: 5, users: 500, addEmployee: { name: 'Intern Ian', role: 'intern', icon: '🎒' } },
        resultText: "Surprisingly effective for someone who asks 'what is SEO?'"
      }
    ]
  },
  {
    id: 5,
    title: "Ship or Delay?",
    description: "The release has 47 known bugs. Marketing already announced the launch date.",
    choices: [
      { 
        text: "Ship it!", 
        effects: { bugs: 8, features: 2, hype: 15, users: 2000 },
        resultText: "Users love the feature! Also 1-star reviews about the crashes."
      },
      { 
        text: "Delay launch", 
        effects: { hype: -20, bugs: -5 },
        resultText: "Marketing is furious. Users who still remember you appreciate it."
      },
      { 
        text: "Crunch weekend", 
        effects: { morale: -25, features: 2, bugs: 2 },
        resultText: "Shipped on time! Two engineers are 'taking some time off.'"
      }
    ]
  },
  {
    id: 6,
    title: "Competitor Copying You",
    description: "A well-funded competitor just launched a feature suspiciously similar to yours.",
    choices: [
      { 
        text: "Tweet passive-aggressively", 
        effects: { hype: 20, morale: 10 },
        resultText: "The startup Twitter drama is ENGAGED. Your fans love it."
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
        resultText: "Office lease terminated. Engineers in Bali confirmed."
      },
      { 
        text: "Require in-office", 
        effects: { morale: -20, removeEmployee: true },
        resultText: "One engineer quit. The rest are 'quiet quitting.'"
      },
      { 
        text: "Hybrid (3 days)", 
        effects: { morale: -5 },
        resultText: "Nobody is happy. This is the way."
      }
    ]
  },
  {
    id: 8,
    title: "Freemium or Premium?",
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
        text: "Freemium with aggressive upsells", 
        effects: { users: 3000, cash: 15000, hype: -5, morale: -5 },
        resultText: "Users hate the popups. CFO loves the metrics."
      }
    ]
  },
  {
    id: 9,
    title: "Technical Debt",
    description: "The codebase is held together by duct tape and prayers. Engineers are getting twitchy.",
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
    title: "Conference Speaking Invite",
    description: "You've been invited to speak at StartupCon. 15 minute slot, 500 attendees, no pay.",
    choices: [
      { 
        text: "Accept and prepare", 
        effects: { hype: 25, morale: 5, cash: -2000 },
        resultText: "Standing ovation! Also 47 new LinkedIn connection requests."
      },
      { 
        text: "Decline politely", 
        effects: {},
        resultText: "That's 15 hours of prep time you didn't waste. Wise."
      },
      { 
        text: "Send your most charismatic engineer", 
        effects: { hype: 10, morale: 10 },
        resultText: "They crushed it. Now they want a promotion."
      }
    ]
  },
  {
    id: 11,
    title: "Bug Bounty Program",
    description: "Security researchers keep emailing about 'critical vulnerabilities' they found.",
    choices: [
      { 
        text: "Launch official program", 
        effects: { cash: -15000, bugs: -8, hype: 10 },
        resultText: "Bugs found: 47. Budget remaining: $0. Worth it."
      },
      { 
        text: "Ignore the emails", 
        effects: { bugs: 3 },
        resultText: "Those researchers are now posting on Twitter. Great."
      },
      { 
        text: "Offer 'swag and thanks'", 
        effects: { hype: -5 },
        resultText: "Security Twitter is roasting you. Fair, honestly."
      }
    ]
  },
  {
    id: 12,
    title: "Viral TikTok Opportunity",
    description: "Marketing found a Gen-Z intern who thinks they can make the product 'go viral on TikTok.'",
    choices: [
      { 
        text: "Let them cook", 
        effects: { hype: 40, users: 8000, morale: 5 },
        resultText: "3M views! Your enterprise B2B SaaS is now 'TikTok famous.'"
      },
      { 
        text: "We're a serious company", 
        effects: { morale: -5, hype: -5 },
        resultText: "Intern is disappointed. Your Boomer energy is showing."
      },
      { 
        text: "Approve with heavy oversight", 
        effects: { hype: 10, users: 1000 },
        resultText: "The 47 approval meetings killed the vibe. Mid content."
      }
    ]
  },
  {
    id: 13,
    title: "Acqui-hire Offer",
    description: "Big Tech wants to acqui-hire your team. Good money but the product dies.",
    choices: [
      { 
        text: "Accept the offer", 
        effects: { cash: 500000, hype: -30, morale: -20, features: -5 },
        resultText: "Team gets Big Tech salaries. Vision dies. Classic."
      },
      { 
        text: "Decline and keep building", 
        effects: { morale: 20, hype: 10 },
        resultText: "Team is loyal and energized. For now."
      },
      { 
        text: "Negotiate harder", 
        effects: { cash: 200000, hype: 5 },
        resultText: "They offered a 'strategic partnership' instead. Whatever that means."
      }
    ]
  },
  {
    id: 14,
    title: "Co-founder Conflict",
    description: "Your co-founder wants to pivot to AI. You think that's bandwagon jumping.",
    choices: [
      { 
        text: "Agree to AI pivot", 
        effects: { hype: 30, features: -3, users: -1000 },
        resultText: "You're now an 'AI-first' company. VCs are intrigued."
      },
      { 
        text: "Hold your ground", 
        effects: { morale: -15, hype: -10 },
        resultText: "Co-founder is passive-aggressive in Slack now."
      },
      { 
        text: "Add AI features only", 
        effects: { hype: 15, bugs: 3, features: 1 },
        resultText: "'Powered by AI' badge added. ChatGPT API integrated poorly."
      }
    ]
  },
  {
    id: 15,
    title: "Customer Success Crisis",
    description: "Your biggest customer is threatening to churn. They want a feature only they need.",
    choices: [
      { 
        text: "Build the feature", 
        effects: { cash: 20000, features: 1, bugs: 2, morale: -10 },
        resultText: "Feature shipped! It's used by exactly 1 customer."
      },
      { 
        text: "Let them churn", 
        effects: { cash: -15000, morale: 10, hype: -5 },
        resultText: "MRR dropped but so did the annoying Slack messages."
      },
      { 
        text: "Negotiate with roadmap promises", 
        effects: { cash: 10000, hype: 5 },
        resultText: "They're staying! Until Q3 when they remember your promise."
      }
    ]
  },
  {
    id: 16,
    title: "Equity Refresh",
    description: "Early employees are grumbling about their vesting schedules vs new hire packages.",
    choices: [
      { 
        text: "Refresh everyone's equity", 
        effects: { morale: 25 },
        resultText: "Team feels valued! Cap table is now a nightmare."
      },
      { 
        text: "Only refresh top performers", 
        effects: { morale: 5, removeEmployee: true },
        resultText: "One 'non-top performer' just handed in notice."
      },
      { 
        text: "Give promotions instead", 
        effects: { morale: 10, cash: -10000 },
        resultText: "Everyone is now a 'Senior Staff Principal' something."
      }
    ]
  },
  {
    id: 17,
    title: "Open Source Strategy",
    description: "Engineers want to open source a core library. Marketing sees 'thought leadership.'",
    choices: [
      { 
        text: "Open source it", 
        effects: { hype: 20, morale: 15, users: 3000 },
        resultText: "47 GitHub stars in week one! Hiring pipeline 10x'd."
      },
      { 
        text: "Keep it proprietary", 
        effects: { morale: -10 },
        resultText: "Competitor open sourced something similar the next week."
      },
      { 
        text: "Open core model", 
        effects: { hype: 10, users: 1000, cash: 5000 },
        resultText: "Free users up, enterprise confused about what's paid."
      }
    ]
  },
  {
    id: 18,
    title: "Series A Timing",
    description: "Runway is 8 months. Start fundraising now or push for better metrics first?",
    choices: [
      { 
        text: "Start fundraising now", 
        effects: { cash: 400000, hype: 15, runway: 6 },
        resultText: "Closed a round! Valuation lower than hoped but runway extended."
      },
      { 
        text: "Focus on metrics first", 
        effects: { features: 2, users: 3000 },
        resultText: "Metrics improved! Hope you have enough runway to show them."
      },
      { 
        text: "Do both simultaneously", 
        effects: { morale: -20, cash: 200000, features: 1 },
        resultText: "Team is burned out but you closed a bridge round."
      }
    ]
  },
  {
    id: 19,
    title: "Podcast Appearance",
    description: "A popular startup podcast wants you on. 2 hour recording commitment.",
    choices: [
      { 
        text: "Go on the podcast", 
        effects: { hype: 25, users: 1500 },
        resultText: "Great episode! Listeners loved your 'authentic vulnerability.'"
      },
      { 
        text: "Too busy building", 
        effects: { features: 1 },
        resultText: "Shipped a feature instead. Nobody noticed."
      },
      { 
        text: "Send co-founder", 
        effects: { hype: 15, morale: -5 },
        resultText: "They did great but mentioned a feature that doesn't exist."
      }
    ]
  },
  {
    id: 20,
    title: "AWS vs Self-Hosted",
    description: "AWS bills are insane. Engineering wants to migrate to bare metal.",
    choices: [
      { 
        text: "Stay on AWS", 
        effects: { cash: -25000 },
        resultText: "Bezos thanks you for your contribution to his yacht fund."
      },
      { 
        text: "Migrate to bare metal", 
        effects: { cash: 15000, bugs: 5, morale: 15 },
        resultText: "Bills dropped 80%! Site went down 3 times during migration."
      },
      { 
        text: "Optimize AWS usage", 
        effects: { cash: 10000, bugs: 2 },
        resultText: "Reserved instances bought! Hope your projections are right."
      }
    ]
  }
];
