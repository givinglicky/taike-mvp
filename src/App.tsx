import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, 
  Users, 
  Compass, 
  User, 
  Plus, 
  Search, 
  Image as ImageIcon, 
  Smile, 
  MoreHorizontal, 
  ChevronLeft, 
  UserPlus, 
  Tag, 
  ScanLine, 
  MapPin, 
  Map as MapIcon, 
  Globe, 
  Camera, 
  Heart, 
  MessageCircle, 
  Settings, 
  QrCode, 
  ChevronRight, 
  Zap, 
  Bell, 
  X, 
  ZapOff, 
  Languages, 
  Box, 
  Video, 
  Mic, 
  CreditCard, 
  PhoneOff, 
  RefreshCw, 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Message {
  id: number;
  sender: string;
  content: string;
  type: 'text' | 'image';
  timestamp: string;
}

const CURRENT_USER = "Me";
const OTHER_USER = "小美";

const CONTACTS = [
  { id: 1, name: "阿明", avatar: "https://picsum.photos/seed/aming/100/100", initial: "A" },
  { id: 2, name: "阿志", avatar: "https://picsum.photos/seed/azhi/100/100", initial: "A" },
  { id: 3, name: "Betty", avatar: "https://picsum.photos/seed/betty/100/100", initial: "B" },
  { id: 4, name: "Chris", avatar: "https://picsum.photos/seed/chris/100/100", initial: "C" },
  { id: 5, name: "David", avatar: "https://picsum.photos/seed/david/100/100", initial: "D" },
  { id: 6, name: "小美", avatar: "https://picsum.photos/seed/xiaomei/100/100", initial: "X" },
  { id: 7, name: "張三", avatar: "https://picsum.photos/seed/zhangsan/100/100", initial: "Z" },
];

const NEW_FRIENDS_REQUESTS = [
  { id: 1, name: "小王", avatar: "https://picsum.photos/seed/user5/100/100", message: "我是小王，在聚會上見過", status: "pending" },
  { id: 2, name: "李雷", avatar: "https://picsum.photos/seed/user6/100/100", message: "你好，想加你為好友", status: "accepted" },
];

const FAMILY_MEMBERS = [
  { 
    id: 1, 
    name: "爸爸", 
    relation: "父親", 
    status: "在線", 
    activity: "正在公司開會", 
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix",
    x: 25, 
    y: 30 
  },
  { 
    id: 2, 
    name: "媽媽", 
    relation: "母親", 
    status: "在線", 
    activity: "正在超市購物", 
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka",
    x: 65, 
    y: 25 
  },
  { 
    id: 3, 
    name: "兒子", 
    relation: "長子", 
    status: "在線", 
    activity: "正在學校上課", 
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Lucky",
    x: 45, 
    y: 55 
  },
  { 
    id: 4, 
    name: "女兒", 
    relation: "長女", 
    status: "在線", 
    activity: "正在鋼琴課", 
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Mimi",
    x: 75, 
    y: 65 
  },
  { 
    id: 5, 
    name: "好友 阿明", 
    relation: "好友", 
    status: "在線", 
    activity: "正在慢跑", 
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Aming",
    x: 20, 
    y: 70 
  },
];

const FAMILY_NOTIFICATIONS = [
  { id: 1, title: "安全提醒", content: "兒子 已到達 學校", time: "10分鐘前", type: "location" },
  { id: 2, title: "動態更新", content: "媽媽 正在 超市購物", time: "25分鐘前", type: "activity" },
  { id: 3, title: "低電量提醒", content: "爸爸 的手機電量低於 20%", time: "1小時前", type: "battery" },
];

const MOCK_PHONE_CONTACTS = [
  { id: 1, name: "陳小明", phone: "0912-345-678", avatar: "https://picsum.photos/seed/p1/100/100", isTaiKeUser: true, isAdded: false },
  { id: 2, name: "林美玲", phone: "0923-456-789", avatar: "https://picsum.photos/seed/p2/100/100", isTaiKeUser: true, isAdded: true },
  { id: 3, name: "王大同", phone: "0934-567-890", avatar: "https://picsum.photos/seed/p3/100/100", isTaiKeUser: false, isAdded: false },
  { id: 4, name: "張麗華", phone: "0945-678-901", avatar: "https://picsum.photos/seed/p4/100/100", isTaiKeUser: true, isAdded: false },
  { id: 5, name: "李國華", phone: "0956-789-012", avatar: "https://picsum.photos/seed/p5/100/100", isTaiKeUser: false, isAdded: false },
];

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [activeTab, setActiveTab] = useState<'chat' | 'contacts' | 'discover' | 'me'>('chat');
  const [isChatting, setIsChatting] = useState(false);
  const [activeChat, setActiveChat] = useState<{ name: string, avatar: string } | null>(null);
  const [isNewFriendsOpen, setIsNewFriendsOpen] = useState(false);
  const [isAddFriendsOpen, setIsAddFriendsOpen] = useState(false);
  const [selectedFamilyMember, setSelectedFamilyMember] = useState<typeof FAMILY_MEMBERS[0] | null>(null);
  const [isFamilyNotificationsOpen, setIsFamilyNotificationsOpen] = useState(false);
  const [isMapStyleOpen, setIsMapStyleOpen] = useState(false);
  const [mapStyle, setMapStyle] = useState<'default' | 'satellite' | 'terrain'>('default');
  const [isScanOpen, setIsScanOpen] = useState(false);
  const [isContactsPlusMenuOpen, setIsContactsPlusMenuOpen] = useState(false);
  const [isChatPlusMenuOpen, setIsChatPlusMenuOpen] = useState(false);
  const [chatPlusMenuPage, setChatPlusMenuPage] = useState(0);
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  const [emojiPickerTab, setEmojiPickerTab] = useState<'emoji' | 'sticker'>('emoji');
  const [chatSearchQuery, setChatSearchQuery] = useState("");
  const [contactsSearchQuery, setContactsSearchQuery] = useState("");
  const [isSecondFloorOpen, setIsSecondFloorOpen] = useState(false);
  const [isCalling, setIsCalling] = useState(false);
  const [callType, setCallType] = useState<'voice' | 'video'>('voice');
  const [isCameraWindowOpen, setIsCameraWindowOpen] = useState(false);
  const [isMobileContactsOpen, setIsMobileContactsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activeSettingsSubScreen, setActiveSettingsSubScreen] = useState<string | null>(null);
  const [isProfileDetailOpen, setIsProfileDetailOpen] = useState(false);
  const [userName, setUserName] = useState("張小明");
  const [userAvatar, setUserAvatar] = useState("https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?auto=format&fit=crop&w=200&h=200&q=80");
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState("");
  const [mobileContacts, setMobileContacts] = useState(MOCK_PHONE_CONTACTS);
  const [friendRequests, setFriendRequests] = useState(NEW_FRIENDS_REQUESTS);
  const [pullDistance, setPullDistance] = useState(0);
  const [scanType, setScanType] = useState<'qr' | 'translate' | 'item'>('qr');
  const [isFlashOn, setIsFlashOn] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const contactsScrollRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const profileAvatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Fetch initial messages
    fetch('/api/messages')
      .then(res => res.json())
      .then(data => setMessages(data));

    // Setup WebSocket
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const socket = new WebSocket(`${protocol}//${window.location.host}`);

    socket.onmessage = (event) => {
      const newMessage = JSON.parse(event.data);
      setMessages(prev => [...prev, newMessage]);
    };

    setWs(socket);

    return () => socket.close();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = (content: string, type: 'text' | 'image' = 'text') => {
    if (!content.trim() || !ws) return;

    const messageData = {
      sender: CURRENT_USER,
      content,
      type
    };

    ws.send(JSON.stringify(messageData));
    if (type === 'text') setInputValue("");
  };

  useEffect(() => {
    if (isScanOpen || isCameraWindowOpen || (isCalling && callType === 'video')) {
      const startCamera = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: isScanOpen ? 'environment' : 'user' } 
          });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (err) {
          console.error("Error accessing camera:", err);
        }
      };
      startCamera();
    } else {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
    }
  }, [isScanOpen, isCameraWindowOpen, isCalling, callType]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        sendMessage(reader.result as string, 'image');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProfileAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUserAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const renderChatList = () => (
    <div className="flex flex-col h-full bg-white">
      <header className="px-4 py-3 flex justify-between items-center border-b border-gray-100 bg-gray-50/50 sticky top-0 z-10">
        <h1 className="text-lg font-semibold text-gray-800">台客</h1>
      </header>

      <div className="flex-1 overflow-y-auto">
        {/* Search Bar */}
        <div className="p-2 bg-gray-100/50">
          <div className="bg-white rounded-md flex items-center px-3 py-1.5 text-gray-400 focus-within:text-gray-600 transition-colors">
            <Search size={16} className="mr-2" />
            <input 
              type="text"
              placeholder="搜尋"
              value={chatSearchQuery}
              onChange={(e) => setChatSearchQuery(e.target.value)}
              className="bg-transparent border-none p-0 text-sm w-full focus:ring-0 text-gray-800 placeholder-gray-400"
            />
          </div>
        </div>

        <div 
          onClick={() => {
            setActiveChat({ name: OTHER_USER, avatar: "https://picsum.photos/seed/xiaomei/100/100" });
            setIsChatting(true);
          }}
          className={`flex items-center p-4 hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-50 ${chatSearchQuery && !OTHER_USER.toLowerCase().includes(chatSearchQuery.toLowerCase()) ? 'hidden' : ''}`}
        >
          <div className="relative">
            <img 
              src="https://picsum.photos/seed/xiaomei/100/100" 
              alt="Avatar" 
              className="w-12 h-12 rounded-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white flex items-center justify-center">
              <span className="text-[10px] text-white font-bold">2</span>
            </div>
          </div>
          <div className="ml-3 flex-1">
            <div className="flex justify-between items-center">
              <span className="font-medium text-gray-900">{OTHER_USER}</span>
              <span className="text-xs text-gray-400">18:30</span>
            </div>
            <p className="text-sm text-gray-500 truncate mt-0.5">
              {messages.length > 0 ? (messages[messages.length - 1].type === 'image' ? '[圖片]' : messages[messages.length - 1].content) : "晚上一起吃飯嗎？"}
            </p>
          </div>
        </div>
        
        {/* Mock other chats */}
        {[1, 2, 3, 4, 5].filter(i => `好友 ${i}`.toLowerCase().includes(chatSearchQuery.toLowerCase())).map(i => (
          <div 
            key={i} 
            onClick={() => {
              setActiveChat({ 
                name: `好友 ${i}`, 
                avatar: `https://picsum.photos/seed/user${i}/100/100` 
              });
              setIsChatting(true);
            }}
            className="flex items-center p-4 hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-50"
          >
            <img 
              src={`https://picsum.photos/seed/user${i}/100/100`} 
              alt="Avatar" 
              className="w-12 h-12 rounded-full object-cover grayscale opacity-60"
              referrerPolicy="no-referrer"
            />
            <div className="ml-3 flex-1">
              <div className="flex justify-between items-center">
                <span className="font-medium text-gray-900">好友 {i}</span>
                <span className="text-xs text-gray-400">昨天</span>
              </div>
              <p className="text-sm text-gray-500 truncate mt-0.5">這是一條模擬的消息內容...</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Message Bar */}
      <div className="p-2 bg-white border-t border-gray-100 flex items-center gap-2 sticky bottom-0 z-10">
        <div className="flex-1 bg-gray-100 rounded-full flex items-center px-3 py-1.5 focus-within:bg-gray-200 transition-colors">
          <MessageSquare size={16} className="text-gray-400 mr-2" />
          <input 
            type="text"
            placeholder={`快速發送給 ${activeChat?.name || OTHER_USER}...`}
            className="bg-transparent border-none p-0 text-sm w-full focus:ring-0 text-gray-800 placeholder-gray-400"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                const val = (e.target as HTMLInputElement).value;
                if (val.trim()) {
                  sendMessage(val);
                  (e.target as HTMLInputElement).value = "";
                  setIsChatting(true);
                }
              }
            }}
          />
        </div>
      </div>
    </div>
  );

  const renderSecondFloor = () => (
    <motion.div 
      initial={{ y: '-100%' }}
      animate={{ y: 0 }}
      exit={{ y: '-100%' }}
      className="absolute inset-0 z-[60] bg-[#f0f4ff] flex flex-col"
    >
      {/* FamilyLink Header */}
      <header className="px-4 py-4 flex justify-between items-center bg-white shadow-sm relative z-[70]">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsSecondFloorOpen(false)}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-[#5d5fef]"
          >
            <ChevronLeft size={24} />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#5d5fef] rounded-xl flex items-center justify-center text-white shadow-lg shadow-[#5d5fef]/20">
              <MapPin size={24} fill="currentColor" />
            </div>
            <h1 className="text-2xl font-bold text-[#3a3b7b]">FamilyLink</h1>
          </div>
        </div>
        <div className="flex items-center gap-4 text-[#5d5fef]">
          <div className="relative">
            <button 
              onClick={() => {
                setIsFamilyNotificationsOpen(!isFamilyNotificationsOpen);
                setIsMapStyleOpen(false);
              }}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors relative"
            >
              <Bell size={24} />
              <div className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></div>
            </button>
            <AnimatePresence>
              {isFamilyNotificationsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-[80]"
                >
                  <div className="px-4 py-2 border-b border-gray-50 flex justify-between items-center">
                    <span className="font-bold text-gray-800">通知訊息</span>
                    <button onClick={() => setIsFamilyNotificationsOpen(false)} className="text-gray-400 hover:text-gray-600">
                      <X size={16} />
                    </button>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {FAMILY_NOTIFICATIONS.map(notif => (
                      <div key={notif.id} className="px-4 py-3 hover:bg-gray-50 border-b border-gray-50 last:border-none cursor-pointer">
                        <div className="flex justify-between items-start mb-1">
                          <span className="text-xs font-bold text-[#5d5fef]">{notif.title}</span>
                          <span className="text-[10px] text-gray-400">{notif.time}</span>
                        </div>
                        <p className="text-xs text-gray-600 leading-relaxed">{notif.content}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="relative">
            <button 
              onClick={() => {
                setIsMapStyleOpen(!isMapStyleOpen);
                setIsFamilyNotificationsOpen(false);
              }}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <Settings size={24} />
            </button>
            <AnimatePresence>
              {isMapStyleOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-[80]"
                >
                  <div className="px-4 py-2 border-b border-gray-50">
                    <span className="font-bold text-gray-800">切換地圖模式</span>
                  </div>
                  <div className="p-2 space-y-1">
                    {[
                      { id: 'default', label: '標準地圖', icon: MapIcon },
                      { id: 'satellite', label: '衛星地圖', icon: Globe },
                      { id: 'terrain', label: '地形圖', icon: Compass },
                    ].map(style => (
                      <button
                        key={style.id}
                        onClick={() => {
                          setMapStyle(style.id as any);
                          setIsMapStyleOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl transition-colors ${
                          mapStyle === style.id ? 'bg-[#f0f4ff] text-[#5d5fef]' : 'hover:bg-gray-50 text-gray-600'
                        }`}
                      >
                        <style.icon size={18} />
                        <span className="text-sm font-medium">{style.label}</span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Map Content */}
      <div className="flex-1 relative overflow-hidden p-4">
        <div className={`w-full h-full rounded-[40px] shadow-inner relative overflow-hidden border border-gray-100 transition-colors duration-500 ${
          mapStyle === 'satellite' ? 'bg-[#1a1a1a]' : mapStyle === 'terrain' ? 'bg-[#f5f5f0]' : 'bg-white'
        }`}>
          {/* Stylized Map Grid */}
          <div className={`absolute inset-0 pointer-events-none transition-opacity duration-500 ${mapStyle === 'default' ? 'opacity-5' : 'opacity-20'}`}>
            {mapStyle === 'default' && (
              <>
                <div className="absolute top-1/4 left-0 right-0 h-px bg-gray-400"></div>
                <div className="absolute top-2/4 left-0 right-0 h-px bg-gray-400"></div>
                <div className="absolute top-3/4 left-0 right-0 h-px bg-gray-400"></div>
                <div className="absolute left-1/4 top-0 bottom-0 w-px bg-gray-400"></div>
                <div className="absolute left-2/4 top-0 bottom-0 w-px bg-gray-400"></div>
                <div className="absolute left-3/4 top-0 bottom-0 w-px bg-gray-400"></div>
              </>
            )}
            {mapStyle === 'satellite' && (
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-30"></div>
            )}
            {mapStyle === 'terrain' && (
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/topography.png')] opacity-30"></div>
            )}
          </div>

          {/* Family Members on Map */}
          {FAMILY_MEMBERS.map((member) => (
            <motion.div
              key={member.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1 * member.id }}
              className="absolute cursor-pointer group"
              style={{ left: `${member.x}%`, top: `${member.y}%`, transform: 'translate(-50%, -50%)' }}
              onClick={() => setSelectedFamilyMember(member)}
            >
              <div className="relative">
                {/* Activity Tooltip on Hover */}
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-[#5d5fef] text-white text-[10px] px-3 py-1.5 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-30 pointer-events-none">
                  {member.activity}
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#5d5fef] rotate-45"></div>
                </div>

                {/* Avatar Circle */}
                <div className="w-16 h-16 rounded-full border-4 border-white shadow-lg overflow-hidden bg-white">
                  <img src={member.avatar} alt={member.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                {/* Status Dot */}
                <div className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
                {/* Pointer Arrow */}
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white rotate-45 shadow-sm"></div>
              </div>
              {/* Name Tag */}
              <div className="mt-4 bg-white px-4 py-1.5 rounded-full shadow-md text-sm font-bold text-gray-700 whitespace-nowrap text-center">
                {member.name}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Detail Popup */}
        <AnimatePresence>
          {selectedFamilyMember && (
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="absolute inset-x-4 bottom-4 z-20"
            >
              <div className="bg-white rounded-[32px] p-6 shadow-2xl border border-gray-100 relative">
                <button 
                  onClick={() => setSelectedFamilyMember(null)}
                  className="absolute top-6 right-6 text-gray-300 hover:text-gray-500 transition-colors"
                >
                  <X size={24} />
                </button>

                <div className="flex items-center gap-4 mb-6">
                  <div className="w-20 h-20 rounded-2xl border-4 border-[#f0f4ff] overflow-hidden bg-[#f0f4ff]">
                    <img src={selectedFamilyMember.avatar} alt={selectedFamilyMember.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800">{selectedFamilyMember.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm text-gray-500">{selectedFamilyMember.relation} · {selectedFamilyMember.status}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-[#f8faff] rounded-2xl p-4 mb-6 border border-[#f0f4ff]">
                  <p className="text-xs font-bold text-[#5d5fef] uppercase tracking-wider mb-2">目前位置與動態</p>
                  <p className="text-lg font-medium text-gray-700">{selectedFamilyMember.activity}</p>
                </div>

                <div className="flex gap-3">
                  <button 
                    onClick={() => {
                      setIsChatting(true);
                      setIsSecondFloorOpen(false);
                      setSelectedFamilyMember(null);
                    }}
                    className="flex-1 bg-[#5d5fef] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-[#5d5fef]/20 active:scale-95 transition-transform"
                  >
                    <MessageCircle size={20} fill="currentColor" />
                    發送訊息
                  </button>
                  <button className="w-16 h-16 bg-white border border-gray-100 rounded-2xl flex items-center justify-center text-gray-400 hover:text-red-500 transition-colors shadow-sm active:scale-95 transition-transform">
                    <Heart size={24} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </motion.div>
  );

  const renderContacts = () => {
    const groupedContacts = CONTACTS.reduce((acc, contact) => {
      if (!acc[contact.initial]) acc[contact.initial] = [];
      acc[contact.initial].push(contact);
      return acc;
    }, {} as Record<string, typeof CONTACTS>);

    const initials = Object.keys(groupedContacts).sort();
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#".split("");

    const scrollToInitial = (initial: string) => {
      const element = document.getElementById(`contact-group-${initial}`);
      if (element && contactsScrollRef.current) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    return (
      <div className="flex flex-col h-full bg-white relative overflow-hidden">
        {/* Pull Down Indicator */}
        <div 
          className="absolute top-0 left-0 right-0 flex flex-col items-center justify-center text-gray-400 pointer-events-none transition-opacity"
          style={{ 
            height: Math.max(0, pullDistance),
            opacity: pullDistance > 20 ? 1 : 0,
            transform: `translateY(${-Math.max(0, pullDistance) / 2}px)`
          }}
        >
          <div className="flex flex-col items-center gap-2">
            <motion.div
              animate={{ rotate: pullDistance > 120 ? 180 : 0 }}
              transition={{ type: 'spring', damping: 20 }}
            >
              <ChevronLeft size={20} className="-rotate-90" />
            </motion.div>
            <span className="text-xs font-medium">
              {pullDistance > 120 ? '放開進入二樓' : '下拉探索驚喜'}
            </span>
          </div>
        </div>

        <motion.div 
          className="flex flex-col h-full bg-white"
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={0.6}
          onDrag={(_, info) => {
            if (info.offset.y > 0) {
              setPullDistance(info.offset.y);
            }
          }}
          onDragEnd={(_, info) => {
            if (info.offset.y > 120) {
              setIsSecondFloorOpen(true);
            }
            setPullDistance(0);
          }}
          style={{ y: pullDistance }}
        >
          <header className="px-4 py-3 flex justify-between items-center border-b border-gray-100 bg-gray-50/50 sticky top-0 z-10">
            <h1 className="text-lg font-semibold text-gray-800">通訊錄</h1>
            <div className="relative">
              <UserPlus 
                size={20} 
                className="text-gray-600 cursor-pointer" 
                onClick={() => setIsContactsPlusMenuOpen(!isContactsPlusMenuOpen)}
              />
              <AnimatePresence>
                {isContactsPlusMenuOpen && (
                  <>
                    <div 
                      className="absolute inset-0 z-40" 
                      onClick={() => setIsContactsPlusMenuOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9, y: -10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: -10 }}
                      className="absolute right-0 mt-2 w-40 bg-[#4c4c4c] rounded-md shadow-xl z-50 py-1"
                    >
                      {[
                        { icon: UserPlus, label: '朋友' },
                      ].map((item, idx) => (
                        <div 
                          key={idx}
                          onClick={() => setIsContactsPlusMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-3 hover:bg-white/10 cursor-pointer transition-colors border-b border-white/5 last:border-none"
                        >
                          <item.icon size={18} className="text-white" />
                          <span className="text-white text-sm font-medium">{item.label}</span>
                        </div>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto" ref={contactsScrollRef}>
            {/* Search Bar */}
            <div className="p-2 bg-gray-100/50">
              <div className="bg-white rounded-md flex items-center px-3 py-1.5 text-gray-400 focus-within:text-gray-600 transition-colors">
                <Search size={16} className="mr-2" />
                <input 
                  type="text"
                  placeholder="搜尋"
                  value={contactsSearchQuery}
                  onChange={(e) => setContactsSearchQuery(e.target.value)}
                  className="bg-transparent border-none p-0 text-sm w-full focus:ring-0 text-gray-800 placeholder-gray-400"
                />
              </div>
            </div>

            {/* Functional Entries */}
            {!contactsSearchQuery && (
              <div className="bg-white">
                <div 
                  onClick={() => setIsNewFriendsOpen(true)}
                  className="flex items-center p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50"
                >
                  <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center text-white">
                    <UserPlus size={24} />
                  </div>
                  <span className="ml-3 font-medium text-gray-800">新的朋友</span>
                </div>
              </div>
            )}

            {/* Contact List */}
            {initials.map(initial => {
              const filteredContacts = groupedContacts[initial].filter(c => c.name.toLowerCase().includes(contactsSearchQuery.toLowerCase()));
              if (filteredContacts.length === 0) return null;

              return (
                <div key={initial} id={`contact-group-${initial}`}>
                  <div className="bg-gray-100 px-4 py-1 text-xs font-medium text-gray-500 uppercase">
                    {initial}
                  </div>
                  {filteredContacts.map(contact => (
                    <div 
                      key={contact.id} 
                      className="flex items-center p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50"
                      onClick={() => {
                        setActiveChat({ name: contact.name, avatar: contact.avatar });
                        setIsChatting(true);
                      }}
                    >
                      <img 
                        src={contact.avatar} 
                        alt={contact.name} 
                        className="w-10 h-10 rounded-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <span className="ml-3 font-medium text-gray-800">{contact.name}</span>
                    </div>
                  ))}
                </div>
              );
            })}
            
            <div className="py-6 text-center text-gray-400 text-sm">
              {CONTACTS.filter(c => c.name.toLowerCase().includes(contactsSearchQuery.toLowerCase())).length} 位聯絡人
            </div>
          </div>

          {/* Alphabet Index */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 flex flex-col items-center z-20 pr-1">
            {alphabet.map(letter => (
              <button
                key={letter}
                onClick={() => scrollToInitial(letter)}
                className={`text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full transition-colors ${initials.includes(letter) ? 'text-gray-800 hover:bg-green-500 hover:text-white' : 'text-gray-300 pointer-events-none'}`}
              >
                {letter}
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    );
  };

  const renderDiscover = () => {
    const MenuItem = ({ icon: Icon, label, color, onClick }: { icon: any, label: string, color: string, onClick?: () => void }) => (
      <div 
        onClick={onClick}
        className="flex items-center p-4 bg-white hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-b-0"
      >
        <div className={`${color} p-1.5 rounded-full text-white mr-4`}>
          <Icon size={20} />
        </div>
        <span className="flex-1 text-gray-800 font-medium">{label}</span>
        <ChevronLeft size={16} className="text-gray-300 rotate-180" />
      </div>
    );

    return (
      <div className="flex flex-col h-full bg-[#ededed]">
        <header className="px-4 py-3 flex justify-between items-center border-b border-gray-100 bg-gray-50/50 sticky top-0 z-10">
          <div className="w-8" />
          <h1 className="text-lg font-semibold text-gray-800">發現</h1>
          <div className="w-8" />
        </header>

        <div className="flex-1 overflow-y-auto space-y-2 pb-4">
          <div className="mt-2">
            <MenuItem 
              icon={ScanLine} 
              label="掃一掃" 
              color="bg-blue-600" 
              onClick={() => setIsScanOpen(true)}
            />
          </div>
        </div>
      </div>
    );
  };

  const renderScan = () => (
    <motion.div 
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      className="absolute inset-0 z-[70] bg-black flex flex-col overflow-hidden"
    >
      {/* Camera Preview */}
      <div className="absolute inset-0 bg-gray-900">
        <video 
          ref={videoRef}
          autoPlay 
          playsInline 
          className="w-full h-full object-cover opacity-60"
        />
      </div>

      {/* Scanning Overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <div className="relative w-64 h-64 border-2 border-white/30 rounded-lg overflow-hidden">
          {/* Corner Borders */}
          <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-green-500 rounded-tl-sm"></div>
          <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-green-500 rounded-tr-sm"></div>
          <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-green-500 rounded-bl-sm"></div>
          <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-green-500 rounded-br-sm"></div>
          
          {/* Scanning Line */}
          <motion.div 
            animate={{ top: ['0%', '100%', '0%'] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
            className="absolute left-0 right-0 h-0.5 bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.8)] z-10"
          />
        </div>
        <p className="mt-8 text-white/80 text-sm font-medium">
          {scanType === 'qr' ? '將二維碼放入框內，即可自動掃描' : 
           scanType === 'translate' ? '將文字放入框內，即可自動翻譯' : 
           '將物品放入框內，即可自動識別'}
        </p>
      </div>

      {/* Header Controls */}
      <header className="relative z-10 px-4 py-6 flex justify-between items-center bg-gradient-to-b from-black/60 to-transparent">
        <button onClick={() => setIsScanOpen(false)} className="p-2 bg-white/10 rounded-full text-white backdrop-blur-md">
          <X size={24} />
        </button>
        <div className="flex gap-4">
          <button 
            onClick={() => setIsFlashOn(!isFlashOn)}
            className={`p-2 rounded-full backdrop-blur-md transition-colors ${isFlashOn ? 'bg-yellow-500 text-white' : 'bg-white/10 text-white'}`}
          >
            {isFlashOn ? <Zap size={24} /> : <ZapOff size={24} />}
          </button>
          <button className="p-2 bg-white/10 rounded-full text-white backdrop-blur-md">
            <MoreHorizontal size={24} />
          </button>
        </div>
      </header>

      <div className="flex-1"></div>

      {/* Bottom Tabs */}
      <footer className="relative z-10 pb-10 pt-6 bg-gradient-to-t from-black/80 to-transparent">
        <div className="flex justify-around items-center px-6">
          <button 
            onClick={() => setScanType('qr')}
            className={`flex flex-col items-center gap-2 transition-all ${scanType === 'qr' ? 'text-green-500 scale-110' : 'text-white/60'}`}
          >
            <div className={`p-3 rounded-full ${scanType === 'qr' ? 'bg-green-500/20' : 'bg-white/5'}`}>
              <QrCode size={28} />
            </div>
            <span className="text-xs font-bold">掃碼</span>
          </button>
          
          <button 
            onClick={() => setScanType('translate')}
            className={`flex flex-col items-center gap-2 transition-all ${scanType === 'translate' ? 'text-green-500 scale-110' : 'text-white/60'}`}
          >
            <div className={`p-3 rounded-full ${scanType === 'translate' ? 'bg-green-500/20' : 'bg-white/5'}`}>
              <Languages size={28} />
            </div>
            <span className="text-xs font-bold">翻譯</span>
          </button>

          <button 
            onClick={() => setScanType('item')}
            className={`flex flex-col items-center gap-2 transition-all ${scanType === 'item' ? 'text-green-500 scale-110' : 'text-white/60'}`}
          >
            <div className={`p-3 rounded-full ${scanType === 'item' ? 'bg-green-500/20' : 'bg-white/5'}`}>
              <Box size={28} />
            </div>
            <span className="text-xs font-bold">識物</span>
          </button>
        </div>

        <div className="mt-8 flex justify-center gap-12 text-white/40 text-xs font-medium">
          <button className="hover:text-white transition-colors">我的二維碼</button>
          <button className="hover:text-white transition-colors">相冊</button>
        </div>
      </footer>
    </motion.div>
  );

  const renderMobileContacts = () => (
    <motion.div 
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="absolute inset-0 z-[80] bg-[#f5f5f5] flex flex-col"
    >
      <header className="px-4 py-3 flex items-center border-b border-gray-200 bg-[#f5f5f5] sticky top-0 z-10">
        <button onClick={() => setIsMobileContactsOpen(false)} className="p-1 -ml-2 hover:bg-gray-200 rounded-full transition-colors">
          <ChevronLeft size={24} className="text-gray-800" />
        </button>
        <h2 className="flex-1 text-center font-bold text-gray-800 mr-6">通訊錄朋友</h2>
      </header>
      
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 bg-white mb-4">
          <div className="bg-gray-100 rounded-md flex items-center px-3 py-2 text-gray-400">
            <Search size={18} className="mr-2" />
            <input 
              type="text" 
              placeholder="搜索聯繫人" 
              className="bg-transparent border-none outline-none text-sm w-full text-gray-800"
            />
          </div>
        </div>
        
        <div className="bg-white">
          {mobileContacts.map(contact => (
            <div key={contact.id} className="flex items-center p-4 border-b border-gray-50 last:border-none">
              <img src={contact.avatar} alt={contact.name} className="w-12 h-12 rounded-lg object-cover" referrerPolicy="no-referrer" />
              <div className="ml-3 flex-1">
                <div className="font-bold text-gray-800">{contact.name}</div>
                <div className="text-xs text-gray-400 mt-1">{contact.phone}</div>
              </div>
              {contact.isTaiKeUser ? (
                contact.isAdded ? (
                  <span className="text-gray-400 text-sm">已添加</span>
                ) : (
                  <button 
                    onClick={() => {
                      const updated = mobileContacts.map(c => c.id === contact.id ? { ...c, isAdded: true } : c);
                      setMobileContacts(updated);
                    }}
                    className="bg-[#07c160] text-white px-3 py-1 rounded text-sm font-medium"
                  >
                    添加
                  </button>
                )
              ) : (
                <button className="border border-gray-300 text-gray-600 px-3 py-1 rounded text-sm font-medium">邀請</button>
              )}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );

  const renderNewFriends = () => (
    <motion.div 
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="absolute inset-0 z-[60] bg-[#f5f5f5] flex flex-col"
    >
      <header className="px-4 py-3 flex items-center border-b border-gray-200 bg-[#f5f5f5] sticky top-0 z-10">
        <button onClick={() => setIsNewFriendsOpen(false)} className="p-1 -ml-2 hover:bg-gray-200 rounded-full transition-colors">
          <ChevronLeft size={24} className="text-gray-800" />
        </button>
        <h2 className="flex-1 text-center font-bold text-gray-800 mr-6">新的朋友</h2>
        <button 
          onClick={() => setIsAddFriendsOpen(true)}
          className="text-sm font-medium text-gray-800"
        >
          添加朋友
        </button>
      </header>
      
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 bg-white mb-4">
          <div className="bg-gray-100 rounded-md flex items-center px-3 py-2 text-gray-400">
            <Search size={18} className="mr-2" />
            <span className="text-sm">台客號/手機號</span>
          </div>
        </div>
        
        <div className="bg-white">
          <div className="px-4 py-2 text-xs text-gray-500 border-b border-gray-50">三天前</div>
          {friendRequests.map(request => (
            <div key={request.id} className="flex items-center p-4 border-b border-gray-50 last:border-none">
              <img src={request.avatar} alt={request.name} className="w-12 h-12 rounded-full object-cover" referrerPolicy="no-referrer" />
              <div className="ml-3 flex-1">
                <div className="font-bold text-gray-800">{request.name}</div>
                <div className="text-xs text-gray-400 mt-1">{request.message}</div>
              </div>
              {request.status === 'pending' ? (
                <button 
                  onClick={() => {
                    setFriendRequests(prev => prev.map(r => 
                      r.id === request.id ? { ...r, status: 'accepted' } : r
                    ));
                  }}
                  className="bg-[#07c160] text-white px-3 py-1 rounded text-sm font-medium active:opacity-80 transition-opacity"
                >
                  接受
                </button>
              ) : (
                <span className="text-gray-400 text-sm">已添加</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );

  const renderAddFriends = () => (
    <motion.div 
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="absolute inset-0 z-[70] bg-[#f5f5f5] flex flex-col"
    >
      <header className="px-4 py-3 flex items-center border-b border-gray-200 bg-[#f5f5f5] sticky top-0 z-10">
        <button onClick={() => setIsAddFriendsOpen(false)} className="p-1 -ml-2 hover:bg-gray-200 rounded-full transition-colors">
          <ChevronLeft size={24} className="text-gray-800" />
        </button>
        <h2 className="flex-1 text-center font-bold text-gray-800 mr-6">添加朋友</h2>
      </header>
      
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 bg-white mb-4">
          <div className="bg-gray-100 rounded-md flex items-center px-3 py-2 text-gray-400">
            <Search size={18} className="mr-2" />
            <input 
              type="text" 
              placeholder="台客號/手機號" 
              className="bg-transparent border-none outline-none text-sm w-full text-gray-800"
            />
          </div>
          <div className="mt-4 text-center">
            <span className="text-sm text-gray-500">我的台客號：zhangxiaoming2024</span>
            <QrCode size={16} className="inline-block ml-2 text-[#07c160]" />
          </div>
        </div>
        
        <div className="bg-white">
          {[
            { icon: ScanLine, label: '掃一掃', desc: '掃描二維碼添加朋友', color: 'bg-blue-500', onClick: () => setIsScanOpen(true) },
            { icon: Users, label: '手機聯繫人', desc: '添加或邀請通訊錄朋友', color: 'bg-green-500', onClick: () => setIsMobileContactsOpen(true) },
          ].map((item, idx) => (
            <div 
              key={idx} 
              onClick={item.onClick}
              className="flex items-center p-4 bg-white border-b border-gray-50 last:border-none cursor-pointer active:bg-gray-50 transition-colors"
            >
              <div className={`${item.color} p-2 rounded-lg text-white`}>
                <item.icon size={24} />
              </div>
              <div className="ml-3 flex-1">
                <div className="font-bold text-gray-800">{item.label}</div>
                <div className="text-xs text-gray-400 mt-1">{item.desc}</div>
              </div>
              <ChevronRight size={16} className="text-gray-300" />
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );

  const renderCallWindow = () => {
    return (
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        className="absolute inset-0 z-[100] bg-gray-900 flex flex-col items-center justify-between py-20 text-white"
      >
        <div className="flex flex-col items-center gap-4">
          <img src={activeChat?.avatar} className="w-24 h-24 rounded-2xl border-2 border-white/20" referrerPolicy="no-referrer" />
          <h2 className="text-2xl font-bold">{activeChat?.name}</h2>
          <p className="text-gray-400">{callType === 'video' ? '正在發起視頻通話...' : '正在發起語音通話...'}</p>
        </div>

        {callType === 'video' && (
          <div className="absolute inset-0 z-[-1] opacity-50">
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
          </div>
        )}

        <div className="flex flex-col items-center gap-12">
          <div className="flex gap-12">
            <button 
              onClick={() => setIsCalling(false)}
              className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center shadow-lg active:scale-90 transition-transform"
            >
              <PhoneOff size={32} />
            </button>
            <button 
              className="w-16 h-16 bg-gray-700/50 rounded-full flex items-center justify-center shadow-lg active:scale-90 transition-transform"
            >
              {callType === 'video' ? <Video size={32} /> : <Mic size={32} />}
            </button>
          </div>
          <p className="text-sm text-gray-500">等待對方接聽...</p>
        </div>
      </motion.div>
    );
  };

  const renderCameraWindow = () => {
    return (
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="absolute inset-0 z-[100] bg-black flex flex-col"
      >
        <div className="flex-1 relative">
          <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
          <button 
            onClick={() => setIsCameraWindowOpen(false)}
            className="absolute top-6 left-6 text-white p-2 bg-black/20 rounded-full"
          >
            <ChevronLeft size={32} />
          </button>
        </div>
        <div className="h-40 bg-black flex items-center justify-center gap-20">
          <div className="w-12 h-12 rounded-lg bg-gray-800 border border-white/20 overflow-hidden">
            <img src="https://picsum.photos/seed/gallery/100/100" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>
          <button 
            onClick={() => {
              sendMessage("https://picsum.photos/seed/capture/800/600", 'image');
              setIsCameraWindowOpen(false);
            }}
            className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center"
          >
            <div className="w-16 h-16 rounded-full bg-white active:scale-90 transition-transform" />
          </button>
          <button className="text-white p-2">
            <RefreshCw size={32} />
          </button>
        </div>
      </motion.div>
    );
  };

  const renderChatWindow = () => {
    const emojis = ["😊", "😂", "🥰", "😍", "😒", "😭", "😱", "🤔", "😴", "🙄", "😎", "🥳", "🥺", "😡", "👍", "🙏", "🔥", "✨", "🎉", "❤️", "🌹", "🎁", "🎂", "🌈"];
    const stickers = [
      "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJ6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1z/3o7TKMGpxXfQC99J5u/giphy.gif",
      "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJ6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1z/l41lTfuxV3fXvXW6s/giphy.gif",
      "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJ6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1z/3o7TKVUn7iM8FMEU24/giphy.gif",
      "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJ6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1z/3o7TKMGpxXfQC99J5u/giphy.gif",
      "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJ6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1z/l41lTfuxV3fXvXW6s/giphy.gif",
      "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJ6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6Z3R6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1z/3o7TKVUn7iM8FMEU24/giphy.gif",
    ];

    return (
      <motion.div 
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="absolute inset-0 z-[80] bg-[#f5f5f5] flex flex-col"
      >
      <header className="px-4 py-3 flex items-center border-b border-gray-200 bg-[#f5f5f5] sticky top-0 z-10">
        <button onClick={() => setIsChatting(false)} className="p-1 -ml-2 hover:bg-gray-200 rounded-full transition-colors">
          <ChevronLeft size={24} className="text-gray-800" />
        </button>
        <div className="flex-1 text-center font-semibold text-gray-800">
          {activeChat?.name || OTHER_USER}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex ${msg.sender === CURRENT_USER ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex max-w-[80%] ${msg.sender === CURRENT_USER ? 'flex-row-reverse' : 'flex-row'}`}>
              <img 
                src={msg.sender === CURRENT_USER ? "https://picsum.photos/seed/me/100/100" : (activeChat?.avatar || "https://picsum.photos/seed/xiaomei/100/100")} 
                alt="Avatar" 
                className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                referrerPolicy="no-referrer"
              />
              <div className={`mx-2 ${msg.sender === CURRENT_USER ? 'text-right' : 'text-left'}`}>
                <div className={`inline-block p-3 rounded-lg shadow-sm ${
                  msg.sender === CURRENT_USER 
                    ? 'bg-[#95ec69] text-gray-900 rounded-tr-none'
                    : 'bg-white text-gray-900 rounded-tl-none'
                }`}>
                  {msg.type === 'text' ? (
                    <p className="text-sm leading-relaxed break-words">{msg.content}</p>
                  ) : (
                    <img 
                      src={msg.content} 
                      alt="Uploaded" 
                      className="max-w-full rounded-md cursor-pointer hover:opacity-90 transition-opacity"
                      onClick={() => window.open(msg.content)}
                    />
                  )}
                </div>
                <div className="text-[10px] text-gray-400 mt-1">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <footer className="bg-[#f7f7f7] border-t border-gray-200 p-0 pb-safe relative overflow-hidden">
        <motion.div 
          key="chat-mode"
          initial={{ y: 50 }}
          animate={{ y: 0 }}
          exit={{ y: 50 }}
          className="flex items-center gap-3 p-3"
        >
          <button 
            onClick={() => { setIsEmojiPickerOpen(!isEmojiPickerOpen); setIsChatPlusMenuOpen(false); }}
            className={`text-gray-600 hover:text-gray-900 transition-colors ${isEmojiPickerOpen ? 'text-green-600' : ''}`}
          >
            <Smile size={26} />
          </button>
          <div className="flex-1 relative">
            <input 
              type="text" 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage(inputValue)}
              className="w-full bg-white border-none rounded-md py-2 px-3 text-sm focus:ring-2 focus:ring-[#95ec69] transition-all outline-none"
              placeholder="輸入消息..."
            />
          </div>
          <button 
            onClick={() => { setIsChatPlusMenuOpen(!isChatPlusMenuOpen); setIsEmojiPickerOpen(false); setChatPlusMenuPage(0); }}
            className={`text-gray-600 hover:text-gray-900 transition-colors transform transition-transform ${isChatPlusMenuOpen ? 'rotate-45' : ''}`}
          >
            <Plus size={26} />
          </button>
          {inputValue.trim() && (
            <button 
              onClick={() => sendMessage(inputValue)}
              className={`${themeBg} text-white px-4 py-1.5 rounded-md text-sm font-medium hover:opacity-90 transition-colors`}
            >
              發送
            </button>
          )}
        </motion.div>

        <AnimatePresence>
          {isEmojiPickerOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-3 overflow-hidden bg-white rounded-xl shadow-inner"
            >
              <div className="flex flex-col h-64">
                {/* Tabs */}
                <div className="flex border-b border-gray-100 bg-gray-50">
                  <button 
                    onClick={() => setEmojiPickerTab('emoji')}
                    className={`px-6 py-3 text-sm font-bold transition-all ${emojiPickerTab === 'emoji' ? 'text-green-600 border-b-2 border-green-600 bg-white' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    表情
                  </button>
                  <button 
                    onClick={() => setEmojiPickerTab('sticker')}
                    className={`px-6 py-3 text-sm font-bold transition-all ${emojiPickerTab === 'sticker' ? 'text-green-600 border-b-2 border-green-600 bg-white' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    貼圖
                  </button>
                </div>
                
                {/* Content */}
                <div className="flex-1 overflow-y-auto p-4">
                  {emojiPickerTab === 'emoji' ? (
                    <div className="grid grid-cols-8 gap-4">
                      {emojis.map((emoji, idx) => (
                        <button 
                          key={idx} 
                          onClick={() => setInputValue(prev => prev + emoji)}
                          className="text-2xl hover:bg-gray-100 rounded-md p-1 transition-colors"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 gap-4">
                      {stickers.map((sticker, idx) => (
                        <div key={idx} className="flex flex-col items-center gap-1">
                          <img 
                            src={sticker} 
                            alt="Sticker" 
                            className="w-full aspect-square rounded-lg cursor-pointer hover:scale-105 transition-transform object-cover bg-gray-50"
                            onClick={() => { sendMessage(sticker, 'image'); setIsEmojiPickerOpen(false); }}
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {isChatPlusMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-3 overflow-hidden"
            >
              <div className="relative">
                <div className="flex overflow-hidden">
                  <div className="flex w-full flex-shrink-0">
                    {/* Page 1 */}
                    <div className="grid grid-cols-4 gap-y-6 py-4 w-full flex-shrink-0">
                      {[
                        { icon: ImageIcon, label: '照片', color: 'bg-white text-gray-700', onClick: () => fileInputRef.current?.click() },
                        { icon: Camera, label: '拍攝', color: 'bg-white text-gray-700', onClick: () => setIsCameraWindowOpen(true) },
                        { icon: Video, label: '視頻通話', color: 'bg-white text-gray-700', onClick: () => { setCallType('video'); setIsCalling(true); } },
                        { icon: Mic, label: '語音通話', color: 'bg-white text-gray-700', onClick: () => { setCallType('voice'); setIsCalling(true); } },
                      ].map((item, idx) => (
                        <div 
                          key={idx} 
                          className="flex flex-col items-center gap-2 cursor-pointer group"
                          onClick={() => { item.onClick?.(); setIsChatPlusMenuOpen(false); }}
                        >
                          <div className={`${item.color} p-4 rounded-2xl shadow-sm group-hover:bg-gray-100 transition-colors`}>
                            <item.icon size={26} />
                          </div>
                          <span className="text-[11px] text-gray-500">{item.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Pagination Dots removed as there is only one page now */}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleImageUpload} 
          accept="image/*" 
          className="hidden" 
        />
      </footer>
    </motion.div>
    );
  };



  const renderProfileDetail = () => (
    <motion.div 
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="absolute inset-0 z-[80] bg-[#f5f5f5] flex flex-col"
    >
      <header className="px-4 py-3 flex items-center border-b border-gray-200 bg-[#f5f5f5] sticky top-0 z-10">
        <button onClick={() => setIsProfileDetailOpen(false)} className="p-1 -ml-2 hover:bg-gray-200 rounded-full transition-colors">
          <ChevronLeft size={24} className="text-gray-800" />
        </button>
        <h2 className="flex-1 text-center font-bold text-gray-800 mr-6">個人資訊</h2>
      </header>
      <div className="flex-1 overflow-y-auto">
        <div className="bg-white mt-4">
          <div 
            onClick={() => profileAvatarInputRef.current?.click()}
            className="flex items-center justify-between p-4 border-b border-gray-50 cursor-pointer active:bg-gray-50 transition-colors"
          >
            <span className="text-gray-800">頭像</span>
            <div className="flex items-center gap-2">
              <img 
                src={userAvatar} 
                className="w-16 h-16 rounded-lg object-cover"
                referrerPolicy="no-referrer"
              />
              <ChevronRight size={16} className="text-gray-300" />
            </div>
          </div>
          <div 
            onClick={() => {
              setTempName(userName);
              setIsEditingName(true);
            }}
            className="flex items-center justify-between p-4 border-b border-gray-50 cursor-pointer active:bg-gray-50 transition-colors"
          >
            <span className="text-gray-800">名字</span>
            <div className="flex items-center gap-2">
              <span className="text-gray-500">{userName}</span>
              <ChevronRight size={16} className="text-gray-300" />
            </div>
          </div>
          <div className="flex items-center justify-between p-4 border-b border-gray-50">
            <span className="text-gray-800">台客號</span>
            <span className="text-gray-500">zhangxiaoming2024</span>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isEditingName && (
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            className="absolute inset-0 z-[90] bg-[#f5f5f5] flex flex-col"
          >
            <header className="px-4 py-3 flex items-center border-b border-gray-200 bg-[#f5f5f5]">
              <button onClick={() => setIsEditingName(false)} className="text-gray-800">取消</button>
              <h2 className="flex-1 text-center font-bold text-gray-800">更改名字</h2>
              <button 
                onClick={() => {
                  if (tempName.trim()) {
                    setUserName(tempName);
                    setIsEditingName(false);
                  }
                }}
                className="bg-[#07c160] text-white px-3 py-1 rounded text-sm font-medium"
              >
                儲存
              </button>
            </header>
            <div className="p-4">
              <input 
                autoFocus
                type="text" 
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                className="w-full bg-white border-b border-[#07c160] p-2 outline-none"
              />
              <p className="text-xs text-gray-400 mt-2">好的名字可以讓朋友更容易記住你。</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );

  const toggleSettings = (open: boolean) => {
    setIsSettingsOpen(open);
    if (!open) setActiveSettingsSubScreen(null);
  };

  const renderSettings = () => {
    const SettingsItem = ({ label, onClick }: { label: string, onClick?: () => void }) => (
      <div 
        onClick={onClick}
        className="flex items-center justify-between p-4 bg-white hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-b-0 active:bg-gray-100 transition-colors"
      >
        <span className="text-gray-800">{label}</span>
        <ChevronRight size={16} className="text-gray-300" />
      </div>
    );

    return (
      <motion.div 
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="absolute inset-0 z-[80] bg-[#f5f5f5] flex flex-col"
      >
        <header className="px-4 py-3 flex items-center border-b border-gray-200 bg-[#f5f5f5] sticky top-0 z-10">
          <button onClick={() => toggleSettings(false)} className="p-1 -ml-2 hover:bg-gray-200 rounded-full transition-colors">
            <ChevronLeft size={24} className="text-gray-800" />
          </button>
          <h2 className="flex-1 text-center font-bold text-gray-800 mr-6">設定</h2>
        </header>
        <div className="flex-1 overflow-y-auto">
          <div className="bg-white mt-4">
            <SettingsItem label="帳號與安全" onClick={() => setActiveSettingsSubScreen("帳號與安全")} />
            <SettingsItem label="關懷模式" onClick={() => setActiveSettingsSubScreen("關懷模式")} />
          </div>
          <div className="bg-white mt-2">
            <SettingsItem label="新消息通知" onClick={() => setActiveSettingsSubScreen("新消息通知")} />
            <SettingsItem label="隱私" onClick={() => setActiveSettingsSubScreen("隱私")} />
            <SettingsItem label="通用" onClick={() => setActiveSettingsSubScreen("通用")} />
          </div>
          <div className="bg-white mt-2">
            <SettingsItem label="幫助與回饋" onClick={() => setActiveSettingsSubScreen("幫助與回饋")} />
            <SettingsItem label="關於台客" onClick={() => setActiveSettingsSubScreen("關於台客")} />
          </div>
          <div className="bg-white mt-4 py-4 text-center text-gray-800 font-medium cursor-pointer active:bg-gray-50">切換帳號</div>
          <div className="bg-white mt-2 py-4 text-center text-red-500 font-medium cursor-pointer active:bg-gray-50">登出</div>
        </div>

        <AnimatePresence>
          {activeSettingsSubScreen && (
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute inset-0 z-[90] bg-[#f5f5f5] flex flex-col"
            >
              <header className="px-4 py-3 flex items-center border-b border-gray-200 bg-[#f5f5f5]">
                <button onClick={() => setActiveSettingsSubScreen(null)} className="p-1 -ml-2 hover:bg-gray-200 rounded-full transition-colors">
                  <ChevronLeft size={24} className="text-gray-800" />
                </button>
                <h2 className="flex-1 text-center font-bold text-gray-800 mr-6">{activeSettingsSubScreen}</h2>
              </header>
              <div className="flex-1 flex items-center justify-center p-10 text-center">
                <div className="space-y-4">
                  <div className="w-20 h-20 bg-gray-200 rounded-full mx-auto flex items-center justify-center">
                    <Settings size={40} className="text-gray-400" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-800">{activeSettingsSubScreen} 功能開發中</h3>
                  <p className="text-sm text-gray-500">此功能將在未來的更新中推出，敬請期待！</p>
                  <button 
                    onClick={() => setActiveSettingsSubScreen(null)}
                    className="bg-[#07c160] text-white px-6 py-2 rounded-full font-medium"
                  >
                    返回
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  const renderMe = () => {
    const MenuItem = ({ icon: Icon, label, color, onClick }: { icon: any, label: string, color: string, onClick?: () => void }) => (
      <div 
        onClick={onClick}
        className="flex items-center p-4 bg-white hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-b-0"
      >
        <div className={`${color} p-1.5 rounded-full text-white mr-4`}>
          <Icon size={20} />
        </div>
        <span className="flex-1 text-gray-800 font-medium">{label}</span>
        <ChevronRight size={16} className="text-gray-300" />
      </div>
    );

    return (
      <div className="flex flex-col h-full bg-[#ededed]">
        {/* User Info Header */}
        <div 
          onClick={() => setIsProfileDetailOpen(true)}
          className="bg-white px-6 py-10 flex items-center mb-2 cursor-pointer active:bg-gray-50 transition-colors"
        >
          <img 
            src={userAvatar} 
            alt="My Avatar" 
            className="w-16 h-16 rounded-full object-cover shadow-sm"
            referrerPolicy="no-referrer"
          />
          <div className="ml-5 flex-1">
            <h2 className="text-xl font-bold text-gray-900">{userName}</h2>
            <div className="flex items-center justify-between mt-1">
              <div className="text-sm text-gray-500">
                <p>台客號 : zhangxiaoming2024</p>
                <div className="flex items-center gap-1 mt-1">
                  <div className="w-2 h-2 bg-[#07c160] rounded-full"></div>
                  <span className="text-[10px] text-[#07c160] font-medium">
                    個人模式
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <QrCode size={18} />
                <ChevronRight size={16} />
              </div>
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <div className="space-y-2">
          <div>
            <MenuItem 
              icon={Settings} 
              label="設定" 
              color="bg-slate-600" 
              onClick={() => toggleSettings(true)}
            />
          </div>
        </div>
      </div>
    );
  };

  const themeColor = '#07c160';
  const themeBg = 'bg-[#07c160]';
  const themeText = 'text-[#07c160]';

  return (
    <div className="flex flex-col h-screen w-full sm:max-w-md mx-auto bg-gray-100 shadow-2xl overflow-hidden font-sans">
      <main className="flex-1 relative overflow-hidden">
        <AnimatePresence>
          {isNewFriendsOpen && renderNewFriends()}
          {isAddFriendsOpen && renderAddFriends()}
          {isMobileContactsOpen && renderMobileContacts()}
          {isSettingsOpen && renderSettings()}
          {isProfileDetailOpen && renderProfileDetail()}
          {isScanOpen && renderScan()}
          {isSecondFloorOpen && renderSecondFloor()}
          {isChatting && renderChatWindow()}
          {isCalling && renderCallWindow()}
          {isCameraWindowOpen && renderCameraWindow()}
        </AnimatePresence>
        
        {activeTab === 'chat' && renderChatList()}
        {activeTab === 'contacts' && renderContacts()}
        {activeTab === 'discover' && renderDiscover()}
        {activeTab === 'me' && renderMe()}

        <input 
          type="file" 
          ref={profileAvatarInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={handleProfileAvatarUpload} 
        />
      </main>

      <nav className={`bg-[#f7f7f7] border-t border-gray-200 flex justify-around py-2 px-1 ${isSecondFloorOpen ? 'hidden' : ''}`}>
        <button 
          onClick={() => setActiveTab('chat')}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'chat' ? themeText : 'text-gray-500'}`}
        >
          <MessageSquare size={24} fill={activeTab === 'chat' ? 'currentColor' : 'none'} />
          <span className="text-[10px]">台客</span>
        </button>
        <button 
          onClick={() => setActiveTab('contacts')}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'contacts' ? themeText : 'text-gray-500'}`}
        >
          <Users size={24} fill={activeTab === 'contacts' ? 'currentColor' : 'none'} />
          <span className="text-[10px]">通訊錄</span>
        </button>
        <button 
          onClick={() => setActiveTab('discover')}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'discover' ? themeText : 'text-gray-500'}`}
        >
          <Compass size={24} fill={activeTab === 'discover' ? 'currentColor' : 'none'} />
          <span className="text-[10px]">發現</span>
        </button>
        <button 
          onClick={() => setActiveTab('me')}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'me' ? themeText : 'text-gray-500'}`}
        >
          <User size={24} fill={activeTab === 'me' ? 'currentColor' : 'none'} />
          <span className="text-[10px]">我</span>
        </button>
      </nav>
    </div>
  );
}
