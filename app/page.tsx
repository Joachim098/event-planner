import Calendar from '@/components/Calendar';
import TodayTasks from '@/components/TodayTasks';

export default function Dashboard() {
  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
      <Calendar />
      <TodayTasks />
    </div>
  );
}
