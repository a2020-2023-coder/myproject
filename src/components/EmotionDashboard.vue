<template>
  <div class="emotion-dashboard">
    <div class="dashboard-title">
      <span>📊 近7天情绪分析</span>
      <span class="update-tip">基于最近7天的树洞数据</span>
    </div>

    <!-- 未登录时显示登录提示 -->
    <div v-if="!isLoggedIn" class="empty-emotion login-hint" @click="$emit('show-login')">
      <span>🔐 登录后查看你的情绪分析</span>
      <span class="hint">点击登录</span>
    </div>

    <!-- 数据不足时显示提示 -->
    <div v-else-if="totalCount < 3" class="empty-emotion">
      <span>🍃 数据不足（当前{{ totalCount }}条）</span>
      <span class="hint">发布更多树洞后查看情绪分析</span>
    </div>

    <!-- 有足够数据时显示 ECharts 饼图 -->
    <div v-else class="chart-container">
      <div ref="chartRef" class="echarts-chart"></div>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts';

export default {
  name: 'EmotionDashboard',
  props: {
    stats: {
      type: Array,
      required: true,
      default: () => []
    },
    totalCount: {
      type: Number,
      default: 0
    },
    isLoggedIn: {
      type: Boolean,
      default: false
    }
  },
  emits: ['show-login'],
  data() {
    return {
      chart: null
    };
  },
  watch: {
    stats: {
      handler() {
        this.$nextTick(() => this.renderChart());
      },
      deep: true
    },
    totalCount() {
      this.$nextTick(() => this.renderChart());
    }
  },
  mounted() {
    this.$nextTick(() => this.renderChart());
  },
  beforeUnmount() {
    if (this.chart) {
      this.chart.dispose();
    }
  },
  methods: {
    renderChart() {
      if (this.totalCount < 3 || !this.$refs.chartRef) return;

      if (this.chart) {
        this.chart.dispose();
      }

      this.chart = echarts.init(this.$refs.chartRef);

      const data = this.stats.map(s => ({
        name: s.icon + ' ' + s.label,
        value: s.count || Math.round(s.percentage),
        itemStyle: { color: s.color }
      }));

      const option = {
        tooltip: {
          trigger: 'item',
          formatter: '{b}: {c}%'
        },
        legend: {
          orient: 'horizontal',
          bottom: 0,
          itemGap: 20,
          textStyle: { fontSize: 12, color: '#8b7558' }
        },
        series: [{
          type: 'pie',
          radius: ['35%', '60%'],
          center: ['50%', '42%'],
          avoidLabelOverlap: true,
          itemStyle: {
            borderRadius: 6,
            borderColor: '#fff',
            borderWidth: 2
          },
          label: {
            show: true,
            formatter: '{b}\n{d}%',
            fontSize: 11,
            distanceToLabelLine: 4
          },
          labelLine: {
            length: 10,
            length2: 12
          },
          data: data
        }]
      };

      this.chart.setOption(option);

      // 响应式
      window.addEventListener('resize', () => {
        if (this.chart) this.chart.resize();
      });
    }
  }
};
</script>

<style scoped>
.emotion-dashboard {
  background: #fef8f0;
  padding: 1.2rem 2rem;
  border-bottom: 1px solid #f0e6da;
}

.dashboard-title {
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  color: #8b7558;
  margin-bottom: 0.8rem;
}

.empty-emotion {
  text-align: center;
  padding: 0.8rem;
  font-size: 0.8rem;
  color: #b9a68e;
  background: #f5efe7;
  border-radius: 20px;
}

.empty-emotion .hint {
  display: block;
  font-size: 0.7rem;
  margin-top: 0.3rem;
  color: #c4b5a0;
}

.login-hint {
  cursor: pointer;
  transition: background 0.2s;
}

.login-hint:hover {
  background: #efe7db;
}

.chart-container {
  display: flex;
  justify-content: center;
}

.echarts-chart {
  width: 100%;
  height: 260px;
}

@media (max-width: 550px) {
  .emotion-dashboard {
    padding: 1rem;
  }

  .echarts-chart {
    height: 230px;
  }

  .empty-emotion {
    font-size: 0.7rem;
  }
}
</style>
