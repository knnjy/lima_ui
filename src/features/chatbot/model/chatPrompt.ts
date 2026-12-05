export interface ChatPromptRequest {
  prompt: string;
}

export interface ChatPromptResponse {
  response: string;
}

export interface ChatMessage {
  role: "assistant" | "user";
  text: string;
}
