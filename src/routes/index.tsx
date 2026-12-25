import { createFileRoute } from '@tanstack/react-router';
import { Dashboard } from '@/components/study/Dashboard';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/')({ head: () => pageHead('Dashboard'), component: Dashboard });
