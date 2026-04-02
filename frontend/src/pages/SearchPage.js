import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Search, MapPin, Youtube, Twitter, Filter, ChevronLeft } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import MediaCard from "@/components/MediaCard";
import VideoModal from "@/components/VideoModal";
import AuthModal from "@/components/AuthModal";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const SearchPage = ({ user, setUser }) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState("all");
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [youtubeKey, setYoutubeKey] = useState("");
  const [twitterKey, setTwitterKey] = useState("");
  const [showApiKeys, setShowApiKeys] = useState(false);

  useEffect(() => {
    const query = searchParams.get("q");
    if (query && query !== searchQuery) {
      setSearchQuery(query);
      performSearch(query);
    }
  }, [searchParams]);

  const performSearch = async (location) => {
    if (!location.trim()) return;

    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const response = await axios.post(
        `${API}/search`,
        {
          location: location.trim(),
          platforms: ["youtube", "twitter"],
          max_results: 20,
        },
        {
          headers,
          params: {
            youtube_api_key: youtubeKey || undefined,
            twitter_bearer_token: twitterKey || undefined,
          },
        }
      );

      setResults(response.data.items || []);
      if (response.data.items.length === 0) {
        toast.info("No results found. Try a different location or add API keys.");
      }
    } catch (error) {
      console.error("Search error:", error);
      toast.error("Search failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      performSearch(searchQuery);
    }
  };

  const filteredResults =
    selectedPlatform === "all"
      ? results
      : results.filter((item) => item.platform === selectedPlatform);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    navigate("/");
  };

  return (
    <div className="search-page min-h-screen bg-background">
      {/* Header */}
      <header
        className="sticky top-0 z-50 backdrop-blur-xl bg-white/70 border-b border-white/40"
        data-testid="search-header"
      >
        <div className="container mx-auto px-8 py-4">
          <div className="flex items-center justify-between mb-4">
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
                variant="outline"
                size="sm"
                onClick={() => setShowApiKeys(!showApiKeys)}
                data-testid="api-keys-button"
              >
                API Keys
              </Button>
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
                  onClick={() => setShowAuth(true)}
                  className="bg-primary hover:bg-primary-hover text-inverse"
                  data-testid="login-button"
                >
                  Sign In
                </Button>
              )}
            </nav>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="max-w-3xl" data-testid="search-form">
            <div className="flex items-center gap-3">
              <div className="flex-1 relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-secondary" />
                <Input
                  type="text"
                  placeholder="Search location..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-11 pr-4 py-5 border-border bg-white"
                  data-testid="search-input"
                />
              </div>
              <Button
                type="submit"
                className="bg-primary hover:bg-primary-hover text-inverse"
                disabled={loading}
                data-testid="search-button"
              >
                <Search className="w-5 h-5" />
              </Button>
            </div>
          </form>

          {/* API Keys Section */}
          {showApiKeys && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-4 p-4 bg-surface rounded-lg border border-border"
              data-testid="api-keys-section"
            >
              <p className="text-sm text-text-secondary mb-3">
                Add your API keys to fetch real content:
              </p>
              <div className="grid md:grid-cols-2 gap-3">
                <Input
                  type="password"
                  placeholder="YouTube API Key"
                  value={youtubeKey}
                  onChange={(e) => setYoutubeKey(e.target.value)}
                  className="text-sm"
                  data-testid="youtube-api-input"
                />
                <Input
                  type="password"
                  placeholder="Twitter Bearer Token"
                  value={twitterKey}
                  onChange={(e) => setTwitterKey(e.target.value)}
                  className="text-sm"
                  data-testid="twitter-api-input"
                />
              </div>
            </motion.div>
          )}
        </div>
      </header>

      {/* Results Section */}
      <div className="container mx-auto px-8 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-24" data-testid="loading-indicator">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-text-secondary">Searching for content...</p>
            </div>
          </div>
        ) : results.length > 0 ? (
          <>
            {/* Filter Tabs */}
            <div className="mb-8 flex items-center gap-6">
              <div className="flex items-center gap-2 text-text-secondary">
                <Filter className="w-5 h-5" />
                <span className="text-sm font-labels">Filter by:</span>
              </div>
              <Tabs value={selectedPlatform} onValueChange={setSelectedPlatform} data-testid="platform-filter">
                <TabsList className="bg-surface">
                  <TabsTrigger value="all" data-testid="filter-all">All</TabsTrigger>
                  <TabsTrigger value="youtube" data-testid="filter-youtube">
                    <Youtube className="w-4 h-4 mr-2" />
                    YouTube
                  </TabsTrigger>
                  <TabsTrigger value="twitter" data-testid="filter-twitter">
                    <Twitter className="w-4 h-4 mr-2" />
                    Twitter
                  </TabsTrigger>
                </TabsList>
              </Tabs>
              <span className="text-sm text-text-secondary">
                {filteredResults.length} results
              </span>
            </div>

            {/* Tetris Grid */}
            <div className="grid grid-cols-1 md:grid-cols-8 lg:grid-cols-12 gap-8 auto-rows-[300px]" data-testid="results-grid">
              {filteredResults.map((item, idx) => (
                <MediaCard
                  key={item.id}
                  item={item}
                  index={idx}
                  onClick={() => setSelectedVideo(item)}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-24" data-testid="no-results">
            <MapPin className="w-16 h-16 text-text-secondary mx-auto mb-4 opacity-50" />
            <p className="text-xl text-text-secondary mb-2">No results yet</p>
            <p className="text-sm text-text-secondary">
              Search for a location to discover amazing travel content
            </p>
          </div>
        )}
      </div>

      {/* Video Modal */}
      <VideoModal
        video={selectedVideo}
        onClose={() => setSelectedVideo(null)}
      />

      {/* Auth Modal */}
      <AuthModal
        open={showAuth}
        onClose={() => setShowAuth(false)}
        onSuccess={setUser}
      />
    </div>
  );
};

export default SearchPage;
