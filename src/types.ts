export enum RitualStep {
  GROUNDING = 'grounding',
  JOURNALING = 'journaling',
  INTENTION = 'intention',
  SEVERING = 'severing',
  CLEANSING = 'cleansing',
  CLOSING = 'closing'
}

export interface RitualState {
  step: RitualStep;
  journalEntry: string;
  intention: string;
  blessing: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}
