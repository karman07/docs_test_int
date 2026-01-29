'use client';

import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { dracula } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { getDocumentation } from '@/lib/documentation';

type ViewMode = 'read' | 'slide';

interface CodeBlockProps {
  children?: React.ReactNode;
  className?: string;
}

// Parse markdown to extract slides
function parseSlides(markdown: string) {
  const slides: Array<{ title: string; content: string }> = [];
  const lines = markdown.split('\n');
  let currentSlide = { title: '', content: '' };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('# ')) {
      if (currentSlide.title) {
        slides.push({ ...currentSlide });
      }
      currentSlide = { title: line.replace('# ', ''), content: '' };
    } else if (line.startsWith('## ')) {
      if (currentSlide.content) {
        slides.push({ ...currentSlide });
      }
      currentSlide.title = line.replace('## ', '');
      currentSlide.content = '';
    } else {
      currentSlide.content += line + '\n';
    }
  }

  if (currentSlide.title) {
    slides.push(currentSlide);
  }

  return slides;
}

let codeBlockIndex = 0;

export default function Home() {
  const [viewMode, setViewMode] = useState<ViewMode>('read');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [slides, setSlides] = useState<Array<{ title: string; content: string }>>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [documentationContent, setDocumentationContent] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadDocumentation = async () => {
      const content = await getDocumentation();
      setDocumentationContent(content);
      const parsedSlides = parseSlides(content);
      setSlides(parsedSlides);
      setIsLoading(false);
    };
    loadDocumentation();
  }, []);

  const handleCopyCode = (code: string, index: number) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleNextSlide = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const handlePrevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const renderCodeBlock = (props: CodeBlockProps) => {
    const { children, className } = props;
    const match = /language-(\w+)/.exec(className || '');
    const language = match ? match[1] : 'text';
    const code = String(children || '').replace(/\n$/, '');
    const currentIndex = codeBlockIndex++;

    return (
      <div className="relative group my-4 rounded-xl overflow-hidden shadow-md bg-gray-900 border border-gray-700">
        <SyntaxHighlighter
          language={language}
          style={dracula}
          className="!m-0 !p-4"
          customStyle={{
            fontSize: '0.875rem',
            lineHeight: '1.5',
            margin: 0,
            padding: '1rem',
          }}
          wrapLines={true}
        >
          {code}
        </SyntaxHighlighter>
        <button
          onClick={() => handleCopyCode(code, currentIndex)}
          className="absolute top-3 right-3 px-3 py-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200 font-semibold shadow-lg"
        >
          {copiedIndex === currentIndex ? '✓ Copied!' : 'Copy'}
        </button>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg font-medium">Loading documentation...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Documentation</h1>
            </div>
          </div>

          {/* Mode Toggle */}
          <div className="flex items-center gap-2 bg-gray-100/80 backdrop-blur rounded-xl p-1.5">
            <button
              onClick={() => {
                setViewMode('read');
                setCurrentSlide(0);
              }}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 flex items-center gap-2 ${
                viewMode === 'read'
                  ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <span>📖</span>
              <span>Read</span>
            </button>
            <button
              onClick={() => {
                setViewMode('slide');
                setCurrentSlide(0);
                codeBlockIndex = 0;
              }}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 flex items-center gap-2 ${
                viewMode === 'slide'
                  ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <span>🎬</span>
              <span>Slide</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {viewMode === 'read' ? (
          /* READ MODE */
          <div className="max-w-5xl mx-auto px-6 py-8">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200">
              <div className="p-10 md:p-12 prose prose-lg max-w-none">
                <ReactMarkdown
                  components={{
                    code(props) {
                      const { children, className } = props;
                      if (className) {
                        return renderCodeBlock(props);
                      }
                      return (
                        <code className="bg-gray-100 text-red-600 px-2.5 py-1.5 rounded-lg text-sm border border-gray-200 font-mono font-semibold">
                          {children}
                        </code>
                      );
                    },
                    pre({ children }) {
                      return <>{children}</>;
                    },
                    h1: ({ children }) => (
                      <h1 className="text-4xl font-bold text-gray-900 mt-10 mb-4 border-b-3 border-gradient-to-r border-blue-500 border-b-4 pb-4">
                        {children}
                      </h1>
                    ),
                    h2: ({ children }) => (
                      <h2 className="text-3xl font-bold text-gray-800 mt-8 mb-4 border-b border-gray-300 pb-3">
                        {children}
                      </h2>
                    ),
                    h3: ({ children }) => (
                      <h3 className="text-2xl font-semibold text-gray-800 mt-6 mb-3">
                        {children}
                      </h3>
                    ),
                    h4: ({ children }) => (
                      <h4 className="text-xl font-semibold text-gray-700 mt-5 mb-2">
                        {children}
                      </h4>
                    ),
                    p: ({ children }) => (
                      <p className="text-gray-700 leading-8 my-4 text-base">
                        {children}
                      </p>
                    ),
                    ul: ({ children }) => (
                      <ul className="list-none pl-0 space-y-2 my-4">
                        {children}
                      </ul>
                    ),
                    ol: ({ children }) => (
                      <ol className="list-decimal list-inside space-y-2 my-4 text-gray-700">
                        {children}
                      </ol>
                    ),
                    li: ({ children }) => (
                      <li className="text-gray-700 flex items-start gap-3 text-base">
                        <span className="text-blue-500 font-bold mt-1">▸</span>
                        <span>{children}</span>
                      </li>
                    ),
                    blockquote: ({ children }) => (
                      <blockquote className="border-l-4 border-blue-500 pl-6 my-6 italic text-gray-600 bg-gradient-to-r from-blue-50 to-indigo-50 py-4 px-6 rounded-r-xl">
                        {children}
                      </blockquote>
                    ),
                    a: ({ href, children }) => (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 font-semibold underline decoration-blue-300 hover:decoration-blue-500"
                      >
                        {children}
                      </a>
                    ),
                    hr: () => <div className="my-8 border-t-2 border-gray-300" />,
                  }}
                >
                  {documentationContent}
                </ReactMarkdown>
              </div>
            </div>
          </div>
        ) : (
          /* SLIDE MODE */
          <div className="flex items-center justify-center min-h-screen py-8 px-6">
            {slides.length > 0 ? (
              <div className="w-full max-w-5xl">
                {/* Slide Container */}
                <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200">
                  <div className="p-12 min-h-96 flex flex-col justify-between bg-gradient-to-br from-white to-blue-50">
                    {/* Slide Content */}
                    <div>
                      <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 mb-8">
                        {slides[currentSlide].title}
                      </h1>
                      <div className="text-gray-700 space-y-3 text-lg">
                        <ReactMarkdown
                          components={{
                            code(props) {
                              const { children, className } = props;
                              if (className) {
                                return renderCodeBlock(props);
                              }
                              return (
                                <code className="bg-gray-100 text-red-600 px-2 py-1 rounded-lg text-sm border border-gray-200 font-mono">
                                  {children}
                                </code>
                              );
                            },
                            pre({ children }) {
                              return <>{children}</>;
                            },
                            h2: ({ children }) => (
                              <h2 className="text-3xl font-bold text-gray-900 mt-4 mb-3">
                                {children}
                              </h2>
                            ),
                            h3: ({ children }) => (
                              <h3 className="text-2xl font-semibold text-gray-800 mt-3 mb-2">
                                {children}
                              </h3>
                            ),
                            p: ({ children }) => (
                              <p className="text-gray-700 leading-7 my-3">
                                {children}
                              </p>
                            ),
                            ul: ({ children }) => (
                              <ul className="list-none pl-0 space-y-2 my-3">
                                {children}
                              </ul>
                            ),
                            li: ({ children }) => (
                              <li className="text-gray-700 flex items-start gap-3">
                                <span className="text-blue-500 font-bold mt-1">▸</span>
                                <span>{children}</span>
                              </li>
                            ),
                          }}
                        >
                          {slides[currentSlide].content}
                        </ReactMarkdown>
                      </div>
                    </div>

                    {/* Slide Counter */}
                    <div className="text-center text-gray-500 text-sm font-medium mt-8 pt-6 border-t border-gray-200">
                      Slide {currentSlide + 1} of {slides.length}
                    </div>
                  </div>
                </div>

                {/* Navigation Controls */}
                <div className="mt-8 flex items-center justify-between gap-4">
                  <button
                    onClick={handlePrevSlide}
                    disabled={currentSlide === 0}
                    className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 disabled:from-gray-300 disabled:to-gray-400 text-white font-bold rounded-xl transition-all duration-200 flex items-center gap-2 shadow-lg disabled:shadow-none"
                  >
                    <span>←</span>
                    <span>Previous</span>
                  </button>

                  <div className="flex items-center gap-2 bg-white px-6 py-3 rounded-xl shadow-md border border-gray-200">
                    {slides.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentSlide(idx)}
                        className={`rounded-full transition-all duration-200 ${
                          idx === currentSlide
                            ? 'bg-gradient-to-r from-blue-500 to-indigo-500 w-3 h-3 shadow-lg'
                            : 'bg-gray-300 w-2 h-2 hover:bg-gray-400'
                        }`}
                        title={`Slide ${idx + 1}`}
                      />
                    ))}
                  </div>

                  <button
                    onClick={handleNextSlide}
                    disabled={currentSlide === slides.length - 1}
                    className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 disabled:from-gray-300 disabled:to-gray-400 text-white font-bold rounded-xl transition-all duration-200 flex items-center gap-2 shadow-lg disabled:shadow-none"
                  >
                    <span>Next</span>
                    <span>→</span>
                  </button>
                </div>

                {/* Keyboard Hint */}
                <div className="text-center text-gray-500 text-xs mt-4 font-medium">
                  💡 Use <kbd className="bg-gray-200 px-2 py-1 rounded text-gray-700 font-semibold">←</kbd> <kbd className="bg-gray-200 px-2 py-1 rounded text-gray-700 font-semibold">→</kbd> arrow keys to navigate
                </div>
              </div>
            ) : (
              <div className="text-center">
                <p className="text-gray-500 text-lg">Loading slides...</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Keyboard Navigation */}
      {viewMode === 'slide' && <KeyboardNavigator onNext={handleNextSlide} onPrev={handlePrevSlide} currentSlide={currentSlide} totalSlides={slides.length} />}
    </div>
  );
}

function KeyboardNavigator({
  onNext,
  onPrev,
  currentSlide,
  totalSlides,
}: {
  onNext: () => void;
  onPrev: () => void;
  currentSlide: number;
  totalSlides: number;
}) {
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' && currentSlide < totalSlides - 1) {
        onNext();
      } else if (e.key === 'ArrowLeft' && currentSlide > 0) {
        onPrev();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [currentSlide, totalSlides, onNext, onPrev]);

  return null;
}
