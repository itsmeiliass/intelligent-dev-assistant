// src/components/FAQSection.tsx
import React, { JSX, useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { ChevronDown, ChevronUp, Code, Cpu, GitBranch, BarChart3, Zap, BookOpen, Search } from 'lucide-react';
import '../App.css'

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  icon: React.ReactNode;
}

const FAQSection: React.FC = () => {
  const [openItems, setOpenItems] = useState<Set<string>>(new Set(['what-is-ida']));
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const { theme } = useTheme();

  // Create icon components first
  const ZapIcon = () => React.createElement(Zap, { size: 20 });
  const CodeIcon = () => React.createElement(Code, { size: 20 });
  const BarChartIcon = () => React.createElement(BarChart3, { size: 20 });
  const CpuIcon = () => React.createElement(Cpu, { size: 20 });
  const GitBranchIcon = () => React.createElement(GitBranch, { size: 20 });
  const BookOpenIcon = () => React.createElement(BookOpen, { size: 20 });
  const SearchIcon = () => React.createElement(Search, { size: 20 });

  const faqData: FAQItem[] = [
    {
      id: 'what-is-ida',
      question: 'What is Intelligent Developer Assistant (IDA)?',
      answer: `Intelligent Developer Assistant (IDA) is an AI-powered platform that combines static code analysis with generative AI to help developers improve code quality and productivity.

**Key Capabilities:**
• Multi-level Code Analysis (Basic AST + Advanced metrics)
• Pattern & Anti-pattern Detection
• AI-powered Documentation & Test Generation
• Code Refactoring & Explanation
• GitHub Integration
• Quality Scoring & Recommendations

The system uses a hybrid approach - deterministic rules + fine-tuned AI models for maximum reliability.`,
      category: 'overview',
      icon: React.createElement(ZapIcon)
    },
    {
      id: 'pattern-detection',
      question: 'What patterns and anti-patterns can IDA detect?',
      answer: `**DESIGN PATTERNS:**
🏭 Factory Pattern - Centralized object creation
👑 Singleton Pattern - Single instance enforcement  
👀 Observer Pattern - Notification mechanisms
🎯 Strategy Pattern - Interchangeable algorithms
🎨 Decorator Pattern - Dynamic functionality addition

**ANTI-PATTERNS:**
⚠️ God Object - Classes with 10+ methods
🍝 Spaghetti Code - Disorganized, coupled logic
🔢 Magic Numbers - Hard-coded numerical values
📏 Long Method - Functions >50 lines
📋 Duplicate Code - >30% line duplication`,
      category: 'analysis',
      icon: React.createElement(CodeIcon)
    },
    {
      id: 'code-metrics',
      question: 'What code quality metrics does IDA provide?',
      answer: `**RADON METRICS:**
• Cyclomatic Complexity - Code path complexity
• Maintainability Index - Overall maintainability score
• Raw Metrics - LOC, comments, blank lines ratios

**LIZARD METRICS:**
• NLOC - Number of Lines of Code
• Token Count - Code complexity indicator
• Parameter Count - Function interface complexity
• Function Complexity - Individual analysis

**AST-BASED METRICS:**
• Structure Analysis - Classes, functions, imports
• Nesting Depth - Code hierarchy complexity
• Code Organization - Project structure

**COMPOSITE SCORING:**
• Quality Score (0-100) - Overall code health
• Recommendations - Actionable improvements`,
      category: 'analysis',
      icon: React.createElement(BarChartIcon)
    },
    {
      id: 'ai-models',
      question: 'Which AI models does IDA use?',
      answer: `**CORE AI MODELS:**

⭐ StarCoder2 (Fine-tuned)
• Primary Model: bigcode/starcoder2-1b
• Fine-tuning: LoRA (Low-Rank Adaptation)
• Specialization: Docstring generation
• Performance: 70.2% accuracy

**BENCHMARKED MODELS:**
• GPT-2 - 27% success rate (baseline)
• CodeBERT - 42% success rate
• StarCoder Base - Pre-fine-tuning baseline

**FINE-TUNING DETAILS:**
• Method: LoRA (r=16, lora_alpha=32)
• Trainable Params: 7.1M (0.62% of total)
• Training Time: ~2.5 hours (1000 steps)
• Platform: Google Colab + Hugging Face`,
      category: 'technology',
      icon: React.createElement(CpuIcon)
    },
    {
      id: 'github-integration',
      question: 'How does GitHub integration work?',
      answer: `**GITHUB FEATURES:**

🔐 Authentication
• OAuth 2.0 GitHub integration
• Secure JWT token management
• Seamless login experience

📁 Repository Access
• Direct file import from GitHub URLs
• Raw file content analysis
• Public repository support

🔄 Workflow Integration
• Continuous analysis capabilities
• Pull request integration ready
• Team collaboration features

**Benefits:**
• No manual copy-pasting
• Direct source analysis
• Version control integration
• Team quality monitoring`,
      category: 'integration',
      icon: React.createElement(GitBranchIcon)
    },
    {
      id: 'getting-started',
      question: 'How do I get started with IDA?',
      answer: `**QUICK START GUIDE:**

1. **ACCESS THE PLATFORM**
   • Continue as Guest (no login required)
   • Sign in with GitHub (recommended)
   • Email registration available

2. **SUBMIT YOUR CODE**
   • Paste Code - Direct code input
   • GitHub URL - Import from repository
   • Upload File - .py file upload

3. **CHOOSE ANALYSIS TYPE**
   • Basic Analysis - Structure overview
   • Advanced Analysis - Full metrics
   • Pattern Detection - Design patterns
   • AI Generation - Docs & tests

4. **REVIEW RESULTS**
   • Interactive results display
   • Quality scores & recommendations
   • AI-generated improvements

**Pro Tip**: Start with "Basic Analysis" for quick insights, then use "Advanced Analysis" for detailed metrics.`,
      category: 'getting-started',
      icon: React.createElement(BookOpenIcon)
    },
    {
      id: 'architecture',
      question: 'What is the technical architecture?',
      answer: `**TECHNOLOGY STACK:**

**Frontend (React/TypeScript)**
• Modern, responsive UI
• Real-time results display
• Theme support (light/dark)

**Backend (FastAPI + Uvicorn)**
• High-performance Python API
• Async request handling
• Virtual environment isolation

**Analysis Engine**
• AST Parser - Python syntax tree analysis
• Radon - Complexity & maintainability metrics
• Lizard - Advanced code metrics
• Pattern Matcher - Regex + heuristic rules

**AI Services**
• Hugging Face Integration - Model deployment
• Fine-tuned StarCoder - Specialized generation
• Fallback System - Rule-based backup

**Database & Storage**
• PostgreSQL - User data & history
• JWT Authentication - Secure access
• Analysis History - Track all operations`,
      category: 'technology',
      icon: React.createElement(CpuIcon)
    }
  ];

  const categories = [
    { id: 'all', name: 'All Questions', count: faqData.length },
    { id: 'overview', name: 'Overview', count: faqData.filter(item => item.category === 'overview').length },
    { id: 'analysis', name: 'Code Analysis', count: faqData.filter(item => item.category === 'analysis').length },
    { id: 'technology', name: 'Technology', count: faqData.filter(item => item.category === 'technology').length },
    { id: 'integration', name: 'Integration', count: faqData.filter(item => item.category === 'integration').length },
    { id: 'getting-started', name: 'Getting Started', count: faqData.filter(item => item.category === 'getting-started').length },
  ];

  const toggleItem = (id: string) => {
    const newOpenItems = new Set(openItems);
    if (newOpenItems.has(id)) {
      newOpenItems.delete(id);
    } else {
      newOpenItems.add(id);
    }
    setOpenItems(newOpenItems);
  };

  const filteredFAQs = faqData.filter(item => {
    const matchesSearch = item.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.answer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const formatAnswer = (answer: string) => {
    const lines = answer.split('\n');
    const formattedLines: JSX.Element[] = [];
    
    lines.forEach((line, index) => {
      if (line.startsWith('**') && line.endsWith('**')) {
        formattedLines.push(
          React.createElement('div', { 
            key: index, 
            className: "faq-answer-title" 
          }, line.replace(/\*\*/g, ''))
        );
      }
      else if (line.startsWith('⭐ ')) {
        formattedLines.push(
          React.createElement('div', { 
            key: index, 
            className: "faq-answer-featured" 
          }, line)
        );
      }
      else if (line.match(/^[1-9]\. /)) {
        formattedLines.push(
          React.createElement('div', { 
            key: index, 
            className: "faq-answer-step" 
          }, line)
        );
      }
      else if (line.startsWith('• ') || line.startsWith('- ')) {
        formattedLines.push(
          React.createElement('div', { 
            key: index, 
            className: "faq-answer-bullet" 
          }, [
            React.createElement('span', { 
              key: 'bullet', 
              className: "faq-bullet-point" 
            }, '•'),
            React.createElement('span', { 
              key: 'text' 
            }, line.substring(2))
          ])
        );
      }
      else if (line.trim() === '') {
        formattedLines.push(React.createElement('br', { key: index }));
      }
      else if (line.includes(':')) {
        const [label, value] = line.split(':');
        if (value) {
          formattedLines.push(
            React.createElement('div', { 
              key: index, 
              className: "faq-answer-key-value" 
            }, [
              React.createElement('span', { 
                key: 'key', 
                className: "faq-answer-key" 
              }, label + ':'),
              React.createElement('span', { 
                key: 'value', 
                className: "faq-answer-value" 
              }, value)
            ])
          );
        } else {
          formattedLines.push(
            React.createElement('div', { 
              key: index, 
              className: "faq-answer-text" 
            }, line)
          );
        }
      }
      else {
        formattedLines.push(
          React.createElement('div', { 
            key: index, 
            className: "faq-answer-text" 
          }, line)
        );
      }
    });
    
    return formattedLines;
  };

  return React.createElement('div', { 
    className: `faq-container ${theme === 'light' ? 'light-theme' : 'dark-theme'}` 
  }, [
    React.createElement('div', { 
      key: 'header',
      className: "faq-header" 
    }, [
      React.createElement('h1', { 
        key: 'title',
        className: "faq-title" 
      }, 'Frequently Asked Questions'),
      React.createElement('p', { 
        key: 'subtitle',
        className: "faq-subtitle" 
      }, 'Everything you need to know about Intelligent Developer Assistant')
    ]),
    
    React.createElement('div', { 
      key: 'search',
      className: "faq-search" 
    }, [
      React.createElement(SearchIcon, { 
        key: 'search-icon',
        className: "faq-icon" 
      }),
      React.createElement('input', {
        key: 'search-input',
        type: "text",
        placeholder: "Search questions...",
        value: searchTerm,
        onChange: (e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value),
        className: "faq-search-input"
      })
    ]),
    
    React.createElement('div', { 
      key: 'categories',
      className: "faq-categories" 
    }, 
      categories.map(cat => 
        React.createElement('button', {
          key: cat.id,
          className: `faq-category-btn ${selectedCategory === cat.id ? 'active' : ''}`,
          onClick: () => setSelectedCategory(cat.id)
        }, `${cat.name} (${cat.count})`)
      )
    ),
    
    React.createElement('div', { 
      key: 'items',
      className: "faq-items" 
    }, 
      filteredFAQs.map(item => 
        React.createElement('div', { 
          key: item.id,
          className: `faq-item ${openItems.has(item.id) ? 'open' : ''}` 
        }, [
          React.createElement('button', {
            key: 'question',
            className: "faq-question",
            onClick: () => toggleItem(item.id)
          }, [
            React.createElement('div', { 
              key: 'content',
              className: "faq-question-content" 
            }, [
              React.createElement('div', { 
                key: 'icon',
                className: "faq-icon" 
              }, item.icon),
              React.createElement('span', { 
                key: 'text',
                className: "faq-question-text" 
              }, item.question)
            ]),
            openItems.has(item.id) ? 
              React.createElement(ChevronUp, { key: 'icon-up' }) : 
              React.createElement(ChevronDown, { key: 'icon-down' })
          ]),
          openItems.has(item.id) && 
            React.createElement('div', { 
              key: 'answer',
              className: "faq-answer" 
            }, 
              React.createElement('div', { 
                className: "faq-answer-content" 
              }, formatAnswer(item.answer))
            )
        ])
      )
    ),
    
    filteredFAQs.length === 0 && 
      React.createElement('div', { 
        key: 'no-results',
        className: "faq-no-results" 
      }, [
        React.createElement(SearchIcon, { 
          key: 'icon',
          className: "faq-no-results-icon" 
        }),
        React.createElement('p', { key: 'text' }, 'No questions found matching your search.'),
        React.createElement('div', {
          key: 'clear',
          className: "faq-clear-filters",
          onClick: () => { setSearchTerm(''); setSelectedCategory('all'); }
        }, 'Clear filters')
      ]),
    
    React.createElement('div', { 
      key: 'contact',
      className: "faq-contact" 
    }, [
      React.createElement('h3', { 
        key: 'title',
        className: "faq-contact-title" 
      }, 'Still have questions?'),
      React.createElement('p', { 
        key: 'content',
        className: "faq-contact-content" 
      }, 'Can\'t find the answer you\'re looking for? Please contact our team.'),
      React.createElement('button', { 
        key: 'button',
        className: "faq-contact-btn" 
      }, 'Contact Support')
    ])
  ]);
};

export default FAQSection;