// src/utils/performance-monitor.js
class PerformanceMonitor {
    constructor() {
      this.metrics = {};
      this.timers = {};
    }
    
    // Start timing an operation
    startTimer(operation) {
      this.timers[operation] = performance.now();
    }
    
    // End timing and record metric
    endTimer(operation) {
      if (!this.timers[operation]) {
        console.warn(`No timer found for operation: ${operation}`);
        return;
      }
      
      const duration = performance.now() - this.timers[operation];
      delete this.timers[operation];
      
      // Record the metric
      if (!this.metrics[operation]) {
        this.metrics[operation] = {
          count: 0,
          totalDuration: 0,
          min: Infinity,
          max: 0
        };
      }
      
      const metric = this.metrics[operation];
      metric.count++;
      metric.totalDuration += duration;
      metric.min = Math.min(metric.min, duration);
      metric.max = Math.max(metric.max, duration);
      
      // Log slow operations (over 500ms)
      if (duration > 500) {
        console.warn(`Slow operation detected: ${operation} took ${duration.toFixed(2)}ms`);
      }
      
      return duration;
    }
    
    // Get metrics for an operation
    getMetrics(operation) {
      const metric = this.metrics[operation];
      if (!metric) return null;
      
      return {
        count: metric.count,
        averageDuration: metric.totalDuration / metric.count,
        minDuration: metric.min,
        maxDuration: metric.max
      };
    }
    
    // Get all metrics
    getAllMetrics() {
      const result = {};
      
      for (const operation in this.metrics) {
        result[operation] = this.getMetrics(operation);
      }
      
      return result;
    }
    
    // Reset metrics
    resetMetrics() {
      this.metrics = {};
      this.timers = {};
    }
    
    // Save metrics to storage for later analysis
    async saveMetricsToStorage() {
      try {
        await chrome.storage.local.set({
          PERFORMANCE_METRICS: {
            timestamp: Date.now(),
            metrics: this.getAllMetrics()
          }
        });
        return true;
      } catch (error) {
        console.error('Error saving performance metrics:', error);
        return false;
      }
    }
    
    // Load metrics from storage
    async loadMetricsFromStorage() {
      try {
        const data = await chrome.storage.local.get('PERFORMANCE_METRICS');
        return data.PERFORMANCE_METRICS || null;
      } catch (error) {
        console.error('Error loading performance metrics:', error);
        return null;
      }
    }
  }
  
  export default PerformanceMonitor;