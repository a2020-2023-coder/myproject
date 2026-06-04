<template>
  <div v-if="visible" class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content large">
      <div class="modal-header">
        <h3>📖 我的树洞</h3>
        <button @click="$emit('close')" class="close-btn">×</button>
      </div>
      <div class="modal-body my-stories-list">
        <EmptyState
          v-if="stories.length === 0"
          icon="📝"
          title="你还没有发布过树洞"
          description="写一个秘密，开始你的树洞之旅吧"
          action="📮 去发布第一条"
          @action="$emit('close')"
        />
        <div v-for="story in stories" :key="story.id" class="my-story-item">
          <p class="my-story-content">{{ story.content }}</p>
          <div class="my-story-meta">
            <span>{{ story.moodIcon }} {{ story.moodLabel }}</span>
            <span>🤗 {{ story.hugs }} 个拥抱</span>
            <span>💬 {{ story.comments ? story.comments.length : 0 }} 条回应</span>
            <span>{{ formatDate(story.created_at || story.date) }}</span>
          </div>
          <div class="my-story-actions">
            <button class="edit-btn" @click="openEditModal(story)">✏️ 编辑</button>
            <button class="delete-btn" @click="confirmDelete(story.id)">🗑️ 删除</button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 编辑弹窗 -->
  <div v-if="showEditModal" class="modal-overlay" @click.self="showEditModal = false">
    <div class="modal-content">
      <div class="modal-header">
        <h3>✏️ 编辑树洞</h3>
        <button @click="showEditModal = false" class="close-btn">×</button>
      </div>
      <div class="modal-body">
        <textarea
          v-model="editContent"
          placeholder="修改你的心事..."
          rows="5"
          class="edit-textarea"
        ></textarea>

        <div class="edit-mood-selector">
          <span class="edit-label">💭 心情</span>
          <div class="edit-options">
            <button
              v-for="mood in moods"
              :key="mood.value"
              :class="['mood-btn', { active: editMood === mood.value }]"
              @click="editMood = mood.value"
            >{{ mood.icon }} {{ mood.label }}</button>
          </div>
        </div>

        <div class="edit-tag-selector">
          <span class="edit-label">🏷️ 标签</span>
          <div class="edit-options">
            <button
              v-for="tag in tags"
              :key="tag.value"
              :class="['tag-btn', { active: editTag === tag.value }]"
              @click="editTag = editTag === tag.value ? '' : tag.value"
            >{{ tag.icon }} {{ tag.label }}</button>
          </div>
        </div>

        <label class="checkbox-label">
          <input type="checkbox" v-model="editIsBottle">
          <span>🍾 投入漂流瓶</span>
        </label>

        <div class="edit-actions">
          <button @click="saveEdit" class="save-btn">保存修改</button>
          <button @click="showEditModal = false" class="cancel-btn">取消</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { formatDate } from '@/utils/helpers';
import { request } from '@/utils/request';
import EmptyState from './EmptyState.vue';

export default {
  name: 'MyStoriesModal',
  components: { EmptyState },
  props: {
    visible: Boolean,
    stories: Array,
    token: String
  },
  emits: ['close', 'story-deleted', 'story-updated'],
  data() {
    return {
      showEditModal: false,
      saving: false,
      editContent: '',
      editMood: 'calm',
      editTag: '',
      editIsBottle: false,
      editingStoryId: null,
      moods: [
        { value: 'calm', icon: '😌', label: '平静' },
        { value: 'happy', icon: '😊', label: '快乐' },
        { value: 'sad', icon: '😢', label: '难过' }
      ],
      tags: [
        { value: 'study', icon: '📚', label: '学业' },
        { value: 'work', icon: '💼', label: '工作' },
        { value: 'love', icon: '💕', label: '情感' },
        { value: 'family', icon: '🏠', label: '家庭' },
        { value: 'self', icon: '🌱', label: '成长' }
      ]
    };
  },
  methods: {
    formatDate,
    
    openEditModal(story) {
      this.editingStoryId = story.id;
      this.editContent = story.content;
      this.editMood = story.mood || 'calm';
      this.editTag = story.tag || '';
      this.editIsBottle = story.isBottle || false;
      this.showEditModal = true;
    },
    
    async saveEdit() {
      if (this.saving) return;
      if (!this.editContent.trim()) {
        alert('内容不能为空');
        return;
      }

      this.saving = true;
      try {
        const data = await request(`/api/stories/${this.editingStoryId}`, {
          method: 'PUT',
          body: JSON.stringify({
            content: this.editContent,
            mood: this.editMood,
            tag: this.editTag,
            isBottle: this.editIsBottle
          })
        });

        if (data.success) {
          this.showEditModal = false;
          this.$emit('story-updated');
          alert('修改成功');
        } else {
          alert(data.message);
        }
      } catch (error) {
        alert(error.message || '修改失败，请重试');
      } finally {
        this.saving = false;
      }
    },
    
    async confirmDelete(storyId) {
      if (!confirm('确定删除这条树洞吗？删除后无法恢复！')) return;
      
      try {
        const data = await request(`/api/stories/${storyId}`, {
          method: 'DELETE'
        });

        if (data.success) {
          this.$emit('story-deleted');
          alert('删除成功');
        } else {
          alert(data.message);
        }
      } catch (error) {
        alert('删除失败，请重试');
      }
    }
  }
};
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.modal-content {
  background: #fffef7;
  border-radius: 1.5rem;
  width: 90%;
  max-width: 400px;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
}

.modal-content.large {
  max-width: 600px;
  max-height: 70vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.2rem 1.5rem;
  background: #2e241f;
  color: #fdf8ed;
}

.modal-header h3 {
  margin: 0;
  font-size: 1.2rem;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #fdf8ed;
  opacity: 0.7;
}

.close-btn:hover {
  opacity: 1;
}

.modal-body {
  padding: 1.5rem;
}

.my-stories-list {
  max-height: 60vh;
  overflow-y: auto;
}

.empty-my-stories {
  text-align: center;
  padding: 2rem;
  color: #ab9a86;
}

.empty-my-stories .hint {
  font-size: 0.8rem;
  margin-top: 0.5rem;
}

.my-story-item {
  background: #fefaf5;
  border-radius: 1rem;
  padding: 1rem;
  margin-bottom: 1rem;
  border: 1px solid #f2eadf;
}

.my-story-content {
  font-size: 0.9rem;
  color: #2f2922;
  margin-bottom: 0.5rem;
  line-height: 1.5;
}

.my-story-meta {
  display: flex;
  gap: 0.8rem;
  font-size: 0.7rem;
  color: #b5a088;
  flex-wrap: wrap;
}

/* 新增样式 */
.my-story-actions {
  display: flex;
  gap: 0.8rem;
  margin-top: 0.8rem;
  padding-top: 0.8rem;
  border-top: 1px solid #f0e6da;
}

.edit-btn, .delete-btn {
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.7rem;
  cursor: pointer;
  border: none;
}

.edit-btn {
  background: #e8f4f8;
  color: #2c5f8a;
}

.edit-btn:hover {
  background: #d4eaf5;
}

.delete-btn {
  background: #fde8e4;
  color: #c47a6e;
}

.delete-btn:hover {
  background: #f5cdc4;
}

.edit-textarea {
  width: 100%;
  border: 1.5px solid #e9dfd3;
  border-radius: 1rem;
  padding: 0.8rem;
  font-size: 0.9rem;
  font-family: inherit;
  resize: vertical;
  margin-bottom: 1rem;
}

.edit-actions {
  display: flex;
  gap: 1rem;
}

.save-btn, .cancel-btn {
  flex: 1;
  padding: 0.6rem;
  border-radius: 2rem;
  font-size: 0.85rem;
  cursor: pointer;
  border: none;
}

.save-btn {
  background: #5c4b3a;
  color: white;
}

.save-btn:hover {
  background: #3f3225;
}

.cancel-btn {
  background: #f0e8df;
  color: #8b6b4a;
}

.cancel-btn:hover {
  background: #e5d5c2;
}

.edit-mood-selector, .edit-tag-selector {
  margin-bottom: 0.8rem;
}

.edit-label {
  font-size: 0.8rem;
  color: #8b6b4a;
  font-weight: 600;
  margin-bottom: 0.4rem;
  display: block;
}

.edit-options {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.3rem;
}

.mood-btn, .tag-btn {
  padding: 0.3rem 0.7rem;
  border-radius: 1.5rem;
  border: 1px solid #e9dfd3;
  background: #fefcf8;
  font-size: 0.75rem;
  cursor: pointer;
  transition: all 0.2s;
}

.mood-btn.active {
  background: #e8f4f8;
  border-color: #2c5f8a;
  color: #2c5f8a;
}

.tag-btn.active {
  background: #fde8e4;
  border-color: #c47a6e;
  color: #c47a6e;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.8rem;
  color: #5a4a3a;
  margin-bottom: 1rem;
  cursor: pointer;
}

.checkbox-label input[type="checkbox"] {
  accent-color: #8b6b4a;
}
</style>