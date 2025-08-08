import MusicGenerator from "@/components/music-generator";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      {/* Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-blue-600/20"></div>
        <div className="relative max-w-4xl mx-auto px-4 py-8 sm:py-12">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-blue-500 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v6.114a4.5 4.5 0 00-1.828-.114c-1.482 0-2.672 1.19-2.672 2.5s1.19 2.5 2.672 2.5S7.5 14.69 7.5 13.5V8.886a1 1 0 01.804-.98l8-1.6A1 1 0 0017 7v4.114a4.5 4.5 0 00-1.828-.114c-1.482 0-2.672 1.19-2.672 2.5s1.19 2.5 2.672 2.5 2.672-1.19 2.672-2.5V3z"/>
                </svg>
              </div>
              <span className="text-lg font-semibold gradient-text">Baby Suno</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-4">
              Create Music with
              <span className="gradient-text block">AI Magic</span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
              Transform your ideas into beautiful music. Just type what you imagine and let AI compose it for you.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 pb-12">
        <MusicGenerator />
        
        {/* Footer */}
        <footer className="mt-12 text-center">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">🎵 Pro Tips for Better Music</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm text-gray-600">
              <div className="flex items-start gap-2">
                <span className="text-purple-600">•</span>
                <span>Include specific instruments (piano, guitar, drums)</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-purple-600">•</span>
                <span>Mention the mood (happy, sad, energetic, calm)</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-purple-600">•</span>
                <span>Add genre keywords (jazz, rock, electronic, folk)</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center justify-center gap-4 text-sm text-gray-500">
            <span>Powered by</span>
            <span className="font-medium text-purple-600">Meta MusicGen</span>
            <span>via</span>
            <span className="font-medium text-blue-600">Replicate API</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
