import { Link } from '@tanstack/react-router';
import { ArrowRight, Sparkles, BookOpen, FlaskConical, Check, Bell, Send, Flame, Target, Clock3, ChevronRight, Zap } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useStudy } from './StudyProvider';
import { LevelProgress } from './LevelProgress';
import { AdaptiveSprint } from './AdaptiveSprint';
import { ShareProgressCard } from './ShareProgressCard';
import { daysUntil, todayStr } from '@/lib/storage';
import { fireBrowserNotification } from '@/lib/notifications';
import { getWeakSpot, loadSkillAccuracy } from '@/lib/weak-spots';
import { Heatmap, MoodPicker } from './widgets';
import logo from '@/assets/sprinty-notebook.asset.json';

function topicSubject(topic: string): 'Math' | 'R&W' {
  return topic === 'Words in Context' ||
    topic === 'Transitions' ||
    topic === 'Rhetorical Synthesis' ||
    topic === 'Boundaries (Grammar)' ||
    topic === 'Central Ideas'
    ? 'R&W'
    : 'Math';
}

export function Dashboard() {
  const { profile, progress, saveProgress } = useStudy();
  const [notificationMessage, setNotificationMessage] = useState('');
  const [sending, setSending] = useState(false);
  const today = todayStr();
  const sessions = progress.sessions.filter((s) => s.date === today);
  const answered = sessions.reduce((sum, s) => sum + s.total, 0);
  const minutes = sessions.reduce((sum, s) => sum + s.minutes, 0);
  const goal = progress.goals.find((g) => g.date === today);
  const topics = goal?.topics ?? ['Linear Equations', 'Words in Context'];
  const target = profile.dailyMinutes;
  const counts: Record<string, number> = {};
  for (const s of progress.sessions) counts[s.date] = (counts[s.date] ?? 0) + s.minutes;

  const weakSpot = useMemo(
    () => getWeakSpot(loadSkillAccuracy(progress.sessions)),
    [progress.sessions],
  );
  const regularTopics = weakSpot ? topics.filter((t) => t !== weakSpot.topic) : topics;

  const testNotification = async () => {
    setSending(true);
    const ok = await fireBrowserNotification(
      'SAT Sprint',
      'Sprinty is cheering you on! One question is a great start.',
    );
    setNotificationMessage(
      ok
        ? 'Test notification sent!'
        : 'Notifications aren’t available or permission was denied. Allow them in your browser’s site settings.',
    );
    setSending(false);
  };
  const completeGoal = () => {
    if (!goal || goal.completed || minutes < target) return;
    saveProgress({
      ...progress,
      goals: progress.goals.map((g) => (g.date === today ? { ...g, completed: true } : g)),
      xp: progress.xp + 20,
    });
  };
  const mastery = (subject: 'Math' | 'R&W') => {
    const all = progress.sessions.filter((s) => s.subject === subject);
    const total = all.reduce((sum, s) => sum + s.total, 0);
    return total ? Math.round((all.reduce((sum, s) => sum + s.correct, 0) / total) * 100) : 0;
  };
  return (
    <div className="dashboard">
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            <span className="tiny-sun">✦</span> A FRESH START, EVERY DAY
          </div>
          <h1>{profile.name ? `A little closer, ${profile.name}.` : 'Let’s make a little progress.'}</h1>
          <p>Your goals are big. Your next step doesn’t have to be.</p>
        </div>
        <div className="date-chip">
          {new Date(today + 'T12:00:00').toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
          })}
        </div>
      </div>
      <section className="welcome-card">
        <div className="welcome-copy">
          <span className="welcome-label">
            <Sparkles size={14} /> SMALL STEPS. BIG SCORES.
          </span>
          <h2>
            Your future self
            <br />
            will thank you.
          </h2>
          <p>
            A few focused minutes today bring you closer to your dream score. Sprinty’s here to help.
          </p>
          <Link to="/practice" search={{ launch: 'yes' }} className="btn-primary">
            Start Practicing <ArrowRight size={17} />
          </Link>
          <span className="hero-note">No pressure. Just one question to start.</span>
        </div>
        <div className="hero-illustration">
          <span className="hero-star star-one">✧</span>
          <span className="hero-star star-two">✦</span>
          <img src={logo.url} alt="Sprinty is ready to study with you" fetchPriority="high" />
          <span className="cat-note">
            you’ve got this! <span>♡</span>
          </span>
        </div>
      </section>
      <div className="studio-kpis"><section className="bento"><span>Score Gap</span><strong>{profile.currentScore === 0 ? 'First SAT ahead' : Math.max(0, profile.targetScore-profile.currentScore)}</strong><small>{profile.currentScore === 0 ? 'Take a diagnostic to find your baseline' : `${profile.currentScore} → ${profile.targetScore}`}</small></section><section className="bento"><span>Focus Area</span><strong>{profile.weakestSection}</strong><small>Your personalized starting point</small></section><section className="bento"><span>Daily Sprint</span><strong>{profile.dailyMinutes} min</strong><small>A little time, intentionally spent</small></section><section className="bento"><span>Shortcuts & Drills</span><strong>{progress.shortcutChecks.length + progress.desmosChecks.length + progress.sessions.reduce((n,s)=>n+s.total,0)}</strong><small>Learned shortcuts, tricks & answered questions</small></section></div>
      <AdaptiveSprint/>
      <div className="metrics-row">
        <section className="metric-card">
          <div className="metric-symbol pink">
            <Flame size={22} />
          </div>
          <div>
            <span className="metric-number">
              {progress.streak}
              <small> days</small>
            </span>
            <p>Current streak</p>
          </div>
          <span className="metric-aside">
            {progress.streak ? 'Keep it going!' : 'Start your spark'}
          </span>
        </section>
        <section className="metric-card">
          <div className="metric-symbol purple">
            <BookOpen size={22} />
          </div>
          <div>
            <span className="metric-number">
              {answered}
              <small> questions</small>
            </span>
            <p>Practiced today</p>
          </div>
          <span className="metric-aside">Every one counts</span>
        </section>
        <section className="metric-card">
          <div className="metric-symbol peach">
            <Clock3 size={22} />
          </div>
          <div>
            <span className="metric-number">
              {minutes}
              <small> / {target} min</small>
            </span>
            <p>Today’s focus time</p>
          </div>
          <span className="mini-progress">
            <span style={{ height: `${Math.min(100, (minutes / target) * 100)}%` }} />
          </span>
        </section>
      </div>
      <div className="dashboard-grid">
        <section className="bento mission-card">
          <div className="section-heading">
            <h2>
              <span className="section-icon pink">
                <Target size={18} />
              </span>
              Today’s mission
            </h2>
            <span className="pill pale">{target} min of you-time</span>
          </div>
          <p className="section-description">
            A little math. A little language. A lot of possibility.
          </p>
          <div className="mission-list">
            {weakSpot && (
              <div className="mission-item weak-spot-item" data-testid="weak-spot-card">
                <span className="mission-number pink">
                  <Zap size={15} />
                </span>
                <div className="weak-spot-body">
                  <div className="weak-spot-title-row">
                    <strong>{weakSpot.label}</strong>
                    <span className="weak-spot-badge">Weak spot first</span>
                  </div>
                  <span>
                    {weakSpot.accuracy}% accuracy ({weakSpot.correct}/{weakSpot.total} right) · Quick
                    review boosts score fastest
                  </span>
                </div>
                <Link
                  to="/practice"
                  search={{ topic: weakSpot.topic, subject: weakSpot.subject, launch: 'yes' }}
                  className="btn-primary small weak-spot-btn"
                >
                  Practice →
                </Link>
              </div>
            )}
            {regularTopics.map((topic, i) => (
              <Link
                key={topic}
                to="/practice"
                search={{ topic, subject: topicSubject(topic), launch: 'yes' }}
                className="mission-item"
              >
                <span className={`mission-number ${i === 0 ? 'purple' : 'pink'}`}>{i + 1}</span>
                <div>
                  <strong>{topic}</strong>
                  <span>
                    {i === 0
                      ? 'Build your problem-solving confidence'
                      : 'Find your rhythm, one sentence at a time'}
                  </span>
                </div>
                <ChevronRight size={17} />
              </Link>
            ))}
          </div>
          <div className="mission-bottom">
            <Link to="/practice" search={{ launch: 'yes' }} className="text-link">
              Let’s do this <ArrowRight size={15} />
            </Link>
            {goal ? (
              <button
                className="btn-ghost small"
                disabled={goal.completed || minutes < target}
                onClick={completeGoal}
              >
                {goal.completed ? (
                  <>
                    <Check size={14} /> Mission complete
                  </>
                ) : (
                  'Mark Complete · +20 XP'
                )}
              </button>
            ) : (
              <Link className="text-muted-link" to="/settings">
                Personalize your plan
              </Link>
            )}
          </div>
        </section>
        <div className="right-stack">
          <LevelProgress xp={progress.xp} />
          <section className="desmos-teaser">
            <div className="section-icon green">
              <FlaskConical size={20} />
            </div>
            <div>
              <h3>Your secret SAT superpower</h3>
              <p>Less calculating. More “I’ve got this.”</p>
              <Link to="/desmos" className="text-link">
                Explore Desmos Lab <ArrowRight size={14} />
              </Link>
            </div>
            <span className="teaser-decoration">✧</span>
          </section>
        </div>
        <section className="bento calendar-card">
          <div className="section-heading">
            <h2>Consistency looks good on you</h2>
            <span className="calendar-month">
              {new Date(today + 'T12:00:00').toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric',
              })}
            </span>
          </div>
          <p className="section-description">Every colored square is a little promise kept.</p>
          <div className="calendar-layout">
            <div className="week-labels">
              <span>Mon</span>
              <span>Wed</span>
              <span>Fri</span>
            </div>
            <Heatmap counts={counts} months={2} />
          </div>
          <div className="calendar-note">
            <span className="status-dot" /> {Object.keys(counts).length} active study days. Your
            story is just getting started.
          </div>
        </section>
        <section className="bento reminder-card">
          <div className="section-heading">
            <h2>
              <span className="section-icon peach">
                <Bell size={18} />
              </span>
              A friendly nudge
            </h2>
            <button
              role="switch"
              aria-label="Daily reminders"
              aria-checked={progress.remindersEnabled}
              onClick={() =>
                saveProgress({ ...progress, remindersEnabled: !progress.remindersEnabled })
              }
              className={`switch ${progress.remindersEnabled ? 'on' : ''}`}
            >
              <span />
            </button>
          </div>
          <p>
            Sprinty can remind you at <strong>{profile.reminderTime}</strong> while this app is
            open.
          </p>
          <button
            className="btn-ghost notification-test"
            disabled={sending}
            onClick={testNotification}
          >
            <Send size={15} />
            {sending ? 'Sending…' : 'Test Notification'}
          </button>
          {notificationMessage && (
            <p className="notification-feedback" role="status">
              {notificationMessage}
            </p>
          )}
          <Link className="text-muted-link" to="/settings">
            Make reminders your own <ArrowRight size={13} />
          </Link>
        </section>
        <section className="bento mood-card">
          <div>
            <h2>How’s your study energy?</h2>
            <p>There’s no wrong answer here. Check in with yourself.</p>
            <Link to="/practice" search={{ launch: 'yes' }} className="text-link">
              Try a 5-minute sprint <ArrowRight size={14} />
            </Link>
          </div>
          <MoodPicker
            value={progress.moodByDay[today]}
            onChange={(m) =>
              saveProgress({ ...progress, moodByDay: { ...progress.moodByDay, [today]: m } })
            }
          />
        </section>
        <section className="bento mastery-card">
          <div className="section-heading">
            <h2>Your skills, growing</h2>
            <Link to="/stats" className="text-link">
              View stats <ArrowRight size={14} />
            </Link>
          </div>
          {(['Math', 'R&W'] as const).map((s) => (
            <div className="skill-row" key={s}>
              <span>{s === 'R&W' ? 'Reading & Writing' : 'Math'} accuracy</span>
              <strong>{mastery(s)}%</strong>
              <div className="skill-track">
                <div style={{ width: `${mastery(s)}%` }} />
              </div>
            </div>
          ))}
          <p>Based on your submitted practice answers.</p>
        </section>
        <ShareProgressCard progress={progress} />
      </div>
      {profile.examDate && (
        <p className="exam-note">
          {daysUntil(profile.examDate) > 0
            ? `${daysUntil(profile.examDate)} days until your exam`
            : 'Your exam date has arrived'}{' '}
          · Target score: {profile.targetScore}. One step closer, every day.
        </p>
      )}
    </div>
  );
}
