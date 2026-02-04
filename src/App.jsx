import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, Calendar, Clock, CheckCircle, XCircle, Clock4, Mail, AlertCircle, RefreshCw } from 'lucide-react';
import { useSheetData } from './hooks/useSheetData';

const StatusBadge = ({ status }) => {
  const s = (status || '').toString().toLowerCase().trim();
  let className = 'badge badge-pending';
  let Icon = Clock4;

  if (s.includes('scheduled') || s.includes('approved') || s.includes('confirmed')) {
    className = 'badge badge-scheduled';
    Icon = CheckCircle;
  } else if (s.includes('denied') || s.includes('cancelled') || s.includes('rejected')) {
    className = 'badge badge-denied';
    Icon = XCircle;
  } else if (s.includes('requested') || s.includes('in progress')) {
    className = 'badge badge-requested';
    Icon = Clock4;
  }

  return (
    <span className={`badge ${className} d-flex align-items-center gap-1`}>
      <Icon size={12} />
      {status || 'Pending'}
    </span>
  );
};

const RequestCard = ({ request }) => {
  // Helper to find data with priority for exact matches
  const getVal = (patterns) => {
    const keys = Object.keys(request);
    // 1. Try exact matches first (case-insensitive)
    for (const p of patterns) {
      const exactKey = keys.find(k => k.toLowerCase() === p.toLowerCase());
      if (exactKey) return request[exactKey];
    }
    // 2. Fallback to includes
    const fuzzyKey = keys.find(k =>
      patterns.some(p => k.toLowerCase().includes(p.toLowerCase()))
    );
    return request[fuzzyKey] || '';
  };

  const homeTeam = getVal(['home_team', 'home team']);
  const awayTeam = getVal(['away_team', 'away team']);
  const team = getVal(['team', 'name', 'club']); // Fallback

  const statusRaw = getVal(['status', 'request_status', 'state']);
  const status = (statusRaw || 'Pending').toString().trim();
  const isApproved = status.toLowerCase().includes('scheduled') ||
    status.toLowerCase().includes('approved') ||
    status.toLowerCase().includes('confirmed');

  const gameType = getVal(['game_type', 'type_of_game', 'match_type']);
  const gameNumber = getVal(['game_number', 'game_id', 'gameid', 'match_id']);

  // Confirmed details (from Process_Requests sheet columns P, T, U, V)
  // Column P: Requested Date (usually named 'requested_date' in this sheet)
  const confirmedDate = getVal(['requested_date', 'date_scheduled']);
  // Column T: Time (This is the specific header for column T)
  const confirmedTime = getVal(['time', 'time_scheduled']);
  // Column U: Venue
  const confirmedVenue = getVal(['venue', 'confirmed_venue']);
  // Column V: Sub-Venue
  const subVenue = getVal(['sub_venue', 'field_number', 'pitch', 'field_#']);

  // Requested details (Exact Mapping for Process_Requests columns O, P, Q)
  // These rely on the exact headers you provided
  const reqTime = getVal(['preferred_time']); // Column O
  const reqDate = getVal(['requested_date']); // Column P
  const reqVenue = getVal(['requested_venue']); // Column Q

  const timestamp = getVal(['timestamp', 'date_created']);
  const managerNotes = getVal(['notes', 'comment', 'requester_notes', 'reason']);
  const assignorNotes = getVal(['assignor_notes', 'admin_notes', 'notes_from_assignor']);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="new-card mb-4"
    >
      {/* Header: Game Number | Game Type | Status */}
      <div className="card-header-row">
        <div className="game-id-badge">
          {gameNumber ? `Game #${gameNumber}` : 'Field Request'}
        </div>
        <div className="header-meta">
          {gameType && <span className="game-type">{gameType}</span>}
          <div className="status-container">
            <StatusBadge status={status} />
          </div>
        </div>
      </div>

      <div className="card-body-content">
        <div className="matchup-header mb-3">
          {homeTeam && awayTeam ? (
            <h3 className="m-0 h4 text-navy fw-bold">
              {homeTeam} <span className="text-crimson mx-2">vs.</span> {awayTeam}
            </h3>
          ) : (
            <h3 className="m-0 h4 text-navy fw-bold">{team || 'Matchup Pending'}</h3>
          )}
        </div>
        {/* Approved Section (Prominent) */}
        {isApproved && (
          <div className="approved-section">
            <div className="confirmed-header">CONFIRMED BOOKING DETAILS</div>
            <div className="confirmed-grid">
              <div className="confirmed-main-info">
                <MapPin size={24} className="text-crimson" />
                <div className="details-stack">
                  <div className="confirmed-venue">
                    {confirmedVenue} {subVenue && <span className="fs-small">— Field {subVenue}</span>}
                  </div>
                </div>
              </div>
              <div className="confirmed-time-row mt-2 d-flex gap-4">
                <div className="d-flex align-items-center gap-2">
                  <Calendar size={18} className="text-navy opacity-60" />
                  <span className="fw-700 text-navy">{confirmedDate || 'N/A'}</span>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <Clock size={18} className="text-navy opacity-60" />
                  <span className="fw-700 text-navy">{confirmedTime || 'N/A'}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Small Requested Section */}
        <div className="requested-mini">
          <div className="mini-label">ORIGINALLY REQUESTED</div>
          <div className="mini-grid">
            <div className="mini-item"><Calendar size={12} /> {reqDate || 'N/A'}</div>
            <div className="mini-item"><Clock size={12} /> {reqTime || 'N/A'}</div>
            <div className="mini-item"><MapPin size={12} /> {reqVenue || 'N/A'}</div>
          </div>
        </div>

        {/* Notes Section */}
        {(managerNotes || assignorNotes) && (
          <div className="notes-container">
            {managerNotes && (
              <div className="note-small">
                <strong>Your Notes:</strong> {managerNotes}
              </div>
            )}
            {assignorNotes && (
              <div className="assignor-note-callout">
                <strong>Assignor:</strong> {assignorNotes}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="card-footer">
        Submitted: {timestamp}
      </div>

      <style jsx>{`
        .new-card {
          background: #FFFFFF;
          border-radius: 8px;
          border: 1px solid #D1D5DB;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          overflow: hidden;
          transition: transform 0.2s;
        }
        .new-card:hover { transform: translateY(-2px); }
        
        .card-header-row {
          background: var(--navy);
          color: white;
          padding: 12px 16px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .game-id-badge { font-weight: 700; font-size: 1.1rem; letter-spacing: 0.5px; }
        .header-meta { display: flex; align-items: center; gap: 12px; }
        .game-type { font-size: 0.75rem; text-transform: uppercase; font-weight: 600; background: rgba(255,255,255,0.15); padding: 2px 8px; border-radius: 4px; }
        
        .card-body-content { padding: 20px; }
        
        .approved-section {
          background: #F9FAFB;
          border-radius: 6px;
          padding: 16px;
          margin-bottom: 16px;
        }
        .confirmed-header { font-size: 0.65rem; font-weight: 800; color: var(--crimson); letter-spacing: 1px; margin-bottom: 8px; }
        .confirmed-main-info { display: flex; align-items: center; gap: 12px; }
        .confirmed-venue { font-size: 1.4rem; font-weight: 700; color: var(--navy); line-height: 1.1; }
        .fs-small { font-size: 1rem; font-weight: 500; }
        
        .team-subhead { font-weight: 600; color: var(--navy); margin-bottom: 12px; font-size: 1rem; }
        
        .requested-mini { border-top: 1px solid #E5E7EB; padding-top: 12px; margin-bottom: 12px; }
        .mini-label { font-size: 0.65rem; font-weight: 800; color: #6B7280; letter-spacing: 0.5px; margin-bottom: 6px; }
        .mini-grid { display: flex; gap: 16px; flex-wrap: wrap; }
        .mini-item { font-size: 0.8rem; color: #4B5563; display: flex; align-items: center; gap: 4px; }
        
        .notes-container { display: flex; flex-direction: column; gap: 8px; padding: 12px; background: #F3F4F6; border-radius: 6px; }
        .note-small { font-size: 0.75rem; color: #6B7280; }
        .assignor-note-callout { font-size: 0.8rem; color: var(--navy); border-left: 3px solid var(--crimson); padding-left: 8px; }
        
        .card-footer { padding: 8px 16px; background: #F9FAFB; font-size: 0.65rem; color: #9CA3AF; text-align: right; border-top: 1px solid #E5E7EB; }
        .text-crimson { color: var(--crimson); }
        .text-navy { color: var(--navy); }
        .fw-700 { font-weight: 700; }
        .opacity-60 { opacity: 0.6; }
      `}</style>
    </motion.div>
  );
};

function App() {
  const [email, setEmail] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const { data, loading, error } = useSheetData();

  const filteredData = useMemo(() => {
    if (!searchQuery) return [];
    return data.filter(item => {
      // Look for any key that contains 'email'
      const emailKey = Object.keys(item).find(key => key.includes('email'));
      const itemEmail = emailKey ? (item[emailKey] || '').toLowerCase() : '';
      return itemEmail === searchQuery.toLowerCase();
    });
  }, [data, searchQuery]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchQuery(email);
  };

  return (
    <div className="container py-5">
      <header className="text-center mb-5">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="display-4 fw-bold mb-2" style={{ color: 'var(--navy)' }}>
            FIELD<span style={{ color: 'var(--crimson)' }}>REVIEW</span>
          </h1>
          <p className="text-muted lead">Soccer Field Request Portal</p>
        </motion.div>
      </header>

      <div className="max-w-800 mx-auto">
        <section className="mb-5">
          <form onSubmit={handleSearch} className="search-box p-4 shadow-sm">
            <div className="flex-grow-1 position-relative">
              <Mail className="position-absolute top-50 translate-middle-y ms-3 text-muted" size={20} />
              <input
                type="email"
                className="form-control custom-input"
                placeholder="Manager Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn-lookup py-2 px-4 shadow-sm">
              <Search size={18} />
              <span>SEARCH</span>
            </button>
          </form>
        </section>

        <section>
          {loading && (
            <div className="text-center py-5">
              <RefreshCw className="animate-spin text-crimson mb-3" size={40} />
              <p className="text-navy fw-600">Syncing with Sheet...</p>
            </div>
          )}

          {error && (
            <div className="p-4 border-crimson bg-white rounded shadow-sm text-center mb-4">
              <AlertCircle size={40} className="text-crimson mb-3" />
              <h4 className="text-navy fw-bold">Connection Error</h4>
              <p className="text-muted">{error}</p>
            </div>
          )}

          {!loading && !error && searchQuery && (
            <AnimatePresence mode="popLayout">
              {filteredData.length > 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  key="results"
                >
                  <div className="d-flex justify-content-between align-items-center mb-3 px-1">
                    <h2 className="h5 text-navy fw-bold m-0 text-uppercase">
                      {filteredData.length} Requests Found
                    </h2>
                    <span className="text-muted smallest">LIVE UPDATES ACTIVE</span>
                  </div>
                  {filteredData.map((req, idx) => (
                    <RequestCard key={idx} request={req} />
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-5 bg-white rounded shadow-sm"
                  key="empty"
                >
                  <Search size={48} className="text-muted mb-3 opacity-20" />
                  <h3 className="h5 text-navy">No results found</h3>
                  <p className="text-muted px-4">We couldn't find any requests for<br /><strong>{searchQuery}</strong></p>
                </motion.div>
              )}
            </AnimatePresence>
          )}

          {!searchQuery && !loading && !error && (
            <div className="text-center py-5 opacity-40">
              <Clock size={64} className="mb-3 text-navy" />
              <h3 className="h5 text-navy fw-bold">Ready for Lookup</h3>
              <p className="text-navy">Enter your email to view your status</p>
            </div>
          )}
        </section>
      </div>

      <style jsx>{`
        .max-w-800 { max-width: 800px; margin: 0 auto; }
        .search-box {
          background: #FFFFFF;
          border: 1px solid #D1D5DB;
          border-radius: 12px;
          display: flex;
          gap: 12px;
        }
        .custom-input {
          background: #F9FAFB !important;
          border: 1px solid #E5E7EB !important;
          color: var(--navy) !important;
          padding: 12px 12px 12px 48px !important;
          border-radius: 8px !important;
          font-weight: 500;
        }
        .btn-lookup {
          background: var(--navy);
          border: none;
          color: white;
          border-radius: 8px;
          font-weight: 800;
          letter-spacing: 1px;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: background 0.2s;
        }
        .btn-lookup:hover { background: #0F1D2A; }
        .text-navy { color: var(--navy); }
        .text-crimson { color: var(--crimson); }
        .fw-600 { font-weight: 600; }
        .border-crimson { border: 2px solid var(--crimson); }
        .animate-spin { animation: spin 2s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

export default App;
