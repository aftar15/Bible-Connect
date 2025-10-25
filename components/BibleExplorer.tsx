
import React, { useState, useEffect, useCallback } from 'react';
import type { Book, Verse, CrossReference } from '../types';
import { getBibleBooks, getChapterVerses, getCrossReferences } from '../services/geminiService';
import LoadingSpinner from './common/LoadingSpinner';

const BibleExplorer: React.FC = () => {
    const [books, setBooks] = useState<Book[]>([]);
    const [selectedBook, setSelectedBook] = useState<Book | null>(null);
    const [selectedChapter, setSelectedChapter] = useState<number>(1);
    const [verses, setVerses] = useState<Verse[]>([]);
    const [selectedVerse, setSelectedVerse] = useState<Verse | null>(null);
    const [crossReferences, setCrossReferences] = useState<CrossReference[]>([]);
    
    const [isLoadingBooks, setIsLoadingBooks] = useState(true);
    const [isLoadingVerses, setIsLoadingVerses] = useState(false);
    const [isLoadingCrossRefs, setIsLoadingCrossRefs] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchBooks = useCallback(async () => {
        try {
            setError(null);
            setIsLoadingBooks(true);
            const fetchedBooks = await getBibleBooks();
            setBooks(fetchedBooks);
            if (fetchedBooks.length > 0) {
                setSelectedBook(fetchedBooks[0]);
                setSelectedChapter(1);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoadingBooks(false);
        }
    }, []);

    useEffect(() => {
        fetchBooks();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const fetchVerses = useCallback(async () => {
        if (!selectedBook) return;
        try {
            setError(null);
            setIsLoadingVerses(true);
            setVerses([]);
            setSelectedVerse(null);
            setCrossReferences([]);
            const fetchedVerses = await getChapterVerses(selectedBook.name, selectedChapter);
            setVerses(fetchedVerses);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoadingVerses(false);
        }
    }, [selectedBook, selectedChapter]);

    useEffect(() => {
        fetchVerses();
    }, [fetchVerses]);

    const handleVerseClick = async (verse: Verse) => {
        setSelectedVerse(verse);
        setCrossReferences([]);
        if (!selectedBook) return;

        try {
            setError(null);
            setIsLoadingCrossRefs(true);
            const refs = await getCrossReferences(selectedBook.name, selectedChapter, verse.verse);
            setCrossReferences(refs);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoadingCrossRefs(false);
        }
    };

    const chapterOptions = selectedBook ? Array.from({ length: selectedBook.chapters }, (_, i) => i + 1) : [];

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-white rounded-2xl shadow-lg w-full max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold text-slate-800 mb-6">Bible Explorer</h2>
            
            {isLoadingBooks ? (
                <div className="flex justify-center p-8"><LoadingSpinner text="Loading Bible books..." /></div>
            ) : error && books.length === 0 ? (
                <div className="text-center p-8 bg-red-50 rounded-lg">
                    <p className="text-red-600 font-semibold">Error</p>
                    <p className="text-red-500 mt-2">{error}</p>
                    <button onClick={fetchBooks} className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">Try Again</button>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        <div>
                            <label htmlFor="book-select" className="block text-sm font-medium text-slate-700">Book</label>
                            <select
                                id="book-select"
                                value={selectedBook?.name || ''}
                                onChange={(e) => {
                                    const book = books.find(b => b.name === e.target.value);
                                    if (book) {
                                        setSelectedBook(book);
                                        setSelectedChapter(1);
                                    }
                                }}
                                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-slate-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                            >
                                {books.map(book => <option key={book.name} value={book.name}>{book.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="chapter-select" className="block text-sm font-medium text-slate-700">Chapter</label>
                            <select
                                id="chapter-select"
                                value={selectedChapter}
                                onChange={(e) => setSelectedChapter(Number(e.target.value))}
                                disabled={!selectedBook}
                                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-slate-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                            >
                                {chapterOptions.map(chap => <option key={chap} value={chap}>{chap}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div className="max-h-[60vh] overflow-y-auto pr-4 border-r-0 lg:border-r border-slate-200">
                            <h3 className="text-2xl font-semibold text-slate-700 mb-4 sticky top-0 bg-white py-2">{selectedBook?.name} {selectedChapter}</h3>
                            {isLoadingVerses ? (
                                <div className="flex justify-center p-8"><LoadingSpinner text="Loading verses..." /></div>
                            ) : (
                                <div className="space-y-2">
                                    {verses.map(v => (
                                        <p key={v.verse} onClick={() => handleVerseClick(v)} className={`cursor-pointer p-2 rounded-md transition-colors ${selectedVerse?.verse === v.verse ? 'bg-blue-100 text-blue-900' : 'hover:bg-slate-100'}`}>
                                            <sup className="font-bold text-blue-600 mr-1">{v.verse}</sup>{v.text}
                                        </p>
                                    ))}
                                </div>
                            )}
                        </div>
                        <div className="max-h-[60vh] overflow-y-auto pr-2">
                            <h3 className="text-2xl font-semibold text-slate-700 mb-4 sticky top-0 bg-white py-2">Cross-References</h3>
                            {selectedVerse ? (
                                <>
                                    <p className="mb-4 p-3 bg-blue-50 rounded-lg text-blue-800 font-medium">
                                        Showing references for: <span className="font-bold">{selectedBook?.name} {selectedChapter}:{selectedVerse.verse}</span>
                                    </p>
                                    {isLoadingCrossRefs ? (
                                        <div className="flex justify-center p-8"><LoadingSpinner text="Finding connections..." /></div>
                                    ) : crossReferences.length > 0 ? (
                                        <div className="space-y-4">
                                            {crossReferences.map((ref, index) => (
                                                <div key={index} className="p-4 border border-slate-200 rounded-lg bg-slate-50">
                                                    <p className="font-bold text-blue-700">{ref.verse}</p>
                                                    <p className="mt-1 text-slate-800 italic">"{ref.text}"</p>
                                                    <p className="mt-2 text-sm text-slate-600"><span className="font-semibold">Connection:</span> {ref.explanation}</p>
                                                </div>
                                            ))}
                                        </div>
                                    ) : <p className="text-slate-500 text-center py-8">No cross-references found or loaded.</p>}
                                </>
                            ) : (
                                <div className="flex items-center justify-center h-full text-slate-500 text-center p-8 bg-slate-50 rounded-lg">
                                    Select a verse to see its connections.
                                </div>
                            )}
                        </div>
                    </div>
                     {error && books.length > 0 && (
                        <div className="mt-4 text-center p-2 bg-red-50 rounded-lg text-red-600 font-medium">
                            {error}
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default BibleExplorer;
