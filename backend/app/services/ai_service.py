# app/services/ai_service.py
import requests
import logging
import time
from typing import Optional

logger = logging.getLogger(__name__)

class AIService:
    def __init__(self, api_key: Optional[str] = None):
        """
        Initialize AIService with Gemini API key.
        You can either pass api_key manually or use the default.
        """
        self.api_key = api_key or "" 
        if not self.api_key:
            logger.warning("❌ No Gemini API key provided. AI functions disabled.")
            self.use_ai = False
        else:
            self.use_ai = True

        self.model_id = "gemini-2.5-flash"
        self.base_url = "https://generativelanguage.googleapis.com/v1beta/models"

    def setup_api(self):
        """Validate that Gemini API is reachable and key is valid."""
        if not self.use_ai:
            logger.warning("❌ AI not enabled due to missing API key")
            return False

        test_url = f"{self.base_url}/{self.model_id}:generateContent"
        headers = {"x-goog-api-key": self.api_key, "Content-Type": "application/json"}
        payload = {"contents": [{"parts": [{"text": "Hello"}]}]}

        try:
            resp = requests.post(test_url, headers=headers, json=payload, timeout=10)
            if resp.status_code == 200:
                logger.info("✅ Gemini API key and endpoint validated")
                return True
            else:
                logger.error(f"❌ Gemini API validation failed: {resp.status_code}, {resp.text}")
                self.use_ai = False
                return False
        except Exception as e:
            logger.error(f"❌ Exception during Gemini API validation: {e}")
            self.use_ai = False
            return False

    def _generate_with_api(self, function_code: str, mode: str = "doc") -> Optional[str]:
        """Generate docstring or test via Gemini API."""
        if not self.use_ai:
            logger.warning("❌ AI not enabled")
            return None

        # Improved prompts with clear instructions
        if mode == "doc":
            prompt_text = f"""Generate ONLY a Python docstring for this function. Return ONLY the docstring content in triple quotes, no explanations, no examples, no additional text.

Function code:
{function_code}

Return format:
\"\"\"
[docstring content here]
\"\"\""""
        
        elif mode == "test":
            prompt_text = f"""Generate ONLY a pytest unit test function for this Python function. Return ONLY the test code, no explanations, no comments about the code, no additional text.

Function code:
{function_code}

Return format:
import pytest

def test_function_name():
    [test code here]"""
        
        elif mode == "refactor":
            prompt_text = f"""Refactor this {self._detect_language(function_code)} code. Return ONLY the refactored code, no explanations, no comments about changes, no additional text.

Code:
{function_code}

Return ONLY the refactored code:"""
        
        elif mode == "explain":
            prompt_text = f"""Explain this {self._detect_language(function_code)} code concisely. Return ONLY the explanation text, no code examples, no markdown formatting.

Code:
{function_code}

Return ONLY the explanation:"""
        else:
            return None

        url = f"{self.base_url}/{self.model_id}:generateContent"
        headers = {"x-goog-api-key": self.api_key, "Content-Type": "application/json"}
        body = {"contents": [{"parts": [{"text": prompt_text}]}]}

        max_retries = 3
        for attempt in range(max_retries):
            try:
                resp = requests.post(url, headers=headers, json=body, timeout=30)
                logger.info(f"🔄 Gemini attempt {attempt + 1}, status: {resp.status_code}")

                if resp.status_code == 200:
                    j = resp.json()
                    if "candidates" in j and len(j["candidates"]) > 0:
                        content = j["candidates"][0].get("content", {})
                        parts = content.get("parts", [])
                        if parts and "text" in parts[0]:
                            return self._clean_output(parts[0]["text"].strip(), mode)
                    if "text" in j:
                        return self._clean_output(j["text"].strip(), mode)
                elif resp.status_code in (401, 403):
                    logger.error("🔐 Authentication / access error on Gemini")
                    self.use_ai = False
                    break
                else:
                    logger.warning(f"❗ Non-200 response: {resp.status_code}, {resp.text}")
            except requests.exceptions.Timeout:
                logger.warning("❌ Gemini API request timed out, retrying...")
            except Exception as e:
                logger.error(f"❌ Gemini API error: {e}")

            time.sleep(2 * (attempt + 1))

        logger.error("❌ All Gemini generation attempts failed")
        return None

    def _detect_language(self, code: str) -> str:
        """Detect programming language from code snippet."""
        if "def " in code and ":" in code:
            return "Python"
        elif "function " in code or "const " in code or "let " in code:
            return "JavaScript"
        elif "public " in code or "private " in code or "class " in code:
            return "Java"
        elif "#include" in code or "using namespace" in code:
            return "C++"
        else:
            return "Python"  # default

    def _clean_output(self, output: str, mode: str) -> str:
        """Clean the AI output based on the mode."""
        if not output:
            return ""
            
        # Remove common prefixes that models sometimes add
        prefixes_to_remove = [
            "Here's the", "Here is the", "Certainly!", "Sure!", 
            "The refactored code:", "The explanation:", "The docstring:",
            "```python", "```", "The test code:"
        ]
        
        for prefix in prefixes_to_remove:
            if output.startswith(prefix):
                output = output[len(prefix):].strip()
        
        # Remove code block markers
        if output.startswith("```") and output.endswith("```"):
            lines = output.split('\n')
            if len(lines) > 2:
                output = '\n'.join(lines[1:-1]).strip()
        
        # For docstrings, ensure proper formatting
        if mode == "doc":
            output = self._clean_docstring(output)
        
        return output.strip()

    def _clean_docstring(self, docstring: str) -> str:
        """Ensure docstring has proper triple quotes."""
        if not docstring:
            return '"""\nTODO: Add documentation\n"""'
            
        # Remove existing triple quotes if present
        docstring = docstring.replace('"""', '')
        docstring = docstring.strip()
        
        # Add proper triple quotes
        if not docstring.startswith('"""'):
            docstring = f'"""{docstring}'
        if not docstring.endswith('"""'):
            docstring = f'{docstring}"""'
            
        return docstring

    # ---------------- Rule-Based Fallbacks ----------------
    def _generate_rule_based_doc(self, function_code: str, function_name: str) -> str:
        try:
            lines = function_code.strip().split('\n')
            if not lines:
                return '"""\nTODO: Add documentation\n"""'
            signature = lines[0]
            params = []
            if '(' in signature and ')' in signature:
                param_part = signature.split('(', 1)[1].rsplit(')', 1)[0]
                param_list = [p.strip() for p in param_part.split(',') if p.strip()]
                for param in param_list:
                    param_name = param.split('=')[0].strip() if '=' in param else param.strip()
                    if param_name and not param_name.startswith('*'):
                        params.append(param_name)
            doc_lines = ['"""', f"{function_name} function.", ""]
            if params:
                doc_lines.append("Args:")
                for param in params:
                    doc_lines.append(f"    {param}: Description of {param}.")
                doc_lines.append("")
            return_type = "Any"
            if "->" in signature:
                return_part = signature.split("->")[1].strip()
                return_type = return_part.split(":")[0].strip() if ":" in return_part else return_part
            doc_lines.append("Returns:")
            doc_lines.append(f"    {return_type}: Description of return value.")
            doc_lines.append('"""')
            return '\n'.join(doc_lines)
        except Exception:
            return '"""\nTODO: Add comprehensive documentation\n"""'

    def _generate_rule_based_test(self, function_code: str, function_name: str) -> str:
        try:
            signature = function_code.strip().split('\n')[0]
            params = []
            if '(' in signature and ')' in signature:
                param_part = signature.split('(', 1)[1].rsplit(')', 1)[0]
                params = [p.strip().split('=')[0].strip() for p in param_part.split(',') if p.strip()]
            test_code = ["import pytest", "", f"def test_{function_name}():"]

            if params:
                test_values = []
                for param in params:
                    if param in ['a', 'x', 'num1']:
                        test_values.append('5')
                    elif param in ['b', 'y', 'num2']:
                        test_values.append('3')
                    elif 'list' in param or 'array' in param:
                        test_values.append('[1, 2, 3]')
                    elif 'string' in param or 'str' in param or 'text' in param:
                        test_values.append('"test"')
                    else:
                        test_values.append('None')
                test_code.append(f"    result = {function_name}({', '.join(test_values)})")
                test_code.append("    assert result is not None")
            else:
                test_code.append(f"    result = {function_name}()")
                test_code.append("    assert result is not None")
            return '\n'.join(test_code)
        except Exception:
            return f'''import pytest

def test_{function_name}():
    result = {function_name}()
    assert result is not None
'''

    # ---------------- Public Methods ----------------
    def generate_documentation(self, function_code: str, function_name: str) -> str:
        print(f"🔍 Attempting Gemini doc generation for: {function_name}")
        ai_result = self._generate_with_api(function_code, "doc")
        if ai_result and self._is_valid_output(ai_result, "doc"):
            print(f"✅ USING Gemini for: {function_name}")
            return ai_result
        print(f"🔄 Falling back to rule-based for: {function_name}")
        return self._generate_rule_based_doc(function_code, function_name)

    def generate_test(self, function_code: str, function_name: str) -> str:
        print(f"🔍 Attempting Gemini test generation for: {function_name}")
        ai_result = self._generate_with_api(function_code, "test")
        if ai_result and self._is_valid_output(ai_result, "test"):
            print(f"✅ USING Gemini for: {function_name}")
            return ai_result
        print(f"🔄 Falling back to rule-based for: {function_name}")
        return self._generate_rule_based_test(function_code, function_name)

    def _is_valid_output(self, output: str, mode: str) -> bool:
        if not output or len(output.strip()) < 10:
            return False
        if mode == "doc":
            return any(k in output.lower() for k in ['"""', 'param', 'return', 'args'])
        elif mode == "test":
            return any(k in output.lower() for k in ['def test', 'assert', 'import pytest'])
        else:
            return True

    # ---------------- Refactor & Explain Methods ----------------
    def refactor_code(self, code: str, language: str = None) -> str:
        """Refactor code using AI with fallback."""
        if not language:
            language = self._detect_language(code)
            
        print(f"🔧 Attempting AI refactoring for {language}")
        ai_result = self._generate_with_api(code, "refactor")
        if ai_result and self._is_valid_output(ai_result, "refactor"):
            print(f"✅ USING AI refactoring for {language}")
            return ai_result
        print(f"🔄 Falling back to rule-based refactoring for {language}")
        return self._refactor_rule_based(code, language)

    def explain_code(self, code: str, language: str = None) -> str:
        """Explain code using AI with fallback."""
        if not language:
            language = self._detect_language(code)
            
        print(f"🔍 Attempting AI explanation for {language}")
        ai_result = self._generate_with_api(code, "explain")
        if ai_result and self._is_valid_output(ai_result, "explain"):
            print(f"✅ USING AI explanation for {language}")
            return ai_result
        print(f"🔄 Falling back to rule-based explanation for {language}")
        return self._explain_rule_based(code, language)

    def _refactor_rule_based(self, code: str, language: str) -> str:
        """Basic rule-based refactoring."""
        # Simple improvements that can be made without AI
        lines = code.split('\n')
        improved_lines = []
        
        for line in lines:
            # Remove trailing whitespace
            line = line.rstrip()
            # Simple indentation fix (you can expand this)
            if line and not line.startswith(' ') and not line.startswith('\t'):
                # This is a very basic "improvement"
                pass
            improved_lines.append(line)
            
        return '\n'.join(improved_lines)

    def _explain_rule_based(self, code: str, language: str) -> str:
        """Basic rule-based explanation."""
        lines = code.split('\n')
        function_count = sum(1 for line in lines if 'def ' in line or 'function ' in line)
        class_count = sum(1 for line in lines if 'class ' in line)
        
        explanation = f"This {language} code contains {len(lines)} lines"
        if function_count > 0:
            explanation += f", {function_count} function(s)"
        if class_count > 0:
            explanation += f", {class_count} class(es)"
        explanation += ". The code appears to be well-structured."
        
        return explanation


# Initialize AI service
ai_service = AIService()