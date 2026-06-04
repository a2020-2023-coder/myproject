// 敏感词库
export const sensitiveWords = ['自杀', '死了算了', '不想活', '去死', '废物', '垃圾'];

// 情绪分析函数
export function analyzeSentiment(text) {
  const positiveWords = ['温柔', '开心', '快乐', '美好', '幸福', '温暖', '希望', '加油', '爱', '喜欢', '感谢'];
  const negativeWords = ['难过', '痛苦', '伤心', '绝望', '焦虑', '害怕', '孤独', '累', '烦', '讨厌', '恨', '失败'];
  
  let positiveScore = 0;
  let negativeScore = 0;
  
  positiveWords.forEach(word => {
    if (text.includes(word)) positiveScore += 2;
  });
  negativeWords.forEach(word => {
    if (text.includes(word)) negativeScore += 2;
  });
  
  if (positiveScore > negativeScore) return { type: 'positive', label: '积极', icon: '🌸', message: '检测到温暖的情绪，愿美好常伴～' };
  if (negativeScore > positiveScore) return { type: 'negative', label: '消极', icon: '🌧️', message: '感受到你的情绪，树洞在听...' };
  return { type: 'neutral', label: '中性', icon: '🍃', message: '静静聆听你的故事' };
}

// 格式化日期
export function formatDate(date) {
  if (!date) return '';
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${year}年${month}月${day}日 ${hours}:${minutes}`;
}

// 格式化时间
export function formatTime(date) {
  if (!date) return '';
  const d = new Date(date);
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

// 心情映射
export const moodMap = {
  calm: { label: '平静', icon: '😌' },
  happy: { label: '快乐', icon: '😊' },
  sad: { label: '难过', icon: '😢' }
};

// 标签映射
export const tagMap = {
  study: { label: '学业', icon: '📚' },
  work: { label: '工作', icon: '💼' },
  love: { label: '情感', icon: '💕' },
  family: { label: '家庭', icon: '🏠' },
  self: { label: '成长', icon: '🌱' }
};

// 漂流瓶海浪文案
export const waveMessages = [
  '🌊 海浪送来一个瓶子...',
  '🍾 沙滩上发现一个漂流瓶！',
  '🐚 海鸥衔来一个神秘的瓶子...',
  '✨ 月光下，一个瓶子闪烁着微光',
  '🎋 海浪退去，留下一个瓶子'
];