import { Dialog, DialogContent } from "@/components/ui/dialog";
import { X, ExternalLink, Star, DollarSign, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

const VideoModal = ({ video, onClose }) => {
  if (!video) return null;

  const getEmbedUrl = () => {
    if (video.platform === "youtube") {
      const videoId = video.id;
      return `https://www.youtube.com/embed/${videoId}`;
    }
    return video.media_url;
  };

  const isHotel = video.platform === "hotels";

  return (
    <Dialog open={!!video} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl p-0 bg-black/95 border-none" data-testid="video-modal">
        <div className="relative">
          {/* Close Button */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4 z-50 bg-black/50 hover:bg-black/70 text-white rounded-full"
            onClick={onClose}
            data-testid="close-video-modal"
          >
            <X className="w-5 h-5" />
          </Button>

          {/* Video Player */}
          {video.platform === "youtube" ? (
            <div className="aspect-video bg-black">
              <iframe
                src={getEmbedUrl()}
                title={video.title}
                className="w-full h-full"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                data-testid="youtube-iframe"
              />
            </div>
          ) : (
            <div className="aspect-video bg-black flex items-center justify-center p-8">
              <img
                src={video.thumbnail_url}
                alt={video.title}
                className="max-h-full max-w-full object-contain"
              />
            </div>
          )}

          {/* Video Info */}
          <div className="p-6 bg-black/90">
            <h2 className="font-headings text-2xl font-medium text-white mb-2">
              {video.title}
            </h2>
            
            {isHotel ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4 text-white/70 font-body">
                  {video.rating && (
                    <div className="flex items-center gap-1">
                      <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                      <span className="font-medium">{video.rating}</span>
                      <span className="text-sm">({video.reviews_count} reviews)</span>
                    </div>
                  )}
                  {video.price && (
                    <div className="flex items-center gap-1 text-primary">
                      <DollarSign className="w-5 h-5" />
                      <span className="font-medium text-lg">{video.price}</span>
                    </div>
                  )}
                </div>
                
                <p className="text-white/80 text-sm">{video.description}</p>
                
                <div className="flex gap-3">
                  <Button
                    onClick={() => window.open(video.media_url, '_blank')}
                    className="bg-primary hover:bg-primary-hover text-white flex-1"
                    data-testid="book-now-modal"
                  >
                    Book Now
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => window.open(video.media_url, '_blank')}
                    className="border-white/20 text-white hover:bg-white/10"
                    data-testid="view-details-modal"
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View Details
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <p className="text-white/70 font-body mb-4">{video.author}</p>
                <a
                  href={video.media_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-primary hover:text-primary-hover transition-colors"
                  data-testid="open-original-link"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span className="font-body text-sm">Open on {video.platform === "youtube" ? "YouTube" : video.platform === "hotels" ? "Hotel Site" : "Twitter"}</span>
                </a>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default VideoModal;
