
export interface HistoryStep {
  story: string;
  choices: string[];
  imageUrl: string | null;
  triggeringChoice: string | null;
}

export interface StoryApiResponse {
  story: string;
  choices: string[];
  imagePrompt: string;
  gameOver: boolean;
}

export interface GameState {
  story: string;
  choices: string[];
  imageUrl: string | null;
  isGenerating: boolean;
  gameOver: boolean;
  history: HistoryStep[];
}
