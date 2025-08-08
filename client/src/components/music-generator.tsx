import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import AudioPlayer from "@/components/audio-player";
import type { Track } from "@shared/schema";

const suggestions = [
  "energetic electronic dance with heavy bass and synthesizers",
  "melancholic acoustic guitar with soft drums, indie folk style",
  "smooth jazz piano with walking bass line and brushed drums",
  "heavy metal guitar riffs with powerful drums and dark atmosphere",
  "ambient chill-out music with atmospheric pads and gentle beats",
  "funk groove with slap bass, electric guitar, and tight drums",
  "classical piano composition in minor key, romantic style",
  "reggae rhythm with clean guitar chords and upbeat drums"
];

export default function MusicGenerator() {
  const [prompt, setPrompt] = useState("");
  const [currentTrackId, setCurrentTrackId] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Generate music mutation
  const generateMutation = useMutation({
    mutationFn: async (prompt: string) => {
      const response = await apiRequest("POST", "/api/generate-music", { prompt, duration: 30 });
      return response.json();
    },
    onSuccess: (data) => {
      setCurrentTrackId(data.trackId);
      toast({
        title: "Generation Started",
        description: "Your 30-second high-quality track is being created. This may take 30-60 seconds.",
      });
    },
    onError: (error) => {
      console.error("Generation failed:", error);
      toast({
        title: "Generation Failed", 
        description: "Something went wrong. Please try again with a different prompt.",
        variant: "destructive"
      });
    }
  });

  // Poll track status
  const { data: currentTrack } = useQuery<Track>({
    queryKey: ["/api/track", currentTrackId],
    enabled: !!currentTrackId,
    refetchInterval: (query) => {
      // Stop polling if track is completed or failed
      return query.state.data?.status === "pending" ? 2000 : false;
    },
  });

  const handleGenerate = () => {
    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt) {
      toast({
        title: "Missing Prompt",
        description: "Please enter a description for your music.",
        variant: "destructive"
      });
      return;
    }
    
    generateMutation.mutate(trimmedPrompt);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setPrompt(suggestion);
  };

  const isGenerating = generateMutation.isPending || currentTrack?.status === "pending";

  return (
    <div>
      {/* Music Generator */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden mb-8">
        <div className="p-6 sm:p-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6 text-center">
            What music do you want to create?
          </h2>
          
          {/* Prompt Input */}
          <div className="space-y-4">
            <div className="relative">
              <input 
                type="text" 
                placeholder="Describe your music in detail... e.g., 'energetic electronic dance with heavy bass and synthesizers'"
                className="w-full px-4 py-4 text-lg border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 focus:outline-none transition-all duration-200"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleGenerate()}
                disabled={isGenerating}
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
                </svg>
              </div>
            </div>
            
            {/* Suggestion Pills */}
            <div className="flex flex-wrap gap-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="px-3 py-2 bg-gray-100 hover:bg-purple-100 text-gray-700 hover:text-purple-700 rounded-full text-sm transition-colors duration-200"
                  disabled={isGenerating}
                >
{suggestion}
                </button>
              ))}
            </div>
          </div>
          
          {/* Generate Button */}
          <div className="mt-8 text-center">
            <button 
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-4 px-8 rounded-xl text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isGenerating ? (
                <div className="inline-flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Creating your music...
                </div>
              ) : (
                <>✨ Make Music</>
              )}
            </button>
            <div className="text-sm text-gray-500 mt-3 space-y-1">
              <p><strong>💡 Pro tips for best results:</strong></p>
              <p>• Include genre, instruments, and mood (e.g., "upbeat funk with slap bass")</p>
              <p>• Mention tempo or energy level (fast, slow, energetic, calm)</p>
              <p>• Each generation creates a unique 30-second track</p>
            </div>
          </div>
        </div>
      </div>

      {/* Audio Player */}
      <AudioPlayer track={currentTrack} />
    </div>
  );
}
