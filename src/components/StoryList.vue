<template>
  <div class="stories-section">
    <div class="section-header">
      <h3>🌙 树洞回响</h3>
      <span class="story-count">{{ totalElements }} 个秘密</span>
    </div>

    <div class="filter-tabs">
      <button 
        v-for="filter in filters" 
        :key="filter.value"
        :class="['filter-btn', { active: currentFilter === filter.value }]"
        @click="$emit('change-filter', filter.value)"
      >
        {{ filter.icon }} {{ filter.label }}
      </button>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="loading-spinner">🍃</div>
      <p>加载中...</p>
    </div>

    <EmptyState
      v-else-if="stories.length === 0"
      icon="🌳"
      title="树洞还空空的"
      description="写下第一个秘密，让它漂进树洞吧"
      action="📮 发布第一条树洞"
      @action="$emit('go-publish')"
    />

    <div v-else class="stories-list">
      <StoryCard
        v-for="story in stories"
        :key="story.id"
        :story="story"
        :show-comment="showCommentId === story.id"
        :token="token"
        :hugging="!!huggingIds[story.id]"
        @hug="$emit('hug', $event)"
        @toggle-comment="$emit('toggle-comment', $event)"
        @share="$emit('share', $event)"
        @add-comment="$emit('add-comment', $event)"
        @toggle-favorite="$emit('toggle-favorite', $event)"
      />
    </div>
<!-- 完整分页组件 -->
<div v-if="totalPages > 1" class="pagination-container">
  <!-- 每页显示条数选择 -->
  <div class="page-size-selector">
    <span>每页显示：</span>
    <select :value="pageSize" @change="$emit('change-page-size', parseInt($event.target.value))">
      <option :value="10">10条</option>
      <option :value="20">20条</option>
      <option :value="50">50条</option>
    </select>
  </div>
  
  <!-- 页码按钮 -->
  <div class="pagination">
    <button 
      class="page-btn" 
      :disabled="currentPage === 1"
      @click="$emit('change-page', currentPage - 1)"
    >
      &lt;
    </button>
    
    <button 
      v-for="page in pageNumbers" 
      :key="page"
      :class="['page-btn', { active: currentPage === page }]"
      @click="typeof page === 'number' && $emit('change-page', page)"
    >
      {{ page }}
    </button>
    
    <button 
      class="page-btn" 
      :disabled="currentPage === totalPages"
      @click="$emit('change-page', currentPage + 1)"
    >
      &gt;
    </button>
  </div>
  
  <!-- 跳转指定页码 -->
  <div class="page-jump">
    <span>跳转到</span>
    <input 
      type="number" 
      v-model.number="jumpPage" 
      :min="1" 
      :max="totalPages"
      @keyup.enter="jumpToPage"
    />
    <span>页</span>
    <button @click="jumpToPage" class="jump-btn">GO</button>
  </div>
</div>
    
       
  </div>
</template>

<script>
import StoryCard from './StoryCard.vue';
import EmptyState from './EmptyState.vue';

export default {
  name: 'StoryList',
  components: { StoryCard, EmptyState },
  props: {
    stories: Array,
    filters: Array,
    currentFilter: String,
    showCommentId: Number,
    loading: Boolean,
    currentPage: {
      type: Number,
      default: 1
    },
    totalPages: {
      type: Number,
      default: 1
    },
    totalElements: {
      type: Number,
      default: 0
    },
    pageSize: {
      type: Number,
      default: 10
    },
    token: {
      type: String,
      default: ''
    },
    huggingIds: {
      type: Object,
      default: () => ({})
    }
  },
  emits: ['change-filter', 'hug', 'toggle-comment', 'share', 'add-comment', 'change-page', 'change-page-size', 'toggle-favorite'],
  data() {
    return {
      jumpPage: 1
    };
  },
  computed: {
    pageNumbers() {
      const pages = [];
      const maxVisible = 5; // 最多显示5个页码按钮
      let startPage = Math.max(1, this.currentPage - Math.floor(maxVisible / 2));
      let endPage = Math.min(this.totalPages, startPage + maxVisible - 1);
      
      // 调整起始页
      if (endPage - startPage + 1 < maxVisible) {
        startPage = Math.max(1, endPage - maxVisible + 1);
      }
      
      for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
      }
      
      // 添加省略号标记（如果需要）
      if (startPage > 1) {
        pages.unshift('...');
        pages.unshift(1);
      }
      if (endPage < this.totalPages) {
        pages.push('...');
        pages.push(this.totalPages);
      }
      
      return pages;
    }
  },
  watch: {
    currentPage(val) {
      this.jumpPage = val;
    }
  },
  methods: {
    jumpToPage() {
      let page = this.jumpPage;
      if (page < 1) page = 1;
      if (page > this.totalPages) page = this.totalPages;
      if (page !== this.currentPage) {
        this.$emit('change-page', page);
      }
    }
  }
};
</script>

<style scoped>
.stories-section {
  padding: 1.5rem 2rem 2rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 1rem;
  border-left: 4px solid #dbbf94;
  padding-left: 1rem;
}

.section-header h3 {
  font-size: 1.3rem;
  font-weight: 600;
  color: #2c241e;
}

.story-count {
  font-size: 0.75rem;
  background: #f0e9e0;
  padding: 0.2rem 0.7rem;
  border-radius: 30px;
}

.filter-tabs {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
}

.filter-btn {
  background: #f3ede5;
  border: none;
  padding: 0.3rem 1rem;
  border-radius: 30px;
  font-size: 0.75rem;
  cursor: pointer;
}

.filter-btn.active {
  background: #dccfbe;
  font-weight: 500;
}

.stories-list {
  display: flex;
  flex-direction: column;
  gap: 1.3rem;
}

.empty-state {
  text-align: center;
  padding: 3rem 1.5rem;
  background: #fefaf5;
  border-radius: 2rem;
  color: #ab9a86;
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 0.8rem;
}

.loading-state {
  text-align: center;
  padding: 3rem;
  color: #ab9a86;
}

.loading-spinner {
  font-size: 2rem;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 分页组件样式 */
.pagination-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid #f0e6da;
}

.page-size-selector {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.75rem;
  color: #8b7558;
}

.page-size-selector select {
  padding: 0.3rem 0.5rem;
  border: 1px solid #e9dfd3;
  border-radius: 0.5rem;
  background: white;
  cursor: pointer;
}

.pagination {
  display: flex;
  gap: 0.3rem;
  align-items: center;
  flex-wrap: wrap;
}

.page-btn {
  min-width: 32px;
  height: 32px;
  padding: 0 0.5rem;
  background: #f3ede5;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.2s;
}

.page-btn:hover:not(:disabled):not(.active) {
  background: #e2d5c6;
}

.page-btn.active {
  background: #5c4b3a;
  color: white;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-jump {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.75rem;
  color: #8b7558;
}

.page-jump input {
  width: 50px;
  padding: 0.3rem;
  border: 1px solid #e9dfd3;
  border-radius: 0.5rem;
  text-align: center;
}

.page-jump input:focus {
  outline: none;
  border-color: #c6a87b;
}

.jump-btn {
  padding: 0.3rem 0.6rem;
  background: #f0e8df;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.7rem;
  cursor: pointer;
}

.jump-btn:hover {
  background: #e5d5c2;
}

@media (max-width: 550px) {
  .stories-section {
    padding: 1.5rem;
  }
  
  .pagination-container {
    flex-direction: column;
    align-items: center;
  }
  
  .pagination {
    justify-content: center;
  }
  
  .page-btn {
    min-width: 28px;
    height: 28px;
    font-size: 0.7rem;
  }
}
</style>