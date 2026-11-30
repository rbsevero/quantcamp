// Copy this module, author your course, then register it in registry.js.
// A course is content data; page components should not need course-specific edits.
export const exampleCourse = {
  minutes: 90,
  prerequisites: 'List concrete prerequisite knowledge and assumed notation.',
  outcomes: [
    'State an outcome that can be demonstrated by the learner.',
    'Connect the mathematics to a quantitative finance application.'
  ],
  lessons: [
    {
      id: 'example-concept',
      chapter: 'Chapter 1 · Foundations',
      title: 'A precise concept lesson',
      minutes: 30,
      summary: 'Explain what the lesson establishes and why the concept matters.',
      sections: [
        {
          heading: 'Definition and intuition',
          body: [
            'Define the objects and notation precisely. State the assumptions that make the result valid.',
            'Explain the intuition, then connect the result to a financial quantity, model, or decision.'
          ],
          formula: 'Write the key relationship and define every symbol.',
          note: 'Separate theorem conditions from modeling assumptions and empirical approximations.'
        },
        {
          heading: 'Worked example',
          body: [
            'Show each calculation step and keep units consistent.',
            'Interpret the numerical result and explain what it does not imply.'
          ],
          code: 'value = 2 + 2\nprint(value)'
        }
      ],
      knowledgeCheck: {
        prompt: 'Write a conceptual or numerical question.',
        choices: ['Option A', 'Option B', 'Option C', 'Option D'],
        answer: 1,
        explanation: 'Explain why the correct option is right and why the main distractor is wrong.'
      },
      codingExercise: {
        prompt: 'Describe the programming task and the required output variable.',
        starterCode: '# Write a small, testable solution here\nresult = None',
        testCode: 'assert result == 4',
        hint: 'Give a hint that guides the next reasoning step without revealing the full solution.',
        solutionCode: 'result = 4'
      }
    }
  ]
};
