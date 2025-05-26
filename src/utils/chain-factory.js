// src/utils/chain-factory.js
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { RunnableSequence, RunnablePassthrough } from "@langchain/core/runnables";

// Chain templates for different use cases
const TEMPLATES = {
  promptImprovement: `You are Prompt Perfect, an expert at improving prompts for AI systems.
    Analyze the following prompt and suggest improvements:
    
    Original Prompt: {userPrompt}
    
    Provide an improved version that:
    1. Is more specific and detailed
    2. Includes better context and examples
    3. Uses clearer language
    4. Addresses potential ambiguities
    
    Return your response in this format:
    <improved-prompt>
    Your improved prompt here
    </improved-prompt>
    <explanation>
    Brief explanation of your changes
    </explanation>`,
  
  contentExtraction: `Extract and summarize the key information from the following webpage content:
    
    Content: {pageContent}
    
    Provide a structured summary with the main points, any data or statistics, and key takeaways.
    Format your response in markdown.`,
  
  codeGeneration: `Generate code based on the following requirements:
    
    Requirements: {userRequirements}
    Language: {programmingLanguage}
    
    Provide clean, well-commented code that follows best practices.`
};

// Create appropriate chain based on the use case
export function createChain(chainType, model) {
  if (!TEMPLATES[chainType]) {
    throw new Error(`Chain type ${chainType} not supported`);
  }

  const prompt = ChatPromptTemplate.fromTemplate(TEMPLATES[chainType]);
  const outputParser = new StringOutputParser();

  const chain = RunnableSequence.from([
    prompt,
    model,
    outputParser
  ]);

  return chain;
}