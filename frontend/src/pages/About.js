import React from 'react';
import { InformationCircleIcon, CpuChipIcon, SparklesIcon } from '@heroicons/react/24/outline';

const About = () => {
    return (
        <div className="max-w-4xl mx-auto space-y-12 py-10">
            <header className="text-center space-y-4">
                <h1 className="text-5xl font-extrabold tracking-tight">About CINE.AI</h1>
                <p className="text-xl text-gray-400">The future of movie discovery, powered by intelligence.</p>
            </header>

            <section className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                <div className="card-glass space-y-4 p-8">
                    <div className="bg-purple-600/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto">
                        <InformationCircleIcon className="h-8 w-8 text-purple-400" />
                    </div>
                    <h3 className="text-xl font-bold">Smart Curation</h3>
                    <p className="text-gray-400 text-sm">We analyze thousands of films to find the ones that perfectly match your mood and preferences.</p>
                </div>

                <div className="card-glass space-y-4 p-8">
                    <div className="bg-indigo-600/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto">
                        <CpuChipIcon className="h-8 w-8 text-indigo-400" />
                    </div>
                    <h3 className="text-xl font-bold">Groq AI Engine</h3>
                    <p className="text-gray-400 text-sm">Powered by ultra-fast LPU technology for lightning-fast recommendations and chat responses.</p>
                </div>

                <div className="card-glass space-y-4 p-8">
                    <div className="bg-pink-600/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto">
                        <SparklesIcon className="h-8 w-8 text-pink-400" />
                    </div>
                    <h3 className="text-xl font-bold">Personalized</h3>
                    <p className="text-gray-400 text-sm">Your feedback helps CineAI learn. The more you use it, the better it gets at suggesting your next favorite film.</p>
                </div>
            </section>

            <section className="card-glass p-10 bg-gradient-to-br from-gray-800 to-gray-900 border-none">
                <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
                <p className="text-gray-300 leading-relaxed mb-6">
                    In an era of endless streaming options, "choice paralysis" has become a real problem.
                    CINE.AI was built to cut through the noise. We believe that technology should't just list options,
                    it should understand them. By combining modern data processing with Large Language Models,
                    we provide a curated experience that feels human.
                </p>
                <div className="flex gap-4">
                    <span className="px-3 py-1 bg-gray-700 rounded-full text-xs font-mono text-gray-400">v1.2.0</span>
                    <span className="px-3 py-1 bg-gray-700 rounded-full text-xs font-mono text-gray-400">Open Source</span>
                </div>
            </section>
        </div>
    );
};

export default About;
