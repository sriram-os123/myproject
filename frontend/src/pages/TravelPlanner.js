import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, ChevronLeft, Plus, Trash2, Calendar, Hotel, Plane, MapPinned, Camera, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";

const TravelPlanner = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [tripName, setTripName] = useState("");
  const [days, setDays] = useState([
    {
      id: 1,
      day: 1,
      activities: [
        { id: 1, type: "flight", title: "Arrival Flight", time: "10:00 AM", icon: Plane },
        { id: 2, type: "hotel", title: "Check-in Hotel", time: "2:00 PM", icon: Hotel },
      ],
    },
  ]);
  const [selectedDay, setSelectedDay] = useState(1);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    navigate("/");
  };

  const addDay = () => {
    const newDay = {
      id: days.length + 1,
      day: days.length + 1,
      activities: [],
    };
    setDays([...days, newDay]);
  };

  const removeDay = (dayId) => {
    if (days.length === 1) {
      toast.error("You must have at least one day");
      return;
    }
    setDays(days.filter((d) => d.id !== dayId));
  };

  const addActivity = (dayId) => {
    setDays(
      days.map((day) =>
        day.id === dayId
          ? {
              ...day,
              activities: [
                ...day.activities,
                {
                  id: Date.now(),
                  type: "activity",
                  title: "New Activity",
                  time: "12:00 PM",
                  icon: Camera,
                },
              ],
            }
          : day
      )
    );
  };

  const removeActivity = (dayId, activityId) => {
    setDays(
      days.map((day) =>
        day.id === dayId
          ? {
              ...day,
              activities: day.activities.filter((a) => a.id !== activityId),
            }
          : day
      )
    );
  };

  const updateActivity = (dayId, activityId, field, value) => {
    setDays(
      days.map((day) =>
        day.id === dayId
          ? {
              ...day,
              activities: day.activities.map((activity) =>
                activity.id === activityId
                  ? { ...activity, [field]: value }
                  : activity
              ),
            }
          : day
      )
    );
  };

  const savePlan = () => {
    if (!tripName) {
      toast.error("Please enter a trip name");
      return;
    }
    toast.success("Travel plan saved!");
  };

  return (
    <div className="travel-planner min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/70 border-b border-white/40">
        <div className="container mx-auto px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                onClick={() => navigate("/")}
                data-testid="back-button"
              >
                <ChevronLeft className="w-5 h-5 mr-1" />
                Back
              </Button>
              <div className="flex items-center gap-2">
                <MapPin className="w-6 h-6 text-primary" />
                <h1 className="text-xl font-headings font-light tracking-tight">Locator</h1>
              </div>
            </div>
            <nav className="flex items-center gap-4">
              {user ? (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate("/profile")}
                    data-testid="profile-button"
                  >
                    Profile
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleLogout}
                    data-testid="logout-button"
                  >
                    Logout
                  </Button>
                </>
              ) : (
                <Button
                  size="sm"
                  onClick={() => navigate("/")}
                  className="bg-primary hover:bg-primary-hover text-inverse"
                  data-testid="login-button"
                >
                  Sign In
                </Button>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-8 py-12 max-w-7xl">
        {/* Title Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h2 className="font-headings text-3xl sm:text-4xl font-medium text-text-primary mb-2">
            Travel Planner
          </h2>
          <p className="text-text-secondary font-body">
            Plan your trip day by day with our visual flow planner
          </p>
        </motion.div>

        {/* Trip Name Input */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <div className="flex gap-4 items-center">
            <Input
              placeholder="Enter trip name (e.g., Paris Adventure 2026)"
              value={tripName}
              onChange={(e) => setTripName(e.target.value)}
              className="flex-1 py-6 text-lg"
              data-testid="trip-name-input"
            />
            <Button
              onClick={savePlan}
              className="bg-primary hover:bg-primary-hover text-inverse px-8 py-6"
              data-testid="save-plan-button"
            >
              Save Plan
            </Button>
          </div>
        </motion.div>

        {/* Flow Diagram */}
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Day Timeline (Left Sidebar) */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-1"
          >
            <Card className="p-4 bg-surface border-border">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-headings text-xl font-medium text-text-primary">
                  Timeline
                </h3>
                <Button
                  size="sm"
                  onClick={addDay}
                  className="bg-primary hover:bg-primary-hover text-white"
                  data-testid="add-day-button"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              <div className="space-y-2">
                {days.map((day, index) => (
                  <div
                    key={day.id}
                    className={`relative cursor-pointer transition-all ${
                      selectedDay === day.id
                        ? "bg-primary text-white"
                        : "bg-white hover:bg-primary/10 text-text-primary"
                    } rounded-lg p-4`}
                    onClick={() => setSelectedDay(day.id)}
                    data-testid={`day-${day.id}`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-body font-medium">Day {day.day}</div>
                        <div className="text-sm opacity-80">
                          {day.activities.length} activities
                        </div>
                      </div>
                      {days.length > 1 && (
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeDay(day.id);
                          }}
                          className={selectedDay === day.id ? "text-white hover:bg-white/20" : ""}
                          data-testid={`remove-day-${day.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>

                    {/* Connector Line */}
                    {index < days.length - 1 && (
                      <div className="absolute left-1/2 -bottom-2 w-0.5 h-2 bg-primary/30 transform -translate-x-1/2"></div>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>

          {/* Activities Flow (Right Panel) */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-3"
          >
            <Card className="p-6 bg-surface border-border min-h-[600px]">
              {days.find((d) => d.id === selectedDay) && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-headings text-2xl font-medium text-text-primary flex items-center gap-2">
                      <Calendar className="w-6 h-6 text-primary" />
                      Day {days.find((d) => d.id === selectedDay).day}
                    </h3>
                    <Button
                      onClick={() => addActivity(selectedDay)}
                      className="bg-secondary hover:bg-secondary/80 text-white"
                      data-testid="add-activity-button"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Activity
                    </Button>
                  </div>

                  {/* Flow Diagram Activities */}
                  <div className="space-y-6">
                    {days
                      .find((d) => d.id === selectedDay)
                      .activities.map((activity, index) => {
                        const Icon = activity.icon;
                        return (
                          <motion.div
                            key={activity.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="relative"
                          >
                            {/* Activity Card */}
                            <div className="bg-white rounded-xl p-6 border-2 border-border hover:border-primary transition-all shadow-sm">
                              <div className="flex items-start gap-4">
                                {/* Icon */}
                                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                                  <Icon className="w-6 h-6 text-primary" />
                                </div>

                                {/* Content */}
                                <div className="flex-1 space-y-3">
                                  <Input
                                    value={activity.title}
                                    onChange={(e) =>
                                      updateActivity(
                                        selectedDay,
                                        activity.id,
                                        "title",
                                        e.target.value
                                      )
                                    }
                                    className="font-body font-medium text-lg border-0 p-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                                    data-testid={`activity-title-${activity.id}`}
                                  />
                                  <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-2 text-text-secondary">
                                      <Clock className="w-4 h-4" />
                                      <Input
                                        type="time"
                                        value={activity.time}
                                        onChange={(e) =>
                                          updateActivity(
                                            selectedDay,
                                            activity.id,
                                            "time",
                                            e.target.value
                                          )
                                        }
                                        className="w-32 text-sm"
                                        data-testid={`activity-time-${activity.id}`}
                                      />
                                    </div>
                                  </div>
                                </div>

                                {/* Delete Button */}
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => removeActivity(selectedDay, activity.id)}
                                  className="text-text-secondary hover:text-destructive"
                                  data-testid={`remove-activity-${activity.id}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>

                            {/* Connector Arrow */}
                            {index <
                              days.find((d) => d.id === selectedDay).activities
                                .length -
                                1 && (
                              <div className="flex justify-center py-2">
                                <div className="w-0.5 h-8 bg-gradient-to-b from-primary/50 to-transparent"></div>
                              </div>
                            )}
                          </motion.div>
                        );
                      })}

                    {/* Empty State */}
                    {days.find((d) => d.id === selectedDay).activities.length ===
                      0 && (
                      <div className="text-center py-16">
                        <MapPinned className="w-16 h-16 text-text-secondary mx-auto mb-4 opacity-30" />
                        <p className="text-text-secondary mb-4">
                          No activities planned for this day
                        </p>
                        <Button
                          onClick={() => addActivity(selectedDay)}
                          className="bg-primary hover:bg-primary-hover text-white"
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Add First Activity
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default TravelPlanner;
