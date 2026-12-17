/**
 * Measures and reports Core Web Vitals performance metrics for the React application.
 *
 * This function dynamically imports the `web-vitals` library only when a valid
 * callback function is provided, preventing unnecessary bundle bloat if performance
 * tracking is disabled.
 *
 * @param {Function} [onPerfEntry] - Optional callback function (e.g., `console.log` or an analytics endpoint)
 *                                   that receives performance metric objects as they are measured.
 */
const reportWebVitals = (onPerfEntry) => {
  // Ensure a callback is provided and that it is an executable function
  if (onPerfEntry && onPerfEntry instanceof Function) {
    // Dynamically import 'web-vitals' for code-splitting (lazy loading)
    import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
      // Cumulative Layout Shift: Measures visual stability (unexpected layout shifts)
      getCLS(onPerfEntry);

      // First Input Delay: Measures interactivity (delay before browser responds to first user input)
      getFID(onPerfEntry);

      // First Contentful Paint: Measures perceived load speed (time until first text/image renders)
      getFCP(onPerfEntry);

      // Largest Contentful Paint: Measures loading performance (time until largest content element renders)
      getLCP(onPerfEntry);

      // Time to First Byte: Measures server responsiveness (time until first byte of data arrives)
      getTTFB(onPerfEntry);
    });
  }
};

export default reportWebVitals;