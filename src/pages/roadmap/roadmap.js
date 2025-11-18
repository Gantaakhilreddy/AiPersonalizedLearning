import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import "./roadmap.css";
import Header from "../../components/header/header";
import Loader from "../../components/loader/loader";
import Modal from "../../components/modal/modal";
import {
  CirclePlus,
  ChevronDown,
  ChevronRight,
  LoaderPinwheel,
  FolderSearch,
  Bot,
  Trophy,
  Clock,
  BookOpen,
  Zap,
  Target,
  Star,
} from "lucide-react";
import { translateLocalStorage, translateObj } from "../../translate/translate";
import Markdown from "react-markdown";
import ConfettiExplosion from "react-confetti-explosion";

// Safe localStorage utility functions
const safeLocalStorageGet = (key, defaultValue = {}) => {
  try {
    if (typeof window === "undefined") return defaultValue;
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error);
    return defaultValue;
  }
};

const safeLocalStorageSet = (key, value) => {
  try {
    if (typeof window !== "undefined") {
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

// 🔧 FIXED: Extract proper topic name from various sources
const getTopicName = (topic, topicDetails) => {
  if (!topic) return "Programming";

  // If topic is already a string and not [object Object], use it
  if (typeof topic === 'string' && topic !== '[object Object]') {
    return topic;
  }

  // If topicDetails has a name or title, use that
  if (topicDetails && typeof topicDetails === 'object') {
    if (topicDetails.name) return topicDetails.name;
    if (topicDetails.title) return topicDetails.title;
    if (topicDetails.topic) return topicDetails.topic;
    if (topicDetails.course) return topicDetails.course;
  }

  // Try to extract from localStorage based on the topic key
  try {
    const topics = safeLocalStorageGet("topics", {});
    const topicKeys = Object.keys(topics);

    // If we have topic keys, use the first one as fallback
    if (topicKeys.length > 0) {
      return topicKeys[0];
    }
  } catch (error) {
    console.error("Error extracting topic name:", error);
  }

  return "Programming"; // Ultimate fallback
};

// Extract Subtopic as separate component
const Subtopic = ({ subtopic, number, weekNum, quizStats, colors, topic, topicDetails, hardnessIndex, onDifficultyRate, onResourceRequest }) => {
  const navigate = useNavigate();

  // Safety checks for subtopic data
  if (!subtopic || typeof subtopic !== 'object') {
    return null;
  }

  const isCompleted = quizStats?.timeTaken;
  const completionPercentage = isCompleted
    ? ((quizStats.numCorrect * 100) / quizStats.numQues)
    : 0;

  // 🔧 FIXED: Get proper topic name for navigation
  const handleQuizNavigation = () => {
    const properTopicName = getTopicName(topic, topicDetails);
    console.log("🔧 Quiz Navigation - Using topic:", properTopicName);
    navigate(`/quiz?topic=${encodeURIComponent(properTopicName)}&week=${weekNum}&subtopic=${number}`);
  };

  return (
    <motion.div
      className="modern-subtopic"
      initial={{ opacity: 0, x: -50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: number * 0.1 }}
      whileHover={{
        scale: 1.02,
        rotateY: 2,
        transition: { type: "spring", stiffness: 300 }
      }}
      style={{
        background: `linear-gradient(135deg, ${colors.primary}15, ${colors.secondary}10)`,
        backdropFilter: "blur(20px)",
        border: `1px solid ${colors.primary}30`,
      }}
    >
      <div className="subtopic-glow" style={{
        background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`,
      }} />

      <motion.div
        className="subtopic-number"
        whileHover={{ rotate: 360, scale: 1.2 }}
        transition={{ type: "spring", stiffness: 200 }}
        style={{ color: colors.primary }}
      >
        {number}
      </motion.div>

      <div className="subtopic-content">
        <motion.h3
          className="subtopic-title"
          layoutId={`title-${weekNum}-${number}`}
        >
          <BookOpen size={20} />
          {subtopic.subtopic || "Untitled Subtopic"}
        </motion.h3>

        <div className="subtopic-meta">
          <span className="time-badge" style={{ background: `${colors.primary}20`, color: colors.primary }}>
            <Clock size={16} />
            {(
              parseFloat(String(subtopic.time || "0").replace(/^\D+/g, "")) * hardnessIndex
            ).toFixed(1)}{" "}
            {String(subtopic.time || "").replace(/[0-9]/g, "") || "min"}
          </span>

          {isCompleted && (
            <motion.span
              className="completion-badge"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              style={{ background: `${colors.accent}20`, color: colors.accent }}
            >
              <Trophy size={16} />
              {completionPercentage.toFixed(0)}%
            </motion.span>
          )}
        </div>

        <p className="subtopic-description">
          {subtopic.description || "No description available"}
        </p>

        <div className="subtopic-actions">
          <motion.button
            className="action-button resources-btn"
            whileHover={{ scale: 1.05, boxShadow: `0 10px 30px ${colors.primary}40` }}
            whileTap={{ scale: 0.95 }}
            style={{
              background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`,
            }}
            onClick={() => {
              onResourceRequest({
                subtopic: subtopic.subtopic || "",
                description: subtopic.description || "",
                time: subtopic.time || "",
                course: getTopicName(topic, topicDetails), // 🔧 FIXED: Use proper topic name
                knowledge_level: topicDetails?.knowledge_level || "beginner",
              });
            }}
          >
            <Zap size={18} />
            Resources
          </motion.button>

          {isCompleted ? (
            <motion.div
              className="quiz-completed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ color: colors.accent }}
            >
              <Star size={18} />
              Completed in {((quizStats?.timeTaken || 0) / 1000).toFixed(0)}s
            </motion.div>
          ) : (
            <motion.button
              className="action-button quiz-btn"
              whileHover={{
                scale: 1.05,
                boxShadow: `0 10px 30px ${colors.accent}40`,
                background: `linear-gradient(135deg, ${colors.accent}, ${colors.primary})`
              }}
              whileTap={{ scale: 0.95 }}
              style={{
                background: `linear-gradient(135deg, ${colors.accent}, ${colors.secondary})`,
              }}
              onClick={handleQuizNavigation} // 🔧 FIXED: Use proper navigation handler
            >
              <Target size={18} />
              Start Quiz
            </motion.button>
          )}
        </div>
      </div>

      <motion.button
        className="difficulty-rating"
        whileHover={{ scale: 1.1 }}
        onClick={onDifficultyRate}
        style={{ color: colors.primary }}
      >
        Rate
      </motion.button>
    </motion.div>
  );
};

// Extract TopicBar as separate component
const TopicBar = ({ week, topic, subtopics, weekNum, quizStats, colors, hoveredWeek, setHoveredWeek, itemVariants, topicParam, hardnessIndex, onDifficultyRate, onResourceRequest, topicDetails }) => {
  const [open, setOpen] = useState(false);

  // Safety check for subtopics
  const safeSubtopics = Array.isArray(subtopics) ? subtopics : [];

  return (
    <motion.div
      className="modern-topic-bar"
      variants={itemVariants}
      onHoverStart={() => setHoveredWeek(weekNum)}
      onHoverEnd={() => setHoveredWeek(null)}
    >
      <motion.div
        className="topic-header"
        style={{
          background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`,
          boxShadow: hoveredWeek === weekNum
            ? `0 20px 60px ${colors.primary}40`
            : `0 10px 30px ${colors.primary}20`,
        }}
        whileHover={{ scale: 1.02 }}
        transition={{ type: "spring", stiffness: 300 }}
      >
        <div className="topic-header-content">
          <motion.div
            className="week-indicator"
            whileHover={{ rotate: 5 }}
          >
            {week || `Week ${weekNum}`}
          </motion.div>
          <motion.h2
            className="topic-title"
            layoutId={`topic-${weekNum}`}
          >
            {topic || "Untitled Topic"}
          </motion.h2>
        </div>

        <motion.button
          className="expand-button"
          onClick={() => setOpen(!open)}
          whileHover={{ scale: 1.2, rotate: open ? 90 : 45 }}
          whileTap={{ scale: 0.9 }}
          animate={{ rotate: open ? 90 : 0 }}
        >
          <ChevronRight size={24} />
        </motion.button>
      </motion.div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="subtopics-container"
            initial={{ height: 0, opacity: 0 }}
            animate={{
              height: "auto",
              opacity: 1,
              transition: {
                height: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { delay: 0.1 }
              }
            }}
            exit={{
              height: 0,
              opacity: 0,
              transition: { height: { delay: 0.1 }, opacity: { duration: 0.1 } }
            }}
            style={{ overflow: "hidden" }}
          >
            <div className="subtopics-grid">
              {safeSubtopics.map((subtopic, i) => (
                <Subtopic
                  key={`${weekNum}-${i}`}
                  subtopic={subtopic}
                  number={i + 1}
                  weekNum={weekNum}
                  quizStats={quizStats?.[i + 1] || {}}
                  colors={colors}
                  topic={topicParam} // Pass the original topic parameter
                  topicDetails={topicDetails} // 🔧 FIXED: Pass topicDetails for name extraction
                  hardnessIndex={hardnessIndex}
                  onDifficultyRate={onDifficultyRate}
                  onResourceRequest={onResourceRequest}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// Extract ResourcesSection as separate component
const ResourcesSection = ({ onResourceGeneration }) => {
  return (
    <motion.div
      className="modern-resources"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h3>Choose Your Learning Path</h3>
      <div className="resources-grid">
        <motion.button
          className="resource-card ai-resources"
          whileHover={{
            scale: 1.05,
            rotateY: 5,
            boxShadow: "0 25px 50px rgba(102, 126, 234, 0.4)"
          }}
          whileTap={{ scale: 0.95 }}
          onClick={onResourceGeneration}
        >
          <motion.div
            className="resource-icon"
            whileHover={{ rotate: 360 }}
            transition={{ duration: 0.6 }}
          >
            <Bot size={40} />
          </motion.div>
          <div className="resource-content">
            <h4>AI Generated Resources</h4>
            <p>Get personalized learning materials powered by AI</p>
          </div>
        </motion.button>

        <motion.button
          className="resource-card browse-resources"
          whileHover={{
            scale: 1.05,
            rotateY: -5,
            boxShadow: "0 25px 50px rgba(67, 233, 123, 0.4)"
          }}
          whileTap={{ scale: 0.95 }}
          id="searchWidgetTrigger"
        >
          <motion.div
            className="resource-icon"
            whileHover={{ scale: 1.2 }}
          >
            <FolderSearch size={40} />
          </motion.div>
          <div className="resource-content">
            <h4>Browse Online Courses</h4>
            <p>Explore curated courses from top platforms</p>
          </div>
        </motion.button>
      </div>
    </motion.div>
  );
};

const RoadmapPage = (props) => {
  const [resources, setResources] = useState(null);
  const [resourceParam, setResourceParam] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const [roadmap, setRoadmap] = useState({});
  const [topicDetails, setTopicDetails] = useState({
    time: "-",
    knowledge_level: "-",
  });
  const [quizStats, setQuizStats] = useState({});
  const [confettiExplode, setConfettiExplode] = useState(false);
  const [hoveredWeek, setHoveredWeek] = useState(null);
  const [hardnessIndex, setHardnessIndex] = useState(1);
  const navigate = useNavigate();
  const topic = searchParams.get("topic");

  // 🔧 DEBUGGING: Log topic parameter
  useEffect(() => {
    console.log("🔧 Roadmap - Topic from URL:", topic);
    console.log("🔧 Topic type:", typeof topic);
    if (topic === "[object Object]") {
      console.log("⚠️ Topic is [object Object] - this needs to be fixed in navigation source");
    }
  }, [topic]);

  // Memoize the topic validation to prevent unnecessary re-renders
  const isValidTopic = useMemo(() => {
    if (!topic) return false;

    // 🔧 FIXED: Handle [object Object] case
    if (topic === "[object Object]") {
      console.log("🔧 Found [object Object] in topic, treating as invalid but will handle gracefully");
      return true; // Allow it to proceed, we'll handle it gracefully
    }

    try {
      const topics = safeLocalStorageGet("topics", {});
      const roadmaps = safeLocalStorageGet("roadmaps", {});

      // Safe Object.keys checks
      const topicKeys = safeObjectKeys(topics);
      const roadmapKeys = safeObjectKeys(roadmaps);

      return topicKeys.includes(topic) && roadmapKeys.includes(topic);
    } catch (error) {
      console.error("Error validating topic:", error);
      return false;
    }
  }, [topic]);

  useEffect(() => {
    if (!topic) {
      navigate("/");
      return;
    }

    // 🔧 FIXED: Handle [object Object] case gracefully
    if (topic === "[object Object]") {
      console.log("🔧 Handling [object Object] topic gracefully");

      try {
        const topics = safeLocalStorageGet("topics", {});
        const roadmaps = safeLocalStorageGet("roadmaps", {});
        const stats = safeLocalStorageGet("quizStats", {});
        const savedHardness = parseFloat(localStorage.getItem("hardnessIndex")) || 1;

        // Try to get the first available topic as fallback
        const topicKeys = Object.keys(topics);
        const roadmapKeys = Object.keys(roadmaps);

        if (topicKeys.length > 0 && roadmapKeys.length > 0) {
          const firstAvailableTopic = topicKeys.find(key => roadmapKeys.includes(key));

          if (firstAvailableTopic) {
            console.log("🔧 Using first available topic as fallback:", firstAvailableTopic);
            setTopicDetails(topics[firstAvailableTopic] || { time: "-", knowledge_level: "-" });
            setRoadmap(roadmaps[firstAvailableTopic] || {});
            setQuizStats(stats[firstAvailableTopic] || {});
            setHardnessIndex(savedHardness);
            return;
          }
        }

        // If no topics available, set generic defaults
        setTopicDetails({
          time: "4-6 weeks",
          knowledge_level: "beginner",
          name: "Programming Fundamentals"
        });
        setRoadmap({});
        setQuizStats({});
        setHardnessIndex(savedHardness);
        return;
      } catch (error) {
        console.error("Error handling [object Object] topic:", error);
      }
    }

    if (!isValidTopic && topic !== "[object Object]") {
      navigate("/");
      return;
    }

    try {
      const topics = safeLocalStorageGet("topics", {});
      const roadmaps = safeLocalStorageGet("roadmaps", {});
      const stats = safeLocalStorageGet("quizStats", {});
      const savedHardness = parseFloat(localStorage.getItem("hardnessIndex")) || 1;

      // Safe access with fallbacks
      setTopicDetails(topics[topic] || { time: "-", knowledge_level: "-" });
      setRoadmap(roadmaps[topic] || {});
      setQuizStats(stats[topic] || {});
      setHardnessIndex(savedHardness);
    } catch (error) {
      console.error("Error loading roadmap data:", error);
      navigate("/");
    }
  }, [topic, isValidTopic, navigate]);

  // Modern gradient color palette - memoized to prevent recreation
  const gradientColors = useMemo(() => [
    { primary: "#667eea", secondary: "#764ba2", accent: "#f093fb" },
    { primary: "#f093fb", secondary: "#f5576c", accent: "#4facfe" },
    { primary: "#4facfe", secondary: "#00f2fe", accent: "#43e97b" },
    { primary: "#43e97b", secondary: "#38f9d7", accent: "#667eea" },
    { primary: "#ffecd2", secondary: "#fcb69f", accent: "#f093fb" },
    { primary: "#a8edea", secondary: "#fed6e3", accent: "#4facfe" },
    { primary: "#fad0c4", secondary: "#ffd1ff", accent: "#667eea" },
  ], []);

  // Memoize animation variants
  const containerVariants = useMemo(() => ({
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.2,
        staggerChildren: 0.15,
      },
    },
  }), []);

  const itemVariants = useMemo(() => ({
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
  }), []);

  // Memoized event handlers to prevent recreation
  const handleDifficultyRating = useCallback(() => {
    let hardness = prompt("Rate Difficulty (1-10, where 5 is perfect)");
    if (hardness && !isNaN(hardness)) {
      let newHardnessIndex = hardnessIndex + (parseFloat(hardness) - 5) / 10;
      safeLocalStorageSet("hardnessIndex", newHardnessIndex);
      setHardnessIndex(newHardnessIndex);
    }
  }, [hardnessIndex]);

  const handleResourceRequest = useCallback((params) => {
    setModalOpen(true);
    setResourceParam(params);
  }, []);

  const handleResourceGeneration = useCallback(() => {
    if (!resourceParam || Object.keys(resourceParam).length === 0) {
      alert("Please select a subtopic first");
      return;
    }

    setLoading(true);
    axios.defaults.baseURL = "http://localhost:5000";

    axios({
      method: "POST",
      url: "/api/generate-resource",
      data: resourceParam,
      withCredentials: false,
      headers: { "Access-Control-Allow-Origin": "*" },
    })
      .then((res) => {
        setLoading(false);
        setResources(
          <motion.div
            className="generated-resources"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <h2>{resourceParam.subtopic || "Resources"}</h2>
            <Markdown>{res.data || "No content available"}</Markdown>
          </motion.div>
        );
        setTimeout(() => {
          setConfettiExplode(true);
        }, 500);
      })
      .catch((err) => {
        console.error("Resource generation error:", err);
        setLoading(false);
        alert("Error generating resources");
        navigate("/roadmap?topic=" + encodeURI(topic));
      });
  }, [resourceParam, navigate, topic]);

  // Safe roadmap keys generation
  const roadmapKeys = useMemo(() => {
    const keys = safeObjectKeys(roadmap);
    return keys.sort((a, b) => {
      const aNum = parseInt(String(a).split(" ")[1]) || 0;
      const bNum = parseInt(String(b).split(" ")[1]) || 0;
      return aNum - bNum;
    });
  }, [roadmap]);

  // Early return if topic is invalid (but not for [object Object])
  if (!topic || (!isValidTopic && topic !== "[object Object]")) {
    return null;
  }

  // 🔧 FIXED: Get display name for title
  const displayTopicName = getTopicName(topic, topicDetails);

  return (
    <div className="skillquest-roadmap">
      <div className="animated-background">
        <div className="floating-shapes">
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={`floating-shape-${i}`}
              className="floating-shape"
              animate={{
                y: [-20, 20, -20],
                x: [-10, 10, -10],
                rotate: [0, 180, 360],
              }}
              transition={{
                duration: 4 + i,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              style={{
                left: `${15 + i * 15}%`,
                top: `${10 + (i % 3) * 30}%`,
                background: `linear-gradient(135deg, ${gradientColors[i % gradientColors.length].primary}, ${gradientColors[i % gradientColors.length].secondary})`,
              }}
            />
          ))}
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setResources(null);
          setConfettiExplode(false);
        }}
      >
        {!resources ? (
          <ResourcesSection onResourceGeneration={handleResourceGeneration} />
        ) : (
          <>
            {confettiExplode && (
              <ConfettiExplosion
                zIndex={10000}
                style={{ margin: "auto" }}
                particleCount={100}
                spread={160}
              />
            )}
            {resources}
          </>
        )}
      </Modal>

      <Header />

      <Loader style={{ display: loading ? "block" : "none" }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        >
          Generating Amazing Resources...
        </motion.div>
      </Loader>

      <motion.div
        className="roadmap-content"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div
          className="hero-section"
          variants={itemVariants}
        >
          <motion.div
            className="hero-content"
            whileHover={{ scale: 1.02 }}
          >
            <motion.h1
              className="main-title"
              initial={{ opacity: 0, y: -30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <span className="highlight">SkillQuest</span>
              <span className="topic-name">{displayTopicName}</span> {/* 🔧 FIXED: Use display name */}
            </motion.h1>
            <motion.div
              className="topic-meta"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <span className="duration-badge">
                <Clock size={20} />
                {topicDetails.time || "Not specified"}
              </span>
              <span className="level-badge">
                <Target size={20} />
                {topicDetails.knowledge_level || "Beginner"} Level
              </span>
            </motion.div>
          </motion.div>
        </motion.div>

        <motion.div
          className="roadmap-container"
          variants={containerVariants}
        >
          {roadmapKeys.map((week, i) => {
            const weekData = roadmap[week];
            if (!weekData || typeof weekData !== 'object') {
              return null;
            }

            return (
              <TopicBar
                key={`${week}-${i}`}
                weekNum={i + 1}
                week={week}
                topic={weekData.topic || "Untitled Topic"}
                subtopics={weekData.subtopics || []}
                quizStats={quizStats[i + 1] || {}}
                colors={gradientColors[i % gradientColors.length]}
                hoveredWeek={hoveredWeek}
                setHoveredWeek={setHoveredWeek}
                itemVariants={itemVariants}
                topicParam={topic} // Pass the original URL parameter
                topicDetails={topicDetails} // 🔧 FIXED: Pass topicDetails for name extraction
                hardnessIndex={hardnessIndex}
                onDifficultyRate={handleDifficultyRating}
                onResourceRequest={handleResourceRequest}
              />
            );
          })}
        </motion.div>
      </motion.div>
    </div>
  );
};

export default RoadmapPage;
