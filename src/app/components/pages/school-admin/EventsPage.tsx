import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Button } from "../../ui/button";
import { Badge } from "../../ui/badge";
import { Calendar, Plus, MapPin, Users, Clock } from "lucide-react";

export function EventsPage() {
  const upcomingEvents = [
    {
      id: "EVT001",
      title: "Annual Day Celebration",
      date: "28 Feb 2026",
      time: "10:00 AM - 2:00 PM",
      location: "Main Auditorium, Munnekolala",
      attendees: 250,
      status: "upcoming",
      type: "celebration"
    },
    {
      id: "EVT002",
      title: "Parent-Teacher Meeting",
      date: "5 Mar 2026",
      time: "3:00 PM - 6:00 PM",
      location: "All Branches",
      attendees: 180,
      status: "upcoming",
      type: "meeting"
    },
    {
      id: "EVT003",
      title: "Sports Day",
      date: "15 Mar 2026",
      time: "9:00 AM - 1:00 PM",
      location: "HSR Layout Playground",
      attendees: 200,
      status: "upcoming",
      type: "sports"
    },
  ];

  const pastEvents = [
    {
      id: "EVT004",
      title: "Valentine's Day Celebration",
      date: "14 Feb 2026",
      attendees: 220,
      status: "completed"
    },
    {
      id: "EVT005",
      title: "Republic Day Celebration",
      date: "26 Jan 2026",
      attendees: 300,
      status: "completed"
    },
  ];

  const getEventTypeBadge = (type: string) => {
    const badges: Record<string, { label: string; className: string }> = {
      celebration: { label: "Celebration", className: "bg-[#FFC83D]/10 text-[#FFC83D] border-[#FFC83D]/20" },
      meeting: { label: "Meeting", className: "bg-[#3C9EFF]/10 text-[#3C9EFF] border-[#3C9EFF]/20" },
      sports: { label: "Sports", className: "bg-[#5ED3A1]/10 text-[#5ED3A1] border-[#5ED3A1]/20" },
    };
    const badge = badges[type] || badges.celebration;
    return <Badge variant="outline" className={badge.className}>{badge.label}</Badge>;
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Events & Activities</h1>
          <p className="text-[#64748B] mt-1">Manage school events and celebrations</p>
        </div>
        <Button className="bg-[#FFC83D] hover:bg-[#FFB020] text-[#0F172A]">
          <Plus className="w-4 h-4 mr-2" />
          Create Event
        </Button>
      </div>

      {/* Upcoming Events */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#FFC83D]" />
            Upcoming Events
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {upcomingEvents.map((event) => (
              <div key={event.id} className="p-4 border border-gray-200 rounded-lg hover:border-[#FFC83D]/30 hover:bg-[#FFC83D]/5 transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-[#0F172A]">{event.title}</h3>
                      {getEventTypeBadge(event.type)}
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-[#64748B]">
                        <Calendar className="w-4 h-4" />
                        <span>{event.date}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-[#64748B]">
                        <Clock className="w-4 h-4" />
                        <span>{event.time}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-[#64748B]">
                        <MapPin className="w-4 h-4" />
                        <span>{event.location}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-[#64748B]">
                        <Users className="w-4 h-4" />
                        <span>{event.attendees} expected attendees</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">View Details</Button>
                    <Button size="sm" variant="outline">Edit</Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Past Events */}
      <Card>
        <CardHeader>
          <CardTitle>Past Events</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {pastEvents.map((event) => (
              <div key={event.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h4 className="font-medium text-[#0F172A] mb-1">{event.title}</h4>
                  <div className="flex items-center gap-4 text-sm text-[#64748B]">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {event.date}
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {event.attendees} attendees
                    </div>
                  </div>
                </div>
                <Button size="sm" variant="outline">View Report</Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
