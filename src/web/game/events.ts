import { GameEvent } from './types';

export const EVENTS: GameEvent[] = [
  {
    id: 1,
    title: "Competitor Raises $50M",
    description: "Your biggest competitor just raised $50M at a $500M valuation. They have 3 users and a cool logo.",
    effects: { morale: -15, hype: 10 },
    icon: "💰"
  },
  {
    id: 2,
    title: "Viral Tweet!",
    description: "Your product screenshot went viral! 'Finally someone fixed [common problem]' with 10k retweets.",
    effects: { hype: 30, users: 5000 },
    icon: "🐦"
  },
  {
    id: 3,
    title: "AWS Bill Surprise",
    description: "Someone left a Lambda running in a loop. The bill this month: $20,000. Classic.",
    effects: { cash: -20000 },
    icon: "☁️"
  },
  {
    id: 4,
    title: "Engineer Rage-Quit",
    description: "Senior engineer quit over 'irreconcilable differences' about tabs vs spaces. They used spaces.",
    effects: { morale: -10, removeEmployee: true },
    icon: "🚪"
  },
  {
    id: 5,
    title: "TechCrunch Coverage",
    description: "TechCrunch wants to cover your launch! Their writer seems to actually understand your product.",
    effects: { hype: 35, users: 3000 },
    icon: "📰"
  },
  {
    id: 6,
    title: "Investor Ghosted",
    description: "After 5 meetings, 3 partner intros, and 'we're super excited,' the VC just... stopped responding.",
    effects: { morale: -20 },
    icon: "👻"
  },
  {
    id: 7,
    title: "Product Hunt Launch",
    description: "You made #1 on Product Hunt! For a Tuesday. Still counts. Sort of.",
    effects: { hype: 25, users: 4000 },
    icon: "🏆"
  },
  {
    id: 8,
    title: "Server Fire",
    description: "Production is down. The main database corrupted. Backups are... when did we last test backups?",
    effects: { bugs: 10, users: -2000, hype: -15 },
    icon: "🔥"
  },
  {
    id: 9,
    title: "Poached by FAANG",
    description: "Google offered your best engineer 3x salary. They're 'exploring their options.'",
    effects: { morale: -15, removeEmployee: true },
    icon: "🎣"
  },
  {
    id: 10,
    title: "Unexpected Revenue",
    description: "Enterprise lead from 6 months ago finally signed! They just needed 47 approval meetings.",
    effects: { cash: 50000, hype: 10 },
    icon: "💎"
  },
  {
    id: 11,
    title: "Security Incident",
    description: "Someone found an exposed S3 bucket with test data. At least it wasn't production... mostly.",
    effects: { hype: -20, bugs: 5 },
    icon: "🔓"
  },
  {
    id: 12,
    title: "Office Snack Crisis",
    description: "The office ran out of LaCroix. Productivity has plummeted. Engineers are becoming feral.",
    effects: { morale: -10, cash: -500 },
    icon: "🥤"
  },
  {
    id: 13,
    title: "Influencer Shoutout",
    description: "A tech influencer with 500k followers mentioned you're their 'new favorite tool.'",
    effects: { hype: 40, users: 8000 },
    icon: "⭐"
  },
  {
    id: 14,
    title: "Intern Fixed Critical Bug",
    description: "The intern found and fixed a year-old bug in their first week. Senior devs are questioning everything.",
    effects: { bugs: -5, morale: 10 },
    icon: "🎒"
  },
  {
    id: 15,
    title: "Legal Threat",
    description: "A company with a similar name sent a cease and desist. Their lawyers bill $800/hour.",
    effects: { cash: -10000, morale: -10 },
    icon: "⚖️"
  },
  {
    id: 16,
    title: "Customer Love",
    description: "A customer wrote a blog post about how your product 'changed their workflow forever.'",
    effects: { hype: 15, morale: 15, users: 1000 },
    icon: "❤️"
  },
  {
    id: 17,
    title: "Y Combinator Rejection",
    description: "YC rejected your application. The feedback: 'Market seems interesting.' That's it. That's the feedback.",
    effects: { morale: -20, hype: -5 },
    icon: "📧"
  },
  {
    id: 18,
    title: "Hackathon Win",
    description: "Your team won a hackathon with a feature prototype! It's completely unrelated to your product.",
    effects: { morale: 20, hype: 10, bugs: 3 },
    icon: "🏅"
  },
  {
    id: 19,
    title: "Stripe Integration Featured",
    description: "Stripe featured your integration in their newsletter. The 'big time' feels closer.",
    effects: { hype: 20, users: 2000 },
    icon: "💳"
  },
  {
    id: 20,
    title: "Co-founder Drama",
    description: "Your co-founder liked a tweet from a competitor. The entire company noticed.",
    effects: { morale: -15 },
    icon: "😰"
  }
];
