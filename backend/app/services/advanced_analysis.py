# app/services/advanced_analysis.py
import ast
from radon.complexity import cc_visit
from radon.metrics import mi_visit
from radon.raw import analyze
import lizard
from typing import Dict, List, Any
import numpy as np


class AdvancedCodeAnalysis:
    def __init__(self):
        self.metrics_history = {}

    def analyze_code_quality(self, code: str, language: str = "python") -> Dict[str, Any]:
        if language != "python":
            return {"error": "Advanced analysis currently only supports Python"}

        try:
            complexity_analysis = self._radon_analysis(code)
            lizard_analysis = self._lizard_analysis(code)
            ast_analysis = self._ast_analysis(code)

            quality_score = self._calculate_quality_score(
                complexity_analysis,
                lizard_analysis,
                ast_analysis
            )

            return {
                "quality_score": quality_score,
                "radon_metrics": complexity_analysis,
                "lizard_metrics": lizard_analysis,
                "ast_metrics": ast_analysis,
                "recommendations": self._generate_recommendations(
                    complexity_analysis,
                    lizard_analysis,
                    ast_analysis
                )
            }

        except Exception as e:
            return {"error": f"Advanced analysis failed: {str(e)}"}

    def _radon_analysis(self, code: str) -> Dict[str, Any]:
        try:
            complexities = cc_visit(code)
            cc_scores = [c.complexity for c in complexities]

            mi_score = mi_visit(code, multi=True)
            raw_metrics = analyze(code)

            return {
                "cyclomatic_complexity": {
                    "average": float(np.mean(cc_scores)) if cc_scores else 0,
                    "max": max(cc_scores) if cc_scores else 0,
                    "functions": [{"name": c.name, "complexity": c.complexity} for c in complexities]
                },
                "maintainability_index": mi_score,
                "raw_metrics": {
                    "lines": raw_metrics.loc,
                    "comments": raw_metrics.comments,
                    "blank_lines": raw_metrics.blank,
                    "comment_ratio": raw_metrics.comments / raw_metrics.loc if raw_metrics.loc > 0 else 0
                }
            }
        except Exception as e:
            return {"error": f"Radon analysis failed: {str(e)}"}

    def _lizard_analysis(self, code: str) -> Dict[str, Any]:
        try:
            analysis = lizard.analyze_file.analyze_source_code("temp.py", code)

            return {
                "function_count": len(analysis.function_list),
                "average_nloc": analysis.average_nloc,
                "average_token_count": analysis.average_token_count,
                "function_metrics": [
                    {
                        "name": func.name,
                        "nloc": func.nloc,
                        "complexity": func.cyclomatic_complexity,
                        "token_count": func.token_count,
                        "parameter_count": func.parameter_count
                    }
                    for func in analysis.function_list
                ]
            }
        except Exception as e:
            return {"error": f"Lizard analysis failed: {str(e)}"}

    def _ast_analysis(self, code: str) -> Dict[str, Any]:
        try:
            tree = ast.parse(code)

            function_count = 0
            class_count = 0
            import_count = 0
            depth_levels = []

            def get_depth(node, current=0):
                max_depth = current
                for child in ast.iter_child_nodes(node):
                    if isinstance(child, (ast.FunctionDef, ast.ClassDef, ast.If, ast.For, ast.While)):
                        max_depth = max(max_depth, get_depth(child, current + 1))
                return max_depth

            for node in ast.walk(tree):
                if isinstance(node, ast.FunctionDef):
                    function_count += 1
                    depth_levels.append(get_depth(node))
                elif isinstance(node, ast.ClassDef):
                    class_count += 1
                    depth_levels.append(get_depth(node))
                elif isinstance(node, (ast.Import, ast.ImportFrom)):
                    import_count += 1

            return {
                "function_count": function_count,
                "class_count": class_count,
                "import_count": import_count,
                "average_depth": float(np.mean(depth_levels)) if depth_levels else 0,
                "max_depth": max(depth_levels) if depth_levels else 0
            }

        except Exception as e:
            return {"error": f"AST analysis failed: {str(e)}"}

    def _calculate_quality_score(self, radon_metrics, lizard_metrics, ast_metrics):
        score = 100.0

        avg_cc = radon_metrics.get("cyclomatic_complexity", {}).get("average", 0)
        max_cc = radon_metrics.get("cyclomatic_complexity", {}).get("max", 0)
        mi = radon_metrics.get("maintainability_index", 100)
        avg_nloc = lizard_metrics.get("average_nloc", 0)
        max_depth = ast_metrics.get("max_depth", 0)

        if avg_cc > 10:
            score -= (avg_cc - 10) * 2
        if max_cc > 15:
            score -= (max_cc - 15) * 1.5

        if mi < 70:
            score -= (70 - mi) * 1.5
        elif mi > 85:
            score += 3

        if avg_nloc > 20:
            score -= (avg_nloc - 20) * 0.5

        if max_depth > 3:
            score -= (max_depth - 3) * 2

        return max(min(score, 100), 0)

    def _generate_recommendations(self, radon_metrics, lizard_metrics, ast_metrics):
        recommendations = []

        avg_cc = radon_metrics.get("cyclomatic_complexity", {}).get("average", 0)
        max_cc = radon_metrics.get("cyclomatic_complexity", {}).get("max", 0)
        if avg_cc > 7:
            recommendations.append("Refactor functions with high cyclomatic complexity")
        if max_cc > 12:
            recommendations.append("Simplify the most complex functions")

        mi = radon_metrics.get("maintainability_index", 100)
        if mi < 70:
            recommendations.append("Add comments and improve code documentation")

        avg_nloc = lizard_metrics.get("average_nloc", 0)
        if avg_nloc > 20:
            recommendations.append("Break long functions into smaller, focused methods")

        max_depth = ast_metrics.get("max_depth", 0)
        if max_depth > 3:
            recommendations.append("Reduce nested loops and conditionals for readability")

        for func in lizard_metrics.get("function_metrics", []):
            if func.get("parameter_count", 0) > 5:
                recommendations.append(f"Reduce parameters for function '{func['name']}'")

        return recommendations


# Instance globale
advanced_analysis_service = AdvancedCodeAnalysis()
