<template>
  <div class="admin-container">
    <!-- 登录界面 -->
    <div v-if="!isLoggedIn" class="admin-login">
      <div class="login-card">
        <h2>🔐 管理员登录</h2>
        <input 
          type="text" 
          v-model="loginForm.username" 
          placeholder="用户名"
          class="admin-input"
        >
        <input 
          type="password" 
          v-model="loginForm.password" 
          placeholder="密码"
          class="admin-input"
          @keyup.enter="adminLogin"
        >
        <div v-if="loginError" class="error">{{ loginError }}</div>
        <button @click="adminLogin" class="admin-btn">登录</button>
        <p class="back-link" @click="$emit('back-to-home')">← 返回首页</p>
      </div>
    </div>

    <!-- 管理后台 -->
    <div v-else class="admin-dashboard">
      <!-- 侧边栏 -->
      <div class="sidebar">
        <h2>🌳 心之树洞</h2>
        <div class="admin-info">
          <span>👑 {{ adminInfo.username }}</span>
          <button @click="logout" class="logout-btn-small">退出</button>
        </div>
        <nav class="admin-nav">
          <button 
            v-for="menu in menus" 
            :key="menu.key"
            :class="['nav-btn', { active: currentMenu === menu.key }]"
            @click="switchMenu(menu.key)"
          >
            {{ menu.icon }} {{ menu.label }}
          </button>
        </nav>
      </div>

      <!-- 主内容区 -->
      <div class="main-content">
        <!-- 仪表盘 -->
        <div v-if="currentMenu === 'dashboard'" class="dashboard">
          <h2>📊 数据总览</h2>
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-value">{{ stats.userCount || 0 }}</div>
              <div class="stat-label">用户总数</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">{{ stats.storyCount || 0 }}</div>
              <div class="stat-label">树洞总数</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">{{ stats.commentCount || 0 }}</div>
              <div class="stat-label">评论总数</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">{{ stats.totalHugs || 0 }}</div>
              <div class="stat-label">拥抱总数</div>
            </div>
          </div>

          <!-- ECharts 图表 -->
          <div class="charts-row">
            <div class="chart-section">
              <h3>📈 情绪分布</h3>
              <div ref="moodChartRef" class="echarts-chart"></div>
            </div>
            <div class="chart-section">
              <h3>📅 近7天树洞趋势</h3>
              <div ref="trendChartRef" class="echarts-chart"></div>
            </div>
          </div>
        </div>

        <!-- 树洞管理 -->
        <div v-if="currentMenu === 'stories'" class="manage-stories">
          <h2>📝 树洞管理</h2>
          <div class="search-bar">
            <input type="text" v-model="storySearch" placeholder="🔍 搜索树洞内容...">
          </div>
          <div class="table-wrapper">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>用户</th>
                  <th>匿名ID</th>
                  <th>内容</th>
                  <th>心情</th>
                  <th>拥抱</th>
                  <th>时间</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="story in filteredStories" :key="story.id">
                  <td>{{ story.id }}</td>
                  <td>{{ story.username }}</td>
                  <td>{{ story.anonymous_id }}</td>
                  <td class="content-cell">{{ truncate(story.content, 50) }}</td>
                  <td>{{ getMoodIcon(story.mood) }}</td>
                  <td>{{ story.hugs }}</td>
                  <td>{{ formatDate(story.created_at) }}</td>
                  <td>
                    <button class="delete-btn" @click="deleteStory(story.id)">删除</button>
                  </td>
                </tr>
                <tr v-if="stories.length === 0">
                  <td colspan="8" class="empty">暂无数据</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- 用户管理 -->
        <div v-if="currentMenu === 'users'" class="manage-users">
          <h2>👥 用户管理</h2>
          <div class="search-bar">
            <input type="text" v-model="userSearch" placeholder="🔍 搜索用户名...">
          </div>
          <div class="table-wrapper">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>用户名</th>
                  <th>树洞数</th>
                  <th>注册时间</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="user in filteredUsers" :key="user.id">
                  <td>{{ user.id }}</td>
                  <td>{{ user.username }}</td>
                  <td>{{ user.story_count }}</td>
                  <td>{{ formatDate(user.created_at) }}</td>
                  <td>
                    <button class="delete-btn" @click="deleteUser(user.id)">删除</button>
                  </td>
                </tr>
                <tr v-if="users.length === 0">
                  <td colspan="5" class="empty">暂无数据</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- 评论管理 -->
        <div v-if="currentMenu === 'comments'" class="manage-comments">
          <h2>💬 评论管理</h2>
          <div class="table-wrapper">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>用户</th>
                  <th>评论内容</th>
                  <th>所属树洞</th>
                  <th>时间</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="comment in comments" :key="comment.id">
                  <td>{{ comment.id }}</td>
                  <td>{{ comment.username }}</td>
                  <td class="content-cell">{{ comment.content }}</td>
                  <td class="content-cell">{{ truncate(comment.story_content, 30) }}...</td>
                  <td>{{ formatDate(comment.created_at) }}</td>
                  <td>
                    <button class="delete-btn" @click="deleteComment(comment.id)">删除</button>
                  </td>
                </tr>
                <tr v-if="comments.length === 0">
                  <td colspan="6" class="empty">暂无数据</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- 举报管理 -->
        <div v-if="currentMenu === 'reports'" class="manage-reports">
          <h2>⚠️ 举报管理</h2>
          <div class="table-wrapper">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>类型</th>
                  <th>被举报内容</th>
                  <th>举报原因</th>
                  <th>举报时间</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="report in reports" :key="report.id">
                  <td>{{ report.id }}</td>
                  <td>{{ report.targetType === 'story' ? '📝 树洞' : '💬 评论' }}</td>
                  <td class="content-cell">{{ report.content || '(内容已删除)' }}</td>
                  <td>{{ report.reason }}</td>
                  <td>{{ formatDate(report.createdAt) }}</td>
                  <td>
                    <button class="mute-btn" @click="muteStory(report.targetId)">禁用内容</button>
                    <button class="resolve-btn" @click="resolveReport(report.id)">忽略</button>
                  </td>
                </tr>
                <tr v-if="reports.length === 0">
                  <td colspan="6" class="empty">暂无待处理举报</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { request } from '@/utils/request'
import * as echarts from 'echarts'

export default {
  name: 'AdminPanel',
  emits: ['back-to-home'],
  data() {
    return {
      isLoggedIn: false,
      adminInfo: null,
      token: null,
      currentMenu: 'dashboard',
      loginForm: { username: '', password: '' },
      loginError: '',
      
      menus: [
        { key: 'dashboard', label: '仪表盘', icon: '📊' },
        { key: 'stories', label: '树洞管理', icon: '📝' },
        { key: 'users', label: '用户管理', icon: '👥' },
        { key: 'comments', label: '评论管理', icon: '💬' },
        { key: 'reports', label: '举报管理', icon: '⚠️' }
      ],
      
      stats: {
        userCount: 0,
        storyCount: 0,
        commentCount: 0,
        totalHugs: 0,
        weekTrend: [],
        moodStats: []
      },
      stories: [],
      users: [],
      comments: [],
      reports: [],
      storySearch: '',
      userSearch: '',
      
      moodMap: { calm: '😌', happy: '😊', sad: '😢' },
      moodLabel: { calm: '平静', happy: '快乐', sad: '难过' },
      moodColors: { calm: '#b8e1d2', happy: '#ffd89b', sad: '#d4b8d9' },
      moodChart: null,
      trendChart: null
    };
  },
  
  computed: {
    filteredStories() {
      if (!this.storySearch) return this.stories;
      return this.stories.filter(s => s.content && s.content.includes(this.storySearch));
    },
    filteredUsers() {
      if (!this.userSearch) return this.users;
      return this.users.filter(u => u.username && u.username.includes(this.userSearch));
    },
    moodStatsList() {
      const total = this.stats.moodStats?.reduce((sum, m) => sum + m.count, 0) || 1;
      return (this.stats.moodStats || []).map(m => ({
        type: m.mood,
        label: this.moodLabel[m.mood] || m.mood,
        icon: this.moodMap[m.mood] || '😌',
        percent: Math.round(m.count / total * 100),
        color: this.moodColors[m.mood] || '#ccc'
      }));
    },
    weekTrend() {
      const trend = this.stats.weekTrend || [];
      return trend.map(day => ({
        ...day,
        date: day.date,
        count: day.count
      }));
    },
    maxCount() {
      const counts = this.weekTrend.map(d => d.count);
      return counts.length ? Math.max(...counts, 1) : 1;
    }
  },
  
  mounted() {
    this.checkAutoLogin();
    window.addEventListener('resize', this.handleResize);
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.handleResize);
    if (this.moodChart) this.moodChart.dispose();
    if (this.trendChart) this.trendChart.dispose();
  },
  methods: {
    handleResize() {
      if (this.moodChart) this.moodChart.resize();
      if (this.trendChart) this.trendChart.resize();
    },
    formatDate(date) {
      if (!date) return '';
      const d = new Date(date);
      return `${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`;
    },
    formatShortDate(date) {
      if (!date) return '';
      const d = new Date(date);
      return `${d.getMonth()+1}/${d.getDate()}`;
    },
    truncate(str, len) {
      if (!str) return '';
      return str.length > len ? str.substring(0, len) + '...' : str;
    },
    getMoodIcon(mood) {
      return this.moodMap[mood] || '😌';
    },
    
    switchMenu(menu) {
      this.currentMenu = menu;
      if (menu === 'stories') this.loadStories();
      if (menu === 'users') this.loadUsers();
      if (menu === 'comments') this.loadComments();
      if (menu === 'reports') this.loadReports();
    },
    
    async adminLogin() {
      if (!this.loginForm.username || !this.loginForm.password) {
        this.loginError = '请填写用户名和密码';
        return;
      }
      
      try {
        const data = await request('/api/admin/login', {
          method: 'POST',
          body: JSON.stringify(this.loginForm)
        });

        this.token = data.token;
        this.adminInfo = data.admin;
        this.isLoggedIn = true;
        localStorage.setItem('admin_token', this.token);
        localStorage.setItem('token', this.token);
        localStorage.setItem('admin_info', JSON.stringify(this.adminInfo));
        this.loadDashboard();
        this.loginError = '';
      } catch (error) {
        this.loginError = error.message || '网络错误，请确保后端已启动';
        console.error('登录错误:', error);
      }
    },
    
    async loadDashboard() {
      try {
        this.stats = await request('/api/admin/stats');
        this.$nextTick(() => this.renderCharts());
      } catch (error) {
        console.error('加载统计失败', error);
      }
    },

    renderCharts() {
      this.renderMoodChart();
      this.renderTrendChart();
    },

    renderMoodChart() {
      if (!this.$refs.moodChartRef || !this.stats.moodStats) return;
      if (this.moodChart) this.moodChart.dispose();
      this.moodChart = echarts.init(this.$refs.moodChartRef);

      const moodMap = { calm: { name: '😌 平静', color: '#b8e1d2' }, happy: { name: '😊 快乐', color: '#ffd89b' }, sad: { name: '😢 难过', color: '#d4b8d9' } };
      const data = this.stats.moodStats.map(m => ({
        name: moodMap[m.mood]?.name || m.mood,
        value: m.count,
        itemStyle: { color: moodMap[m.mood]?.color || '#ccc' }
      }));

      this.moodChart.setOption({
        tooltip: { trigger: 'item', formatter: '{b}: {c}条 ({d}%)' },
        legend: { orient: 'horizontal', bottom: 0, textStyle: { fontSize: 12, color: '#8b7558' } },
        series: [{
          type: 'pie', radius: ['35%', '65%'], center: ['50%', '45%'],
          itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
          label: { show: true, formatter: '{b}\n{c}条', fontSize: 12 },
          data: data
        }]
      });
    },

    renderTrendChart() {
      if (!this.$refs.trendChartRef || !this.stats.weekTrend) return;
      if (this.trendChart) this.trendChart.dispose();
      this.trendChart = echarts.init(this.$refs.trendChartRef);

      const dates = this.stats.weekTrend.map(d => this.formatShortDate(d.date));
      const counts = this.stats.weekTrend.map(d => d.count);

      this.trendChart.setOption({
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'category', data: dates, axisLabel: { fontSize: 11, color: '#8b7558' } },
        yAxis: { type: 'value', minInterval: 1, axisLabel: { color: '#8b7558' } },
        grid: { left: '10%', right: '5%', top: '10%', bottom: '15%' },
        series: [{
          type: 'bar', data: counts,
          itemStyle: { color: '#5c4b3a', borderRadius: [4, 4, 0, 0] },
          barWidth: '40%'
        }]
      });
    },
    
    async loadStories() {
      try {
        this.stories = await request('/api/admin/stories');
      } catch (error) {
        console.error('加载树洞失败', error);
      }
    },
    
    async loadUsers() {
      try {
        this.users = await request('/api/admin/users');
      } catch (error) {
        console.error('加载用户失败', error);
      }
    },
    
    async loadComments() {
      try {
        this.comments = await request('/api/admin/comments');
      } catch (error) {
        console.error('加载评论失败', error);
      }
    },

    async loadReports() {
      try {
        this.reports = await request('/api/admin/reports');
      } catch (error) {
        console.error('加载举报失败', error);
      }
    },

    async muteStory(storyId) {
      if (!confirm('确定禁用该内容？禁用后首页将不再展示。')) return;
      try {
        const data = await request(`/api/admin/stories/${storyId}/mute`, {
          method: 'POST'
        });
        if (data.success) {
          alert('内容已禁用');
          this.loadReports();
        }
      } catch (error) {
        alert('操作失败');
      }
    },

    async resolveReport(reportId) {
      try {
        const data = await request(`/api/admin/reports/${reportId}`, {
          method: 'PUT'
        });
        if (data.success) {
          this.loadReports();
        }
      } catch (error) {
        alert('操作失败');
      }
    },
    
    async deleteStory(id) {
      if (!confirm('确定删除这条树洞吗？')) return;
      try {
        await request(`/api/admin/stories/${id}`, {
          method: 'DELETE'
        });
        this.loadStories();
        this.loadDashboard();
        alert('删除成功');
      } catch (error) {
        alert('删除失败');
      }
    },
    
    async deleteUser(id) {
      if (!confirm('确定删除这个用户吗？该用户的所有树洞和评论也会被删除！')) return;
      try {
        await request(`/api/admin/users/${id}`, {
          method: 'DELETE'
        });
        this.loadUsers();
        this.loadStories();
        this.loadDashboard();
        alert('删除成功');
      } catch (error) {
        alert('删除失败');
      }
    },
    
    async deleteComment(id) {
      if (!confirm('确定删除这条评论吗？')) return;
      try {
        await request(`/api/admin/comments/${id}`, {
          method: 'DELETE'
        });
        this.loadComments();
        this.loadDashboard();
        alert('删除成功');
      } catch (error) {
        alert('删除失败');
      }
    },
    
    checkAutoLogin() {
      const token = localStorage.getItem('admin_token');
      const info = localStorage.getItem('admin_info');
      if (token && info) {
        this.token = token;
        this.adminInfo = JSON.parse(info);
        this.isLoggedIn = true;
        localStorage.setItem('token', token);
        this.loadDashboard();
      }
    },
    
    logout() {
      this.isLoggedIn = false;
      this.adminInfo = null;
      this.token = null;
      localStorage.removeItem('admin_token');
      localStorage.removeItem('token');
      localStorage.removeItem('admin_info');
    }
  }
};
</script>

<style scoped>
.admin-container {
  min-height: 100vh;
  background: #f5f0e8;
}

/* 登录样式 */
.admin-login {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #2e241f, #5c4b3a);
}

.login-card {
  background: white;
  padding: 2rem;
  border-radius: 1.5rem;
  width: 350px;
  text-align: center;
  box-shadow: 0 20px 40px rgba(0,0,0,0.2);
}

.login-card h2 {
  margin-bottom: 1.5rem;
  color: #2e241f;
}

.admin-input {
  width: 100%;
  padding: 0.8rem;
  margin-bottom: 1rem;
  border: 1px solid #e0d5c5;
  border-radius: 0.8rem;
  font-size: 0.9rem;
}

.admin-btn {
  width: 100%;
  padding: 0.8rem;
  background: #5c4b3a;
  color: white;
  border: none;
  border-radius: 0.8rem;
  font-size: 1rem;
  cursor: pointer;
}

.admin-btn:hover {
  background: #3f3225;
}

.error {
  color: #c47a6e;
  margin-bottom: 1rem;
}

.back-link {
  margin-top: 1rem;
  color: #8b7558;
  cursor: pointer;
  font-size: 0.8rem;
}

.back-link:hover {
  text-decoration: underline;
}

/* 后台样式 */
.admin-dashboard {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 260px;
  background: #2e241f;
  color: #fdf8ed;
  padding: 1.5rem;
  position: fixed;
  height: 100vh;
  overflow-y: auto;
}

.sidebar h2 {
  font-size: 1.3rem;
  margin-bottom: 1.5rem;
}

.admin-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 1rem;
  border-bottom: 1px solid rgba(255,255,255,0.2);
  margin-bottom: 1.5rem;
}

.logout-btn-small {
  background: rgba(255,255,255,0.2);
  border: none;
  padding: 0.2rem 0.6rem;
  border-radius: 20px;
  color: white;
  cursor: pointer;
}

.logout-btn-small:hover {
  background: rgba(255,255,255,0.3);
}

.admin-nav {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.nav-btn {
  background: transparent;
  border: none;
  padding: 0.8rem 1rem;
  text-align: left;
  font-size: 0.9rem;
  cursor: pointer;
  border-radius: 0.8rem;
  color: #e0d5c5;
  transition: all 0.2s;
}

.nav-btn:hover, .nav-btn.active {
  background: rgba(255,255,255,0.15);
  color: white;
}

.main-content {
  flex: 1;
  margin-left: 260px;
  padding: 1.5rem 2rem;
  overflow-y: auto;
  min-height: 100vh;
}

.main-content h2 {
  color: #2e241f;
  margin-bottom: 1.5rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: white;
  padding: 1.5rem;
  border-radius: 1rem;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.stat-value {
  font-size: 2rem;
  font-weight: bold;
  color: #5c4b3a;
}

.stat-label {
  color: #8b7558;
  font-size: 0.8rem;
  margin-top: 0.3rem;
}

.charts-row {
  display: flex;
  gap: 1.5rem;
  margin-top: 1.5rem;
}

.chart-section {
  background: white;
  padding: 1.5rem;
  border-radius: 1rem;
  flex: 1;
}

.chart-section h3 {
  margin-bottom: 1rem;
  color: #2e241f;
}

.echarts-chart {
  width: 100%;
  height: 260px;
}

/* 趋势图 */

.trend-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  flex: 1;
}

.trend-bar {
  width: 40px;
  border-radius: 8px;
  transition: height 0.3s;
}

.trend-label {
  font-size: 0.7rem;
  color: #8b7558;
}

.trend-count {
  font-size: 0.7rem;
  color: #5c4b3a;
  font-weight: bold;
}

/* 表格样式 */
.search-bar {
  margin-bottom: 1rem;
}

.search-bar input {
  padding: 0.6rem 1rem;
  border: 1px solid #e0d5c5;
  border-radius: 2rem;
  width: 250px;
  font-size: 0.9rem;
}

.table-wrapper {
  overflow-x: auto;
  border-radius: 1rem;
}

.admin-table {
  width: 100%;
  background: white;
  border-radius: 1rem;
  border-collapse: collapse;
  overflow: hidden;
}

.admin-table th, .admin-table td {
  padding: 0.8rem 1rem;
  text-align: left;
  border-bottom: 1px solid #f0e6da;
}

.admin-table th {
  background: #fef8f0;
  color: #5c4b3a;
  font-weight: 600;
}

.content-cell {
  max-width: 250px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #4a3b2c;
}

.delete-btn {
  background: #fde8e4;
  border: none;
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  color: #c47a6e;
  cursor: pointer;
}

.delete-btn:hover {
  background: #f5cdc4;
}

.mute-btn {
  background: #fff3e0;
  border: none;
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  color: #e65100;
  cursor: pointer;
  margin-right: 0.3rem;
}

.mute-btn:hover {
  background: #ffe0b2;
}

.resolve-btn {
  background: #e8f5e9;
  border: none;
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  color: #2e7d32;
  cursor: pointer;
}

.resolve-btn:hover {
  background: #c8e6c9;
}

.empty {
  text-align: center;
  color: #b5a088;
  padding: 2rem;
}

/* 响应式 */
@media (max-width: 768px) {
  .sidebar {
    width: 200px;
  }
  .main-content {
    margin-left: 200px;
  }
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .trend-bar {
    width: 25px;
  }
}

@media (max-width: 550px) {
  .admin-dashboard {
    flex-direction: column;
  }
  .sidebar {
    position: relative;
    width: 100%;
    height: auto;
  }
  .main-content {
    margin-left: 0;
  }
}
</style>