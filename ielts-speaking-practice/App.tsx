
import React, { useState, useCallback } from 'react';
import { getQuestionAndVocab, evaluateAnswer } from './services/geminiService';
import type { QuestionData, EvaluationData, VocabularyItem } from './types';
import { AppStatus } from './types';
import AnswerForm from './components/AnswerForm';
import AudioRecorder from './components/AudioRecorder';

// Helper components defined inside App.tsx to keep file count low

const Spinner: React.FC = () => (
    <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
    </div>
);

const QuestionDisplay: React.FC<{ questionData: QuestionData }> = ({ questionData }) => (
    <div className="w-full bg-white rounded-lg shadow-lg p-6 border border-gray-200">
        <h2 className="text-sm font-semibold text-blue-600 uppercase mb-2">IELTS Speaking Question</h2>
        <p className="text-2xl font-bold text-gray-800">{questionData.question}</p>
    </div>
);

const VocabularyList: React.FC<{ vocabulary: VocabularyItem[] }> = ({ vocabulary }) => (
    <div className="w-full bg-white rounded-lg shadow-lg p-6 mt-6 border border-gray-200">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Relevant Vocabulary</h3>
        <ul className="space-y-3">
            {vocabulary.map((item, index) => (
                <li key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                    <span className="font-semibold text-gray-700">{item.english}</span>
                    <span className="text-gray-500">{item.vietnamese}</span>
                </li>
            ))}
        </ul>
    </div>
);

const EvaluationDisplay: React.FC<{ evaluation: EvaluationData, userAnswer: string }> = ({ evaluation, userAnswer }) => (
    <div className="w-full mt-6 space-y-6">
        <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Your Answer</h3>
            <p className="text-gray-700 italic whitespace-pre-wrap">"{userAnswer}"</p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Evaluation Result</h3>
            <div className="flex items-baseline mb-4">
                <span className="text-5xl font-bold text-blue-600">{evaluation.score.toFixed(1)}</span>
                <span className="text-xl font-semibold text-gray-500 ml-2">/ 9.0</span>
            </div>
            <div className="space-y-4">
                <div>
                    <h4 className="font-semibold text-gray-700">Feedback:</h4>
                    <p className="text-gray-600 whitespace-pre-wrap">{evaluation.feedback}</p>
                </div>
                <div>
                    <h4 className="font-semibold text-gray-700">Band 7+ Sample Answer:</h4>
                    <p className="text-gray-600 bg-gray-50 p-4 rounded-md border border-gray-200 whitespace-pre-wrap">{evaluation.sampleAnswer}</p>
                </div>
            </div>
        </div>
    </div>
);

const App: React.FC = () => {
    const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
    const [error, setError] = useState<string | null>(null);
    const [questionData, setQuestionData] = useState<QuestionData | null>(null);
    const [evaluationData, setEvaluationData] = useState<EvaluationData | null>(null);
    const [userAnswer, setUserAnswer] = useState<string>('');

    const startNewSession = useCallback(async () => {
        setStatus(AppStatus.LOADING);
        setError(null);
        setQuestionData(null);
        setEvaluationData(null);
        setUserAnswer('');
        try {
            const data = await getQuestionAndVocab();
            setQuestionData(data);
            setStatus(AppStatus.PRACTICING);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
            setStatus(AppStatus.ERROR);
        }
    }, []);

    const handleAnswerSubmit = useCallback(async (answer: string) => {
        if (!questionData) return;
        setUserAnswer(answer);
        setStatus(AppStatus.EVALUATING);
        setError(null);
        try {
            const data = await evaluateAnswer(questionData.question, answer);
            setEvaluationData(data);
            setStatus(AppStatus.EVALUATED);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
            setStatus(AppStatus.ERROR);
        }
    }, [questionData]);

    const renderContent = () => {
        switch (status) {
            case AppStatus.LOADING:
            case AppStatus.EVALUATING:
                return <div className="mt-20"><Spinner /></div>;
            case AppStatus.PRACTICING:
                return questionData && (
                    <>
                        <QuestionDisplay questionData={questionData} />
                        <VocabularyList vocabulary={questionData.vocabulary} />
                        <AnswerForm onSubmit={handleAnswerSubmit} isSubmitting={status === AppStatus.EVALUATING} />
                    </>
                );
            case AppStatus.EVALUATED:
                return questionData && evaluationData && (
                    <>
                        <QuestionDisplay questionData={questionData} />
                        <EvaluationDisplay evaluation={evaluationData} userAnswer={userAnswer} />
                        <div className="w-full bg-white rounded-lg shadow-lg p-6 mt-6 border border-gray-200">
                            <h3 className="text-xl font-bold text-gray-800 mb-4">Practice Your Pronunciation</h3>
                            <p className="text-gray-600 mb-4">Now, read the sample answer out loud and record yourself to check your fluency and pronunciation.</p>
                            <AudioRecorder />
                        </div>
                    </>
                );
            case AppStatus.ERROR:
                return (
                    <div className="text-center mt-20 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative" role="alert">
                        <strong className="font-bold">An Error Occurred!</strong>
                        <span className="block sm:inline ml-2">{error}</span>
                    </div>
                );
            case AppStatus.IDLE:
            default:
                return (
                    <div className="text-center mt-20">
                        <button
                            onClick={startNewSession}
                            className="bg-blue-600 text-white font-bold py-4 px-8 rounded-lg hover:bg-blue-700 transition-transform transform hover:scale-105 duration-300 shadow-lg"
                        >
                            Start New Practice Session
                        </button>
                    </div>
                );
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            <header className="bg-white shadow-md">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">IELTS Speaking Practice Tool</h1>
                </div>
            </header>
            <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="max-w-3xl mx-auto">
                    {renderContent()}
                    {(status === AppStatus.EVALUATED || status === AppStatus.ERROR) && (
                         <div className="mt-8 text-center">
                            <button
                                onClick={startNewSession}
                                className="bg-gray-700 text-white font-bold py-3 px-6 rounded-lg hover:bg-gray-800 transition-colors duration-300 shadow-md"
                            >
                                Practice a New Question
                            </button>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default App;
