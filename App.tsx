
import React, { useState } from 'react';
import { AppView } from './types';
import BibleExplorer from './components/BibleExplorer';
import ScienceInBible from './components/ScienceInBible';
import ImageGenerator from './components/ImageGenerator';
import ChatBot from './components/ChatBot';

const App: React.FC = () => {
    const [currentView, setCurrentView] = useState<AppView>(AppView.BIBLE_EXPLORER);

    const renderView = () => {
        switch (currentView) {
            case AppView.BIBLE_EXPLORER:
                return <BibleExplorer />;
            case AppView.SCIENCE_IN_BIBLE:
                return <ScienceInBible />;
            case AppView.IMAGE_GENERATOR:
                return <ImageGenerator />;
            case AppView.CHAT:
                return <ChatBot />;
            default:
                return <BibleExplorer />;
        }
    };
    
    // Icon components defined here for simplicity, could be in their own file
    const BookIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 16c1.255 0 2.443-.29 3.5-.804V4.804zM14.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 0114.5 16c1.255 0 2.443-.29 3.5-.804v-10A7.968 7.968 0 0014.5 4z" /></svg>;
    const ScienceIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" /></svg>;
    const ImageIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" /></svg>;
    const ChatIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path d="M2 5a2 2 0 012-2h12a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V5zm14 1a1 1 0 00-1-1H5a1 1 0 00-1 1v5a1 1 0 001 1h2v2l3-3h4a1 1 0 001-1V6z" /></svg>;


    const NavButton: React.FC<{ view: AppView; icon: React.ReactNode }> = ({ view, children, icon }) => (
        <button
            onClick={() => setCurrentView(view)}
            className={`flex items-center justify-center font-medium px-4 py-2 rounded-lg transition-all duration-200 ${currentView === view ? 'bg-blue-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-200'}`}
        >
            {icon}
            {children}
        </button>
    );

    return (
        <div className="min-h-screen bg-slate-100 font-sans">
            <header className="bg-white shadow-sm sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-center">
                    <h1 className="text-2xl font-bold text-slate-800">
                        Bible Connect <span className="text-blue-600">AI</span>
                    </h1>
                    <nav className="flex flex-wrap justify-center gap-2 sm:gap-4 mt-4 sm:mt-0">
                        <NavButton view={AppView.BIBLE_EXPLORER} icon={<BookIcon />}>{AppView.BIBLE_EXPLORER}</NavButton>
                        <NavButton view={AppView.SCIENCE_IN_BIBLE} icon={<ScienceIcon />}>{AppView.SCIENCE_IN_BIBLE}</NavButton>
                        <NavButton view={AppView.IMAGE_GENERATOR} icon={<ImageIcon />}>{AppView.IMAGE_GENERATOR}</NavButton>
                        <NavButton view={AppView.CHAT} icon={<ChatIcon />}>{AppView.CHAT}</NavButton>
                    </nav>
                </div>
            </header>
            <main className="py-8 sm:py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {renderView()}
                </div>
            </main>
        </div>
    );
};

export default App;
