
import React, { useState } from 'react';
import { generateImage } from '../services/geminiService';
import LoadingSpinner from './common/LoadingSpinner';

const ImageGenerator: React.FC = () => {
    const [prompt, setPrompt] = useState('');
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!prompt.trim()) {
            setError('Please enter a prompt.');
            return;
        }

        try {
            setError(null);
            setIsLoading(true);
            setImageUrl(null);
            const url = await generateImage(prompt);
            setImageUrl(url);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const examplePrompts = [
        "The parting of the Red Sea in a photorealistic style",
        "Daniel in the lion's den, oil painting",
        "The Tree of Life in a luminous, ethereal garden",
        "A dove descending from heaven as a symbol of peace",
    ];

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-white rounded-2xl shadow-lg w-full max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-slate-800 mb-4">Image Generator</h2>
            <p className="text-slate-600 mb-6">Create beautiful, inspirational images from biblical themes and concepts.</p>
            
            <form onSubmit={handleSubmit} className="space-y-4">
                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g., The Creation of Light, abstract style"
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    rows={3}
                />
                 <div className="flex flex-wrap gap-2">
                    {examplePrompts.map((p) => (
                        <button
                            key={p}
                            type="button"
                            onClick={() => setPrompt(p)}
                            className="px-3 py-1 text-sm bg-slate-100 text-slate-700 rounded-full hover:bg-slate-200 transition-colors"
                        >
                            {p}
                        </button>
                    ))}
                </div>
                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full px-6 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 disabled:bg-slate-400 transition-all duration-300 ease-in-out flex items-center justify-center shadow-md hover:shadow-lg"
                >
                    {isLoading ? 'Generating...' : 'Generate Image'}
                </button>
            </form>

            {error && (
                <div className="mt-6 text-center p-3 bg-red-50 rounded-lg text-red-600 font-medium">
                    {error}
                </div>
            )}
            
            <div className="mt-8">
                {isLoading ? (
                    <div className="flex justify-center items-center h-64 bg-slate-50 rounded-lg">
                        <LoadingSpinner text="Creating your image... This may take a moment."/>
                    </div>
                ) : imageUrl ? (
                    <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
                        <img src={imageUrl} alt={prompt} className="w-full h-auto rounded-md shadow-lg" />
                    </div>
                ) : (
                    <div className="flex justify-center items-center h-64 bg-slate-50 rounded-lg text-slate-500">
                        Your generated image will appear here.
                    </div>
                )}
            </div>
        </div>
    );
};

export default ImageGenerator;
