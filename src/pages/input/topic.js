import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import "./topic.css";
import Header from "../../components/header/header";
import {
  ArrowRight,
  LibraryBig,
  Search,
  Sparkles,
  BookOpen,
  Clock,
  Target,
  Zap,
  Brain,
  Rocket,
  Star,
  TrendingUp,
  Award,
  ChevronDown,
  Play,
  CheckCircle
} from "lucide-react";
import Loader from "../../components/loader/loader";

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

// Safe Object.keys wrapper
const safeObjectKeys = (obj) => {
  if (!obj || typeof obj !== 'object') return [];
  return Object.keys(obj);
};

const TopicPage = (props) => {
  const suggestionList = [
    {
      title: "Competitive Programming",
      description: "Master algorithms and data structures",
      icon: <Brain />,
      difficulty: "Advanced",
      trending: true
    },
    {
      title: "Machine Learning",
      description: "Build AI models and neural networks",
      icon: <Rocket />,
      difficulty: "Intermediate",
      trending: true
    },
    {
      title: "Quantitative Finance",
      description: "Mathematical modeling for trading",
      icon: <TrendingUp />,
      difficulty: "Expert",
      trending: false
    },
    {
      title: "Web Development",
      description: "Create modern responsive websites",
      icon: <Zap />,
      difficulty: "Beginner",
      trending: true
    },
    {
      title: "Quantum Technology",
      description: "Explore quantum computing principles",
      icon: <Star />,
      difficulty: "Expert",
      trending: false
    },
  ];

  // Modern gradient color palette
  const colors = [
    { primary: "#ff6b6b", secondary: "#feca57", accent: "#ff9ff3" },
    { primary: "#4ecdc4", secondary: "#44bd32", accent: "#00d2d3" },
    { primary: "#a55eea", secondary: "#fd79a8", accent: "#6c5ce7" },
    { primary: "#26de81", secondary: "#20bf6b", accent: "#0fb9b1" },
    { primary: "#fd9644", secondary: "#fa8231", accent: "#f0932b" },
  ];

  const [topic, setTopic] = useState("");
  const [timeInput, setTimeInput] = useState(4);
  const [timeUnit, setTimeUnit] = useState("Weeks");
  const [time, setTime] = useState("4 Weeks");
  const [knowledgeLevel, setKnowledgeLevel] = useState("Absolute Beginner");
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [showSuggestions, setShowSuggestions] = useState(true);

  useEffect(() => {
    if (topic && topic.trim() !== "") {
      setCurrentStep(2);
    }
  }, [topic]);

  useEffect(() => {
    // Safe time calculation with validation
    const safeTimeInput = Number(timeInput) || 4;
    const safeTimeUnit = timeUnit || "Weeks";
    setTime(`${safeTimeInput} ${safeTimeUnit}`);
  }, [timeInput, timeUnit]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.2,
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 50, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 12,
      },
    },
  };

  const SuggestionCard = ({ item, index, colorScheme }) => {
    // Safety check for item
    if (!item || typeof item !== 'object') {
      return null;
    }

    return (
      <motion.div
        className="suggestion-card"
        variants={itemVariants}
        whileHover={{
          scale: 1.05,
          rotateY: 5,
          boxShadow: `0 25px 50px ${colorScheme.primary}40`
        }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setTopic(item.title || "")}
      >
        <div
          className="card-glow"
          style={{ background: `linear-gradient(135deg, ${colorScheme.primary}, ${colorScheme.secondary})` }}
        />

        <div className="card-header">
          <motion.div
            className="card-icon"
            whileHover={{ rotate: 360 }}
            transition={{ duration: 0.6 }}
            style={{ color: colorScheme.primary }}
          >
            {item.icon || <BookOpen />}
          </motion.div>

          {item.trending && (
            <motion.div
              className="trending-badge"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Sparkles size={14} />
              <span>Trending</span>
            </motion.div>
          )}
        </div>

        <div className="card-content">
          <h3 className="card-title">{item.title || "Untitled Topic"}</h3>
          <p className="card-description">{item.description || "No description available"}</p>

          <div className="card-meta">
            <span className="difficulty-badge" style={{ background: `${colorScheme.accent}20`, color: colorScheme.accent }}>
              {item.difficulty || "Beginner"}
            </span>
          </div>
        </div>

        <motion.div
          className="card-arrow"
          whileHover={{ x: 5 }}
          transition={{ type: "spring", stiffness: 400 }}
        >
          <ArrowRight size={20} />
        </motion.div>
      </motion.div>
    );
  };

  const Suggestions = ({ list }) => {
    // Safety check for list
    const safeList = Array.isArray(list) ? list : [];

    return (
      <motion.div
        className="suggestions-container"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.h3
          className="suggestions-title"
          variants={itemVariants}
        >
          <Star size={24} />
          Popular Learning Paths
        </motion.h3>

        <div className="suggestions-grid">
          {safeList.map((item, i) => (
            <SuggestionCard
              key={i}
              item={item}
              index={i}
              colorScheme={colors[i % colors.length]}
            />
          ))}
        </div>
      </motion.div>
    );
  };

  const TopicInput = () => {
    const [inputVal, setInputVal] = useState("");
    const [isFocused, setIsFocused] = useState(false);

    return (
      <motion.div
        className="topic-input-container"
        variants={itemVariants}
        whileHover={{ scale: 1.02 }}
      >
        <div className={`input-wrapper ${isFocused ? 'focused' : ''}`}>
          <motion.div
            className="input-icon"
            animate={{
              rotate: isFocused ? 360 : 0,
              scale: isFocused ? 1.1 : 1
            }}
            transition={{ duration: 0.5 }}
          >
            <BookOpen size={24} />
          </motion.div>

          <input
            type="text"
            placeholder="What would you like to master today?"
            value={inputVal}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onChange={(e) => {
              const value = e.target.value || "";
              setInputVal(value);
              setShowSuggestions(value.trim() === "");
            }}
          />

          <motion.button
            className="search-button"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={(e) => {
              e.preventDefault();
              if (inputVal && inputVal.trim() !== "") {
                setTopic(inputVal.trim());
              }
            }}
          >
            {inputVal ? <ArrowRight size={20} /> : <Search size={20} />}
          </motion.button>
        </div>
      </motion.div>
    );
  };

  const ProgressSteps = () => {
    const steps = [
      { number: 1, title: "Choose Topic", icon: <BookOpen /> },
      { number: 2, title: "Set Goals", icon: <Target /> },
      { number: 3, title: "Start Learning", icon: <Rocket /> }
    ];

    return (
      <div className="progress-steps">
        {steps.map((step, index) => (
          <div key={step.number} className="step-container">
            <motion.div
              className={`step-indicator ${currentStep >= step.number ? 'active' : ''} ${currentStep > step.number ? 'completed' : ''}`}
              whileHover={{ scale: 1.1 }}
              animate={{
                scale: currentStep === step.number ? [1, 1.2, 1] : 1,
              }}
              transition={{
                scale: { duration: 0.5 },
                repeat: currentStep === step.number ? Infinity : 0,
                repeatDelay: 2
              }}
            >
              {currentStep > step.number ? <CheckCircle size={20} /> : step.icon}
            </motion.div>
            <span className="step-title">{step.title}</span>
            {index < steps.length - 1 && (
              <div className={`step-connector ${currentStep > step.number ? 'completed' : ''}`} />
            )}
          </div>
        ))}
      </div>
    );
  };

  const SetTopic = () => {
    return (
      <motion.div
        className="set-topic-section"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div
          className="hero-content"
          variants={itemVariants}
        >
          <motion.h1
            className="hero-title"
            animate={{
              backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "linear"
            }}
          >
            What do you want to
            <span className="highlighted-text"> master</span>
            <span className="question-mark">?</span>
          </motion.h1>

          <motion.p
            className="hero-subtitle"
            variants={itemVariants}
          >
            Choose your learning adventure and unlock your potential with SkillQuest
          </motion.p>
        </motion.div>

        <TopicInput />

        <AnimatePresence>
          {showSuggestions && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Suggestions list={suggestionList} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  const TimeSlider = () => {
    return (
      <div className="time-slider-container">
        <div className="slider-labels">
          <span>Quick Sprint</span>
          <span>Deep Dive</span>
        </div>
        <input
          type="range"
          min="1"
          max="12"
          value={timeInput}
          onChange={(e) => {
            const value = Number(e.target.value) || 1;
            setTimeInput(value);
          }}
          className="time-slider"
        />
        <div className="slider-indicators">
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className={`slider-tick ${i + 1 <= timeInput ? 'active' : ''}`}
            />
          ))}
        </div>
      </div>
    );
  };

  const TimeInput = () => {
    return (
      <motion.div
        className="time-input-section"
        variants={itemVariants}
      >
        <div className="time-display">
          <motion.span
            className="time-value"
            key={timeInput}
            initial={{ scale: 1.5, color: "#ff6b6b" }}
            animate={{ scale: 1, color: "#ffffff" }}
            transition={{ duration: 0.3 }}
          >
            {timeInput}
          </motion.span>
          <select
            className="time-unit-select"
            value={timeUnit}
            onChange={(e) => setTimeUnit(e.target.value || "Weeks")}
          >
            <option value="Weeks">Weeks</option>
            <option value="Months">Months</option>
          </select>
        </div>

        <TimeSlider />

        <div className="time-suggestions">
          <motion.button
            className="time-preset"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setTimeInput(2);
              setTimeUnit("Weeks");
            }}
          >
            <Zap size={16} />
            Quick (2 weeks)
          </motion.button>
          <motion.button
            className="time-preset"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setTimeInput(6);
              setTimeUnit("Weeks");
            }}
          >
            <Target size={16} />
            Balanced (6 weeks)
          </motion.button>
          <motion.button
            className="time-preset"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setTimeInput(3);
              setTimeUnit("Months");
            }}
          >
            <Award size={16} />
            Thorough (3 months)
          </motion.button>
        </div>
      </motion.div>
    );
  };

  const KnowledgeLevelCards = () => {
    const levels = [
      {
        level: "Absolute Beginner",
        description: "I'm completely new to this topic",
        icon: <Star size={24} />,
        color: "#26de81"
      },
      {
        level: "Beginner",
        description: "I have basic understanding",
        icon: <BookOpen size={24} />,
        color: "#4ecdc4"
      },
      {
        level: "Moderate",
        description: "I have some experience",
        icon: <Target size={24} />,
        color: "#a55eea"
      },
      {
        level: "Expert",
        description: "I want to deepen my expertise",
        icon: <Award size={24} />,
        color: "#ff6b6b"
      }
    ];

    return (
      <motion.div
        className="knowledge-level-cards"
        variants={containerVariants}
      >
        {levels.map((item, index) => (
          <motion.div
            key={item.level}
            className={`level-card ${knowledgeLevel === item.level ? 'selected' : ''}`}
            variants={itemVariants}
            whileHover={{
              scale: 1.03,
              boxShadow: `0 15px 30px ${item.color}40`
            }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setKnowledgeLevel(item.level)}
            style={{
              '--level-color': item.color
            }}
          >
            <div className="level-icon" style={{ color: item.color }}>
              {item.icon}
            </div>
            <h4 className="level-title">{item.level}</h4>
            <p className="level-description">{item.description}</p>

            <motion.div
              className="selection-indicator"
              animate={{
                scale: knowledgeLevel === item.level ? 1 : 0,
                opacity: knowledgeLevel === item.level ? 1 : 0
              }}
            >
              <CheckCircle size={20} />
            </motion.div>
          </motion.div>
        ))}
      </motion.div>
    );
  };

  const SubmitButton = ({ children }) => {
    const navigate = useNavigate();

    return (
      <motion.button
        className="submit-button"
        whileHover={{
          scale: 1.05,
          boxShadow: "0 20px 40px rgba(255, 107, 107, 0.4)"
        }}
        whileTap={{ scale: 0.95 }}
        onClick={() => {
          // Input validation
          if (!topic || topic.trim() === "") {
            alert("Please enter a topic to learn");
            return;
          }

          const safeTimeInput = Number(timeInput) || 1;
          if (safeTimeInput <= 0) {
            alert("Please enter a valid time period");
            return;
          }

          const finalTime = `${safeTimeInput} ${timeUnit}`;

          setLoading(true);

          try {
            // Safe localStorage access
            let topics = safeLocalStorageGet("topics", {});
            const topicKeys = safeObjectKeys(topics);

            if (!topicKeys.includes(topic.trim())) {
              const data = {
                topic: topic.trim(),
                time: finalTime,
                knowledge_level: knowledgeLevel
              };

              axios.defaults.baseURL = "http://localhost:5000";
              axios({
                method: "POST",
                url: "/api/roadmap",
                data: data,
                withCredentials: false,
                headers: { "Access-Control-Allow-Origin": "*" },
              })
              .then((res) => {
                // Safe response handling
                if (!res || !res.data) {
                  throw new Error("Invalid response from server");
                }

                // Update localStorage safely
                const updatedTopics = { ...topics };
                updatedTopics[topic.trim()] = { time: finalTime, knowledge_level: knowledgeLevel };
                safeLocalStorageSet("topics", updatedTopics);

                let roadmaps = safeLocalStorageGet("roadmaps", {});
                const updatedRoadmaps = { ...roadmaps };
                updatedRoadmaps[topic.trim()] = res.data;
                safeLocalStorageSet("roadmaps", updatedRoadmaps);

                navigate("/roadmap?topic=" + encodeURI(topic.trim()));
              })
              .catch((error) => {
                console.error("Roadmap generation error:", error);
                setLoading(false);
                alert("Error generating roadmap. Please try again.");
              });
            } else {
              // Topic already exists
              navigate("/roadmap?topic=" + encodeURI(topic.trim()));
            }
          } catch (error) {
            console.error("Error in submit:", error);
            setLoading(false);
            alert("An error occurred. Please try again.");
          }
        }}
      >
        <motion.div
          className="button-glow"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 0.8, 0.5]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <Rocket size={24} />
        {children}
        <ArrowRight size={20} />
      </motion.button>
    );
  };

  const SetDetails = () => {
    return (
      <motion.div
        className="set-details-section"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div
          className="selected-topic-card"
          variants={itemVariants}
          whileHover={{ scale: 1.02 }}
        >
          <div className="topic-card-header">
            <BookOpen size={24} />
            <span>Selected Topic</span>
          </div>
          <h2 className="selected-topic-title">{topic || "No topic selected"}</h2>
          <motion.button
            className="change-topic-btn"
            whileHover={{ scale: 1.05 }}
            onClick={() => {
              setTopic("");
              setCurrentStep(1);
              setShowSuggestions(true);
            }}
          >
            Change Topic
          </motion.button>
        </motion.div>

        <motion.div
          className="details-card"
          variants={itemVariants}
        >
          <h3 className="card-section-title">
            <Clock size={24} />
            How much time do you have?
          </h3>
          <TimeInput />
        </motion.div>

        <motion.div
          className="details-card"
          variants={itemVariants}
        >
          <h3 className="card-section-title">
            <Brain size={24} />
            What's your current knowledge level?
          </h3>
          <KnowledgeLevelCards />
        </motion.div>

        <motion.div
          className="submit-container"
          variants={itemVariants}
        >
          <SubmitButton>Launch Your Learning Journey</SubmitButton>
        </motion.div>
      </motion.div>
    );
  };

  return (
    <div className="skillquest-topic">
      {/* Animated Background */}
      <div className="topic-background">
        <div className="floating-elements">
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className="floating-element"
              animate={{
                y: [-30, 30, -30],
                x: [-20, 20, -20],
                rotate: [0, 180, 360],
                scale: [1, 1.2, 1],
              }}
              transition={{
                duration: 4 + i * 0.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              style={{
                left: `${10 + i * 12}%`,
                top: `${15 + (i % 4) * 20}%`,
                background: colors[i % colors.length].primary,
              }}
            />
          ))}
        </div>

        <div className="gradient-orbs">
          {colors.map((color, i) => (
            <motion.div
              key={i}
              className="gradient-orb"
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.1, 0.3, 0.1],
              }}
              transition={{
                duration: 6 + i,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              style={{
                background: `radial-gradient(circle, ${color.primary}40, transparent)`,
                left: `${20 + i * 20}%`,
                top: `${25 + (i % 3) * 25}%`,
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
          <Sparkles size={40} />
          <span>Crafting Your Perfect Learning Path...</span>
        </motion.div>
      </Loader>

      <div className="topic-content">
        <ProgressSteps />

        <AnimatePresence mode="wait">
          {currentStep === 1 ? (
            <motion.div
              key="topic-selection"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              transition={{ duration: 0.5 }}
            >
              <SetTopic />
            </motion.div>
          ) : (
            <motion.div
              key="details-setting"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.5 }}
            >
              <SetDetails />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default TopicPage;
