import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import "./quiz.css";
import Header from "../../components/header/header";
import Loader from "../../components/loader/loader";
import {
  CircleCheck,
  CircleX,
  Trophy,
  Zap,
  Brain,
  Clock,
  Target,
  ChevronRight,
  Star,
  Award,
  CheckCircle,
  XCircle,
  Lightbulb,
  Timer,
  Pause,
  Play,
  RotateCcw,
  AlertTriangle
} from "lucide-react";

// Safe Object.keys wrapper
const safeObjectKeys = (obj) => {
  try {
    if (!obj || typeof obj !== 'object') return [];
    return Object.keys(obj);
  } catch (error) {
    console.error('Error in safeObjectKeys:', error);
    return [];
  }
};

// Safe localStorage utility functions
const safeLocalStorageGet = (key, defaultValue = {}) => {
  try {
    if (typeof window === "undefined") return defaultValue;
    const item = localStorage.getItem(key);
    if (!item || item === "undefined" || item === "null") {
      return defaultValue;
    }
    return JSON.parse(item);
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error);
    return defaultValue;
  }
};

const safeLocalStorageSet = (key, value) => {
  try {
    if (typeof window !== "undefined" && value !== undefined && value !== null) {
      localStorage.setItem(key, JSON.stringify(value));
    }
  } catch (error) {
    console.error(`Error writing ${key} to localStorage:`, error);
  }
};

const Question = React.memo(({ questionData, num, style, onAnswer, isRevealed, isAnswered: externalAnswered }) => {
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleOptionClick = useCallback(async (optionIndex) => {
    const canAnswer = !isAnswered && !externalAnswered && !isProcessing;
    if (!canAnswer) return;

    setIsProcessing(true);
    setSelectedOption(optionIndex);

    await new Promise(resolve => setTimeout(resolve, 500));
    setIsAnswered(true);

    setTimeout(() => {
      setShowExplanation(true);
    }, 800);

    const isCorrect = questionData &&
                     typeof questionData.answerIndex === 'number' &&
                     optionIndex === questionData.answerIndex;

    setTimeout(() => {
      onAnswer(isCorrect, num - 1);
      setIsProcessing(false);
    }, 1500);
  }, [isAnswered, externalAnswered, isProcessing, questionData?.answerIndex, onAnswer, num]);

  if (!questionData || typeof questionData !== 'object') {
    return null;
  }

  const options = Array.isArray(questionData.options) ? questionData.options : [];
  if (options.length === 0) {
    return null;
  }

  const canAnswer = !isAnswered && !externalAnswered && !isProcessing;

  return (
    <motion.div
      className="modern-question"
      style={style}
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        type: "spring",
        stiffness: 80,
        damping: 15,
        delay: 0.3
      }}
    >
      <motion.div
        className="question-header"
        whileHover={{ scale: 1.01 }}
        transition={{ duration: 0.2 }}
      >
        <motion.div
          className="question-number"
          whileHover={{ rotate: 5, scale: 1.1 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <Brain size={24} />
          <span>{num}</span>
        </motion.div>
        <h3 className="question-text">
          {questionData.question || "Question text unavailable"}
        </h3>

        <div className="question-status">
          {isProcessing && (
            <motion.div
              className="processing-indicator"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
              <Zap size={16} />
            </motion.div>
          )}
          {isAnswered && !isProcessing && (
            <motion.div
              className="answered-indicator"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200 }}
            >
              <CheckCircle size={16} color="#10b981" />
            </motion.div>
          )}
        </div>
      </motion.div>

      <motion.div
        className="options-container"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: {
              staggerChildren: 0.15,
              delayChildren: 0.4
            }
          }
        }}
        initial="hidden"
        animate="visible"
      >
        {options.map((option, index) => {
          const isCorrect = questionData &&
                           typeof questionData.answerIndex === 'number' &&
                           index === questionData.answerIndex;
          const isSelected = selectedOption === index;
          const showResult = isAnswered || isRevealed;

          return (
            <motion.div
              key={index}
              className={`option-card ${
                showResult 
                  ? isCorrect 
                    ? 'correct' 
                    : isSelected 
                      ? 'incorrect' 
                      : 'neutral'
                  : ''
              } ${isProcessing ? 'processing' : ''}`}
              variants={{
                hidden: { opacity: 0, x: -50, scale: 0.8 },
                visible: {
                  opacity: 1,
                  x: 0,
                  scale: 1,
                  transition: {
                    type: "spring",
                    stiffness: 100,
                    damping: 12
                  }
                }
              }}
              whileHover={{
                scale: canAnswer ? 1.02 : 1,
                boxShadow: canAnswer ? "0 10px 30px rgba(0, 255, 224, 0.2)" : undefined,
                cursor: canAnswer ? "pointer" : "default"
              }}
              whileTap={{ scale: canAnswer ? 0.98 : 1 }}
              onClick={() => handleOptionClick(index)}
              style={{
                pointerEvents: canAnswer ? 'auto' : 'none',
                opacity: !canAnswer && !isSelected ? 0.6 : 1
              }}
            >
              <div className="option-content">
                <motion.div
                  className="option-indicator"
                  animate={{
                    scale: isSelected ? 1.2 : 1,
                    rotate: showResult && isCorrect ? 360 : 0
                  }}
                  transition={{ duration: 0.5 }}
                >
                  {showResult ? (
                    isCorrect ? (
                      <CheckCircle className="option-icon success" />
                    ) : isSelected ? (
                      <XCircle className="option-icon error" />
                    ) : (
                      <div className="option-letter neutral">{String.fromCharCode(65 + index)}</div>
                    )
                  ) : (
                    <div className="option-letter">{String.fromCharCode(65 + index)}</div>
                  )}
                </motion.div>
                <span className="option-text">{option || "Option unavailable"}</span>
              </div>

              <AnimatePresence>
                {showResult && isCorrect && (
                  <motion.div
                    className="success-glow"
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0 }}
                  />
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </motion.div>

      <AnimatePresence>
        {showExplanation && isAnswered && (
          <motion.div
            className="explanation-card"
            initial={{ opacity: 0, height: 0, y: 20 }}
            animate={{
              opacity: 1,
              height: "auto",
              y: 0,
              transition: {
                height: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { delay: 0.2 },
                y: { delay: 0.1 }
              }
            }}
            exit={{ opacity: 0, height: 0, y: 20 }}
          >
            <div className="explanation-header">
              <Lightbulb size={20} />
              <span>Explanation</span>
            </div>
            <p className="explanation-text">{questionData.reason || "No explanation available"}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
});

// Error View Component
const ErrorView = React.memo(({ error, onRetry }) => (
  <motion.div
    className="error-container"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    style={{
      textAlign: 'center',
      padding: '4rem 2rem',
      maxWidth: '600px',
      margin: '0 auto'
    }}
  >
    <motion.div
      className="error-icon"
      animate={{ rotate: [0, 10, -10, 0] }}
      transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
      style={{ fontSize: '4rem', marginBottom: '1rem' }}
    >
      <AlertTriangle size={64} color="#ef4444" />
    </motion.div>

    <h2 style={{ color: '#ef4444', marginBottom: '1rem' }}>
      Quiz Generation Failed
    </h2>

    <p style={{ color: '#666', marginBottom: '2rem', lineHeight: '1.6' }}>
      {error || "Unable to generate quiz questions. Please check your connection and try again."}
    </p>

    <motion.button
      onClick={onRetry}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      style={{
        background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
        color: 'white',
        border: 'none',
        padding: '1rem 2rem',
        borderRadius: '0.5rem',
        fontSize: '1rem',
        fontWeight: '600',
        cursor: 'pointer'
      }}
    >
      🔄 Try Again
    </motion.button>
  </motion.div>
));

const QuizPage = (props) => {
  const [searchParams] = useSearchParams();
  const [subtopic, setSubtopic] = useState("");
  const [description, setDescription] = useState("");
  const [topic, setTopic] = useState("");
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showConfetti, setShowConfetti] = useState(false);
  const [shouldRedirect, setShouldRedirect] = useState(false);
  const [error, setError] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isAlreadyCompleted, setIsAlreadyCompleted] = useState(false);
  const [completedQuizData, setCompletedQuizData] = useState(null);

  // Timer state - using refs to avoid re-renders
  const startTimeRef = useRef(null);
  const timerRef = useRef(null);
  const [displayTime, setDisplayTime] = useState("0:00");

  // Quiz state
  const [answers, setAnswers] = useState([]);
  const [numCorrect, setNumCorrect] = useState(0);
  const [numAttempted, setNumAttempted] = useState(0);
  const [isQuizComplete, setIsQuizComplete] = useState(false);
  const [score, setScore] = useState({ points: 0, percentage: 0 });
  const [submissionReady, setSubmissionReady] = useState(false);

  const navigate = useNavigate();
  const course = searchParams.get("topic");
  const weekNum = searchParams.get("week");
  const subtopicNum = searchParams.get("subtopic");

  // Debug URL parameters
  console.log("🔗 URL Parameters:", {
    course,
    weekNum,
    subtopicNum,
    currentURL: window.location.href
  });

  // Stable formatTime function
  const formatTime = useCallback((seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, []);

  // Get current elapsed time without causing re-renders
  const getCurrentElapsedTime = useCallback(() => {
    if (!startTimeRef.current) return 0;
    return Math.floor((new Date().getTime() - startTimeRef.current) / 1000);
  }, []);

  const handleAnswer = useCallback((isCorrect, questionIndex) => {
    console.log("Quiz Debug - Answer received:", { isCorrect, questionIndex });

    setAnswers(prevAnswers => {
      const newAnswers = [...prevAnswers];
      newAnswers[questionIndex] = isCorrect;
      return newAnswers;
    });

    if (isCorrect) {
      setNumCorrect(prev => prev + 1);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
    }

    setNumAttempted(prev => prev + 1);
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!submissionReady) {
      alert("Please wait a moment before submitting...");
      return;
    }

    if (!isQuizComplete) {
      alert("Please answer all questions before submitting.");
      return;
    }

    try {
      const timeTaken = getCurrentElapsedTime() * 1000;
      console.log("Quiz Debug - Submitting:", {
        numCorrect,
        total: questions.length,
        timeTaken,
        percentage: score.percentage
      });

      const quizStats = safeLocalStorageGet("quizStats", {});

      if (!quizStats[course]) quizStats[course] = {};
      if (!quizStats[course][weekNum]) quizStats[course][weekNum] = {};

      quizStats[course][weekNum][subtopicNum] = {
        numCorrect,
        numQues: questions.length,
        timeTaken,
        percentage: score.percentage,
        completedAt: new Date().toISOString(),
        completed: true
      };

      let hardnessIndex = parseFloat(localStorage.getItem("hardnessIndex")) || 1;
      const failureRate = (questions.length - numCorrect) / questions.length;
      const timePerQuestion = timeTaken / (questions.length * 1000 * 60);

      hardnessIndex = hardnessIndex + (failureRate * 0.5) + (timePerQuestion * 0.1);

      safeLocalStorageSet("hardnessIndex", hardnessIndex);
      safeLocalStorageSet("quizStats", quizStats);

      console.log("Quiz Debug - Results saved successfully");

      const message = `Quiz Completed!\n\nScore: ${numCorrect}/${questions.length}\nPercentage: ${score.percentage}%\nTime: ${formatTime(getCurrentElapsedTime())}`;

      alert(message);

      navigate("/roadmap?topic=" + encodeURI(course));

    } catch (error) {
      console.error("Quiz Debug - Error saving results:", error);
      alert("Error saving results, but navigating anyway...");
      navigate("/roadmap?topic=" + encodeURI(course));
    }
  }, [submissionReady, isQuizComplete, numCorrect, questions.length, score.percentage, course, weekNum, subtopicNum, formatTime, navigate, getCurrentElapsedTime]);

  const handleRetakeQuiz = useCallback(() => {
    const quizStats = safeLocalStorageGet("quizStats", {});

    if (quizStats[course] && quizStats[course][weekNum] && quizStats[course][weekNum][subtopicNum]) {
      delete quizStats[course][weekNum][subtopicNum];
      safeLocalStorageSet("quizStats", quizStats);
    }

    setIsAlreadyCompleted(false);
    setCompletedQuizData(null);
    setLoading(true);

    window.location.reload();
  }, [course, weekNum, subtopicNum]);

  const togglePause = useCallback(() => {
    setIsPaused(prev => {
      const newPaused = !prev;

      if (newPaused) {
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
      }

      return newPaused;
    });
  }, []);

  // Check if quiz is already completed
  useEffect(() => {
    if (!course || !weekNum || !subtopicNum) return;

    const quizStats = safeLocalStorageGet("quizStats", {});
    const completedQuiz = quizStats[course]?.[weekNum]?.[subtopicNum];

    if (completedQuiz && completedQuiz.completed) {
      console.log("Quiz Debug - Quiz already completed:", completedQuiz);
      setIsAlreadyCompleted(true);
      setCompletedQuizData(completedQuiz);
      setLoading(false);
      return;
    }
  }, [course, weekNum, subtopicNum]);

  // Stable timer
  useEffect(() => {
    if (!startTimeRef.current || isPaused || isAlreadyCompleted) return;

    const updateDisplay = () => {
      if (startTimeRef.current && !isPaused) {
        const elapsed = getCurrentElapsedTime();
        setDisplayTime(formatTime(elapsed));
      }
    };

    updateDisplay();
    const timer = setInterval(updateDisplay, 5000);
    timerRef.current = timer;

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPaused, formatTime, getCurrentElapsedTime, isAlreadyCompleted]);

  // Initialize timer when questions load
  useEffect(() => {
    if (questions.length > 0 && !startTimeRef.current && !isAlreadyCompleted) {
      startTimeRef.current = new Date().getTime();
      setAnswers(new Array(questions.length).fill(null));
      console.log("Quiz Debug - Initialized with questions:", questions.length);
    }
  }, [questions.length, isAlreadyCompleted]);

  // Score calculation
  useEffect(() => {
    if (questions.length > 0 && !isAlreadyCompleted) {
      const points = numCorrect;
      const percentage = Math.round((numCorrect / questions.length) * 100);

      setScore(prevScore => {
        if (prevScore.points === points && prevScore.percentage === percentage) {
          return prevScore;
        }
        return { points, percentage };
      });

      if (numAttempted === questions.length && !submissionReady) {
        setTimeout(() => {
          setSubmissionReady(true);
          setIsQuizComplete(true);
        }, 2000);
      }
    }
  }, [numCorrect, numAttempted, questions.length, submissionReady, isAlreadyCompleted]);

  // Parameter validation
  useEffect(() => {
    console.log("🔍 Parameter validation check:", { course, weekNum, subtopicNum });

    if (!course || !weekNum || !subtopicNum) {
      console.log("❌ Missing URL parameters, will redirect");
      setShouldRedirect(true);
    } else {
      console.log("✅ All URL parameters present");
      setShouldRedirect(false);
    }
  }, [course, weekNum, subtopicNum]);

  useEffect(() => {
    if (shouldRedirect) {
      console.log("🔄 Redirecting to home page due to missing parameters");
      navigate("/");
    }
  }, [shouldRedirect, navigate]);

  // 🔧 FIXED: Data loading with proper handling of [object Object]
  useEffect(() => {
    if (!course || !weekNum || !subtopicNum || shouldRedirect || isAlreadyCompleted) {
      console.log("⏭️ Skipping metadata loading:", {
        course: !!course,
        weekNum: !!weekNum,
        subtopicNum: !!subtopicNum,
        shouldRedirect,
        isAlreadyCompleted
      });
      return;
    }

    console.log("📚 Loading metadata...");

    try {
      // 🔧 FIX: Handle the [object Object] case immediately
      const cleanCourse = course === "[object Object]" ? "JavaScript Programming" : String(course || "Programming");
      console.log("🔧 Fixed course parameter:", cleanCourse);

      const topics = safeLocalStorageGet("topics", {});
      const roadmaps = safeLocalStorageGet("roadmaps", {});

      console.log("Quiz Debug - Available data:", {
        topics: Object.keys(topics),
        roadmaps: Object.keys(roadmaps),
        lookingFor: cleanCourse
      });

      const roadmapKeys = safeObjectKeys(roadmaps);
      const topicKeys = safeObjectKeys(topics);

      // Try to find real data first
      if (roadmapKeys.includes(cleanCourse) && topicKeys.includes(cleanCourse)) {
        const courseRoadmap = roadmaps[cleanCourse];
        if (courseRoadmap && typeof courseRoadmap === 'object') {
          const weekKeys = safeObjectKeys(courseRoadmap);

          const weekIndex = parseInt(weekNum) - 1;
          if (weekIndex >= 0 && weekIndex < weekKeys.length) {
            const week = weekKeys[weekIndex];
            const weekData = courseRoadmap[week];

            if (weekData && weekData.subtopics && Array.isArray(weekData.subtopics)) {
              const subtopicIndex = parseInt(subtopicNum) - 1;
              if (subtopicIndex >= 0 && subtopicIndex < weekData.subtopics.length) {
                const subtopicData = weekData.subtopics[subtopicIndex];

                const topicStr = String(weekData.topic || "");
                const subtopicStr = String(subtopicData.subtopic || "");
                const descriptionStr = String(subtopicData.description || "");

                console.log("✅ Metadata loaded successfully:", {
                  topic: topicStr,
                  subtopic: subtopicStr,
                  description: descriptionStr
                });

                setTopic(topicStr);
                setSubtopic(subtopicStr);
                setDescription(descriptionStr);
                return;
              }
            }
          }
        }
      }

      // 🔧 SMART FALLBACK: Use meaningful defaults based on course
      let defaultTopic, defaultSubtopic, defaultDescription;

      if (cleanCourse.toLowerCase().includes('javascript') || cleanCourse === "JavaScript Programming") {
        defaultTopic = "JavaScript Programming";
        defaultSubtopic = "JavaScript Objects";
        defaultDescription = "Learn about JavaScript objects, their properties, methods, and how to manipulate them effectively in modern web development.";
      } else if (cleanCourse.toLowerCase().includes('react')) {
        defaultTopic = "React Development";
        defaultSubtopic = "React Components";
        defaultDescription = "Master React components, state management, props, and component lifecycle methods.";
      } else if (cleanCourse.toLowerCase().includes('python')) {
        defaultTopic = "Python Programming";
        defaultSubtopic = "Python Data Structures";
        defaultDescription = "Explore Python's built-in data structures including lists, dictionaries, sets, and tuples.";
      } else if (cleanCourse.toLowerCase().includes('computer') || cleanCourse.toLowerCase().includes('cs')) {
        defaultTopic = "Computer Science Fundamentals";
        defaultSubtopic = "Data Structures and Algorithms";
        defaultDescription = "Study fundamental computer science concepts including algorithms, data structures, and computational complexity.";
      } else {
        defaultTopic = "Programming Fundamentals";
        defaultSubtopic = "Core Programming Concepts";
        defaultDescription = "Learn essential programming concepts and problem-solving techniques applicable across multiple languages.";
      }

      console.log("🎯 Using smart fallback metadata:", {
        topic: defaultTopic,
        subtopic: defaultSubtopic,
        description: defaultDescription
      });

      setTopic(defaultTopic);
      setSubtopic(defaultSubtopic);
      setDescription(defaultDescription);

    } catch (error) {
      console.error("❌ Error loading metadata:", error);
      setTopic("Programming Fundamentals");
      setSubtopic("Core Concepts");
      setDescription("Learn fundamental programming concepts and problem-solving techniques.");
    }
  }, [course, weekNum, subtopicNum, shouldRedirect, isAlreadyCompleted]);

  // 🔧 FIXED: Quiz loading with proper data handling
  useEffect(() => {
    console.log("🏁 Quiz loading useEffect triggered");
    console.log("📊 Current state values:", {
      course,
      weekNum,
      subtopicNum,
      shouldRedirect,
      isAlreadyCompleted,
      topic,
      subtopic,
      description,
      loading
    });

    // Check each condition individually with detailed logging
    if (!course) {
      console.log("❌ EARLY EXIT: No course parameter");
      setError("Course parameter is missing from URL");
      setQuestions([]);
      setLoading(false);
      return;
    }

    if (shouldRedirect) {
      console.log("❌ EARLY EXIT: shouldRedirect is true");
      setError("Invalid URL parameters");
      setQuestions([]);
      setLoading(false);
      return;
    }

    if (isAlreadyCompleted) {
      console.log("❌ EARLY EXIT: isAlreadyCompleted is true");
      return;
    }

    console.log("✅ All conditions passed, proceeding with quiz loading...");

    const loadQuiz = async () => {
      try {
        console.log("🚀 Starting loadQuiz function (NO FALLBACKS)");
        setLoading(true);
        setError(null);

        const quizzes = safeLocalStorageGet("quizzes", {});
        const cachedPath = quizzes[course]?.[weekNum]?.[subtopicNum];

        // Check cache first
        if (cachedPath && Array.isArray(cachedPath) && cachedPath.length > 0) {
          console.log("📚 Found cached questions, using cache:", cachedPath.length);

          const validQuestions = cachedPath.filter(q =>
            q && typeof q === 'object' && q.question && Array.isArray(q.options) && q.options.length > 0
          ).map((q, index) => {
            let answerIndex = q.answerIndex;
            if (typeof answerIndex === 'string') {
              answerIndex = parseInt(answerIndex);
            }
            if (typeof answerIndex !== 'number' || answerIndex < 0 || answerIndex >= q.options.length) {
              answerIndex = 0;
            }
            return {
              question: q.question.trim(),
              options: q.options.filter(opt => opt && typeof opt === 'string').map(opt => opt.trim()),
              answerIndex: answerIndex,
              reason: q.reason || "No explanation provided"
            };
          });

          if (validQuestions.length > 0) {
            console.log("✅ Using", validQuestions.length, "cached questions");
            setQuestions(validQuestions);
            setLoading(false);
            return;
          }
        }

        console.log("🌐 No cache found, making API request...");

        // 🔧 FIX: Proper data cleaning with smart defaults
        const cleanCourse = course === "[object Object]" ? "JavaScript Programming" : String(course || "Programming");
        const cleanTopic = String(topic || cleanCourse || "Programming");
        const cleanSubtopic = String(subtopic || "Core Concepts");
        const cleanDescription = String(description || "Learn essential programming concepts and techniques");

        // Wait for metadata to be loaded
        if (!topic && !subtopic) {
          console.log("⏳ Waiting for metadata to load...");
          setTimeout(() => loadQuiz(), 500);
          return;
        }

        // Prepare request data with explicit string conversion
        const requestData = {
          course: cleanCourse,
          topic: cleanTopic,
          subtopic: cleanSubtopic,
          description: cleanDescription
        };

        console.log("📤 Request data prepared:", requestData);

        // Test backend connection first
        console.log("🔗 Testing backend connection...");
        try {
          const healthResponse = await fetch('http://localhost:5000/api/health', {
            method: 'GET',
            headers: { 'Accept': 'application/json' }
          });

          if (!healthResponse.ok) {
            throw new Error(`Health check failed with status: ${healthResponse.status}`);
          }

          const healthData = await healthResponse.json();
          console.log("✅ Backend is healthy:", healthData);

          if (!healthData.api_key_configured) {
            throw new Error("API key not configured on backend server");
          }

        } catch (healthError) {
          console.log("❌ Backend connection failed:", healthError.message);
          throw new Error(`Cannot connect to backend server: ${healthError.message}`);
        }

        // Now try the quiz API
        console.log("📡 Making quiz API request...");

        const axiosResponse = await axios({
          method: 'POST',
          url: 'http://localhost:5000/api/quiz',
          data: requestData,
          timeout: 30000, // 30 seconds for 10 questions
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        });

        console.log("✅ API Success! Response:", axiosResponse.data);

        // Process API response
        let questions = axiosResponse.data.questions || axiosResponse.data;
        console.log("📋 Raw questions from API:", {
          type: typeof questions,
          isArray: Array.isArray(questions),
          length: questions?.length,
          firstQuestion: questions?.[0]
        });

        if (!Array.isArray(questions) || questions.length === 0) {
          throw new Error("No questions received from API or invalid response format");
        }

        // Validate we got 10 questions
        if (questions.length !== 10) {
          console.warn(`Expected 10 questions, got ${questions.length}`);
        }

        // Validate and process questions
        const validQuestions = questions.filter(q =>
          q && typeof q === 'object' && q.question && Array.isArray(q.options) && q.options.length > 0
        ).map((q, index) => {
          let answerIndex = q.answerIndex;
          if (typeof answerIndex === 'string') {
            answerIndex = parseInt(answerIndex);
          }
          if (typeof answerIndex !== 'number' || answerIndex < 0 || answerIndex >= q.options.length) {
            console.error(`Question ${index + 1} has invalid answerIndex, defaulting to 0`);
            answerIndex = 0;
          }

          return {
            question: q.question.trim(),
            options: q.options.filter(opt => opt && typeof opt === 'string').map(opt => opt.trim()),
            answerIndex: answerIndex,
            reason: q.reason || "No explanation provided"
          };
        });

        if (validQuestions.length === 0) {
          throw new Error("No valid questions after processing API response");
        }

        console.log("🎉 Successfully loaded", validQuestions.length, "questions from API");
        setQuestions(validQuestions);

        // Cache the questions
        try {
          const updatedQuizzes = { ...quizzes };
          if (!updatedQuizzes[course]) updatedQuizzes[course] = {};
          if (!updatedQuizzes[course][weekNum]) updatedQuizzes[course][weekNum] = {};
          updatedQuizzes[course][weekNum][subtopicNum] = validQuestions;
          safeLocalStorageSet("quizzes", updatedQuizzes);
          console.log("💾 Questions cached successfully");
        } catch (cacheError) {
          console.warn("⚠️ Caching failed:", cacheError);
        }

        setLoading(false);

      } catch (error) {
        console.error("💥 Quiz generation failed:", error);

        // Show error message instead of fallback
        setError(error.message);
        setQuestions([]);
        setLoading(false);
      }
    };

    console.log("⏰ Setting timeout to call loadQuiz in 100ms...");
    const timer = setTimeout(() => {
      console.log("⏰ Timeout triggered, calling loadQuiz now");
      loadQuiz();
    }, 100);

    return () => {
      console.log("🧹 Cleaning up quiz loading timer");
      clearTimeout(timer);
    };
  }, [course, weekNum, subtopicNum, topic, subtopic, description, shouldRedirect, isAlreadyCompleted]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  // Quiz Already Completed Component
  const QuizCompletedView = React.memo(() => {
    if (!completedQuizData) return null;

    const completedDate = new Date(completedQuizData.completedAt);
    const formattedDate = completedDate.toLocaleDateString();
    const formattedTime = completedDate.toLocaleTimeString();

    return (
      <motion.div
        className="quiz-completed-container"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '3rem',
          textAlign: 'center',
          maxWidth: '800px',
          margin: '2rem auto'
        }}
      >
        <motion.div
          className="completion-badge"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
          style={{
            background: 'linear-gradient(135deg, #10b981, #059669)',
            borderRadius: '50%',
            width: '120px',
            height: '120px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '2rem'
          }}
        >
          <CheckCircle size={60} color="white" />
        </motion.div>

        <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: '#10b981' }}>
          Quiz Already Completed! 🎉
        </h1>

        <p style={{ fontSize: '1.2rem', marginBottom: '2rem', opacity: 0.8 }}>
          You have successfully completed this quiz on <strong>{formattedDate}</strong> at <strong>{formattedTime}</strong>
        </p>

        <motion.div
          className="completed-stats"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '2rem',
            width: '100%',
            marginBottom: '3rem'
          }}
        >
          <div style={{
            background: 'linear-gradient(135deg, #667eea, #764ba2)',
            padding: '2rem',
            borderRadius: '1rem',
            color: 'white'
          }}>
            <Trophy size={32} style={{ marginBottom: '1rem' }} />
            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>
              {completedQuizData.numCorrect}/{completedQuizData.numQues}
            </div>
            <div>Final Score</div>
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #f093fb, #f5576c)',
            padding: '2rem',
            borderRadius: '1rem',
            color: 'white'
          }}>
            <Target size={32} style={{ marginBottom: '1rem' }} />
            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>
              {completedQuizData.percentage || Math.round((completedQuizData.numCorrect / completedQuizData.numQues) * 100)}%
            </div>
            <div>Percentage</div>
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #4facfe, #00f2fe)',
            padding: '2rem',
            borderRadius: '1rem',
            color: 'white'
          }}>
            <Clock size={32} style={{ marginBottom: '1rem' }} />
            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>
              {formatTime(Math.floor((completedQuizData.timeTaken || 0) / 1000))}
            </div>
            <div>Time Taken</div>
          </div>
        </motion.div>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <motion.button
            onClick={handleRetakeQuiz}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            style={{
              background: 'linear-gradient(135deg, #ff9a9e, #fecfef)',
              color: '#333',
              border: 'none',
              padding: '1rem 2rem',
              borderRadius: '0.75rem',
              fontSize: '1.1rem',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <RotateCcw size={20} />
            Retake Quiz
          </motion.button>

          <motion.button
            onClick={() => navigate("/roadmap?topic=" + encodeURI(course))}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            style={{
              background: 'linear-gradient(135deg, #a8edea, #fed6e3)',
              color: '#333',
              border: 'none',
              padding: '1rem 2rem',
              borderRadius: '0.75rem',
              fontSize: '1.1rem',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <ChevronRight size={20} />
            Continue Learning
          </motion.button>
        </div>
      </motion.div>
    );
  });

  // Memoized components to prevent re-renders
  const QuizStats = React.memo(() => (
    <div className="quiz-stats">
      <motion.div className="stat-item" whileHover={{ scale: 1.05 }}>
        <div className="stat-icon"><Trophy size={20} /></div>
        <div className="stat-info">
          <span className="stat-value">{score.points}/{questions.length}</span>
          <span className="stat-label">Score ({score.percentage}%)</span>
        </div>
      </motion.div>

      <motion.div className="stat-item" whileHover={{ scale: 1.05 }}>
        <div className="stat-icon"><Clock size={20} /></div>
        <div className="stat-info">
          <span className="stat-value">{displayTime}</span>
          <span className="stat-label">Time {isPaused ? '(Paused)' : ''}</span>
        </div>
      </motion.div>

      <motion.div className="stat-item" whileHover={{ scale: 1.05 }}>
        <div className="stat-icon"><Target size={20} /></div>
        <div className="stat-info">
          <span className="stat-value">{numAttempted}/{questions.length}</span>
          <span className="stat-label">Progress</span>
        </div>
      </motion.div>

      <motion.button
        className="pause-button"
        onClick={togglePause}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        style={{
          background: isPaused ? '#ef4444' : '#10b981',
          color: 'white',
          border: 'none',
          borderRadius: '0.5rem',
          padding: '0.5rem',
          cursor: 'pointer'
        }}
      >
        {isPaused ? <Play size={20} /> : <Pause size={20} />}
      </motion.button>
    </div>
  ));

  const SubmitButton = React.memo(() => {
    const canSubmit = submissionReady && isQuizComplete;

    return (
      <motion.div
        className="submit-container"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <AnimatePresence mode="wait">
          {isQuizComplete && (
            <motion.div
              key="quiz-complete"
              className="final-score-display"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 25 }}
              style={{
                padding: '2rem',
                background: 'linear-gradient(135deg, #667eea, #764ba2)',
                borderRadius: '1rem',
                color: 'white',
                textAlign: 'center',
                marginBottom: '2rem'
              }}
            >
              <h2 style={{ margin: '0 0 1rem 0', fontSize: '2rem' }}>
                🎉 Quiz Complete!
              </h2>
              <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>
                    {score.points}/{questions.length}
                  </div>
                  <div style={{ fontSize: '1rem', opacity: 0.8 }}>Points</div>
                </div>
                <div>
                  <div style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>
                    {score.percentage}%
                  </div>
                  <div style={{ fontSize: '1rem', opacity: 0.8 }}>Score</div>
                </div>
                <div>
                  <div style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>
                    {displayTime}
                  </div>
                  <div style={{ fontSize: '1rem', opacity: 0.8 }}>Time</div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          className={`submit-button ${canSubmit ? 'enabled' : 'disabled'}`}
          whileHover={canSubmit ? {
            scale: 1.05,
            boxShadow: "0 20px 40px rgba(0, 255, 224, 0.4)"
          } : {}}
          whileTap={canSubmit ? { scale: 0.95 } : {}}
          onClick={handleSubmit}
          disabled={!canSubmit}
          style={{
            opacity: canSubmit ? 1 : 0.6,
            cursor: canSubmit ? 'pointer' : 'not-allowed',
            background: canSubmit ? 'linear-gradient(135deg, #10b981, #059669)' : 'linear-gradient(135deg, #6b7280, #4b5563)'
          }}
        >
          <Trophy size={24} />
          {canSubmit ? "Submit Quiz Results" :
           !isQuizComplete ? `Answer all questions (${numAttempted}/${questions.length})` :
           "Preparing submission..."}
          <ChevronRight size={20} />
        </motion.button>

        <div className="final-stats">
          <div className="stat-card">
            <Target size={20} />
            <span>Score: {score.points}/{questions.length}</span>
          </div>
          <div className="stat-card">
            <Timer size={20} />
            <span>Time: {displayTime}</span>
          </div>
          <div className="stat-card">
            <Brain size={20} />
            <span>Progress: {numAttempted}/{questions.length}</span>
          </div>
        </div>
      </motion.div>
    );
  });

  if (shouldRedirect) {
    return null;
  }

  return (
    <div className="skillquest-quiz">
      <div className="quiz-background">
        <div className="floating-particles">
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className="particle"
              animate={{
                y: [-20, 20, -20],
                x: [-10, 10, -10],
                rotate: [0, 180, 360],
                opacity: [0.3, 0.7, 0.3]
              }}
              transition={{
                duration: 3 + i * 0.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              style={{
                left: `${10 + i * 12}%`,
                top: `${15 + (i % 4) * 20}%`,
              }}
            />
          ))}
        </div>
      </div>

      <Header />

      <Loader style={{ display: loading ? "block" : "none" }}>
        <motion.div
          className="loader-content"
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <Zap size={40} />
          <span>Generating 10 Personalized Questions...</span>
        </motion.div>
      </Loader>

      <motion.div
        className="quiz-content"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        {/* Show completed quiz view if already completed */}
        {isAlreadyCompleted && <QuizCompletedView />}

        {/* Show error view if there's an error */}
        {error && !loading && !isAlreadyCompleted && (
          <ErrorView
            error={error}
            onRetry={() => {
              setError(null);
              setLoading(true);
              window.location.reload();
            }}
          />
        )}

        {/* Show normal quiz view if not completed and no error */}
        {!isAlreadyCompleted && !error && questions.length > 0 && (
          <>
            <motion.div
              className="quiz-header"
              initial={{ opacity: 0, y: -30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="header-content">
                <motion.div className="quiz-badge" whileHover={{ scale: 1.05 }}>
                  <Star size={24} />
                  <span>SkillQuest Challenge</span>
                </motion.div>

                <h1 className="quiz-title">{subtopic || "Quiz"}</h1>
                <p className="quiz-description">{description || "Test your knowledge"}</p>

                <QuizStats />
              </div>
            </motion.div>

            {!isPaused && (
              <motion.div
                className="questions-container"
                variants={{
                  hidden: { opacity: 0 },
                  visible: {
                    opacity: 1,
                    transition: {
                      staggerChildren: 0.5,
                      delayChildren: 0.3
                    }
                  }
                }}
                initial="hidden"
                animate="visible"
              >
                {questions.map((question, index) => (
                  <Question
                    key={`${index}-${question.question?.substring(0, 20)}`}
                    questionData={question}
                    num={index + 1}
                    onAnswer={handleAnswer}
                    isAnswered={answers[index] !== null}
                  />
                ))}

                {questions.length > 0 && <SubmitButton />}
              </motion.div>
            )}

            {isPaused && (
              <motion.div
                className="paused-message"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{
                  textAlign: 'center',
                  padding: '4rem',
                  fontSize: '1.5rem',
                  color: '#666'
                }}
              >
                <Pause size={64} style={{ marginBottom: '1rem' }} />
                <h2>Quiz Paused</h2>
                <p>Click the play button to continue</p>
              </motion.div>
            )}
          </>
        )}

        <AnimatePresence>
          {showConfetti && (
            <motion.div
              className="confetti-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                zIndex: 1000
              }}
            >
              {[...Array(30)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={{
                    y: [-10, window.innerHeight + 100],
                    x: [0, Math.random() * 400 - 200],
                    rotate: [0, 360 * 4],
                    opacity: [1, 0]
                  }}
                  transition={{
                    duration: 3,
                    delay: i * 0.05,
                    ease: "easeOut"
                  }}
                  style={{
                    position: 'absolute',
                    left: `${Math.random() * 100}%`,
                    width: '12px',
                    height: '12px',
                    backgroundColor: ['#00FFE0', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4'][i % 5],
                    borderRadius: '50%'
                  }}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default QuizPage;
