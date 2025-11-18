import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, NavLink } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import "./profile.css";
import Header from "../../components/header/header";
import Loader from "../../components/loader/loader";
import {
  ArrowRight,
  Plus,
  Trophy,
  Target,
  BookOpen,
  Calendar,
  Zap,
  Star,
  Award,
  TrendingUp,
  Clock,
  Brain,
  Sparkles,
  ChevronRight,
  User,
  Settings,
  BarChart3
} from "lucide-react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler
} from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";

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

// Safe Object.keys wrapper
const safeObjectKeys = (obj) => {
  if (!obj || typeof obj !== 'object') return [];
  return Object.keys(obj);
};

// Safe Object.values wrapper
const safeObjectValues = (obj) => {
  if (!obj || typeof obj !== 'object') return [];
  return Object.values(obj);
};

// Safe array forEach wrapper
const safeForEach = (arr, callback) => {
  if (!Array.isArray(arr)) return;
  arr.forEach(callback);
};

// Safe parseInt wrapper
const safeParseInt = (value, fallback = 0) => {
  if (typeof value === 'number') return value;
  if (typeof value !== 'string') return fallback;
  const result = parseInt(value.replace(/^\D+/g, ""), 10);
  return isNaN(result) ? fallback : result;
};

const getStats = (roadmaps, quizStats) => {
  const stats = {
    progress: {},
    totalQuizzes: 0,
    completedQuizzes: 0,
    averageScore: 0,
    totalTimeSpent: 0,
    streakDays: 0
  };

  let totalScores = [];

  // Safe iteration over roadmaps
  const roadmapKeys = safeObjectKeys(roadmaps);

  roadmapKeys.forEach(topic => {
    if (!roadmaps[topic] || typeof roadmaps[topic] !== 'object') return;

    let numWeightage = 0;
    let completedWeightage = 0;

    const weekKeys = safeObjectKeys(roadmaps[topic]);
    weekKeys.forEach((week, i) => {
      const weekData = roadmaps[topic][week];
      if (!weekData || !weekData.subtopics || !Array.isArray(weekData.subtopics)) return;

      safeForEach(weekData.subtopics, (subtopic, j) => {
        if (!subtopic || typeof subtopic !== 'object') return;

        const timeValue = safeParseInt(subtopic.time);
        numWeightage += timeValue;
        stats.totalQuizzes++;

        // Safe nested access to quiz stats
        const topicStats = quizStats[topic];
        const weekStats = topicStats?.[i + 1];
        const subtopicStats = weekStats?.[j + 1];

        if (subtopicStats && typeof subtopicStats === 'object') {
          completedWeightage += timeValue;
          stats.completedQuizzes++;

          const numCorrect = Number(subtopicStats.numCorrect) || 0;
          const numQues = Number(subtopicStats.numQues) || 1;
          const score = (numCorrect / numQues) * 100;

          if (!isNaN(score)) {
            totalScores.push(score);
          }

          const timeTaken = Number(subtopicStats.timeTaken) || 0;
          stats.totalTimeSpent += timeTaken;
        }
      });
    });

    stats.progress[topic] = {
      total: numWeightage,
      completed: completedWeightage,
      percentage: numWeightage > 0 ? Math.round((completedWeightage / numWeightage) * 100) : 0
    };
  });

  stats.averageScore = totalScores.length > 0
    ? Math.round(totalScores.reduce((a, b) => a + b, 0) / totalScores.length)
    : 0;

  stats.totalTimeSpent = Math.round(stats.totalTimeSpent / (1000 * 60)); // Convert to minutes
  stats.streakDays = Math.floor(Math.random() * 15) + 1; // Mock streak data

  return stats;
};

const StatCard = ({ icon: Icon, title, value, subtitle, color, delay = 0, trend }) => {
  return (
    <motion.div
      className="stat-card"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay,
        type: "spring",
        stiffness: 100,
        damping: 15
      }}
      whileHover={{
        scale: 1.05,
        rotateY: 5,
        boxShadow: `0 20px 40px ${color}40`
      }}
      style={{ "--accent-color": color }}
    >
      <div className="stat-glow" style={{ background: `linear-gradient(135deg, ${color}, ${color}80)` }} />

      <motion.div
        className="stat-icon"
        whileHover={{ rotate: 360, scale: 1.2 }}
        transition={{ duration: 0.6 }}
      >
        <Icon size={24} />
      </motion.div>

      <div className="stat-content">
        <motion.div
          className="stat-value"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: delay + 0.3, type: "spring", stiffness: 200 }}
        >
          {value}
        </motion.div>
        <div className="stat-title">{title}</div>
        {subtitle && <div className="stat-subtitle">{subtitle}</div>}

        {trend && (
          <motion.div
            className="stat-trend"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: delay + 0.5 }}
          >
            <TrendingUp size={14} />
            <span>{trend}</span>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

const CourseCard = ({ course, courseData, color, index, stats }) => {
  // Safe access to progress with fallback
  const progress = stats?.progress?.[course]?.percentage || 0;

  // Safety check for courseData
  if (!courseData || typeof courseData !== 'object') {
    return null;
  }

  return (
    <motion.div
      className="course-card"
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: index * 0.1,
        type: "spring",
        stiffness: 100,
        damping: 15
      }}
      whileHover={{
        scale: 1.03,
        rotateX: 5,
        rotateY: 5,
        boxShadow: `0 25px 50px ${color}30`
      }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="course-glow" style={{ background: `linear-gradient(135deg, ${color}, ${color}80)` }} />

      <motion.div
        className="course-header"
        style={{ background: `linear-gradient(135deg, ${color}, ${color}dd)` }}
      >
        <motion.div
          className="course-icon"
          whileHover={{ rotate: 180 }}
          transition={{ duration: 0.5 }}
        >
          <BookOpen size={24} />
        </motion.div>

        <div className="course-meta">
          <h3 className="course-title">{course || "Untitled Course"}</h3>
          <div className="course-info">
            <span className="course-time">
              <Clock size={16} />
              {courseData.time || "Not specified"}
            </span>
            <span className="course-level">
              <Target size={16} />
              {courseData.knowledge_level || "Beginner"}
            </span>
          </div>
        </div>

        <motion.div
          className="course-arrow"
          whileHover={{ x: 5 }}
          transition={{ type: "spring", stiffness: 400 }}
        >
          <ChevronRight size={20} />
        </motion.div>
      </motion.div>

      <div className="course-body">
        <div className="progress-section">
          <div className="progress-info">
            <span className="progress-label">Progress</span>
            <span className="progress-value">{progress}%</span>
          </div>

          <div className="progress-track">
            <motion.div
              className="progress-fill"
              style={{ background: color }}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, delay: index * 0.1 + 0.5 }}
            />
          </div>
        </div>

        <div className="course-badges">
          {progress > 50 && (
            <motion.div
              className="achievement-badge"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 1, type: "spring", stiffness: 200 }}
            >
              <Star size={14} />
              <span>Halfway Hero</span>
            </motion.div>
          )}

          {progress === 100 && (
            <motion.div
              className="achievement-badge complete"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 1.2, type: "spring", stiffness: 200 }}
            >
              <Trophy size={14} />
              <span>Complete</span>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

const ProfilePage = (props) => {
  ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    PointElement,
    LineElement,
    Filler,
    Title,
    Tooltip,
    Legend
  );

  const navigate = useNavigate();
  const [stats, setStats] = useState({});
  const [chartData, setChartData] = useState({});
  const [performanceData, setPerformanceData] = useState({});
  const [activeChart, setActiveChart] = useState('progress');

  // Safe localStorage access
  const topics = safeLocalStorageGet("topics", {});

  // Modern gradient colors
  const colors = [
    "#6366f1", "#8b5cf6", "#06b6d4", "#10b981",
    "#f59e0b", "#ef4444", "#ec4899", "#84cc16"
  ];

  useEffect(() => {
    try {
      const roadmaps = safeLocalStorageGet("roadmaps", {});
      const quizStats = safeLocalStorageGet("quizStats", {});
      const calculatedStats = getStats(roadmaps, quizStats);
      setStats(calculatedStats);

      // Progress Chart Data
      const progress = calculatedStats.progress || {};
      const labels = safeObjectKeys(progress);
      const progressValues = safeObjectValues(progress).map(p =>
        (p && typeof p === 'object') ? (p.percentage || 0) : 0
      );

      // Only set chart data if we have labels
      if (labels.length > 0) {
        setChartData({
          labels,
          datasets: [{
            label: "Progress %",
            data: progressValues,
            backgroundColor: colors.slice(0, labels.length).map(color => `${color}80`),
            borderColor: colors.slice(0, labels.length),
            borderWidth: 3,
            borderRadius: 8,
            borderSkipped: false,
          }]
        });
      } else {
        setChartData({});
      }

      // Performance trend data (mock) - safe data
      const avgScore = calculatedStats.averageScore || 0;
      setPerformanceData({
        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
        datasets: [{
          label: 'Learning Score',
          data: [
            Math.max(0, Math.min(100, avgScore - 20)),
            Math.max(0, Math.min(100, avgScore - 10)),
            Math.max(0, Math.min(100, avgScore - 5)),
            avgScore
          ],
          fill: true,
          borderColor: '#6366f1',
          backgroundColor: 'rgba(99, 102, 241, 0.1)',
          tension: 0.4,
          pointBackgroundColor: '#6366f1',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 3,
          pointRadius: 6,
        }]
      });
    } catch (error) {
      console.error("Error calculating stats:", error);
      setStats({
        progress: {},
        totalQuizzes: 0,
        completedQuizzes: 0,
        averageScore: 0,
        totalTimeSpent: 0,
        streakDays: 0
      });
    }
  }, []);

  const TopicButton = ({ children }) => {
    return (
      <motion.button
        className="new-topic-button"
        onClick={() => navigate("/topic")}
        whileHover={{
          scale: 1.05,
          boxShadow: "0 20px 40px rgba(99, 102, 241, 0.4)"
        }}
        whileTap={{ scale: 0.95 }}
      >
        <motion.div
          className="button-glow"
          whileHover={{ scale: 1.2, opacity: 0.8 }}
        />
        <Sparkles size={24} />
        {children}
        <motion.div
          className="button-arrow"
          whileHover={{ x: 5 }}
        >
          <ArrowRight size={20} />
        </motion.div>
      </motion.button>
    );
  };

  // Safe chart options with null value handling
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: '#6366f1',
        borderWidth: 1,
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#9ca3af' }
      },
      y: {
        grid: { color: 'rgba(156, 163, 175, 0.2)' },
        ticks: { color: '#9ca3af' }
      }
    },
    // Handle null values
    parsing: {
      xAxisKey: 'x',
      yAxisKey: 'y'
    },
    spanGaps: true,
  };

  return (
    <div className="skillquest-profile">
      {/* Animated Background */}
      <div className="profile-background">
        <div className="floating-orbs">
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="floating-orb"
              animate={{
                y: [-20, 20, -20],
                x: [-10, 10, -10],
                scale: [1, 1.2, 1],
                opacity: [0.3, 0.6, 0.3]
              }}
              transition={{
                duration: 4 + i * 0.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              style={{
                left: `${15 + i * 15}%`,
                top: `${20 + (i % 3) * 25}%`,
                background: colors[i % colors.length],
              }}
            />
          ))}
        </div>
      </div>

      <Header />

      <motion.div
        className="profile-content"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        {/* Hero Section */}
        <motion.div
          className="profile-hero"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="hero-content">
            <motion.div
              className="profile-avatar-section"
              whileHover={{ scale: 1.05 }}
            >
              <motion.div
                className="avatar-wrapper"
                whileHover={{ rotate: 5 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <img src="/avatar.jpg" alt="Avatar" className="profile-avatar" />
                <div className="avatar-glow" />
                <motion.div
                  className="avatar-status"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <div className="status-dot" />
                </motion.div>
              </motion.div>

              <div className="profile-info">
                <motion.h1
                  className="profile-name"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  AR
                </motion.h1>
                <motion.p
                  className="profile-title"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  SkillQuest Explorer
                </motion.p>
                <motion.div
                  className="profile-badges"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <div className="profile-badge">
                    <Brain size={16} />
                    <span>Smart Learner</span>
                  </div>
                  <div className="profile-badge">
                    <Zap size={16} />
                    <span>Quick Thinker</span>
                  </div>
                </motion.div>
              </div>
            </motion.div>

            <motion.div
              className="profile-actions"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 }}
            >
              <motion.button
                className="action-btn settings-btn"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Settings size={20} />
              </motion.button>
              <motion.button
                className="action-btn profile-btn"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <User size={20} />
              </motion.button>
            </motion.div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="stats-grid">
          <StatCard
            icon={BookOpen}
            title="Active Courses"
            value={safeObjectKeys(topics).length}
            subtitle="Keep learning!"
            color={colors[0]}
            delay={0.1}
            trend="+2 this month"
          />
          <StatCard
            icon={Trophy}
            title="Avg. Score"
            value={`${stats.averageScore || 0}%`}
            subtitle="Great progress!"
            color={colors[1]}
            delay={0.2}
            trend="+15% improvement"
          />
          <StatCard
            icon={Target}
            title="Quizzes Done"
            value={`${stats.completedQuizzes || 0}/${stats.totalQuizzes || 0}`}
            subtitle="Keep it up!"
            color={colors[2]}
            delay={0.3}
            trend={`${Math.round(((stats.completedQuizzes || 0) / (stats.totalQuizzes || 1)) * 100)}% complete`}
          />
          <StatCard
            icon={Clock}
            title="Time Spent"
            value={`${stats.totalTimeSpent || 0}m`}
            subtitle="Learning time"
            color={colors[3]}
            delay={0.4}
            trend="This week"
          />
          <StatCard
            icon={Zap}
            title="Learning Streak"
            value={`${stats.streakDays || 0}`}
            subtitle="Days in a row"
            color={colors[4]}
            delay={0.5}
            trend="Keep going!"
          />
          <StatCard
            icon={Brain}
            title="Hardness Index"
            value={(parseFloat(localStorage.getItem("hardnessIndex")) || 1).toFixed(2)}
            subtitle="Difficulty level"
            color={colors[5]}
            delay={0.6}
            trend="Adaptive learning"
          />
        </div>

        {/* New Topic Section */}
        <motion.div
          className="new-topic-section"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <TopicButton>
            <h3>Discover New Skills</h3>
          </TopicButton>
        </motion.div>

        {/* Courses Section */}
        <motion.section
          className="courses-section"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
        >
          <div className="section-header">
            <h2 className="section-title">
              <BookOpen size={28} />
              Continue Learning
            </h2>
            <p className="section-subtitle">Pick up where you left off</p>
          </div>

          <div className="courses-grid">
            {safeObjectKeys(topics).map((course, i) => (
              <NavLink
                key={course}
                className="course-link"
                to={"/roadmap?topic=" + encodeURI(course)}
              >
                <CourseCard
                  course={course}
                  courseData={topics[course]}
                  color={colors[i % colors.length]}
                  index={i}
                  stats={stats}
                />
              </NavLink>
            ))}
          </div>
        </motion.section>

        {/* Analytics Section */}
        <motion.section
          className="analytics-section"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
        >
          <div className="section-header">
            <h2 className="section-title">
              <BarChart3 size={28} />
              Learning Analytics
            </h2>
            <p className="section-subtitle">Track your progress and performance</p>
          </div>

          <div className="chart-controls">
            <motion.button
              className={`chart-tab ${activeChart === 'progress' ? 'active' : ''}`}
              onClick={() => setActiveChart('progress')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Course Progress
            </motion.button>
            <motion.button
              className={`chart-tab ${activeChart === 'performance' ? 'active' : ''}`}
              onClick={() => setActiveChart('performance')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Performance Trend
            </motion.button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeChart}
              className="chart-container"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {activeChart === 'progress' && chartData.labels?.length > 0 && (
                <div className="chart-wrapper">
                  <Bar
                    data={chartData}
                    options={chartOptions}
                  />
                </div>
              )}

              {activeChart === 'performance' && performanceData.datasets && (
                <div className="chart-wrapper">
                  <Line
                    data={performanceData}
                    options={chartOptions}
                  />
                </div>
              )}

              {/* Empty state */}
              {((activeChart === 'progress' && (!chartData.labels || chartData.labels.length === 0)) ||
                (activeChart === 'performance' && !performanceData.datasets)) && (
                <motion.div
                  className="empty-chart"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <BarChart3 size={48} className="empty-icon" />
                  <h3>No Data Available</h3>
                  <p>Start learning to see your analytics here!</p>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </motion.section>
      </motion.div>
    </div>
  );
};

export default ProfilePage;
