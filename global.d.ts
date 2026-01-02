/// <reference types="node" />

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      OLLAMA_HOST?: string;
    }
  }
}

export {};

