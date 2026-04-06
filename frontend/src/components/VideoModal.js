import { Dialog, DialogContent } from "@/components/ui/dialog";
import { X, ExternalLink } from "lucide-react";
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
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default VideoModal;
