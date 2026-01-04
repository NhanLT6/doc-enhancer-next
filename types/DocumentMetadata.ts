export interface DocumentMetadata {
  summary: string; // 3-5 sentence summary of the document
  styleGuide: {
    tone: string; // e.g., "formal technical", "conversational", "academic"
    vocabulary: string[]; // 10-15 domain-specific terms used consistently
    perspective: string; // "first-person", "third-person", "imperative"
    technicalLevel: string; // "beginner", "intermediate", "expert"
    commonPatterns: string[]; // Recurring sentence structures or phrases
  };
  keyTerms: string[]; // Important technical terms, product names, acronyms to preserve
  documentType: string; // e.g., "API documentation", "user guide", "technical specification"
}
