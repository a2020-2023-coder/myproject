<template>
  <div class="story-card">
    <div class="story-meta">
      <div class="meta-left">
        <span class="anonymous-name">🌿 {{ story.anonymousId }}</span>
        <span class="story-mood">{{ story.moodIcon }} {{ story.moodLabel }}</span>
        <span v-if="story.tag" class="story-tag">{{ story.tagIcon }} {{ story.tagLabel }}</span>
      </div>
      <div class="meta-right">
        <span class="story-date">{{ formatDate(story.date) }}</span>
      </div>
    </div>
    
    <p class="story-content">{{ story.content }}</p>
    
    <div class="story-actions">
      <button class="action-btn hug-btn" :class="{ 'hug-loading': hugging }" :disabled="hugging" @click="$emit('hug', story.id)">
        {{ hugging ? '🤗 拥抱中...' : `🤗 ${story.hugs} 个拥抱` }}
      </button>
      <button class="action-btn" @click="$emit('toggle-comment', story.id)">
        💬 {{ story.comments.length }} 条回应
      </button>
      <button class="action-btn" @click="$emit('share', story)">
        🔗 分享
      </button>
      <!-- 删除按钮（仅当有删除权限时显示，由父组件控制） -->
      <button v-if="showDelete" class="action-btn delete-btn" @click="confirmDelete">
        🗑️ 删除
      </button>
      <!-- 收藏按钮 -->
      <button class="action-btn fav-btn" :class="{ 'fav-active': story.favorited }" @click="$emit('toggle-favorite', story.id)">
        {{ story.favorited ? '⭐' : '☆' }} {{ story.favorited ? '已收藏' : '收藏' }}
      </button>
      <!-- 举报按钮 -->
      <button class="action-btn report-btn" @click="showReport = true">
        ⚠️ 举报
      </button>
    </div>

    <ReportModal
      v-if="showReport"
      :visible="showReport"
      targetType="story"
      :targetId="story.id"
      :token="token"
      @close="showReport = false"
    />

    <CommentSection
      v-if="showComment"
      :comments="story.comments"
      :storyId="story.id"
      @add-comment="$emit('add-comment', $event)"
    />
  </div>
</template>

<script>
import { formatDate } from '@/utils/helpers';
import CommentSection from './CommentSection.vue';
import ReportModal from './ReportModal.vue';

export default {
  name: 'StoryCard',
  components: { CommentSection, ReportModal },
  props: {
    story: Object,
    showComment: Boolean,
    showDelete: {
      type: Boolean,
      default: false
    },
    token: {
      type: String,
      default: ''
    },
    hugging: {
      type: Boolean,
      default: false
    }
  },
  emits: ['hug', 'toggle-comment', 'share', 'add-comment', 'delete', 'toggle-favorite'],
  data() {
    return {
      showReport: false
    };
  },
  methods: {
    formatDate,
    confirmDelete() {
      if (confirm('⚠️ 确定删除这条树洞吗？\n\n删除后所有评论也会被删除，此操作不可恢复！')) {
        this.$emit('delete', this.story.id);
      }
    }
  }
};
</script>

<style scoped>
.story-card {
  background: #fefcf8;
  border-radius: 1.5rem;
  padding: 1.2rem 1.5rem;
  border: 1px solid #f2eadf;
  transition: all 0.2s;
}

.story-card:hover {
  border-color: #e5d5c2;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.05);
}

.story-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.8rem;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.meta-left {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  flex-wrap: wrap;
}

.anonymous-name {
  font-weight: 600;
  color: #7f6955;
  background: #f0e8df;
  padding: 0.2rem 0.7rem;
  border-radius: 20px;
  font-size: 0.7rem;
}

.story-mood, .story-tag {
  font-size: 0.7rem;
  color: #aa947c;
  background: #f5efe8;
  padding: 0.15rem 0.6rem;
  border-radius: 20px;
}

.story-date {
  color: #b5a088;
  font-size: 0.7rem;
}

.story-content {
  font-size: 0.95rem;
  line-height: 1.55;
  color: #2f2922;
  white-space: pre-wrap;
  margin-bottom: 0.8rem;
}

.story-actions {
  display: flex;
  gap: 1.2rem;
  border-top: 1px dashed #eee3d6;
  padding-top: 0.8rem;
  flex-wrap: wrap;
}

.action-btn {
  background: transparent;
  border: none;
  font-size: 0.8rem;
  color: #937b61;
  cursor: pointer;
  padding: 0.2rem 0.8rem;
  border-radius: 30px;
  transition: all 0.2s;
}

.action-btn:hover {
  background: #f3ede6;
  color: #5b4430;
}

.delete-btn:hover {
  background: #fde8e4;
  color: #c47a6e;
}

.report-btn:hover {
  background: #fff3e0;
  color: #e65100;
}

.fav-btn:hover {
  background: #fff8e1;
  color: #f9a825;
}

.fav-active {
  color: #f9a825;
}

.hug-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  background: #f3ede6;
}

.hug-loading {
  animation: hug-pulse 1s ease-in-out infinite;
}

@keyframes hug-pulse {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}
</style>