"""
utils.py — Answer evaluation using Groq LLM (replaces Ollama)
"""
import re
import json
import os
from typing import Optional

try:
    from groq import Groq
    groq_client = Groq(api_key=os.environ.get("GROQ_API_KEY", ""))
except ImportError:
    groq_client = None

def generate_questions_from_jd(position: str, interview_type: str = "Technical Interview") -> Optional[list]:
    """Generate 5 interview questions dynamically using Groq LLM based on role and interview type."""
    prompt = f"""You are an expert technical interviewer hiring for: {position}.
The interview type is: {interview_type}.

Generate exactly 5 distinct interview questions tailored to this role and interview type.
- If it's a System Design interview, focus heavily on scaling, architecture, and design tradeoffs.
- If it's a Culture Fit/Behavioral interview, focus on situational questions, teamwork, and conflict resolution.
- If it's a Technical interview, focus on deep technical concepts, algorithms, and domain knowledge relevant to {position}.

Output EXCLUSIVELY a JSON array of objects with this shape:
[
  {{"question": "<the question text>", "difficulty": "medium", "passing_threshold": 60}}
]
Include exactly 5 objects. Ensure valid JSON. Do not return any text outside the JSON array."""

    if groq_client is None:
        return None

    for attempt in range(2):
        try:
            response = groq_client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[{"role": "user", "content": prompt}],
                temperature=0.7,
                max_tokens=1000,
            )
            content = response.choices[0].message.content.strip()
            
            # Clean up markdown code blocks if LLM adds them
            if content.startswith("```"):
                content = content.replace("```json", "").replace("```", "").strip()
                
            questions = json.loads(content)
            if isinstance(questions, list) and len(questions) >= 1:
                # Format to match internal pool structure
                for q in questions:
                    q.setdefault("ans", "")
                    q.setdefault("score", "")
                    q.setdefault("feedback", "")
                    q.setdefault("difficulty", "medium")
                    q.setdefault("passing_threshold", 55)
                return questions[:5]
        except Exception as e:
            print(f"❌ Failed to generate questions (attempt {attempt+1}): {e}")

    return None


def analyze_response_llm(answer: str, question: str, difficulty: str = "medium") -> dict:
    """Evaluate candidate's answer using Groq LLM. Returns {score, feedback}."""
    if not answer or len(answer.strip()) < 10:
        return {"score": 0, "feedback": "Answer too short or empty. No score awarded."}

    prompt = f"""You are a technical interviewer. Evaluate the candidate's response.
Difficulty: {difficulty}
Question: {question}
Answer: {answer}

Scoring Guidance:
- EASY: basic correctness. 65+ if clear understanding.
- MEDIUM: practical depth & examples. 55+ if reasonable implementation detail.
- HARD: architectural / advanced depth. 50+ if comprehensive.
Penalize off-topic, filler, or shallow buzzword-only answers.

Return ONLY valid JSON with this exact structure:
{{"score": <0-100 integer>, "feedback": "<detailed feedback>"}}
No extra keys, no markdown, no commentary outside JSON."""

    for attempt in range(1, 3):
        try:
            if groq_client is None:
                raise RuntimeError("Groq client not initialized — check GROQ_API_KEY")

            response = groq_client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[{"role": "user", "content": prompt}],
                temperature=0.3,
                max_tokens=400,
            )
            content = response.choices[0].message.content.strip()

            # Try JSON parse
            try:
                obj = json.loads(content)
                score = int(obj.get("score", 0))
                feedback = str(obj.get("feedback", "")).strip()
                if 0 <= score <= 100 and feedback:
                    return {"score": score, "feedback": feedback, "attempts": attempt}
            except Exception:
                pass

            # Fallback regex
            score_match = re.search(r'"score"\s*:\s*(\d+)', content)
            feedback_match = re.search(r'"feedback"\s*:\s*"([^"]+)"', content)
            if score_match and feedback_match:
                score_val = int(score_match.group(1))
                if 0 <= score_val <= 100:
                    return {"score": score_val, "feedback": feedback_match.group(1), "attempts": attempt}

        except Exception as e:
            print(f"❌ LLM Evaluation Error (attempt {attempt}): {e}")
            continue

    return {"score": 0, "feedback": "Answer could not be evaluated. No score awarded.", "attempts": 2}


def update_difficulty(current: str, score: int, passing_threshold: int) -> str:
    """Adjust difficulty based on score vs threshold."""
    levels = ["easy", "medium", "hard"]
    idx = levels.index(current) if current in levels else 0
    if score >= passing_threshold + 25 and idx == 0:
        return "hard"
    elif score >= passing_threshold + 10 and idx < 2:
        return levels[idx + 1]
    elif score < passing_threshold - 5 and idx > 0:
        return levels[idx - 1]
    return current


def calculate_final_score(questions: list, expected_total_questions: int = 5) -> dict:
    """Calculate weighted final score. Unanswered = 0 penalty."""
    total_weighted_score = 0
    total_weight = 0
    passed_questions = 0
    answered_questions = 0

    difficulty_weights = {"easy": 1.0, "medium": 1.5, "hard": 2.0}

    for q in questions:
        if q.get("score") is not None and q.get("score") != "":
            score = int(q["score"])
            weight = difficulty_weights.get(q.get("difficulty", "medium"), 1.0)
            threshold = q.get("passing_threshold", 50)
            total_weighted_score += score * weight
            total_weight += weight
            answered_questions += 1
            if score >= threshold:
                passed_questions += 1

    unanswered = expected_total_questions - answered_questions
    if unanswered > 0:
        total_weight += difficulty_weights["medium"] * unanswered

    if total_weight == 0:
        return {"final_score": 0, "pass_rate": 0, "overall_status": "No answers evaluated"}

    final_score = round(total_weighted_score / total_weight, 1)
    pass_rate = round((passed_questions / expected_total_questions) * 100, 1) if expected_total_questions > 0 else 0

    if pass_rate >= 80:
        overall_status = "Excellent"
    elif pass_rate >= 60:
        overall_status = "Good"
    elif pass_rate >= 40:
        overall_status = "Fair"
    else:
        overall_status = "Needs Improvement"

    return {
        "final_score": final_score,
        "pass_rate": pass_rate,
        "overall_status": overall_status,
        "questions_answered": answered_questions,
        "questions_passed": passed_questions,
        "total_questions": expected_total_questions,
    }
