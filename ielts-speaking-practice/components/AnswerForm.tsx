import React, { useState, useEffect, useRef } from 'react';

interface AnswerFormProps {
    onSubmit: (answer: string) => void;
    isSubmitting: boolean;
}

const AnswerForm: React.FC<AnswerFormProps> = ({ onSubmit, isSubmitting }) => {
    const [answer, setAnswer] = useState('');
    const [timeLeft, setTimeLeft] = useState(180); // 3 minutes in seconds
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // Create a ref to hold the latest answer to avoid stale closures in setInterval.
    const answerRef = useRef(answer);
    useEffect(() => {
        answerRef.current = answer;
    }, [answer]);

    useEffect(() => {
        timerRef.current = setInterval(() => {
            setTimeLeft(prevTime => {
                if (prevTime <= 1) {
                    if(timerRef.current) clearInterval(timerRef.current);
                    // When the timer expires, call onSubmit with the latest answer from the ref.
                    onSubmit(answerRef.current);
                    return 0;
                }
                return prevTime - 1;
            });
        }, 1000);

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
        // The onSubmit prop is a dependency. If it changes (e.g., new session starts),
        // the timer effect will re-run and reset the timer, which is the desired behavior.
    }, [onSubmit]);

    const handleSubmit = () => {
        if(timerRef.current) clearInterval(timerRef.current);
        onSubmit(answer);
    };

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    return (
        <div className="w-full bg-white rounded-lg shadow-lg p-6 mt-6 border border-gray-200">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-800">Your Answer</h3>
                <div className="text-lg font-semibold bg-gray-200 text-gray-800 px-4 py-1 rounded-full">
                    {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                </div>
            </div>
            <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Start typing your answer here..."
                className="w-full h-48 p-4 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow duration-200 resize-none text-gray-700"
                disabled={isSubmitting || timeLeft === 0}
                aria-label="Your Answer"
            />
            <button
                onClick={handleSubmit}
                disabled={isSubmitting || timeLeft === 0}
                className="mt-4 w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-300 shadow-md"
            >
                {isSubmitting ? 'Evaluating...' : 'Submit and Evaluate'}
            </button>
        </div>
    );
};

export default AnswerForm;