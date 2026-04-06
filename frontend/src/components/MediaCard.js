import { motion } from "framer-motion";
import { Youtube, Twitter, Hotel, Play, ExternalLink, Star, DollarSign } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const MediaCard = ({ item, index, onClick }) => {
  const getSpanClass = () => {
    const patterns = [
      "md:col-span-4 md:row-span-2",
      "md:col-span-4 md:row-span-1", 
      "md:col-span-4 md:row-span-1",
      "md:col-span-8 md:row-span-2",
      "md:col-span-4 md:row-span-1",
      "md:col-span-4 md:row-span-2",
    ];
    return patterns[index % patterns.length];
  };

  const PlatformIcon = item.platform === "youtube" ? Youtube : item.platform === "hotels" ? Hotel : Twitter;
  const isHotel = item.platform === "hotels";

  const handleBookNow = (e) => {
    e.stopPropagation();
    window.open(item.media_url, '_blank');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
      className={`relative group cursor-pointer ${getSpanClass()}`}
      onClick={onClick}
      data-testid={`media-card-${index}`}
    >
      <Card className="h-full overflow-hidden border border-border hover:shadow-xl transition-all duration-700">
        <div className="relative h-full">
          {/* Image */}
          <div className="absolute inset-0">
            <img
              src={item.thumbnail_url}
              alt={item.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              onError={(e) => {
                e.target.src = "https://images.unsplash.com/photo-1554366347-897a5113f6ab?crop=entropy&cs=srgb&fm=jpg&w=800";
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
          </div>

          {/* Platform Badge */}
          <div className="absolute top-4 right-4 z-10">
            <div className="bg-white/90 backdrop-blur-sm rounded-full p-2">
              <PlatformIcon className="w-4 h-4 text-text-primary" />
            </div>
          </div>

          {/* Play Button Overlay */}
          {item.platform === "youtube" && (
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <div className="bg-primary/90 rounded-full p-4">
                <Play className="w-8 h-8 text-white fill-white" />
              </div>
            </div>
          )}

          {/* Content */}
          <div className="absolute bottom-0 left-0 right-0 p-6 z-10">
            <h3 className="font-body font-medium text-white text-lg mb-2 line-clamp-2">
              {item.title}
            </h3>
            <div className="flex items-center gap-3 text-white/80 text-sm mb-3">
              {isHotel ? (
                <>
                  {item.rating && (
                    <span className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      {item.rating}
                    </span>
                  )}
                  {item.reviews_count && (
                    <span>• {item.reviews_count} reviews</span>
                  )}
                </>
              ) : (
                <>
                  <span>{item.author}</span>
                  {item.view_count && (
                    <span>• {item.view_count.toLocaleString()} views</span>
                  )}
                  {item.like_count && (
                    <span>• {item.like_count.toLocaleString()} likes</span>
                  )}
                </>
              )}
            </div>
            
            {/* Hotel Price & Booking */}
            {isHotel && item.price && (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-white font-medium">
                  <DollarSign className="w-4 h-4" />
                  <span className="text-lg">{item.price}</span>
                </div>
                <Button
                  onClick={handleBookNow}
                  size="sm"
                  className="bg-primary hover:bg-primary-hover text-white"
                  data-testid={`book-hotel-${index}`}
                >
                  Book Now
                </Button>
              </div>
            )}
          </div>

          {/* External Link Icon */}
          <div className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
            <ExternalLink className="w-5 h-5 text-white" />
          </div>
        </div>
      </Card>
    </motion.div>
  );
};

export default MediaCard;
