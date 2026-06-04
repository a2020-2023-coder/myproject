<template>
  <div class="comment-section">
    <div class="comment-list">
      <div v-for="(comment, idx) in comments" :key="idx" class="comment-item" :class="{ 'comment-deleted': comment.storyDeleted }">
        <div class="comment-main">
          <span class="commenter">🍃 {{ comment.username || comment.anonymousId }}</span>
          <span v-if="comment.storyDeleted" class="deleted-tag">原树洞已删除</span>
          <span class="comment-text">{{ comment.content }}</span>
          <span class="comment-time">{{ formatTime(comment.time) }}</span>
        </div>
        <button class="comment-report-btn" @click="reportCommentId = comment.id" title="举报">⚠️</button>
      </div>
    </div>
    <ReportModal
      v-if="reportCommentId"
      :visible="!!reportCommentId"
      targetType="comment"
      :targetId="reportCommentId"
      :token="token"
      @close="reportCommentId = null"
    />

    <div class="comment-input">
      <input 
        type="text" 
        v-model="newComment" 
        placeholder="写下你的回应..."
        maxlength="200"
        @keyup.enter="addComment"
      >
      <button @click="addComment">发送</button>
    </div>
  </div>
</template>

<script>
import { formatTime } from '@/utils/helpers';
import ReportModal from './ReportModal.vue';

export default {
  name: 'CommentSection',
  components: { ReportModal },
  props: {
    comments: Array,
    storyId: Number,
    token: {
      type: String,
      default: ''
    }
  },
  emits: ['add-comment'],
  data() {
    return {
      newComment: '',
      reportCommentId: null
    };
  },
  methods: {
    formatTime,
    addComment() {
      if (!this.newComment.trim()) return;
      this.$emit('add-comment', { storyId: this.storyId, content: this.newComment });
      this.newComment = '';
    }
  }
};
</script>

<style scoped>
.comment-section {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #f0e6da;
}

.comment-list {
  max-height: 200px;
  overflow-y: auto;
  margin-bottom: 0.8rem;
}

.comment-item {
  background: #f9f5ef;
  padding: 0.5rem 0.8rem;
  border-radius: 1rem;
  margin-bottom: 0.5rem;
  font-size: 0.8rem;
  display: flex;
  align-items: flex-start;
  gap: 0.4rem;
}

.comment-main {
  flex: 1;
}

.commenter {
  font-weight: 600;
  color: #8b6b4a;
  margin-right: 0.5rem;
}

.comment-text {
  color: #4a3b2c;
}

.comment-time {
  font-size: 0.65rem;
  color: #b5a088;
  margin-left: 0.5rem;
}

.comment-input {
  display: flex;
  gap: 0.5rem;
}

.comment-input input {
  flex: 1;
  padding: 0.5rem 0.8rem;
  border: 1px solid #e9dfd3;
  border-radius: 2rem;
  font-size: 0.8rem;
  background: #fefcf8;
}

.comment-input input:focus {
  outline: none;
  border-color: #c6a87b;
}

.comment-input button {
  background: #dccfbe;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 2rem;
  font-size: 0.75rem;
  cursor: pointer;
}

.comment-input button:hover {
  background: #c6b69e;
}

.comment-deleted {
  opacity: 0.6;
  border-left: 2px solid #d4a574;
}

.deleted-tag {
  font-size: 0.65rem;
  color: #b8860b;
  background: #fff8e1;
  padding: 0.1rem 0.4rem;
  border-radius: 0.5rem;
  margin-right: 0.4rem;
}

.comment-report-btn {
  background: none;
  border: none;
  font-size: 0.7rem;
  cursor: pointer;
  opacity: 0.4;
  padding: 0.1rem;
  flex-shrink: 0;
}

.comment-report-btn:hover {
  opacity: 1;
}
</style>