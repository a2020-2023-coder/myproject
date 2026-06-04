<template>
  <div class="input-section">
    <div class="editor-wrapper">
      <textarea
        v-model="localContent"
        placeholder="此刻的心情..."
        maxlength="1000"
        rows="5"
        class="story-input"
        :class="charCountClass"
        @input="onInput"
      ></textarea>
      <div class="char-counter" :class="charCountClass">
        {{ localContent.length }}/{{ maxLength }}字
        <span v-if="remainingChars <= 50" class="char-warning">⚠️ 剩余{{ remainingChars }}字</span>
      </div>
      <div v-if="sentimentResult" class="sentiment-hint" :class="sentimentResult.type">
        {{ sentimentResult.icon }} {{ sentimentResult.message }}
      </div>
    </div>

    <div class="mood-selector">
      <span class="mood-label">💭 当前心情</span>
      <div class="mood-options">
        <button
          v-for="mood in moods"
          :key="mood.value"
          :class="['mood-btn', { active: localMood === mood.value }]"
          @click="localMood = mood.value"
        >
          {{ mood.icon }} {{ mood.label }}
        </button>
      </div>
    </div>

    <div class="tag-selector">
      <span class="tag-label">🏷️ 添加标签</span>
      <div class="tag-options">
        <button
          v-for="tag in tags"
          :key="tag.value"
          :class="['tag-btn', { active: localTag === tag.value }]"
          @click="localTag = tag.value"
        >
          {{ tag.icon }} {{ tag.label }}
        </button>
      </div>
    </div>

    <div class="capsule-option">
      <label class="checkbox-label">
        <input type="checkbox" v-model="localIsCapsule">
        <span>⏰ 设为时光胶囊（3个月后自动转为公开树洞）</span>
      </label>
    </div>

    <div class="bottle-option">
      <label class="checkbox-label">
        <input type="checkbox" v-model="localIsBottle">
        <span>🍾 投入漂流瓶（让陌生人随机捞到你的心事）</span>
      </label>
    </div>

    <button class="publish-btn" :disabled="isOverLimit" @click="publish">
      📮 把心事投放树洞
      <span v-if="isOverLimit" class="disabled-tip">（内容过长）</span>
    </button>
  </div>
</template>

<script>
import { analyzeSentiment } from '@/utils/helpers';

export default {
  name: 'StoryInput',
  props: {
    moods: Array,
    tags: Array
  },
  emits: ['publish'],
  data() {
    return {
      localContent: '',
      localMood: 'calm',
      localTag: '',
      localIsCapsule: false,
      localIsBottle: false,
      sentimentResult: null,
      maxLength: 1000
    };
  },
  computed: {
    // 剩余字符数
    remainingChars() {
      return this.maxLength - this.localContent.length;
    },
    // 是否超出限制
    isOverLimit() {
      return this.localContent.length > this.maxLength;
    },
    // 字数统计样式类
    charCountClass() {
      const len = this.localContent.length;
      if (len >= this.maxLength) return 'danger';
      if (len >= this.maxLength - 50) return 'warning';
      return '';
    }
  },
  methods: {
    onInput() {
      const text = this.localContent.trim();
      if (text.length > 10) {
        this.sentimentResult = analyzeSentiment(text);
      } else {
        this.sentimentResult = null;
      }
    },
    publish() {
      if (this.isOverLimit) {
        this.$emit('publish', null);
        return;
      }
      
      if (!this.localContent.trim()) {
        this.$emit('publish', null);
        return;
      }
      
      this.$emit('publish', {
        content: this.localContent,
        mood: this.localMood,
        tag: this.localTag,
        isCapsule: this.localIsCapsule,
        isBottle: this.localIsBottle
      });
      
      // 清空表单
      this.localContent = '';
      this.localMood = 'calm';
      this.localTag = '';
      this.localIsCapsule = false;
      this.localIsBottle = false;
      this.sentimentResult = null;
    }
  }
};
</script>

<style scoped>
.input-section {
  padding: 0 2rem 1.5rem 2rem;
  border-bottom: 1px solid #f0e6da;
}

.editor-wrapper {
  position: relative;
  margin-bottom: 1.2rem;
}

.story-input {
  width: 100%;
  border: 1.5px solid #e9dfd3;
  border-radius: 1.5rem;
  padding: 1rem 1.2rem;
  font-size: 0.95rem;
  font-family: inherit;
  resize: vertical;
  background: #fefcf8;
  transition: all 0.2s;
}

.story-input:focus {
  outline: none;
  border-color: #c6a87b;
  box-shadow: 0 0 0 3px rgba(198, 168, 123, 0.2);
}

/* 字数接近上限时的样式 */
.story-input.warning {
  border-color: #f0ad4e;
  background: #fff8e7;
}

.story-input.danger {
  border-color: #d9534f;
  background: #fff5f5;
}

.char-counter {
  position: absolute;
  bottom: 0.6rem;
  right: 1rem;
  font-size: 0.7rem;
  color: #b9aa99;
  background: rgba(255, 254, 247, 0.9);
  padding: 0.1rem 0.4rem;
  border-radius: 20px;
  transition: all 0.2s;
}

.char-counter.warning {
  color: #f0ad4e;
  background: #fff8e7;
}

.char-counter.danger {
  color: #d9534f;
  background: #fff5f5;
  font-weight: bold;
}

.char-warning {
  margin-left: 0.3rem;
  font-size: 0.65rem;
}

.sentiment-hint {
  margin-top: 0.5rem;
  font-size: 0.7rem;
  padding: 0.2rem 0.6rem;
  border-radius: 20px;
  display: inline-block;
}

.sentiment-hint.positive {
  color: #5a8f6c;
  background: #e8f3ec;
}

.sentiment-hint.negative {
  color: #c47a6e;
  background: #fde8e4;
}

.sentiment-hint.neutral {
  color: #b29a7a;
  background: #f5efe7;
}

.mood-selector, .tag-selector {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
  margin: 1rem 0;
}

.mood-label, .tag-label {
  font-size: 0.85rem;
  font-weight: 500;
  color: #5b4b3a;
}

.mood-options, .tag-options {
  display: flex;
  gap: 0.6rem;
  flex-wrap: wrap;
}

.mood-btn, .tag-btn {
  background: #f3ede5;
  border: none;
  padding: 0.4rem 1rem;
  border-radius: 40px;
  font-size: 0.85rem;
  color: #4a3b2c;
  cursor: pointer;
  transition: all 0.2s;
}

.mood-btn.active, .tag-btn.active {
  background: #dccfbe;
  color: #2e241f;
}

.mood-btn:hover, .tag-btn:hover {
  background: #e2d5c6;
}

.capsule-option, .bottle-option {
  margin: 0.5rem 0;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.8rem;
  color: #8b7558;
  cursor: pointer;
}

.publish-btn {
  background: #5c4b3a;
  color: white;
  width: 100%;
  padding: 0.9rem;
  border: none;
  border-radius: 3rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  margin-top: 1rem;
}

.publish-btn:hover:not(:disabled) {
  background: #3f3225;
  transform: scale(0.98);
}

.publish-btn:disabled {
  background: #b9aa99;
  cursor: not-allowed;
  opacity: 0.7;
}

.disabled-tip {
  font-size: 0.8rem;
  font-weight: normal;
  margin-left: 0.3rem;
}

@media (max-width: 550px) {
  .input-section {
    padding: 1.5rem;
  }
}
</style>