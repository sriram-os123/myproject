import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, MapPin, Youtube, Hotel, Play } from "lucide-react";
import { motion } from "framer-motion";
import AuthModal from "@/components/AuthModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const LandingPage = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [showAuth, setShowAuth] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <div className="landing-page">
      {/* Glass Header */}
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-white/70 border-b border-white/40"
        data-testid="header"
      >
        <div className="container mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-headings font-light tracking-tight">Locator</h1>
          </div>
          <nav className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => navigate("/planner")}
              data-testid="planner-button"
            >
              Plan Trip
            </Button>
            {user ? (
              <>
                <Button
                  variant="ghost"
                  onClick={() => navigate("/profile")}
                  data-testid="profile-button"
                >
                  Profile
                </Button>
                <Button
                  variant="outline"
                  onClick={handleLogout}
                  data-testid="logout-button"
                >
                  Logout
                </Button>
              </>
            ) : (
              <Button
                onClick={() => setShowAuth(true)}
                data-testid="login-button"
                className="bg-primary hover:bg-primary-hover text-inverse"
              >
                Sign In
              </Button>
            )}
          </nav>
        </div>
      </motion.header>

      {/* Hero Section */}
      <section className="hero-section relative min-h-screen flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('https://images.pexels.com/photos/17023231/pexels-photo-17023231.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1200&w=1920')`,
          }}
        >
          <div className="absolute inset-0 bg-black/30"></div>
        </div>

        {/* Rotating Earth Globe Animations */}
        <div className="absolute top-20 right-10 pointer-events-none hidden lg:block">
          <div className="earth-globe-container">
            <div className="earth-globe">
              <div className="earth-sphere"></div>
              <div className="earth-overlay"></div>
              {/* Orbiting stars */}
              <div className="star-orbit">
                <div className="star"></div>
              </div>
              <div className="star-orbit" style={{ animationDelay: '-3s', animationDuration: '8s' }}>
                <div className="star"></div>
              </div>
              <div className="star-orbit" style={{ animationDelay: '-6s', animationDuration: '10s' }}>
                <div className="star"></div>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute bottom-32 left-10 pointer-events-none hidden lg:block">
          <div className="earth-globe-container" style={{ width: '220px', height: '220px' }}>
            <div className="earth-globe" style={{ width: '220px', height: '220px' }}>
              <div className="earth-sphere" style={{ width: '220px', height: '220px', animationDuration: '30s' }}></div>
              <div className="earth-overlay" style={{ width: '220px', height: '220px' }}></div>
            </div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative z-10 text-center px-4 max-w-4xl mx-auto"
        >
          <h1 className="font-headings text-4xl sm:text-5xl lg:text-6xl tracking-tighter font-light text-white mb-6">
            Discover the World Through
            <br />
            <span className="font-medium">Social Stories</span>
          </h1>
          <p className="font-body text-lg sm:text-xl text-white/90 mb-12 max-w-2xl mx-auto">
            Discover travel videos and find the best hotels for your next adventure.
            Explore destinations through creator content and book your stay.
          </p>

          {/* Glassmorphism Search Bar */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="backdrop-blur-2xl bg-white/80 p-6 rounded-2xl shadow-2xl border border-white/50 max-w-2xl mx-auto"
          >
            <form onSubmit={handleSearch} data-testid="hero-search-form">
            <div className="flex items-center gap-4">
              <div className="flex-1 relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-secondary" />
                <Input
                  type="text"
                  placeholder="Where do you want to explore? (e.g., Paris, Tokyo, Bali)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 pr-4 py-6 text-lg border-border bg-white/50 focus:bg-white transition-colors"
                  data-testid="location-search-input"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                className="bg-primary hover:bg-primary-hover text-inverse px-8 py-6 text-lg"
                data-testid="search-submit-button"
              >
                <Search className="w-5 h-5 mr-2" />
                Search
              </Button>
            </div>
          </form>
          </motion.div>

          {/* Platform Icons */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="flex items-center justify-center gap-6 mt-8"
          >
            <div className="flex items-center gap-2 text-white/80">
              <Youtube className="w-6 h-6" />
              <span className="text-sm font-body">Travel Videos</span>
            </div>
            <div className="flex items-center gap-2 text-white/80">
              <Hotel className="w-6 h-6" />
              <span className="text-sm font-body">Hotel Search</span>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-8 bg-background">
        <div className="container mx-auto max-w-6xl">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="font-headings text-2xl sm:text-3xl lg:text-4xl tracking-tight font-medium text-center mb-16 text-primary"
          >
            Explore Travel Content Like Never Before
          </motion.h2>

          <div className="grid md:grid-cols-3 gap-12">
            {[
              {
                icon: Search,
                title: "Smart Search",
                description: "Search any location and get curated content from multiple platforms instantly.",
              },
              {
                icon: MapPin,
                title: "Location-Based",
                description: "Discover videos, photos, and posts tagged with your destination of interest.",
              },
              {
                icon: Play,
                title: "Real-Time Content",
                description: "Access the latest travel vlogs, reviews, and experiences from creators worldwide.",
              },
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className="text-center p-8 bg-surface rounded-2xl border border-border hover:shadow-lg transition-shadow duration-300"
                data-testid={`feature-card-${idx}`}
              >
                <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-6">
                  <feature.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-headings text-xl sm:text-2xl font-medium mb-4 text-text-primary">
                  {feature.title}
                </h3>
                <p className="font-body text-base leading-relaxed text-text-secondary">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-8 bg-primary/5">
        <div className="container mx-auto max-w-4xl text-center">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="font-headings text-2xl sm:text-3xl lg:text-4xl tracking-tight font-medium mb-6 text-text-primary"
          >
            Start Your Journey Today
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="font-body text-lg text-text-secondary mb-8"
          >
            Join thousands of travelers discovering the world through authentic social media content.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <Button
              size="lg"
              onClick={() => setShowAuth(true)}
              className="bg-primary hover:bg-primary-hover text-inverse px-12 py-6 text-lg"
              data-testid="cta-button"
            >
              Get Started for Free
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Auth Modal */}
      <AuthModal
        open={showAuth}
        onClose={() => setShowAuth(false)}
        onSuccess={setUser}
      />
    </div>
  );
};

export default LandingPage;
