<template>
  <div class="treehole-container">
    <div class="treehole-card">
      
      <!-- UserBar 用户栏 - 带背景容器 -->
      <div class="user-bar-wrapper">
        <UserBar
          :isLoggedIn="isLoggedIn"
          :currentUser="currentUser"
          :unreadCount="bottleUnreadCount"
          @show-login="showLoginModal = true"
          @show-register="showRegisterModal = true"
          @show-my-stories="openMyStories"
          @show-bottle-replies="() => loadBottleConversations(true)"
          @logout="logout"
        />
      </div>
      
      <div class="card-header">
        <div class="title-section">
          <h1>🌳 心之树洞</h1>
          <p class="subtitle">在这里，把不便诉说的心事和故事，悄悄地写进树洞里。没人知道你是谁</p>
        </div>
      </div>

      <!-- 搜索栏 + 高级筛选 -->
      <div class="search-bar-container">
        <div class="search-bar">
          <input
            type="text"
            v-model="searchKeyword"
            placeholder="🔍 搜索树洞内容..."
            @keyup.enter="searchStories"
          />
          <button @click="toggleAdvancedSearch" class="search-btn">
            {{ showAdvancedSearch ? '收起' : '高级筛选' }}
          </button>
          <button @click="searchStories" class="search-btn">搜索</button>
          <button v-if="isSearchMode" @click="clearSearch" class="clear-btn">清除</button>
        </div>

        <!-- 高级筛选面板 -->
        <div v-if="showAdvancedSearch" class="advanced-search">
          <div class="filter-row">
            <div class="filter-group">
              <label>心情：</label>
              <select v-model="filterMood">
                <option value="all">全部心情</option>
                <option value="happy">😊 快乐</option>
                <option value="calm">😌 平静</option>
                <option value="sad">😢 难过</option>
              </select>
            </div>

            <div class="filter-group">
              <label>标签：</label>
              <select v-model="filterTag">
                <option value="all">全部标签</option>
                <option value="study">📚 学业</option>
                <option value="work">💼 工作</option>
                <option value="love">💕 情感</option>
                <option value="family">🏠 家庭</option>
                <option value="self">🌱 成长</option>
              </select>
            </div>

            <div class="filter-group">
              <label>开始日期：</label>
              <input type="date" v-model="filterStartDate">
            </div>

            <div class="filter-group">
              <label>结束日期：</label>
              <input type="date" v-model="filterEndDate">
            </div>
          </div>
        </div>
      </div>

      <div class="story-list-wrapper">
        <StoryList
          :stories="filteredStories"
          :filters="filters"
          :currentFilter="currentFilter"
          :showCommentId="showCommentId"
          :loading="loading"
          :currentPage="currentPage"
          :totalPages="totalPages"
          :totalElements="totalElements"
          :pageSize="pageSize"
          :token="token"
          :huggingIds="huggingIds"
          @change-filter="handleFilterChange"
          @change-page="changePage"
          @change-page-size="changePageSize"
          @hug="hugStory"
          @toggle-comment="toggleComment"
          @share="shareStory"
          @add-comment="addComment"
          @toggle-favorite="toggleFavorite"
        />
      </div>

      <div class="footer-note">
        <span>💬 每一个心事都值得被温柔以待</span>
      </div>

      <EmotionDashboard :stats="emotionStats.stats" :totalCount="emotionStats.total" :isLoggedIn="isLoggedIn" @show-login="showLoginModal = true" />
      <BottleEntrance @pick-bottle="pickBottle" />

      <StoryInput
        :moods="moods"
        :tags="tags"
        @publish="handlePublish"
      />
    </div>

    <!-- 弹窗组件 -->
    <LoginModal
      :visible="showLoginModal"
      :loading="loggingIn"
      @close="showLoginModal = false"
      @submit="handleLogin"
      @switch-to-register="switchToRegister"
    />
    
    <RegisterModal
      :visible="showRegisterModal"
      :loading="registering"
      @close="showRegisterModal = false"
      @submit="handleRegister"
      @switch-to-login="switchToLogin"
    />
    
    <MyStoriesModal
      :visible="showMyStoriesModal"
      :stories="myStories"
      :token="token"
      @close="showMyStoriesModal = false"
      @story-deleted="refreshMyStories"
      @story-updated="refreshMyStories"
    />
    
    <BottleModal
      :visible="showBottleModal"
      :loading="bottleLoading"
      :bottle="currentBottle"
      @close="closeBottleModal"
      @hug="giveBottleHug"
      @reply="sendBottleReply"
    />
    
    <!-- 漂流瓶对话弹窗 -->
    <div v-if="showBottleRepliesModal" class="modal-overlay" @click.self="showBottleRepliesModal = false">
      <div class="modal-content large">
        <div class="modal-header">
          <h3>📬 漂流瓶对话</h3>
          <button @click="showBottleRepliesModal = false" class="close-btn">×</button>
        </div>
        <div class="modal-body">
          <EmptyState
            v-if="bottleConversations.length === 0"
            icon="🍾"
            title="还没有漂流瓶对话"
            description="发布一个漂流瓶，等待陌生人回应吧"
          />
          <div v-for="conv in bottleConversations" :key="conv.storyId" class="conversation-thread">
            <!-- 新回复指示 -->
            <div v-if="conv.hasNewReply" class="new-reply-badge">有新回复</div>
            <!-- 原始漂流瓶 -->
            <div class="thread-original">
              <span class="thread-author">🍾 {{ conv.bottleAuthor || '匿名' }} 的漂流瓶</span>
              <p class="thread-original-content">{{ conv.bottleContent }}</p>
            </div>
            <!-- 对话消息 -->
            <div class="thread-messages">
              <div
                v-for="msg in conv.replies"
                :key="msg.id"
                class="thread-message"
                :class="{ 'thread-message-me': msg.isMe, 'thread-message-other': !msg.isMe }"
              >
                <div class="thread-message-bubble">
                  <span class="thread-message-user">{{ msg.isMe ? '我' : (msg.username || '匿名') }}</span>
                  <p class="thread-message-content">{{ msg.content }}</p>
                  <span class="thread-message-time">{{ formatDate(msg.createdAt) }}</span>
                </div>
              </div>
            </div>
            <!-- 继续漂流输入框 -->
            <div class="thread-reply-box">
              <input
                type="text"
                v-model="replyContent"
                placeholder="写下你的回应，继续漂流..."
                @keyup.enter="continueBottle(conv.storyId)"
                :disabled="replyingTo === conv.storyId && sendingReply"
              />
              <button
                @click="continueBottle(conv.storyId)"
                :disabled="replyingTo === conv.storyId && sendingReply"
              >🌊 漂回</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 个人资料弹窗 -->
    <ProfileModal
      :visible="showProfileModal"
      :user="currentUser"
      :token="token"
      @close="showProfileModal = false"
      @password-changed="handlePasswordChanged"
    />
    
    <ToastMessage :visible="showToast" :message="toastMessage" />
  </div>
</template>

<script>
import UserBar from './UserBar.vue';
import EmotionDashboard from './EmotionDashboard.vue';
import BottleEntrance from './BottleEntrance.vue';
import StoryInput from './StoryInput.vue';
import StoryList from './StoryList.vue';
import LoginModal from './LoginModal.vue';
import RegisterModal from './RegisterModal.vue';
import MyStoriesModal from './MyStoriesModal.vue';
import BottleModal from './BottleModal.vue';
import ToastMessage from './ToastMessage.vue';
import ProfileModal from './ProfileModal.vue';
import EmptyState from './EmptyState.vue';
import { moodMap, tagMap, waveMessages, sensitiveWords } from '@/utils/helpers';
import { request } from '@/utils/request';

export default {
  name: 'HeartTreehole',
  components: {
    UserBar,
    EmotionDashboard,
    BottleEntrance,
    StoryInput,
    StoryList,
    LoginModal,
    RegisterModal,
    MyStoriesModal,
    BottleModal,
    ToastMessage,
    ProfileModal,
    EmptyState
  },
  data() {
    return {
      showProfileModal: false,
      
      // 登录相关
      isLoggedIn: false,
      currentUser: null,
      token: null,
      showLoginModal: false,
      showRegisterModal: false,
      showMyStoriesModal: false,
      myStories: [],
      
      // 漂流瓶相关
      showBottleModal: false,
      currentBottle: null,
      bottleLoading: false,

      // 防重复点击
      publishing: false,
      sendingReply: false,
      loggingIn: false,
      registering: false,
      
      // 漂流瓶对话相关
      bottleConversations: [],
      showBottleRepliesModal: false,
      replyingTo: null,
      replyContent: '',
      
      // 搜索相关
      searchKeyword: '',
      isSearchMode: false,
      searchResults: [],
      
      // 高级搜索
      showAdvancedSearch: false,
      filterMood: 'all',
      filterTag: 'all',
      filterStartDate: '',
      filterEndDate: '',
      
      // 分页相关
      loading: false,
      currentPage: 1,
      totalPages: 1,
      totalElements: 0,
      pageSize: 5,
      
      // 数据
      moods: [
        { value: 'calm', label: '平静', icon: '😌' },
        { value: 'happy', label: '快乐', icon: '😊' },
        { value: 'sad', label: '难过', icon: '😢' }
      ],
      tags: [
        { value: 'study', label: '学业', icon: '📚' },
        { value: 'work', label: '工作', icon: '💼' },
        { value: 'love', label: '情感', icon: '💕' },
        { value: 'family', label: '家庭', icon: '🏠' },
        { value: 'self', label: '成长', icon: '🌱' }
      ],
      filters: [
        { value: 'all', label: '全部', icon: '🌿' },
        { value: 'my', label: '我的树洞', icon: '📖' }
      ],
      
      stories: [],
      commentTexts: {},
      showCommentId: null,
      currentFilter: 'all',
      
      // 防重复拥抱
      huggingIds: {},

      // UI
      showToast: false,
      toastMessage: '',
      toastTimer: null
    };
  },
  
  computed: {
    bottleUnreadCount() {
      const seen = JSON.parse(localStorage.getItem('bottle_seen') || '[]');
      return this.bottleConversations.filter(c => c.hasNewReply && !seen.includes(c.storyId)).length;
    },

    moodMap() {
      return moodMap;
    },
    
    tagMap() {
      return tagMap;
    },
    
    emotionStats() {
      const now = new Date();
      const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const recentStories = this.stories.filter(s => new Date(s.date) > oneWeekAgo);
      const total = recentStories.length;
      const counts = { calm: 0, happy: 0, sad: 0 };
      recentStories.forEach(s => {
        if (counts[s.mood] !== undefined) counts[s.mood]++;
      });
      
      return {
        total: total,
        stats: [
          { type: 'happy', label: '快乐', icon: '😊', percentage: total === 0 ? 0 : Math.round(counts.happy / total * 100), color: '#ffd89b' },
          { type: 'calm', label: '平静', icon: '😌', percentage: total === 0 ? 0 : Math.round(counts.calm / total * 100), color: '#b8e1d2' },
          { type: 'sad', label: '难过', icon: '😢', percentage: total === 0 ? 0 : Math.round(counts.sad / total * 100), color: '#d4b8d9' }
        ]
      };
    },
    
    filteredStories() {
      if (this.isSearchMode) {
        return this.searchResults;
      }
      if (this.currentFilter === 'all') return this.stories;
      if (this.currentFilter === 'my' && this.isLoggedIn) {
        return this.stories.filter(s => s.userId === this.currentUser?.id);
      }
      return this.stories;
    }
  },
  
  mounted() {
    this.checkAutoLogin();
    this.loadStories(1);
  },
  
  methods: {
    formatDate(date) {
      if (!date) return '';
      const d = new Date(date);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const hours = String(d.getHours()).padStart(2, '0');
      const minutes = String(d.getMinutes()).padStart(2, '0');
      return `${year}/${month}/${day} ${hours}:${minutes}`;
    },
    
    showToastMessage(msg) {
      if (this.toastTimer) clearTimeout(this.toastTimer);
      this.toastMessage = msg;
      this.showToast = true;
      this.toastTimer = setTimeout(() => {
        this.showToast = false;
      }, 2000);
    },
    
    // 切换高级搜索面板
    toggleAdvancedSearch() {
      this.showAdvancedSearch = !this.showAdvancedSearch;
    },
    
    // 改变每页显示条数
    changePageSize(size) {
      this.pageSize = size;
      this.loadStories(1);
    },
    
    // ========== 登录相关 ==========
    async handleLogin(form) {
      if (this.loggingIn) return;
      this.loggingIn = true;
      try {
        const data = await request('/api/login', {
          method: 'POST',
          body: JSON.stringify(form)
        });

        this.token = data.token;
        this.currentUser = data.user;
        this.isLoggedIn = true;
        localStorage.setItem('token', this.token);
        localStorage.setItem('user', JSON.stringify(this.currentUser));
        this.showLoginModal = false;
        this.showToastMessage(`欢迎回来，${this.currentUser.username} 🌸`);
        this.loadStories(1);
        this.loadBottleConversations();
      } catch (error) {
        this.showToastMessage(error.message || '网络连接失败，请检查网络后刷新重试');
      } finally {
        this.loggingIn = false;
      }
    },

    async handleRegister(form) {
      if (this.registering) return;
      this.registering = true;
      try {
        const data = await request('/api/register', {
          method: 'POST',
          body: JSON.stringify({
            username: form.username,
            password: form.password
          })
        });

        this.token = data.token;
        this.currentUser = data.user;
        this.isLoggedIn = true;
        localStorage.setItem('token', this.token);
        localStorage.setItem('user', JSON.stringify(this.currentUser));
        this.showRegisterModal = false;
        this.showToastMessage(`注册成功，欢迎 ${this.currentUser.username} 🎉`);
        this.loadStories(1);
        this.loadBottleConversations();
      } catch (error) {
        this.showToastMessage(error.message || '网络连接失败，请检查网络后刷新重试');
      } finally {
        this.registering = false;
      }
    },

    logout() {
      this.isLoggedIn = false;
      this.currentUser = null;
      this.token = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      this.showToastMessage('已退出登录 👋');
      if (this.currentFilter === 'my') this.currentFilter = 'all';
    },
    
    checkAutoLogin() {
      const token = localStorage.getItem('token');
      const user = localStorage.getItem('user');

      if (token && user) {
        try {
          const parsed = JSON.parse(user);
          if (parsed && parsed.username) {
            this.token = token;
            this.currentUser = parsed;
            this.isLoggedIn = true;
            this.loadBottleConversations();
          } else {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
          }
        } catch {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
    },
    
    switchToRegister() {
      this.showLoginModal = false;
      this.showRegisterModal = true;
    },
    
    switchToLogin() {
      this.showRegisterModal = false;
      this.showLoginModal = true;
    },
    
    handleFilterChange(filter) {
      if (filter === 'my' && !this.isLoggedIn) {
        this.showToastMessage('请先登录查看自己的树洞 🔐');
        this.showLoginModal = true;
        return;
      }
      this.currentFilter = filter;
      this.currentPage = 1;
      if (this.isSearchMode) {
        this.clearSearch();
      }
    },

    changePage(page) {
      if (page < 1 || page > this.totalPages) return;
      this.loadStories(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    
    async refreshMyStories() {
      if (!this.token) return;

      try {
        const data = await request('/api/my-stories');

        this.myStories = data.map(s => ({
          ...s,
          moodIcon: moodMap[s.mood]?.icon || '😌',
          moodLabel: moodMap[s.mood]?.label || '平静'
        }));

        await this.loadStories(1);
      } catch (error) {
        this.showToastMessage('刷新失败，请重试');
      }
    },
    
    async openMyStories() {
      if (!this.token) return;

      try {
        const data = await request('/api/my-stories');

        this.myStories = data.map(s => ({
          ...s,
          moodIcon: moodMap[s.mood]?.icon || '😌',
          moodLabel: moodMap[s.mood]?.label || '平静'
        }));
        this.showMyStoriesModal = true;
      } catch (error) {
        this.showToastMessage('加载失败，请重试');
      }
    },
    
    async loadBottleConversations(showModal = false) {
      if (!this.token) return;

      try {
        const data = await request('/api/bottle/conversations');

        this.bottleConversations = data.conversations || [];

        if (showModal) {
          this.showBottleRepliesModal = true;
          // 标记所有对话为已看
          const seenIds = this.bottleConversations.map(c => c.storyId);
          localStorage.setItem('bottle_seen', JSON.stringify(seenIds));
        }
      } catch (error) {
        if (showModal) this.showToastMessage('加载失败，请重试');
      }
    },

    async continueBottle(storyId) {
      if (!this.replyContent.trim()) {
        this.showToastMessage('写点什么再漂回去吧 💌');
        return;
      }

      this.replyingTo = storyId;
      this.sendingReply = true;
      try {
        await request('/api/bottle/reply/' + storyId, {
          method: 'POST',
          body: JSON.stringify({ replyContent: this.replyContent })
        });

        this.replyContent = '';
        this.showToastMessage('回复已送出 🍾');
        await this.loadBottleConversations();
      } catch (error) {
        this.showToastMessage('发送失败，请检查网络后重试');
      } finally {
        this.sendingReply = false;
        this.replyingTo = null;
      }
    },
    
    async loadStories(page = 1) {
      this.loading = true;
      try {
        const data = await request(`/api/stories/page?page=${page}&size=${this.pageSize}`);

        // 如果已登录，加载收藏状态
        let favoritedIds = new Set();
        if (this.isLoggedIn) {
          try {
            const favData = await request('/api/favorites');
            favoritedIds = new Set(favData.map(f => f.id));
          } catch (e) { /* favorites fetch failed, continue without favorites */ }
        }

        this.stories = data.data.map(s => ({
          ...s,
          moodIcon: moodMap[s.mood]?.icon || '😌',
          moodLabel: moodMap[s.mood]?.label || '平静',
          tagIcon: s.tag ? tagMap[s.tag]?.icon : null,
          tagLabel: s.tag ? tagMap[s.tag]?.label : null,
          favorited: favoritedIds.has(s.id)
        }));

        this.currentPage = data.currentPage;
        this.totalPages = data.totalPages;
        this.totalElements = data.totalElements;
      } catch (error) {
        console.error('加载树洞失败', error);
        this.showToastMessage('网络连接失败，请检查网络后刷新重试');
      } finally {
        this.loading = false;
      }
    },
    
    // 高级搜索
    async searchStories() {
      if (!this.searchKeyword.trim() && this.filterMood === 'all' && 
          this.filterTag === 'all' && !this.filterStartDate && !this.filterEndDate) {
        this.showToastMessage('请输入搜索关键词或选择筛选条件');
        return;
      }
      
      try {
        let url = '/api/stories/advanced-search?';
        const params = [];

        if (this.searchKeyword.trim()) {
          params.push(`keyword=${encodeURIComponent(this.searchKeyword)}`);
        }
        if (this.filterMood !== 'all') {
          params.push(`mood=${this.filterMood}`);
        }
        if (this.filterTag !== 'all') {
          params.push(`tag=${this.filterTag}`);
        }
        if (this.filterStartDate) {
          params.push(`startDate=${this.filterStartDate}`);
        }
        if (this.filterEndDate) {
          params.push(`endDate=${this.filterEndDate}`);
        }

        url += params.join('&');

        const data = await request(url);

        this.searchResults = data.map(s => ({
          ...s,
          moodIcon: moodMap[s.mood]?.icon || '😌',
          moodLabel: moodMap[s.mood]?.label || '平静',
          tagIcon: s.tag ? tagMap[s.tag]?.icon : null,
          tagLabel: s.tag ? tagMap[s.tag]?.label : null
        }));

        this.isSearchMode = true;
        this.showToastMessage(`找到 ${this.searchResults.length} 条相关树洞`);
      } catch (error) {
        this.showToastMessage('搜索失败，请重试');
      }
    },
    
    clearSearch() {
      this.searchKeyword = '';
      this.filterMood = 'all';
      this.filterTag = 'all';
      this.filterStartDate = '';
      this.filterEndDate = '';
      this.isSearchMode = false;
      this.searchResults = [];
      this.showAdvancedSearch = false;
      this.showToastMessage('已清除搜索');
    },
    
    async handlePublish(postData) {
      if (this.publishing) return;
      if (!postData) {
        this.showToastMessage('写点什么再投进树洞吧 🌱');
        return;
      }

      if (!this.isLoggedIn) {
        this.showToastMessage('请先登录再发布树洞 🔐');
        this.showLoginModal = true;
        return;
      }

      const foundWord = sensitiveWords.find(word => postData.content.includes(word));
      if (foundWord) {
        this.showToastMessage(`⚠️ 内容包含敏感词"${foundWord}"，请修改后重试`);
        return;
      }

      this.publishing = true;
      try {
        await request('/api/stories', {
          method: 'POST',
          body: JSON.stringify(postData)
        });

        await this.loadStories(1);
        this.showToastMessage('你的心事已悄悄存入树洞 🌟');
      } catch (error) {
        this.showToastMessage(error.message || '发布失败，请重试');
      } finally {
        this.publishing = false;
      }
    },
    
    async hugStory(id) {
      if (!this.isLoggedIn) {
        this.showToastMessage('请先登录再拥抱 🤗');
        this.showLoginModal = true;
        return;
      }

      if (this.huggingIds[id]) return;
      this.huggingIds[id] = true;

      try {
        await request(`/api/stories/${id}/hug`, {
          method: 'POST'
        });

        const story = this.stories.find(s => s.id === id);
        if (story) {
          story.hugs += 1;
          this.showToastMessage('你给了TA一个温暖的拥抱 🤗');
        }
      } catch (error) {
        this.showToastMessage('操作失败，请检查网络后重试');
      } finally {
        delete this.huggingIds[id];
      }
    },
    
    async toggleFavorite(id) {
      if (!this.isLoggedIn) {
        this.showToastMessage('请先登录再收藏 ⭐');
        this.showLoginModal = true;
        return;
      }

      const story = this.stories.find(s => s.id === id);
      if (!story) return;

      try {
        if (story.favorited) {
          await request(`/api/favorites/${id}`, { method: 'DELETE' });
          story.favorited = false;
          this.showToastMessage('已取消收藏');
        } else {
          await request(`/api/favorites/${id}`, { method: 'POST' });
          story.favorited = true;
          this.showToastMessage('收藏成功 ⭐');
        }
      } catch (error) {
        this.showToastMessage('操作失败');
      }
    },

    toggleComment(id) {
      if (this.showCommentId === id) {
        this.showCommentId = null;
      } else {
        this.showCommentId = id;
      }
    },
    
    async addComment({ storyId, content }) {
      if (!this.isLoggedIn) {
        this.showToastMessage('请先登录再评论 🔐');
        this.showLoginModal = true;
        return;
      }

      try {
        const newComment = await request(`/api/stories/${storyId}/comments`, {
          method: 'POST',
          body: JSON.stringify({ content })
        });

        const story = this.stories.find(s => s.id === storyId);
        if (story) {
          story.comments.push({
            ...newComment,
            username: this.currentUser.username
          });
        }
        this.showToastMessage('你的回应已送达 🌸');
      } catch (error) {
        this.showToastMessage('评论失败，请检查网络后重试');
      }
    },
    
    shareStory(story) {
      const shareText = `【树洞匿名分享】${story.content.substring(0, 50)}${story.content.length > 50 ? '...' : ''} —— 来自心之树洞`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareText).then(() => {
          this.showToastMessage('已复制到剪贴板，可分享给好友 🤝');
        });
      } else {
        this.showToastMessage('分享功能可用，试试复制文字吧 📋');
      }
    },
    
    handlePasswordChanged() {
      this.showToastMessage('密码已修改，请重新登录');
      setTimeout(() => {
        this.logout();
      }, 1500);
    },
    
    async pickBottle() {
      if (!this.isLoggedIn) {
        this.showToastMessage('请先登录再捞漂流瓶 🔐');
        this.showLoginModal = true;
        return;
      }

      this.bottleLoading = true;
      this.showBottleModal = true;
      this.currentBottle = null;

      try {
        const data = await request('/api/bottle/pick');

        this.bottleLoading = false;

        if (data.success) {
          this.currentBottle = data.bottle;
          const randomMsg = waveMessages[Math.floor(Math.random() * waveMessages.length)];
          this.showToastMessage(randomMsg);
        } else {
          this.showToastMessage(data.message || '大海暂时没有漂流瓶，去写一个吧 🍾');
          this.closeBottleModal();
        }
      } catch (error) {
        this.bottleLoading = false;
        this.showToastMessage('捞取失败，请检查网络后重试');
        this.closeBottleModal();
      }
    },
    
    async sendBottleReply(replyContent) {
      if (this.sendingReply) return;
      if (!replyContent.trim()) {
        this.showToastMessage('写点什么再漂回去吧 💌');
        return;
      }

      if (!this.isLoggedIn) {
        this.showToastMessage('请先登录再回应漂流瓶 🔐');
        this.showLoginModal = true;
        return;
      }

      this.sendingReply = true;
      try {
        const data = await request(`/api/bottle/reply/${this.currentBottle.id}`, {
          method: 'POST',
          body: JSON.stringify({ replyContent })
        });

        if (data.success) {
          this.showToastMessage(data.message);
          setTimeout(() => {
            this.closeBottleModal();
          }, 1500);
        } else {
          this.showToastMessage(data.message || '发送失败');
        }
      } catch (error) {
        this.showToastMessage('发送失败，请检查网络后重试');
      } finally {
        this.sendingReply = false;
      }
    },

    async giveBottleHug() {
      if (!this.isLoggedIn) {
        this.showToastMessage('请先登录再给TA拥抱 🤗');
        this.showLoginModal = true;
        return;
      }

      try {
        const data = await request(`/api/bottle/hug/${this.currentBottle.id}`, {
          method: 'POST'
        });

        if (data.success) {
          this.currentBottle.hugs = data.hugs;
          this.showToastMessage('你给了TA一个温暖的拥抱 🤗');
        }
      } catch (error) {
        this.showToastMessage('操作失败，请检查网络后重试');
      }
    },
    
    closeBottleModal() {
      this.showBottleModal = false;
      this.currentBottle = null;
      this.bottleLoading = false;
    }
  }
};
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.treehole-container {
  min-height: 100vh;
  background: linear-gradient(145deg, #f7f3e9 0%, #e8e0d5 100%);
  padding: 2rem 1rem;
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
}

.treehole-card {
  max-width: 800px;
  margin: 0 auto;
  background-color: #fffef7;
  border-radius: 2rem;
  box-shadow: 0 20px 35px -12px rgba(0, 0, 0, 0.15);
  overflow: hidden;
}

.user-bar-wrapper {
  background: #2e241f;
  padding: 0;
  border-radius: 2rem 2rem 0 0;
}

.card-header {
  background: #2e241f;
  padding: 1.5rem 2rem 1.5rem;
  color: #fdf8ed;
}

.title-section h1 {
  font-size: 1.9rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  margin-top: 0;
}

.subtitle {
  font-size: 0.85rem;
  opacity: 0.8;
  line-height: 1.4;
}

/* 搜索栏样式 */
.search-bar-container {
  padding: 0 2rem;
  margin-top: 1rem;
}

.search-bar {
  display: flex;
  gap: 0.5rem;
}

.search-bar input {
  flex: 1;
  padding: 0.6rem 1rem;
  border: 1.5px solid #e9dfd3;
  border-radius: 2rem;
  font-size: 0.9rem;
  background: #fefcf8;
}

.search-bar input:focus {
  outline: none;
  border-color: #c6a87b;
}

.search-btn {
  padding: 0.6rem 1.2rem;
  background: #5c4b3a;
  color: white;
  border: none;
  border-radius: 2rem;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s;
}

.search-btn:hover {
  background: #3f3225;
}

.clear-btn {
  padding: 0.6rem 1.2rem;
  background: #f0e8df;
  color: #8b6b4a;
  border: none;
  border-radius: 2rem;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s;
}

.clear-btn:hover {
  background: #e5d5c2;
}

/* 高级搜索面板 */
.advanced-search {
  margin-top: 0.8rem;
  padding: 1rem;
  background: #fefcf8;
  border-radius: 1rem;
  border: 1px solid #e9dfd3;
}

.filter-row {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: center;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.filter-group label {
  font-size: 0.8rem;
  color: #8b7558;
}

.filter-group select, .filter-group input {
  padding: 0.4rem 0.8rem;
  border: 1px solid #e9dfd3;
  border-radius: 0.8rem;
  font-size: 0.8rem;
  background: white;
}

.filter-group select:focus, .filter-group input:focus {
  outline: none;
  border-color: #c6a87b;
}

.story-list-wrapper {
  max-width: 640px;
  margin: 0 auto;
}

.footer-note {
  text-align: center;
  padding: 1rem;
  background: #fdfaf5;
  font-size: 0.75rem;
  color: #b9a68e;
  border-top: 1px solid #f1e6db;
}

.reply-item {
  background: #fefaf5;
  border-radius: 1rem;
  padding: 1rem;
  margin-bottom: 1rem;
  border-left: 3px solid #5a8fb0;
}

.reply-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}

.reply-username {
  font-weight: 600;
  color: #5a8fb0;
}

.reply-time {
  font-size: 0.7rem;
  color: #b5a088;
}

.reply-content {
  color: #4a3b2c;
  line-height: 1.5;
}

/* 对话线程样式 */
.conversation-thread {
  border: 1px solid #e9dfd3;
  border-radius: 1rem;
  padding: 1rem;
  margin-bottom: 1.2rem;
  background: #fefcf8;
  position: relative;
}

.new-reply-badge {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  background: #e74c3c;
  color: white;
  font-size: 0.7rem;
  padding: 0.15rem 0.5rem;
  border-radius: 1rem;
  font-weight: 600;
}

.thread-original {
  background: #f0ebe3;
  border-radius: 0.8rem;
  padding: 0.8rem;
  margin-bottom: 0.8rem;
  border-left: 3px solid #c6a87b;
}

.thread-original-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.4rem;
}

.thread-author {
  font-weight: 600;
  color: #8b6b4a;
  font-size: 0.85rem;
}

.thread-time {
  font-size: 0.7rem;
  color: #b5a088;
}

.thread-original-content {
  color: #4a3b2c;
  line-height: 1.5;
  font-size: 0.9rem;
}

.thread-messages {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 0.8rem;
}

.thread-message {
  display: flex;
}

.thread-message-me {
  justify-content: flex-end;
}

.thread-message-other {
  justify-content: flex-start;
}

.thread-message-bubble {
  max-width: 75%;
  padding: 0.5rem 0.8rem;
  border-radius: 0.8rem;
  font-size: 0.85rem;
}

.thread-message-me .thread-message-bubble {
  background: #5a8fb0;
  color: white;
  border-bottom-right-radius: 0.2rem;
}

.thread-message-other .thread-message-bubble {
  background: #f0ebe3;
  color: #4a3b2c;
  border-bottom-left-radius: 0.2rem;
}

.thread-message-user {
  font-size: 0.7rem;
  font-weight: 600;
  display: block;
  margin-bottom: 0.15rem;
  opacity: 0.8;
}

.thread-message-me .thread-message-user {
  color: #d4eaf5;
}

.thread-message-other .thread-message-user {
  color: #8b6b4a;
}

.thread-message-content {
  margin: 0;
  line-height: 1.4;
}

.thread-message-time {
  font-size: 0.65rem;
  display: block;
  margin-top: 0.2rem;
  opacity: 0.7;
  text-align: right;
}

.thread-reply-box {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.thread-reply-box input {
  flex: 1;
  padding: 0.5rem 0.8rem;
  border: 1.5px solid #e9dfd3;
  border-radius: 2rem;
  font-size: 0.85rem;
  background: #fffef7;
}

.thread-reply-box input:focus {
  outline: none;
  border-color: #c6a87b;
}

.thread-reply-box button {
  padding: 0.5rem 1rem;
  background: #5c4b3a;
  color: white;
  border: none;
  border-radius: 2rem;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s;
}

.thread-reply-box button:hover {
  background: #3f3225;
}

.thread-reply-box button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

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

.empty-my-stories {
  text-align: center;
  padding: 2rem;
  color: #ab9a86;
}

.empty-my-stories .hint {
  font-size: 0.8rem;
  margin-top: 0.5rem;
}

@media (max-width: 550px) {
  .search-bar-container {
    padding: 0 1rem;
  }
  
  .filter-row {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .filter-group {
    width: 100%;
  }
  
  .filter-group select, .filter-group input {
    flex: 1;
  }
}
</style>