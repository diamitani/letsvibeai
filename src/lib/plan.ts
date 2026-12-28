/** POP's five questions in plain words, and the text they turn into. No AI is used here. */
export const planQuestions = [
  { id: 'goal', question: 'What will someone be able to do that they can’t do today?', hint: 'Say who it is for.', example: 'Dog walkers can see today’s walks and mark each one done.', heading: 'Goal' },
  { id: 'steps', question: 'Walk through it. What happens first, and then?', hint: 'Picture one person using it.', example: 'They open it, see today’s list, tap a dog, then tap Done.', heading: 'How it works, step by step' },
  { id: 'parts', question: 'What does it need to remember or work out?', hint: 'Lists, totals, dates, scores.', example: 'Dog names, walk times, which walks are done, what each owner owes.', heading: 'It needs to remember or work out' },
  { id: 'have', question: 'What do you already have?', hint: 'Prices, names, wording. Leave out private details.', example: 'Three prices: 30 minutes $18, 45 minutes $24, 60 minutes $30.', heading: 'Use this real content' },
  { id: 'unsure', question: 'What are you not sure about yet?', hint: 'It is fine to leave this empty.', example: 'What should happen when a walk is cancelled?', heading: 'Not decided yet (choose something simple and tell me what you chose)' },
] as const;

export type Plan = Partial<Record<(typeof planQuestions)[number]['id'], string>>;
/** Five answers this long, with their headings, still fit in one Studio request. */
export const MAX_ANSWER = 600;

const answered = (plan: Plan) => planQuestions.flatMap((q) => {
  const text = plan[q.id]?.trim().slice(0, MAX_ANSWER);
  return text ? [`${q.heading}:\n${text}`] : [];
});

/** What goes to an app builder. Empty until there is at least one answer. */
export function buildBrief(plan: Plan): string {
  const parts = answered(plan);
  return parts.length ? ['Build this app.', ...parts, 'Keep the first version small and make it work well on a phone.'].join('\n\n') : '';
}

/** What goes to Claude with the POP skill, which asks for whatever is still missing. */
export function popPrompt(plan: Plan): string {
  const parts = answered(plan);
  return parts.length ? ['Use the POP skill to plan this project. Ask me only what is still missing, one question at a time, and explain any word a beginner might not know.', ...parts].join('\n\n') : '';
}
