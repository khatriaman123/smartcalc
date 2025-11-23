
export interface Point {
  x: number;
  y: number;
}

export interface Stroke {
  points: Point[];
  color: string;
  width: number;
}

export interface CalcResult {
  expression: string;
  result: string | number;
  error?: string;
}

export interface RelatedConcept {
  topic: string;
  founder: string;
  description: string;
  link: string;
}

export interface TextMathResult {
  answer: string;
  explanation: string;
  relatedConcepts?: RelatedConcept[];
}

export enum Theme {
  LIGHT = 'light',
  DARK = 'dark',
}
