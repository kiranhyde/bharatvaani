import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ReactTransliterate } from 'react-transliterate';
import 'react-transliterate/dist/index.css';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import { charCount } from '../../utils/timeAgo';

const LANGUAGES = [
  { value: 'hindi',     label: 'हिन्दी',    lang: 'hi' },
  { value: 'tamil',     label: 'தமிழ்',    lang: 'ta' },
  { value: 'telugu',    label: 'తెలుగు',   lang: 'te' },
  { value: 'kannada',   label: 'ಕನ್ನಡ',   lang: 'kn' },
  { value: 'bengali',   label: 'বাংলা',   lang: 'bn' },
  { value: 'marathi',   label: 'मराठी',    lang: 'mr' },
  { value: 'punjabi',   label: 'ਪੰਜਾਬੀ',  lang: 'pa' },
  { value: 'gujarati',  label: 'ગુજરાતી', lang: 'gu' },
  { value: 'malayalam', label: 'മലയാളം',  lang: 'ml' },
  { value: 'english',   label: 'English',  lang: null },
];

export default function PostComposer({ roomSlug, onPostCreated, placeholder }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [content, setContent] = useState('');
  const [language, setLanguage] = useState(user?.preferredLang || 'english');
  const [loading, setLoading] = useState(false);

  const MAX = 500;
  const count = charCount(content);
  const remaining = MAX - count;
  const isOverLimit = remaining < 0;
  const isNearLimit = remaining <= 50;

  const activeLang = LANGUAGES.find(l => l.value === language);
  const translitLang = activeLang?.lang; // null for English

  if (!user) {
    return (
      <div className="p-4 border-b border-gray-800 text-center">
        <p className="text-gray-400 text-sm mb-3">Join the conversation</p>
        <button onClick={() => navigate('/login')} className="btn-primary px-6">
          Sign In
        </button>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() || isOverLimit) return;

    setLoading(true);
    try {
      const { data } = await api.post('/posts', {
        content: content.trim(),
        roomSlug: roomSlug || null,
        language,
      });
      setContent('');
      onPostCreated?.(data.post);
      toast.success('Posted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create post');
    } finally {
      setLoading(false);
    }
  };

  const textareaClass =
    'w-full bg-transparent text-gray-100 placeholder-gray-500 resize-none focus:outline-none text-base border-b border-gray-800 pb-3 mb-3';

  return (
    <div className="p-4 border-b border-gray-800">
      <div className="flex gap-3">
        {/* Avatar */}
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-saffron-500 to-orange-600 flex items-center justify-center text-white font-bold flex-shrink-0">
          {user.displayName?.[0]?.toUpperCase()}
        </div>

        <form onSubmit={handleSubmit} className="flex-1 min-w-0">
          {/* Transliterating textarea (Indian) or plain textarea (English) */}
          {translitLang ? (
            <ReactTransliterate
              value={content}
              onChangeText={setContent}
              lang={translitLang}
              renderComponent={(props) => (
                <textarea
                  {...props}
                  rows={3}
                  placeholder={
                    placeholder ||
                    `Type phonetically to write in ${activeLang.label}...`
                  }
                  className={textareaClass}
                />
              )}
            />
          ) : (
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder={placeholder || "What's happening in India?"}
              rows={3}
              className={textareaClass}
            />
          )}

          {/* Hint for Indian languages */}
          {translitLang && (
            <p className="text-xs text-gray-600 mb-2 -mt-2">
              Type phonetically in English → converts to {activeLang.label} automatically
            </p>
          )}

          <div className="flex items-center justify-between">
            {/* Language selector */}
            <select
              value={language}
              onChange={e => { setLanguage(e.target.value); setContent(''); }}
              className="bg-gray-800 text-gray-300 text-xs rounded-lg px-2 py-1 border border-gray-700 focus:outline-none focus:border-saffron-500"
            >
              {LANGUAGES.map(l => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>

            <div className="flex items-center gap-3">
              {count > 0 && (
                <span className={`text-xs font-mono ${isOverLimit ? 'text-red-500' : isNearLimit ? 'text-yellow-500' : 'text-gray-500'}`}>
                  {remaining}
                </span>
              )}
              <button
                type="submit"
                disabled={!content.trim() || isOverLimit || loading}
                className="btn-primary px-5 py-1.5 text-sm"
              >
                {loading ? '...' : 'Post'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
