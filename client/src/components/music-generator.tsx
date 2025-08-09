import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import AudioPlayer from "@/components/audio-player";
import type { Track } from "@shared/schema";
import { ChevronDown, ChevronUp, Info } from "lucide-react";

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

const styleTags = [
  "upbeat", "sad", "energetic", "calm", "dark", "happy", "mysterious", "epic",
  "classical", "jazz", "rock", "electronic", "hip hop", "country", "folk", "metal",
  "ambient", "funk", "reggae", "blues", "soul", "disco", "techno", "house",
  "fast tempo", "slow tempo", "acoustic", "orchestral", "minimalist", "cinematic"
];

export default function MusicGenerator() {
  const [prompt, setPrompt] = useState("");
  const [currentTrackId, setCurrentTrackId] = useState<string | null>(null);
  const [mode, setMode] = useState<"simple" | "custom">("simple");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isInstrumental, setIsInstrumental] = useState(true);
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [lyrics, setLyrics] = useState("");
  const [songTitle, setSongTitle] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Generate music mutation
  const generateMutation = useMutation({
    mutationFn: async () => {
      // Combine prompt with selected styles
      let finalPrompt = prompt;
      if (selectedStyles.length > 0) {
        finalPrompt = `${prompt}, ${selectedStyles.join(", ")}`;
      }
      if (songTitle) {
        finalPrompt = `${finalPrompt}, titled: "${songTitle}"`;
      }
      
      const response = await apiRequest("POST", "/api/generate-music", { 
        prompt: finalPrompt, 
        duration: 30 
      });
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
    
    generateMutation.mutate();
  };

  const handleSuggestionClick = (suggestion: string) => {
    setPrompt(suggestion);
  };

  const toggleStyle = (style: string) => {
    setSelectedStyles(prev => 
      prev.includes(style) 
        ? prev.filter(s => s !== style)
        : [...prev, style]
    );
  };

  const isGenerating = generateMutation.isPending || currentTrack?.status === "pending";

  return (
    <div>
      {/* Music Generator */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden mb-8">
        {/* Mode Toggle */}
        <div className="border-b border-gray-200 bg-gray-50 p-4">
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={() => setMode("simple")}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                mode === "simple" 
                  ? "bg-white text-purple-600 shadow-md" 
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Simple
            </button>
            <button
              onClick={() => setMode("custom")}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                mode === "custom" 
                  ? "bg-white text-purple-600 shadow-md" 
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Custom
            </button>
            <div className="ml-4 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
              v3.5
            </div>
          </div>
        </div>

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
            </div>

            {mode === "custom" && (
              <div className="space-y-6 mt-6">
                {/* Lyrics Section */}
                <div className="border border-gray-200 rounded-xl p-4 bg-gray-50">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900">🎤 Lyrics</h3>
                      <div className="group relative">
                        <Info className="w-4 h-4 text-gray-400 cursor-help" />
                        <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block w-64 p-2 bg-gray-900 text-white text-xs rounded-lg z-10">
                          Lyrics generation is not available with the current AI model. Only instrumental music can be created.
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        className="px-3 py-1 bg-gray-200 text-gray-400 rounded-lg text-sm cursor-not-allowed"
                        disabled
                      >
                        Auto
                      </button>
                      <button 
                        className="px-3 py-1 bg-gray-200 text-gray-400 rounded-lg text-sm cursor-not-allowed"
                        disabled
                      >
                        Write Lyrics
                      </button>
                    </div>
                  </div>
                  <textarea
                    placeholder="Lyrics feature not available - MusicGen only creates instrumental music"
                    className="w-full h-32 p-3 border border-gray-300 rounded-lg bg-gray-100 text-gray-400 cursor-not-allowed"
                    value={lyrics}
                    onChange={(e) => setLyrics(e.target.value)}
                    disabled
                  />
                  <div className="flex items-center gap-4 mt-3">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isInstrumental}
                        onChange={(e) => setIsInstrumental(e.target.checked)}
                        className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                      />
                      <span className="text-sm font-medium">Instrumental</span>
                    </label>
                  </div>
                </div>

                {/* Styles Section */}
                <div className="border border-gray-200 rounded-xl p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">🎨 Styles</h3>
                  <div className="flex flex-wrap gap-2">
                    {styleTags.map((style) => (
                      <button
                        key={style}
                        onClick={() => toggleStyle(style)}
                        className={`px-3 py-1 rounded-full text-sm transition-all ${
                          selectedStyles.includes(style)
                            ? "bg-purple-600 text-white"
                            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        }`}
                        disabled={isGenerating}
                      >
                        {style}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Advanced Options */}
                <div>
                  <button
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    className="flex items-center gap-2 text-gray-700 hover:text-gray-900 font-medium"
                  >
                    {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    Advanced Options
                    <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-xs ml-2">NEW</span>
                  </button>
                  
                  {showAdvanced && (
                    <div className="mt-4 space-y-4 p-4 bg-gray-50 rounded-xl">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Song Title
                        </label>
                        <input
                          type="text"
                          placeholder="Enter song title (optional)"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                          value={songTitle}
                          onChange={(e) => setSongTitle(e.target.value)}
                        />
                      </div>
                      <div className="text-sm text-gray-500">
                        <p className="font-medium mb-1">Model: MusicGen Melody</p>
                        <p>• Duration: 30 seconds</p>
                        <p>• Quality: Professional stereo mix</p>
                        <p>• Generation time: 30-60 seconds</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {mode === "simple" && (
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
            )}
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
                <>✨ Generate Music</>
              )}
            </button>
            {mode === "simple" && (
              <div className="text-sm text-gray-500 mt-3 space-y-1">
                <p><strong>💡 Pro tips for best results:</strong></p>
                <p>• Include genre, instruments, and mood</p>
                <p>• Try Custom mode for more control over styles</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Audio Player */}
      <AudioPlayer track={currentTrack} />
    </div>
  );
}
