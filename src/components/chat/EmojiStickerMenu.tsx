import React, { useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { motion } from 'motion/react';
import TextInput from '../ui/TextInput';

export interface EmojiStickerMenuProps {
  onEmojiSelect: (emoji: string) => void;
  onStickerSelect: (sticker: string) => void;
  onGifSelect: (gif: string) => void;
}

export default function EmojiStickerMenu({ onEmojiSelect, onStickerSelect, onGifSelect }: EmojiStickerMenuProps) {
  const { t } = useLanguage();
  const [pickerTab, setPickerTab] = useState<'emoji'|'sticker'|'gif'>('emoji');

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute bottom-[calc(100%+10px)] left-2 bg-[#1a1a24] border border-white/10 w-[340px] max-w-[calc(100vw-16px)] h-80 rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden">
      <div className="flex gap-4 p-3 border-b border-white/10 bg-[#1a1a24]">
        <button type="button" className={`text-sm font-bold tracking-wider ${pickerTab === 'emoji' ? 'text-cosmic-gold' : 'text-gray-400 hover:text-gray-200'}`} onClick={() => setPickerTab('emoji')}>{t("chat.emoji", "Emoji")}</button>
        <button type="button" className={`text-sm font-bold tracking-wider ${pickerTab === 'sticker' ? 'text-cosmic-gold' : 'text-gray-400 hover:text-gray-200'}`} onClick={() => setPickerTab('sticker')}>{t("chat.stickers", "Stickers")}</button>
        <button type="button" className={`text-sm font-bold tracking-wider ${pickerTab === 'gif' ? 'text-cosmic-gold' : 'text-gray-400 hover:text-gray-200'}`} onClick={() => setPickerTab('gif')}>{t("chat.gifs", "GIFs")}</button>
      </div>
      
      <div className="px-3 py-2 bg-black/20">
        <TextInput type="text" fullWidth placeholder={`Search ${pickerTab}...`} />
      </div>

      <div className="p-3 overflow-y-auto flex-1">
        {pickerTab === 'emoji' && (
          <div className="space-y-4">
            <div>
              <p className="text-xs text-gray-500 font-bold mb-2 uppercase">{t("chat.smileys", "Smileys")}</p>
              <div className="grid grid-cols-7 gap-2 text-2xl">
                {['😀','😃','😄','😁','😆','😅','😂','🤣','🥲','☺️','😊','😇','🙂','🙃','😉','😌','😍','🥰','😘','😗','😙','😚','😋','😛','😝','😜','🤪','🤨','🧐','🤓','😎','🥸','🤩','🥳','😏','😒','😞','😔','😟','😕','🙁','☹️','😣','😖','😫','😩','🥺','😢','😭','😤','😠','😡','🤬','🤯','😳','🥵','🥶','😱','😨','😰','😥','🤗','🤔','🤭','🤫','🤥','😶','😐','😑','😬','🙄','😯','😦','😧','😮','😲','🥱','😴','🤤','😪','😵','🤐','🥴','🤢','🤮','🤧','😷','🤒','🤕','🤑','🤠','😈','👿','👹','👺','🤡','💩','👻','💀','☠️','👽','👾','🤖','🎃','😺','😸','😹','😻','😼','😽','🙀','😿','😾'].map(emoji => (
                  <button type="button" key={emoji} onClick={() => onEmojiSelect(emoji)} className="hover:scale-125 transition-transform">{emoji}</button>
                ))}
              </div>
            </div>
          </div>
        )}
        {pickerTab === 'sticker' && (
          <div className="grid grid-cols-3 gap-2">
            <button type="button" className="h-24 bg-white/5 rounded-xl border border-white/10 flex flex-col items-center justify-center text-3xl hover:bg-white/10 transition-colors" onClick={() => onStickerSelect('🔮 Mystical Orb')}>🔮<span className="text-[10px] text-gray-400 mt-2">Orb</span></button>
            <button type="button" className="h-24 bg-white/5 rounded-xl border border-white/10 flex flex-col items-center justify-center text-3xl hover:bg-white/10 transition-colors" onClick={() => onStickerSelect('💫 Shooting Star')}>💫<span className="text-[10px] text-gray-400 mt-2">Star</span></button>
            <button type="button" className="h-24 bg-white/5 rounded-xl border border-white/10 flex flex-col items-center justify-center text-3xl hover:bg-white/10 transition-colors" onClick={() => onStickerSelect('👽 Alien Peace')}>👽<span className="text-[10px] text-gray-400 mt-2">Peace</span></button>
          </div>
        )}
        {pickerTab === 'gif' && (
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="h-28 bg-gradient-to-br from-purple-500/20 to-blue-500/20 rounded-xl border border-white/10 flex flex-col items-center justify-center hover:bg-white/10 transition-colors relative overflow-hidden text-4xl" onClick={() => onGifSelect('🌌 Cosmic Drift')}>🌌</button>
            <button type="button" className="h-28 bg-gradient-to-br from-pink-500/20 to-orange-500/20 rounded-xl border border-white/10 flex flex-col items-center justify-center hover:bg-white/10 transition-colors relative overflow-hidden text-4xl" onClick={() => onGifSelect('🤯 Mind Blown')}>🤯</button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
