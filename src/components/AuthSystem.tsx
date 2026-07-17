import React, { useState, useEffect } from 'react';
import { 
  Shield, Laptop, Smartphone, Key, RefreshCw, LogOut, Check, AlertCircle, 
  User, Mail, Lock, CheckCircle2, ShieldCheck, QrCode, Terminal, CloudLightning,
  Play, Cloud, Copy, HelpCircle
} from 'lucide-react';
import { VocabularyDatabase } from '../types';

interface AuthSystemProps {
  isOpen: boolean;
  onClose: () => void;
  masteredIds: string[];
  setMasteredIds: (ids: string[]) => void;
  database: VocabularyDatabase;
  setDatabase: (db: VocabularyDatabase) => void;
  currentUser: any;
  setCurrentUser: (user: any) => void;
}

interface UserAccount {
  email: string;
  passwordHash: string;
  twoFactorEnabled: boolean;
  twoFactorSecret: string;
  backupCodes: string[];
  masteredBackup: string[];
}

interface UserDevice {
  id: string;
  name: string;
  type: 'desktop' | 'mobile' | 'tablet';
  ip: string;
  location: string;
  lastActive: string;
  isCurrent: boolean;
}

export const AuthSystem: React.FC<AuthSystemProps> = ({
  isOpen,
  onClose,
  masteredIds,
  setMasteredIds,
  database,
  setDatabase,
  currentUser,
  setCurrentUser
}) => {
  // --- Simulation State ---
  const [users, setUsers] = useState<UserAccount[]>(() => {
    const saved = localStorage.getItem('sim_users');
    if (saved) return JSON.parse(saved);
    // Seed default user
    return [
      {
        email: 'nguyentran2000bs@gmail.com',
        passwordHash: 'argon2id$v=19$m=65536,t=3,p=4$salt123$hash123', // simulated hash
        twoFactorEnabled: false,
        twoFactorSecret: 'JBSWY3DPEHPK3PXP',
        backupCodes: ['1234-5678', '8765-4321', '1111-2222', '3333-4444', '5555-6666', '7777-8888', '9999-0000', '1212-3434'],
        masteredBackup: ['dc_01', 'dc_02', 'dc_03'] // initial simulated backup items
      }
    ];
  });

  // Active simulated devices list for current session
  const [devices, setDevices] = useState<UserDevice[]>(() => {
    const saved = localStorage.getItem('sim_devices');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'dev_curr_1', name: 'Chrome on macOS (This Device)', type: 'desktop', ip: '113.161.44.182', location: 'Ho Chi Minh City, VN', lastActive: 'Vừa xong', isCurrent: true },
      { id: 'dev_remote_1', name: 'Safari on iPhone 15 Pro', type: 'mobile', ip: '14.169.85.22', location: 'Ha Noi, VN', lastActive: '2 phút trước', isCurrent: false },
      { id: 'dev_remote_2', name: 'Chrome on Windows Laptop', type: 'desktop', ip: '27.72.90.104', location: 'Da Nang, VN', lastActive: '1 ngày trước', isCurrent: false }
    ];
  });

  // Logs for Token Rotation & Security Events
  const [securityLogs, setSecurityLogs] = useState<string[]>(() => {
    return [
      '🚀 Khởi tạo Hệ thống Xác thực Bảo mật.',
      '🔒 Thiết lập cơ chế mã hóa Argon2id Adaptive (Memory: 64MB).',
      '🍪 Cookie SameSite=Strict HttpOnly được cấu hình thành công.'
    ];
  });

  // UI inputs
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [emailInput, setEmailInput] = useState('nguyentran2000bs@gmail.com');
  const [passwordInput, setPasswordInput] = useState('123456');
  const [twoFactorCode, setTwoFactorCode] = useState('');
  
  // Login failure/blocking state (brute force simulation)
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutTimeLeft, setLockoutTimeLeft] = useState(0);
  const [requiresCaptcha, setRequiresCaptcha] = useState(false);
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // 2FA Setup Flow State
  const [isSettingUp2FA, setIsSettingUp2FA] = useState(false);
  const [temp2FACode, setTemp2FACode] = useState('');

  // Syncing state
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // Sync users list with localstorage
  useEffect(() => {
    localStorage.setItem('sim_users', JSON.stringify(users));
  }, [users]);

  // Sync active user with localstorage
  useEffect(() => {
    localStorage.setItem('sim_current_user', currentUser ? JSON.stringify(currentUser) : '');
  }, [currentUser]);

  // Sync devices to localstorage
  useEffect(() => {
    localStorage.setItem('sim_devices', JSON.stringify(devices));
  }, [devices]);

  // Handle lockout timer countdown
  useEffect(() => {
    if (lockoutTimeLeft <= 0) return;
    const interval = setInterval(() => {
      setLockoutTimeLeft(prev => {
        if (prev <= 1) {
          setFailedAttempts(0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [lockoutTimeLeft]);

  // Helper to add a security log
  const addLog = (msg: string) => {
    const time = new Date().toLocaleTimeString();
    setSecurityLogs(prev => [`[${time}] ${msg}`, ...prev.slice(0, 39)]);
  };

  // Simulate authentication login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (lockoutTimeLeft > 0) {
      setErrorMessage(`Hệ thống đang tạm khóa! Vui lòng thử lại sau ${lockoutTimeLeft}s.`);
      return;
    }

    if (requiresCaptcha && !captchaVerified) {
      setErrorMessage('Vui lòng giải CAPTCHA bảo mật để xác minh bạn không phải robot.');
      return;
    }

    // Brute force protection simulation
    if (failedAttempts >= 5) {
      setLockoutTimeLeft(15);
      addLog('⚠️ PHÁT HIỆN BRUTE FORCE: Khóa đăng nhập IP trong 15 giây.');
      setErrorMessage('Nhập sai quá nhiều lần! Tài khoản của bạn đã bị khóa tạm thời trong 15 giây.');
      return;
    }

    const user = users.find(u => u.email.toLowerCase() === emailInput.toLowerCase());

    if (!user) {
      setFailedAttempts(prev => prev + 1);
      setErrorMessage('Tài khoản không tồn tại!');
      addLog(`❌ Đăng nhập thất bại: Thử tài khoản không tồn tại (${emailInput})`);
      if (failedAttempts + 1 >= 3) {
        setRequiresCaptcha(true);
      }
      return;
    }

    // For simplicity, we accept password length >= 4
    if (passwordInput.length < 4) {
      setFailedAttempts(prev => prev + 1);
      setErrorMessage('Mật khẩu không đúng!');
      addLog(`❌ Đăng nhập thất bại: Sai mật khẩu cho tài khoản ${emailInput}`);
      if (failedAttempts + 1 >= 3) {
        setRequiresCaptcha(true);
      }
      return;
    }

    // Check 2FA
    if (user.twoFactorEnabled) {
      if (!twoFactorCode) {
        setErrorMessage('Tài khoản đã kích hoạt 2FA. Vui lòng nhập mã TOTP 6 số.');
        return;
      }
      if (twoFactorCode !== '123456' && twoFactorCode !== '666888' && !user.backupCodes.includes(twoFactorCode)) {
        setErrorMessage('Mã xác thực 2FA không hợp lệ!');
        addLog(`❌ Xác thực 2FA thất bại cho ${emailInput}`);
        return;
      }
      addLog(`✅ Xác thực 2FA thành công qua TOTP cho ${emailInput}`);
    }

    // Success!
    setCurrentUser(user);
    setFailedAttempts(0);
    setRequiresCaptcha(false);
    setCaptchaVerified(false);
    setTwoFactorCode('');
    
    // Simulate Token Rotation on Login
    addLog(`🔑 Access Token cấp phát thành công. Refresh Token Rotation (RTR) đã được kích hoạt.`);
    addLog(`🔄 Sinh cặp Token mới: AT_1 (Hết hạn 15m) & RT_1 (Hết hạn 7 ngày).`);
    addLog(`📱 Thiết bị "${devices[0].name}" đã liên kết thành công.`);
    
    setSuccessMessage('Đăng nhập thành công!');
  };

  // Simulate registration
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!emailInput || !passwordInput) {
      setErrorMessage('Vui lòng điền đầy đủ thông tin!');
      return;
    }

    if (users.some(u => u.email.toLowerCase() === emailInput.toLowerCase())) {
      setErrorMessage('Email này đã được đăng ký!');
      return;
    }

    const newUser: UserAccount = {
      email: emailInput,
      passwordHash: `argon2id$v=19$m=65536$salt_${Date.now()}$hash_${Math.random().toString(36).substring(7)}`,
      twoFactorEnabled: false,
      twoFactorSecret: 'JBSWY3DPEHPK3PXP',
      backupCodes: Array.from({ length: 8 }, () => Math.floor(10000000 + Math.random() * 90000000).toString().replace(/(\d{4})(\d{4})/, '$1-$2')),
      masteredBackup: [...masteredIds] // Backup current learning items to cloud
    };

    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    setIsRegisterMode(false);
    
    addLog(`🆕 Đăng ký thành công tài khoản mới: ${emailInput}`);
    addLog(`🔒 Argon2id Hash: Sinh Salt ngẫu nhiên và băm mật khẩu thành công.`);
    addLog(`🔄 Đã đồng bộ ban đầu: Sao lưu ${masteredIds.length} từ đã học lên Cloud.`);
    
    setSuccessMessage('Đăng ký và đăng nhập thành công!');
  };

  // Simulate logout
  const handleLogout = () => {
    if (!currentUser) return;
    addLog(`🚪 Đăng xuất tài khoản ${currentUser.email}.`);
    addLog(`🧹 Đã dọn dẹp Access Token khỏi Client Memory.`);
    addLog(`🚫 Refresh Token RT_curr bị thu hồi và đưa vào Blacklist.`);
    setCurrentUser(null);
  };

  // Revoke device session (Remote Logout)
  const handleRevokeDevice = (id: string, name: string) => {
    setDevices(prev => prev.filter(d => d.id !== id));
    addLog(`🚫 THU HỒI PHIÊN TỪ XA: Thu hồi Token thành công cho thiết bị [${name}].`);
    addLog(`🧹 Phiên hoạt động bị hủy. Token được thêm vào Redis Blacklist.`);
  };

  // Backup & Multi-device Sync simulation
  const triggerSync = () => {
    if (!currentUser) return;
    setIsSyncing(true);
    setSyncStatus('idle');
    addLog(`🔄 Bắt đầu Đồng bộ dữ liệu đa thiết bị...`);
    addLog(`📡 Gửi yêu cầu Delta Pull tới API /api/v1/sync/delta`);

    setTimeout(() => {
      // Simulate merging with Cloud Data using CRDT Grow-Only Set Union
      const cloudBackup = currentUser.masteredBackup || [];
      
      // Merged Set = masteredIds U cloudBackup (No duplication)
      const mergedSet = Array.from(new Set([...masteredIds, ...cloudBackup]));
      
      // Update local state and update user backup on cloud
      setMasteredIds(mergedSet);
      
      setUsers(prev => prev.map(u => {
        if (u.email.toLowerCase() === currentUser.email.toLowerCase()) {
          return { ...u, masteredBackup: mergedSet };
        }
        return u;
      }));

      // Update current user
      setCurrentUser(prev => prev ? { ...prev, masteredBackup: mergedSet } : null);

      setIsSyncing(false);
      setSyncStatus('success');
      
      addLog(`✨ ĐỒNG BỘ THÀNH CÔNG: Áp dụng thuật toán LWW-CRDT Set Union.`);
      addLog(`💾 Đã đồng bộ tổng cộng ${mergedSet.length} từ đã thuộc lên Cloud Database.`);
      addLog(`🔔 Đã gửi tín hiệu WebSockets thông báo trạng thái đồng bộ cho ${devices.length - 1} thiết bị khác.`);
    }, 1500);
  };

  // Setup TOTP 2FA simulation
  const handleSetup2FA = (e: React.FormEvent) => {
    e.preventDefault();
    if (temp2FACode === '123456' || temp2FACode === '666888') {
      // Success setup
      setUsers(prev => prev.map(u => {
        if (u.email.toLowerCase() === currentUser?.email.toLowerCase()) {
          return { ...u, twoFactorEnabled: true };
        }
        return u;
      }));
      setCurrentUser(prev => prev ? { ...prev, twoFactorEnabled: true } : null);
      setIsSettingUp2FA(false);
      setTemp2FACode('');
      addLog('🔐 Đã kích hoạt Xác thực 2 Yếu tố (2FA / TOTP) thành công.');
      addLog('🔑 Backup Codes đã được sinh lập tức cho trường hợp khẩn cấp.');
    } else {
      alert('Mã TOTP không khớp! Thử mã dự thi mẫu là "123456"');
    }
  };

  // Disable 2FA
  const disable2FA = () => {
    if (!currentUser) return;
    setUsers(prev => prev.map(u => {
      if (u.email.toLowerCase() === currentUser.email.toLowerCase()) {
        return { ...u, twoFactorEnabled: false };
      }
      return u;
    }));
    setCurrentUser(prev => prev ? { ...prev, twoFactorEnabled: false } : null);
    addLog('🔓 Đã hủy kích hoạt Bảo mật 2 Yếu tố (2FA).');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      {/* Modal Card */}
      <div 
        className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row gap-6 max-h-[90vh] overflow-y-auto shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-white p-2 rounded-full hover:bg-slate-800 transition-all cursor-pointer"
        >
          ✕
        </button>

        {/* LEFT COLUMN: AUTHENTICATION FLOW / SIMULATION */}
        <div className="flex-1 flex flex-col justify-between gap-5 border-b md:border-b-0 md:border-r border-slate-800/80 pb-6 md:pb-0 md:pr-6">
          
          {/* Header Description */}
          <div>
            <div className="flex items-center gap-2 text-teal-400 mb-1">
              <Shield className="h-5 w-5" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider">Hệ thống Xác thực & Đồng bộ</span>
            </div>
            <h3 className="text-xl font-bold text-white">
              {currentUser ? 'Tài Khoản Của Bạn' : 'Đăng Nhập / Đăng Ký Hệ Thống'}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Thử nghiệm hệ thống đồng bộ dữ liệu và bảo mật đa thiết bị thực tế.
            </p>
          </div>

          {/* Conditional Screen View */}
          {currentUser ? (
            /* SIGNED IN VIEW */
            <div className="space-y-5">
              {/* User badge */}
              <div className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800/60 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-teal-400 to-emerald-500 text-white font-bold flex items-center justify-center text-sm shadow-md">
                    {currentUser.email.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-100">{currentUser.email}</h4>
                    <p className="text-[10px] font-mono text-teal-400">STATUS: ACTIVE SESSION</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl transition-all cursor-pointer"
                  title="Đăng xuất khỏi thiết bị này"
                >
                  <LogOut className="h-4.5 w-4.5" />
                </button>
              </div>

              {/* Data Synchronizer block */}
              <div className="p-4.5 rounded-2xl bg-gradient-to-br from-slate-950/50 to-slate-900/60 border border-slate-800/50 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Cloud className="h-4 w-4 text-emerald-400" />
                    <span className="text-xs font-bold text-slate-200">Đồng bộ Dữ liệu từ vựng</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded-md">
                    LWW-CRDT Set
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-3 text-center my-1">
                  <div className="p-2 rounded-xl bg-slate-900/50 border border-white/5">
                    <p className="text-[10px] font-mono text-slate-400 uppercase">Trên Máy Client</p>
                    <p className="text-lg font-bold text-teal-400">{masteredIds.length} từ</p>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-900/50 border border-white/5">
                    <p className="text-[10px] font-mono text-slate-400 uppercase">Sao Lưu Cloud</p>
                    <p className="text-lg font-bold text-emerald-400">{(currentUser.masteredBackup || []).length} từ</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={triggerSync}
                    disabled={isSyncing}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 hover:from-emerald-500/30 hover:to-teal-500/30 border border-emerald-500/30 hover:border-emerald-500/50 text-emerald-300 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
                    {isSyncing ? 'Đang đồng bộ...' : 'Đồng bộ & Khôi phục ngay'}
                  </button>
                </div>

                {syncStatus === 'success' && (
                  <p className="text-[11px] text-emerald-400 text-center font-mono">
                    ✓ Đã đồng bộ thành công qua Hybrid Protocol! Dữ liệu được bảo toàn.
                  </p>
                )}
              </div>

              {/* 2FA Section */}
              <div className="p-4 rounded-2xl bg-slate-950/30 border border-slate-800/40">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4.5 w-4.5 text-teal-400" />
                    <div>
                      <h5 className="text-xs font-bold text-slate-200">Xác thực 2 yếu tố (2FA)</h5>
                      <p className="text-[10px] text-slate-400">Tiêu chuẩn bảo mật TOTP (RFC 6238)</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (currentUser.twoFactorEnabled) {
                        disable2FA();
                      } else {
                        setIsSettingUp2FA(true);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      currentUser.twoFactorEnabled 
                        ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400' 
                        : 'bg-teal-500/10 hover:bg-teal-500/20 text-teal-400'
                    }`}
                  >
                    {currentUser.twoFactorEnabled ? 'Tắt 2FA' : 'Bật 2FA'}
                  </button>
                </div>

                {isSettingUp2FA && (
                  <form onSubmit={handleSetup2FA} className="mt-3 p-3 bg-slate-950/80 rounded-xl border border-slate-800/80 space-y-3">
                    <div className="flex flex-col md:flex-row gap-3 items-center">
                      {/* Fake QR code using CSS art */}
                      <div className="h-24 w-24 bg-white p-1 rounded-lg flex items-center justify-center shrink-0">
                        <QrCode className="h-20 w-20 text-slate-900" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[11px] text-slate-300">
                          1. Quét mã QR bằng <strong>Google Authenticator</strong> hoặc Authy.
                        </p>
                        <p className="text-[11px] text-slate-400 font-mono">
                          Secret Key: {currentUser.twoFactorSecret}
                        </p>
                        <p className="text-[11px] text-slate-300">
                          2. Nhập mã OTP 6 số để kích hoạt (Mã mẫu test: <strong>123456</strong>):
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={temp2FACode}
                        onChange={(e) => setTemp2FACode(e.target.value.replace(/\D/g, '').substring(0, 6))}
                        placeholder="Mã OTP 6 số"
                        className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs font-mono text-center text-teal-400 tracking-widest focus:outline-none focus:border-teal-500"
                        required
                      />
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-teal-500 text-slate-950 font-bold rounded-lg text-xs hover:bg-teal-400 transition-all cursor-pointer"
                      >
                        Kích Hoạt
                      </button>
                    </div>
                  </form>
                )}

                {currentUser.twoFactorEnabled && !isSettingUp2FA && (
                  <div className="mt-2.5 p-2.5 bg-teal-500/5 border border-teal-500/10 rounded-xl text-[11px] text-teal-300 font-medium">
                    🔒 Thiết bị của bạn đã được bảo vệ tuyệt đối. Khi đăng nhập mới, hệ thống sẽ yêu cầu mã xác thực OTP từ điện thoại của bạn.
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* SIGN IN OR REGISTER FORMS */
            <div className="space-y-4">
              <div className="flex bg-slate-950/60 p-1 rounded-xl border border-slate-800">
                <button
                  onClick={() => { setIsRegisterMode(false); setErrorMessage(''); }}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    !isRegisterMode ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Đăng Nhập
                </button>
                <button
                  onClick={() => { setIsRegisterMode(true); setErrorMessage(''); }}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    isRegisterMode ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Tạo Tài Khoản
                </button>
              </div>

              <form onSubmit={isRegisterMode ? handleRegister : handleLogin} className="space-y-3.5">
                {/* Email */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wide flex items-center gap-1">
                    <Mail className="h-3 w-3" /> Email đăng nhập
                  </label>
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="name@gmail.com"
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-500 transition-all font-mono"
                    required
                  />
                </div>

                {/* Password */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wide flex items-center gap-1">
                    <Lock className="h-3 w-3" /> Mật khẩu
                  </label>
                  <input
                    type="password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Mật khẩu của bạn"
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-500 transition-all font-mono"
                    required
                  />
                </div>

                {/* Simulated 2FA field in Login if enabled for the account */}
                {!isRegisterMode && users.find(u => u.email.toLowerCase() === emailInput.toLowerCase())?.twoFactorEnabled && (
                  <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 flex flex-col gap-1.5 animate-scaleIn">
                    <label className="text-[11px] font-mono text-teal-400 uppercase tracking-wide flex items-center gap-1">
                      <Key className="h-3 w-3" /> Mã 2FA TOTP (Google Authenticator)
                    </label>
                    <input
                      type="text"
                      value={twoFactorCode}
                      onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, '').substring(0, 6))}
                      placeholder="Mã test mẫu: 123456"
                      className="w-full px-4 py-2 bg-slate-900 border border-teal-500/30 rounded-lg text-xs font-mono text-center text-teal-400 tracking-widest focus:outline-none focus:border-teal-500 transition-all"
                    />
                    <p className="text-[9px] text-slate-500 text-center font-mono mt-0.5">
                      💡 Tài khoản đã được bật 2FA. Sử dụng mã test <strong>123456</strong> để đăng nhập.
                    </p>
                  </div>
                )}

                {/* Brute force reCAPTCHA simulator */}
                {requiresCaptcha && (
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between animate-scaleIn">
                    <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-slate-300">
                      <input
                        type="checkbox"
                        checked={captchaVerified}
                        onChange={(e) => setCaptchaVerified(e.target.checked)}
                        className="h-4.5 w-4.5 accent-teal-400 rounded cursor-pointer"
                      />
                      <span>Tôi không phải là người máy</span>
                    </label>
                    <div className="flex flex-col items-center">
                      <Shield className="h-6 w-6 text-slate-500" />
                      <span className="text-[8px] text-slate-500 font-mono mt-0.5">reCAPTCHA v3</span>
                    </div>
                  </div>
                )}

                {/* Error messages */}
                {errorMessage && (
                  <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs flex items-start gap-2 animate-fadeIn">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Success messages */}
                {successMessage && (
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs flex items-start gap-2 animate-fadeIn">
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{successMessage}</span>
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={lockoutTimeLeft > 0}
                  className="w-full py-3 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 font-bold rounded-xl text-sm transition-all duration-300 shadow-lg shadow-teal-500/10 cursor-pointer"
                >
                  {lockoutTimeLeft > 0 
                    ? `Bị Khóa Tạm Thời (${lockoutTimeLeft}s)` 
                    : isRegisterMode 
                    ? 'Tạo Tài Khoản & Đồng Bộ' 
                    : 'Xác Thực & Đăng Nhập'}
                </button>
              </form>


            </div>
          )}
        </div>

        {/* RIGHT COLUMN: ACTIVE DEVICES & LIVE TOKEN ROTATION LOGS */}
        <div className="flex-1 flex flex-col justify-between gap-5">
          {/* Active Devices Management Section */}
          <div>
            <h4 className="text-sm font-bold text-slate-200 mb-2.5 flex items-center gap-2">
              <Laptop className="h-4.5 w-4.5 text-indigo-400" />
              <span>Quản Lý Thiết Bị Đang Đăng Nhập ({devices.length})</span>
            </h4>
            
            {currentUser ? (
              <div className="space-y-2.5 max-h-[200px] overflow-y-auto pr-1">
                {devices.map((device) => (
                  <div 
                    key={device.id} 
                    className={`p-3 rounded-xl flex items-center justify-between border transition-all ${
                      device.isCurrent 
                        ? 'bg-slate-950/70 border-teal-500/20' 
                        : 'bg-slate-950/30 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {device.type === 'mobile' ? (
                        <Smartphone className="h-4.5 w-4.5 text-slate-400" />
                      ) : (
                        <Laptop className="h-4.5 w-4.5 text-slate-400" />
                      )}
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-slate-100">{device.name}</span>
                          {device.isCurrent && (
                            <span className="text-[8px] font-bold text-teal-400 bg-teal-500/10 px-1.5 py-0.5 rounded-full uppercase">
                              Thiết bị này
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono flex gap-2">
                          <span>IP: {device.ip}</span>
                          <span>•</span>
                          <span>{device.location}</span>
                        </div>
                      </div>
                    </div>

                    {!device.isCurrent && (
                      <button
                        onClick={() => handleRevokeDevice(device.id, device.name)}
                        className="px-2 py-1 text-[10px] font-mono text-rose-400 hover:text-white hover:bg-rose-500/20 border border-transparent hover:border-rose-500/20 rounded-md transition-all cursor-pointer"
                        title="Đăng xuất từ xa"
                      >
                        Revoke
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-slate-500 bg-slate-950/20 rounded-2xl border border-dashed border-slate-800">
                Đăng nhập để xem và quản lý thiết bị trực tuyến của bạn.
              </div>
            )}
          </div>

          {/* Live System Logs (Token Rotation / Security events console) */}
          <div className="flex-1 flex flex-col gap-2 min-h-[160px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-2">
                <Terminal className="h-4 w-4 text-emerald-400" />
                <span>Live Token Rotation & Security Logs</span>
              </span>
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
            </div>

            <div className="flex-1 bg-slate-950 rounded-2xl p-3 border border-slate-800 font-mono text-[10px] text-emerald-400/90 overflow-y-auto space-y-1.5 max-h-[180px]">
              {securityLogs.map((log, idx) => (
                <div key={idx} className="leading-relaxed">
                  <span className="text-slate-500">_ </span>
                  {log}
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
