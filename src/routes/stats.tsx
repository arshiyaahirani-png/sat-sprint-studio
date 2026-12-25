import { createFileRoute } from '@tanstack/react-router';
import { ChartNoAxesCombined, Trophy, Check, LockKeyhole } from 'lucide-react';
import { Stats } from '@/components/study/Stats';
import { LevelProgress } from '@/components/study/LevelProgress';
import { ShareProgressCard } from '@/components/study/ShareProgressCard';
import { useStudy } from '@/components/study/StudyProvider';
import { LEVELS, getLevel } from '@/lib/progression';
import { pageHead } from '@/lib/page-head';

export const Route = createFileRoute('/stats')({
  head: () => pageHead('Stats'),
  component: StatsPage,
});

function StatsPage() {
  const { progress } = useStudy();
  const current = getLevel(progress.xp);
  return (
    <div className="space-y-5">
      <div className="page-heading">
        <div>
          <div className="eyebrow">LOOK HOW FAR YOU’VE COME</div>
          <h1>Your effort adds up.</h1>
          <p>Every question, every comeback, every little win.</p>
        </div>
        <span className="page-icon">
          <ChartNoAxesCombined size={27} />
        </span>
      </div>
      <LevelProgress xp={progress.xp} />
      <div className="level-roadmap">
        {LEVELS.map((level, i) => (
          <section key={level.name} className={current.number >= i + 1 ? 'unlocked' : ''}>
            <span>
              {current.number > i + 1 ? (
                <Check size={18} />
              ) : current.number === i + 1 ? (
                <Trophy size={18} />
              ) : (
                <LockKeyhole size={17} />
              )}
            </span>
            <strong>Level {i + 1}</strong>
            <p>{level.name}</p>
            <small>{level.threshold} XP</small>
          </section>
        ))}
      </div>
      <ShareProgressCard progress={progress} />
      <Stats progress={progress} />
      <section className="bento xp-guide">
        <h2>Little wins, real rewards.</h2>
        <div>
          <span>
            <strong>+10 XP</strong>Submit a practice question
          </span>
          <span>
            <strong>+20 XP</strong>Master a new Desmos trick
          </span>
          <span>
            <strong>+15 XP</strong>Successfully retry a mistake
          </span>
        </div>
        <p>
          Tricks and mistakes award XP once. Questions count whether you get them right or learn
          from them.
        </p>
      </section>
    </div>
  );
}
