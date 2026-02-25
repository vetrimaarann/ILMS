import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Bus, MapPin, Clock, Users, Send, CheckCircle, AlertCircle, Navigation } from "lucide-react";
import { toast } from "sonner";

interface Kid {
  id: number;
  name: string;
  rollNo: string;
  stop: string;
  parentPhone: string;
  pickupTime: string;
  status: 'waiting' | 'onboard' | 'dropped';
  parentName: string;
}

export function BusStaffDashboard() {
  const [busStarted, setBusStarted] = useState(false);
  const [currentLocation, setCurrentLocation] = useState("Parking - Sunkidz School");
  
  const [kids, setKids] = useState<Kid[]>([
    { id: 1, name: 'Arjun Patel', rollNo: 'IG3A-01', stop: 'Marathahalli Bridge', parentPhone: '+91 98765 43210', pickupTime: '7:15 AM', status: 'waiting', parentName: 'Mr. Patel' },
    { id: 2, name: 'Meera Nair', rollNo: 'IG3A-02', stop: 'Marathahalli Bridge', parentPhone: '+91 98765 43211', pickupTime: '7:15 AM', status: 'waiting', parentName: 'Mrs. Nair' },
    { id: 3, name: 'Kabir Malhotra', rollNo: 'IG3A-03', stop: 'Spice Garden', parentPhone: '+91 98765 43212', pickupTime: '7:22 AM', status: 'waiting', parentName: 'Mr. Malhotra' },
    { id: 4, name: 'Saanvi Kapoor', rollNo: 'IG3A-04', stop: 'HAL Stop', parentPhone: '+91 98765 43213', pickupTime: '7:30 AM', status: 'waiting', parentName: 'Mrs. Kapoor' },
    { id: 5, name: 'Aarav Kumar', rollNo: 'IG3A-05', stop: 'Munnekolala Signal', parentPhone: '+91 98765 43214', pickupTime: '7:35 AM', status: 'waiting', parentName: 'Mr. Kumar' },
  ]);

  const busRoute = {
    name: 'Route 3 - Marathahalli',
    vehicle: 'KA-01-AB-1234',
    totalStops: 5,
    totalKids: kids.length,
  };

  const handleStartBus = () => {
    setBusStarted(true);
    setCurrentLocation("En route to Marathahalli Bridge");
    
    // Send notifications to all parents
    kids.forEach(kid => {
      sendParentNotification(kid, 'bus_started');
    });

    toast.success("🚌 Bus Started!", {
      description: "Notifications sent to all parents",
    });
  };

  const handleMarkOnboard = (kidId: number) => {
    setKids(kids.map(kid => {
      if (kid.id === kidId) {
        sendParentNotification(kid, 'onboard');
        toast.success(`${kid.name} marked as onboard`, {
          description: `Notification sent to ${kid.parentName}`,
        });
        return { ...kid, status: 'onboard' as const };
      }
      return kid;
    }));
  };

  const handleMarkDropped = (kidId: number) => {
    setKids(kids.map(kid => {
      if (kid.id === kidId) {
        sendParentNotification(kid, 'dropped');
        toast.success(`${kid.name} marked as dropped`, {
          description: `Notification sent to ${kid.parentName}`,
        });
        return { ...kid, status: 'dropped' as const };
      }
      return kid;
    }));
  };

  const sendParentNotification = (kid: Kid, type: 'bus_started' | 'onboard' | 'dropped') => {
    // Simulate sending SMS/WhatsApp notification
    const messages = {
      bus_started: `Hi ${kid.parentName}, Sunkidz bus has started. ETA at ${kid.stop}: ${kid.pickupTime}. - Sunkidz Transport`,
      onboard: `Hi ${kid.parentName}, ${kid.name} has boarded the bus at ${kid.stop}. Safe journey! - Sunkidz Transport`,
      dropped: `Hi ${kid.parentName}, ${kid.name} has been safely dropped at school. Have a great day! - Sunkidz Transport`,
    };

    console.log(`📱 SMS to ${kid.parentPhone}: ${messages[type]}`);
  };

  const onboardCount = kids.filter(k => k.status === 'onboard').length;
  const droppedCount = kids.filter(k => k.status === 'dropped').length;
  const waitingCount = kids.filter(k => k.status === 'waiting').length;

  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Welcome Section */}
        <div>
          <h2 className="text-2xl font-bold text-[#0F172A] mb-1">
            Welcome, Ramesh! 🚌
          </h2>
          <p className="text-[#64748B]">Bus Driver - {busRoute.name} • Munnekolala Branch</p>
        </div>

        {/* Bus Status Card */}
        <Card className="border-2 border-[#FFC83D]/30 bg-gradient-to-br from-[#FFC83D]/5 to-white">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Bus className="w-6 h-6 text-[#FFC83D]" />
                Bus Status - {busRoute.vehicle}
              </CardTitle>
              {busStarted && (
                <Badge className="bg-[#5ED3A1] hover:bg-[#5ED3A1] flex items-center gap-1">
                  <Navigation className="w-3 h-3" />
                  In Transit
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="p-4 bg-white rounded-lg border border-gray-200 text-center">
                <p className="text-2xl font-bold text-[#3C9EFF]">{busRoute.totalKids}</p>
                <p className="text-sm text-[#64748B] mt-1">Total Kids</p>
              </div>
              <div className="p-4 bg-white rounded-lg border border-gray-200 text-center">
                <p className="text-2xl font-bold text-[#FFC83D]">{waitingCount}</p>
                <p className="text-sm text-[#64748B] mt-1">Waiting</p>
              </div>
              <div className="p-4 bg-white rounded-lg border border-gray-200 text-center">
                <p className="text-2xl font-bold text-[#5ED3A1]">{onboardCount}</p>
                <p className="text-sm text-[#64748B] mt-1">Onboard</p>
              </div>
              <div className="p-4 bg-white rounded-lg border border-gray-200 text-center">
                <p className="text-2xl font-bold text-[#8B5CF6]">{droppedCount}</p>
                <p className="text-sm text-[#64748B] mt-1">At School</p>
              </div>
            </div>

            {/* Current Location */}
            <div className="flex items-center gap-3 p-4 bg-white rounded-lg border-2 border-[#3C9EFF]/30">
              <MapPin className="w-5 h-5 text-[#3C9EFF]" />
              <div className="flex-1">
                <p className="text-xs text-[#64748B] font-medium">Current Location</p>
                <p className="text-sm font-semibold text-[#0F172A]">{currentLocation}</p>
              </div>
              <Badge variant="outline" className="text-xs">Live</Badge>
            </div>

            {/* Start Bus Button */}
            {!busStarted && (
              <Button 
                onClick={handleStartBus}
                className="w-full bg-[#FFC83D] hover:bg-[#FFB020] text-[#0F172A] font-bold h-12 text-base shadow-lg flex items-center gap-2"
              >
                <Send className="w-5 h-5" />
                Start Bus & Notify All Parents
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Kids List by Stop */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#3C9EFF]" />
                Kids Onboarding List
              </CardTitle>
              <Badge variant="outline">{busRoute.totalStops} Stops</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {kids.map((kid) => (
                <div 
                  key={kid.id} 
                  className={`p-4 rounded-xl border-2 transition-all ${
                    kid.status === 'onboard' ? 'bg-[#5ED3A1]/5 border-[#5ED3A1]/30' :
                    kid.status === 'dropped' ? 'bg-[#8B5CF6]/5 border-[#8B5CF6]/30' :
                    'bg-white border-gray-200 hover:border-[#FFC83D]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    {/* Kid Info */}
                    <div className="flex items-center gap-3 flex-1">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg ${
                        kid.status === 'onboard' ? 'bg-[#5ED3A1]' :
                        kid.status === 'dropped' ? 'bg-[#8B5CF6]' :
                        'bg-gradient-to-br from-[#FFC83D] to-[#FFB020]'
                      }`}>
                        {kid.name.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold text-[#0F172A]">{kid.name}</p>
                          <Badge variant="outline" className="text-xs">{kid.rollNo}</Badge>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-[#64748B]">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {kid.stop}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {kid.pickupTime}
                          </span>
                        </div>
                        <p className="text-xs text-[#64748B] mt-1">{kid.parentName} • {kid.parentPhone}</p>
                      </div>
                    </div>

                    {/* Status Badge & Actions */}
                    <div className="flex items-center gap-2">
                      {kid.status === 'waiting' && busStarted && (
                        <Button
                          size="sm"
                          onClick={() => handleMarkOnboard(kid.id)}
                          className="bg-[#5ED3A1] hover:bg-[#4EC590] text-white flex items-center gap-1"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Onboard
                        </Button>
                      )}
                      
                      {kid.status === 'onboard' && (
                        <Button
                          size="sm"
                          onClick={() => handleMarkDropped(kid.id)}
                          className="bg-[#8B5CF6] hover:bg-[#7C3AED] text-white flex items-center gap-1"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Dropped
                        </Button>
                      )}

                      {kid.status === 'dropped' && (
                        <Badge className="bg-[#8B5CF6] hover:bg-[#8B5CF6] flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          At School
                        </Badge>
                      )}

                      {kid.status === 'waiting' && !busStarted && (
                        <Badge variant="outline" className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          Waiting
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary Footer */}
            {busStarted && (
              <div className="mt-6 p-4 bg-gradient-to-r from-[#3C9EFF]/10 to-[#5ED3A1]/10 rounded-lg border border-[#3C9EFF]/20">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {droppedCount === busRoute.totalKids ? (
                      <>
                        <CheckCircle className="w-5 h-5 text-[#5ED3A1]" />
                        <span className="font-semibold text-[#5ED3A1]">All kids safely dropped at school!</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-5 h-5 text-[#3C9EFF]" />
                        <span className="font-semibold text-[#0F172A]">
                          {onboardCount} onboard • {droppedCount} dropped • {waitingCount} pending
                        </span>
                      </>
                    )}
                  </div>
                  <Badge className="bg-[#3C9EFF] hover:bg-[#3C9EFF]">
                    Route {busRoute.name.split('-')[0]}
                  </Badge>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#3C9EFF]/10 flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-[#3C9EFF]" />
                </div>
                <div>
                  <p className="font-semibold text-[#0F172A]">View Route</p>
                  <p className="text-xs text-[#64748B]">See complete route map</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#FF6F61]/10 flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-[#FF6F61]" />
                </div>
                <div>
                  <p className="font-semibold text-[#0F172A]">Report Issue</p>
                  <p className="text-xs text-[#64748B]">Report delays or problems</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#5ED3A1]/10 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-[#5ED3A1]" />
                </div>
                <div>
                  <p className="font-semibold text-[#0F172A]">Route History</p>
                  <p className="text-xs text-[#64748B]">View past trips</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
