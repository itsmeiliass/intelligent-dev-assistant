// src/data/documentation.ts
export const documentationData = {
  quality_score: {
    title: 'Quality Score',
    content: `The Quality Score is a composite metric (0-100) that evaluates your code's overall health:

🎯 80-100: Excellent - Well-structured, maintainable code
👍 60-79: Good - Solid code with minor improvements needed
⚠️ 40-59: Needs Work - Several areas require refactoring
🚨 0-39: Poor - Significant refactoring recommended

This score combines complexity, maintainability, and best practices.`
  },

  maintainability_index: {
    title: 'Maintainability Index',
    content: `The Maintainability Index measures how easy your code is to maintain and modify:

📊 Scale: 0-100 (higher is better)
• 85-100: Very maintainable
• 65-84: Moderately maintainable  
• 0-64: Difficult to maintain

Factors include: code complexity, documentation, and structure.`
  },

  cyclomatic_complexity: {
    title: 'Cyclomatic Complexity',
    content: `Cyclomatic Complexity measures how complex your code is by counting decision paths:

📈 Complexity Levels:
• 1-5: Simple (excellent)
• 6-10: Moderate (acceptable)
• 11-20: Complex (needs review)
• 20+: Very complex (refactor needed)

Lower complexity = easier to test and maintain.`
  },

  function_complexity: {
    title: 'Function Complexity',
    content: `Each function's individual complexity score:

✅ Low (1-5): Simple, focused functions
⚠️ Medium (6-10): Consider breaking into smaller functions
❌ High (10+): Complex logic - refactoring recommended

Ideal: Functions should do one thing well.`
  },

  comment_ratio: {
    title: 'Comment Ratio',
    content: `The ratio of comments to code lines:

📝 Good: 20-30% comments
⚖️ Balanced: Enough comments without over-documenting
⚠️ Low: Consider adding more documentation
📋 High: Maybe too many trivial comments

Good comments explain WHY, not WHAT.`
  }
};