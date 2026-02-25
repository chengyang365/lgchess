import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Trophy, Users, Swords, UserPlus, Crown, Play, CheckCircle2, 
  LayoutDashboard, Flag, Medal, UserCheck, CalendarDays, Lock, 
  RefreshCw, AlertCircle, Search, Download, HelpCircle, XCircle, 
  Award, Activity, Edit, Tv, Printer, FileDown, FileUp, UserMinus, 
  Eye, MonitorPlay, Grid, Settings 
} from 'lucide-react';

// 常量定义：班级列表
const CLASSES = [
  '1A', '1B', '1C', '1D', '1E',
  '2A', '2B', '2C', '2D', '2E',
  '3A', '3B', '3C', '3D', '3E',
  '4A', '4B', '4C', '4D',
  '5A', '5B', '5C', '5D', '5E',
  '6A', '6B', '6C'
];

// 测试用的预置数据
const initialDummyPlayers = [
  { id: 'p1', name: '张伟', englishName: 'ZHANG WEI', className: '1A', parentPhone: '0123456781', group: 'boys', withdrawn: false },
  { id: 'p2', name: '王强', englishName: 'WANG QIANG', className: '2B', parentPhone: '0123456782', group: 'boys', withdrawn: false },
  { id: 'p3', name: '李浩', englishName: 'LI HAO', className: '3C', parentPhone: '0123456783', group: 'boys', withdrawn: false },
  { id: 'p4', name: '刘洋', englishName: 'LIU YANG', className: '4D', parentPhone: '0123456784', group: 'boys', withdrawn: false },
  { id: 'p5', name: '陈杰', englishName: 'CHEN JIE', className: '5E', parentPhone: '0123456785', group: 'boys', withdrawn: false },
  { id: 'p6', name: '赵宇', englishName: 'ZHAO YU', className: '6A', parentPhone: '0123456786', group: 'boys', withdrawn: false },
  { id: 'p7', name: '黄明', englishName: 'HUANG MING', className: '1B', parentPhone: '0123456787', group: 'boys', withdrawn: false },
  { id: 'p8', name: '周涛', englishName: 'ZHOU TAO', className: '2C', parentPhone: '0123456788', group: 'boys', withdrawn: false },
  { id: 'p9', name: '吴迪', englishName: 'WU DI', className: '3D', parentPhone: '0123456789', group: 'boys', withdrawn: false },
  { id: 'p11', name: '王芳', englishName: 'WANG FANG', className: '1C', parentPhone: '0198765431', group: 'girls', withdrawn: false },
  { id: 'p12', name: '李娜', englishName: 'LI NA', className: '2D', parentPhone: '0198765432', group: 'girls', withdrawn: false },
  { id: 'p13', name: '张敏', englishName: 'ZHANG MIN', className: '3E', parentPhone: '0198765433', group: 'girls', withdrawn: false },
  { id: 'p14', name: '刘静', englishName: 'LIU JING', className: '4B', parentPhone: '0198765434', group: 'girls', withdrawn: false },
  { id: 'p15', name: '陈燕', englishName: 'CHEN YAN', className: '5C', parentPhone: '0198765435', group: 'girls', withdrawn: false },
  { id: 'p16', name: '杨丽', englishName: 'YANG LI', className: '6B', parentPhone: '0198765436', group: 'girls', withdrawn: false },
  { id: 'p17', name: '赵琴', englishName: 'ZHAO QIN', className: '1D', parentPhone: '0198765437', group: 'girls', withdrawn: false },
  { id: 'p18', name: '黄娟', englishName: 'HUANG JUAN', className: '2E', parentPhone: '0198765438', group: 'girls', withdrawn: false },
  { id: 'p19', name: '周梅', englishName: 'ZHOU MEI', className: '3A', parentPhone: '0198765439', group: 'girls', withdrawn: false },
]; 

const initialTournaments = [
  {
    id: 't_default_1',
    name: '2026年新廊华小棋王赛',
    date: new Date().toISOString().split('T')[0],
    phase: 'registration',
    players: initialDummyPlayers,
    matches: []
  }
];

// 核心积分与破同分计算算法 (瑞士制标准)
const getGroupLeaderboard = (groupPlayers, groupMatches) => {
  let stats = groupPlayers.map(p => {
    let points = 0, wins = 0, losses = 0, draws = 0, played = 0, bwg = 0;
    let opponents = [];
    let matchResults = [];

    let playerMatches = groupMatches.filter(m => (m.p1 === p.id || m.p2 === p.id) && m.result !== 'pending');
    playerMatches.sort((a,b) => (a.round || 0) - (b.round || 0) || a.id.localeCompare(b.id));

    playerMatches.forEach(m => {
      played++;
      let isP1 = m.p1 === p.id;
      let oppId = isP1 ? m.p2 : m.p1;
      let resultScore = 0;

      // 胜、弃权胜判定
      if (m.result === 'p1_win' || m.result === 'p1_forfeit_win') {
        if(isP1) { wins++; points+=1; resultScore=1; }
        else { losses++; resultScore=0; }
      } else if (m.result === 'p2_win' || m.result === 'p2_forfeit_win') {
        if(!isP1) { wins++; points+=1; resultScore=1; if(m.result==='p2_win') bwg++; }
        else { losses++; resultScore=0; }
      } else if (m.result === 'draw') {
        draws++; points+=0.5; resultScore=0.5;
      } else if (m.result === 'double_forfeit') {
        losses++; resultScore=0;
      }

      // 对于轮空对手(BYE)，不加入实体对手分计算
      if (oppId !== 'BYE') {
        opponents.push({ id: oppId, resultScore });
      }
      matchResults.push(resultScore);
    });

    let ps = 0;
    let runningPoints = 0;
    matchResults.forEach(r => {
      runningPoints += r;
      ps += runningPoints;
    });

    return { ...p, points, wins, losses, draws, played, bwg, ps, opponents };
  });

  stats = stats.map(s => {
    let bh = 0;
    let oppPointsArr = [];
    let sb = 0;

    s.opponents.forEach(opp => {
      let oppStat = stats.find(x => x.id === opp.id);
      let oppPts = oppStat ? oppStat.points : 0;
      
      bh += oppPts; 
      oppPointsArr.push(oppPts);
      
      if (opp.resultScore === 1) sb += oppPts;
      else if (opp.resultScore === 0.5) sb += oppPts * 0.5;
    });

    let bhc1 = bh;
    if (oppPointsArr.length > 0) {
      bhc1 = bh - Math.min(...oppPointsArr);
    }

    return { ...s, bh, bhc1, sb };
  });

  let pointGroups = {};
  stats.forEach(s => {
    if(!pointGroups[s.points]) pointGroups[s.points] = [];
    pointGroups[s.points].push(s.id);
  });

  stats = stats.map(s => {
    let tiedOpponents = pointGroups[s.points].filter(id => id !== s.id);
    let de_score = 0;
    s.opponents.forEach(opp => {
      if (tiedOpponents.includes(opp.id)) {
        de_score += opp.resultScore;
      }
    });
    return { ...s, de: tiedOpponents.length > 0 ? de_score : '-' };
  });

  stats.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;

    let a_de = 0, b_de = 0;
    let headToHead = groupMatches.filter(m =>
      (m.p1 === a.id && m.p2 === b.id) || (m.p1 === b.id && m.p2 === a.id)
    );
    headToHead.forEach(m => {
      if (m.result === 'pending') return;
      if (m.result === 'p1_win' || m.result === 'p1_forfeit_win') {
        if(m.p1 === a.id) a_de += 1; else if(m.p1 === b.id) b_de += 1;
      } else if (m.result === 'p2_win' || m.result === 'p2_forfeit_win') {
        if(m.p2 === a.id) a_de += 1; else if(m.p2 === b.id) b_de += 1;
      } else if (m.result === 'draw') { 
        a_de += 0.5; b_de += 0.5; 
      }
    });
    if (b_de !== a_de) return b_de - a_de;

    if (b.bhc1 !== a.bhc1) return b.bhc1 - a.bhc1;
    if (b.bh !== a.bh) return b.bh - a.bh;
    if (b.sb !== a.sb) return b.sb - a.sb;
    if (b.ps !== a.ps) return b.ps - a.ps;
    if (b.bwg !== a.bwg) return b.bwg - a.bwg;
    if (b.wins !== a.wins) return b.wins - a.wins;
    
    return 0;
  });

  return stats;
};

// 统一获取名字工具 (支持轮空判断)
const getPlayerNameUtility = (id, players) => {
  if (id === 'BYE') return '轮空 (BYE)';
  return players.find(p => p.id === id)?.name || '未知选手';
};

// ================= 全局背景装饰组件 =================
const ChessBackground = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 print:hidden">
    <div className="absolute top-[-5%] left-[-2%] text-slate-200/40 text-[20rem] sm:text-[25rem] transform -rotate-12 select-none">♞</div>
    <div className="absolute bottom-[-5%] right-[-2%] text-slate-200/30 text-[25rem] sm:text-[30rem] transform rotate-12 select-none">♚</div>
    <div className="absolute top-[40%] left-[30%] text-slate-200/20 text-[8rem] sm:text-[10rem] transform rotate-45 select-none">♟</div>
    <div className="absolute top-[20%] right-[20%] text-slate-200/20 text-[12rem] sm:text-[15rem] transform -rotate-12 select-none">♜</div>
  </div>
);

// ================= 主应用组件 =================
export default function App() {
  const [tournaments, setTournaments] = useState(() => {
    try {
      const saved = localStorage.getItem('chess_tournaments_v5');
      if (saved) return JSON.parse(saved);
    } catch (e) { console.error(e); }
    return initialTournaments;
  });

  useEffect(() => {
    localStorage.setItem('chess_tournaments_v5', JSON.stringify(tournaments));
  }, [tournaments]);

  // 管理员鉴权状态
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [pinCode, setPinCode] = useState('');

  const [activeTournamentId, setActiveTournamentId] = useState(null); 
  const [activeView, setActiveView] = useState('registration_page'); 
  
  const [modal, setModal] = useState({ isOpen: false, type: 'alert', title: '提示', message: '', onConfirm: null });
  const [toast, setToast] = useState(null);
  
  // 用于显示战绩卡
  const [profilePlayerId, setProfilePlayerId] = useState(null);

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [tempTitle, setTempTitle] = useState('');

  const showModal = (config) => setModal({ isOpen: true, type: 'alert', title: '系统提示', ...config });
  const closeModal = () => setModal(prev => ({ ...prev, isOpen: false }));
  
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // 处理管理员登录
  const handleLogin = () => {
    if (pinCode === '8888') { // 默认密码
      setIsAdmin(true);
      setShowLoginModal(false);
      setPinCode('');
      showToast('已进入管理员模式，管理权限已解锁');
      if (activeTournamentId) setActiveView('overview');
    } else {
      showToast('密码错误，请重试 (默认: 8888)', 'error');
    }
  };

  // 登出时安全重定向
  useEffect(() => {
    if (!isAdmin && activeView === 'overview') {
      setActiveView('results');
    }
  }, [isAdmin, activeView]);

  const handleCreateTournament = (name) => {
    const newTournament = { id: 't_' + Date.now(), name, date: new Date().toISOString().split('T')[0], phase: 'registration', players: [], matches: [] };
    setTournaments([newTournament, ...tournaments]);
    showToast('新赛事初始化成功！');
  };

  const handleEditTournamentName = (id, newName) => {
    setTournaments(prev => prev.map(t => t.id === id ? { ...t, name: newName } : t));
    showToast('赛事名称已更新！');
  };

  const handleDeleteTournament = (id) => {
    showModal({
      type: 'confirm',
      title: '删除赛事',
      message: '确定要永久删除这场赛事的所有本地数据吗？此操作无法恢复！',
      onConfirm: () => {
        setTournaments(prev => prev.filter(t => t.id !== id));
        if (activeTournamentId === id) setActiveTournamentId(null);
        showToast('赛事已成功删除');
      }
    });
  };

  // 数据全量备份与导入
  const handleExportAllJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(tournaments));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href",     dataStr);
    dlAnchorElem.setAttribute("download", `新廊华小赛事系统备份_${new Date().toISOString().split('T')[0]}.json`);
    dlAnchorElem.click();
    showToast('系统完整数据备份已下载！');
  };

  const handleImportJSON = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target.result);
        if (Array.isArray(importedData)) {
          setTournaments(importedData);
          showToast('数据恢复成功！');
        } else {
          showToast('恢复失败：备份文件格式不正确', 'error');
        }
      } catch (err) {
        showToast('恢复失败：文件解析错误', 'error');
      }
    };
    reader.readAsText(file);
    event.target.value = null; // reset
  };

  const activeTournament = tournaments.find(t => t.id === activeTournamentId);

  const updateActiveTournament = (updates) => {
    setTournaments(prev => prev.map(t => t.id === activeTournamentId ? { ...t, ...updates } : t));
  };

  const setPhase = (phase) => updateActiveTournament({ phase });
  const setPlayers = (newPlayersOrFn) => {
    if (!activeTournament) return;
    const newPlayers = typeof newPlayersOrFn === 'function' ? newPlayersOrFn(activeTournament.players) : newPlayersOrFn;
    updateActiveTournament({ players: newPlayers });
  };
  const setMatches = (newMatchesOrFn) => {
    if (!activeTournament) return;
    const newMatches = typeof newMatchesOrFn === 'function' ? newMatchesOrFn(activeTournament.matches) : newMatchesOrFn;
    updateActiveTournament({ matches: newMatches });
  };

  const phase = activeTournament?.phase || 'registration';
  const players = activeTournament?.players || [];
  const matches = activeTournament?.matches || [];

  // ================= 视图：赛事大厅 =================
  if (!activeTournamentId) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-800 font-sans relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:2rem_2rem] pointer-events-none z-0"></div>
        <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-blue-50/50 to-transparent pointer-events-none z-0"></div>
        
        <ChessBackground />

        <div className="relative z-10">
          <TournamentList 
            tournaments={tournaments} 
            onSelect={(id) => { setActiveTournamentId(id); setActiveView(isAdmin ? 'overview' : 'results'); }} 
            onCreate={handleCreateTournament} 
            onDelete={handleDeleteTournament} 
            onEdit={handleEditTournamentName}
            onExport={handleExportAllJSON}
            onImport={handleImportJSON}
            showToast={showToast}
            isAdmin={isAdmin}
            setIsAdmin={setIsAdmin}
            setShowLoginModal={setShowLoginModal}
          />
        </div>
        
        {modal.isOpen && <CustomModal config={modal} onClose={closeModal} />}
        {toast && <Toast message={toast.message} type={toast.type} />}
        
        {/* 登录弹窗 */}
        {showLoginModal && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in duration-200 p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100"><Lock size={20} /></div>
                <h3 className="text-xl font-bold text-slate-800 tracking-wide">管理员入口</h3>
              </div>
              <p className="text-slate-500 text-sm mb-4">请输入管理密码(默认:8888)以解锁赛程排阵与成绩录入权限。</p>
              <input type="password" autoFocus value={pinCode} onChange={e=>setPinCode(e.target.value)} onKeyDown={e=>{if(e.key==='Enter') handleLogin()}} placeholder="输入密码" className="w-full bg-slate-50 border border-slate-300 rounded-lg px-4 py-3 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-slate-800 font-mono tracking-widest mb-6" />
              <div className="flex space-x-3 justify-end">
                <button onClick={() => {setShowLoginModal(false); setPinCode('');}} className="px-5 py-2.5 rounded-lg font-bold text-slate-600 bg-white hover:bg-slate-50 border border-slate-300 transition-all shadow-sm">取消</button>
                <button onClick={handleLogin} className="px-5 py-2.5 rounded-lg font-bold text-white bg-blue-600 hover:bg-blue-700 transition-all shadow-md">验证解锁</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ================= 视图：赛事控制台 =================
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans relative flex flex-col md:flex-row overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:2rem_2rem] pointer-events-none z-0 print:hidden"></div>
      
      <ChessBackground />

      {/* 侧边栏 */}
      <aside className="w-full md:w-64 bg-white/90 backdrop-blur-md border-r border-slate-200 shadow-xl z-20 flex flex-col relative print:hidden">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
        <div className="p-4 border-b border-slate-100 flex items-center">
          <button onClick={() => setActiveTournamentId(null)} className="text-xs font-bold text-slate-500 hover:text-blue-600 flex items-center px-2 py-2 bg-slate-50 rounded-lg hover:bg-blue-50 transition w-full justify-center border border-slate-200 hover:border-blue-200 shadow-sm">
            ← 返回赛事大厅
          </button>
        </div>
        <div className="p-6 border-b border-slate-100 flex flex-col items-center justify-center space-y-3 text-center relative overflow-hidden group">
          <div className="absolute w-24 h-24 bg-blue-100 rounded-full blur-2xl"></div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl shadow-sm border border-blue-100 relative z-10 flex items-center justify-center text-3xl">
            ♞
          </div>
          {isEditingTitle && isAdmin ? (
            <div className="relative z-10 w-full flex flex-col items-center px-1 animate-in fade-in mt-2">
              <input autoFocus value={tempTitle} onChange={e => setTempTitle(e.target.value)} className="w-full bg-white border border-blue-400 rounded-lg px-2 py-1.5 text-sm font-bold text-center text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 shadow-sm mb-2" />
              <div className="flex space-x-2">
                <button onClick={() => { if(tempTitle.trim()){ updateActiveTournament({ name: tempTitle.trim() }); setIsEditingTitle(false); showToast('赛事名称已保存'); } }} className="px-3 py-1 bg-blue-600 text-white rounded-md text-xs font-bold shadow-sm hover:bg-blue-700">保存</button>
                <button onClick={() => setIsEditingTitle(false)} className="px-3 py-1 bg-slate-100 border border-slate-200 text-slate-600 rounded-md text-xs font-bold hover:bg-slate-200">取消</button>
              </div>
            </div>
          ) : (
            <div className="relative z-10 flex items-center justify-center w-full px-2 mt-1 cursor-pointer" onClick={() => { if(isAdmin) { setTempTitle(activeTournament.name); setIsEditingTitle(true); } }} title={isAdmin ? "点击修改赛事名称" : ""}>
              <h1 className="text-sm font-bold text-slate-800 tracking-wide leading-tight">{activeTournament.name}</h1>
              {isAdmin && <Edit size={14} className="ml-1.5 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />}
            </div>
          )}
        </div>
        
        <div className="p-4 flex-1 space-y-6 overflow-y-auto">
          <div>
            <p className="px-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center"><UserCheck size={12} className="mr-1"/> 赛事服务 (PUBLIC)</p>
            <div className="space-y-1">
              <button onClick={() => setActiveView('registration_page')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition-all duration-300 ${activeView === 'registration_page' ? 'bg-blue-50 text-blue-700 border border-blue-200 shadow-sm' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'}`}>
                <UserPlus size={18} /><span>选手报名处</span>
              </button>
              <button onClick={() => setActiveView('boys')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition-all duration-300 ${activeView === 'boys' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200 shadow-sm' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'}`}>
                <div className={`w-2 h-2 rounded-full ${activeView === 'boys' ? 'bg-indigo-500 shadow-[0_0_5px_#6366f1]' : 'bg-slate-300'}`}></div>
                <span>男子组战况</span>
              </button>
              <button onClick={() => setActiveView('girls')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition-all duration-300 ${activeView === 'girls' ? 'bg-pink-50 text-pink-700 border border-pink-200 shadow-sm' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'}`}>
                <div className={`w-2 h-2 rounded-full ${activeView === 'girls' ? 'bg-pink-500 shadow-[0_0_5px_#ec4899]' : 'bg-slate-300'}`}></div>
                <span>女子组战况</span>
              </button>
              <button onClick={() => setActiveView('results')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition-all duration-300 ${activeView === 'results' ? 'bg-blue-50 text-blue-700 border border-blue-200 shadow-sm' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'}`}>
                <Trophy size={18} /><span>成绩公示大厅</span>
              </button>
            </div>
          </div>

          {isAdmin && (
            <>
              <div className="border-t border-slate-100 my-4"></div>
              <div>
                <p className="px-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center"><Lock size={12} className="mr-1"/> 赛事管理后台</p>
                <div className="space-y-1">
                  <button onClick={() => setActiveView('overview')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition-all duration-300 ${activeView === 'overview' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'}`}>
                    <LayoutDashboard size={18} /><span>赛事总控台</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* 状态指示器及管理员切换 */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs font-bold text-slate-500">
            {phase === 'registration' && <span className="text-blue-600 flex items-center font-bold"><span className="w-2 h-2 rounded-full bg-blue-500 mr-2 animate-pulse"></span>报名中</span>}
            {phase === 'active' && <span className="text-indigo-600 flex items-center font-bold"><span className="w-2 h-2 rounded-full bg-indigo-500 mr-2 animate-pulse"></span>比赛进行中</span>}
            {phase === 'completed' && <span className="text-green-600 flex items-center font-bold"><CheckCircle2 size={14} className="mr-1"/>赛事已结束</span>}
          </div>
          <button onClick={() => isAdmin ? setIsAdmin(false) : setShowLoginModal(true)} className={`p-2 rounded-lg transition-colors shadow-sm ${isAdmin ? 'text-white bg-green-600 hover:bg-green-700' : 'text-slate-400 bg-white border border-slate-200 hover:text-blue-600 hover:bg-blue-50'}`} title={isAdmin ? "退出管理员模式" : "管理员登录"}>
            <Lock size={14} />
          </button>
        </div>
      </aside>

      {/* 主内容区 */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto relative z-10 print:w-full print:p-0">
        <div className="max-w-6xl mx-auto print:w-full print:m-0">
          {activeView === 'registration_page' && (
            <RegistrationPage phase={phase} players={players} setPlayers={setPlayers} showToast={showToast} />
          )}
          {activeView === 'overview' && isAdmin && (
            <Overview phase={phase} setPhase={setPhase} players={players} matches={matches} setActiveView={setActiveView} showModal={showModal} showToast={showToast} />
          )}
          {activeView === 'results' && (
            <Results phase={phase} players={players} matches={matches} />
          )}
          {(activeView === 'boys' || activeView === 'girls') && (
            <GroupView 
              group={activeView} 
              phase={phase}
              players={players} 
              setPlayers={setPlayers}
              matches={matches}
              setMatches={setMatches}
              showModal={showModal}
              showToast={showToast}
              openProfile={(id) => setProfilePlayerId(id)}
              isAdmin={isAdmin}
            />
          )}
        </div>
      </main>

      {/* 选手战绩卡弹窗 */}
      {profilePlayerId && <PlayerProfileModal playerId={profilePlayerId} players={players} matches={matches} onClose={() => setProfilePlayerId(null)} />}
      
      {modal.isOpen && <CustomModal config={modal} onClose={closeModal} />}
      {toast && <Toast message={toast.message} type={toast.type} />}

      {/* 登录弹窗 */}
      {showLoginModal && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in duration-200 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100"><Lock size={20} /></div>
              <h3 className="text-xl font-bold text-slate-800 tracking-wide">管理员入口</h3>
            </div>
            <p className="text-slate-500 text-sm mb-4">请输入管理密码以解锁赛程排阵与成绩录入权限。</p>
            <input type="password" autoFocus value={pinCode} onChange={e=>setPinCode(e.target.value)} onKeyDown={e=>{if(e.key==='Enter') handleLogin()}} placeholder="输入密码 (默认:8888)" className="w-full bg-slate-50 border border-slate-300 rounded-lg px-4 py-3 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-slate-800 font-mono tracking-widest mb-6" />
            <div className="flex space-x-3 justify-end">
              <button onClick={() => {setShowLoginModal(false); setPinCode('');}} className="px-5 py-2.5 rounded-lg font-bold text-slate-600 bg-white hover:bg-slate-50 border border-slate-300 transition-all shadow-sm">取消</button>
              <button onClick={handleLogin} className="px-5 py-2.5 rounded-lg font-bold text-white bg-blue-600 hover:bg-blue-700 transition-all shadow-md">验证解锁</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ================= 赛事大厅组件 (TournamentList) =================
function TournamentList({ tournaments, onSelect, onCreate, onDelete, onEdit, onExport, onImport, showToast, isAdmin, setIsAdmin, setShowLoginModal }) {
  const [newTournamentName, setNewTournamentName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const fileInputRef = useRef(null);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newTournamentName.trim()) {
      if(showToast) showToast('赛事名称不能为空', 'error');
      return;
    }
    onCreate(newTournamentName.trim());
    setNewTournamentName('');
    setIsCreating(false);
  };

  return (
    <div className="max-w-6xl mx-auto p-6 md:p-10 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row items-center justify-between mb-10 border-b border-slate-200 pb-6">
        <div className="flex items-center space-x-4 mb-4 md:mb-0">
          <div className="p-4 bg-white border border-slate-100 text-blue-600 rounded-2xl shadow-lg relative overflow-hidden flex justify-center items-center">
            <div className="absolute inset-0 bg-blue-50 blur-md"></div>
            <Grid size={40} className="relative z-10" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-800 tracking-wider">新廊华小<span className="text-blue-600">赛事大厅</span></h1>
            <p className="text-slate-500 text-sm mt-1">浏览校内历届与当前的国际象棋比赛</p>
          </div>
        </div>
        
        <div className="flex space-x-3 flex-wrap justify-end gap-y-2">
          {isAdmin ? (
            <>
              <input type="file" accept=".json" className="hidden" ref={fileInputRef} onChange={onImport} />
              <button onClick={() => fileInputRef.current.click()} className="flex items-center px-4 py-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold rounded-xl shadow-sm transition-all duration-300 text-sm" title="从文件恢复数据">
                <FileUp size={16} className="mr-2" /> 导入恢复
              </button>
              <button onClick={onExport} className="flex items-center px-4 py-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold rounded-xl shadow-sm transition-all duration-300 text-sm" title="下载全系统快照">
                <FileDown size={16} className="mr-2" /> 备份系统
              </button>
              <button onClick={() => setIsCreating(!isCreating)} className="flex items-center px-5 py-3 bg-blue-600 border border-blue-500 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition-all duration-300 text-sm">
                <span className="text-xl mr-2 leading-none font-light">+</span> 创建新赛事
              </button>
              <button onClick={() => {setIsAdmin(false); showToast('已退出管理员模式');}} className="flex items-center px-4 py-3 bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600 font-bold rounded-xl shadow-sm transition-all duration-300 text-sm">
                <Lock size={16} className="mr-2"/> 退出管理
              </button>
            </>
          ) : (
            <button onClick={() => setShowLoginModal(true)} className="flex items-center px-5 py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl shadow-md transition-all duration-300 text-sm">
              <Lock size={16} className="mr-2"/> 管理员登录
            </button>
          )}
        </div>
      </div>

      {isAdmin && isCreating && (
        <form onSubmit={handleCreate} noValidate className="mb-10 p-6 bg-white/90 backdrop-blur-md border border-blue-200 rounded-2xl shadow-xl flex flex-col md:flex-row gap-4 animate-in slide-in-from-top-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
          <div className="flex-1">
            <label className="block text-sm font-bold text-blue-600 mb-2">请输入赛事名称</label>
            <input autoFocus required type="text" placeholder="例如：2026年秋季国际象棋锦标赛" value={newTournamentName} onChange={e => setNewTournamentName(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.2)] text-slate-800 placeholder-slate-400 transition-all" />
          </div>
          <div className="flex items-end space-x-3">
            <button type="button" onClick={() => setIsCreating(false)} className="px-6 py-3 bg-white hover:bg-slate-50 text-slate-600 font-bold rounded-xl border border-slate-300 transition shadow-sm">取消</button>
            <button type="submit" className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition shadow-md">确定创建</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tournaments.length === 0 ? (
          <div className="col-span-full py-20 text-center bg-white/50 backdrop-blur border-2 border-dashed border-slate-300 rounded-3xl">
            <Crown size={64} className="mx-auto text-slate-300 mb-4" />
            <h3 className="text-xl font-bold text-slate-500">暂无赛事记录</h3>
            {isAdmin && <p className="text-slate-500 mt-2 text-sm">点击右上角按钮创建您的第一场比赛或导入备份恢复数据</p>}
          </div>
        ) : (
          tournaments.map(t => (
            <div key={t.id} className="bg-white/90 backdrop-blur-md border border-slate-200 rounded-2xl p-6 hover:border-blue-300 transition-all duration-300 group flex flex-col relative overflow-hidden shadow-sm hover:shadow-xl">
              {/* Status Ribbon */}
              <div className={`absolute top-0 right-0 px-4 py-1 text-xs font-bold text-white rounded-bl-lg shadow-sm ${t.phase === 'registration' ? 'bg-blue-500' : t.phase === 'active' ? 'bg-indigo-500' : 'bg-green-500'}`}>
                {t.phase === 'registration' ? '报名中' : t.phase === 'active' ? '比赛进行中' : '赛事已结束'}
              </div>

              {editingId === t.id && isAdmin ? (
                <div className="mb-2 mt-2 pr-16 relative z-10 flex flex-col space-y-2 animate-in fade-in">
                  <input autoFocus value={editName} onChange={e => setEditName(e.target.value)} className="w-full bg-slate-50 border border-blue-400 rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-blue-500 text-sm font-bold text-slate-800" />
                  <div className="flex space-x-2">
                    <button onClick={() => { if(editName.trim()){ onEdit(t.id, editName.trim()); setEditingId(null); } }} className="px-3 py-1 bg-blue-600 text-white rounded-md text-xs font-bold shadow-sm hover:bg-blue-700">保存</button>
                    <button onClick={() => setEditingId(null)} className="px-3 py-1 bg-white border border-slate-200 text-slate-600 rounded-md text-xs font-bold hover:bg-slate-50">取消</button>
                  </div>
                </div>
              ) : (
                <h3 className="text-xl font-bold text-slate-800 mb-2 mt-2 pr-16 line-clamp-2 relative z-10">{t.name}</h3>
              )}
              
              <div className="flex items-center text-sm text-slate-500 mb-6 font-medium relative z-10">
                <CalendarDays size={16} className="mr-2" />
                创建日期：{t.date}
              </div>

              <div className="grid grid-cols-2 gap-4 mb-8 relative z-10">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <p className="text-xs text-slate-500 font-bold mb-1 flex items-center"><Users size={12} className="mr-1"/>参赛人数</p>
                  <p className="text-2xl font-black text-blue-600 font-mono">{t.players.length}</p>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <p className="text-xs text-slate-500 font-bold mb-1 flex items-center"><Swords size={12} className="mr-1"/>已赛场次</p>
                  <p className="text-2xl font-black text-indigo-600 font-mono">{t.matches.filter(m => m.result !== 'pending').length}</p>
                </div>
              </div>

              <div className="mt-auto flex items-center space-x-2 relative z-10">
                <button onClick={() => onSelect(t.id)} className="flex-1 py-2.5 bg-blue-50 hover:bg-blue-600 border border-blue-100 hover:border-blue-600 text-blue-700 hover:text-white font-bold rounded-xl transition-all duration-300 flex items-center justify-center text-sm shadow-sm">
                  {isAdmin ? '进入赛事后台' : '进入查看赛事'} <Play size={14} className="ml-2 fill-current" />
                </button>
                {isAdmin && (
                  <>
                    <button onClick={() => { setEditingId(t.id); setEditName(t.name); }} className="p-2.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 border border-transparent rounded-xl transition-all duration-300" title="修改赛事名称">
                      <Edit size={18} />
                    </button>
                    <button onClick={() => onDelete(t.id)} className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 border border-transparent rounded-xl transition-all duration-300" title="删除该赛事">
                      <XCircle size={18} />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ================= 全局轻提示组件 (Toast) =================
function Toast({ message, type }) {
  return (
    <div className="fixed bottom-10 left-1/2 transform -translate-x-1/2 z-[200] animate-in slide-in-from-bottom-4 duration-300">
      <div className={`flex items-center space-x-2 px-6 py-3 rounded-xl shadow-lg font-bold text-sm tracking-wide border ${type === 'success' ? 'bg-slate-800 border-slate-700 text-white' : 'bg-red-50 border-red-200 text-red-600'} backdrop-blur-md`}>
        {type === 'success' ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
        <span>{message}</span>
      </div>
    </div>
  );
}

// ================= 选手战绩卡组件 (Player Profile) =================
function PlayerProfileModal({ playerId, players, matches, onClose }) {
  const player = players.find(p => p.id === playerId);
  if (!player) return null;

  // 获取该选手的成绩
  let points = 0;
  let history = matches.filter(m => m.p1 === playerId || m.p2 === playerId).sort((a,b) => (a.round || 0) - (b.round || 0));
  
  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in duration-200 flex flex-col max-h-[80vh]">
        <div className="p-6 border-b border-slate-100 bg-slate-50 relative flex justify-between items-start">
          <div className="absolute top-0 right-0 p-4 text-slate-200 text-6xl opacity-30 pointer-events-none">♞</div>
          <div className="relative z-10">
            <div className="flex items-center space-x-2">
              <h3 className="text-2xl font-black text-slate-800">{player.name}</h3>
              {player.withdrawn && <span className="px-2 py-0.5 bg-red-100 text-red-600 text-xs font-bold rounded">已退赛</span>}
            </div>
            <p className="text-slate-500 font-mono text-sm mt-1">{player.englishName} | {player.className}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 bg-white border border-slate-200 rounded-lg p-2 relative z-10"><XCircle size={20}/></button>
        </div>
        <div className="p-6 overflow-y-auto bg-white flex-1">
          <h4 className="text-sm font-bold text-slate-500 mb-3 tracking-widest uppercase">对局轨迹与战绩 (MATCH HISTORY)</h4>
          <div className="space-y-3">
            {history.length === 0 ? <p className="text-slate-400 text-center py-4 text-sm font-bold">暂无交锋记录</p> : 
            history.map((m, i) => {
              let isP1 = m.p1 === playerId;
              let oppId = isP1 ? m.p2 : m.p1;
              let oppName = getPlayerNameUtility(oppId, players);
              let isPending = m.result === 'pending';
              let resLabel = '待定', resColor = 'text-slate-400 bg-slate-100', ptDelta = '+0';
              
              if (!isPending) {
                if (m.result === 'draw') { resLabel = '平局'; resColor = 'text-slate-600 bg-slate-100'; ptDelta = '+0.5'; points+=0.5;}
                else if (m.result === 'double_forfeit') { resLabel = '双弃权'; resColor = 'text-red-500 bg-red-50'; ptDelta = '+0'; }
                else {
                  let p1Won = (m.result === 'p1_win' || m.result === 'p1_forfeit_win');
                  let p2Won = (m.result === 'p2_win' || m.result === 'p2_forfeit_win');
                  if ((isP1 && p1Won) || (!isP1 && p2Won)) { 
                    resLabel = m.result.includes('forfeit') ? '弃权胜' : '胜利'; 
                    resColor = 'text-green-600 bg-green-50 border-green-200'; ptDelta = '+1'; points+=1;
                  } else { 
                    resLabel = m.result.includes('forfeit') ? '判负' : '败北'; 
                    resColor = 'text-red-500 bg-red-50 border-red-100'; ptDelta = '+0'; 
                  }
                }
              }

              return (
                <div key={m.id} className="flex items-center justify-between p-3 border border-slate-100 rounded-xl hover:bg-slate-50 transition">
                  <div className="flex items-center space-x-3">
                    <span className="text-xs font-mono font-bold text-slate-400 w-8 text-center bg-white border border-slate-200 py-1 rounded">R{m.round}</span>
                    <div className="flex flex-col">
                      <span className="text-xs text-slate-400">对手</span>
                      <span className={`font-bold ${oppId === 'BYE' ? 'text-indigo-500' : 'text-slate-700'}`}>{oppName} {isP1?'(执黑)':'(执白)'}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className={`px-2 py-1 rounded border text-xs font-bold ${resColor}`}>{resLabel}</span>
                    {!isPending && <span className="text-xs font-mono font-bold text-slate-500 mt-1">积分 {ptDelta}</span>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-between items-center">
          <span className="text-sm font-bold text-slate-500">累计获取总分</span>
          <span className="text-2xl font-black text-indigo-600 font-mono">{points} PTS</span>
        </div>
      </div>
    </div>
  );
}

// ================= 组件：公开报名页 =================
function RegistrationPage({ phase, players, setPlayers, showToast }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({ chineseName: '', englishName: '', className: '', group: 'boys', parentPhone: '' });
  const [answers, setAnswers] = useState({ q1: '', q2: '', q3: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleInfoSubmit = (e) => {
    e.preventDefault();
    if (!formData.chineseName.trim() || !/^[\u4e00-\u9fa5]+$/.test(formData.chineseName.trim())) return showToast('中文姓名必须全为汉字且不能为空', 'error');
    if (!formData.englishName.trim() || !/^[a-zA-Z\s]+$/.test(formData.englishName.trim())) return showToast('英文姓名只能包含英文字母且不能为空', 'error');
    if (!formData.className) return showToast('请选择所在班级', 'error');
    if (!formData.parentPhone.trim() || !/^[0-9\-+\s]{8,15}$/.test(formData.parentPhone.trim())) return showToast('请输入有效的家长电话格式', 'error');
    setStep(2); 
  };

  const handleQuizSubmit = (e) => {
    e.preventDefault();
    if (!answers.q1 || !answers.q2 || !answers.q3) {
      return showToast('请先完成所有测试题', 'error');
    }
    if (answers.q1 !== 'A' || answers.q2 !== 'B' || answers.q3 !== 'B') {
      return showToast('抱歉，有题目答错了。请确保熟悉规则后再报名！', 'error');
    }
    
    const newPlayer = { 
      id: Date.now().toString(), 
      name: formData.chineseName.trim(), 
      englishName: formData.englishName.trim().toUpperCase(),
      className: formData.className,
      group: formData.group,
      parentPhone: formData.parentPhone.trim(),
      withdrawn: false
    };
    setPlayers([...players, newPlayer]);
    setSubmitted(true);
    showToast('报名信息提交成功！');
    
    setTimeout(() => {
      setSubmitted(false);
      setStep(1);
      setFormData({ chineseName: '', englishName: '', className: '', group: 'boys', parentPhone: '' });
      setAnswers({ q1: '', q2: '', q3: '' });
    }, 3000);
  };

  if (phase !== 'registration') {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-slate-500 animate-in fade-in">
        <Lock size={64} className="mb-4 text-slate-300" />
        <h2 className="text-2xl font-bold mb-2 text-slate-700">报名通道已关闭</h2>
        <p className="text-sm">当前阶段不再接受学生自主填写报名表。</p>
        {phase === 'active' && <p className="mt-2 text-sm text-blue-600 border border-blue-200 bg-blue-50 px-3 py-1 rounded font-medium">（如需紧急加入，请联系管理员在后台进行补报）</p>}
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="max-w-md mx-auto mt-20 text-center animate-in zoom-in duration-300 bg-white p-10 rounded-2xl border border-blue-100 shadow-xl backdrop-blur-sm relative overflow-hidden">
        <div className="w-24 h-24 bg-green-50 text-green-500 border border-green-200 rounded-full flex items-center justify-center mx-auto mb-6 relative z-10">
          <CheckCircle2 size={48} />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2 tracking-wide relative z-10">报名成功！</h2>
        <p className="text-slate-500 text-sm relative z-10">您的报名信息已成功提交，请关注后续的赛程安排。</p>
        <div className="absolute -bottom-10 -right-10 text-green-50/50 text-9xl pointer-events-none">♞</div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto mt-6 bg-white/90 backdrop-blur-md rounded-2xl shadow-xl border border-slate-200 overflow-hidden animate-in slide-in-from-bottom-4">
      <div className="flex bg-slate-50 border-b border-slate-200">
        <div className={`flex-1 text-center py-3 text-sm font-bold ${step === 1 ? 'text-blue-600 border-b-2 border-blue-600 bg-white' : 'text-slate-400'}`}>1. 基本信息</div>
        <div className={`flex-1 text-center py-3 text-sm font-bold ${step === 2 ? 'text-blue-600 border-b-2 border-blue-600 bg-white' : 'text-slate-400'}`}>2. 规则测试</div>
      </div>

      <div className="p-8 relative">
        <div className="absolute top-4 right-4 text-blue-50 opacity-50 text-6xl pointer-events-none">♟</div>
        
        {step === 1 ? (
          <form onSubmit={handleInfoSubmit} noValidate className="space-y-5 relative z-10">
            <div className="text-center mb-8 relative">
              <div className="inline-flex p-3 bg-blue-50 border border-blue-100 text-blue-600 rounded-xl mb-4 shadow-sm relative text-3xl">
                ♟
              </div>
              <h2 className="text-xl font-bold text-slate-800 tracking-wider">参赛选手报名表</h2>
              <p className="text-blue-600/80 mt-2 text-sm font-medium">欢迎报名参加新廊华小比赛</p>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-600 mb-1">中文姓名 <span className="text-blue-500">*</span></label>
              <input required type="text" value={formData.chineseName} onChange={e => setFormData({...formData, chineseName: e.target.value})} placeholder="例如：张三" className="w-full bg-white border border-slate-300 rounded-lg p-2.5 outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.1)] text-slate-800 text-sm transition-all" />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-600 mb-1">英文姓名 <span className="text-blue-500">*</span></label>
              <input required type="text" value={formData.englishName} onChange={e => setFormData({...formData, englishName: e.target.value})} placeholder="例如：ZHANG SAN" className="w-full bg-white border border-slate-300 rounded-lg p-2.5 outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.1)] text-slate-800 text-sm uppercase transition-all" />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-600 mb-1">家长电话 <span className="text-blue-500">*</span></label>
              <input required type="tel" value={formData.parentPhone} onChange={e => setFormData({...formData, parentPhone: e.target.value})} placeholder="例如：0123456789" className="w-full bg-white border border-slate-300 rounded-lg p-2.5 outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.1)] text-slate-800 text-sm transition-all font-mono" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-600 mb-1">所在班级 <span className="text-blue-500">*</span></label>
                <select required value={formData.className} onChange={e => setFormData({...formData, className: e.target.value})} className="w-full bg-white border border-slate-300 rounded-lg p-2.5 outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.1)] text-slate-800 text-sm transition-all font-mono">
                  <option value="">- 请选择 -</option>
                  {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-600 mb-1">参赛组别 <span className="text-blue-500">*</span></label>
                <select value={formData.group} onChange={e => setFormData({...formData, group: e.target.value})} className="w-full bg-white border border-slate-300 rounded-lg p-2.5 outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.1)] text-slate-800 text-sm transition-all font-mono">
                  <option value="boys">男子组</option>
                  <option value="girls">女子组</option>
                </select>
              </div>
            </div>
            <button type="submit" className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold transition-all shadow-md mt-6 text-sm">
              下一步
            </button>
          </form>
        ) : (
          <form onSubmit={handleQuizSubmit} noValidate className="space-y-6 animate-in fade-in relative z-10">
            <div className="bg-blue-50 border border-blue-100 text-blue-700 p-3 rounded-lg text-sm font-medium flex items-start shadow-sm">
              <HelpCircle className="mr-2 mt-0.5 flex-shrink-0" size={16} />
              <span>为保证比赛质量，请回答几道基础棋理问题：</span>
            </div>
            <div className="space-y-2">
              <p className="font-bold text-slate-800 text-sm">Q1. 标准棋盘矩阵包含多少个坐标单元？</p>
              <label className="flex items-center space-x-2 text-sm text-slate-600 cursor-pointer hover:text-blue-600 transition-colors"><input type="radio" name="q1" checked={answers.q1 === 'A'} onChange={() => setAnswers({...answers, q1: 'A'})} className="accent-blue-600" /> <span className="font-mono">A. 64</span></label>
              <label className="flex items-center space-x-2 text-sm text-slate-600 cursor-pointer hover:text-blue-600 transition-colors"><input type="radio" name="q1" checked={answers.q1 === 'B'} onChange={() => setAnswers({...answers, q1: 'B'})} className="accent-blue-600" /> <span className="font-mono">B. 81</span></label>
            </div>
            <div className="space-y-2">
              <p className="font-bold text-slate-800 text-sm">Q2. 兵 (Pawn) 在初始位置的第一步最大跃迁值为？</p>
              <label className="flex items-center space-x-2 text-sm text-slate-600 cursor-pointer hover:text-blue-600 transition-colors"><input type="radio" name="q2" checked={answers.q2 === 'A'} onChange={() => setAnswers({...answers, q2: 'A'})} className="accent-blue-600" /> <span>A. 1 格</span></label>
              <label className="flex items-center space-x-2 text-sm text-slate-600 cursor-pointer hover:text-blue-600 transition-colors"><input type="radio" name="q2" checked={answers.q2 === 'B'} onChange={() => setAnswers({...answers, q2: 'B'})} className="accent-blue-600" /> <span>B. 2 格</span></label>
            </div>
            <div className="space-y-2">
              <p className="font-bold text-slate-800 text-sm">Q3. 哪种棋子具备非线性跨越能力 (走L型) 且无视绊马脚？</p>
              <label className="flex items-center space-x-2 text-sm text-slate-600 cursor-pointer hover:text-blue-600 transition-colors"><input type="radio" name="q3" checked={answers.q3 === 'A'} onChange={() => setAnswers({...answers, q3: 'A'})} className="accent-blue-600" /> <span>A. 象 (Bishop)</span></label>
              <label className="flex items-center space-x-2 text-sm text-slate-600 cursor-pointer hover:text-blue-600 transition-colors"><input type="radio" name="q3" checked={answers.q3 === 'B'} onChange={() => setAnswers({...answers, q3: 'B'})} className="accent-blue-600" /> <span>B. 马 (Knight)</span></label>
            </div>
            <div className="flex space-x-3 pt-2">
              <button type="button" onClick={() => setStep(1)} className="flex-1 py-3 bg-white border border-slate-300 text-slate-600 hover:bg-slate-50 rounded-lg font-bold text-sm transition-all shadow-sm">返回修改</button>
              <button type="submit" className="flex-[2] py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-sm shadow-md transition-all">提交报名</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

// ================= 组件：管理员总览页 =================
function Overview({ phase, setPhase, players, matches, setActiveView, showModal, showToast }) {
  return (
    <div className="space-y-8 animate-in fade-in duration-500 print:hidden">
      <h2 className="text-2xl font-black text-slate-800 flex items-center tracking-wider">
        <LayoutDashboard className="mr-3 text-blue-600" /> 赛事总控台
      </h2>
      
      {/* 赛事进度条 */}
      <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-md border border-slate-200 p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 text-slate-100 text-9xl transform rotate-12 opacity-50 pointer-events-none -mt-4 -mr-4">♜</div>
        <h3 className="text-sm font-bold text-slate-500 tracking-widest mb-8 flex items-center relative z-10">
          <Activity className="mr-2 text-blue-500" size={16} /> 赛事流程进度
        </h3>
        <div className="flex items-center justify-between relative px-4 md:px-10 py-6 z-10">
          <div className="absolute left-10 right-10 top-1/2 h-1 bg-slate-100 -z-10 -translate-y-1/2 rounded-full"></div>
          <div className={`absolute left-10 top-1/2 h-1 ${phase === 'registration' ? 'w-0' : phase === 'active' ? 'w-1/2 bg-blue-500' : 'w-[calc(100%-5rem)] bg-blue-500'} -z-10 -translate-y-1/2 transition-all duration-700 rounded-full`}></div>
          
          <div className="flex flex-col items-center bg-white px-4">
            <div className={`w-10 h-10 rounded-full text-sm font-mono flex items-center justify-center font-bold border-2 ${phase === 'registration' ? 'bg-blue-50 border-blue-500 text-blue-600 shadow-sm' : 'bg-blue-500 border-blue-500 text-white shadow-md'}`}>1</div>
            <span className="mt-3 text-xs font-bold text-slate-700 tracking-wide">公开报名阶段</span>
            {phase === 'registration' && (
              <button onClick={() => {
                if(players.filter(p=>!p.withdrawn).length < 2) return showToast('活跃报名人数不足，无法开赛', 'error');
                showModal({ type: 'confirm', title: '确认开始比赛', message: '开赛后，公开报名通道将关闭。您确定要开始排阵比赛吗？', onConfirm: () => { setPhase('active'); showToast('赛事已成功启动！'); }});
              }} className="mt-4 px-4 py-1.5 bg-blue-50 border border-blue-200 text-blue-600 hover:bg-blue-600 hover:text-white text-xs font-bold rounded-full shadow-sm transition-all">结束报名并开赛</button>
            )}
          </div>

          <div className="flex flex-col items-center bg-white px-4">
            <div className={`w-10 h-10 rounded-full text-sm font-mono flex items-center justify-center font-bold border-2 ${phase === 'registration' ? 'bg-white border-slate-200 text-slate-400' : phase === 'active' ? 'bg-indigo-50 border-indigo-500 text-indigo-600 shadow-sm' : 'bg-indigo-500 border-indigo-500 text-white shadow-md'}`}>2</div>
            <span className="mt-3 text-xs font-bold text-slate-700 tracking-wide">对局进行阶段</span>
            {phase === 'active' && (
              <button onClick={() => {
                const pendingMatches = matches.filter(m => m.result === 'pending');
                if (pendingMatches.length > 0) return showModal({ type: 'confirm', title: '强制结束赛事', message: `检测到 ${pendingMatches.length} 个尚未结算的对局，强制结束将不计算这部分成绩，确定执行吗？`, onConfirm: () => { setPhase('completed'); setActiveView('results'); showToast('赛事已强制结束'); }});
                if (matches.length === 0) return showToast('还没有任何已完成的对局数据', 'error');
                showModal({ type: 'confirm', title: '结算赛事成绩', message: '所有对局已完成，即将生成并公示最终成绩单。确认结束比赛？', onConfirm: () => { setPhase('completed'); setActiveView('results'); showToast('成绩结算完毕'); }});
              }} className="mt-4 px-4 py-1.5 bg-indigo-50 border border-indigo-200 text-indigo-600 hover:bg-indigo-600 hover:text-white text-xs font-bold rounded-full shadow-sm transition-all">结束赛事并公示成绩</button>
            )}
          </div>

          <div className="flex flex-col items-center bg-white px-4">
            <div className={`w-10 h-10 rounded-full text-sm font-mono flex items-center justify-center font-bold border-2 ${phase === 'completed' ? 'bg-green-50 border-green-500 text-green-600 shadow-sm' : 'bg-white border-slate-200 text-slate-400'}`}>3</div>
            <span className="mt-3 text-xs font-bold text-slate-700 tracking-wide">成绩公示阶段</span>
          </div>
        </div>
      </div>
      
      {/* 数据总览 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex items-center space-x-5 hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl relative z-10"><Users size={28} /></div>
          <div className="relative z-10"><p className="text-xs text-slate-500 font-bold tracking-wide mb-1">男子组参赛人数</p><p className="text-3xl font-black text-slate-800 font-mono">{players.filter(p => p.group === 'boys').length} <span className="text-sm text-slate-400 font-normal">人</span></p></div>
          <div className="absolute right-[-10%] bottom-[-20%] text-indigo-50 opacity-50 text-7xl pointer-events-none">♚</div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex items-center space-x-5 hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="p-3 bg-pink-50 text-pink-600 rounded-xl relative z-10"><Users size={28} /></div>
          <div className="relative z-10"><p className="text-xs text-slate-500 font-bold tracking-wide mb-1">女子组参赛人数</p><p className="text-3xl font-black text-slate-800 font-mono">{players.filter(p => p.group === 'girls').length} <span className="text-sm text-slate-400 font-normal">人</span></p></div>
          <div className="absolute right-[-10%] bottom-[-20%] text-pink-50 opacity-50 text-7xl pointer-events-none">♛</div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex items-center space-x-5 hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl relative z-10"><Swords size={28} /></div>
          <div className="relative z-10"><p className="text-xs text-slate-500 font-bold tracking-wide mb-1">已完成的对局</p><p className="text-3xl font-black text-slate-800 font-mono"><span className="text-blue-600">{matches.filter(m => m.result !== 'pending').length}</span><span className="text-slate-300 text-xl mx-1">/</span>{matches.length} <span className="text-sm text-slate-400 font-normal">场</span></p></div>
          <div className="absolute right-[-10%] bottom-[-20%] text-blue-50 opacity-50 text-7xl pointer-events-none">♞</div>
        </div>
      </div>
    </div>
  );
}

// ================= 组件：组别管理总容器 =================
function GroupView({ group, phase, players, setPlayers, matches, setMatches, showModal, showToast, openProfile, isAdmin }) {
  const [tab, setTab] = useState('leaderboard'); 
  const groupNameCN = group === 'boys' ? '男子组' : '女子组';
  const themeColor = group === 'boys' ? 'indigo' : 'pink';

  const groupPlayers = players.filter(p => p.group === group);
  const groupMatches = matches.filter(m => m.group === group);

  // 如果不是管理员，强制显示积分榜且不显示顶部的切换按钮
  useEffect(() => {
    if (!isAdmin && tab !== 'leaderboard') {
      setTab('leaderboard');
    }
  }, [isAdmin, tab]);

  const leaderboard = useMemo(() => {
    return getGroupLeaderboard(groupPlayers, groupMatches);
  }, [groupPlayers, groupMatches]);

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500 print:w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 space-y-4 sm:space-y-0 print:hidden">
        <h2 className={`text-2xl font-black flex items-center tracking-widest text-${themeColor}-700`}>
          <MonitorPlay className="mr-3" /> {groupNameCN}{isAdmin ? '管理' : '战况'}
        </h2>
        {isAdmin && (
          <div className="bg-white border border-slate-200 rounded-lg p-1 flex self-start shadow-sm">
            <button onClick={() => setTab('players')} className={`px-4 py-2 rounded text-sm font-bold tracking-wide transition-all duration-300 ${tab === 'players' ? `bg-${themeColor}-50 text-${themeColor}-700 border border-${themeColor}-200` : 'text-slate-500 hover:text-slate-700 border border-transparent'}`}>参赛选手名单</button>
            <button onClick={() => setTab('matches')} disabled={phase === 'registration'} className={`px-4 py-2 rounded text-sm font-bold tracking-wide transition-all duration-300 ${phase === 'registration' ? 'opacity-30 cursor-not-allowed text-slate-400' : tab === 'matches' ? `bg-${themeColor}-50 text-${themeColor}-700 border border-${themeColor}-200` : 'text-slate-500 hover:text-slate-700 border border-transparent'}`}>排阵与成绩录入</button>
            <button onClick={() => setTab('leaderboard')} className={`px-4 py-2 rounded text-sm font-bold tracking-wide transition-all duration-300 ${tab === 'leaderboard' ? `bg-${themeColor}-50 text-${themeColor}-700 border border-${themeColor}-200` : 'text-slate-500 hover:text-slate-700 border border-transparent'}`}>实时积分榜</button>
          </div>
        )}
      </div>

      <div className={`bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden relative print:shadow-none print:border-none`}>
        <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-${themeColor}-400 to-${themeColor}-300 print:hidden`}></div>
        {tab === 'players' && isAdmin && <PlayerManager players={groupPlayers} setPlayers={setPlayers} allPlayers={players} matches={groupMatches} group={group} themeColor={themeColor} phase={phase} showModal={showModal} showToast={showToast} openProfile={openProfile} />}
        {tab === 'matches' && isAdmin && phase !== 'registration' && <MatchManager players={groupPlayers} matches={groupMatches} setMatches={setMatches} allMatches={matches} group={group} themeColor={themeColor} phase={phase} showModal={showModal} showToast={showToast} groupNameCN={groupNameCN} />}
        {tab === 'leaderboard' && <Leaderboard tabData={leaderboard} themeColor={themeColor} groupName={groupNameCN} showToast={showToast} group={group} openProfile={openProfile} isAdmin={isAdmin} />}
      </div>
    </div>
  );
}

// ================= 子组件：对局与瑞士制排阵 =================
function MatchManager({ players, matches, setMatches, allMatches, group, themeColor, phase, showModal, showToast, groupNameCN }) {
  const [searchQuery, setSearchQuery] = useState('');
  
  const activePlayers = players.filter(p => !p.withdrawn);
  const currentRound = Math.max(0, ...matches.map(m => m.round || 0));
  const recommendedRounds = Math.max(1, Math.ceil(Math.log2(Math.max(activePlayers.length, 1))));

  const generateSwissPairing = () => {
    if (activePlayers.length < 2) return showToast('活跃参赛人数不足，无法排阵', 'error');
    if (matches.some(m => m.result === 'pending')) return showToast('需全场成绩录入完毕后，才能生成下一轮', 'error');

    showModal({
      type: 'confirm',
      title: '生成瑞士制新一轮',
      message: `当前共有 ${activePlayers.length} 位活跃选手。系统将自动匹配积分相近且未曾交手的选手。您确定要生成第 [ ${currentRound + 1} ] 轮对阵表吗？`,
      onConfirm: () => {
        const stats = getGroupLeaderboard(players, matches); // 传入所有players保证历史战绩可用
        const activeStats = stats.filter(p => !p.withdrawn); // 仅为活跃选手排阵
        
        let newMatches = [];
        let paired = new Set();
        let nextRound = currentRound + 1;

        for (let i = 0; i < activeStats.length; i++) {
          if (paired.has(activeStats[i].id)) continue;
          let opponentIndex = -1;
          for (let j = i + 1; j < activeStats.length; j++) {
            if (paired.has(activeStats[j].id)) continue;
            const hasPlayed = matches.some(m => (m.p1 === activeStats[i].id && m.p2 === activeStats[j].id) || (m.p1 === activeStats[j].id && m.p2 === activeStats[i].id));
            if (!hasPlayed) { opponentIndex = j; break; }
          }
          if (opponentIndex !== -1) {
            newMatches.push({
              id: 'm_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
              p1: activeStats[i].id, p2: activeStats[opponentIndex].id, group: group, result: 'pending', round: nextRound
            });
            paired.add(activeStats[i].id); paired.add(activeStats[opponentIndex].id);
          }
        }

        // 处理轮空的单人
        let unpairedCount = 0;
        for (let i = 0; i < activeStats.length; i++) {
          if (!paired.has(activeStats[i].id)) {
            newMatches.push({
              id: 'm_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
              p1: activeStats[i].id, p2: 'BYE', group: group, result: 'p1_win', round: nextRound // 轮空直接判胜
            });
            paired.add(activeStats[i].id);
            unpairedCount++;
          }
        }

        if (newMatches.length === 0) {
          showToast('无法生成：所有选手之间似乎都已交过手', 'error');
        } else {
          setMatches([...allMatches, ...newMatches]);
          showToast(`第 ${nextRound} 轮排阵成功！生成了 ${newMatches.length} 场对局。${unpairedCount > 0 ? ' [有1人自动轮空判胜]' : ''}`);
        }
      }
    });
  };

  const isLocked = phase === 'completed';

  const filteredMatches = matches.filter(m => {
    const p1Name = getPlayerNameUtility(m.p1, players);
    const p2Name = getPlayerNameUtility(m.p2, players);
    return p1Name.includes(searchQuery) || p2Name.includes(searchQuery) || (m.round && `第${m.round}轮`.includes(searchQuery));
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col md:flex-row min-h-[500px] print:w-full print:m-0">
      <div className="w-full md:w-1/3 border-r border-slate-200 bg-slate-50/50 p-6 flex flex-col relative print:hidden">
        <button onClick={generateSwissPairing} disabled={isLocked} className={`w-full py-4 px-4 flex justify-center items-center rounded-xl font-bold tracking-wide transition-all duration-300 shadow-sm mb-4 ${isLocked ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : `bg-${themeColor}-600 text-white hover:bg-${themeColor}-700 hover:shadow-md`}`}>
          <RefreshCw size={18} className="mr-2" /> 一键生成瑞士制排阵
        </button>

        <button onClick={handlePrint} className="w-full py-3 px-4 flex justify-center items-center bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-xl font-bold tracking-wide transition-all shadow-sm">
          <Printer size={18} className="mr-2" /> 打印当前对阵表
        </button>
        
        <div className="mt-6 bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-xs font-bold text-slate-400 tracking-wide mb-1">赛程进度指示</span>
            <span className="text-sm font-bold text-slate-700">活跃人数: <span className="font-mono">{activePlayers.length}</span></span>
          </div>
          <div className="text-right">
            <div className="text-2xl font-black font-mono">
              <span className={currentRound >= recommendedRounds ? "text-green-500" : `text-${themeColor}-600`}>{currentRound}</span> 
              <span className="text-slate-300 text-xl mx-2">/</span> 
              <span className="text-slate-400">{recommendedRounds}</span>
            </div>
            <span className="text-xs font-bold text-slate-400 tracking-wide">建议最少轮数</span>
          </div>
        </div>

        <div className="mt-4 bg-white p-4 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 space-y-2 leading-relaxed shadow-sm relative overflow-hidden">
          <div className={`absolute bottom-[-10%] right-[-5%] text-${themeColor}-100 opacity-50 text-5xl pointer-events-none`}>♞</div>
          <p className={`text-${themeColor}-600 font-bold text-sm relative z-10`}>排阵与弃权规则：</p>
          <p className="relative z-10">1. 如果单数人参赛，系统会自动给最后一名匹配名为「轮空 (BYE)」的对手，并自动为其加1分。</p>
          <p className="relative z-10">2. 下方「更多...」菜单内支持判罚单方弃权或双弃权。</p>
        </div>
      </div>

      <div id="print-section" className="w-full md:w-2/3 flex flex-col bg-white print:w-full">
        <div className="hidden print:block text-center mb-6" id="print-header">
           <h2 className="text-2xl font-bold">{groupNameCN} 对阵表</h2>
        </div>
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 print:hidden">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
            <input type="text" placeholder="搜索姓名或轮次(如:第1轮)..." value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all shadow-sm" />
          </div>
        </div>

        <div className="flex-1 p-4 overflow-y-auto max-h-[600px] space-y-3 print:overflow-visible print:max-h-none">
          {filteredMatches.length === 0 ? (
            <div className="text-center py-10 text-slate-400 font-bold tracking-wide text-sm border-2 border-dashed border-slate-200 rounded-xl bg-slate-50 print:hidden">暂无对局记录</div>
          ) : (
            filteredMatches.slice().reverse().map((match, idx) => (
              <div key={match.id} className={`border border-slate-200 rounded-xl p-3 flex flex-col sm:flex-row items-center justify-between hover:border-${themeColor}-300 transition-all bg-white shadow-sm gap-3 print:shadow-none print:border-b print:rounded-none print:flex-row`}>
                <div className="flex items-center space-x-3 w-full sm:w-auto justify-center flex-1">
                  <span className="text-xs font-bold text-slate-500 w-12 text-center bg-slate-100 py-1 rounded border border-slate-200 print:border-none print:bg-transparent">R{match.round||1}</span>
                  <span className="text-xs font-mono text-slate-300 print:block w-8 hidden">#{filteredMatches.length - idx}</span>
                  
                  <div className={`text-base font-bold w-24 text-center tracking-wide ${match.result === 'p1_win' || match.result === 'p1_forfeit_win' ? 'text-green-600' : (match.result.includes('p2_') || match.result === 'double_forfeit') ? 'text-slate-400 line-through' : 'text-slate-800'} print:text-black print:no-underline`}>
                    {getPlayerNameUtility(match.p1, players)}
                  </div>
                  
                  <div className="px-3 py-0.5 bg-slate-100 border border-slate-200 rounded text-xs font-bold text-slate-400 print:border-none print:bg-transparent print:text-black">VS</div>
                  
                  <div className={`text-base font-bold w-24 text-center tracking-wide ${match.result === 'p2_win' || match.result === 'p2_forfeit_win' ? 'text-green-600' : (match.result.includes('p1_') || match.result === 'double_forfeit') ? 'text-slate-400 line-through' : match.p2 === 'BYE' ? 'text-indigo-500' : 'text-slate-800'} print:text-black print:no-underline`}>
                    {getPlayerNameUtility(match.p2, players)}
                  </div>
                </div>

                <div className="flex items-center space-x-2 print:hidden">
                  {match.result === 'pending' ? (
                    isLocked ? <span className="text-xs font-bold text-slate-400 border border-slate-200 px-2 bg-slate-50 rounded py-1">未完赛作废</span> :
                    <>
                      <button onClick={() => {setMatches(allMatches.map(m=>m.id===match.id?{...m,result:'p1_win'}:m)); showToast('已录入：左方胜')}} className="px-3 py-1.5 bg-green-50 border border-green-200 hover:bg-green-100 text-green-700 rounded-lg text-xs font-bold transition-all shadow-sm whitespace-nowrap">左胜</button>
                      <button onClick={() => {setMatches(allMatches.map(m=>m.id===match.id?{...m,result:'draw'}:m)); showToast('已录入：和棋')}} className="px-3 py-1.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-600 rounded-lg text-xs font-bold transition-all shadow-sm whitespace-nowrap">和棋</button>
                      <button onClick={() => {setMatches(allMatches.map(m=>m.id===match.id?{...m,result:'p2_win'}:m)); showToast('已录入：右方胜')}} className="px-3 py-1.5 bg-blue-50 border border-blue-200 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-bold transition-all shadow-sm whitespace-nowrap">右胜</button>
                      
                      <select onChange={(e) => {if(e.target.value) { setMatches(allMatches.map(m=>m.id===match.id?{...m,result:e.target.value}:m)); showToast('特殊判决已录入'); }}} className="ml-1 px-2 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-500 outline-none hover:bg-slate-50 cursor-pointer">
                        <option value="">更多...</option>
                        <option value="p1_forfeit_win">左方弃权胜 (1F-0F)</option>
                        <option value="p2_forfeit_win">右方弃权胜 (0F-1F)</option>
                        <option value="double_forfeit">双方弃权 (0F-0F)</option>
                      </select>
                    </>
                  ) : (
                    <div className="flex items-center space-x-3">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded text-xs font-bold tracking-wide ${match.result.includes('forfeit') ? 'bg-orange-50 border-orange-200 text-orange-600' : match.result === 'draw' ? 'bg-slate-100 border-slate-300 text-slate-600' : 'bg-green-50 border-green-200 text-green-600'}`}>
                        <CheckCircle2 size={12} className="mr-1" />
                        {match.result === 'p1_forfeit_win' ? '左弃权胜' : match.result === 'p2_forfeit_win' ? '右弃权胜' : match.result === 'double_forfeit' ? '双弃权' : match.result === 'draw' ? '已和棋' : '已结算'}
                      </span>
                      {!isLocked && <button onClick={() => setMatches(allMatches.map(m=>m.id===match.id?{...m,result:'pending'}:m))} className="text-xs font-bold text-blue-500 hover:text-blue-700 tracking-wide underline transition-colors whitespace-nowrap">重置</button>}
                    </div>
                  )}
                  {!isLocked && <button onClick={() => showModal({ type:'confirm', message:'警告：确定要删除这条对局记录吗？', onConfirm: ()=>setMatches(allMatches.filter(m=>m.id!==match.id)) })} className="ml-2 text-slate-400 hover:text-red-500 transition-colors" title="删除记录"><XCircle size={18} /></button>}
                </div>
                
                <div className="hidden print:block text-slate-300 w-24 border-b border-slate-300"></div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ================= 子组件：选手管理 =================
function PlayerManager({ players, setPlayers, allPlayers, matches, group, themeColor, phase, showModal, showToast, openProfile }) {
  const [formData, setFormData] = useState({ chineseName: '', englishName: '', className: '', parentPhone: '' });
  const [searchQuery, setSearchQuery] = useState('');

  const handleAddPlayer = (e) => {
    e.preventDefault();
    if (phase === 'completed') return showToast('赛事已结束，无法再添加选手', 'error');
    if (!formData.chineseName.trim() || !formData.className || !formData.parentPhone.trim()) return showToast('请填写完整的必填信息', 'error');
    
    setPlayers([...allPlayers, { id: Date.now().toString(), name: formData.chineseName.trim(), englishName: formData.englishName.trim().toUpperCase(), className: formData.className, parentPhone: formData.parentPhone.trim(), group, withdrawn: false }]);
    setFormData({ chineseName: '', englishName: '', className: '', parentPhone: '' });
    showToast('新选手添加成功！');
  };

  const removePlayer = (id) => {
    if (phase === 'completed') return showToast('赛事已结束，无法移除选手', 'error');
    if (matches && matches.some(m => m.p1 === id || m.p2 === id)) {
      return showToast('该选手已有交手记录，直接移除会导致记分崩盘。请使用"退赛"功能。', 'error');
    }
    showModal({ type: 'confirm', title: '彻底移除选手', message: '确定要将该选手移出本次比赛吗？（只适用于一盘没下的人）', onConfirm: () => { setPlayers(allPlayers.filter(p => p.id !== id)); showToast('选手已移除'); }});
  };

  const toggleWithdraw = (id, currentStatus) => {
    if (phase === 'completed') return showToast('赛事已结束，不可更改状态', 'error');
    const action = currentStatus ? '恢复参赛' : '设为退赛';
    showModal({ 
      type: 'confirm', 
      title: `${action}`, 
      message: currentStatus ? `确定让该选手恢复后续赛程的排阵吗？` : `设为退赛后，该选手现有的积分将会保留，但后续轮次将不会再被排到对局中。确定执行吗？`, 
      onConfirm: () => { 
        setPlayers(allPlayers.map(p => p.id === id ? {...p, withdrawn: !currentStatus} : p)); 
        showToast(`已${action}`); 
      }
    });
  };

  const filteredPlayers = players.filter(p => p.name.includes(searchQuery) || p.className?.includes(searchQuery));

  return (
    <div className="p-6">
      {phase !== 'completed' && (
        <div className="mb-6 bg-slate-50 p-5 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className={`absolute top-0 left-0 w-1 h-full bg-${themeColor}-400`}></div>
          <label className="block text-sm font-bold text-slate-700 mb-4 flex items-center tracking-wide"><UserPlus size={16} className="mr-2 text-slate-500" /> 管理员内部补报通道</label>
          <form onSubmit={handleAddPlayer} noValidate className="flex flex-col md:flex-row gap-3">
            <input required type="text" placeholder="中文姓名" value={formData.chineseName} onChange={e => setFormData({...formData, chineseName: e.target.value})} className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm font-sans text-slate-800" />
            <input type="text" placeholder="英文名(选填)" value={formData.englishName} onChange={e => setFormData({...formData, englishName: e.target.value})} className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm font-sans uppercase text-slate-800" />
            <select required value={formData.className} onChange={e => setFormData({...formData, className: e.target.value})} className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm font-sans text-slate-800">
              <option value="">选择班级</option>
              {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <input required type="tel" placeholder="家长电话" value={formData.parentPhone} onChange={e => setFormData({...formData, parentPhone: e.target.value})} className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm font-mono text-slate-800" />
            <button type="submit" className={`bg-white hover:bg-slate-50 border border-slate-300 hover:border-${themeColor}-400 text-slate-700 hover:text-${themeColor}-600 px-6 py-2.5 rounded-lg font-bold text-sm tracking-widest transition-all shadow-sm`}>添加选手</button>
          </form>
        </div>
      )}

      <div>
        <div className="flex flex-col sm:flex-row justify-between items-center mb-4 border-b border-slate-100 pb-3">
          <h3 className="font-bold text-base text-slate-800 mb-2 sm:mb-0 tracking-wide">当前参赛名单 ({players.length}人)</h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={14} />
            <input type="text" placeholder="搜索姓名或班级..." value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} className="pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-700 outline-none w-56 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all shadow-sm" />
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {filteredPlayers.map(player => {
            const hasPlayed = matches && matches.some(m => m.p1 === player.id || m.p2 === player.id);
            return (
              <div key={player.id} className={`bg-white border ${player.withdrawn ? 'border-red-200 bg-red-50/30' : 'border-slate-200 hover:border-slate-400'} rounded-xl p-3 transition-colors flex justify-between items-center shadow-sm relative overflow-hidden group`}>
                <div className={`absolute top-0 left-0 w-1 h-full ${player.withdrawn ? 'bg-red-400' : `bg-${themeColor}-200 group-hover:bg-${themeColor}-400`}`}></div>
                
                <div className="flex flex-col pl-3 cursor-pointer flex-1" onClick={() => openProfile(player.id)} title="点击查看个人战绩">
                  <div className="flex items-center space-x-2">
                    <span className={`font-bold text-base hover:underline ${player.withdrawn ? 'text-slate-500 line-through' : 'text-slate-800'}`}>{player.name}</span>
                    {player.withdrawn && <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-bold">退赛</span>}
                  </div>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className="text-[10px] font-bold text-blue-600 bg-blue-50 border border-blue-100 px-1.5 py-0.5 rounded">{player.className}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{player.englishName}</span>
                  </div>
                </div>

                {phase !== 'completed' && (
                  <div className="flex flex-col space-y-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => toggleWithdraw(player.id, player.withdrawn)} className={`p-1.5 rounded ${player.withdrawn ? 'text-green-600 hover:bg-green-100' : 'text-orange-500 hover:bg-orange-100'}`} title={player.withdrawn ? "恢复参赛" : "设为退赛"}>
                      <UserMinus size={14} />
                    </button>
                    {!hasPlayed && (
                      <button onClick={() => removePlayer(player.id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded" title="彻底删除">
                        <XCircle size={14} />
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          {filteredPlayers.length === 0 && <div className="text-slate-500 col-span-full py-10 text-center border-2 border-dashed border-slate-200 rounded-2xl font-bold tracking-widest bg-slate-50">未找到相关选手信息</div>}
        </div>
      </div>
    </div>
  );
}

// ================= 子组件：积分榜与导出 =================
function Leaderboard({ tabData, themeColor, groupName, showToast, group, openProfile, isAdmin }) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleExportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,\uFEFF"; 
    csvContent += "名次,班级,中文姓名,英文姓名,状态,家长电话,总积分,BHC1,BH,SB,PS,DE,WIN,BWG,已赛,和,负\n";
    tabData.forEach((row, index) => {
      let status = row.withdrawn ? '已退赛' : '正常';
      csvContent += `${index + 1},${row.className || ''},${row.name},${row.englishName || ''},${status},${row.parentPhone || ''},${row.points},${row.bhc1},${row.bh},${row.sb},${row.ps},${row.de},${row.wins},${row.bwg},${row.played},${row.draws},${row.losses}\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `新廊华小_${groupName}_成绩表.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const generateCertificate = (player, rank) => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1600;
      canvas.height = 1130;
      const ctx = canvas.getContext('2d');

      const grad = ctx.createRadialGradient(canvas.width/2, canvas.height/2, 100, canvas.width/2, canvas.height/2, 800);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(1, '#fdfaf0');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = '#c5a059'; 
      ctx.lineWidth = 20;
      ctx.strokeRect(40, 40, canvas.width - 80, canvas.height - 80);
      ctx.lineWidth = 4;
      ctx.strokeRect(70, 70, canvas.width - 140, canvas.height - 140);
      ctx.strokeStyle = '#e0c99a';
      ctx.lineWidth = 2;
      ctx.strokeRect(80, 80, canvas.width - 160, canvas.height - 160);

      ctx.fillStyle = '#c5a059';
      ctx.font = '80px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('♚', canvas.width / 2, 180);

      ctx.font = 'bold 80px "SimHei", "Microsoft YaHei", sans-serif';
      ctx.fillText('荣 誉 证 书', canvas.width / 2, 300);
      ctx.font = 'bold 30px "Arial", sans-serif';
      ctx.fillText('CERTIFICATE OF HONOR', canvas.width / 2, 360);

      ctx.fillStyle = '#333333';
      ctx.font = 'bold 45px "SimSun", "Microsoft YaHei", serif';
      ctx.textAlign = 'left';
      ctx.fillText(`兹证明： ${player.className} ${player.name} (${player.englishName || ''})`, 250, 530);

      ctx.font = '40px "SimSun", "Microsoft YaHei", serif';
      ctx.fillStyle = '#444444';
      const achievement = rank <= 3 ? `荣获 第 ${rank} 名` : '表现优异，荣获 优胜奖';
      ctx.fillText(`在 “新廊华小国际象棋锦标赛” ${groupName} 中，`, 250, 650);
      ctx.fillText(`${achievement}。`, 250, 750);
      ctx.fillText('特发此证，以资鼓励。', 250, 850);

      ctx.textAlign = 'center';
      ctx.font = '35px "SimHei", sans-serif';
      ctx.fillStyle = '#333333';
      ctx.fillText('新廊华小赛事组委会', canvas.width - 400, 950);
      const date = new Date();
      ctx.fillText(`${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`, canvas.width - 400, 1020);

      ctx.beginPath();
      ctx.arc(canvas.width - 400, 970, 90, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(211, 47, 47, 0.7)';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(canvas.width - 400, 970, 80, 0, Math.PI * 2);
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(211, 47, 47, 0.7)';
      ctx.font = 'bold 28px "SimHei", sans-serif';
      ctx.fillText('国际象棋', canvas.width - 400, 960);
      ctx.fillText('专用章', canvas.width - 400, 1000);

      const link = document.createElement('a');
      link.download = `${player.name}_${groupName}_证书.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      
      if(showToast) showToast(`已为您下载 ${player.name} 的电子证书！`);
    } catch(e) {
      console.error(e);
      if(showToast) showToast('生成证书失败，请重试', 'error');
    }
  };

  const renderTable = (isBig) => (
    <table className={`w-full text-left border-collapse ${isBig ? 'min-w-full' : 'min-w-[800px]'}`}>
      <thead>
        <tr className={`${isBig ? 'bg-slate-200 text-slate-700 text-sm' : 'bg-slate-100 text-slate-600 text-xs'} font-bold tracking-wider border-b border-slate-300`}>
          <th className="px-4 py-4">排名</th>
          <th className="px-4 py-4">班级</th>
          <th className="px-4 py-4">选手姓名</th>
          <th className={`px-4 py-4 text-blue-700 ${isBig ? 'bg-blue-100' : 'bg-blue-50/50'}`}>总积分</th>
          <th className="px-3 py-4 font-mono cursor-help" title="Buchholz Cut 1 (扣除最低分对手的对手分之和)">BHC1</th>
          <th className="px-3 py-4 font-mono cursor-help" title="Buchholz (对手分之和)">BH</th>
          <th className="px-3 py-4 font-mono cursor-help" title="Sonneborn-Berger (胜局对手分+和局对手分一半)">SB</th>
          <th className="px-3 py-4 font-mono cursor-help" title="Progressive Score (累进分)">PS</th>
          <th className="px-3 py-4 font-mono cursor-help" title="Direct Encounter (同分选手交手得分)">DE</th>
          <th className="px-3 py-4 font-mono cursor-help" title="Wins (胜局数)">W</th>
          <th className="px-3 py-4 font-mono cursor-help" title="Black Wins Game (后手胜局数)">BW</th>
          {!isBig && <th className="px-4 py-4 text-center">操作</th>}
        </tr>
      </thead>
      <tbody className={`divide-y divide-slate-200 ${isBig ? 'text-lg' : 'text-sm'} font-sans`}>
        {tabData.length === 0 ? (<tr><td colSpan="12" className="text-center py-10 text-slate-400 font-bold tracking-widest bg-white">暂无成绩数据</td></tr>) : (
          tabData.map((player, index) => (
            <tr key={player.id} className={`hover:bg-blue-50 transition-colors bg-white ${player.withdrawn ? 'opacity-60' : 'even:bg-slate-50/50'}`}>
              <td className="px-4 py-4">
                {index === 0 ? <Crown className="text-yellow-500" size={isBig ? 28 : 20} /> : index === 1 ? <Crown className="text-slate-400" size={isBig ? 28 : 20} /> : index === 2 ? <Crown className="text-amber-600" size={isBig ? 28 : 20} /> : <span className="text-slate-500 font-bold ml-1 font-mono">{index + 1}</span>}
              </td>
              <td className="px-4 py-4 text-slate-600 font-mono font-bold">{player.className}</td>
              <td className="px-4 py-4 font-bold text-slate-800 whitespace-nowrap cursor-pointer hover:text-blue-600 hover:underline" onClick={() => !isBig && openProfile(player.id)}>
                {player.name}
                {player.withdrawn && <span className={`ml-2 text-red-500 font-bold ${isBig ? 'text-sm' : 'text-xs'}`}>(退赛)</span>}
              </td>
              <td className={`px-4 py-4 font-black text-${themeColor}-600 ${isBig ? 'text-2xl' : 'text-base'} font-mono ${isBig ? 'bg-blue-50' : 'bg-blue-50/30'}`}>{player.points}</td>
              <td className="px-3 py-4 text-slate-600 font-mono font-medium">{player.bhc1}</td>
              <td className="px-3 py-4 text-slate-600 font-mono font-medium">{player.bh}</td>
              <td className="px-3 py-4 text-slate-600 font-mono font-medium">{player.sb}</td>
              <td className="px-3 py-4 text-slate-600 font-mono font-medium">{player.ps}</td>
              <td className="px-3 py-4 text-slate-600 font-mono font-medium">{player.de}</td>
              <td className="px-3 py-4 text-slate-600 font-mono font-medium">{player.wins}</td>
              <td className="px-3 py-4 text-slate-600 font-mono font-medium">{player.bwg}</td>
              {!isBig && (
                <td className="px-4 py-4 text-center">
                  <button onClick={() => openProfile(player.id)} className={`mr-2 inline-flex items-center justify-center p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 border border-transparent hover:border-blue-200 rounded-lg transition-all shadow-sm`} title="查看战绩详情">
                    <Eye size={18} />
                  </button>
                  <button onClick={() => generateCertificate(player, index + 1)} className={`inline-flex items-center justify-center p-2 text-slate-400 hover:text-${themeColor}-600 hover:bg-${themeColor}-50 border border-transparent hover:border-${themeColor}-200 rounded-lg transition-all shadow-sm`} title="下载荣誉证书">
                    <Award size={18} />
                  </button>
                </td>
              )}
            </tr>
          ))
        )}
      </tbody>
    </table>
  );

  if (isFullscreen) {
    return (
      <div className="fixed inset-0 z-[100] bg-slate-50 overflow-auto animate-in fade-in flex flex-col">
        <div className="p-6 bg-white border-b border-slate-200 shadow-sm flex justify-between items-center sticky top-0 z-10">
          <div className="flex items-center">
            <Trophy className={`text-${themeColor}-600 mr-4`} size={36} />
            <div>
              <h1 className="text-3xl font-black text-slate-800 tracking-wider">新廊华小 - {groupName} 实时积分大屏</h1>
              <p className="text-slate-500 font-bold mt-1">Live Leaderboard Projection</p>
            </div>
          </div>
          <button onClick={() => setIsFullscreen(false)} className="px-6 py-3 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-xl font-bold text-lg transition-all shadow-sm flex items-center">
            <XCircle size={20} className="mr-2"/> 退出投屏
          </button>
        </div>
        <div className="p-8 flex-1 relative overflow-hidden">
          <div className="absolute top-[20%] right-[-5%] text-slate-200/50 text-[30rem] pointer-events-none transform rotate-12 z-0">♞</div>
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden relative z-10">
            {renderTable(true)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className={`bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center justify-between`}>
        <div className="flex items-center">
          <Trophy className={`text-${themeColor}-500 mr-2`} size={20} />
          <h3 className={`font-bold text-base text-${themeColor}-700 tracking-wide`}>赛事积分排行榜</h3>
        </div>
        <div className="flex space-x-3">
          <button onClick={() => setIsFullscreen(true)} className={`flex items-center space-x-2 text-xs font-bold tracking-widest bg-blue-50 border border-blue-200 hover:border-blue-400 hover:text-blue-700 text-blue-600 px-4 py-2 rounded-lg transition-all shadow-sm`}>
            <Tv size={14} /> <span>全屏投屏展示</span>
          </button>
          {isAdmin && (
            <button onClick={handleExportCSV} className={`flex items-center space-x-2 text-xs font-bold tracking-widest uppercase bg-white border border-slate-200 hover:border-slate-400 hover:text-slate-700 text-slate-600 px-4 py-2 rounded-lg transition-all shadow-sm`}>
              <Download size={14} /> <span>导出 Excel (CSV)</span>
            </button>
          )}
        </div>
      </div>
      <div className="overflow-x-auto relative">
        {renderTable(false)}
      </div>
    </div>
  );
}

// ================= 名次大厅与颁奖台 =================
function PodiumBox({ topPlayers, title, color }) {
  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-8 text-center flex-1 relative overflow-hidden group hover:shadow-xl transition-shadow">
      <div className={`absolute top-0 left-0 w-full h-1 bg-${color}-500`}></div>
      <h3 className={`text-2xl font-bold mb-10 text-${color}-600 border-b-2 border-slate-100 pb-4 inline-block tracking-widest relative z-10`}>{title} - 荣耀榜</h3>
      <div className={`absolute top-4 right-4 text-${color}-50 text-7xl opacity-50 pointer-events-none z-0`}>♛</div>
      
      {topPlayers.length === 0 ? (<p className="text-slate-400 font-bold tracking-widest text-sm relative z-10">暂无排名数据</p>) : (
        <div className="flex items-end justify-center space-x-2 sm:space-x-6 h-64 relative z-10">
          {topPlayers[1] && (
            <div className="flex flex-col items-center w-28 animate-in slide-in-from-bottom-4 relative z-10" style={{animationDelay: '100ms'}}>
              <span className="text-[10px] text-slate-500 font-mono bg-slate-50 px-2 py-0.5 rounded-full mb-1 border border-slate-100">{topPlayers[1].className}</span>
              <span className="font-bold text-slate-700 mb-1 truncate w-full text-lg">{topPlayers[1].name}</span>
              <span className="text-sm font-mono font-bold text-slate-500 mb-2">{topPlayers[1].points} 分</span>
              <div className="w-full bg-slate-100 h-32 rounded-t-xl flex justify-center pt-4 relative border-t-4 border-slate-300 shadow-inner"><Medal className="text-slate-400 absolute -top-8 drop-shadow-sm" size={36} /><span className="text-4xl font-black font-mono text-slate-300 opacity-50">2</span></div>
            </div>
          )}
          {topPlayers[0] && (
            <div className="flex flex-col items-center w-32 animate-in slide-in-from-bottom-4 relative z-20">
              <Crown className="text-yellow-500 mb-1 animate-bounce drop-shadow-md" size={32} />
              <span className="text-xs text-yellow-600 font-mono bg-yellow-50 px-2 py-0.5 rounded-full mb-1 border border-yellow-100">{topPlayers[0].className}</span>
              <span className="font-black text-2xl text-slate-800 mb-1 truncate w-full">{topPlayers[0].name}</span>
              <span className="text-base font-mono font-bold text-yellow-600 mb-2">{topPlayers[0].points} 分</span>
              <div className={`w-full bg-${color}-50 h-44 rounded-t-xl flex justify-center pt-4 relative border-t-4 border-yellow-400 shadow-lg`}><Medal className="text-yellow-400 absolute -top-8 drop-shadow-md" size={44} /><span className="text-5xl font-black font-mono text-${color}-200 opacity-50">1</span></div>
            </div>
          )}
          {topPlayers[2] && (
            <div className="flex flex-col items-center w-28 animate-in slide-in-from-bottom-4 relative z-10" style={{animationDelay: '200ms'}}>
              <span className="text-[10px] text-slate-500 font-mono bg-slate-50 px-2 py-0.5 rounded-full mb-1 border border-slate-100">{topPlayers[2].className}</span>
              <span className="font-bold text-slate-700 mb-1 truncate w-full text-lg">{topPlayers[2].name}</span>
              <span className="text-sm font-mono font-bold text-slate-500 mb-2">{topPlayers[2].points} 分</span>
              <div className="w-full bg-slate-50 h-24 rounded-t-xl flex justify-center pt-4 relative border-t-4 border-amber-600 shadow-inner"><Medal className="text-amber-600 absolute -top-8 drop-shadow-sm" size={32} /><span className="text-4xl font-black font-mono text-slate-300 opacity-50">3</span></div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Results({ phase, players, matches }) {
  if (phase !== 'completed') {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-slate-400 animate-in fade-in">
        <Lock size={64} className="mb-4 text-slate-300" />
        <h2 className="text-xl font-bold tracking-wider mb-2">成绩大厅未开放</h2>
        <p className="text-sm font-mono">请等待主控端完成最终数据结算...</p>
      </div>
    );
  }
  const getTop3 = (g) => {
    const groupPlayers = players.filter(p=>p.group===g);
    const groupMatches = matches.filter(m=>m.group===g);
    return getGroupLeaderboard(groupPlayers, groupMatches).slice(0,3);
  };
  return (
    <div className="space-y-8 relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-blue-100 rounded-[100%] blur-[100px] pointer-events-none"></div>
      <div className="text-center py-10 bg-white border border-slate-100 rounded-2xl text-slate-800 shadow-lg animate-in slide-in-from-top-4 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent"></div>
        <Trophy size={56} className="mx-auto mb-6 text-yellow-500 drop-shadow-md relative z-10" />
        <h1 className="text-3xl font-black tracking-widest text-slate-800 relative z-10">新廊华小国际象棋比赛</h1>
        <p className="mt-3 text-slate-500 text-base tracking-widest font-medium relative z-10">感谢所有选手的精彩表现！以下是最终荣誉榜单</p>
        <div className="absolute right-10 bottom-[-50%] text-slate-100 opacity-40 text-9xl pointer-events-none z-0">♜</div>
      </div>
      <div className="flex flex-col lg:flex-row gap-8 relative z-10">
        <PodiumBox topPlayers={getTop3('boys')} title="男子组" color="indigo" />
        <PodiumBox topPlayers={getTop3('girls')} title="女子组" color="pink" />
      </div>
    </div>
  );
}

// ================= 自定义模态框 =================
function CustomModal({ config, onClose }) {
  const { type = 'alert', title = '提示', message, onConfirm } = config;
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in duration-200">
        <div className="p-6 relative">
          <div className={`absolute top-0 left-0 w-full h-1 ${type === 'confirm' ? 'bg-amber-500' : 'bg-blue-500'}`}></div>
          <div className="flex items-center space-x-3 mb-4 mt-2">
            <div className={`p-2 rounded-xl border ${type === 'confirm' ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-blue-50 text-blue-600 border-blue-100'}`}><AlertCircle size={20} /></div>
            <h3 className="text-xl font-bold text-slate-800 tracking-wide">{title}</h3>
          </div>
          <p className="text-slate-600 mb-8 leading-relaxed text-sm font-medium">{message}</p>
          <div className="flex space-x-3 justify-end">
            {type === 'confirm' && <button onClick={onClose} className="px-5 py-2.5 rounded-lg font-bold text-slate-600 bg-white hover:bg-slate-50 border border-slate-300 transition-all shadow-sm">取消</button>}
            <button onClick={() => { if (onConfirm) onConfirm(); onClose(); }} className={`px-5 py-2.5 rounded-lg font-bold text-white transition-all shadow-md ${type === 'confirm' ? 'bg-amber-500 hover:bg-amber-600' : 'bg-blue-600 hover:bg-blue-700'}`}>确定</button>
          </div>
        </div>
      </div>
    </div>
  );
}