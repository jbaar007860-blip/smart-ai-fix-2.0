/**
 * Favicon Cache Service
 * Fetches, renders, and caches favicons from tool URLs as self-contained base64 Data URIs.
 * This guarantees all items render branding instantly without relying on external queries.
 */
export class FaviconCacheService {
  /**
   * Generates or fetches a base64 cached favicon.
   * If the domain favicon loaded successfully, stores its real data URI.
   * Otherwise, generates a beautiful branded SVG vector placeholder so no external requests are made.
   */
  public static async fetchAndCache(url: string, toolName: string): Promise<string> {
    const defaultPlaceholder = this.generateFallbackSvg(toolName);
    
    try {
      const parsedUrl = new URL(url);
      const domain = parsedUrl.hostname;
      
      // Best public favicon extractor
      const faviconUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
      
      return new Promise<string>((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        
        img.onload = () => {
          try {
            const canvas = document.createElement('canvas');
            canvas.width = 64;
            canvas.height = 64;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              // Rounded circle background
              ctx.fillStyle = '#0f172a';
              ctx.beginPath();
              ctx.arc(32, 32, 32, 0, Math.PI * 2);
              ctx.fill();
              
              // Draw loaded favicon in the center
              ctx.drawImage(img, 10, 10, 44, 44);
              const dataUrl = canvas.toDataURL('image/png');
              resolve(dataUrl);
              return;
            }
            resolve(defaultPlaceholder);
          } catch (e) {
            console.warn("CORS/Canvas constraint encountered for domain, rendering branded vector:", domain);
            resolve(defaultPlaceholder);
          }
        };
        
        img.onerror = () => {
          resolve(defaultPlaceholder);
        };
        
        img.src = faviconUrl;
      });
    } catch {
      return defaultPlaceholder;
    }
  }

  /**
   * Generates a stunning vector background placeholder with the tool's initials.
   * Fully styled with a modern glowing gradient and futuristic look.
   */
  private static generateFallbackSvg(name: string): string {
    const initials = name ? name.trim().slice(0, 2).toUpperCase() : 'AI';
    
    // Choose professional grid-gradient based on name hash
    const gradients = [
      { from: '#6366f1', to: '#4f46e5', text: '#ffffff' }, // Indigo
      { from: '#10b981', to: '#059669', text: '#ffffff' }, // Emerald
      { from: '#f59e0b', to: '#d97706', text: '#ffffff' }, // Amber / Gold
      { from: '#ec4899', to: '#db2777', text: '#ffffff' }, // Pink
      { from: '#06b6d4', to: '#0891b2', text: '#ffffff' }, // Cyan
    ];
    
    const hash = name ? name.split('').reduce((sum, c) => sum + c.charCodeAt(0), 0) : 0;
    const theme = gradients[hash % gradients.length];
    
    const svgString = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
        <defs>
          <linearGradient id="grad-${hash}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${theme.from}" />
            <stop offset="100%" stop-color="${theme.to}" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="32" fill="url(#grad-${hash})" />
        <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="2" />
        <text 
          x="32" 
          y="37" 
          fill="${theme.text}" 
          font-family="system-ui, -apple-system, sans-serif" 
          font-size="20" 
          font-weight="900" 
          text-anchor="middle"
          letter-spacing="0.5"
        >
          ${initials}
        </text>
      </svg>
    `.trim().replace(/\s+/g, ' ');

    return `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`;
  }
}
