
import { MetadataResult } from '../types.ts';

// Helper to clean titles (e.g., "Supahero | The best AI" -> "Supahero")
const cleanTitle = (rawTitle: string, hostname: string): string => {
  if (!rawTitle) {
      // If no title, try to derive from hostname by removing TLD
      return formatHostname(hostname);
  }
  
  // 1. Remove common separators and everything after them
  const separators = [' - ', ' | ', ' : ', ' — ', ' • '];
  let title = rawTitle;
  
  for (const sep of separators) {
    if (title.includes(sep)) {
      title = title.split(sep)[0];
    }
  }

  title = title.trim();

  // 2. If the resulting title is just the domain (e.g. "google.com"), clean it
  if (title.toLowerCase() === hostname.toLowerCase() || title.includes('.')) {
      // If it looks like a url, try to strip TLD
      try {
          const parts = title.split('.');
          if (parts.length > 1) {
             // Heuristic: take the part before the last segment if it looks like a domain
             // e.g. "example.com" -> "example"
             // check if it matches hostname logic
             if (hostname.includes(title) || title.includes(hostname)) {
                 return formatHostname(hostname);
             }
          }
      } catch (e) {
          // ignore
      }
  }

  return title || formatHostname(hostname);
};

// Helper to turn "supahero.io" into "Supahero"
const formatHostname = (hostname: string): string => {
    try {
        const parts = hostname.split('.');
        // Remove 'www' if present
        const core = parts[0] === 'www' ? parts[1] : parts[0];
        // Capitalize first letter
        return core.charAt(0).toUpperCase() + core.slice(1);
    } catch {
        return hostname;
    }
};

export const fetchUrlMetadata = async (url: string): Promise<MetadataResult> => {
  const getDomain = (u: string) => {
    try {
      return new URL(u).hostname;
    } catch {
      return u;
    }
  };

  try {
    const domain = getDomain(url);
    
    // Use Google's High-Res Favicon API as primary for "Logos"
    // fallback_opts=TYPE,SIZE,URL ensures we get something.
    const reliableLogoUrl = `https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encodeURIComponent(url)}&size=256`;

    let html = '';
    
    // Array of proxy strategies to try in order
    const strategies = [
        async () => {
            const response = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(url)}`);
            if (!response.ok) throw new Error('Network response not ok');
            const data = await response.json();
            if (!data.contents) throw new Error('No content');
            return data.contents as string;
        },
        async () => {
             const response = await fetch(`https://corsproxy.io/?${encodeURIComponent(url)}`);
             if (!response.ok) throw new Error('Network response not ok');
             return await response.text();
        }
    ];

    // Try to fetch HTML for Title/Description
    for (const strategy of strategies) {
        try {
            html = await strategy();
            if (html && html.length > 0) break;
        } catch (e) {
            continue;
        }
    }

    let finalTitle = formatHostname(domain);
    let finalDesc = 'No description available.';

    if (html) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');

        const getMeta = (property: string) => {
            const tag = doc.querySelector(`meta[property="${property}"]`) || doc.querySelector(`meta[name="${property}"]`);
            return tag ? tag.getAttribute('content') : '';
        };

        const ogTitle = getMeta('og:title');
        const titleTag = doc.querySelector('title')?.textContent;
        const rawTitle = ogTitle || titleTag || '';
        
        // Clean the title
        finalTitle = cleanTitle(rawTitle, domain);

        const ogDesc = getMeta('og:description');
        const descTag = getMeta('description');
        finalDesc = ogDesc || descTag || finalDesc;
    }

    return {
      title: finalTitle,
      description: finalDesc.trim(),
      imageUrl: reliableLogoUrl // Force the reliable favicon
    };

  } catch (error) {
    console.warn("Metadata fetch warning (using fallback):", error);
    const domain = getDomain(url);
    return {
      title: formatHostname(domain),
      description: "Could not fetch details automatically.",
      imageUrl: `https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encodeURIComponent(url)}&size=256`
    };
  }
};
