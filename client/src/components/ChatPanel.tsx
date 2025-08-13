import React, { useState, useRef, useEffect } from 'react';
import { EnhancedMemorySystem } from '@/lib/EnhancedMemorySystem';
import { Send, RefreshCw, Database, Trash2, Edit, ThumbsUp, ThumbsDown, Mic, MicOff, Smile, Volume2, Volume, RotateCcw, Bot, User } from 'lucide-react';
import { Tooltip } from '@/components/ui/tooltip';
import { TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { TurkishDictionary } from '@/lib/TurkishDictionary'; // TurkishDictionary import edildi

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: number;
  feedback?: number; // -1: negatif, 0: nötr, 1: pozitif
  module?: 'info' | 'humor' | 'advice' | 'feedback'; // Modül tipi
  isSpoken?: boolean; // Sesli yanıt verildi mi
  analysis?: any;
  confidence?: number;
  reasoning?: string[];
}

interface ChatPanelProps {
  onSendMessage: (message: string) => void;
  onCorrectAnswer: (messageId: string) => void;
  onShowMemory: () => void;
  onClearChat: () => void;
  onClearTraining: () => void;
  onFeedback: (messageId: string, isPositive: boolean) => void;
  messages: Message[];
  isProcessing: boolean;
  memorySystem: EnhancedMemorySystem;
  relationCount: number;
  onToggleVoice: () => void;
  isVoiceEnabled: boolean;
}

const ChatPanel: React.FC<ChatPanelProps> = ({
  onSendMessage,
  onCorrectAnswer,
  onShowMemory,
  onClearChat,
  onClearTraining,
  onFeedback,
  messages,
  isProcessing,
  memorySystem,
  relationCount,
  onToggleVoice,
  isVoiceEnabled
}) => {
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const dictionary = useRef(new TurkishDictionary()).current; // Türkçe sözlük örneği oluşturuldu

  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = 0;
    }
  };

  useEffect(() => {
    if (messages.length > 0 && messages[messages.length - 1].isUser === false) {
      scrollToBottom();
    }
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !isProcessing) {
      onSendMessage(message);
      setMessage('');
    }
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);

  // Gelişmiş emoji kategorileri
  const emojiCategories = {
    olumlu: ['😊', '👍', '🎉', '❤️', '😄', '🥰', '😁', '🙏', '💪', '🤩', '😍', '🔥', '👏', '💯'],
    ifadeler: ['🤔', '😅', '😌', '😎', '🧐', '🤓', '😇', '😉', '🙃', '😬', '😴', '🥳'],
    jestler: ['👋', '🙌', '👌', '✌️', '👊', '🤝', '🤲', '👍', '👎', '👆', '👉', '👈'],
    nesneler: ['✅', '⭐', '📝', '📌', '📢', '💡', '🎯', '🔍', '📊', '📈', '🛠️', '🎵', '🎮', '💻'],
    semboller: ['❓', '❗', '⚠️', '⏰', '💬', '🔄', '✨', '💭', '🌟', '🔎', '➡️', '⬅️', '🔺', '🔻']
  };

  // Aktif kategori ve tüm emojileri birleştir
  const [activeEmojiCategory, setActiveEmojiCategory] = useState<keyof typeof emojiCategories>('olumlu');
  const commonEmojis = emojiCategories[activeEmojiCategory];

  // Sesli yanıt çalma/durdurma fonksiyonu
  const playAudio = (text: string) => {
    // Ses zaten çalınıyorsa durdur
    if (audioPlaying) {
      window.speechSynthesis.cancel();
      setAudioPlaying(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'tr-TR';
    utterance.onend = () => setAudioPlaying(false);
    setAudioPlaying(true);
    window.speechSynthesis.speak(utterance);
  };

  const [longConversationTopic, setLongConversationTopic] = useState('');

  // Uzun konuşma oluşturma
  const generateLongConversation = () => {
    // Hafızadan uzun bir paragraf oluştur
    const paragraphText = memorySystem.generateLongConversation(
      longConversationTopic || undefined,
      7 // İstenen cümle sayısı
    );

    // Sistem mesajı olarak ekle
    onSendMessage(`Uzun konuşma (${longConversationTopic || 'genel konu'}): ${paragraphText}`);

    // Popover'ı kapatmak için konuyu temizle
    setLongConversationTopic('');
  };

  return (
    <div className={`
      mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200
      dark:border-gray-700 overflow-hidden flex flex-col
      w-full [aspect-ratio>1]:w-3/5 transition-all duration-300 chat-panel-container
      relative h-full
    `} style={{ minHeight: '500px', maxHeight: '80vh' }}>
      <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
          Sohbet
        </h2>

        <div className="flex space-x-2">
          <button
            onClick={() => {
              console.log('Hafıza butonu tıklandı');
              onShowMemory();
            }}
            className="p-2 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
            aria-label="Hafıza Sistemi"
            title="Hafıza Sistemi"
          >
            <Database className="h-5 w-5" />
          </button>

          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={onClearChat}
              className="text-gray-600 dark:text-gray-400"
              title="Sohbeti Temizle"
            >
              <Trash2 className="h-5 w-5" />
            </Button>
          </div>

          <div className="ml-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                if (confirm('Tüm eğitim verilerini, hafızayı ve sinir ağını silmek istediğinize emin misiniz?')) {
                  // Hafızayı temizle
                  memorySystem.clearMemory();

                  // Eğitim verilerini temizle
                  onClearTraining();

                  // localStorage'dan sinir ağı verilerini temizle
                  localStorage.removeItem('neural_user_networks');
                  localStorage.removeItem('neural_system_networks');
                  localStorage.removeItem('neural_relations');
                  localStorage.removeItem('neural_bidirectional_relations');
                  localStorage.removeItem('neural_training_history');
                  localStorage.removeItem('neural_stats');

                  // Sayfayı yenile
                  window.location.reload();
                }
              }}
              className="text-red-600 dark:text-red-400"
              title="Eğitim Verilerini Sıfırla"
            >
              <RotateCcw className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>

      <div ref={messagesContainerRef} className="overflow-y-auto flex-1" style={{ display: 'flex', flexDirection: 'column-reverse', padding: '16px', minHeight: '300px' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {(!messages || messages.length === 0) ? (
            <div className="text-center text-gray-500 dark:text-gray-400 py-8">
              <p className="text-lg mb-2">Yapay Zeka Asistanınıza hoş geldiniz!</p>
              <p className="text-sm">Sohbete başlamak için bir mesaj gönderin.</p>
              <div className="mt-4 text-xs text-gray-400 dark:text-gray-500">
                İlişki sayısı: {relationCount}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg px-4 py-2.5 ${
                      msg.isUser
                        ? 'bg-gray-100 text-gray-800 dark:bg-black dark:text-gray-400 rounded-br-none'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-none'
                    }`}
                  >
                    {/* Modül bilgisi gösterme */}
                    {msg.module && !msg.isUser && (
                      <div className="mb-1">
                        <Badge variant={
                          msg.module === 'info' ? 'default' :
                            msg.module === 'humor' ? 'secondary' :
                              msg.module === 'advice' ? 'outline' : 'destructive'
                        } className="text-[10px] py-0 px-2">
                          {msg.module === 'info' ? 'Bilgi' :
                            msg.module === 'humor' ? 'Mizah' :
                              msg.module === 'advice' ? 'Tavsiye' : 'Geri Bildirim'}
                        </Badge>
                      </div>
                    )}

                    <div className="text-sm">{msg.content}</div>

                    <div className="text-xs mt-1 flex justify-between items-center opacity-70">
                      <span className="flex items-center gap-1">
                        {formatTime(msg.timestamp)}
                        {msg.isSpoken && <Volume2 className="h-3 w-3 ml-1" />}
                      </span>

                      {!msg.isUser && (
                        <div className="flex items-center space-x-2">
                          {/* Sesli okuma butonu */}
                          <button
                            onClick={() => playAudio(msg.content)}
                            className={`p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 ${
                              audioPlaying ? 'text-blue-500' : ''
                            }`}
                            aria-label="Sesli Oku"
                            title="Sesli Oku"
                          >
                            {audioPlaying ? <Volume2 className="h-3 w-3" /> : <Volume className="h-3 w-3" />}
                          </button>

                          {/* Geri bildirim düğmeleri */}
                          <div className="flex space-x-1">
                            <button
                              onClick={() => onFeedback(msg.id, true)}
                              className={`p-1 rounded-full ${
                                msg.feedback === 1
                                  ? 'bg-green-500 text-white'
                                  : 'hover:bg-gray-200 dark:hover:bg-gray-600'
                              }`}
                              aria-label="Beğen"
                              title="Beğen"
                            >
                              <ThumbsUp className="h-3 w-3" />
                            </button>
                            <button
                              onClick={() => onFeedback(msg.id, false)}
                              className={`p-1 rounded-full ${
                                msg.feedback === -1
                                  ? 'bg-red-500 text-white'
                                  : 'hover:bg-gray-200 dark:hover:bg-gray-600'
                              }`}
                              aria-label="Beğenme"
                              title="Beğenme"
                            >
                              <ThumbsDown className="h-3 w-3" />
                            </button>
                          </div>

                          <button
                            onClick={() => onCorrectAnswer(msg.id)}
                            className="ml-1 opacity-70 hover:opacity-100"
                            aria-label="Düzelt"
                            title="Düzelt"
                          >
                            <Edit className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Emoji seçici */}
      {showEmojiPicker && (
        <div className="p-2 border-t border-gray-200 dark:border-gray-700">
          {/* Emoji kategorileri */}
          <div className="mb-2 flex justify-center overflow-x-auto whitespace-nowrap">
            {Object.keys(emojiCategories).map((category) => (
              <button
                key={category}
                onClick={() => setActiveEmojiCategory(category as keyof typeof emojiCategories)}
                className={`px-3 py-1 mx-1 text-xs rounded-md ${
                  activeEmojiCategory === category
                    ? 'bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-300'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {category === 'olumlu' ? '😊 Olumlu' :
                  category === 'ifadeler' ? '🤔 İfadeler' :
                    category === 'jestler' ? '👋 Jestler' :
                      category === 'nesneler' ? '✅ Nesneler' : '❓ Semboller'}
              </button>
            ))}
          </div>

          {/* Emojiler */}
          <div className="flex flex-wrap justify-center gap-2 max-h-[180px] overflow-y-auto">
            {commonEmojis.map(emoji => (
              <button
                key={emoji}
                onClick={() => {
                  setMessage(prev => prev + emoji);
                }}
                className="w-9 h-9 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md text-xl transition-transform hover:scale-110"
              >
                {emoji}
              </button>
            ))}
          </div>

          {/* Anlık emoji ifadeleri */}
          <div className="mt-2 flex justify-center">
            <button
              onClick={() => {
                setMessage(prev => prev + " 👍");
                setShowEmojiPicker(false);
              }}
              className="mx-1 px-3 py-1 bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-300 rounded-md text-xs flex items-center"
            >
              <span className="mr-1">👍</span> Evet
            </button>
            <button
              onClick={() => {
                setMessage(prev => prev + " 👎");
                setShowEmojiPicker(false);
              }}
              className="mx-1 px-3 py-1 bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-300 rounded-md text-xs flex items-center"
            >
              <span className="mr-1">👎</span> Hayır
            </button>
            <button
              onClick={() => {
                setMessage(prev => prev + " 🤔");
                setShowEmojiPicker(false);
              }}
              className="mx-1 px-3 py-1 bg-yellow-100 dark:bg-yellow-900 text-yellow-600 dark:text-yellow-300 rounded-md text-xs flex items-center"
            >
              <span className="mr-1">🤔</span> Hmmm
            </button>
            <button
              onClick={() => {
                setMessage(prev => prev + " 😂");
                setShowEmojiPicker(false);
              }}
              className="mx-1 px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 rounded-md text-xs flex items-center"
            >
              <span className="mr-1">😂</span> Komik
            </button>
          </div>
        </div>
      )}

      <div className="chat-input-container bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4">
        <form onSubmit={handleSubmit} className="flex flex-col gap-2 max-w-full">
          <div className="flex items-center gap-1 w-full">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Mesajınızı yazın..."
              className="flex-1 min-w-0 border border-gray-300 dark:border-gray-600 bg-background text-foreground rounded-l-lg py-2.5 px-3 focus:ring-2 focus:ring-primary-500 focus:outline-none placeholder-gray-500 dark:placeholder-gray-400"
              disabled={isProcessing}
            />
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="icon" className="px-2 py-2.5 border-l-0 border-r-0 bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-700">
                  📝
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80">
                <div className="grid gap-4">
                  <h4 className="font-medium leading-none">Uzun Konuşma</h4>
                  <p className="text-sm text-muted-foreground">
                    Hafızadaki bilgilerden anlamlı bir paragraf oluştur.
                  </p>
                  <div className="flex gap-2">

                    <input
                      placeholder="Konu (isteğe bağlı)"
                      id="topic"
                      className="col-span-2 h-8"
                      onChange={(e) => setLongConversationTopic(e.target.value)}
                      value={longConversationTopic}
                    />
                    <Button size="sm" onClick={generateLongConversation}>Oluştur</Button>
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            {/* Ses Butonu */}
            {onToggleVoice && (
              <button
                type="button"
                onClick={() => {
                  console.log("🎙️ Mikrofon butonuna tıklandı!");
                  if (onToggleVoice) onToggleVoice();
                }}
                className={`p-2.5 border border-l-0 border-r-0 border-gray-300 dark:border-gray-600 ${
                  isVoiceEnabled
                    ? 'bg-blue-500 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700 text-white'
                    : 'bg-gray-300 hover:bg-gray-400 dark:bg-gray-600 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200'
                } focus:outline-none focus:ring-2 focus:ring-primary-500`}
                aria-label={isVoiceEnabled ? "Sesi kapat" : "Sesi aç"}
                title={isVoiceEnabled ? "Sesi kapat" : "Sesi aç"}
              >
                {isVoiceEnabled ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
              </button>
            )}
            {/* Emoji Butonu */}
            <button
              type="button"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="p-2.5 border border-l-0 border-r-0 border-gray-300 dark:border-gray-600 bg-gray-300 hover:bg-gray-400 dark:bg-gray-600 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
              aria-label="Emoji Ekle"
              title="Emoji Ekle"
            >
              <Smile className="h-5 w-5" />
            </button>

            {/* Gönder Butonu */}
            <button
              type="submit"
              disabled={isProcessing || !message.trim()}
              className={`p-2.5 border border-l-0 border-gray-300 dark:border-gray-600 rounded-r-lg ${
                isProcessing || !message.trim()
                  ? 'bg-gray-300 dark:bg-gray-600 cursor-not-allowed text-gray-500'
                  : 'bg-primary text-primary-foreground hover:bg-primary/90'
              } focus:outline-none focus:ring-2 focus:ring-primary-500`}
            >
              {isProcessing ? (
                <RefreshCw className="h-5 w-5 animate-spin" />
              ) : (
                <Send className="h-5 w-5" />
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChatPanel;