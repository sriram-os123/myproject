import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { MapPin, ChevronLeft, Clock, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ProfilePage = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const response = await axios.get(`${API}/search/history`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setHistory(response.data || []);
    } catch (error) {
      console.error("Failed to fetch history:", error);
      toast.error("Failed to load search history");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    navigate("/");
  };

  return (
    <div className="profile-page min-h-screen bg-background">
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
              <Button
                variant="ghost"
                onClick={() => navigate("/planner")}
                data-testid="planner-button"
              >
                Plan Trip
              </Button>
              <Button
                variant="outline"
                onClick={handleLogout}
                data-testid="logout-button"
              >
                Logout
              </Button>
            </nav>
          </div>
        </div>
      </header>

      {/* Profile Content */}
      <div className="container mx-auto px-8 py-12 max-w-4xl">
        {/* User Info */}
        <div className="bg-surface rounded-2xl p-8 mb-8 border border-border" data-testid="user-info">
          <h2 className="font-headings text-2xl sm:text-3xl font-medium mb-2 text-text-primary">
            Welcome, {user?.name}
          </h2>
          <p className="text-text-secondary font-body">{user?.email}</p>
        </div>

        {/* Search History */}
        <div className="bg-surface rounded-2xl p-8 border border-border">
          <h3 className="font-headings text-xl sm:text-2xl font-medium mb-6 text-text-primary flex items-center gap-2">
            <Clock className="w-6 h-6 text-primary" />
            Search History
          </h3>

          {loading ? (
            <div className="text-center py-12" data-testid="loading-indicator">
              <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-text-secondary">Loading history...</p>
            </div>
          ) : history.length > 0 ? (
            <div className="space-y-4" data-testid="history-list">
              {history.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="flex items-center justify-between p-4 bg-background rounded-lg border border-border hover:border-primary transition-colors cursor-pointer"
                  onClick={() => navigate(`/search?q=${encodeURIComponent(item.location)}`)}
                  data-testid={`history-item-${idx}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-body font-medium text-text-primary">{item.location}</p>
                      <p className="text-sm text-text-secondary">
                        {item.result_count} results • {new Date(item.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Search className="w-5 h-5 text-text-secondary" />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12" data-testid="no-history">
              <Clock className="w-12 h-12 text-text-secondary mx-auto mb-3 opacity-50" />
              <p className="text-text-secondary">No search history yet</p>
              <Button
                onClick={() => navigate("/")}
                className="mt-4 bg-primary hover:bg-primary-hover text-inverse"
                data-testid="start-exploring-button"
              >
                Start Exploring
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
