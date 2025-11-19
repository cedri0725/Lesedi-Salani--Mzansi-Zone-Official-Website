// =========================================
// PERFORMANCE MONITORING
// =========================================

class PerformanceMonitor {
    constructor() {
        this.metrics = {};
        this.init();
    }

    init() {
        this.trackCoreWebVitals();
        this.trackPageLoad();
        this.trackUserInteractions();
    }

    trackCoreWebVitals() {
        // Largest Contentful Paint (LCP)
        const lcpObserver = new PerformanceObserver((entryList) => {
            const entries = entryList.getEntries();
            const lastEntry = entries[entries.length - 1];
            this.metrics.lcp = lastEntry.renderTime || lastEntry.loadTime;
            console.log('LCP:', this.metrics.lcp);
        });
        lcpObserver.observe({entryTypes: ['largest-contentful-paint']});

        // First Input Delay (FID)
        const fidObserver = new PerformanceObserver((entryList) => {
            const entries = entryList.getEntries();
            entries.forEach(entry => {
                this.metrics.fid = entry.processingStart - entry.startTime;
                console.log('FID:', this.metrics.fid);
            });
        });
        fidObserver.observe({entryTypes: ['first-input']});

        // Cumulative Layout Shift (CLS)
        let clsValue = 0;
        const clsObserver = new PerformanceObserver((entryList) => {
            for (const entry of entryList.getEntries()) {
                if (!entry.hadRecentInput) {
                    clsValue += entry.value;
                    this.metrics.cls = clsValue;
                    console.log('CLS:', this.metrics.cls);
                }
            }
        });
        clsObserver.observe({entryTypes: ['layout-shift']});
    }

    trackPageLoad() {
        window.addEventListener('load', () => {
            // Page load time
            const navigationTiming = performance.getEntriesByType('navigation')[0];
            this.metrics.pageLoadTime = navigationTiming.loadEventEnd - navigationTiming.navigationStart;
            
            // Time to First Byte
            this.metrics.ttfb = navigationTiming.responseStart - navigationTiming.navigationStart;
            
            console.log('Page Performance:', this.metrics);
        });
    }

    trackUserInteractions() {
        // Track important user interactions
        const interactiveElements = document.querySelectorAll('button, a, .add-cart-btn, .tab-header');
        interactiveElements.forEach(element => {
            element.addEventListener('click', (e) => {
                this.logUserAction(e.target.textContent || e.target.className);
            });
        });
    }

    logUserAction(action) {
        // In a real application, send this to analytics
        console.log('User Action:', action, new Date().toISOString());
    }

    getMetrics() {
        return this.metrics;
    }
}

// Initialize performance monitoring
const perfMonitor = new PerformanceMonitor();