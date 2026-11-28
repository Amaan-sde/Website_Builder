import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { motion, AnimatePresence } from 'motion/react';
import JSZip from 'jszip';
import { useAuth } from '../contexts/AuthContext';
import api, { getBaseServerUrl } from '../lib/api';
import toast from 'react-hot-toast';
import {
    Play, Eye, Code2, Columns, Smartphone, Tablet, Monitor,
    RotateCw, ExternalLink, Download, Rocket, Sparkles, Send,
    Save, FileCode, Folder, FolderOpen, ChevronRight, ChevronDown,
    Check, Copy, History, X, MessageSquare, Layers, Settings,
    ArrowLeft, CheckCircle2, AlertCircle, Terminal, Globe, Search,
    PanelLeftClose, PanelLeftOpen, MousePointerClick, Palette, Type,
    Move, UploadCloud, GitBranch, Undo2, Redo2, LayoutGrid, Sliders,
    Image as ImageIcon, Link2, Trash2, EyeOff, Maximize2, Minimize2
} from 'lucide-react';

const GithubIcon = ({ className = 'w-4 h-4', ...props }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
        <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
);

const VIEW_MODE = { SPLIT: 'split', PREVIEW: 'preview', CODE: 'code' };
const VIEWPORT = { desktop: '100%', tablet: '768px', mobile: '375px' };

const LANG_MAP = {
    html: 'html', css: 'css', javascript: 'javascript',
    js: 'javascript', jsx: 'javascript', ts: 'typescript',
    tsx: 'typescript', json: 'json', md: 'markdown'
};

const detectLang = (path) => {
    const ext = path?.split('.').pop() || 'html';
    return LANG_MAP[ext] || 'plaintext';
};

const timeAgo = (date) => {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    return `${Math.floor(mins / 60)}h ago`;
};

// ==============================================================================
// INSPECTOR & PREVIEW ISOLATION SHIELD INJECTION SCRIPT
// - Prevents iframe from navigating to parent origin / Code2Cloud workspace
// - Smooth scrolls anchor links (#features, #about, #pricing)
// - Opens external links safely in parent tab
// - Intercepts form submissions and sends payload to parent
// - Extracts recursive DOM tree for Visual Layers tree
// - Provides element selection, outline guides, badges, and real-time DOM mutation
// ==============================================================================
const INSPECTOR_INJECTION = `
<base target="_self">
<style id="gw-inspector-styles">
  .gw-inspector-hover {
    outline: 2px dashed #6366f1 !important;
    outline-offset: -2px !important;
    cursor: crosshair !important;
  }
  .gw-inspector-selected {
    outline: 2px solid #8b5cf6 !important;
    outline-offset: -2px !important;
    box-shadow: 0 0 0 4px rgba(139, 92, 246, 0.35) !important;
  }
  #gw-inspector-badge {
    position: fixed;
    z-index: 99999999;
    display: none;
    pointer-events: none;
    background: #4f46e5;
    color: #ffffff;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    font-size: 11px;
    font-weight: 700;
    padding: 3px 8px;
    border-radius: 6px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.4);
    transition: opacity 0.1s ease;
  }
</style>
<div id="gw-inspector-badge"></div>
<script id="gw-inspector-script">
(function() {
  window.__gwInspectorActive = false;
  let hoveredEl = null;
  let selectedEl = null;
  let elementIdCounter = 1;
  const badge = document.getElementById('gw-inspector-badge');

  // -------------------------------------------------------------
  // 1. PREVIEW NAVIGATION & ISOLATION SHIELD
  // Completely prevents iframe from navigating to Code2Cloud root or opening duplicate instances!
  // -------------------------------------------------------------
  document.addEventListener('click', function(e) {
    const anchor = e.target.closest('a');
    if (!anchor) return;

    if (window.__gwInspectorActive) {
      // In Visual Inspector mode, selection takes precedence over navigation
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    const href = anchor.getAttribute('href') || '';
    const target = anchor.getAttribute('target');

    // Prevent default navigation to avoid reloading Code2Cloud inside iframe
    e.preventDefault();
    e.stopPropagation();

    if (!href || href === '#' || href === 'javascript:void(0)' || href === 'javascript:;') {
      return;
    }

    // In-page hash anchor link (#features, #pricing, etc.)
    if (href.startsWith('#')) {
      const targetId = href.substring(1);
      const targetEl = document.getElementById(targetId) || document.querySelector('[name="' + targetId + '"]');
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    // External link (https://, http://, mailto:, tel:)
    if (/^(?:https?:)?\\/\\//i.test(href) || href.startsWith('mailto:') || href.startsWith('tel:')) {
      if (href.startsWith('mailto:') || href.startsWith('tel:')) {
        window.parent.postMessage({ type: 'GENWEB_TOAST', message: 'Triggered link: ' + href }, '*');
        return;
      }
      window.open(href, '_blank', 'noopener,noreferrer');
      return;
    }

    // Internal multi-page link (e.g. "about.html", "/contact")
    const cleanPath = href.replace(/^\\.?\\//, '');
    window.parent.postMessage({
      type: 'GENWEB_PREVIEW_NAVIGATE',
      href: cleanPath,
      rawHref: href
    }, '*');
  }, true);

  // Intercept form submissions
  document.addEventListener('submit', function(e) {
    e.preventDefault();
    e.stopPropagation();
    const form = e.target;
    const formData = new FormData(form);
    const dataObj = Object.fromEntries(formData.entries());
    window.parent.postMessage({
      type: 'GENWEB_FORM_SUBMIT',
      formData: dataObj
    }, '*');

    const feedback = document.createElement('div');
    feedback.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#10b981;color:#050914;font-family:system-ui,sans-serif;font-weight:700;font-size:12px;padding:8px 18px;border-radius:9999px;box-shadow:0 10px 30px rgba(0,0,0,0.6);z-index:9999999;transition:all 0.3s ease;display:flex;align-items:center;gap:6px;';
    feedback.innerHTML = '<span>✓</span><span>Form Submitted (Preview Mode)</span>';
    document.body.appendChild(feedback);
    setTimeout(() => {
      feedback.style.opacity = '0';
      setTimeout(() => feedback.remove(), 300);
    }, 2500);
  }, true);

  // Override window.open
  window.open = function(url, target, features) {
    if (url && (url.startsWith('http://') || url.startsWith('https://'))) {
      return window.parent.open(url, '_blank', 'noopener,noreferrer');
    }
    console.warn('[Code2Cloud Preview] Blocked navigation popup to:', url);
    return null;
  };

  // -------------------------------------------------------------
  // 2. DOM TREE EXTRACTOR FOR LAYERS PANEL
  // -------------------------------------------------------------
  function extractDomTree() {
    function walk(node, depth = 0) {
      if (!node || depth > 8) return null;
      if (node.nodeType !== 1) return null;
      const tag = node.tagName.toLowerCase();
      if (['script', 'style', 'noscript', 'meta', 'link'].includes(tag)) return null;
      if (node.id === 'gw-inspector-badge' || node.id === 'compile-error-banner') return null;

      if (!node.dataset.gwId) {
        node.dataset.gwId = 'gw-el-' + (elementIdCounter++);
      }

      const gwId = node.dataset.gwId;
      const className = typeof node.className === 'string' ? node.className.replace(/gw-inspector-[a-z]+/g, '').trim() : '';
      const text = getDirectText(node);
      const src = node.getAttribute('src') || '';
      const href = node.getAttribute('href') || '';

      const children = [];
      for (let i = 0; i < node.children.length; i++) {
        const childItem = walk(node.children[i], depth + 1);
        if (childItem) children.push(childItem);
      }

      return {
        gwId,
        tagName: tag,
        className,
        id: node.id || '',
        text,
        src,
        href,
        children
      };
    }

    const root = document.getElementById('root') || document.body;
    const tree = walk(root);
    window.parent.postMessage({ type: 'GENWEB_DOM_TREE', tree }, '*');
  }

  function getUniqueSelector(el) {
    if (!el || el === document.body || el === document.documentElement) return '';
    if (el.id) return '#' + el.id;
    let path = el.tagName.toLowerCase();
    if (el.className && typeof el.className === 'string') {
      const firstClass = el.className.trim().split(/\\s+/).find(c => !c.startsWith('gw-'));
      if (firstClass) path += '.' + firstClass;
    }
    return path;
  }

  function getDirectText(el) {
    let text = '';
    for (let node of el.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        text += node.textContent;
      }
    }
    text = text.trim();
    if (!text && el.children.length === 0) {
      text = (el.innerText || el.textContent || '').trim();
    }
    return text;
  }

  function positionBadge(el) {
    if (!badge || !el) return;
    const rect = el.getBoundingClientRect();
    const tag = el.tagName.toLowerCase();
    const firstCls = (typeof el.className === 'string') ? el.className.trim().split(/\\s+/).find(c => !c.startsWith('gw-')) : '';
    const label = '<' + tag + (firstCls ? ('.' + firstCls.slice(0, 15)) : '') + '> ' + Math.round(rect.width) + '×' + Math.round(rect.height);
    badge.textContent = label;
    badge.style.display = 'block';
    const top = Math.max(4, rect.top - 24);
    const left = Math.max(4, rect.left);
    badge.style.top = top + 'px';
    badge.style.left = left + 'px';
  }

  function notifyElementSelected(target) {
    if (!target) return;
    if (!target.dataset.gwId) {
      target.dataset.gwId = 'gw-el-' + (elementIdCounter++);
    }
    const computed = window.getComputedStyle(target);
    const text = getDirectText(target);
    const rawClass = (target.className && typeof target.className === 'string')
      ? target.className.replace(/gw-inspector-[a-z]+/g, '').trim()
      : '';

    window.parent.postMessage({
      type: 'GENWEB_ELEMENT_SELECTED',
      data: {
        gwId: target.dataset.gwId,
        tagName: target.tagName.toLowerCase(),
        text: text,
        className: rawClass,
        selector: getUniqueSelector(target),
        src: target.getAttribute('src') || '',
        href: target.getAttribute('href') || '',
        styles: {
          color: computed.color,
          backgroundColor: computed.backgroundColor,
          fontSize: computed.fontSize,
          fontWeight: computed.fontWeight,
          textAlign: computed.textAlign,
          padding: computed.padding,
          margin: computed.margin,
          borderRadius: computed.borderRadius,
          display: computed.display
        }
      }
    }, '*');
  }

  document.addEventListener('mouseover', function(e) {
    if (!window.__gwInspectorActive) return;
    const target = e.target;
    if (target === badge || target === document.body || target === document.documentElement) return;
    if (hoveredEl && hoveredEl !== target) {
      hoveredEl.classList.remove('gw-inspector-hover');
    }
    hoveredEl = target;
    target.classList.add('gw-inspector-hover');
    positionBadge(target);
  }, true);

  document.addEventListener('mouseout', function(e) {
    if (!window.__gwInspectorActive) return;
    if (e.target && e.target.classList) {
      e.target.classList.remove('gw-inspector-hover');
    }
    if (badge && !hoveredEl) badge.style.display = 'none';
  }, true);

  document.addEventListener('click', function(e) {
    if (!window.__gwInspectorActive) return;
    e.preventDefault();
    e.stopPropagation();

    const target = e.target;
    if (target === badge || target === document.body || target === document.documentElement) return;

    if (selectedEl) {
      selectedEl.classList.remove('gw-inspector-selected');
    }
    selectedEl = target;
    target.classList.add('gw-inspector-selected');
    positionBadge(target);
    notifyElementSelected(target);
  }, true);

  window.addEventListener('message', function(event) {
    const msg = event.data;
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === 'GENWEB_TOGGLE_INSPECTOR') {
      window.__gwInspectorActive = !!msg.active;
      if (!window.__gwInspectorActive) {
        if (hoveredEl) hoveredEl.classList.remove('gw-inspector-hover');
        if (selectedEl) selectedEl.classList.remove('gw-inspector-selected');
        if (badge) badge.style.display = 'none';
      } else {
        extractDomTree();
      }
    }

    if (msg.type === 'GENWEB_REQUEST_DOM_TREE') {
      extractDomTree();
    }

    if (msg.type === 'GENWEB_HOVER_ELEMENT') {
      const el = document.querySelector('[data-gw-id="' + msg.gwId + '"]');
      if (el) {
        if (hoveredEl && hoveredEl !== el) hoveredEl.classList.remove('gw-inspector-hover');
        hoveredEl = el;
        el.classList.add('gw-inspector-hover');
        positionBadge(el);
      }
    }

    if (msg.type === 'GENWEB_SELECT_ELEMENT') {
      const el = document.querySelector('[data-gw-id="' + msg.gwId + '"]');
      if (el) {
        if (selectedEl) selectedEl.classList.remove('gw-inspector-selected');
        selectedEl = el;
        el.classList.add('gw-inspector-selected');
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        positionBadge(el);
        notifyElementSelected(el);
      }
    }

    if (msg.type === 'GENWEB_UPDATE_DOM') {
      const { gwId, text, className, src, href, styles } = msg;
      let target = gwId ? document.querySelector('[data-gw-id="' + gwId + '"]') : selectedEl;
      if (!target) return;

      if (text !== undefined && text !== null) {
        let updated = false;
        for (let node of target.childNodes) {
          if (node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 0) {
            node.textContent = text;
            updated = true;
            break;
          }
        }
        if (!updated) target.textContent = text;
      }

      if (className !== undefined && className !== null) {
        target.className = className + ' gw-inspector-selected';
      }

      if (src !== undefined && src !== null && target.tagName.toLowerCase() === 'img') {
        target.setAttribute('src', src);
      }

      if (href !== undefined && href !== null && (target.tagName.toLowerCase() === 'a' || target.hasAttribute('href'))) {
        target.setAttribute('href', href);
      }

      if (styles && typeof styles === 'object') {
        for (let prop in styles) {
          target.style[prop] = styles[prop];
        }
      }

      positionBadge(target);
      extractDomTree();
    }

    if (msg.type === 'GENWEB_DELETE_ELEMENT') {
      const el = msg.gwId ? document.querySelector('[data-gw-id="' + msg.gwId + '"]') : selectedEl;
      if (el && el.parentNode) {
        el.parentNode.removeChild(el);
        if (selectedEl === el) selectedEl = null;
        if (badge) badge.style.display = 'none';
        extractDomTree();
      }
    }

    if (msg.type === 'GENWEB_DUPLICATE_ELEMENT') {
      const el = msg.gwId ? document.querySelector('[data-gw-id="' + msg.gwId + '"]') : selectedEl;
      if (el && el.parentNode) {
        const clone = el.cloneNode(true);
        delete clone.dataset.gwId;
        clone.classList.remove('gw-inspector-selected', 'gw-inspector-hover');
        el.parentNode.insertBefore(clone, el.nextSibling);
        extractDomTree();
      }
    }

    if (msg.type === 'GENWEB_TOGGLE_VISIBILITY') {
      const el = msg.gwId ? document.querySelector('[data-gw-id="' + msg.gwId + '"]') : selectedEl;
      if (el) {
        if (el.style.display === 'none') {
          el.style.display = '';
        } else {
          el.style.display = 'none';
        }
        extractDomTree();
      }
    }

    if (msg.type === 'GENWEB_DESELECT') {
      if (selectedEl) selectedEl.classList.remove('gw-inspector-selected');
      if (badge) badge.style.display = 'none';
      selectedEl = null;
    }
  });

  window.parent.postMessage({ type: 'GENWEB_IFRAME_READY' }, '*');
  setTimeout(extractDomTree, 500);
})();
</script>
`;

// Rock-solid React 18 & HTML5 Preview Bundler
const bundlePreviewHtml = (fileContentsMap, framework) => {
    const isReact = framework === 'react' || Object.keys(fileContentsMap).some(p => p.endsWith('.jsx'));

    if (!isReact) {
        let html = fileContentsMap['index.html'] || fileContentsMap['/index.html'] || '';
        if (!html) {
            return `<!DOCTYPE html><html><body style="font-family:system-ui,sans-serif;background:#08090d;color:#94a3b8;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;"><div style="text-align:center;"><h2 style="color:#e2e8f0;margin-bottom:8px;">No index.html found</h2><p style="font-size:14px;color:#64748b;">Create or generate an index.html file to view live preview</p></div></body></html>`;
        }

        html = html.replace(/<link\s+[^>]*rel=["']stylesheet["'][^>]*>/gi, (match) => {
            const hrefMatch = match.match(/href=["']([^"']+)["']/i);
            if (!hrefMatch) return match;
            const href = hrefMatch[1].replace(/^\.\//, '').replace(/^\//, '');
            const cssContent = fileContentsMap[href];
            if (cssContent !== undefined) {
                return `<style data-inlined="${href}">\n${cssContent}\n</style>`;
            }
            return match;
        });

        html = html.replace(/<script\s+[^>]*src=["']([^"']+)["'][^>]*>\s*<\/script>/gi, (match, src) => {
            if (/^https?:\/\//i.test(src) || src.startsWith('//')) return match;
            const cleanSrc = src.replace(/^\.\//, '').replace(/^\//, '');
            const jsContent = fileContentsMap[cleanSrc];
            if (jsContent !== undefined) {
                return `<script data-inlined="${cleanSrc}">\n${jsContent}\n<\/script>`;
            }
            return match;
        });

        if (fileContentsMap['styles.css'] && !html.includes('data-inlined="styles.css"')) {
            html = html.includes('</head>')
                ? html.replace('</head>', `<style data-inlined="styles.css">\n${fileContentsMap['styles.css']}\n</style></head>`)
                : `<style data-inlined="styles.css">\n${fileContentsMap['styles.css']}\n</style>` + html;
        }

        if (fileContentsMap['script.js'] && !html.includes('data-inlined="script.js"')) {
            html = html.includes('</body>')
                ? html.replace('</body>', `<script data-inlined="script.js">\n${fileContentsMap['script.js']}\n<\/script></body>`)
                : html + `<script data-inlined="script.js">\n${fileContentsMap['script.js']}\n<\/script>`;
        }

        if (html.includes('</body>')) {
            return html.replace('</body>', `${INSPECTOR_INJECTION}\n</body>`);
        }
        return html + INSPECTOR_INJECTION;
    }

    const cssContent = fileContentsMap['src/index.css'] || fileContentsMap['index.css'] || fileContentsMap['styles.css'] || fileContentsMap['src/styles.css'] || '';

    const jsxFiles = Object.keys(fileContentsMap).filter(k => (k.endsWith('.jsx') || k.endsWith('.js')) && !k.includes('vite.config'));
    jsxFiles.sort((a, b) => {
        if (a.toLowerCase().includes('main') || a.toLowerCase().includes('index.')) return 1;
        if (b.toLowerCase().includes('main') || b.toLowerCase().includes('index.')) return -1;
        if (a.toLowerCase().includes('app.')) return 1;
        if (b.toLowerCase().includes('app.')) return -1;
        return 0;
    });

    let combinedJsx = '';
    for (const p of jsxFiles) {
        if (p.toLowerCase().includes('main.') && jsxFiles.some(f => f.toLowerCase().includes('app.'))) continue;
        let c = fileContentsMap[p] || '';
        c = c.replace(/import\s+React(?:\s*,\s*\{[^}]*\})?\s+from\s+['"][^'"]+['"];?/g, '');
        c = c.replace(/import\s+\{[^}]*\}\s+from\s+['"](?:react|react-dom|react-dom\/client)['"];?/g, '');
        c = c.replace(/import\s*\{([^}]+)\}\s*from\s*['"][^'"]*lucide-react['"];?/g, 'const { $1 } = window.LucideProxy;');
        c = c.replace(/import\s+([A-Za-z0-9_]+)\s+from\s*['"][^'"]*lucide-react['"];?/g, 'const $1 = window.LucideProxy.$1;');
        c = c.replace(/import\s+[^;]+from\s+['"][^'"]*lucide-react['"];?/g, '');
        c = c.replace(/import\s+[^;]+from\s+['"][^'"]*(?:framer-motion|motion\/react)['"];?/g, '');
        c = c.replace(/import\s+['"][^'"]+\.css['"];?/g, '');
        c = c.replace(/import\s+[\w\s{},*]+\s+from\s+['"][^'"]+['"];?/g, '');
        c = c.replace(/export\s+default\s+function\s+([A-Za-z0-9_]+)/g, 'function $1');
        c = c.replace(/export\s+default\s+function\s*\(/g, 'function App(');
        c = c.replace(/export\s+default\s+/g, 'const App = ');
        c = c.replace(/export\s+(const|let|var|function)\s+/g, '$1 ');
        combinedJsx += '\n' + c + '\n';
    }

    let htmlTemplate = fileContentsMap['index.html'] || fileContentsMap['/index.html'] || '';
    const titleMatch = htmlTemplate.match(/<title>([^<]+)<\/title>/i);
    const pageTitle = titleMatch ? titleMatch[1] : 'React Live Preview';

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${pageTitle}</title>
  <base target="_self">
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            primary: '#6366f1',
            secondary: '#a855f7',
            accent: '#06b6d4'
          },
          fontFamily: {
            sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
            mono: ['JetBrains Mono', 'monospace']
          }
        }
      }
    };
  </script>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet" />
  <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  <style>
    body { font-family: 'Plus Jakarta Sans', sans-serif; margin: 0; padding: 0; background-color: #08090d; }
    ${cssContent}
  </style>
</head>
<body class="bg-[#08090d] text-slate-100 antialiased selection:bg-indigo-500 selection:text-white">
  <div id="root"></div>

  <div id="compile-error-banner" style="display:none;position:fixed;top:0;left:0;right:0;bottom:0;background:#090d16;color:#f87171;padding:32px;font-family:system-ui;z-index:99999;overflow:auto;">
    <div style="max-width:700px;margin:40px auto;background:#131b2e;padding:24px;border-radius:16px;border:1px solid #ef4444;box-shadow:0 25px 50px rgba(0,0,0,0.5);">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;">
        <span style="font-size:24px;">⚠️</span>
        <h2 style="margin:0;font-size:18px;font-weight:700;color:#fca5a5;">Compilation Error in Preview</h2>
      </div>
      <pre id="compile-error-text" style="font-family:monospace;background:#060a12;padding:16px;border-radius:10px;font-size:13px;line-height:1.5;white-space:pre-wrap;color:#fecaca;overflow-x:auto;"></pre>
      <div style="margin-top:20px;display:flex;gap:12px;">
        <button onclick="window.location.reload()" style="background:#6366f1;color:#fff;border:none;padding:8px 16px;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;">
          Retry Preview
        </button>
      </div>
    </div>
  </div>

  <script>
    window.addEventListener('error', function(e) {
      const banner = document.getElementById('compile-error-banner');
      const text = document.getElementById('compile-error-text');
      if (banner && text) {
        banner.style.display = 'block';
        text.innerText = (e.message || 'Syntax/runtime error') + (e.lineno ? '\\nLine: ' + e.lineno + ':' + e.colno : '');
      }
    });
  </script>

  <script type="text/babel">
    const { useState, useEffect, useRef, useMemo, useCallback, useContext, useReducer, createContext, Fragment, forwardRef } = React;

    // Universal Lucide SVG Catalog
    const LUCIDE_PATHS = {
      Sparkles: '<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>',
      ArrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
      ArrowLeft: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
      Check: '<path d="M20 6 9 17l-5-5"/>',
      CheckCircle: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
      CheckCircle2: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
      Star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
      Zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
      Shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/>',
      Menu: '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
      X: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
      ChevronRight: '<path d="m9 18 6-6-6-6"/>',
      ChevronDown: '<path d="m6 9 6 6 6-6"/>',
      ChevronLeft: '<path d="m15 18-6-6 6-6"/>',
      ChevronUp: '<path d="m18 15-6-6-6 6"/>',
      Search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
      ExternalLink: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/>',
      Code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
      Globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
      User: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
      Users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
      Heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
      Copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
      Flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
      Rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
      Lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
      Mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
      Phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
      Github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
      Layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.9a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 12.65-8.58 3.9a2 2 0 0 1-1.66 0L2 12.65"/><path d="m22 17.65-8.58 3.9a2 2 0 0 1-1.66 0L2 17.65"/>',
      Play: '<polygon points="6 3 20 12 6 21 6 3"/>',
      RefreshCw: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
      Send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
      ShoppingBag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
      ShoppingCart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
      Plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
      Minus: '<path d="M5 12h14"/>',
      Trash2: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
      Truck: '<rect width="16" height="13" x="1" y="6" rx="2"/><polygon points="17 8 20 8 23 11 23 16 17 16 17 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
      ShieldCheck: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/>',
      SlidersHorizontal: '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
      Filter: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
      Calendar: '<rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/>',
      Clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
      MapPin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
      CreditCard: '<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>',
      TrendingUp: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
      Gauge: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
      Award: '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
      Wind: '<path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/>',
      BatteryCharging: '<path d="m11 7-3 5h4l-3 5"/><path d="M18 11V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/><path d="M22 11v2"/>'
    };

    function createLucideIcon(name) {
      return forwardRef(function LucideIconComponent({ size = 20, className = '', strokeWidth = 2, color = 'currentColor', style = {}, ...props }, ref) {
        const rawSvg = LUCIDE_PATHS[name] || '<polygon points=\"12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9 12 2\"/>';
        return (
          <svg
            ref={ref}
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style }}
            dangerouslySetInnerHTML={{ __html: rawSvg }}
            {...props}
          />
        );
      });
    }

    const lucideIcons = {};
    for (const key of Object.keys(LUCIDE_PATHS)) {
      window[key] = createLucideIcon(key);
      lucideIcons[key] = window[key];
    }

    window.LucideProxy = new Proxy(lucideIcons, {
      get(target, prop) {
        if (!target[prop] && typeof prop === 'string' && /^[A-Z]/.test(prop)) {
          target[prop] = createLucideIcon(prop);
          window[prop] = target[prop];
        }
        return target[prop] || createLucideIcon('Sparkles');
      }
    });

    const motion = new Proxy({}, {
      get(target, prop) {
        return forwardRef(function MotionShim({ initial, animate, transition, whileHover, whileTap, whileInView, exit, ...props }, ref) {
          return React.createElement(prop, { ref, ...props });
        });
      }
    });
    const AnimatePresence = ({ children }) => React.createElement(React.Fragment, null, children);

    // Global theme variables to prevent ReferenceError in AI-generated components
    window.accentGradient = 'from-indigo-500 via-purple-500 to-pink-500';
    window.primary = '#6366f1';
    window.secondary = '#a855f7';
    window.brand = 'Nexus AI';

    class ErrorBoundary extends React.Component {
      constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
      }
      static getDerivedStateFromError(error) {
        return { hasError: true, error };
      }
      componentDidCatch(error, info) {
        console.error("Preview render exception:", error, info);
      }
      render() {
        if (this.state.hasError) {
          return (
            <div style={{ padding: '32px', color: '#f87171', background: '#090d16', minHeight: '100vh', fontFamily: 'system-ui' }}>
              <div style={{ maxWidth: '650px', margin: '40px auto', background: '#131b2e', padding: '24px', borderRadius: '16px', border: '1px solid #ef4444', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <span style={{ fontSize: '20px' }}>⚠️</span>
                  <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold', color: '#fca5a5' }}>Preview Render Error</h2>
                </div>
                <p style={{ margin: '0 0 16px', fontSize: '14px', color: '#cbd5e1', lineHeight: '1.5' }}>
                  {this.state.error?.message || 'A runtime exception was thrown while rendering your application.'}
                </p>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    onClick={() => this.setState({ hasError: false, error: null })}
                    style={{ background: '#6366f1', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}
                  >
                    Retry Render
                  </button>
                </div>
              </div>
            </div>
          );
        }
        return this.props.children;
      }
    }

    // Injected React Application Source Code
    ${combinedJsx}

    // Mount to DOM
    const mountNode = document.getElementById('root');
    if (mountNode) {
      const TargetComponent = typeof App !== 'undefined' ? App : () => (
        <div className="min-h-screen flex items-center justify-center p-6 text-slate-400 font-mono text-sm">
          No default App component found. Export default function App() to preview.
        </div>
      );
      const root = ReactDOM.createRoot(mountNode);
      root.render(
        <ErrorBoundary>
          <TargetComponent />
        </ErrorBoundary>
      );
    }
  </script>
  ${INSPECTOR_INJECTION}
</body>
</html>`;
};

// ==============================================================================
// RECURSIVE LAYERS TREE NODE COMPONENT
// ==============================================================================
function LayerTreeNode({ node, depth = 0, selectedId, onSelect, onHover, onDelete, onDuplicate, onToggleVisibility }) {
    const [expanded, setExpanded] = useState(true);

    if (!node) return null;

    const hasChildren = node.children && node.children.length > 0;
    const isSelected = selectedId === node.gwId;

    const getIconForTag = (tag) => {
        if (['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'span', 'b', 'strong'].includes(tag)) return <Type className="w-3 h-3 text-cyan-400" />;
        if (tag === 'img') return <ImageIcon className="w-3 h-3 text-emerald-400" />;
        if (['a', 'button'].includes(tag)) return <Link2 className="w-3 h-3 text-amber-400" />;
        if (['header', 'nav', 'footer'].includes(tag)) return <LayoutGrid className="w-3 h-3 text-purple-400" />;
        if (['section', 'main'].includes(tag)) return <Layers className="w-3 h-3 text-indigo-400" />;
        return <Move className="w-3 h-3 text-slate-400" />;
    };

    return (
        <div className="select-none text-xs">
            <div
                onClick={() => onSelect(node.gwId)}
                onMouseEnter={() => onHover(node.gwId)}
                className={`group flex items-center justify-between py-1 px-2 rounded-lg cursor-pointer transition-all ${
                    isSelected
                        ? 'bg-indigo-600/25 text-white border border-indigo-500/50 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]'
                }`}
                style={{ paddingLeft: `${Math.max(6, depth * 14)}px` }}
            >
                <div className="flex items-center gap-1.5 overflow-hidden">
                    {hasChildren ? (
                        <button
                            onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }}
                            className="p-0.5 rounded hover:bg-white/10 text-slate-500 hover:text-slate-200"
                        >
                            {expanded ? <ChevronDown className="w-2.5 h-2.5" /> : <ChevronRight className="w-2.5 h-2.5" />}
                        </button>
                    ) : (
                        <span className="w-2.5" />
                    )}

                    <span className="shrink-0">{getIconForTag(node.tagName)}</span>
                    <span className={`font-mono text-[11px] font-semibold ${isSelected ? 'text-indigo-300' : 'text-slate-300'}`}>
                        &lt;{node.tagName}&gt;
                    </span>
                    {node.text && (
                        <span className="truncate text-[10px] text-slate-500 italic max-w-[90px]">
                            "{node.text}"
                        </span>
                    )}
                </div>

                {/* Node Quick Action Hover Buttons */}
                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        onClick={(e) => { e.stopPropagation(); onToggleVisibility(node.gwId); }}
                        title="Toggle Visibility"
                        className="p-1 rounded text-slate-500 hover:text-slate-200 hover:bg-white/10"
                    >
                        <EyeOff className="w-2.5 h-2.5" />
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); onDuplicate(node.gwId); }}
                        title="Duplicate Element"
                        className="p-1 rounded text-slate-500 hover:text-slate-200 hover:bg-white/10"
                    >
                        <Copy className="w-2.5 h-2.5" />
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); onDelete(node.gwId); }}
                        title="Delete Element"
                        className="p-1 rounded text-rose-400 hover:text-rose-200 hover:bg-rose-500/20"
                    >
                        <Trash2 className="w-2.5 h-2.5" />
                    </button>
                </div>
            </div>

            {hasChildren && expanded && (
                <div className="border-l border-white/[0.06] ml-2">
                    {node.children.map((child, idx) => (
                        <LayerTreeNode
                            key={child.gwId || idx}
                            node={child}
                            depth={depth + 1}
                            selectedId={selectedId}
                            onSelect={onSelect}
                            onHover={onHover}
                            onDelete={onDelete}
                            onDuplicate={onDuplicate}
                            onToggleVisibility={onToggleVisibility}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

// ==============================================================================
// MAIN WORKSPACE COMPONENT
// ==============================================================================
export default function Workspace() {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();

    const [project, setProject] = useState(null);
    const [files, setFiles] = useState([]);
    const [fileContents, setFileContents] = useState({});
    const [activeFile, setActiveFile] = useState(null);
    const [fileContent, setFileContent] = useState('');
    const [openTabs, setOpenTabs] = useState([]);
    const [unsaved, setUnsaved] = useState(false);
    const [saving, setSaving] = useState(false);
    const [viewport, setViewport] = useState('desktop');
    const [viewMode, setViewMode] = useState(VIEW_MODE.SPLIT);
    const [showLeftSidebar, setShowLeftSidebar] = useState(true);
    const [leftSidebarTab, setLeftSidebarTab] = useState('assistant'); // 'assistant' | 'explorer' | 'layers'
    const [messages, setMessages] = useState([]);
    const [chatInput, setChatInput] = useState('');
    const [generating, setGenerating] = useState(false);
    const [generationStep, setGenerationStep] = useState(0);
    const [generationStatus, setGenerationStatus] = useState('');
    const [streamingFile, setStreamingFile] = useState(null);
    const [streamedFilesList, setStreamedFilesList] = useState([]);
    const [versions, setVersions] = useState([]);
    const [showVersions, setShowVersions] = useState(false);
    const [loadingProject, setLoadingProject] = useState(true);
    const [projectLoadError, setProjectLoadError] = useState(null);
    const [publishing, setPublishing] = useState(false);
    const [showPublishModal, setShowPublishModal] = useState(false);
    const [previewKey, setPreviewKey] = useState(1);

    // Undo / Redo History Stack
    const [historyStack, setHistoryStack] = useState([]);
    const [redoStack, setRedoStack] = useState([]);

    // Visual DOM Inspector & Layers State
    const [isInspectorActive, setIsInspectorActive] = useState(false);
    const [selectedElement, setSelectedElement] = useState(null);
    const [origElemData, setOrigElemData] = useState(null);
    const [customClassInput, setCustomClassInput] = useState('');
    const [domTree, setDomTree] = useState(null);
    const [activeInspectorTab, setActiveInspectorTab] = useState('layout'); // 'layout' | 'typography' | 'appearance' | 'media' | 'actions'

    // GitHub Integration State
    const [showGithubModal, setShowGithubModal] = useState(false);
    const [githubTab, setGithubTab] = useState('push');
    const [githubToken, setGithubToken] = useState(() => localStorage.getItem('genweb_gh_token') || '');
    const [githubRepoName, setGithubRepoName] = useState('');
    const [githubBranch, setGithubBranch] = useState('main');
    const [githubCommitMsg, setGithubCommitMsg] = useState('feat: update website components via Code2Cloud');
    const [githubImportUrl, setGithubImportUrl] = useState('');
    const [githubPushing, setGithubPushing] = useState(false);
    const [githubPushResult, setGithubPushResult] = useState(null);
    const [githubImporting, setGithubImporting] = useState(false);

    const chatEndRef = useRef(null);
    const editorRef = useRef(null);
    const autoSaveTimer = useRef(null);
    const visualAutoSaveTimer = useRef(null);
    const iframeRef = useRef(null);
    const generationTriggered = useRef(false);

    const serverUrl = getBaseServerUrl();

    const bundledHtml = useMemo(() => {
        return bundlePreviewHtml(fileContents, project?.framework);
    }, [fileContents, project?.framework]);

    const selectOptimalActiveFile = useCallback((fileList, currentActive) => {
        if (currentActive && fileList.some(f => f.path === currentActive.path)) {
            return currentActive;
        }
        const reactApp = fileList.find(f => f.path === 'src/App.jsx' || f.path === 'App.jsx');
        if (reactApp) return reactApp;
        const mainJsx = fileList.find(f => f.path === 'src/main.jsx');
        if (mainJsx) return mainJsx;
        const indexHtml = fileList.find(f => f.path === 'index.html');
        if (indexHtml) return indexHtml;
        return fileList[0] || null;
    }, []);

    // -------------------------------------------------------------
    // SNAPSHOT / UNDO / REDO MANAGERS
    // -------------------------------------------------------------
    const pushHistorySnapshot = useCallback((oldSnapshot) => {
        setHistoryStack(prev => [...prev.slice(-30), oldSnapshot]);
        setRedoStack([]);
    }, []);

    const handleUndo = useCallback(() => {
        if (historyStack.length === 0) return;
        const prevSnapshot = historyStack[historyStack.length - 1];
        setHistoryStack(prev => prev.slice(0, -1));
        setRedoStack(prev => [...prev, fileContents]);
        setFileContents(prevSnapshot);
        if (activeFile && prevSnapshot[activeFile.path] !== undefined) {
            setFileContent(prevSnapshot[activeFile.path]);
        }
        setUnsaved(true);
        triggerVisualAutoSave(activeFile?.path || 'src/App.jsx', prevSnapshot[activeFile?.path || 'src/App.jsx']);
        toast('Action undone', { icon: '↩️', duration: 1500 });
    }, [historyStack, fileContents, activeFile]);

    const handleRedo = useCallback(() => {
        if (redoStack.length === 0) return;
        const nextSnapshot = redoStack[redoStack.length - 1];
        setRedoStack(prev => prev.slice(0, -1));
        setHistoryStack(prev => [...prev, fileContents]);
        setFileContents(nextSnapshot);
        if (activeFile && nextSnapshot[activeFile.path] !== undefined) {
            setFileContent(nextSnapshot[activeFile.path]);
        }
        setUnsaved(true);
        triggerVisualAutoSave(activeFile?.path || 'src/App.jsx', nextSnapshot[activeFile?.path || 'src/App.jsx']);
        toast('Action redone', { icon: '↪️', duration: 1500 });
    }, [redoStack, fileContents, activeFile]);

    // Global Keyboard Shortcuts (Undo/Redo, Save)
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'z' && !e.shiftKey) {
                e.preventDefault();
                handleUndo();
            } else if ((e.metaKey || e.ctrlKey) && (e.key === 'y' || (e.shiftKey && (e.key === 'z' || e.key === 'Z')))) {
                e.preventDefault();
                handleRedo();
            } else if ((e.metaKey || e.ctrlKey) && e.key === 's') {
                e.preventDefault();
                handleManualSave();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleUndo, handleRedo]);

    // -------------------------------------------------------------
    // LOAD PROJECT DATA
    // -------------------------------------------------------------
    const loadProject = useCallback(async () => {
        try {
            setLoadingProject(true);
            setProjectLoadError(null);
            const { data } = await api.get(`/api/projects/${projectId}`);
            const projectObj = data?.project || data;
            if (!projectObj || !projectObj._id) {
                throw new Error('Project not found or invalid response');
            }
            setProject(projectObj);

            const fileList = data.files || projectObj.files || [];
            setFiles(fileList);

            const contentsMap = {};
            fileList.forEach(f => {
                if (f && f.path) {
                    contentsMap[f.path] = f.content || '';
                }
            });
            setFileContents(contentsMap);

            const targetFile = selectOptimalActiveFile(fileList, activeFile);
            if (targetFile) {
                setActiveFile(targetFile);
                setFileContent(contentsMap[targetFile.path] || targetFile.content || '');
                setOpenTabs(prev => prev.includes(targetFile.path) ? prev : [...prev, targetFile.path]);
            }
        } catch (err) {
            console.error('Failed to load project:', err);
            setProjectLoadError(err.response?.data?.message || err.message || 'Failed to load project');
        } finally {
            setLoadingProject(false);
        }
    }, [projectId, selectOptimalActiveFile, activeFile]);

    useEffect(() => {
        loadProject();
    }, [projectId]);

    const openFile = (file) => {
        if (!openTabs.includes(file.path)) {
            setOpenTabs(prev => [...prev, file.path]);
        }
        setActiveFile(file);
        setFileContent(fileContents[file.path] !== undefined ? fileContents[file.path] : file.content || '');
    };

    const closeTab = (path, e) => {
        e?.stopPropagation();
        const nextTabs = openTabs.filter(p => p !== path);
        setOpenTabs(nextTabs);
        if (activeFile?.path === path) {
            if (nextTabs.length > 0) {
                const nextPath = nextTabs[nextTabs.length - 1];
                const nextFile = files.find(f => f.path === nextPath) || { path: nextPath };
                openFile(nextFile);
            } else {
                setActiveFile(null);
                setFileContent('');
            }
        }
    };

    const handleEditorChange = (value) => {
        setFileContent(value);
        setUnsaved(true);
        if (activeFile) {
            setFileContents(prev => ({
                ...prev,
                [activeFile.path]: value
            }));

            clearTimeout(autoSaveTimer.current);
            autoSaveTimer.current = setTimeout(async () => {
                try {
                    setSaving(true);
                    await api.put(`/api/projects/${projectId}/files`, {
                        path: activeFile.path,
                        content: value
                    });
                    setUnsaved(false);
                } catch (err) {
                    console.error('Auto-save error:', err);
                } finally {
                    setSaving(false);
                }
            }, 1000);
        }
    };

    const handleManualSave = async () => {
        if (!activeFile) return;
        try {
            setSaving(true);
            await api.put(`/api/projects/${projectId}/files`, {
                path: activeFile.path,
                content: fileContent
            });
            setUnsaved(false);
            toast.success('File saved');
        } catch {
            toast.error('Save failed');
        } finally {
            setSaving(false);
        }
    };

    const refreshPreview = () => {
        setPreviewKey(k => k + 1);
        toast.success('Preview refreshed');
    };

    // -------------------------------------------------------------
    // VISUAL EDITOR & INSPECTOR CONTROLLERS
    // -------------------------------------------------------------
    const triggerVisualAutoSave = useCallback((targetPath, newContent) => {
        clearTimeout(visualAutoSaveTimer.current);
        visualAutoSaveTimer.current = setTimeout(async () => {
            try {
                await api.put(`/api/projects/${projectId}/files`, {
                    path: targetPath,
                    content: newContent
                });
                setUnsaved(false);
            } catch (err) {
                console.error('Visual editor auto-save error:', err);
            }
        }, 800);
    }, [projectId]);

    const updateSelectedElementText = (newText) => {
        if (!selectedElement) return;

        iframeRef.current?.contentWindow?.postMessage({
            type: 'GENWEB_UPDATE_DOM',
            gwId: selectedElement.gwId,
            text: newText
        }, '*');

        const oldText = origElemData?.text;
        if (oldText && oldText !== newText) {
            const targetPath = (activeFile && fileContents[activeFile.path]?.includes(oldText))
                ? activeFile.path
                : (Object.keys(fileContents).find(p => p.endsWith('.jsx') && fileContents[p]?.includes(oldText)) ||
                   Object.keys(fileContents).find(p => fileContents[p]?.includes(oldText)));

            if (targetPath && fileContents[targetPath]) {
                pushHistorySnapshot({ ...fileContents });
                const currentCode = fileContents[targetPath];
                const updatedCode = currentCode.replace(oldText, newText);
                setFileContents(prev => ({ ...prev, [targetPath]: updatedCode }));
                if (activeFile?.path === targetPath) {
                    setFileContent(updatedCode);
                }
                setUnsaved(true);
                triggerVisualAutoSave(targetPath, updatedCode);
            }
        }

        setSelectedElement(prev => ({ ...prev, text: newText }));
        setOrigElemData(prev => ({ ...prev, text: newText }));
    };

    const updateSelectedElementClasses = (newClasses) => {
        if (!selectedElement) return;

        iframeRef.current?.contentWindow?.postMessage({
            type: 'GENWEB_UPDATE_DOM',
            gwId: selectedElement.gwId,
            className: newClasses
        }, '*');

        const oldClasses = origElemData?.className;
        if (oldClasses !== undefined && oldClasses !== newClasses) {
            const targetPath = (activeFile && oldClasses && fileContents[activeFile.path]?.includes(oldClasses))
                ? activeFile.path
                : (Object.keys(fileContents).find(p => oldClasses && p.endsWith('.jsx') && fileContents[p]?.includes(oldClasses)) ||
                   Object.keys(fileContents).find(p => oldClasses && fileContents[p]?.includes(oldClasses)));

            if (targetPath && fileContents[targetPath]) {
                pushHistorySnapshot({ ...fileContents });
                const currentCode = fileContents[targetPath];
                const updatedCode = currentCode.replace(oldClasses, newClasses);
                setFileContents(prev => ({ ...prev, [targetPath]: updatedCode }));
                if (activeFile?.path === targetPath) {
                    setFileContent(updatedCode);
                }
                setUnsaved(true);
                triggerVisualAutoSave(targetPath, updatedCode);
            }
        }

        setSelectedElement(prev => ({ ...prev, className: newClasses }));
        setOrigElemData(prev => ({ ...prev, className: newClasses }));
        setCustomClassInput(newClasses);
    };

    const applyTailwindStyle = (regex, newClass) => {
        let classes = (selectedElement?.className || '').split(/\s+/).filter(Boolean);
        classes = classes.filter(c => !regex.test(c));
        if (newClass) classes.push(newClass);
        updateSelectedElementClasses(classes.join(' '));
    };

    const updateSelectedElementAttribute = (attr, newVal) => {
        if (!selectedElement) return;

        iframeRef.current?.contentWindow?.postMessage({
            type: 'GENWEB_UPDATE_DOM',
            gwId: selectedElement.gwId,
            [attr]: newVal
        }, '*');

        const oldVal = selectedElement[attr];
        if (oldVal && oldVal !== newVal) {
            const targetPath = (activeFile && fileContents[activeFile.path]?.includes(oldVal))
                ? activeFile.path
                : (Object.keys(fileContents).find(p => p.endsWith('.jsx') && fileContents[p]?.includes(oldVal)) ||
                   Object.keys(fileContents).find(p => fileContents[p]?.includes(oldVal)));

            if (targetPath && fileContents[targetPath]) {
                pushHistorySnapshot({ ...fileContents });
                const currentCode = fileContents[targetPath];
                const updatedCode = currentCode.replace(oldVal, newVal);
                setFileContents(prev => ({ ...prev, [targetPath]: updatedCode }));
                if (activeFile?.path === targetPath) {
                    setFileContent(updatedCode);
                }
                setUnsaved(true);
                triggerVisualAutoSave(targetPath, updatedCode);
            }
        }

        setSelectedElement(prev => ({ ...prev, [attr]: newVal }));
    };

    // Iframe message bridge & Preview Shield handler
    useEffect(() => {
        const handleMessage = (e) => {
            if (!e.data || typeof e.data !== 'object') return;

            if (e.data.type === 'GENWEB_IFRAME_READY') {
                if (isInspectorActive) {
                    iframeRef.current?.contentWindow?.postMessage({
                        type: 'GENWEB_TOGGLE_INSPECTOR',
                        active: true
                    }, '*');
                }
                iframeRef.current?.contentWindow?.postMessage({ type: 'GENWEB_REQUEST_DOM_TREE' }, '*');
            }

            if (e.data.type === 'GENWEB_DOM_TREE') {
                setDomTree(e.data.tree);
            }

            if (e.data.type === 'GENWEB_ELEMENT_SELECTED') {
                setSelectedElement(e.data.data);
                setOrigElemData(e.data.data);
                setCustomClassInput(e.data.data.className || '');
            }

            // Preview Shield: Safe Internal Navigation
            if (e.data.type === 'GENWEB_PREVIEW_NAVIGATE') {
                const targetPage = e.data.href;
                const matched = files.find(f => f.path.toLowerCase() === targetPage.toLowerCase() || f.path.toLowerCase().endsWith('/' + targetPage.toLowerCase()));
                if (matched) {
                    openFile(matched);
                    toast.success(`Navigating to ${matched.path} in editor`, { icon: '📄' });
                } else {
                    toast(`Navigation: ${e.data.rawHref} (simulated internal route)`, { icon: '🔗' });
                }
            }

            // Preview Shield: Form Interception
            if (e.data.type === 'GENWEB_FORM_SUBMIT') {
                toast.success('Form submitted in preview! (Inputs captured)', { icon: '📨' });
            }

            if (e.data.type === 'GENWEB_TOAST') {
                toast(e.data.message, { icon: 'ℹ️' });
            }
        };

        window.addEventListener('message', handleMessage);
        return () => window.removeEventListener('message', handleMessage);
    }, [isInspectorActive, files]);

    useEffect(() => {
        iframeRef.current?.contentWindow?.postMessage({
            type: 'GENWEB_TOGGLE_INSPECTOR',
            active: isInspectorActive
        }, '*');
        if (!isInspectorActive) {
            setSelectedElement(null);
            setOrigElemData(null);
        } else {
            setLeftSidebarTab('layers');
        }
    }, [isInspectorActive]);

    // -------------------------------------------------------------
    // AI GENERATION & MODIFICATION STREAMING PIPELINE
    // -------------------------------------------------------------
    const startAiGeneration = useCallback(async (promptText, frameworkType = 'react', isInitial = false) => {
        if (!promptText || generating) return;
        const prompt = promptText.trim();
        if (!prompt) return;

        setGenerating(true);
        setGenerationStep(1);
        setGenerationStatus('Analyzing prompt & design system requirements...');
        setLeftSidebarTab('assistant');
        setShowLeftSidebar(true);
        setStreamedFilesList([]);

        // Add user prompt to messages
        setMessages(prev => {
            const hasSameRecent = prev.length > 0 && prev[prev.length - 1].content === prompt;
            if (hasSameRecent) return prev;
            return [...prev, { role: 'user', content: prompt }];
        });

        // Add assistant thinking state
        setMessages(prev => [...prev, { role: 'assistant', content: '', thinking: true }]);

        // Persist active generation in localStorage for resilience against refreshes
        try {
            localStorage.setItem(`c2c_active_gen_${projectId}`, JSON.stringify({
                prompt,
                framework: frameworkType,
                timestamp: Date.now()
            }));
        } catch (e) {
            console.warn('Could not cache active generation:', e);
        }

        try {
            const token = localStorage.getItem('token');
            const isFirstBuild = isInitial || files.length === 0;
            const endpoint = isFirstBuild
                ? `${serverUrl}/api/generate/website`
                : `${serverUrl}/api/generate/chat`;

            const payload = isFirstBuild
                ? { prompt, projectId, framework: frameworkType || project?.framework || 'react' }
                : { prompt, projectId };

            const res = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                },
                credentials: 'include',
                body: JSON.stringify(payload)
            });

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.message || 'Generation request failed');
            }

            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';
            let finalSummary = '';
            let changedFilesList = [];

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const parts = buffer.split('\n\n');
                buffer = parts.pop() || '';

                for (const part of parts) {
                    if (!part.trim()) continue;
                    const lines = part.split('\n');
                    let event = 'message';
                    let dataStr = '';

                    for (const line of lines) {
                        const trimmedLine = line.trim();
                        if (trimmedLine.startsWith('event:')) {
                            event = trimmedLine.slice(6).trim();
                        } else if (trimmedLine.startsWith('data:')) {
                            dataStr = trimmedLine.slice(5).trim();
                        }
                    }

                    if (!dataStr) continue;

                    try {
                        const parsed = JSON.parse(dataStr);
                        const eventType = parsed.event || event;
                        const eventPayload = parsed.data !== undefined ? parsed.data : parsed;

                        if (eventType === 'status') {
                            const msg = eventPayload.message || eventPayload.status || '';
                            if (msg) setGenerationStatus(msg);
                            if (eventPayload.step) setGenerationStep(eventPayload.step);
                        } else if (eventType === 'file' || eventType === 'file_saved' || eventType === 'file_writing') {
                            const filePath = eventPayload.path || eventPayload.file?.path;
                            const content = eventPayload.content !== undefined ? eventPayload.content : eventPayload.file?.content;
                            const op = eventPayload.operation || 'create';

                            if (filePath && op !== 'delete' && content !== undefined) {
                                setStreamingFile(filePath);
                                setStreamedFilesList(prev => prev.includes(filePath) ? prev : [...prev, filePath]);

                                pushHistorySnapshot({ ...fileContents });

                                setFileContents(prev => ({
                                    ...prev,
                                    [filePath]: content
                                }));

                                setFiles(prev => {
                                    const exists = prev.some(f => f.path === filePath);
                                    if (exists) {
                                        return prev.map(f => f.path === filePath ? { ...f, content } : f);
                                    }
                                    return [...prev, {
                                        path: filePath,
                                        content,
                                        language: eventPayload.language || detectLang(filePath)
                                    }];
                                });

                                // Live editor switch to prominent file as code streams
                                setActiveFile(prev => {
                                    if (!prev || filePath === 'src/App.jsx' || (filePath === 'index.html' && !prev.path.endsWith('.jsx'))) {
                                        setFileContent(content);
                                        setOpenTabs(tabs => tabs.includes(filePath) ? tabs : [...tabs, filePath]);
                                        return { path: filePath, content, language: eventPayload.language || detectLang(filePath) };
                                    }
                                    if (prev.path === filePath) {
                                        setFileContent(content);
                                    }
                                    return prev;
                                });
                            } else if (filePath && op === 'delete') {
                                setFileContents(prev => {
                                    const next = { ...prev };
                                    delete next[filePath];
                                    return next;
                                });
                                setFiles(prev => prev.filter(f => f.path !== filePath));
                            }
                        } else if (eventType === 'complete') {
                            finalSummary = eventPayload.summary || 'Website generated successfully!';
                            changedFilesList = eventPayload.files || eventPayload.filesChanged || [];
                            if (Array.isArray(eventPayload.files) && eventPayload.files.length > 0) {
                                const newMap = {};
                                eventPayload.files.forEach(f => {
                                    if (f.path && f.content !== undefined) {
                                        newMap[f.path] = f.content;
                                    }
                                });
                                setFileContents(prev => ({ ...prev, ...newMap }));
                                setFiles(eventPayload.files);
                                const best = selectOptimalActiveFile(eventPayload.files, null);
                                if (best) {
                                    setActiveFile(best);
                                    setFileContent(newMap[best.path] || best.content || '');
                                    setOpenTabs(prev => prev.includes(best.path) ? prev : [...prev, best.path]);
                                }
                            }
                        } else if (eventType === 'error') {
                            throw new Error(eventPayload.message || 'Generation encountered an error');
                        }
                    } catch (parseErr) {
                        console.warn('SSE line parse issue:', parseErr);
                    }
                }
            }

            // Cleanup active gen storage on success
            try {
                localStorage.removeItem(`c2c_active_gen_${projectId}`);
            } catch (_) {}

            setMessages(prev => prev.map((m, i) =>
                i === prev.length - 1 && m.thinking
                    ? {
                        role: 'assistant',
                        content: finalSummary || 'Application components engineered and compiled successfully.',
                        filesChanged: changedFilesList
                      }
                    : m
            ));

            setPreviewKey(k => k + 1);
            toast.success('Website generated successfully!', { icon: '🚀' });
        } catch (err) {
            console.error('Generation failure:', err);
            toast.error(err.message || 'Generation failed');
            setMessages(prev => prev.map((m, i) =>
                i === prev.length - 1 && m.thinking
                    ? {
                        role: 'assistant',
                        content: `Generation interrupted: ${err.message}`,
                        error: true,
                        retryPrompt: prompt
                      }
                    : m
            ));
            try {
                localStorage.removeItem(`c2c_active_gen_${projectId}`);
            } catch (_) {}
        } finally {
            setGenerating(false);
            setStreamingFile(null);
            setTimeout(() => setGenerationStatus(''), 5000);
        }
    }, [generating, projectId, files.length, serverUrl, project?.framework, selectOptimalActiveFile, pushHistorySnapshot, fileContents]);

    // Handle prompt submission in AI Assistant
    const handleSendChat = async (e) => {
        e?.preventDefault();
        const prompt = chatInput.trim();
        if (!prompt || generating) return;
        setChatInput('');
        await startAiGeneration(prompt, project?.framework || 'react', false);
    };

    // Auto-Generation on Mount from Navigation state, localStorage, or project status
    useEffect(() => {
        if (!project || loadingProject || generationTriggered.current) return;

        // 1. Check navigation state from Dashboard
        if (location.state?.autoGenerate && location.state?.prompt) {
            generationTriggered.current = true;
            const prompt = location.state.prompt;
            const framework = location.state.framework || project.framework || 'react';
            window.history.replaceState({}, '');
            startAiGeneration(prompt, framework, true);
            return;
        }

        // 2. Check localStorage cached active generation (resilient resume)
        try {
            const rawCached = localStorage.getItem(`c2c_active_gen_${projectId}`);
            if (rawCached) {
                const cached = JSON.parse(rawCached);
                if (cached.prompt && (Date.now() - (cached.timestamp || 0) < 10 * 60 * 1000)) {
                    generationTriggered.current = true;
                    startAiGeneration(cached.prompt, cached.framework || project.framework || 'react', files.length === 0);
                    return;
                }
            }
        } catch (e) {
            console.warn('Cache check error:', e);
        }

        // 3. Project status === 'generating' and has initialPrompt
        if (project.status === 'generating' && project.initialPrompt && files.length === 0) {
            generationTriggered.current = true;
            startAiGeneration(project.initialPrompt, project.framework || 'react', true);
        }
    }, [project, loadingProject, location.state, projectId, files.length, startAiGeneration]);

    const handleExportZip = async () => {
        try {
            const zip = new JSZip();
            Object.entries(fileContents).forEach(([path, content]) => {
                zip.file(path, content);
            });
            const isReact = project?.framework === 'react' || Object.keys(fileContents).some(p => p.endsWith('.jsx'));
            if (isReact && !fileContents['package.json']) {
                zip.file('package.json', JSON.stringify({
                    name: (project?.name || 'react-app').toLowerCase().replace(/[^a-z0-9]/g, '-'),
                    private: true,
                    version: '0.0.0',
                    type: 'module',
                    scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview' },
                    dependencies: { react: '^18.3.1', 'react-dom': '^18.3.1' },
                    devDependencies: { '@vitejs/plugin-react': '^4.3.1', vite: '^5.4.0' }
                }, null, 2));
            }
            if (isReact && !fileContents['vite.config.js']) {
                zip.file('vite.config.js', `import { defineConfig } from 'vite';\nimport react from '@vitejs/plugin-react';\n\nexport default defineConfig({\n  plugins: [react()]\n});`);
            }
            const blob = await zip.generateAsync({ type: 'blob' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${(project?.name || 'website').toLowerCase().replace(/[^a-z0-9]/g, '-')}.zip`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            toast.success('ZIP archive downloaded');
        } catch {
            toast.error('Failed to export ZIP');
        }
    };

    const handleOpenInNewTab = () => {
        const blob = new Blob([bundledHtml], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        window.open(url, '_blank');
    };

    const handleDeploy = async () => {
        try {
            setPublishing(true);
            const { data } = await api.post(`/api/projects/${projectId}/deploy`);
            setProject(data.project);
            setShowPublishModal(true);
            toast.success('Website deployed live!');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Deployment failed');
        } finally {
            setPublishing(false);
        }
    };

    const handleUnpublish = async () => {
        try {
            setPublishing(true);
            const { data } = await api.post(`/api/projects/${projectId}/unpublish`);
            setProject(data.project);
            setShowPublishModal(false);
            toast.success('Site unpublished');
        } catch {
            toast.error('Failed to unpublish');
        } finally {
            setPublishing(false);
        }
    };

    const loadVersions = async () => {
        try {
            const { data } = await api.get(`/api/projects/${projectId}/versions`);
            setVersions(data);
            setShowVersions(true);
        } catch {
            toast.error('Failed to load version history');
        }
    };

    const restoreVersion = async (versionId) => {
        try {
            await api.post(`/api/projects/${projectId}/versions/${versionId}/restore`);
            toast.success('Version restored');
            setShowVersions(false);
            await loadProject();
        } catch {
            toast.error('Failed to restore version');
        }
    };

    const handleGithubPush = async (e) => {
        e?.preventDefault();
        if (!githubToken.trim()) return toast.error('Please enter your GitHub Personal Access Token');
        if (!githubRepoName.trim()) return toast.error('Please enter a repository name');

        try {
            setGithubPushing(true);
            setGithubPushResult(null);
            localStorage.setItem('genweb_gh_token', githubToken.trim());

            const { data } = await api.post(`/api/projects/${projectId}/github/push`, {
                token: githubToken.trim(),
                repoName: githubRepoName.trim(),
                branch: githubBranch.trim() || 'main',
                commitMessage: githubCommitMsg.trim() || 'feat: update website components via Code2Cloud'
            });

            setGithubPushResult(data);
            toast.success('Committed & pushed to GitHub!');
        } catch (err) {
            toast.error(err.response?.data?.message || 'GitHub push failed');
        } finally {
            setGithubPushing(false);
        }
    };

    const handleGithubImport = async (e) => {
        e?.preventDefault();
        if (!githubImportUrl.trim()) return toast.error('Please enter a repository URL');

        try {
            setGithubImporting(true);
            const { data } = await api.post(`/api/projects/${projectId}/github/import`, {
                repoUrl: githubImportUrl.trim(),
                branch: githubBranch.trim() || undefined,
                token: githubToken.trim() || undefined
            });

            toast.success(`Imported ${data.filesImported} files from GitHub!`);
            setShowGithubModal(false);
            await loadProject();
        } catch (err) {
            toast.error(err.response?.data?.message || 'GitHub import failed');
        } finally {
            setGithubImporting(false);
        }
    };

    if (loadingProject) {
        return (
            <div className="h-screen w-screen flex flex-col bg-[#07090e] text-slate-100 font-sans overflow-hidden select-none">
                {/* Skeleton Header */}
                <header className="h-14 border-b border-white/[0.08] bg-[#090b12] px-4 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-white/[0.06] animate-pulse" />
                        <div className="w-36 h-4 rounded-lg bg-white/[0.06] animate-pulse" />
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-24 h-7 rounded-lg bg-white/[0.06] animate-pulse" />
                        <div className="w-20 h-7 rounded-lg bg-white/[0.06] animate-pulse" />
                    </div>
                </header>
                {/* Skeleton Arena */}
                <div className="flex-1 flex overflow-hidden">
                    <div className="w-72 h-full border-r border-white/[0.08] bg-[#090b12] p-4 space-y-3">
                        <div className="w-28 h-4 rounded bg-white/[0.06] animate-pulse" />
                        <div className="w-full h-8 rounded-lg bg-white/[0.04] animate-pulse" />
                        <div className="w-full h-8 rounded-lg bg-white/[0.04] animate-pulse" />
                        <div className="w-full h-8 rounded-lg bg-white/[0.04] animate-pulse" />
                    </div>
                    <div className="flex-1 flex flex-col items-center justify-center bg-[#05060a]">
                        <div className="relative flex flex-col items-center">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 flex items-center justify-center mb-4 shadow-xl">
                                <Sparkles className="w-8 h-8 text-indigo-400 animate-pulse" />
                            </div>
                            <h2 className="text-base font-semibold text-slate-200 mb-1">Loading Studio Workspace</h2>
                            <p className="text-xs text-slate-400 font-mono">Initializing virtual environment & project state...</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (projectLoadError) {
        return (
            <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#07090e] text-slate-100 p-6 select-none">
                <div className="max-w-md w-full bg-[#0d101a] border border-rose-500/30 rounded-2xl p-6 shadow-2xl text-center">
                    <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mx-auto mb-4">
                        <AlertCircle className="w-6 h-6" />
                    </div>
                    <h2 className="text-lg font-bold text-white mb-2">Project Unavailable</h2>
                    <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                        {projectLoadError}
                    </p>
                    <div className="flex items-center justify-center gap-3">
                        <button
                            onClick={loadProject}
                            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition-all shadow-md"
                        >
                            Retry Connection
                        </button>
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-xs font-semibold text-slate-300 transition-all border border-white/[0.08]"
                        >
                            Return to Dashboard
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="h-screen w-screen flex flex-col bg-[#07090e] text-slate-100 font-sans overflow-hidden select-none">
            {/* ============================================================================== */}
            {/* TOP APPLICATION BAR */}
            {/* ============================================================================== */}
            <header className="h-14 border-b border-white/[0.08] bg-[#090b12]/95 backdrop-blur-md px-4 flex items-center justify-between shrink-0 z-30">
                {/* Left: Brand / Project Details & Undo/Redo */}
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors"
                        title="Back to Dashboard"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div className="w-px h-5 bg-white/10" />

                    <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-600 to-purple-600 flex items-center justify-center font-bold text-white text-xs shadow-md shadow-indigo-500/25">
                            {project?.name ? project.name.charAt(0).toUpperCase() : 'C'}
                        </div>
                        <span className="text-sm font-bold text-white tracking-tight hidden sm:block max-w-[200px] truncate">
                            {project?.name || 'Code2Cloud Project'}
                        </span>
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                            {project?.framework === 'react' || Object.keys(fileContents).some(p => p.endsWith('.jsx')) ? '⚛️ React 18' : '🌐 HTML5'}
                        </span>

                        {saving ? (
                            <span className="text-xs text-amber-400 flex items-center gap-1.5 ml-2 font-medium">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" /> Saving...
                            </span>
                        ) : unsaved ? (
                            <span className="text-xs text-slate-400 flex items-center gap-1.5 ml-2 font-medium" title="Unsaved changes (Press ⌘S)">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" /> Unsaved
                            </span>
                        ) : (
                            <span className="text-xs text-emerald-400/90 flex items-center gap-1.5 ml-2 font-medium">
                                <Check className="w-3.5 h-3.5" /> Saved
                            </span>
                        )}
                    </div>

                    {/* Undo / Redo Buttons */}
                    <div className="hidden sm:flex items-center gap-0.5 border-l border-white/10 pl-2 ml-1">
                        <button
                            onClick={handleUndo}
                            disabled={historyStack.length === 0}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 hover:bg-white/[0.06] transition-colors"
                            title="Undo (⌘Z / Ctrl+Z)"
                        >
                            <Undo2 className="w-4 h-4" />
                        </button>
                        <button
                            onClick={handleRedo}
                            disabled={redoStack.length === 0}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 hover:bg-white/[0.06] transition-colors"
                            title="Redo (⇧⌘Z / Ctrl+Y)"
                        >
                            <Redo2 className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Center: View Mode & Responsive Viewport Switcher */}
                <div className="flex items-center gap-2">
                    {/* View Mode Toggle */}
                    <div className="flex items-center p-1 rounded-xl bg-white/[0.04] border border-white/[0.06]">
                        <button
                            onClick={() => setViewMode(VIEW_MODE.SPLIT)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                                viewMode === VIEW_MODE.SPLIT ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                            }`}
                        >
                            <Columns className="w-3.5 h-3.5" />
                            <span className="hidden md:inline">Split</span>
                        </button>
                        <button
                            onClick={() => setViewMode(VIEW_MODE.PREVIEW)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                                viewMode === VIEW_MODE.PREVIEW ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                            }`}
                        >
                            <Eye className="w-3.5 h-3.5" />
                            <span className="hidden md:inline">Preview</span>
                        </button>
                        <button
                            onClick={() => setViewMode(VIEW_MODE.CODE)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                                viewMode === VIEW_MODE.CODE ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                            }`}
                        >
                            <Code2 className="w-3.5 h-3.5" />
                            <span className="hidden md:inline">Code</span>
                        </button>
                    </div>

                    {/* Responsive Viewport Switcher */}
                    {(viewMode === VIEW_MODE.PREVIEW || viewMode === VIEW_MODE.SPLIT) && (
                        <div className="hidden lg:flex items-center p-1 rounded-xl bg-white/[0.04] border border-white/[0.06]">
                            <button
                                onClick={() => setViewport('desktop')}
                                className={`p-1.5 rounded-lg transition-all ${viewport === 'desktop' ? 'bg-white/10 text-cyan-300 font-bold' : 'text-slate-400 hover:text-white'}`}
                                title="Desktop Fluid (100%)"
                            >
                                <Monitor className="w-3.5 h-3.5" />
                            </button>
                            <button
                                onClick={() => setViewport('tablet')}
                                className={`p-1.5 rounded-lg transition-all ${viewport === 'tablet' ? 'bg-white/10 text-cyan-300 font-bold' : 'text-slate-400 hover:text-white'}`}
                                title="Tablet Viewport (768px)"
                            >
                                <Tablet className="w-3.5 h-3.5" />
                            </button>
                            <button
                                onClick={() => setViewport('mobile')}
                                className={`p-1.5 rounded-lg transition-all ${viewport === 'mobile' ? 'bg-white/10 text-cyan-300 font-bold' : 'text-slate-400 hover:text-white'}`}
                                title="Mobile Viewport (375px)"
                            >
                                <Smartphone className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    )}
                </div>

                {/* Right: Tools & Deployment */}
                <div className="flex items-center gap-2">
                    {/* Visual Edit Toggle */}
                    <button
                        onClick={() => setIsInspectorActive(!isInspectorActive)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                            isInspectorActive
                                ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white border-violet-400 shadow-md shadow-indigo-500/25 ring-1 ring-violet-400/50'
                                : 'text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.06]'
                        }`}
                        title="Toggle In-Place Visual Design Editor & Layers"
                    >
                        <MousePointerClick className={`w-3.5 h-3.5 ${isInspectorActive ? 'animate-bounce text-violet-200' : 'text-slate-400'}`} />
                        <span className="hidden sm:inline">Visual Edit</span>
                        {isInspectorActive && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse ml-0.5" />}
                    </button>

                    {/* GitHub Sync Trigger */}
                    <button
                        onClick={() => setShowGithubModal(true)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] transition-colors"
                        title="GitHub Sync"
                    >
                        <GithubIcon className="w-3.5 h-3.5 text-slate-300" />
                        <span className="hidden sm:inline">GitHub</span>
                    </button>

                    {/* Left Panel Toggle */}
                    <button
                        onClick={() => setShowLeftSidebar(!showLeftSidebar)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                            showLeftSidebar
                                ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/40 shadow-sm'
                                : 'text-slate-400 hover:text-white border-white/[0.06] hover:bg-white/[0.06]'
                        }`}
                        title="Toggle Left Panel (AI Assistant, Explorer, Layers)"
                    >
                        <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                        <span className="hidden sm:inline">AI Assistant</span>
                    </button>

                    {/* Refresh Live Preview */}
                    <button
                        onClick={refreshPreview}
                        className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors border border-white/[0.06]"
                        title="Reload live preview"
                    >
                        <RotateCw className="w-3.5 h-3.5" />
                    </button>

                    {/* Open External Tab */}
                    <button
                        onClick={handleOpenInNewTab}
                        className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors border border-white/[0.06] hidden md:flex"
                        title="Open preview in new tab"
                    >
                        <ExternalLink className="w-3.5 h-3.5" />
                    </button>

                    {/* Export ZIP */}
                    <button
                        onClick={handleExportZip}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] transition-colors hidden sm:flex"
                        title="Download Project ZIP"
                    >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export</span>
                    </button>

                    {/* Publish / Deployment */}
                    {project?.status === 'published' ? (
                        <button
                            onClick={() => setShowPublishModal(true)}
                            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 hover:bg-emerald-500/25 transition-all shadow-md shadow-emerald-500/10"
                        >
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            <span>Live Site</span>
                        </button>
                    ) : (
                        <button
                            onClick={handleDeploy}
                            disabled={publishing}
                            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:opacity-95 active:scale-95 transition-all shadow-lg shadow-indigo-500/20"
                        >
                            {publishing ? (
                                <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <Rocket className="w-3.5 h-3.5" />
                            )}
                            <span>Publish</span>
                        </button>
                    )}
                </div>
            </header>

            {/* Generation Progress HUD */}
            <AnimatePresence>
                {(generating || generationStatus) && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="bg-gradient-to-r from-indigo-950/80 via-purple-950/80 to-[#0c0e17] border-b border-indigo-500/30 px-6 py-2.5 flex items-center justify-between shrink-0 shadow-lg backdrop-blur-md z-20"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-6 h-6 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 animate-pulse">
                                <Sparkles className="w-3.5 h-3.5" />
                            </div>
                            <div>
                                <span className="text-xs font-bold text-indigo-200">AI Architect: </span>
                                <span className="text-xs text-slate-300">{generationStatus || 'Synthesizing application components...'}</span>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ============================================================================== */}
            {/* MAIN STUDIO ARENA */}
            {/* ============================================================================== */}
            <div className="flex-1 flex overflow-hidden relative">
                {/* ------------------------------------------------------------- */}
                {/* LEFT SIDEBAR: AI ASSISTANT / EXPLORER / LAYERS TABS */}
                {/* ------------------------------------------------------------- */}
                <AnimatePresence>
                    {showLeftSidebar && (
                        <motion.aside
                            initial={{ width: 0, opacity: 0 }}
                            animate={{ width: 330, opacity: 1 }}
                            exit={{ width: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="h-full border-r border-white/[0.08] bg-[#090b12] flex flex-col shrink-0 overflow-hidden z-20"
                        >
                            {/* Left Tab Switcher */}
                            <div className="h-11 px-3 border-b border-white/[0.06] flex items-center justify-between shrink-0 bg-white/[0.02]">
                                <div className="flex items-center gap-1 bg-white/[0.03] p-1 rounded-xl border border-white/5">
                                    <button
                                        onClick={() => setLeftSidebarTab('assistant')}
                                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                                            leftSidebarTab === 'assistant' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                                        }`}
                                    >
                                        <Sparkles className="w-3 h-3 text-indigo-300" />
                                        <span>AI Assistant</span>
                                    </button>
                                    <button
                                        onClick={() => setLeftSidebarTab('explorer')}
                                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                                            leftSidebarTab === 'explorer' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                                        }`}
                                    >
                                        <Folder className="w-3 h-3 text-indigo-300" />
                                        <span>Files</span>
                                    </button>
                                    <button
                                        onClick={() => { setLeftSidebarTab('layers'); setIsInspectorActive(true); }}
                                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                                            leftSidebarTab === 'layers' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                                        }`}
                                    >
                                        <Layers className="w-3 h-3 text-indigo-300" />
                                        <span>Layers</span>
                                    </button>
                                </div>
                                <button
                                    onClick={() => setShowLeftSidebar(false)}
                                    className="p-1 rounded text-slate-500 hover:text-white transition-colors"
                                >
                                    <PanelLeftClose className="w-3.5 h-3.5" />
                                </button>
                            </div>

                            {/* TAB 1: AI ASSISTANT CHAT */}
                            {leftSidebarTab === 'assistant' && (
                                <div className="flex-1 flex flex-col overflow-hidden">
                                    <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
                                        {messages.length === 0 ? (
                                            <div className="flex flex-col items-center justify-center h-full text-center py-8 px-2">
                                                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-3 shadow-lg shadow-indigo-500/10">
                                                    <Sparkles className="w-6 h-6" />
                                                </div>
                                                <h3 className="text-sm font-semibold text-slate-200 mb-1">Conversational Architect</h3>
                                                <p className="text-xs text-slate-400 max-w-xs mb-6">
                                                    Describe edits or enhancements in plain English. The AI edits only the relevant React components.
                                                </p>
                                                <div className="space-y-2 w-full text-left">
                                                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-1">Quick Prompts</p>
                                                    {[
                                                        'Change color theme to electric cyan & dark mode',
                                                        'Add an interactive pricing section with 3 tiers',
                                                        'Make navigation sticky with glassmorphism',
                                                        'Add customer testimonials with ratings'
                                                    ].map(prompt => (
                                                        <button
                                                            key={prompt}
                                                            onClick={() => setChatInput(prompt)}
                                                            className="w-full text-xs text-left p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-slate-300 hover:text-white border border-white/[0.05] transition-all flex items-center justify-between group"
                                                        >
                                                            <span className="truncate">{prompt}</span>
                                                            <ChevronRight className="w-3 h-3 text-slate-500 group-hover:text-indigo-400 shrink-0 ml-1" />
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        ) : (
                                            messages.map((msg, i) => (
                                                <div key={i} className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs shrink-0 font-bold ${msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-white/10 text-indigo-300 border border-white/10'}`}>
                                                        {msg.role === 'user' ? user?.userName?.[0]?.toUpperCase() || 'U' : '✨'}
                                                    </div>
                                                    <div className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed ${
                                                        msg.role === 'user'
                                                            ? 'bg-indigo-600 text-white rounded-tr-none'
                                                            : msg.error
                                                            ? 'bg-rose-950/40 text-rose-200 border border-rose-500/30 rounded-tl-none'
                                                            : 'bg-white/[0.05] text-slate-200 border border-white/[0.08] rounded-tl-none'
                                                    }`}>
                                                        {msg.thinking ? (
                                                            <div className="space-y-2 py-1">
                                                                <div className="flex items-center gap-2 text-indigo-300 font-medium">
                                                                    <div className="w-3.5 h-3.5 border-2 border-indigo-400/30 border-t-indigo-400 rounded-full animate-spin" />
                                                                    <span>{generationStatus || 'Synthesizing application components...'}</span>
                                                                </div>
                                                                <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                                                                    <div
                                                                        className="h-full bg-indigo-500 transition-all duration-300"
                                                                        style={{ width: `${Math.max(20, (generationStep / 4) * 100)}%` }}
                                                                    />
                                                                </div>
                                                                {streamingFile && (
                                                                    <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
                                                                        <FileCode className="w-3 h-3 text-cyan-400" />
                                                                        <span>Writing {streamingFile}...</span>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <>
                                                                <p className="whitespace-pre-wrap">{msg.content}</p>
                                                                {msg.error && msg.retryPrompt && (
                                                                    <button
                                                                        onClick={() => startAiGeneration(msg.retryPrompt, project?.framework || 'react', false)}
                                                                        className="mt-2.5 px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 font-semibold text-[11px] flex items-center gap-1.5 transition-colors"
                                                                    >
                                                                        <RotateCw className="w-3 h-3" />
                                                                        <span>Retry Prompt</span>
                                                                    </button>
                                                                )}
                                                                {msg.filesChanged && msg.filesChanged.length > 0 && (
                                                                    <div className="mt-2.5 pt-2 border-t border-white/[0.08] space-y-1">
                                                                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                                                            Files Updated ({msg.filesChanged.length})
                                                                        </div>
                                                                        <div className="flex flex-wrap gap-1">
                                                                            {msg.filesChanged.map((fc, fIdx) => {
                                                                                const pathStr = typeof fc === 'string' ? fc : fc.path;
                                                                                return (
                                                                                    <button
                                                                                        key={fIdx}
                                                                                        onClick={() => {
                                                                                            const matched = files.find(f => f.path === pathStr) || { path: pathStr };
                                                                                            openFile(matched);
                                                                                        }}
                                                                                        className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 hover:text-white border border-white/5 transition-colors flex items-center gap-1"
                                                                                    >
                                                                                        <Check className="w-2.5 h-2.5 text-emerald-400" />
                                                                                        <span>{pathStr}</span>
                                                                                    </button>
                                                                                );
                                                                            })}
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                        <div ref={chatEndRef} />
                                    </div>

                                    {/* Chat Input */}
                                    <div className="p-3 border-t border-white/[0.08] bg-[#0c0e17]">
                                        <form onSubmit={handleSendChat} className="flex flex-col gap-2">
                                            <div className="relative rounded-xl bg-white/[0.04] border border-white/[0.1] focus-within:border-indigo-500/60 transition-colors p-2.5">
                                                <textarea
                                                    value={chatInput}
                                                    onChange={e => setChatInput(e.target.value)}
                                                    onKeyDown={e => {
                                                        if (e.key === 'Enter' && !e.shiftKey) {
                                                            e.preventDefault();
                                                            handleSendChat(e);
                                                        }
                                                    }}
                                                    rows={2}
                                                    placeholder="Ask AI Assistant to modify anything... (Enter to send)"
                                                    disabled={generating}
                                                    className="w-full bg-transparent text-xs text-white placeholder-slate-500 resize-none outline-none"
                                                />
                                                <div className="flex items-center justify-between pt-1">
                                                    <span className="text-[10px] text-slate-500">Shift + Enter for newline</span>
                                                    <button
                                                        type="submit"
                                                        disabled={!chatInput.trim() || generating}
                                                        className="p-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white transition-all shadow-md"
                                                    >
                                                        {generating ? (
                                                            <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                        ) : (
                                                            <Send className="w-3.5 h-3.5" />
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            )}

                            {/* TAB 2: FILE EXPLORER */}
                            {leftSidebarTab === 'explorer' && (
                                <div className="flex-1 overflow-y-auto py-2 px-1">
                                    <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                        Project Repository Files
                                    </div>
                                    {files.map(file => {
                                        const isActive = activeFile?.path === file.path;
                                        const isReactFile = file.path.endsWith('.jsx');
                                        return (
                                            <button
                                                key={file.path}
                                                onClick={() => openFile(file)}
                                                className={`w-full flex items-center gap-2 px-3 py-1.5 text-left text-xs rounded-lg transition-colors ${
                                                    isActive
                                                        ? 'bg-indigo-600/20 text-indigo-200 border border-indigo-500/40 font-medium'
                                                        : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]'
                                                }`}
                                            >
                                                <FileCode className={`w-3.5 h-3.5 shrink-0 ${isReactFile ? 'text-cyan-400' : file.path.endsWith('.css') ? 'text-blue-400' : 'text-slate-500'}`} />
                                                <span className="truncate">{file.path}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}

                            {/* TAB 3: VISUAL LAYERS TREE */}
                            {leftSidebarTab === 'layers' && (
                                <div className="flex-1 flex flex-col overflow-hidden">
                                    <div className="p-3 border-b border-white/[0.06] flex items-center justify-between">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            DOM Structure Hierarchy
                                        </span>
                                        <button
                                            onClick={() => iframeRef.current?.contentWindow?.postMessage({ type: 'GENWEB_REQUEST_DOM_TREE' }, '*')}
                                            className="text-[10px] text-cyan-400 hover:underline flex items-center gap-1"
                                        >
                                            <RotateCw className="w-2.5 h-2.5" /> Refresh
                                        </button>
                                    </div>
                                    <div className="flex-1 overflow-y-auto p-2">
                                        {domTree ? (
                                            <LayerTreeNode
                                                node={domTree}
                                                selectedId={selectedElement?.gwId}
                                                onSelect={(gwId) => {
                                                    iframeRef.current?.contentWindow?.postMessage({ type: 'GENWEB_SELECT_ELEMENT', gwId }, '*');
                                                }}
                                                onHover={(gwId) => {
                                                    iframeRef.current?.contentWindow?.postMessage({ type: 'GENWEB_HOVER_ELEMENT', gwId }, '*');
                                                }}
                                                onDelete={(gwId) => {
                                                    iframeRef.current?.contentWindow?.postMessage({ type: 'GENWEB_DELETE_ELEMENT', gwId }, '*');
                                                }}
                                                onDuplicate={(gwId) => {
                                                    iframeRef.current?.contentWindow?.postMessage({ type: 'GENWEB_DUPLICATE_ELEMENT', gwId }, '*');
                                                }}
                                                onToggleVisibility={(gwId) => {
                                                    iframeRef.current?.contentWindow?.postMessage({ type: 'GENWEB_TOGGLE_VISIBILITY', gwId }, '*');
                                                }}
                                            />
                                        ) : (
                                            <div className="py-12 text-center text-xs text-slate-500">
                                                <span>Loading DOM tree structure...</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </motion.aside>
                    )}
                </AnimatePresence>

                {/* ------------------------------------------------------------- */}
                {/* CENTER AREA: CODE EDITOR & LIVE PREVIEW CANVAS */}
                {/* ------------------------------------------------------------- */}
                <div className="flex-1 flex overflow-hidden">
                    {/* Monaco Code Editor */}
                    {viewMode !== VIEW_MODE.PREVIEW && (
                        <div className={`h-full flex flex-col overflow-hidden border-r border-white/[0.08] ${viewMode === VIEW_MODE.SPLIT ? 'w-1/2' : 'w-full'}`}>
                            {/* Editor Tabs */}
                            <div className="h-10 border-b border-white/[0.08] bg-[#0c0e17] flex items-center justify-between px-2 overflow-x-auto shrink-0">
                                <div className="flex items-center gap-1 overflow-x-auto">
                                    {!showLeftSidebar && (
                                        <button
                                            onClick={() => setShowLeftSidebar(true)}
                                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] mr-1"
                                            title="Open Sidebar"
                                        >
                                            <PanelLeftOpen className="w-3.5 h-3.5" />
                                        </button>
                                    )}
                                    {openTabs.map(tabPath => {
                                        const isTabActive = activeFile?.path === tabPath;
                                        const isReact = tabPath.endsWith('.jsx');
                                        return (
                                            <div
                                                key={tabPath}
                                                onClick={() => {
                                                    const f = files.find(file => file.path === tabPath) || { path: tabPath };
                                                    openFile(f);
                                                }}
                                                className={`group flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs cursor-pointer transition-all border ${
                                                    isTabActive
                                                        ? 'bg-[#151928] text-white border-indigo-500/30 font-medium shadow-sm'
                                                        : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04] border-transparent'
                                                }`}
                                            >
                                                <FileCode className={`w-3.5 h-3.5 ${isReact ? 'text-cyan-400' : tabPath.endsWith('.css') ? 'text-blue-400' : 'text-slate-500'}`} />
                                                <span>{tabPath.split('/').pop()}</span>
                                                {isTabActive && unsaved && (
                                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 ml-0.5" />
                                                )}
                                                <button
                                                    onClick={(e) => closeTab(tabPath, e)}
                                                    className="p-0.5 rounded text-slate-500 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
                                                >
                                                    <X className="w-3 h-3" />
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                    <button
                                        onClick={handleManualSave}
                                        disabled={!unsaved || saving}
                                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/[0.06] hover:bg-white/[0.1] text-slate-300 disabled:opacity-40 transition-colors"
                                        title="Save File (⌘S)"
                                    >
                                        <Save className="w-3 h-3" />
                                        <span>Save</span>
                                    </button>
                                </div>
                            </div>

                            {/* Monaco Editor Mount */}
                            <div className="flex-1 overflow-hidden relative bg-[#090b12]">
                                {activeFile ? (
                                    <Editor
                                        height="100%"
                                        language={detectLang(activeFile.path)}
                                        value={fileContent}
                                        onChange={handleEditorChange}
                                        onMount={ed => { editorRef.current = ed; }}
                                        theme="vs-dark"
                                        options={{
                                            fontSize: 13,
                                            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                                            lineNumbers: 'on',
                                            minimap: { enabled: false },
                                            scrollBeyondLastLine: false,
                                            wordWrap: 'on',
                                            tabSize: 2,
                                            automaticLayout: true,
                                            bracketPairColorization: { enabled: true },
                                            smoothScrolling: true,
                                            padding: { top: 12, bottom: 12 }
                                        }}
                                    />
                                ) : (
                                    <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-500">
                                        <Code2 className="w-10 h-10 mb-3 opacity-40" />
                                        <p className="text-sm font-medium text-slate-300">No file opened</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Preview Panel Canvas */}
                    {viewMode !== VIEW_MODE.CODE && (
                        <div className={`h-full flex flex-col overflow-hidden bg-[#05060a] ${viewMode === VIEW_MODE.SPLIT ? 'w-1/2' : 'w-full'}`}>
                            {/* Browser Mock Chrome Bar */}
                            <div className="h-10 border-b border-white/[0.08] bg-[#0c0e17] px-4 flex items-center justify-between shrink-0">
                                <div className="flex items-center gap-1.5">
                                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                                </div>

                                {/* URL Pill */}
                                <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-white/[0.04] border border-white/[0.06] text-xs font-mono text-slate-400 max-w-sm w-full mx-4">
                                    <Globe className="w-3 h-3 text-emerald-400 shrink-0" />
                                    <span className="truncate">https://preview.{project?.name ? project.name.toLowerCase().replace(/[^a-z0-9]/g, '-') : 'app'}.code2cloud.local</span>
                                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-semibold ml-auto shrink-0">SSL</span>
                                </div>

                                <div className="flex items-center gap-1.5 text-xs text-slate-500 font-mono">
                                    <span>{viewport === 'desktop' ? '100% Fluid' : viewport === 'tablet' ? '768 × 1024' : '375 × 667'}</span>
                                </div>
                            </div>

                            {/* Viewport Frame Container */}
                            <div className="flex-1 flex items-center justify-center p-3 overflow-hidden bg-[#07080e] relative">
                                <AnimatePresence>
                                    {isInspectorActive && !selectedElement && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="absolute top-5 z-30 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-950/80 border border-violet-500/40 text-violet-200 text-xs font-medium shadow-xl backdrop-blur-md pointer-events-none"
                                        >
                                            <MousePointerClick className="w-3.5 h-3.5 text-violet-400 animate-pulse" />
                                            <span>Visual Design Mode: Click any element to inspect & edit</span>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                <div
                                    className="transition-all duration-300 relative bg-[#08090d]"
                                    style={{
                                        width: VIEWPORT[viewport],
                                        height: viewport !== 'desktop' ? '94%' : '100%',
                                        maxHeight: '100%',
                                        borderRadius: viewport !== 'desktop' ? '20px' : '8px',
                                        overflow: 'hidden',
                                        boxShadow: viewport !== 'desktop' ? '0 25px 70px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.1)' : 'none'
                                    }}
                                >
                                    {files.length === 0 ? (
                                        generating ? (
                                            /* Active Generation HUD in Empty Canvas */
                                            <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-[#090b14] relative overflow-hidden">
                                                <div className="absolute w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
                                                <div className="relative max-w-lg w-full text-center space-y-6 z-10">
                                                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500/20 via-indigo-500/20 to-purple-500/20 border border-indigo-500/40 flex items-center justify-center mx-auto shadow-2xl shadow-indigo-500/20">
                                                        <Sparkles className="w-8 h-8 text-indigo-400 animate-pulse" />
                                                    </div>
                                                    <div>
                                                        <h3 className="text-lg font-bold text-white mb-1">Synthesizing Your Web Application</h3>
                                                        <p className="text-xs text-indigo-300 font-mono tracking-wide">{generationStatus || 'Analyzing requirements & engineering source files...'}</p>
                                                    </div>
                                                    <div className="w-full bg-white/[0.06] h-1.5 rounded-full overflow-hidden border border-white/[0.06]">
                                                        <div
                                                            className="h-full bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500 transition-all duration-500"
                                                            style={{ width: `${Math.max(15, (generationStep / 4) * 100)}%` }}
                                                        />
                                                    </div>
                                                    {streamedFilesList.length > 0 && (
                                                        <div className="bg-[#05070d]/80 border border-white/[0.08] rounded-xl p-3 text-left max-h-40 overflow-y-auto space-y-1.5 font-mono text-xs">
                                                            <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">Created Components:</div>
                                                            {streamedFilesList.map((fPath, idx) => (
                                                                <div key={idx} className="flex items-center gap-2 text-slate-300">
                                                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                                                    <span className="truncate">{fPath}</span>
                                                                    {streamingFile === fPath && (
                                                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 animate-pulse ml-auto">streaming</span>
                                                                    )}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ) : (
                                            /* Interactive Empty Canvas Starter */
                                            <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-[#090b14] relative overflow-hidden">
                                                <div className="absolute w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
                                                <div className="relative max-w-lg w-full text-center space-y-6 z-10">
                                                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500/20 via-indigo-500/20 to-purple-500/20 border border-white/10 flex items-center justify-center mx-auto shadow-2xl">
                                                        <Rocket className="w-8 h-8 text-cyan-400" />
                                                    </div>
                                                    <div>
                                                        <h3 className="text-xl font-bold text-white mb-2">Workspace Studio Ready</h3>
                                                        <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                                                            Select a bespoke architecture starter below or use the AI Assistant to generate your application.
                                                        </p>
                                                    </div>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
                                                        {[
                                                            { label: 'SaaS Platform', desc: 'Analytics dashboard & feature bento', prompt: 'Modern high-conversion AI SaaS landing page with dark theme, interactive pricing calculator, testimonial cards, and hero bento grid' },
                                                            { label: 'Automotive Showcase', desc: 'EV car configurator with live specs', prompt: 'Ultra-luxury futuristic electric supercar showcase with interactive 360-degree spec sheet, range estimator, and sleek dark aesthetic' },
                                                            { label: 'E-Commerce Store', desc: 'Minimalist street-wear with slide-over cart', prompt: 'Minimalist luxury streetwear online store with interactive slide-over shopping bag, product detail modal, and filterable catalog' },
                                                            { label: 'Creative Portfolio', desc: 'Design agency with glassmorphic cards', prompt: 'Award-winning creative design studio portfolio with sleek typography, interactive case study cards, and smooth micro-interactions' }
                                                        ].map(item => (
                                                            <button
                                                                key={item.label}
                                                                onClick={() => startAiGeneration(item.prompt, project?.framework || 'react', true)}
                                                                className="p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] hover:border-indigo-500/40 transition-all group text-left"
                                                            >
                                                                <div className="flex items-center justify-between mb-1">
                                                                    <span className="text-xs font-bold text-slate-200 group-hover:text-indigo-300">{item.label}</span>
                                                                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400" />
                                                                </div>
                                                                <p className="text-[11px] text-slate-400 leading-snug">{item.desc}</p>
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    ) : (
                                        <>
                                            <iframe
                                                ref={iframeRef}
                                                key={previewKey}
                                                srcDoc={bundledHtml}
                                                title="Website Live Preview"
                                                className="w-full h-full border-none bg-[#08090d]"
                                                sandbox="allow-scripts allow-forms allow-modals allow-same-origin"
                                            />
                                            {generating && (
                                                <div className="absolute bottom-4 left-4 right-4 bg-indigo-950/90 border border-indigo-500/40 rounded-xl p-3 shadow-2xl backdrop-blur-md flex items-center justify-between z-30">
                                                    <div className="flex items-center gap-2.5">
                                                        <div className="w-3.5 h-3.5 border-2 border-indigo-400/30 border-t-indigo-400 rounded-full animate-spin" />
                                                        <span className="text-xs font-medium text-indigo-200">{generationStatus || 'Updating preview components...'}</span>
                                                    </div>
                                                    {streamingFile && (
                                                        <span className="text-[11px] font-mono text-cyan-300">Writing {streamingFile}</span>
                                                    )}
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ------------------------------------------------------------- */}
                    {/* RIGHT SIDEBAR: PROFESSIONAL DOCKED PROPERTIES INSPECTOR */}
                    {/* ------------------------------------------------------------- */}
                    <AnimatePresence>
                        {isInspectorActive && selectedElement && (
                            <motion.aside
                                initial={{ width: 0, opacity: 0 }}
                                animate={{ width: 320, opacity: 1 }}
                                exit={{ width: 0, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="h-full border-l border-white/[0.08] bg-[#090b12] flex flex-col shrink-0 overflow-hidden z-20"
                            >
                                {/* Inspector Header */}
                                <div className="h-12 px-3 border-b border-white/[0.08] flex items-center justify-between shrink-0 bg-white/[0.02]">
                                    <div className="flex items-center gap-2 overflow-hidden">
                                        <span className="px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 font-mono font-bold text-[11px] border border-indigo-500/30">
                                            &lt;{selectedElement.tagName}&gt;
                                        </span>
                                        <span className="text-[11px] font-mono text-slate-400 truncate max-w-[130px]">
                                            {selectedElement.selector || 'element'}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <button
                                            onClick={() => {
                                                iframeRef.current?.contentWindow?.postMessage({ type: 'GENWEB_DUPLICATE_ELEMENT', gwId: selectedElement.gwId }, '*');
                                                toast.success('Element duplicated');
                                            }}
                                            title="Duplicate"
                                            className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10"
                                        >
                                            <Copy className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                            onClick={() => {
                                                iframeRef.current?.contentWindow?.postMessage({ type: 'GENWEB_DELETE_ELEMENT', gwId: selectedElement.gwId }, '*');
                                                setSelectedElement(null);
                                                toast.success('Element deleted');
                                            }}
                                            title="Delete"
                                            className="p-1 rounded text-rose-400 hover:text-rose-200 hover:bg-rose-500/20"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                            onClick={() => {
                                                setSelectedElement(null);
                                                setOrigElemData(null);
                                                iframeRef.current?.contentWindow?.postMessage({ type: 'GENWEB_DESELECT' }, '*');
                                            }}
                                            className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10"
                                        >
                                            <X className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>

                                {/* Inspector Categorized Tabs */}
                                <div className="flex items-center border-b border-white/[0.06] bg-black/20 p-1 text-[11px] font-semibold text-slate-400">
                                    <button
                                        onClick={() => setActiveInspectorTab('layout')}
                                        className={`flex-1 py-1.5 rounded-lg text-center transition-all ${
                                            activeInspectorTab === 'layout' ? 'bg-indigo-600 text-white font-bold shadow-sm' : 'hover:text-white'
                                        }`}
                                    >
                                        Layout
                                    </button>
                                    <button
                                        onClick={() => setActiveInspectorTab('typography')}
                                        className={`flex-1 py-1.5 rounded-lg text-center transition-all ${
                                            activeInspectorTab === 'typography' ? 'bg-indigo-600 text-white font-bold shadow-sm' : 'hover:text-white'
                                        }`}
                                    >
                                        Text
                                    </button>
                                    <button
                                        onClick={() => setActiveInspectorTab('appearance')}
                                        className={`flex-1 py-1.5 rounded-lg text-center transition-all ${
                                            activeInspectorTab === 'appearance' ? 'bg-indigo-600 text-white font-bold shadow-sm' : 'hover:text-white'
                                        }`}
                                    >
                                        Design
                                    </button>
                                    {selectedElement.tagName === 'img' && (
                                        <button
                                            onClick={() => setActiveInspectorTab('media')}
                                            className={`flex-1 py-1.5 rounded-lg text-center transition-all ${
                                                activeInspectorTab === 'media' ? 'bg-indigo-600 text-white font-bold shadow-sm' : 'hover:text-white'
                                            }`}
                                        >
                                            Media
                                        </button>
                                    )}
                                    {['a', 'button'].includes(selectedElement.tagName) && (
                                        <button
                                            onClick={() => setActiveInspectorTab('actions')}
                                            className={`flex-1 py-1.5 rounded-lg text-center transition-all ${
                                                activeInspectorTab === 'actions' ? 'bg-indigo-600 text-white font-bold shadow-sm' : 'hover:text-white'
                                            }`}
                                        >
                                            Action
                                        </button>
                                    )}
                                </div>

                                {/* Inspector Content Body */}
                                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                    {/* 1. LAYOUT CONTROLS */}
                                    {activeInspectorTab === 'layout' && (
                                        <div className="space-y-4 text-xs">
                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">
                                                    Display Mode
                                                </label>
                                                <div className="grid grid-cols-4 gap-1 bg-white/[0.03] p-1 rounded-xl border border-white/10">
                                                    {['flex', 'grid', 'block', 'hidden'].map(d => (
                                                        <button
                                                            key={d}
                                                            onClick={() => applyTailwindStyle(/^(flex|grid|block|hidden|inline-block)/, d)}
                                                            className="py-1 text-[11px] rounded-lg font-medium capitalize text-slate-300 hover:text-white hover:bg-white/10"
                                                        >
                                                            {d}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">
                                                    Flex Direction & Alignment
                                                </label>
                                                <div className="grid grid-cols-2 gap-2">
                                                    <button
                                                        onClick={() => applyTailwindStyle(/^flex-(row|col)/, 'flex-row')}
                                                        className="py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-slate-300 hover:text-white hover:bg-white/10"
                                                    >
                                                        Row ➡️
                                                    </button>
                                                    <button
                                                        onClick={() => applyTailwindStyle(/^flex-(row|col)/, 'flex-col')}
                                                        className="py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-slate-300 hover:text-white hover:bg-white/10"
                                                    >
                                                        Column ⬇️
                                                    </button>
                                                </div>
                                            </div>

                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">
                                                    Justify Content
                                                </label>
                                                <div className="grid grid-cols-4 gap-1 bg-white/[0.03] p-1 rounded-xl border border-white/10 text-[10px]">
                                                    {['start', 'center', 'between', 'end'].map(j => (
                                                        <button
                                                            key={j}
                                                            onClick={() => applyTailwindStyle(/^justify-(start|center|between|end|around)/, `justify-${j}`)}
                                                            className="py-1 rounded-lg capitalize text-slate-300 hover:text-white hover:bg-white/10"
                                                        >
                                                            {j}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">
                                                    Padding Presets
                                                </label>
                                                <div className="grid grid-cols-4 gap-1.5">
                                                    {['p-2', 'p-4', 'p-6', 'p-8', 'px-4 py-2', 'px-6 py-3', 'py-12', 'p-0'].map(p => (
                                                        <button
                                                            key={p}
                                                            onClick={() => applyTailwindStyle(/^p[x-z]?-/, p)}
                                                            className="py-1 px-1.5 rounded-lg bg-white/[0.04] hover:bg-white/10 border border-white/10 text-[10px] font-mono text-slate-300 truncate"
                                                        >
                                                            {p}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">
                                                    Width Constraints
                                                </label>
                                                <div className="grid grid-cols-3 gap-1.5">
                                                    {['w-full', 'w-auto', 'max-w-md', 'max-w-3xl', 'max-w-7xl', 'mx-auto'].map(w => (
                                                        <button
                                                            key={w}
                                                            onClick={() => applyTailwindStyle(/^(w-|max-w-|mx-auto)/, w)}
                                                            className="py-1 rounded-lg bg-white/[0.04] hover:bg-white/10 border border-white/10 text-[10px] font-mono text-slate-300 truncate"
                                                        >
                                                            {w}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* 2. TYPOGRAPHY CONTROLS */}
                                    {activeInspectorTab === 'typography' && (
                                        <div className="space-y-4 text-xs">
                                            {selectedElement.text !== undefined && (
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">
                                                        Content Text (Instant Sync)
                                                    </label>
                                                    <textarea
                                                        rows={3}
                                                        value={selectedElement.text}
                                                        onChange={e => updateSelectedElementText(e.target.value)}
                                                        placeholder="Enter text..."
                                                        className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs outline-none focus:border-indigo-500 transition-colors resize-y"
                                                    />
                                                </div>
                                            )}

                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">
                                                    Font Size
                                                </label>
                                                <div className="grid grid-cols-4 gap-1.5">
                                                    {['text-xs', 'text-sm', 'text-base', 'text-lg', 'text-xl', 'text-2xl', 'text-4xl', 'text-6xl'].map(s => (
                                                        <button
                                                            key={s}
                                                            onClick={() => applyTailwindStyle(/^text-(xs|sm|base|lg|xl|[2-9]xl)/, s)}
                                                            className="py-1 rounded-lg bg-white/[0.04] hover:bg-white/10 border border-white/10 text-[10px] font-mono text-slate-300"
                                                        >
                                                            {s.replace('text-', '')}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">
                                                    Font Weight
                                                </label>
                                                <div className="grid grid-cols-4 gap-1 bg-white/[0.03] p-1 rounded-xl border border-white/10">
                                                    {[
                                                        { label: 'Normal', cls: 'font-normal' },
                                                        { label: 'Medium', cls: 'font-medium' },
                                                        { label: 'Bold', cls: 'font-bold' },
                                                        { label: 'Black', cls: 'font-black' }
                                                    ].map(w => (
                                                        <button
                                                            key={w.label}
                                                            onClick={() => applyTailwindStyle(/^font-(normal|medium|semibold|bold|black|extrabold)/, w.cls)}
                                                            className="py-1 text-[10px] rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
                                                        >
                                                            {w.label}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">
                                                    Text Color
                                                </label>
                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                    {[
                                                        { label: 'White', cls: 'text-white', color: 'bg-white' },
                                                        { label: 'Slate', cls: 'text-slate-300', color: 'bg-slate-400' },
                                                        { label: 'Cyan', cls: 'text-cyan-400', color: 'bg-cyan-400' },
                                                        { label: 'Indigo', cls: 'text-indigo-400', color: 'bg-indigo-400' },
                                                        { label: 'Emerald', cls: 'text-emerald-400', color: 'bg-emerald-400' },
                                                        { label: 'Rose', cls: 'text-rose-400', color: 'bg-rose-400' },
                                                        { label: 'Amber', cls: 'text-amber-400', color: 'bg-amber-400' }
                                                    ].map(t => (
                                                        <button
                                                            key={t.label}
                                                            onClick={() => applyTailwindStyle(/^text-(white|slate|indigo|cyan|emerald|rose|amber|gray)-?[0-9]*/, t.cls)}
                                                            title={t.label}
                                                            className={`w-6 h-6 rounded-lg ${t.color} hover:scale-110 active:scale-95 transition-all shadow-sm`}
                                                        />
                                                    ))}
                                                </div>
                                            </div>

                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">
                                                    Alignment & Transform
                                                </label>
                                                <div className="grid grid-cols-3 gap-1 bg-white/[0.04] p-1 rounded-xl border border-white/10">
                                                    {['left', 'center', 'right'].map(align => (
                                                        <button
                                                            key={align}
                                                            onClick={() => applyTailwindStyle(/^text-(left|center|right)/, `text-${align}`)}
                                                            className="py-1 text-[11px] rounded-lg capitalize font-medium text-slate-300 hover:text-white hover:bg-white/10"
                                                        >
                                                            {align}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* 3. APPEARANCE & DESIGN CONTROLS */}
                                    {activeInspectorTab === 'appearance' && (
                                        <div className="space-y-4 text-xs">
                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">
                                                    Background Color & Gradients
                                                </label>
                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                    {[
                                                        { label: 'None', cls: 'bg-transparent', color: 'border border-dashed border-white/30' },
                                                        { label: 'Obsidian', cls: 'bg-[#07090e]', color: 'bg-[#07090e] border border-white/20' },
                                                        { label: 'Dark Navy', cls: 'bg-[#0e1324]', color: 'bg-[#0e1324]' },
                                                        { label: 'Indigo', cls: 'bg-indigo-600', color: 'bg-indigo-600' },
                                                        { label: 'Cyan', cls: 'bg-cyan-500', color: 'bg-cyan-500' },
                                                        { label: 'Emerald', cls: 'bg-emerald-600', color: 'bg-emerald-600' },
                                                        { label: 'Rose', cls: 'bg-rose-600', color: 'bg-rose-600' },
                                                        { label: 'Amber', cls: 'bg-amber-600', color: 'bg-amber-600' },
                                                        { label: 'Cyan-Indigo', cls: 'bg-gradient-to-r from-cyan-500 to-indigo-600', color: 'bg-gradient-to-r from-cyan-500 to-indigo-600' },
                                                        { label: 'Indigo-Pink', cls: 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500', color: 'bg-gradient-to-r from-indigo-500 to-pink-500' }
                                                    ].map(b => (
                                                        <button
                                                            key={b.label}
                                                            onClick={() => applyTailwindStyle(/^(bg-|from-|to-|via-)/, b.cls)}
                                                            title={b.label}
                                                            className={`w-6 h-6 rounded-lg ${b.color} hover:scale-110 active:scale-95 transition-all shadow-sm`}
                                                        />
                                                    ))}
                                                </div>
                                            </div>

                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">
                                                    Border Width & Radii
                                                </label>
                                                <div className="grid grid-cols-4 gap-1.5 mb-2">
                                                    {[
                                                        { label: 'None', cls: 'border-0' },
                                                        { label: '1px', cls: 'border border-white/10' },
                                                        { label: '2px', cls: 'border-2 border-cyan-500/40' },
                                                        { label: 'Dashed', cls: 'border border-dashed border-white/20' }
                                                    ].map(b => (
                                                        <button
                                                            key={b.label}
                                                            onClick={() => applyTailwindStyle(/^border(-[0-9a-z/]+)?$/, b.cls)}
                                                            className="py-1 rounded-lg bg-white/[0.04] border border-white/10 text-[10px] text-slate-300 hover:text-white"
                                                        >
                                                            {b.label}
                                                        </button>
                                                    ))}
                                                </div>

                                                <div className="grid grid-cols-4 gap-1 bg-white/[0.03] p-1 rounded-xl border border-white/10">
                                                    {[
                                                        { label: 'Sharp', cls: 'rounded-none' },
                                                        { label: 'MD', cls: 'rounded-xl' },
                                                        { label: '2XL', cls: 'rounded-3xl' },
                                                        { label: 'Pill', cls: 'rounded-full' }
                                                    ].map(r => (
                                                        <button
                                                            key={r.label}
                                                            onClick={() => applyTailwindStyle(/^rounded(-[a-z0-9]+)?$/, r.cls)}
                                                            className="py-1 text-[10px] rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
                                                        >
                                                            {r.label}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">
                                                    Shadow & Glow
                                                </label>
                                                <div className="grid grid-cols-3 gap-1.5">
                                                    {[
                                                        { label: 'None', cls: 'shadow-none' },
                                                        { label: 'Elevated', cls: 'shadow-2xl' },
                                                        { label: 'Cyan Glow', cls: 'shadow-xl shadow-cyan-500/25' },
                                                        { label: 'Purple Glow', cls: 'shadow-xl shadow-indigo-500/25' }
                                                    ].map(s => (
                                                        <button
                                                            key={s.label}
                                                            onClick={() => applyTailwindStyle(/^shadow(-[a-z0-9/]+)?$/, s.cls)}
                                                            className="py-1 px-1 rounded-lg bg-white/[0.04] border border-white/10 text-[10px] text-slate-300 hover:text-white truncate"
                                                        >
                                                            {s.label}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* 4. MEDIA & IMAGE CONTROLS */}
                                    {activeInspectorTab === 'media' && (
                                        <div className="space-y-4 text-xs">
                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">
                                                    Image Source URL
                                                </label>
                                                <input
                                                    type="text"
                                                    value={selectedElement.src || ''}
                                                    onChange={e => updateSelectedElementAttribute('src', e.target.value)}
                                                    placeholder="https://images.unsplash.com/..."
                                                    className="w-full px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-white font-mono text-[11px] outline-none focus:border-indigo-500"
                                                />
                                            </div>

                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">
                                                    Curated Unsplash Presets
                                                </label>
                                                <div className="grid grid-cols-2 gap-2">
                                                    {[
                                                        { name: 'AI & Tech', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80' },
                                                        { name: 'Workspace', url: 'https://images.unsplash.com/photo-1522071823999-973e21be55b4?auto=format&fit=crop&w=1200&q=80' },
                                                        { name: 'Architecture', url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80' },
                                                        { name: 'Automotive EV', url: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=1200&q=80' },
                                                        { name: 'Minimal Fashion', url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80' },
                                                        { name: 'Culinary Bistro', url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80' }
                                                    ].map(preset => (
                                                        <button
                                                            key={preset.name}
                                                            onClick={() => updateSelectedElementAttribute('src', preset.url)}
                                                            className="flex items-center gap-2 p-1.5 rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/10 text-left transition-all"
                                                        >
                                                            <img src={preset.url} alt="" className="w-8 h-8 rounded-lg object-cover shrink-0" />
                                                            <span className="text-[11px] font-medium text-slate-300 truncate">{preset.name}</span>
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">
                                                    Object Fit
                                                </label>
                                                <div className="grid grid-cols-2 gap-2">
                                                    <button
                                                        onClick={() => applyTailwindStyle(/^object-(cover|contain)/, 'object-cover')}
                                                        className="py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-slate-300 hover:text-white"
                                                    >
                                                        Cover (Fill)
                                                    </button>
                                                    <button
                                                        onClick={() => applyTailwindStyle(/^object-(cover|contain)/, 'object-contain')}
                                                        className="py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-slate-300 hover:text-white"
                                                    >
                                                        Contain (Scale)
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* 5. ACTIONS & LINK CONTROLS */}
                                    {activeInspectorTab === 'actions' && (
                                        <div className="space-y-4 text-xs">
                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">
                                                    Destination Link / Section Anchor
                                                </label>
                                                <input
                                                    type="text"
                                                    value={selectedElement.href || ''}
                                                    onChange={e => updateSelectedElementAttribute('href', e.target.value)}
                                                    placeholder="e.g. #pricing or https://..."
                                                    className="w-full px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-white font-mono text-[11px] outline-none focus:border-indigo-500"
                                                />
                                            </div>

                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">
                                                    Quick Anchors
                                                </label>
                                                <div className="grid grid-cols-3 gap-1.5">
                                                    {['#features', '#pricing', '#about', '#contact', '#testimonials'].map(a => (
                                                        <button
                                                            key={a}
                                                            onClick={() => updateSelectedElementAttribute('href', a)}
                                                            className="py-1 rounded-lg bg-white/[0.04] hover:bg-white/10 border border-white/10 text-[10px] font-mono text-cyan-300"
                                                        >
                                                            {a}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Pro Tailwind Class Editor Input */}
                                    <div className="pt-2 border-t border-white/10">
                                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center justify-between">
                                            <span>Tailwind Classes</span>
                                            <span className="text-slate-500 font-normal">Press Enter</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={customClassInput}
                                            onChange={e => setCustomClassInput(e.target.value)}
                                            onKeyDown={e => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    updateSelectedElementClasses(customClassInput);
                                                }
                                            }}
                                            onBlur={() => updateSelectedElementClasses(customClassInput)}
                                            placeholder="e.g. px-6 py-2.5 shadow-lg..."
                                            className="w-full px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 font-mono text-[11px] text-indigo-200 outline-none focus:border-indigo-500 transition-colors"
                                        />
                                    </div>
                                </div>

                                {/* Inspector Footer */}
                                <div className="p-3 border-t border-white/10 bg-white/[0.02] flex items-center justify-between text-[10px] text-emerald-400 font-medium shrink-0">
                                    <div className="flex items-center gap-1.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                        <span>Bi-Directional Code Persistence</span>
                                    </div>
                                    <span className="text-slate-500 font-mono">0ms Sync</span>
                                </div>
                            </motion.aside>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Version History Modal */}
            <AnimatePresence>
                {showVersions && (
                    <motion.div
                        className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/80 backdrop-blur-md"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowVersions(false)}
                    >
                        <motion.div
                            className="w-full max-w-md rounded-2xl bg-[#0e111d] border border-white/10 p-6 shadow-2xl"
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between pb-4 border-b border-white/10">
                                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                                    <History className="w-4 h-4 text-indigo-400" />
                                    <span>Version History</span>
                                </h3>
                                <button onClick={() => setShowVersions(false)} className="p-1 rounded text-slate-400 hover:text-white">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                            <div className="py-4 space-y-2 max-h-80 overflow-y-auto">
                                {versions.length === 0 ? (
                                    <p className="text-xs text-slate-500 text-center py-6">No previous versions yet.</p>
                                ) : (
                                    versions.map(v => (
                                        <div key={v._id} className="p-3 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between">
                                            <div>
                                                <p className="text-xs font-semibold text-slate-200">{v.summary || 'Snapshot'}</p>
                                                <span className="text-[10px] text-slate-500">{timeAgo(v.createdAt)}</span>
                                            </div>
                                            <button
                                                onClick={() => restoreVersion(v._id)}
                                                className="px-3 py-1 rounded-lg text-xs font-semibold bg-indigo-600/30 text-indigo-300 hover:bg-indigo-600 hover:text-white transition-colors"
                                            >
                                                Restore
                                            </button>
                                        </div>
                                    ))
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}

                {/* Deployment / Live Site Modal */}
                {showPublishModal && (
                    <motion.div
                        className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/80 backdrop-blur-md"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowPublishModal(false)}
                    >
                        <motion.div
                            className="w-full max-w-md rounded-2xl bg-[#0e111d] border border-white/10 p-6 shadow-2xl"
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between pb-4 border-b border-white/10">
                                <div className="flex items-center gap-2">
                                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                                    <h3 className="text-sm font-bold text-white">Application Live on Global CDN</h3>
                                </div>
                                <button onClick={() => setShowPublishModal(false)} className="p-1 rounded text-slate-400 hover:text-white">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                            <div className="py-5 space-y-4">
                                <p className="text-xs text-slate-400 leading-relaxed">
                                    Your application has been deployed to the global edge network with instant caching, SSL certificate, and responsive rendering.
                                </p>
                                <div className="flex items-center gap-2 p-2 rounded-xl bg-black/40 border border-white/10">
                                    <input
                                        type="text"
                                        readOnly
                                        value={`${serverUrl}/site/${projectId}`}
                                        className="flex-1 bg-transparent text-xs text-indigo-300 font-mono outline-none px-2 select-all"
                                    />
                                    <button
                                        onClick={() => {
                                            navigator.clipboard.writeText(`${serverUrl}/site/${projectId}`);
                                            toast.success('Live URL copied');
                                        }}
                                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
                                    >
                                        Copy
                                    </button>
                                </div>
                                <div className="flex items-center justify-between pt-2">
                                    <a
                                        href={`${serverUrl}/site/${projectId}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="flex items-center gap-1 text-xs font-bold text-indigo-400 hover:text-indigo-300"
                                    >
                                        <span>Open in Browser</span>
                                        <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                    <button
                                        onClick={handleUnpublish}
                                        disabled={publishing}
                                        className="text-xs text-rose-400 hover:text-rose-300 transition-colors"
                                    >
                                        Unpublish
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}

                {/* Bidirectional GitHub Sync Modal */}
                {showGithubModal && (
                    <motion.div
                        className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/80 backdrop-blur-md"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowGithubModal(false)}
                    >
                        <motion.div
                            className="w-full max-w-md rounded-2xl bg-[#0e111d] border border-white/10 p-6 shadow-2xl"
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between pb-4 border-b border-white/10">
                                <div className="flex items-center gap-2">
                                    <GithubIcon className="w-4 h-4 text-white" />
                                    <h3 className="text-sm font-bold text-white">GitHub Bi-Directional Integration</h3>
                                </div>
                                <button onClick={() => setShowGithubModal(false)} className="p-1 rounded text-slate-400 hover:text-white">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Tabs */}
                            <div className="flex border-b border-white/10 mt-3 text-xs">
                                <button
                                    onClick={() => setGithubTab('push')}
                                    className={`flex items-center gap-1.5 py-2.5 px-4 font-semibold border-b-2 transition-colors ${
                                        githubTab === 'push' ? 'border-indigo-500 text-white' : 'border-transparent text-slate-400 hover:text-white'
                                    }`}
                                >
                                    <UploadCloud className="w-3.5 h-3.5" />
                                    <span>Push to GitHub</span>
                                </button>
                                <button
                                    onClick={() => setGithubTab('import')}
                                    className={`flex items-center gap-1.5 py-2.5 px-4 font-semibold border-b-2 transition-colors ${
                                        githubTab === 'import' ? 'border-indigo-500 text-white' : 'border-transparent text-slate-400 hover:text-white'
                                    }`}
                                >
                                    <GitBranch className="w-3.5 h-3.5" />
                                    <span>Import Repository</span>
                                </button>
                            </div>

                            {/* Tab 1: Push */}
                            {githubTab === 'push' && (
                                <form onSubmit={handleGithubPush} className="py-4 space-y-3.5">
                                    <div>
                                        <div className="flex items-center justify-between mb-1">
                                            <label className="text-xs font-semibold text-slate-300">
                                                Personal Access Token (PAT)
                                            </label>
                                            <a
                                                href="https://github.com/settings/tokens/new?scopes=repo&description=Code2Cloud+AI+Integration"
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-[10px] text-indigo-400 hover:underline flex items-center gap-0.5"
                                            >
                                                <span>Generate PAT</span>
                                                <ExternalLink className="w-2.5 h-2.5" />
                                            </a>
                                        </div>
                                        <input
                                            type="password"
                                            value={githubToken}
                                            onChange={e => setGithubToken(e.target.value)}
                                            placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                                            className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs outline-none focus:border-indigo-500 font-mono"
                                        />
                                        <p className="text-[10px] text-slate-500 mt-1">Saved locally in your browser for seamless one-click commits.</p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="text-xs font-semibold text-slate-300 mb-1 block">Repository Name</label>
                                            <input
                                                type="text"
                                                value={githubRepoName}
                                                onChange={e => setGithubRepoName(e.target.value)}
                                                placeholder="my-awesome-site"
                                                className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs outline-none focus:border-indigo-500 font-mono"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-semibold text-slate-300 mb-1 block">Target Branch</label>
                                            <input
                                                type="text"
                                                value={githubBranch}
                                                onChange={e => setGithubBranch(e.target.value)}
                                                placeholder="main"
                                                className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs outline-none focus:border-indigo-500 font-mono"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="text-xs font-semibold text-slate-300 mb-1 block">Commit Message</label>
                                        <input
                                            type="text"
                                            value={githubCommitMsg}
                                            onChange={e => setGithubCommitMsg(e.target.value)}
                                            placeholder="feat: update components"
                                            className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs outline-none focus:border-indigo-500"
                                        />
                                    </div>

                                    {githubPushResult && (
                                        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                                <div>
                                                    <p className="text-xs font-bold text-emerald-300">Push Succeeded!</p>
                                                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">SHA: {githubPushResult.commitSha?.slice(0, 7)}</p>
                                                </div>
                                            </div>
                                            <a
                                                href={githubPushResult.repoUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
                                            >
                                                <span>View Repo</span>
                                                <ExternalLink className="w-3 h-3" />
                                            </a>
                                        </div>
                                    )}

                                    <div className="pt-2 flex justify-end gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setShowGithubModal(false)}
                                            className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={githubPushing || !githubToken.trim() || !githubRepoName.trim()}
                                            className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:opacity-95 disabled:opacity-40 transition-all shadow-lg shadow-indigo-500/20"
                                        >
                                            {githubPushing ? (
                                                <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            ) : (
                                                <UploadCloud className="w-3.5 h-3.5" />
                                            )}
                                            <span>{githubPushing ? 'Committing Files...' : 'Push to GitHub'}</span>
                                        </button>
                                    </div>
                                </form>
                            )}

                            {/* Tab 2: Import */}
                            {githubTab === 'import' && (
                                <form onSubmit={handleGithubImport} className="py-4 space-y-3.5">
                                    <div>
                                        <label className="text-xs font-semibold text-slate-300 mb-1 block">Repository URL or Owner/Repo</label>
                                        <input
                                            type="text"
                                            value={githubImportUrl}
                                            onChange={e => setGithubImportUrl(e.target.value)}
                                            placeholder="e.g. owner/repo or https://github.com/owner/repo"
                                            className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs outline-none focus:border-indigo-500 font-mono"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="text-xs font-semibold text-slate-300 mb-1 block">Branch (Optional)</label>
                                            <input
                                                type="text"
                                                value={githubBranch}
                                                onChange={e => setGithubBranch(e.target.value)}
                                                placeholder="main"
                                                className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs outline-none focus:border-indigo-500 font-mono"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-semibold text-slate-300 mb-1 block">PAT (Required for private)</label>
                                            <input
                                                type="password"
                                                value={githubToken}
                                                onChange={e => setGithubToken(e.target.value)}
                                                placeholder="ghp_..."
                                                className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs outline-none focus:border-indigo-500 font-mono"
                                            />
                                        </div>
                                    </div>

                                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300 leading-relaxed">
                                        ⚠️ Importing will backup your current workspace to a Version Snapshot and load the repository files into your workspace.
                                    </div>

                                    <div className="pt-2 flex justify-end gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setShowGithubModal(false)}
                                            className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={githubImporting || !githubImportUrl.trim()}
                                            className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-500 to-indigo-600 hover:opacity-95 disabled:opacity-40 transition-all shadow-lg shadow-purple-500/20"
                                        >
                                            {githubImporting ? (
                                                <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            ) : (
                                                <GitBranch className="w-3.5 h-3.5" />
                                            )}
                                            <span>{githubImporting ? 'Cloning Trees...' : 'Import Repository'}</span>
                                        </button>
                                    </div>
                                </form>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
