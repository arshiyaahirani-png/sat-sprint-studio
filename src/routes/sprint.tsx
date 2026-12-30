import { createFileRoute } from '@tanstack/react-router';
import { SprintAndLog, type MistakeEntry, type PracticeExamRecord } from '@/components/SprintAndLog';
import { useStudy } from '@/components/study/StudyProvider';
import { pageHead } from '@/lib/page-head';
import { todayStr } from '@/lib/storage';

export const Route = createFileRoute('/sprint')({
  head: () => pageHead('Micro-Sprint'),
  component: SprintPage,
});

function SprintPage() {
  const { progress, saveProgress } = useStudy();
  const mistakes: MistakeEntry[] = progress.mistakes.map((mistake) => ({
    id: mistake.id,
    createdAt: mistake.date,
    section: mistake.subject,
    topic: mistake.topic,
    prompt: mistake.question,
    yourAnswer: 'Missed in practice',
    correctAnswer: mistake.choices[mistake.answerIndex] ?? 'Unknown',
    timeSpentSec: 0,
    flaggedSlow: false,
  }));

  const recordMistake = (entry: MistakeEntry) => {
    const id = `mistake-sprint-${entry.id}`;
    if (progress.mistakes.some((mistake) => mistake.id === id)) return;
    saveProgress({
      ...progress,
      xp: progress.xp + 10,
      mistakes: [
        {
          id,
          date: todayStr(),
          subject: entry.section,
          topic: entry.topic,
          question: entry.prompt,
          choices: [entry.yourAnswer, entry.correctAnswer],
          answerIndex: 1,
          explanation: 'Review the highlighted answer and explanation in the sprint.',
          desmosFix: false,
          resolved: false,
        },
        ...progress.mistakes,
      ],
    });
  };

  const addExam = (exam: PracticeExamRecord) => {
    saveProgress({
      ...progress,
      practiceExams: [...(progress.practiceExams ?? []), exam],
    });
  };

  return (
    <SprintAndLog
      mistakes={mistakes}
      exams={progress.practiceExams ?? []}
      onRecordMistake={recordMistake}
      onAddExam={addExam}
      onAskDoubt={(prompt) => {
        window.dispatchEvent(new CustomEvent('sat-sprint:tutor-question', { detail: { prompt } }));
      }}
    />
  );
}
