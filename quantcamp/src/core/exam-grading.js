export function gradeNumericAnswer(question, submittedValue) {
  if (submittedValue === '' || submittedValue === null || submittedValue === undefined) {
    return { valid: false, score: 0, feedback: 'Enter a numerical answer before submitting.' };
  }
  const value = Number(submittedValue);
  if (!Number.isFinite(value)) return { valid: false, score: 0, feedback: 'Enter a finite numerical value.' };
  const correct = Math.abs(value - question.answer) <= question.tolerance;
  return {
    valid: true,
    score: correct ? 1 : 0,
    feedback: correct
      ? `Accepted: ${value}. ${question.why}`
      : `Your answer was ${value}. The reference value is ${question.answer}; accepted tolerance is ±${question.tolerance}. ${question.why}`
  };
}

export function gradeWrittenAnswer(question, submittedText) {
  const answer = String(submittedText || '').trim().toLowerCase();
  if (answer.length < 10) return { valid: false, score: 0, feedback: 'Write a little more before submitting.' };
  const criteria = Array.isArray(question.criteria) ? question.criteria : [];
  const matched = criteria.filter(term => answer.includes(String(term).toLowerCase()));
  const score = criteria.length ? matched.length / criteria.length : 0;
  return {
    valid: true,
    score,
    feedback: `Rubric coverage: ${matched.length}/${criteria.length} key concepts (${Math.round(score * 100)}%). Matched: ${matched.join(', ') || 'none'}. Reference guidance: ${question.reference} This is transparent keyword-based partial credit, not semantic or AI grading. ${question.why}`
  };
}

export function buildExamDiagnostics(questions, responses) {
  const responseMap = new Map((responses || []).map(response => [response.questionId, response]));
  return [...new Set((questions || []).map(question => question.topic))].map(topic => {
    const topicQuestions = questions.filter(question => question.topic === topic);
    const topicResponses = topicQuestions.map(question => responseMap.get(question.id)).filter(Boolean);
    const points = topicResponses.reduce((sum, response) => sum + response.score, 0);
    return {
      topic,
      points,
      total: topicQuestions.length,
      answered: topicResponses.length,
      percent: topicQuestions.length ? Math.round(points / topicQuestions.length * 100) : 0
    };
  });
}
