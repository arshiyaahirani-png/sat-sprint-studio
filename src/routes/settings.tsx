import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { Settings as SettingsIcon } from 'lucide-react';
import { Settings } from '@/components/study/Settings';
import { useStudy } from '@/components/study/StudyProvider';
import { fireBrowserNotification } from '@/lib/notifications';
import { pageHead } from '@/lib/page-head';
export const Route=createFileRoute('/settings')({head:()=>pageHead('Settings'),component:SettingsPage});
function SettingsPage() {
  const { profile, progress, prefs, setProfile, saveProgress, setPrefs } = useStudy();
  const [testMsg, setTestMsg] = useState<string | null>(null);
  const cloudEnabled = Boolean(
    import.meta.env["VITE_SUPABASE_URL"] && import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"],
  );
  const test = async () => {
    const ok = await fireBrowserNotification("SAT Sprint", "Sprinty is here to cheer you on!");
    setTestMsg(
      ok
        ? "Browser notification sent."
        : "Notifications aren’t available or permission was denied. Check your browser’s site settings.",
    );
  };
  return (
    <div>
      <div className="page-heading">
        <div>
          <div className="eyebrow">MAKE THIS SPACE YOURS</div>
          <h1>A plan that fits your life.</h1>
          <p>Your goals. Your pace. Your kind of encouragement.</p>
        </div>
        <span className="page-icon">
          <SettingsIcon size={27} />
        </span>
      </div>
      <div className="settings-note">
        <strong>
          {cloudEnabled
            ? "Your study progress is saved privately in the cloud."
            : "Your study progress is saved locally on this device."}
        </strong>
        <p>
          {cloudEnabled
            ? "This device has a private guest session. Clearing browser sign-in data removes access to that session."
            : "Your profile, streak, skill accuracy, and mistakes stay in your browser’s local storage."}{" "}
          Reminders work while the app is open; notification availability depends on your browser.
        </p>
      </div>
      <Settings
        profile={profile}
        setProfile={setProfile}
        progress={progress}
        saveProgress={saveProgress}
        notifPrefs={prefs}
        setNotifPrefs={setPrefs}
        testMsg={testMsg}
        onTest={() => {
          void test();
        }}
      />
    </div>
  );
}
