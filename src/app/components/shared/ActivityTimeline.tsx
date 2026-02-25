import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { cn } from "../ui/utils";

interface Activity {
  id: string;
  user: string;
  action: string;
  timestamp: string;
  type: 'enquiry' | 'admission' | 'fee' | 'attendance' | 'staff';
}

interface ActivityTimelineProps {
  activities: Activity[];
}

const typeColors = {
  enquiry: 'bg-[#3C9EFF]',
  admission: 'bg-[#5ED3A1]',
  fee: 'bg-[#FFC83D]',
  attendance: 'bg-[#FF6F61]',
  staff: 'bg-[#8B5CF6]',
};

export function ActivityTimeline({ activities }: ActivityTimelineProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Live Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity, index) => (
            <div key={activity.id} className="flex gap-3 relative">
              {/* Timeline Line */}
              {index < activities.length - 1 && (
                <div className="absolute left-2 top-8 bottom-0 w-0.5 bg-gray-200" />
              )}
              
              {/* Timeline Dot */}
              <div className={cn("w-4 h-4 rounded-full mt-1 flex-shrink-0 z-10", typeColors[activity.type])} />
              
              {/* Content */}
              <div className="flex-1 pb-4">
                <p className="text-sm text-[#0F172A]">
                  <span className="font-medium">{activity.user}</span> {activity.action}
                </p>
                <p className="text-xs text-[#64748B] mt-1">{activity.timestamp}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
