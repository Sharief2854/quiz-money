import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  CardContent,
  TextField,
  InputAdornment,
  CircularProgress,
  Chip,
  Button,
} from '@mui/material';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import SearchIcon from '@mui/icons-material/Search';
import RefreshIcon from '@mui/icons-material/Refresh';
import QuizIcon from '@mui/icons-material/Quiz';
import CodeIcon from '@mui/icons-material/Code';
import WebIcon from '@mui/icons-material/Web';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { ContestCard } from '../contests';
import JoinContestModal from './JoinContestModal';
import { contestAPI } from '../../services/api';
import { useSnackbar } from '../../context/SnackbarContext';

const StudentAllContests = () => {
  const { showError } = useSnackbar();
  const navigate = useNavigate();

  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterFormat, setFilterFormat] = useState('ALL');

  // Join Contest Modal State
  const [selectedContestForJoin, setSelectedContestForJoin] = useState(null);

  const fetchContests = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filterFormat !== 'ALL' && filterFormat !== 'REGISTERED') {
        params.taskType = filterFormat;
      }
      const res = await contestAPI.getContests(params);
      if (res.data && res.data.success) {
        setContests(res.data.contests || []);
      }
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to retrieve competitions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContests();
  }, [filterFormat]);

  // Exclude contests that the student has already completed & submitted
  const activeUnsubmittedContests = contests.filter((c) => !c.isSubmitted);

  // 1. Filter by category & search query
  const filteredContests = activeUnsubmittedContests.filter((c) => {
    // Filter by Paid / Registered
    if (filterFormat === 'REGISTERED' && !c.isRegistered) {
      return false;
    }
    // Filter by Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matches =
        c.title?.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q) ||
        c.taskType?.toLowerCase().includes(q);
      if (!matches) return false;
    }
    return true;
  });

  // 2. Put Paid / Joined contests at the starting position of the list
  const sortedAndDisplayedContests = [...filteredContests].sort((a, b) => {
    if (a.isRegistered && !b.isRegistered) return -1;
    if (!a.isRegistered && b.isRegistered) return 1;
    return 0;
  });

  const registeredCount = activeUnsubmittedContests.filter((c) => c.isRegistered).length;
  const completedCount = contests.filter((c) => c.isSubmitted).length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-indigo-950/60 via-slate-900 to-slate-900 border border-indigo-500/20 shadow-2xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider">
                Student Arenas
              </span>
              <span className="text-slate-600">/</span>
              <span className="text-[11px] text-emerald-400 font-mono">100% Refund Guaranteed</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              Explore Live Competitions 🚀
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mt-1">
              Compete in timed quizzes, coding tasks, and project challenges. Pay entry fee via Razorpay or your ₹100 starter wallet bonus, and win real cash!
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <TextField
              size="small"
              placeholder="Search challenges..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: '#64748b', fontSize: 16 }} />
                    </InputAdornment>
                  ),
                  sx: {
                    backgroundColor: '#020617',
                    borderRadius: '12px',
                    fontSize: '0.8rem',
                    color: '#f8fafc',
                    width: { xs: 180, sm: 220 },
                  },
                },
              }}
            />

            <Button
              onClick={fetchContests}
              variant="outlined"
              size="small"
              sx={{
                borderColor: '#1e293b',
                color: '#94a3b8',
                borderRadius: '12px',
                minWidth: 'auto',
                p: 1,
              }}
            >
              <RefreshIcon sx={{ fontSize: 18 }} />
            </Button>
          </div>
        </div>

        {/* Format & Paid Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'ALL', label: 'All Challenges', icon: <EmojiEventsIcon sx={{ fontSize: 15 }} /> },
              {
                id: 'REGISTERED',
                label: `Ready to Attempt (${registeredCount})`,
                icon: <CheckCircleIcon sx={{ fontSize: 15 }} />,
              },
              { id: 'QUIZ', label: 'MCQ Quizzes', icon: <QuizIcon sx={{ fontSize: 15 }} /> },
              { id: 'CODING', label: 'Coding Tasks', icon: <CodeIcon sx={{ fontSize: 15 }} /> },
              { id: 'TEMPLATE', label: 'Project Templates', icon: <WebIcon sx={{ fontSize: 15 }} /> },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterFormat(tab.id)}
                className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer border ${
                  filterFormat === tab.id
                    ? tab.id === 'REGISTERED'
                      ? 'bg-emerald-600 text-white border-emerald-500 shadow-md shadow-emerald-500/20'
                      : 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-500/20'
                    : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Quick Link to My Contests */}
          <Button
            onClick={() => navigate('/dashboard/my-contests')}
            startIcon={<AssignmentTurnedInIcon sx={{ fontSize: 16 }} />}
            endIcon={<ArrowForwardIcon sx={{ fontSize: 14 }} />}
            sx={{
              color: '#818cf8',
              fontSize: '0.75rem',
              fontWeight: 700,
              textTransform: 'none',
            }}
          >
            My Enrolled & Completed ({completedCount + registeredCount})
          </Button>
        </div>
      </div>

      {/* Contests Grid with Paid at Top */}
      {loading ? (
        <div className="p-16 flex flex-col items-center justify-center space-y-3">
          <CircularProgress size={36} sx={{ color: '#6366f1' }} />
          <p className="text-sm text-slate-400">Loading competition arenas...</p>
        </div>
      ) : sortedAndDisplayedContests.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {sortedAndDisplayedContests.map((contest) => (
            <ContestCard
              key={contest.id}
              contest={contest}
              onJoinClick={(c) => setSelectedContestForJoin(c)}
              onAttemptClick={(c) => navigate(`/dashboard/contests/${c.id || c._id}`)}
            />
          ))}
        </div>
      ) : (
        <Card className="bg-[#090d16] border border-slate-800 rounded-3xl p-12 text-center shadow-xl">
          <CardContent className="space-y-3 max-w-md mx-auto">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center">
              <EmojiEventsIcon sx={{ fontSize: 30, color: '#64748b' }} />
            </div>
            <h3 className="text-base font-bold text-white">
              {filterFormat === 'REGISTERED'
                ? 'No unattempted registered competitions'
                : 'No active competitions found'}
            </h3>
            <p className="text-xs text-slate-400">
              {completedCount > 0
                ? `You have already completed ${completedCount} competition(s). View your scores in "My Contests & Scores".`
                : 'New Quiz, Coding, and Template challenges will appear here.'}
            </p>
            {completedCount > 0 && (
              <Button
                variant="outlined"
                color="primary"
                onClick={() => navigate('/dashboard/my-contests')}
                sx={{ textTransform: 'none', mt: 1, fontSize: '0.8rem' }}
              >
                Go to My Contests & Scores ➔
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Join Contest & Payment Modal */}
      {selectedContestForJoin && (
        <JoinContestModal
          open={Boolean(selectedContestForJoin)}
          onClose={() => setSelectedContestForJoin(null)}
          contest={selectedContestForJoin}
          onJoinedSuccess={() => {
            fetchContests();
          }}
        />
      )}
    </div>
  );
};

export default StudentAllContests;
