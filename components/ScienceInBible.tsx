
import React, { useState, useEffect, useCallback } from 'react';
import type { ScienceFact } from '../types';
import { getScienceFact } from '../services/geminiService';
import LoadingSpinner from './common/LoadingSpinner';

const ScienceInBible: React.FC = () => {
    const [fact, setFact] = useState<ScienceFact | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchFact = useCallback(async () => {
        try {
            setError(null);
            setIsLoading(true);
            const newFact = await getScienceFact();
            setFact(newFact);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
            setFact(null);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchFact();
    }, [fetchFact]);

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-white rounded-2xl shadow-lg w-full max-w-4xl mx-auto">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
                <h2 className="text-3xl font-bold text-slate-800">Science in the Bible</h2>
                <button
                    onClick={fetchFact}
                    disabled={isLoading}
                    className="mt-4 sm:mt-0 px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-slate-400 transition-all duration-300 ease-in-out flex items-center shadow-md hover:shadow-lg"
                >
                    {isLoading ? 'Discovering...' : 'Discover a New Fact'}
                </button>
            </div>

            {isLoading ? (
                <div className="flex justify-center items-center h-64">
                    <LoadingSpinner text="Searching for scientific insights..." />
                </div>
            ) : error ? (
                 <div className="text-center p-8 bg-red-50 rounded-lg">
                    <p className="text-red-600 font-semibold">Error</p>
                    <p className="text-red-500 mt-2">{error}</p>
                </div>
            ) : fact ? (
                <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 animate-fade-in">
                    <h3 className="text-2xl font-bold text-blue-800 mb-2">{fact.title}</h3>
                    <div className="mb-4">
                        <p className="font-semibold text-slate-700">{fact.verse}</p>
                        <p className="italic text-slate-600 mt-1">"{fact.verseText}"</p>
                    </div>
                    <div>
                        <h4 className="font-semibold text-slate-700 mb-2">Scientific Explanation</h4>
                        <p className="text-slate-800 leading-relaxed">{fact.scientificExplanation}</p>
                    </div>
                </div>
            ) : null}
        </div>
    );
};

export default ScienceInBible;
