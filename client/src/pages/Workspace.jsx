import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { motion, AnimatePresence } from 'motion/react';
import JSZip from 'jszip';
import { useAuth } from '../contexts/AuthContext';
import api, { getBaseServerUrl } from '../lib/api';
import toast from 'react-hot-toast';
import SaveReviewModal from '../components/workspace/SaveReviewModal';
import HistoryPanel from '../components/workspace/HistoryPanel';
import InsertPanel from '../components/workspace/InsertPanel';
import {
    Play, Eye, Code2, Columns, Smartphone, Tablet, Monitor,
    RotateCw, ExternalLink, Download, Rocket, Sparkles, Send,
    Save, FileCode, Folder, FolderOpen, ChevronRight, ChevronDown,
    Check, Copy, History, X, MessageSquare, Layers, Settings,
    ArrowLeft, CheckCircle2, AlertCircle, Terminal, Globe, Search,
    PanelLeftClose, PanelLeftOpen, MousePointerClick, Palette, Type,
    Move, UploadCloud, GitBranch, Undo2, Redo2, LayoutGrid, Sliders,
    Image as ImageIcon, Link2, Trash2, EyeOff, Maximize2, Minimize2,
    Lock, Unlock, ArrowUp, ArrowDown, ZoomIn, ZoomOut, PlusCircle, Clock, Plus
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
// INSPECTOR & PREVIEW DIRECT MANIPULATION SUITE
// - Prevents iframe from navigating to parent origin / Code2Cloud workspace
// - Smooth scrolls anchor links (#features, #about, #pricing)
// - Opens external links safely in parent tab
// - Intercepts form submissions and sends payload to parent
// - Extracts recursive DOM tree for Visual Layers tree
// - Provides 8-handle resizing, mouse drag-and-drop movement, snapping guides,
//   coordinates & dimensions badge, floating contextual toolbar, inline text editing,
//   and sub-millisecond zero-reload live DOM mutations.
// ==============================================================================
const INSPECTOR_INJECTION = `
<base target="_self">
<style id="gw-inspector-styles">
  #gw-overlay-container {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 99999990;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  }
  #gw-guide-v {
    position: fixed;
    top: 0;
    bottom: 0;
    width: 1px;
    border-left: 1.5px dashed #06b6d4;
    z-index: 99999991;
    pointer-events: none;
    display: none;
  }
  #gw-guide-h {
    position: fixed;
    left: 0;
    right: 0;
    height: 1px;
    border-top: 1.5px dashed #06b6d4;
    z-index: 99999991;
    pointer-events: none;
    display: none;
  }
  #gw-hover-box {
    position: fixed;
    border: 2px dashed #6366f1;
    pointer-events: none;
    z-index: 99999989;
    display: none;
    transition: all 0.05s ease;
    border-radius: 2px;
  }
  #gw-selection-box {
    position: fixed;
    display: none;
    border: 2px solid #8b5cf6;
    box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.25), 0 8px 24px rgba(0,0,0,0.35);
    pointer-events: none;
    z-index: 99999992;
    border-radius: 2px;
  }
  #gw-selection-box * {
    box-sizing: border-box;
  }
  #gw-floating-toolbar {
    position: absolute;
    bottom: calc(100% + 8px);
    left: 0;
    display: flex;
    align-items: center;
    gap: 4px;
    background: #0f172a;
    border: 1px solid rgba(255,255,255,0.18);
    box-shadow: 0 10px 25px -5px rgba(0,0,0,0.6);
    padding: 3px 6px;
    border-radius: 8px;
    pointer-events: auto;
    white-space: nowrap;
    user-select: none;
    z-index: 99999995;
  }
  .gw-tb-drag {
    cursor: grab;
    padding: 3px 6px;
    border-radius: 4px;
    color: #94a3b8;
    background: rgba(255,255,255,0.06);
    font-size: 13px;
    line-height: 1;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .gw-tb-drag:hover {
    background: rgba(255,255,255,0.15);
    color: #f8fafc;
  }
  .gw-tb-drag:active {
    cursor: grabbing;
  }
  .gw-tb-tag {
    font-family: monospace;
    font-size: 11px;
    font-weight: 700;
    color: #c7d2fe;
    padding: 2px 6px;
    background: rgba(99, 102, 241, 0.25);
    border: 1px solid rgba(99, 102, 241, 0.4);
    border-radius: 4px;
  }
  .gw-tb-btn {
    border: none;
    background: transparent;
    color: #cbd5e1;
    font-size: 11px;
    font-weight: 600;
    padding: 3px 7px;
    border-radius: 5px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 3px;
    transition: background 0.1s, color 0.1s;
  }
  .gw-tb-btn:hover {
    background: rgba(255,255,255,0.12);
    color: #ffffff;
  }
  .gw-tb-del:hover {
    background: rgba(239, 68, 68, 0.25);
    color: #fca5a5;
  }
  .gw-resize-handle {
    position: absolute;
    width: 10px;
    height: 10px;
    background: #ffffff;
    border: 2px solid #8b5cf6;
    border-radius: 2px;
    pointer-events: auto;
    z-index: 99999996;
    box-shadow: 0 2px 6px rgba(0,0,0,0.4);
  }
  .gw-h-nw { top: -5px; left: -5px; cursor: nwse-resize; }
  .gw-h-n  { top: -5px; left: calc(50% - 5px); cursor: ns-resize; }
  .gw-h-ne { top: -5px; right: -5px; cursor: nesw-resize; }
  .gw-h-e  { top: calc(50% - 5px); right: -5px; cursor: ew-resize; }
  .gw-h-se { bottom: -5px; right: -5px; cursor: nwse-resize; }
  .gw-h-s  { bottom: -5px; left: calc(50% - 5px); cursor: ns-resize; }
  .gw-h-sw { bottom: -5px; left: -5px; cursor: nesw-resize; }
  .gw-h-w  { top: calc(50% - 5px); left: -5px; cursor: ew-resize; }

  #gw-info-pill {
    position: absolute;
    top: calc(100% + 6px);
    left: 50%;
    transform: translateX(-50%);
    background: #1e1b4b;
    border: 1px solid #818cf8;
    color: #e0e7ff;
    font-size: 11px;
    font-weight: 600;
    padding: 3px 8px;
    border-radius: 6px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.5);
    pointer-events: none;
    white-space: nowrap;
    font-family: monospace;
    z-index: 99999994;
  }
  [contenteditable="true"] {
    outline: 2px solid #06b6d4 !important;
    outline-offset: 2px !important;
    cursor: text !important;
  }
</style>
<div id="gw-overlay-container">
  <div id="gw-guide-v"></div>
  <div id="gw-guide-h"></div>
  <div id="gw-hover-box"></div>
  <div id="gw-selection-box">
    <div id="gw-floating-toolbar">
      <div class="gw-tb-drag" id="gw-tb-drag" title="Drag to Move">⠿</div>
      <span class="gw-tb-tag" id="gw-tb-tag">&lt;div&gt;</span>
      <button class="gw-tb-btn" id="gw-tb-edit" title="Edit Text (or Double Click)">✏️ Edit</button>
      <button class="gw-tb-btn" id="gw-tb-up" title="Move Up (DOM)">▲</button>
      <button class="gw-tb-btn" id="gw-tb-down" title="Move Down (DOM)">▼</button>
      <button class="gw-tb-btn" id="gw-tb-dup" title="Duplicate (⌘D)">⧉</button>
      <button class="gw-tb-btn gw-tb-del" id="gw-tb-del" title="Delete (Del)">🗑</button>
    </div>
    <div class="gw-resize-handle gw-h-nw" data-handle="nw"></div>
    <div class="gw-resize-handle gw-h-n" data-handle="n"></div>
    <div class="gw-resize-handle gw-h-ne" data-handle="ne"></div>
    <div class="gw-resize-handle gw-h-e" data-handle="e"></div>
    <div class="gw-resize-handle gw-h-se" data-handle="se"></div>
    <div class="gw-resize-handle gw-h-s" data-handle="s"></div>
    <div class="gw-resize-handle gw-h-sw" data-handle="sw"></div>
    <div class="gw-resize-handle gw-h-w" data-handle="w"></div>
    <div id="gw-info-pill"></div>
  </div>
</div>
<script id="gw-inspector-script">
(function() {
  window.__gwInspectorActive = false;
  window.__gwPositioningMode = 'flow'; // 'flow' | 'free'
  let hoveredEl = null;
  let selectedEl = null;
  let elementIdCounter = 1;
  let isDragging = false;
  let isResizing = false;
  let activeResizeHandle = null;
  let dragStartX = 0, dragStartY = 0;
  let startRect = null;
  let origMarginLeft = 0, origMarginTop = 0;
  let origLeft = 0, origTop = 0;
  let aspectRatio = 1;

  const overlayContainer = document.getElementById('gw-overlay-container');
  const selectionBox = document.getElementById('gw-selection-box');
  const hoverBox = document.getElementById('gw-hover-box');
  const floatingToolbar = document.getElementById('gw-floating-toolbar');
  const tbTag = document.getElementById('gw-tb-tag');
  const infoPill = document.getElementById('gw-info-pill');
  const guideV = document.getElementById('gw-guide-v');
  const guideH = document.getElementById('gw-guide-h');

  // -------------------------------------------------------------
  // 1. PREVIEW NAVIGATION & ISOLATION SHIELD
  // Completely prevents iframe from navigating to Code2Cloud root or opening duplicate instances!
  // -------------------------------------------------------------
  document.addEventListener('click', function(e) {
    const anchor = e.target.closest('a');
    if (!anchor) return;

    if (window.__gwInspectorActive) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    const href = anchor.getAttribute('href') || '';
    e.preventDefault();
    e.stopPropagation();

    if (!href || href === '#' || href === 'javascript:void(0)' || href === 'javascript:;') {
      return;
    }

    if (href.startsWith('#')) {
      const targetId = href.substring(1);
      const targetEl = document.getElementById(targetId) || document.querySelector('[name="' + targetId + '"]');
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    if (/^(?:https?:)?\\/\\//i.test(href) || href.startsWith('mailto:') || href.startsWith('tel:')) {
      if (href.startsWith('mailto:') || href.startsWith('tel:')) {
        window.parent.postMessage({ type: 'GENWEB_TOAST', message: 'Triggered link: ' + href }, '*');
        return;
      }
      window.open(href, '_blank', 'noopener,noreferrer');
      return;
    }

    const cleanPath = href.replace(/^\\.?\\//, '');
    window.parent.postMessage({
      type: 'GENWEB_PREVIEW_NAVIGATE',
      href: cleanPath,
      rawHref: href
    }, '*');
  }, true);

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
      if (node.id === 'gw-overlay-container' || node.id === 'compile-error-banner' || node.closest('#gw-overlay-container')) return null;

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

  // -------------------------------------------------------------
  // 3. OVERLAY UPDATE & SELECTION SYNC
  // -------------------------------------------------------------
  function updateOverlayPosition(el) {
    if (!el || !el.isConnected) {
      if (selectionBox) selectionBox.style.display = 'none';
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) {
      if (selectionBox) selectionBox.style.display = 'none';
      return;
    }

    selectionBox.style.display = 'block';
    selectionBox.style.top = rect.top + 'px';
    selectionBox.style.left = rect.left + 'px';
    selectionBox.style.width = Math.max(12, rect.width) + 'px';
    selectionBox.style.height = Math.max(12, rect.height) + 'px';

    const tag = el.tagName.toLowerCase();
    const firstCls = (typeof el.className === 'string') ? el.className.trim().split(/\\s+/).find(c => !c.startsWith('gw-')) : '';
    tbTag.textContent = '<' + tag + (firstCls ? ('.' + firstCls.slice(0, 12)) : '') + '>';

    if (rect.top < 46) {
      floatingToolbar.style.bottom = 'auto';
      floatingToolbar.style.top = 'calc(100% + 8px)';
      infoPill.style.top = 'auto';
      infoPill.style.bottom = 'calc(100% + 8px)';
    } else {
      floatingToolbar.style.bottom = 'calc(100% + 8px)';
      floatingToolbar.style.top = 'auto';
      infoPill.style.top = 'calc(100% + 6px)';
      infoPill.style.bottom = 'auto';
    }

    if (!isDragging && !isResizing) {
      infoPill.textContent = Math.round(rect.width) + ' × ' + Math.round(rect.height) + ' px';
    }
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
          display: computed.display,
          width: computed.width,
          height: computed.height,
          position: computed.position,
          left: computed.left,
          top: computed.top,
          marginLeft: computed.marginLeft,
          marginTop: computed.marginTop,
          opacity: computed.opacity,
          zIndex: computed.zIndex
        }
      }
    }, '*');
  }

  // -------------------------------------------------------------
  // 4. MOUSE HOVER & CLICK SELECTION
  // -------------------------------------------------------------
  document.addEventListener('mouseover', function(e) {
    if (!window.__gwInspectorActive || isDragging || isResizing) return;
    const target = e.target;
    if (!target || target === document.body || target === document.documentElement || target.closest('#gw-overlay-container')) return;

    hoveredEl = target;
    const rect = target.getBoundingClientRect();
    hoverBox.style.display = 'block';
    hoverBox.style.top = rect.top + 'px';
    hoverBox.style.left = rect.left + 'px';
    hoverBox.style.width = rect.width + 'px';
    hoverBox.style.height = rect.height + 'px';
  }, true);

  document.addEventListener('mouseout', function(e) {
    if (!window.__gwInspectorActive || isDragging || isResizing) return;
    if (hoverBox && !hoveredEl) hoverBox.style.display = 'none';
  }, true);

  document.addEventListener('click', function(e) {
    if (!window.__gwInspectorActive) return;
    const target = e.target;
    if (target.closest('#gw-overlay-container')) return;

    e.preventDefault();
    e.stopPropagation();

    if (target === document.body || target === document.documentElement) return;

    selectedEl = target;
    if (hoverBox) hoverBox.style.display = 'none';
    updateOverlayPosition(selectedEl);
    notifyElementSelected(selectedEl);
  }, true);

  window.addEventListener('scroll', function() {
    if (selectedEl) updateOverlayPosition(selectedEl);
  }, true);

  window.addEventListener('resize', function() {
    if (selectedEl) updateOverlayPosition(selectedEl);
  }, true);

  // -------------------------------------------------------------
  // 5. DIRECT DRAG-AND-DROP MOVEMENT ENGINE WITH SNAPPING
  // -------------------------------------------------------------
  function getSnapPoints(el) {
    const vGuides = [];
    const hGuides = [];
    const parent = el.offsetParent || el.parentElement || document.body;
    if (parent && parent !== el) {
      const pRect = parent.getBoundingClientRect();
      vGuides.push(pRect.left, pRect.left + pRect.width / 2, pRect.right);
      hGuides.push(pRect.top, pRect.top + pRect.height / 2, pRect.bottom);
    }
    if (el.parentElement) {
      for (let sib of el.parentElement.children) {
        if (sib !== el && !sib.closest('#gw-overlay-container')) {
          const sRect = sib.getBoundingClientRect();
          vGuides.push(sRect.left, sRect.left + sRect.width / 2, sRect.right);
          hGuides.push(sRect.top, sRect.top + sRect.height / 2, sRect.bottom);
        }
      }
    }
    return { vGuides, hGuides };
  }

  function startDrag(e) {
    if (!selectedEl) return;
    e.preventDefault();
    e.stopPropagation();
    isDragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    startRect = selectedEl.getBoundingClientRect();

    const computed = window.getComputedStyle(selectedEl);
    origMarginLeft = parseFloat(computed.marginLeft) || 0;
    origMarginTop = parseFloat(computed.marginTop) || 0;
    origLeft = parseFloat(computed.left) || 0;
    origTop = parseFloat(computed.top) || 0;

    const snapPoints = getSnapPoints(selectedEl);

    function onMouseMove(ev) {
      if (!isDragging) return;
      let dx = ev.clientX - dragStartX;
      let dy = ev.clientY - dragStartY;

      let candX = startRect.left + dx;
      let candY = startRect.top + dy;
      let candCenterX = candX + startRect.width / 2;
      let candCenterY = candY + startRect.height / 2;
      let candRight = candX + startRect.width;
      let candBottom = candY + startRect.height;

      // Snapping check (threshold: 7px)
      let snapV = null;
      let snapH = null;
      const SNAP_THRESH = 7;

      for (let g of snapPoints.vGuides) {
        if (Math.abs(candX - g) < SNAP_THRESH) { dx += (g - candX); snapV = g; break; }
        if (Math.abs(candCenterX - g) < SNAP_THRESH) { dx += (g - candCenterX); snapV = g; break; }
        if (Math.abs(candRight - g) < SNAP_THRESH) { dx += (g - candRight); snapV = g; break; }
      }

      for (let g of snapPoints.hGuides) {
        if (Math.abs(candY - g) < SNAP_THRESH) { dy += (g - candY); snapH = g; break; }
        if (Math.abs(candCenterY - g) < SNAP_THRESH) { dy += (g - candCenterY); snapH = g; break; }
        if (Math.abs(candBottom - g) < SNAP_THRESH) { dy += (g - candBottom); snapH = g; break; }
      }

      // Display snapping guide lines
      if (snapV !== null) {
        guideV.style.left = snapV + 'px';
        guideV.style.display = 'block';
      } else {
        guideV.style.display = 'none';
      }

      if (snapH !== null) {
        guideH.style.top = snapH + 'px';
        guideH.style.display = 'block';
      } else {
        guideH.style.display = 'none';
      }

      // Apply coordinates based on positioning mode
      if (window.__gwPositioningMode === 'free') {
        selectedEl.style.position = 'absolute';
        selectedEl.style.left = (origLeft + dx) + 'px';
        selectedEl.style.top = (origTop + dy) + 'px';
      } else {
        // Flow mode: adjust margins to preserve layout flow
        selectedEl.style.marginLeft = (origMarginLeft + dx) + 'px';
        selectedEl.style.marginTop = (origMarginTop + dy) + 'px';
      }

      updateOverlayPosition(selectedEl);
      const signX = dx >= 0 ? '+' : '';
      const signY = dy >= 0 ? '+' : '';
      infoPill.textContent = 'ΔX: ' + signX + Math.round(dx) + 'px  ΔY: ' + signY + Math.round(dy) + 'px';
    }

    function onMouseUp(ev) {
      if (!isDragging) return;
      isDragging = false;
      guideV.style.display = 'none';
      guideH.style.display = 'none';
      window.removeEventListener('mousemove', onMouseMove, true);
      window.removeEventListener('mouseup', onMouseUp, true);

      const dx = ev.clientX - dragStartX;
      const dy = ev.clientY - dragStartY;
      const computed = window.getComputedStyle(selectedEl);

      window.parent.postMessage({
        type: 'GENWEB_ELEMENT_MOVED',
        data: {
          gwId: selectedEl.dataset.gwId,
          dx: Math.round(dx),
          dy: Math.round(dy),
          mode: window.__gwPositioningMode,
          styles: {
            position: computed.position,
            left: computed.left,
            top: computed.top,
            marginLeft: computed.marginLeft,
            marginTop: computed.marginTop
          }
        }
      }, '*');

      extractDomTree();
    }

    window.addEventListener('mousemove', onMouseMove, true);
    window.addEventListener('mouseup', onMouseUp, true);
  }

  const tbDrag = document.getElementById('gw-tb-drag');
  if (tbDrag) {
    tbDrag.addEventListener('mousedown', startDrag);
  }

  // Also support dragging directly on selected element with 4px threshold
  document.addEventListener('mousedown', function(e) {
    if (!window.__gwInspectorActive || !selectedEl) return;
    if (e.target !== selectedEl && !selectedEl.contains(e.target)) return;
    if (e.target.closest('#gw-overlay-container')) return;
    if (e.target.getAttribute('contenteditable') === 'true') return;

    const startX = e.clientX;
    const startY = e.clientY;

    function checkDragThreshold(ev) {
      if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > 4) {
        window.removeEventListener('mousemove', checkDragThreshold, true);
        window.removeEventListener('mouseup', cancelThreshold, true);
        startDrag(ev);
      }
    }

    function cancelThreshold() {
      window.removeEventListener('mousemove', checkDragThreshold, true);
      window.removeEventListener('mouseup', cancelThreshold, true);
    }

    window.addEventListener('mousemove', checkDragThreshold, true);
    window.addEventListener('mouseup', cancelThreshold, true);
  }, true);

  // -------------------------------------------------------------
  // 6. DIRECT 8-HANDLE ELEMENT RESIZING ENGINE
  // -------------------------------------------------------------
  document.querySelectorAll('.gw-resize-handle').forEach(handle => {
    handle.addEventListener('mousedown', function(e) {
      if (!selectedEl) return;
      e.preventDefault();
      e.stopPropagation();

      isResizing = true;
      activeResizeHandle = handle.dataset.handle;
      const startX = e.clientX;
      const startY = e.clientY;
      startRect = selectedEl.getBoundingClientRect();
      aspectRatio = startRect.width / Math.max(1, startRect.height);

      function onMouseMove(ev) {
        if (!isResizing) return;
        let deltaX = ev.clientX - startX;
        let deltaY = ev.clientY - startY;

        let newWidth = startRect.width;
        let newHeight = startRect.height;

        // East / West width calculations
        if (['e', 'ne', 'se'].includes(activeResizeHandle)) {
          newWidth = Math.max(16, startRect.width + deltaX);
        } else if (['w', 'nw', 'sw'].includes(activeResizeHandle)) {
          newWidth = Math.max(16, startRect.width - deltaX);
        }

        // North / South height calculations
        if (['s', 'se', 'sw'].includes(activeResizeHandle)) {
          newHeight = Math.max(16, startRect.height + deltaY);
        } else if (['n', 'ne', 'nw'].includes(activeResizeHandle)) {
          newHeight = Math.max(16, startRect.height - deltaY);
        }

        // Shift key or Image aspect ratio lock
        if (ev.shiftKey || selectedEl.tagName.toLowerCase() === 'img') {
          if (['e', 'w'].includes(activeResizeHandle)) {
            newHeight = newWidth / aspectRatio;
          } else {
            newWidth = newHeight * aspectRatio;
          }
        }

        newWidth = Math.round(newWidth);
        newHeight = Math.round(newHeight);

        selectedEl.style.width = newWidth + 'px';
        selectedEl.style.height = newHeight + 'px';

        updateOverlayPosition(selectedEl);
        infoPill.textContent = 'W: ' + newWidth + 'px  H: ' + newHeight + 'px';
      }

      function onMouseUp() {
        if (!isResizing) return;
        isResizing = false;
        window.removeEventListener('mousemove', onMouseMove, true);
        window.removeEventListener('mouseup', onMouseUp, true);

        const computed = window.getComputedStyle(selectedEl);
        window.parent.postMessage({
          type: 'GENWEB_ELEMENT_RESIZED',
          data: {
            gwId: selectedEl.dataset.gwId,
            width: computed.width,
            height: computed.height,
            styles: {
              width: computed.width,
              height: computed.height
            }
          }
        }, '*');

        extractDomTree();
      }

      window.addEventListener('mousemove', onMouseMove, true);
      window.addEventListener('mouseup', onMouseUp, true);
    });
  });

  // -------------------------------------------------------------
  // 7. DIRECT INLINE TEXT EDITING (DOUBLE-CLICK)
  // -------------------------------------------------------------
  function startInlineTextEdit(target) {
    if (!target) return;
    target.setAttribute('contenteditable', 'true');
    target.focus();

    // Select all text
    const range = document.createRange();
    range.selectNodeContents(target);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);

    selectionBox.style.display = 'none';

    function finishEdit() {
      target.removeAttribute('contenteditable');
      target.removeEventListener('blur', finishEdit);
      target.removeEventListener('keydown', onKeyDown);

      const newText = getDirectText(target);
      updateOverlayPosition(target);

      window.parent.postMessage({
        type: 'GENWEB_TEXT_EDITED',
        data: {
          gwId: target.dataset.gwId,
          text: newText
        }
      }, '*');

      extractDomTree();
    }

    function onKeyDown(ev) {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        finishEdit();
      } else if (ev.key === 'Enter' && !ev.shiftKey && ['h1','h2','h3','h4','h5','h6','button','a','span'].includes(target.tagName.toLowerCase())) {
        ev.preventDefault();
        finishEdit();
      }
    }

    target.addEventListener('blur', finishEdit);
    target.addEventListener('keydown', onKeyDown);
  }

  document.addEventListener('dblclick', function(e) {
    if (!window.__gwInspectorActive) return;
    const target = e.target;
    if (target.closest('#gw-overlay-container')) return;
    e.preventDefault();
    e.stopPropagation();
    selectedEl = target;
    startInlineTextEdit(target);
  }, true);

  const tbEdit = document.getElementById('gw-tb-edit');
  if (tbEdit) {
    tbEdit.addEventListener('click', function(e) {
      e.stopPropagation();
      startInlineTextEdit(selectedEl);
    });
  }

  // -------------------------------------------------------------
  // 8. FLOATING TOOLBAR ACTIONS (DUPLICATE, DELETE, REORDER)
  // -------------------------------------------------------------
  const tbDup = document.getElementById('gw-tb-dup');
  if (tbDup) {
    tbDup.addEventListener('click', function(e) {
      e.stopPropagation();
      if (!selectedEl || !selectedEl.parentNode) return;
      const clone = selectedEl.cloneNode(true);
      delete clone.dataset.gwId;
      selectedEl.parentNode.insertBefore(clone, selectedEl.nextSibling);
      updateOverlayPosition(selectedEl);
      extractDomTree();
      window.parent.postMessage({
        type: 'GENWEB_ELEMENT_DUPLICATED',
        gwId: selectedEl.dataset.gwId,
        targetText: selectedEl.innerText ? selectedEl.innerText.trim().slice(0, 40) : '',
        className: selectedEl.className || ''
      }, '*');
    });
  }

  const tbDel = document.getElementById('gw-tb-del');
  if (tbDel) {
    tbDel.addEventListener('click', function(e) {
      e.stopPropagation();
      if (!selectedEl || !selectedEl.parentNode) return;
      const elToRemove = selectedEl;
      selectionBox.style.display = 'none';
      selectedEl = null;
      const gwId = elToRemove.dataset.gwId;
      const text = elToRemove.innerText ? elToRemove.innerText.trim().slice(0, 40) : '';
      const cls = elToRemove.className || '';
      elToRemove.parentNode.removeChild(elToRemove);
      extractDomTree();
      window.parent.postMessage({
        type: 'GENWEB_ELEMENT_DELETED',
        gwId: gwId,
        targetText: text,
        className: cls
      }, '*');
    });
  }

  const tbUp = document.getElementById('gw-tb-up');
  if (tbUp) {
    tbUp.addEventListener('click', function(e) {
      e.stopPropagation();
      if (!selectedEl || !selectedEl.previousElementSibling) return;
      selectedEl.parentNode.insertBefore(selectedEl, selectedEl.previousElementSibling);
      updateOverlayPosition(selectedEl);
      extractDomTree();
    });
  }

  const tbDown = document.getElementById('gw-tb-down');
  if (tbDown) {
    tbDown.addEventListener('click', function(e) {
      e.stopPropagation();
      if (!selectedEl || !selectedEl.nextElementSibling) return;
      selectedEl.parentNode.insertBefore(selectedEl.nextElementSibling, selectedEl);
      updateOverlayPosition(selectedEl);
      extractDomTree();
    });
  }

  // Keyboard shortcuts in preview
  window.addEventListener('keydown', function(e) {
    if (!window.__gwInspectorActive || !selectedEl) return;
    if (selectedEl.getAttribute('contenteditable') === 'true') return;

    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      if (selectedEl && selectedEl.parentNode) {
        const elToRemove = selectedEl;
        selectionBox.style.display = 'none';
        selectedEl = null;
        elToRemove.parentNode.removeChild(elToRemove);
        extractDomTree();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      selectionBox.style.display = 'none';
      selectedEl = null;
    } else if ((e.metaKey || e.ctrlKey) && e.key === 'd') {
      e.preventDefault();
      if (selectedEl && selectedEl.parentNode) {
        const clone = selectedEl.cloneNode(true);
        delete clone.dataset.gwId;
        selectedEl.parentNode.insertBefore(clone, selectedEl.nextSibling);
        updateOverlayPosition(selectedEl);
        extractDomTree();
      }
    } else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      const step = e.shiftKey ? 10 : 1;
      const computed = window.getComputedStyle(selectedEl);
      if (window.__gwPositioningMode === 'free') {
        const curLeft = parseFloat(computed.left) || 0;
        const curTop = parseFloat(computed.top) || 0;
        if (e.key === 'ArrowUp') selectedEl.style.top = (curTop - step) + 'px';
        if (e.key === 'ArrowDown') selectedEl.style.top = (curTop + step) + 'px';
        if (e.key === 'ArrowLeft') selectedEl.style.left = (curLeft - step) + 'px';
        if (e.key === 'ArrowRight') selectedEl.style.left = (curLeft + step) + 'px';
      } else {
        const curML = parseFloat(computed.marginLeft) || 0;
        const curMT = parseFloat(computed.marginTop) || 0;
        if (e.key === 'ArrowUp') selectedEl.style.marginTop = (curMT - step) + 'px';
        if (e.key === 'ArrowDown') selectedEl.style.marginTop = (curMT + step) + 'px';
        if (e.key === 'ArrowLeft') selectedEl.style.marginLeft = (curML - step) + 'px';
        if (e.key === 'ArrowRight') selectedEl.style.marginLeft = (curML + step) + 'px';
      }
      updateOverlayPosition(selectedEl);
    }
  });

  // -------------------------------------------------------------
  // 9. INSTANT ZERO-RELOAD POSTMESSAGE HANDLER
  // -------------------------------------------------------------
  window.addEventListener('message', function(event) {
    const msg = event.data;
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === 'GENWEB_TOGGLE_INSPECTOR') {
      window.__gwInspectorActive = !!msg.active;
      if (!window.__gwInspectorActive) {
        if (hoverBox) hoverBox.style.display = 'none';
        if (selectionBox) selectionBox.style.display = 'none';
        selectedEl = null;
        hoveredEl = null;
      } else {
        extractDomTree();
      }
    }

    if (msg.type === 'GENWEB_SET_POSITIONING_MODE') {
      window.__gwPositioningMode = msg.mode || 'flow';
    }

    if (msg.type === 'GENWEB_REQUEST_DOM_TREE') {
      extractDomTree();
    }

    if (msg.type === 'GENWEB_HOVER_ELEMENT') {
      const el = document.querySelector('[data-gw-id="' + msg.gwId + '"]');
      if (el) {
        hoveredEl = el;
        const rect = el.getBoundingClientRect();
        hoverBox.style.display = 'block';
        hoverBox.style.top = rect.top + 'px';
        hoverBox.style.left = rect.left + 'px';
        hoverBox.style.width = rect.width + 'px';
        hoverBox.style.height = rect.height + 'px';
      }
    }

    if (msg.type === 'GENWEB_SELECT_ELEMENT') {
      const el = document.querySelector('[data-gw-id="' + msg.gwId + '"]');
      if (el) {
        selectedEl = el;
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        updateOverlayPosition(el);
        notifyElementSelected(el);
      }
    }

    // Direct Sub-millisecond Style Application
    if (msg.type === 'GENWEB_APPLY_STYLE') {
      const target = msg.gwId ? document.querySelector('[data-gw-id="' + msg.gwId + '"]') : selectedEl;
      if (target && msg.styles && typeof msg.styles === 'object') {
        for (let prop in msg.styles) {
          target.style[prop] = msg.styles[prop];
        }
        updateOverlayPosition(target);
      }
    }

    // Direct DOM Mutation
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
        target.className = className;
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

      updateOverlayPosition(target);
      extractDomTree();
    }

    if (msg.type === 'GENWEB_DELETE_ELEMENT') {
      const el = msg.gwId ? document.querySelector('[data-gw-id="' + msg.gwId + '"]') : selectedEl;
      if (el && el.parentNode) {
        selectionBox.style.display = 'none';
        if (selectedEl === el) selectedEl = null;
        const gwId = el.dataset.gwId;
        const text = el.innerText ? el.innerText.trim().slice(0, 40) : '';
        const cls = el.className || '';
        el.parentNode.removeChild(el);
        extractDomTree();
        window.parent.postMessage({
          type: 'GENWEB_ELEMENT_DELETED',
          gwId: gwId,
          targetText: text,
          className: cls
        }, '*');
      }
    }

    if (msg.type === 'GENWEB_DUPLICATE_ELEMENT') {
      const el = msg.gwId ? document.querySelector('[data-gw-id="' + msg.gwId + '"]') : selectedEl;
      if (el && el.parentNode) {
        const clone = el.cloneNode(true);
        delete clone.dataset.gwId;
        el.parentNode.insertBefore(clone, el.nextSibling);
        extractDomTree();
        window.parent.postMessage({
          type: 'GENWEB_ELEMENT_DUPLICATED',
          gwId: el.dataset.gwId,
          targetText: el.innerText ? el.innerText.trim().slice(0, 40) : '',
          className: el.className || ''
        }, '*');
      }
    }

    if (msg.type === 'GENWEB_REORDER_ELEMENT') {
      const el = msg.gwId ? document.querySelector('[data-gw-id="' + msg.gwId + '"]') : selectedEl;
      if (el && el.parentNode) {
        if (msg.direction === 'up' && el.previousElementSibling) {
          el.parentNode.insertBefore(el, el.previousElementSibling);
        } else if (msg.direction === 'down' && el.nextElementSibling) {
          el.parentNode.insertBefore(el.nextElementSibling, el);
        }
        updateOverlayPosition(el);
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
        updateOverlayPosition(el);
        extractDomTree();
      }
    }

    if (msg.type === 'GENWEB_DESELECT') {
      if (selectionBox) selectionBox.style.display = 'none';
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
        c = c.replace(/import\s*\*\s*as\s+([A-Za-z0-9_]+)\s+from\s*['"][^'"]*lucide-react['"];?/g, 'var $1 = window.LucideProxy;');
        c = c.replace(/import\s*\{([^}]+)\}\s*from\s*['"][^'"]*lucide-react['"];?/g, (_, imports) => {
            return imports.split(',').map(s => s.trim()).filter(Boolean).map(part => {
                const asMatch = part.match(/^([A-Za-z0-9_]+)\s+(?:as|:)\s+([A-Za-z0-9_]+)$/);
                if (asMatch) return `var ${asMatch[2]} = window.LucideProxy['${asMatch[1]}'];`;
                if (/^[A-Za-z0-9_]+$/.test(part)) return `var ${part} = window.LucideProxy['${part}'];`;
                return '';
            }).filter(Boolean).join(' ');
        });
        c = c.replace(/(?:const|let|var)\s*\{([^}]+)\}\s*=\s*window\.LucideProxy;?/g, (_, imports) => {
            return imports.split(',').map(s => s.trim()).filter(Boolean).map(part => {
                const asMatch = part.match(/^([A-Za-z0-9_]+)\s+(?:as|:)\s+([A-Za-z0-9_]+)$/);
                if (asMatch) return `var ${asMatch[2]} = window.LucideProxy['${asMatch[1]}'];`;
                if (/^[A-Za-z0-9_]+$/.test(part)) return `var ${part} = window.LucideProxy['${part}'];`;
                return '';
            }).filter(Boolean).join(' ');
        });
        c = c.replace(/import\s+([A-Za-z0-9_]+)\s+from\s*['"][^'"]*lucide-react['"];?/g, 'var $1 = window.LucideProxy.$1;');
        c = c.replace(/import\s+[^;]+from\s+['"][^'"]*lucide-react['"];?/g, '');
        c = c.replace(/import\s+[^;]+from\s+['"][^'"]*(?:framer-motion|motion\/react)['"];?/g, '');
        c = c.replace(/import\s+['"][^'"]+['"];?/g, '');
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
  <script>
    (function() {
      var _w = console.warn;
      console.warn = function() {
        var str = arguments[0] ? String(arguments[0]) : '';
        if (str.indexOf('cdn.tailwindcss.com') !== -1 || str.indexOf('in-browser Babel transformer') !== -1) return;
        _w.apply(console, arguments);
      };
    })();
  </script>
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

    // Intercept Babel compilation / JSX syntax errors so preview never fails into a black void
    const _origConsoleError = console.error;
    console.error = function() {
      _origConsoleError.apply(console, arguments);
      const msg = Array.from(arguments).map(a => typeof a === 'object' && a?.message ? a.message : String(a)).join(' ');
      if (msg.includes('SyntaxError') || msg.includes('ParseError') || msg.includes('Babel') || msg.includes('Adjacent JSX') || msg.includes('Unexpected token')) {
        const banner = document.getElementById('compile-error-banner');
        const text = document.getElementById('compile-error-text');
        if (banner && text) {
          banner.style.display = 'block';
          text.innerText = msg;
        }
      }
    };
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
    window.billing = 'monthly';
    window.billingCycle = 'monthly';
    const billing = 'monthly';
    const billingCycle = 'monthly';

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
function LayerTreeNode({
    node,
    depth = 0,
    selectedId,
    onSelect,
    onHover,
    onDelete,
    onDuplicate,
    onToggleVisibility,
    onToggleLock,
    onMoveUp,
    onMoveDown,
    isLocked = false,
    searchQuery = ''
}) {
    const [expanded, setExpanded] = useState(true);

    if (!node) return null;

    const matchesSearch = (item, query) => {
        if (!query) return true;
        const q = query.toLowerCase();
        if (item.tagName?.toLowerCase().includes(q)) return true;
        if (item.text?.toLowerCase().includes(q)) return true;
        if (item.className?.toLowerCase().includes(q)) return true;
        if (item.children && item.children.some(c => matchesSearch(c, query))) return true;
        return false;
    };

    if (searchQuery && !matchesSearch(node, searchQuery)) {
        return null;
    }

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
                        ? 'bg-indigo-600/30 text-white border border-indigo-500/60 shadow-sm'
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
                    {isLocked && (
                        <Lock className="w-2.5 h-2.5 text-amber-400 shrink-0 ml-1" />
                    )}
                </div>

                {/* Node Quick Action Hover Buttons */}
                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        onClick={(e) => { e.stopPropagation(); onMoveUp && onMoveUp(node.gwId); }}
                        title="Move Up"
                        className="p-1 rounded text-slate-500 hover:text-slate-200 hover:bg-white/10"
                    >
                        <ChevronRight className="w-2.5 h-2.5 -rotate-90" />
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); onMoveDown && onMoveDown(node.gwId); }}
                        title="Move Down"
                        className="p-1 rounded text-slate-500 hover:text-slate-200 hover:bg-white/10"
                    >
                        <ChevronRight className="w-2.5 h-2.5 rotate-90" />
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); onToggleLock && onToggleLock(node.gwId); }}
                        title={isLocked ? "Unlock Element" : "Lock Element"}
                        className={`p-1 rounded hover:bg-white/10 ${isLocked ? 'text-amber-400' : 'text-slate-500 hover:text-slate-200'}`}
                    >
                        <Lock className="w-2.5 h-2.5" />
                    </button>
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
                            onToggleLock={onToggleLock}
                            onMoveUp={onMoveUp}
                            onMoveDown={onMoveDown}
                            isLocked={isLocked}
                            searchQuery={searchQuery}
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

    // Transactional Undo / Redo Architecture
    const [undoStack, setUndoStack] = useState([]);
    const [redoStack, setRedoStack] = useState([]);
    const historyStack = undoStack; // backward compatibility
    const lastActionRef = useRef({ title: '', time: 0 });

    // Review & Confirmation / Draft Recovery State
    const savedFilesRef = useRef({});
    const [showSaveReviewModal, setShowSaveReviewModal] = useState(false);
    const [recoveredDraft, setRecoveredDraft] = useState(null);

    // Visual DOM Inspector & Layers State
    const [isInspectorActive, setIsInspectorActive] = useState(false);
    const [selectedElement, setSelectedElement] = useState(null);
    const [origElemData, setOrigElemData] = useState(null);
    const [customClassInput, setCustomClassInput] = useState('');
    const [domTree, setDomTree] = useState(null);
    const [activeInspectorTab, setActiveInspectorTab] = useState('layout'); // 'layout' | 'typography' | 'appearance' | 'media' | 'actions'
    const [previewSrcDoc, setPreviewSrcDoc] = useState('');
    const [zoomLevel, setZoomLevel] = useState(1);
    const [positioningMode, setPositioningMode] = useState('flow'); // 'flow' | 'free'
    const [layerSearchQuery, setLayerSearchQuery] = useState('');
    const [lockedElements, setLockedElements] = useState(new Set());

    // GitHub Integration State
    const [showGithubModal, setShowGithubModal] = useState(false);
    const [githubTab, setGithubTab] = useState('push');
    // GitHub OAuth state — no PAT stored client-side
    const [githubConnected, setGithubConnected] = useState(false);
    const [githubOAuthUsername, setGithubOAuthUsername] = useState(null);
    const [githubOAuthChecked, setGithubOAuthChecked] = useState(false);
    const [githubConnecting, setGithubConnecting] = useState(false);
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
    // TRANSACTIONAL HISTORY & SAVE WORKFLOW
    // -------------------------------------------------------------
    const modifiedFilesList = useMemo(() => {
        const list = [];
        const saved = savedFilesRef.current || {};
        const allPaths = new Set([...Object.keys(fileContents), ...Object.keys(saved)]);
        for (const p of allPaths) {
            const oldCode = saved[p];
            const newCode = fileContents[p];
            if (oldCode !== newCode) {
                const oldLines = oldCode ? oldCode.split('\n') : [];
                const newLines = newCode ? newCode.split('\n') : [];
                list.push({
                    path: p,
                    status: !oldCode ? 'added' : !newCode ? 'deleted' : 'modified',
                    oldCode: oldCode || '',
                    newCode: newCode || '',
                    addedLines: Math.max(0, newLines.length - oldLines.length),
                    removedLines: Math.max(0, oldLines.length - newLines.length)
                });
            }
        }
        return list;
    }, [fileContents]);

    const pushHistoryAction = useCallback((title, newFiles, category = 'style') => {
        const now = Date.now();
        const isRapidConsecutive = (lastActionRef.current.title === title && (now - lastActionRef.current.time) < 800);
        lastActionRef.current = { title, time: now };

        setUndoStack(prev => {
            if (isRapidConsecutive && prev.length > 0) {
                const copy = [...prev];
                copy[copy.length - 1] = {
                    ...copy[copy.length - 1],
                    timestamp: now
                };
                return copy;
            }
            const entry = {
                id: 'tx_' + now + '_' + Math.random().toString(36).substr(2, 4),
                title,
                category,
                timestamp: now,
                files: { ...fileContents }
            };
            return [...prev.slice(-49), entry];
        });

        setRedoStack([]);
        setFileContents(newFiles);

        if (activeFile && newFiles[activeFile.path] !== undefined) {
            setFileContent(newFiles[activeFile.path]);
        }

        try {
            localStorage.setItem('c2c_draft_' + projectId, JSON.stringify({
                timestamp: now,
                files: newFiles
            }));
        } catch {}

        setUnsaved(true);

        const newBundled = bundlePreviewHtml(newFiles, project?.framework);
        setPreviewSrcDoc(newBundled);
        setPreviewKey(k => k + 1);
    }, [fileContents, activeFile, projectId, project?.framework]);

    const pushHistorySnapshot = useCallback((oldSnapshot) => {
        pushHistoryAction('Visual Edit', oldSnapshot, 'style');
    }, [pushHistoryAction]);

    const handleUndo = useCallback(() => {
        if (undoStack.length === 0) return;
        const lastEntry = undoStack[undoStack.length - 1];
        const prevFiles = lastEntry.files;

        setUndoStack(prev => prev.slice(0, -1));
        setRedoStack(prev => [...prev, {
            id: 'tx_redo_' + Date.now(),
            title: lastEntry.title,
            category: lastEntry.category,
            timestamp: Date.now(),
            files: { ...fileContents }
        }]);

        setFileContents(prevFiles);
        if (activeFile && prevFiles[activeFile.path] !== undefined) {
            setFileContent(prevFiles[activeFile.path]);
        }

        try {
            localStorage.setItem('c2c_draft_' + projectId, JSON.stringify({
                timestamp: Date.now(),
                files: prevFiles
            }));
        } catch {}

        setUnsaved(true);
        const newBundled = bundlePreviewHtml(prevFiles, project?.framework);
        setPreviewSrcDoc(newBundled);
        setPreviewKey(k => k + 1);
        toast(`Undone: ${lastEntry.title}`, { icon: '↩️', duration: 1500 });
    }, [undoStack, fileContents, activeFile, projectId, project?.framework]);

    const handleRedo = useCallback(() => {
        if (redoStack.length === 0) return;
        const nextEntry = redoStack[redoStack.length - 1];
        const nextFiles = nextEntry.files;

        setRedoStack(prev => prev.slice(0, -1));
        setUndoStack(prev => [...prev, {
            id: 'tx_undo_' + Date.now(),
            title: nextEntry.title,
            category: nextEntry.category,
            timestamp: Date.now(),
            files: { ...fileContents }
        }]);

        setFileContents(nextFiles);
        if (activeFile && nextFiles[activeFile.path] !== undefined) {
            setFileContent(nextFiles[activeFile.path]);
        }

        try {
            localStorage.setItem('c2c_draft_' + projectId, JSON.stringify({
                timestamp: Date.now(),
                files: nextFiles
            }));
        } catch {}

        setUnsaved(true);
        const newBundled = bundlePreviewHtml(nextFiles, project?.framework);
        setPreviewSrcDoc(newBundled);
        setPreviewKey(k => k + 1);
        toast(`Redone: ${nextEntry.title}`, { icon: '↪️', duration: 1500 });
    }, [redoStack, fileContents, activeFile, projectId, project?.framework]);

    const restoreHistoryEntry = useCallback((targetEntry) => {
        if (!targetEntry?.files) return;
        const targetIdx = undoStack.findIndex(e => e.id === targetEntry.id);
        if (targetIdx === -1) return;

        const remainingUndo = undoStack.slice(0, targetIdx);
        setUndoStack(remainingUndo);
        setRedoStack(prev => [{
            id: 'tx_redo_' + Date.now(),
            title: 'Before Restore',
            category: 'layer',
            timestamp: Date.now(),
            files: { ...fileContents }
        }, ...prev]);

        setFileContents(targetEntry.files);
        if (activeFile && targetEntry.files[activeFile.path] !== undefined) {
            setFileContent(targetEntry.files[activeFile.path]);
        }
        const newBundled = bundlePreviewHtml(targetEntry.files, project?.framework);
        setPreviewSrcDoc(newBundled);
        setPreviewKey(k => k + 1);
        toast(`Restored to "${targetEntry.title}"`, { icon: '⏪' });
    }, [undoStack, fileContents, activeFile, project?.framework]);

    const handleConfirmSave = async () => {
        try {
            setSaving(true);
            for (const file of modifiedFilesList) {
                await api.put(`/api/projects/${projectId}/files`, {
                    path: file.path,
                    content: fileContents[file.path]
                });
            }
            savedFilesRef.current = { ...fileContents };
            try {
                localStorage.removeItem('c2c_draft_' + projectId);
            } catch {}
            setUnsaved(false);
            setShowSaveReviewModal(false);
            toast.success(`Successfully saved ${modifiedFilesList.length} files to project!`, { icon: '💾' });
        } catch (err) {
            console.error('Save error:', err);
            toast.error('Failed to save changes');
        } finally {
            setSaving(false);
        }
    };

    const handleDiscardChanges = () => {
        const saved = { ...savedFilesRef.current };
        setFileContents(saved);
        if (activeFile && saved[activeFile.path] !== undefined) {
            setFileContent(saved[activeFile.path]);
        }
        const restored = bundlePreviewHtml(saved, project?.framework);
        setPreviewSrcDoc(restored);
        setPreviewKey(k => k + 1);
        setUnsaved(false);
        try {
            localStorage.removeItem('c2c_draft_' + projectId);
        } catch {}
        setShowSaveReviewModal(false);
        toast('Changes discarded to last saved state', { icon: '↩️' });
    };

    const handleRestoreDraft = () => {
        if (!recoveredDraft?.files) return;
        pushHistoryAction('Restore Local Draft', recoveredDraft.files, 'layer');
        setRecoveredDraft(null);
        toast.success('Recovered unsaved draft from local session!', { icon: '⚡' });
    };

    const handleDiscardDraft = () => {
        try {
            localStorage.removeItem('c2c_draft_' + projectId);
        } catch {}
        setRecoveredDraft(null);
        toast('Local draft discarded', { icon: '🗑️' });
    };

    const handleDuplicateElement = useCallback((data) => {
        const targetPath = (activeFile && activeFile.path.endsWith('.jsx'))
            ? activeFile.path
            : (Object.keys(fileContents).find(p => p === 'src/App.jsx' || p === 'App.jsx') || Object.keys(fileContents).find(p => p.endsWith('.jsx')));
        
        if (!targetPath || !fileContents[targetPath]) return;
        let code = fileContents[targetPath];
        const { targetText, className } = data || {};
        
        let duplicated = false;
        if (targetText && targetText.length > 2 && code.includes(targetText)) {
            const idx = code.indexOf(targetText);
            const tagStart = code.lastIndexOf('<', idx);
            const tagEnd = code.indexOf('>', idx);
            if (tagStart !== -1 && tagEnd !== -1) {
                const nextClose = code.indexOf('</', idx);
                const closeEnd = nextClose !== -1 ? code.indexOf('>', nextClose) : -1;
                const endPos = (closeEnd !== -1 && closeEnd - idx < 500) ? closeEnd + 1 : tagEnd + 1;
                const snippet = code.slice(tagStart, endPos);
                code = code.slice(0, endPos) + '\n' + snippet + code.slice(endPos);
                duplicated = true;
            }
        } else if (className && code.includes(className)) {
            const idx = code.indexOf(className);
            const tagStart = code.lastIndexOf('<', idx);
            const tagEnd = code.indexOf('>', idx);
            if (tagStart !== -1 && tagEnd !== -1) {
                const snippet = code.slice(tagStart, tagEnd + 1);
                code = code.slice(0, tagEnd + 1) + '\n' + snippet + code.slice(tagEnd + 1);
                duplicated = true;
            }
        }

        if (duplicated) {
            const newFiles = { ...fileContents, [targetPath]: code };
            pushHistoryAction('Duplicate Element', newFiles, 'insert');
            toast.success('Element duplicated', { icon: '📋' });
        }
    }, [activeFile, fileContents, pushHistoryAction]);

    const handleDeleteElement = useCallback((data) => {
        const targetPath = (activeFile && activeFile.path.endsWith('.jsx'))
            ? activeFile.path
            : (Object.keys(fileContents).find(p => p === 'src/App.jsx' || p === 'App.jsx') || Object.keys(fileContents).find(p => p.endsWith('.jsx')));
        
        if (!targetPath || !fileContents[targetPath]) return;
        let code = fileContents[targetPath];
        const { targetText, className } = data || {};
        let deleted = false;

        if (targetText && targetText.length > 2 && code.includes(targetText)) {
            const idx = code.indexOf(targetText);
            const tagStart = code.lastIndexOf('<', idx);
            const nextClose = code.indexOf('</', idx);
            const closeEnd = nextClose !== -1 ? code.indexOf('>', nextClose) : -1;
            if (tagStart !== -1 && closeEnd !== -1 && closeEnd - idx < 600) {
                code = code.slice(0, tagStart) + code.slice(closeEnd + 1);
                deleted = true;
            }
        } else if (className && code.includes(className)) {
            const idx = code.indexOf(className);
            const tagStart = code.lastIndexOf('<', idx);
            const tagEnd = code.indexOf('>', idx);
            if (tagStart !== -1 && tagEnd !== -1) {
                code = code.slice(0, tagStart) + code.slice(tagEnd + 1);
                deleted = true;
            }
        }

        if (deleted) {
            const newFiles = { ...fileContents, [targetPath]: code };
            setSelectedElement(null);
            setOrigElemData(null);
            pushHistoryAction('Delete Element', newFiles, 'delete');
            toast('Element deleted', { icon: '🗑️' });
        }
    }, [activeFile, fileContents, pushHistoryAction]);

    const handleInsertSnippet = useCallback((item) => {
        const targetPath = (activeFile && activeFile.path.endsWith('.jsx')) 
            ? activeFile.path 
            : (Object.keys(fileContents).find(p => p === 'src/App.jsx' || p === 'App.jsx') || Object.keys(fileContents).find(p => p.endsWith('.jsx')));
        
        if (!targetPath || !fileContents[targetPath]) {
            toast.error('No JSX file available for element insertion');
            return;
        }

        let code = fileContents[targetPath];
        let inserted = false;

        if (selectedElement && (selectedElement.text || selectedElement.className)) {
            const marker = selectedElement.text || selectedElement.className;
            const idx = code.indexOf(marker);
            if (idx !== -1) {
                const nextTagClose = code.indexOf('>', idx);
                if (nextTagClose !== -1) {
                    code = code.slice(0, nextTagClose + 1) + '\n' + item.snippet + '\n' + code.slice(nextTagClose + 1);
                    inserted = true;
                }
            }
        }

        if (!inserted) {
            const lastDiv = code.lastIndexOf('</div>');
            if (lastDiv !== -1) {
                code = code.slice(0, lastDiv) + '\n' + item.snippet + '\n' + code.slice(lastDiv);
                inserted = true;
            } else {
                const lastTag = code.lastIndexOf('</');
                if (lastTag !== -1) {
                    code = code.slice(0, lastTag) + '\n' + item.snippet + '\n' + code.slice(lastTag);
                    inserted = true;
                }
            }
        }

        if (inserted) {
            const newFiles = { ...fileContents, [targetPath]: code };
            pushHistoryAction(`Insert ${item.label}`, newFiles, 'insert');
            toast.success(`Inserted ${item.label}`, { icon: '✨' });
        }
    }, [activeFile, fileContents, selectedElement, pushHistoryAction]);

    // Global Keyboard Shortcuts (Undo/Redo, Save Review, Duplicate, Delete)
    useEffect(() => {
        const handleKeyDown = (e) => {
            const active = document.activeElement;
            const isInput = active && (
                active.tagName === 'INPUT' ||
                active.tagName === 'TEXTAREA' ||
                active.isContentEditable ||
                active.closest?.('.monaco-editor')
            );
            if (isInput) return; // Never intercept normal typing or code editor undo

            if ((e.metaKey || e.ctrlKey) && e.key === 'z' && !e.shiftKey) {
                e.preventDefault();
                handleUndo();
            } else if ((e.metaKey || e.ctrlKey) && (e.key === 'y' || (e.shiftKey && (e.key === 'z' || e.key === 'Z')))) {
                e.preventDefault();
                handleRedo();
            } else if ((e.metaKey || e.ctrlKey) && e.key === 's') {
                e.preventDefault();
                setShowSaveReviewModal(true);
            } else if ((e.metaKey || e.ctrlKey) && e.key === 'd') {
                if (selectedElement) {
                    e.preventDefault();
                    iframeRef.current?.contentWindow?.postMessage({ type: 'GENWEB_DUPLICATE_ELEMENT', gwId: selectedElement.gwId }, '*');
                }
            } else if (e.key === 'Delete' || e.key === 'Backspace') {
                if (selectedElement) {
                    e.preventDefault();
                    iframeRef.current?.contentWindow?.postMessage({ type: 'GENWEB_DELETE_ELEMENT', gwId: selectedElement.gwId }, '*');
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleUndo, handleRedo, selectedElement]);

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
            savedFilesRef.current = { ...contentsMap };

            // Check for recoverable local draft from a previous session
            try {
                const rawDraft = localStorage.getItem('c2c_draft_' + projectId);
                if (rawDraft) {
                    const parsed = JSON.parse(rawDraft);
                    if (parsed?.files && JSON.stringify(parsed.files) !== JSON.stringify(contentsMap)) {
                        setRecoveredDraft(parsed);
                    }
                }
            } catch (e) {
                console.error('Draft check error:', e);
            }

            const initialBundled = bundlePreviewHtml(contentsMap, projectObj.framework);
            setPreviewSrcDoc(initialBundled);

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
        const refreshed = bundlePreviewHtml(fileContents, project?.framework);
        setPreviewSrcDoc(refreshed);
        setPreviewKey(k => k + 1);
        toast.success('Preview refreshed');
    };

    // -------------------------------------------------------------
    // VISUAL EDITOR & INSPECTOR CONTROLLERS (ZERO-RELOAD ARCHITECTURE)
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

    const syncStylesToSource = useCallback((newStyles) => {
        if (!selectedElement) return;
        const oldStyles = selectedElement.styles || {};
        const merged = { ...oldStyles, ...newStyles };

        const targetPath = (activeFile && (fileContents[activeFile.path]?.includes(origElemData?.text) || fileContents[activeFile.path]?.includes(origElemData?.className)))
            ? activeFile.path
            : (Object.keys(fileContents).find(p => p.endsWith('.jsx') && (fileContents[p]?.includes(origElemData?.text) || fileContents[p]?.includes(origElemData?.className))) ||
               Object.keys(fileContents).find(p => fileContents[p]?.includes(origElemData?.text) || fileContents[p]?.includes(origElemData?.className)));

        if (targetPath && fileContents[targetPath]) {
            let code = fileContents[targetPath];
            pushHistorySnapshot({ ...fileContents });

            let classes = (selectedElement.className || '').split(/\s+/).filter(Boolean);

            if (newStyles.width !== undefined) {
                const wVal = newStyles.width.toString();
                classes = classes.filter(c => !/^w-/.test(c));
                classes.push(wVal === '100%' ? 'w-full' : wVal === 'auto' ? 'w-auto' : `w-[${wVal}]`);
            }
            if (newStyles.height !== undefined) {
                const hVal = newStyles.height.toString();
                classes = classes.filter(c => !/^h-/.test(c));
                classes.push(hVal === '100%' ? 'h-full' : hVal === 'auto' ? 'h-auto' : `h-[${hVal}]`);
            }
            if (newStyles.marginLeft !== undefined) {
                classes = classes.filter(c => !/^ml-/.test(c));
                classes.push(`ml-[${newStyles.marginLeft}]`);
            }
            if (newStyles.marginTop !== undefined) {
                classes = classes.filter(c => !/^mt-/.test(c));
                classes.push(`mt-[${newStyles.marginTop}]`);
            }
            if (newStyles.marginRight !== undefined) {
                classes = classes.filter(c => !/^mr-/.test(c));
                classes.push(`mr-[${newStyles.marginRight}]`);
            }
            if (newStyles.marginBottom !== undefined) {
                classes = classes.filter(c => !/^mb-/.test(c));
                classes.push(`mb-[${newStyles.marginBottom}]`);
            }
            if (newStyles.paddingTop !== undefined) {
                classes = classes.filter(c => !/^pt-/.test(c));
                classes.push(`pt-[${newStyles.paddingTop}]`);
            }
            if (newStyles.paddingRight !== undefined) {
                classes = classes.filter(c => !/^pr-/.test(c));
                classes.push(`pr-[${newStyles.paddingRight}]`);
            }
            if (newStyles.paddingBottom !== undefined) {
                classes = classes.filter(c => !/^pb-/.test(c));
                classes.push(`pb-[${newStyles.paddingBottom}]`);
            }
            if (newStyles.paddingLeft !== undefined) {
                classes = classes.filter(c => !/^pl-/.test(c));
                classes.push(`pl-[${newStyles.paddingLeft}]`);
            }
            if (newStyles.left !== undefined) {
                classes = classes.filter(c => !/^left-/.test(c));
                classes.push(`left-[${newStyles.left}]`);
            }
            if (newStyles.top !== undefined) {
                classes = classes.filter(c => !/^top-/.test(c));
                classes.push(`top-[${newStyles.top}]`);
            }
            if (newStyles.position === 'absolute') {
                if (!classes.includes('absolute')) classes.push('absolute');
            } else if (newStyles.position === 'relative') {
                classes = classes.filter(c => c !== 'absolute');
            }
            if (newStyles.color !== undefined) {
                classes = classes.filter(c => !/^text-\[.*\]$/.test(c) && !/^text-(slate|gray|white|black|red|green|blue|indigo|cyan|emerald|rose|amber)-?[0-9]*/.test(c));
                classes.push(`text-[${newStyles.color}]`);
            }
            if (newStyles.backgroundColor !== undefined) {
                classes = classes.filter(c => !/^bg-\[.*\]$/.test(c) && !/^bg-(slate|gray|white|black|red|green|blue|indigo|cyan|emerald|rose|amber)-?[0-9]*/.test(c));
                classes.push(`bg-[${newStyles.backgroundColor}]`);
            }
            if (newStyles.fontSize !== undefined) {
                classes = classes.filter(c => !/^text-\[.*\]$/.test(c) && !/^text-(xs|sm|base|lg|xl|[2-9]xl)$/.test(c));
                classes.push(`text-[${newStyles.fontSize}]`);
            }
            if (newStyles.borderRadius !== undefined) {
                classes = classes.filter(c => !/^rounded/.test(c));
                classes.push(`rounded-[${newStyles.borderRadius}]`);
            }
            if (newStyles.opacity !== undefined) {
                classes = classes.filter(c => !/^opacity-/.test(c));
                classes.push(`opacity-[${newStyles.opacity}]`);
            }

            const newClassString = classes.join(' ');
            
            // PRECISE TARGET ELEMENT REPLACEMENT:
            // Never replace generic short classnames globally across the file!
            let updated = false;
            const targetTag = origElemData?.tagName?.toLowerCase() || selectedElement?.tagName?.toLowerCase();
            const targetText = origElemData?.text?.trim() || selectedElement?.text?.trim();
            const targetHref = origElemData?.href || selectedElement?.href;
            const origClass = origElemData?.className?.trim();

            // Strategy 1: Match by Tag + Text Content (e.g. <a ...>Text</a> or <button ...>Text</button>)
            if (!updated && targetText && targetText.length > 1 && code.includes(targetText)) {
                const textIdx = code.indexOf(targetText);
                const tagStart = code.lastIndexOf('<', textIdx);
                const tagEnd = code.indexOf('>', tagStart);
                if (tagStart !== -1 && tagEnd !== -1 && tagEnd < textIdx) {
                    const tagSnippet = code.slice(tagStart, tagEnd + 1);
                    const tagMatch = tagSnippet.match(/^<([a-zA-Z0-9_-]+)/);
                    if (!targetTag || (tagMatch && tagMatch[1].toLowerCase() === targetTag)) {
                        let updatedTag = tagSnippet;
                        if (/className=["'{]/.test(tagSnippet)) {
                            updatedTag = tagSnippet.replace(/className=(["'{][^"'}]+["'}])/, `className="${newClassString}"`);
                        } else {
                            updatedTag = tagSnippet.replace(/>$/, ` className="${newClassString}">`);
                        }
                        code = code.slice(0, tagStart) + updatedTag + code.slice(tagEnd + 1);
                        updated = true;
                    }
                }
            }

            // Strategy 2: Match by Tag + Href (for <a> links)
            if (!updated && targetTag === 'a' && targetHref && code.includes(targetHref)) {
                const hrefIdx = code.indexOf(targetHref);
                const tagStart = code.lastIndexOf('<', hrefIdx);
                const tagEnd = code.indexOf('>', hrefIdx);
                if (tagStart !== -1 && tagEnd !== -1) {
                    const tagSnippet = code.slice(tagStart, tagEnd + 1);
                    let updatedTag = tagSnippet;
                    if (/className=["'{]/.test(tagSnippet)) {
                        updatedTag = tagSnippet.replace(/className=(["'{][^"'}]+["'}])/, `className="${newClassString}"`);
                    } else {
                        updatedTag = tagSnippet.replace(/>$/, ` className="${newClassString}">`);
                    }
                    code = code.slice(0, tagStart) + updatedTag + code.slice(tagEnd + 1);
                    updated = true;
                }
            }

            // Strategy 3: Match by specific unique multi-class on that tag (only if distinct enough)
            if (!updated && origClass && origClass.length > 8 && code.includes(origClass)) {
                const classIdx = code.indexOf(origClass);
                const tagStart = code.lastIndexOf('<', classIdx);
                const tagEnd = code.indexOf('>', classIdx);
                if (tagStart !== -1 && tagEnd !== -1) {
                    const tagSnippet = code.slice(tagStart, tagEnd + 1);
                    const tagMatch = tagSnippet.match(/^<([a-zA-Z0-9_-]+)/);
                    if (!targetTag || (tagMatch && tagMatch[1].toLowerCase() === targetTag)) {
                        code = code.slice(0, tagStart) + tagSnippet.replace(origClass, newClassString) + code.slice(tagEnd + 1);
                        updated = true;
                    }
                }
            }

            // Fallback: only if exact match found and distinct
            if (!updated && origClass && origClass.length > 15 && code.includes(origClass)) {
                code = code.replace(origClass, newClassString);
                updated = true;
            }

            if (updated) {
                setFileContents(prev => ({ ...prev, [targetPath]: code }));
                if (activeFile?.path === targetPath) {
                    setFileContent(code);
                }
                setUnsaved(true);
                triggerVisualAutoSave(targetPath, code);
            }

            setSelectedElement(prev => ({
                ...prev,
                className: newClassString,
                styles: merged
            }));
            setOrigElemData(prev => ({
                ...prev,
                className: newClassString,
                styles: merged
            }));
            setCustomClassInput(newClassString);
        }
    }, [selectedElement, origElemData, activeFile, fileContents, pushHistorySnapshot, triggerVisualAutoSave]);

    const applyDirectStyle = (prop, val) => {
        if (!selectedElement) return;
        iframeRef.current?.contentWindow?.postMessage({
            type: 'GENWEB_APPLY_STYLE',
            gwId: selectedElement.gwId,
            styles: { [prop]: val }
        }, '*');
        setSelectedElement(prev => prev ? ({
            ...prev,
            styles: { ...prev.styles, [prop]: val }
        }) : null);
        syncStylesToSource({ [prop]: val });
    };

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

            if (e.data.type === 'GENWEB_ELEMENT_MOVED') {
                const { gwId, dx, dy, mode, styles } = e.data.data;
                setSelectedElement(prev => prev ? ({ ...prev, styles: { ...prev.styles, ...styles } }) : null);
                syncStylesToSource(styles);
            }

            if (e.data.type === 'GENWEB_ELEMENT_RESIZED') {
                const { gwId, width, height, styles } = e.data.data;
                setSelectedElement(prev => prev ? ({ ...prev, styles: { ...prev.styles, ...styles } }) : null);
                syncStylesToSource(styles);
            }

            if (e.data.type === 'GENWEB_TEXT_EDITED') {
                const { gwId, text } = e.data.data;
                updateSelectedElementText(text);
            }

            if (e.data.type === 'GENWEB_ELEMENT_DUPLICATED') {
                handleDuplicateElement(e.data);
            }

            if (e.data.type === 'GENWEB_ELEMENT_DELETED') {
                handleDeleteElement(e.data);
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
    }, [isInspectorActive, files, syncStylesToSource, handleDuplicateElement, handleDeleteElement]);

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
                                const updatedBundled = bundlePreviewHtml({ ...fileContents, ...newMap }, project?.framework);
                                setPreviewSrcDoc(updatedBundled);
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

    // Check GitHub OAuth status when modal opens
    useEffect(() => {
        if (showGithubModal && !githubOAuthChecked) {
            api.get('/api/github/status').then(({ data }) => {
                setGithubConnected(data.connected);
                setGithubOAuthUsername(data.username || null);
                setGithubOAuthChecked(true);
            }).catch(() => setGithubOAuthChecked(true));
        }
    }, [showGithubModal, githubOAuthChecked]);

    const handleGithubConnect = () => {
        if (!user?._id) return toast.error('Please log in first');
        setGithubConnecting(true);
        const popup = window.open(
            `/api/github/oauth/connect?userId=${user._id}`,
            'github-oauth',
            'width=600,height=700,top=100,left=200'
        );
        const onMsg = (e) => {
            if (e.data?.type === 'GITHUB_OAUTH_SUCCESS') {
                setGithubConnected(true);
                setGithubOAuthUsername(e.data.username);
                toast.success(`GitHub connected as @${e.data.username}!`);
                window.removeEventListener('message', onMsg);
                setGithubConnecting(false);
            } else if (e.data?.type === 'GITHUB_OAUTH_ERROR') {
                toast.error(e.data.error || 'GitHub connection failed');
                window.removeEventListener('message', onMsg);
                setGithubConnecting(false);
            }
        };
        window.addEventListener('message', onMsg);
        // Cleanup if popup closed manually
        const timer = setInterval(() => {
            if (popup?.closed) {
                clearInterval(timer);
                window.removeEventListener('message', onMsg);
                setGithubConnecting(false);
            }
        }, 500);
    };

    const handleGithubDisconnect = async () => {
        try {
            await api.delete('/api/github/disconnect');
            setGithubConnected(false);
            setGithubOAuthUsername(null);
            toast.success('GitHub disconnected');
        } catch {
            toast.error('Failed to disconnect');
        }
    };

    const handleGithubPush = async (e) => {
        e?.preventDefault();
        if (!githubConnected) return toast.error('Please connect your GitHub account first');
        if (!githubRepoName.trim()) return toast.error('Please enter a repository name');

        try {
            setGithubPushing(true);
            setGithubPushResult(null);

            const { data } = await api.post(`/api/projects/${projectId}/github/push`, {
                repoName: githubRepoName.trim(),
                branch: githubBranch.trim() || 'main',
                commitMessage: githubCommitMsg.trim() || 'feat: update website components via Code2Cloud'
            });

            setGithubPushResult(data);
            toast.success('Committed & pushed to GitHub!');
        } catch (err) {
            const errData = err.response?.data;
            if (errData?.code === 'GITHUB_NOT_CONNECTED') {
                setGithubConnected(false);
                toast.error('GitHub session expired. Please reconnect.');
            } else {
                toast.error(errData?.message || 'GitHub push failed');
            }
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
                            <span className="text-xs text-amber-400 flex items-center gap-1.5 ml-2 font-medium bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" /> Saving...
                            </span>
                        ) : unsaved ? (
                            <button
                                onClick={() => setShowSaveReviewModal(true)}
                                className="text-xs text-amber-300 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 px-2.5 py-1 rounded-lg flex items-center gap-1.5 ml-2 font-semibold transition-all cursor-pointer shadow-sm shadow-amber-500/10"
                                title="Review & Confirm Changes before saving (⌘S)"
                            >
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                                <span>Unsaved Changes</span>
                                {modifiedFilesList.length > 0 && (
                                    <span className="px-1.5 py-0.2 rounded bg-amber-500/30 text-[10px] font-mono">
                                        {modifiedFilesList.length}
                                    </span>
                                )}
                            </button>
                        ) : (
                            <span className="text-xs text-emerald-400/90 flex items-center gap-1.5 ml-2 font-medium bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20">
                                <Check className="w-3.5 h-3.5" /> All Saved
                            </span>
                        )}
                    </div>

                    {/* Undo / Redo / History Buttons */}
                    <div className="hidden sm:flex items-center gap-0.5 border-l border-white/10 pl-2 ml-1">
                        <button
                            onClick={handleUndo}
                            disabled={undoStack.length === 0}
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
                        <button
                            onClick={() => {
                                setShowLeftSidebar(true);
                                setLeftSidebarTab('history');
                            }}
                            className={`p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors ${
                                leftSidebarTab === 'history' && showLeftSidebar ? 'bg-indigo-600/20 text-indigo-300' : ''
                            }`}
                            title="Open History Panel"
                        >
                            <Clock className="w-4 h-4" />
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
                                <div className="flex items-center gap-1 bg-white/[0.03] p-1 rounded-xl border border-white/5 overflow-x-auto">
                                    <button
                                        onClick={() => setLeftSidebarTab('assistant')}
                                        className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-semibold transition-all ${
                                            leftSidebarTab === 'assistant' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                                        }`}
                                        title="AI Assistant"
                                    >
                                        <Sparkles className="w-3 h-3 text-indigo-300" />
                                        <span className="hidden sm:inline">AI</span>
                                    </button>
                                    <button
                                        onClick={() => setLeftSidebarTab('explorer')}
                                        className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-semibold transition-all ${
                                            leftSidebarTab === 'explorer' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                                        }`}
                                        title="Project Files"
                                    >
                                        <Folder className="w-3 h-3 text-indigo-300" />
                                        <span className="hidden sm:inline">Files</span>
                                    </button>
                                    <button
                                        onClick={() => { setLeftSidebarTab('layers'); setIsInspectorActive(true); }}
                                        className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-semibold transition-all ${
                                            leftSidebarTab === 'layers' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                                        }`}
                                        title="DOM Layers Hierarchy"
                                    >
                                        <Layers className="w-3 h-3 text-indigo-300" />
                                        <span className="hidden sm:inline">Layers</span>
                                    </button>
                                    <button
                                        onClick={() => setLeftSidebarTab('insert')}
                                        className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-semibold transition-all ${
                                            leftSidebarTab === 'insert' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                                        }`}
                                        title="Insert Pre-built Elements"
                                    >
                                        <PlusCircle className="w-3 h-3 text-indigo-300" />
                                        <span className="hidden sm:inline">Insert</span>
                                    </button>
                                    <button
                                        onClick={() => setLeftSidebarTab('history')}
                                        className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-semibold transition-all ${
                                            leftSidebarTab === 'history' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                                        }`}
                                        title="Transactional History"
                                    >
                                        <Clock className="w-3 h-3 text-indigo-300" />
                                        <span className="hidden sm:inline">History</span>
                                        {undoStack.length > 0 && (
                                            <span className="w-4 h-4 rounded-full bg-white/15 text-[9px] font-mono flex items-center justify-center font-bold">
                                                {undoStack.length}
                                            </span>
                                        )}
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
                                    <div className="p-2 border-b border-white/[0.06] flex items-center gap-1.5 bg-black/20">
                                        <Search className="w-3 h-3 text-slate-500 shrink-0 ml-1" />
                                        <input
                                            type="text"
                                            value={layerSearchQuery}
                                            onChange={e => setLayerSearchQuery(e.target.value)}
                                            placeholder="Search layers..."
                                            className="w-full bg-transparent text-[11px] text-white placeholder-slate-500 outline-none"
                                        />
                                        {layerSearchQuery && (
                                            <button onClick={() => setLayerSearchQuery('')} className="p-0.5 text-slate-500 hover:text-white">
                                                <X className="w-3 h-3" />
                                            </button>
                                        )}
                                    </div>
                                    <div className="flex-1 overflow-y-auto p-2">
                                        {domTree ? (
                                            <LayerTreeNode
                                                node={domTree}
                                                selectedId={selectedElement?.gwId}
                                                searchQuery={layerSearchQuery}
                                                isLocked={lockedElements.has(domTree.gwId)}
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
                                                onToggleLock={(gwId) => {
                                                    setLockedElements(prev => {
                                                        const next = new Set(prev);
                                                        next.has(gwId) ? next.delete(gwId) : next.add(gwId);
                                                        return next;
                                                    });
                                                }}
                                                onMoveUp={(gwId) => {
                                                    iframeRef.current?.contentWindow?.postMessage({ type: 'GENWEB_REORDER_ELEMENT', gwId, direction: 'up' }, '*');
                                                }}
                                                onMoveDown={(gwId) => {
                                                    iframeRef.current?.contentWindow?.postMessage({ type: 'GENWEB_REORDER_ELEMENT', gwId, direction: 'down' }, '*');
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
                            {/* TAB 4: INSERT PANEL */}
                            {leftSidebarTab === 'insert' && (
                                <InsertPanel
                                    onInsertSnippet={handleInsertSnippet}
                                    selectedElement={selectedElement}
                                />
                            )}

                            {/* TAB 5: TRANSACTIONAL HISTORY PANEL */}
                            {leftSidebarTab === 'history' && (
                                <HistoryPanel
                                    undoStack={undoStack}
                                    redoStack={redoStack}
                                    onUndo={handleUndo}
                                    onRedo={handleRedo}
                                    onRestoreEntry={restoreHistoryEntry}
                                    onClearHistory={() => {
                                        setUndoStack([]);
                                        setRedoStack([]);
                                        toast('History cleared', { icon: '🧹' });
                                    }}
                                />
                            )}
                        </motion.aside>
                    )}
                </AnimatePresence>

                {/* ------------------------------------------------------------- */}
                {/* CENTER AREA: CODE EDITOR & LIVE PREVIEW CANVAS */}
                {/* ------------------------------------------------------------- */}
                <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                    {/* Crash / Unsaved Local Draft Recovery Banner */}
                    <AnimatePresence>
                        {recoveredDraft && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="bg-amber-950/70 border-b border-amber-500/30 px-4 py-2.5 flex items-center justify-between text-xs text-amber-200 z-20 backdrop-blur-sm shrink-0"
                            >
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                                    <span className="font-semibold text-white">Unsaved Session Draft Detected</span>
                                    <span className="text-amber-400/80 font-mono text-[11px]">({timeAgo(recoveredDraft.timestamp)})</span>
                                    <span className="hidden md:inline text-amber-300/80">— Recover your latest visual edits and code changes.</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={handleRestoreDraft}
                                        className="px-3 py-1 rounded-lg bg-amber-500/25 hover:bg-amber-500/40 text-amber-200 border border-amber-500/50 font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
                                    >
                                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                                        <span>Restore Draft</span>
                                    </button>
                                    <button
                                        onClick={handleDiscardDraft}
                                        className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all text-[11px] cursor-pointer"
                                    >
                                        Discard
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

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
                                <div className="flex items-center gap-2">
                                    <div className="flex items-center gap-1.5">
                                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                                    </div>

                                    {/* Zoom Controls */}
                                    <div className="flex items-center gap-0.5 bg-white/[0.04] p-0.5 rounded-lg border border-white/[0.06] text-xs ml-2">
                                        <button
                                            onClick={() => setZoomLevel(z => Math.max(0.5, Number((z - 0.15).toFixed(2))))}
                                            className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-white"
                                            title="Zoom Out"
                                        >
                                            <ZoomOut className="w-3 h-3" />
                                        </button>
                                        <button
                                            onClick={() => setZoomLevel(1)}
                                            className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold text-slate-300 hover:text-white hover:bg-white/10"
                                            title="Reset Zoom (100%)"
                                        >
                                            {Math.round(zoomLevel * 100)}%
                                        </button>
                                        <button
                                            onClick={() => setZoomLevel(z => Math.min(1.5, Number((z + 0.15).toFixed(2))))}
                                            className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-white"
                                            title="Zoom In"
                                        >
                                            <ZoomIn className="w-3 h-3" />
                                        </button>
                                    </div>

                                    {/* Positioning Mode Toggle (Flow vs Free) */}
                                    {isInspectorActive && (
                                        <div className="flex items-center p-0.5 rounded-lg bg-white/[0.04] border border-white/[0.06] text-[10px] ml-1">
                                            <button
                                                onClick={() => {
                                                    setPositioningMode('flow');
                                                    iframeRef.current?.contentWindow?.postMessage({ type: 'GENWEB_SET_POSITIONING_MODE', mode: 'flow' }, '*');
                                                }}
                                                className={`px-2 py-0.5 rounded font-semibold transition-all ${
                                                    positioningMode === 'flow' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                                                }`}
                                                title="Responsive Flow (margins & flex)"
                                            >
                                                Flow
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setPositioningMode('free');
                                                    iframeRef.current?.contentWindow?.postMessage({ type: 'GENWEB_SET_POSITIONING_MODE', mode: 'free' }, '*');
                                                }}
                                                className={`px-2 py-0.5 rounded font-semibold transition-all ${
                                                    positioningMode === 'free' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
                                                }`}
                                                title="Free Placement (absolute coords)"
                                            >
                                                Free
                                            </button>
                                        </div>
                                    )}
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
                                        transform: `scale(${zoomLevel})`,
                                        transformOrigin: 'top center',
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
                                                srcDoc={bundledHtml || previewSrcDoc}
                                                title="Website Live Preview"
                                                className="w-full h-full border-none bg-[#08090d]"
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
                </div>
            </div>

            {/* ------------------------------------------------------------- */}
            {/* RIGHT SIDEBAR: PROFESSIONAL DOCKED PROPERTIES INSPECTOR */}
            {/* ------------------------------------------------------------- */}
            <AnimatePresence>
                        {isInspectorActive && selectedElement && (
                            <motion.aside
                                initial={{ width: 0, opacity: 0 }}
                                animate={{ width: 350, opacity: 1 }}
                                exit={{ width: 0, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="h-full border-l border-white/[0.08] bg-[#090b12] flex flex-col shrink-0 overflow-hidden z-20 shadow-2xl"
                            >
                                {/* Inspector Header */}
                                <div className="h-12 px-3 border-b border-white/[0.08] flex items-center justify-between shrink-0 bg-white/[0.02]">
                                    <div className="flex items-center gap-2 overflow-hidden">
                                        <span className="px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 font-mono font-bold text-[11px] border border-indigo-500/30">
                                            &lt;{selectedElement.tagName}&gt;
                                        </span>
                                        <span className="text-[11px] font-mono text-slate-400 truncate max-w-[140px]">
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
                                            {/* Positioning Mode */}
                                            <div>
                                                <div className="flex items-center justify-between mb-1.5">
                                                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Positioning Mode</label>
                                                    <span className="text-[10px] text-indigo-400 font-mono font-semibold">{positioningMode.toUpperCase()}</span>
                                                </div>
                                                <div className="grid grid-cols-2 gap-1.5 bg-white/[0.03] p-1 rounded-xl border border-white/10">
                                                    <button
                                                        onClick={() => {
                                                            setPositioningMode('flow');
                                                            applyDirectStyle('position', 'relative');
                                                        }}
                                                        className={`py-1.5 text-[11px] rounded-lg font-medium transition-all ${
                                                            positioningMode === 'flow' ? 'bg-indigo-600 text-white font-bold shadow-sm' : 'text-slate-400 hover:text-white'
                                                        }`}
                                                    >
                                                        🌊 Flow (Margins)
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setPositioningMode('free');
                                                            applyDirectStyle('position', 'absolute');
                                                        }}
                                                        className={`py-1.5 text-[11px] rounded-lg font-medium transition-all ${
                                                            positioningMode === 'free' ? 'bg-indigo-600 text-white font-bold shadow-sm' : 'text-slate-400 hover:text-white'
                                                        }`}
                                                    >
                                                        📍 Free (Absolute)
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Coordinates / Offsets */}
                                            <div className="grid grid-cols-2 gap-2">
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 block">
                                                        {positioningMode === 'free' ? 'X (Left)' : 'Offset X (ml)'}
                                                    </label>
                                                    <div className="flex items-center rounded-xl bg-white/[0.04] border border-white/10 px-2.5 py-1">
                                                        <input
                                                            type="number"
                                                            value={parseInt(positioningMode === 'free' ? (selectedElement.styles?.left || 0) : (selectedElement.styles?.marginLeft || 0)) || 0}
                                                            onChange={e => {
                                                                const val = `${e.target.value}px`;
                                                                if (positioningMode === 'free') applyDirectStyle('left', val);
                                                                else applyDirectStyle('marginLeft', val);
                                                            }}
                                                            className="w-full bg-transparent text-white font-mono text-xs outline-none"
                                                        />
                                                        <span className="text-[10px] text-slate-500 font-mono">px</span>
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 block">
                                                        {positioningMode === 'free' ? 'Y (Top)' : 'Offset Y (mt)'}
                                                    </label>
                                                    <div className="flex items-center rounded-xl bg-white/[0.04] border border-white/10 px-2.5 py-1">
                                                        <input
                                                            type="number"
                                                            value={parseInt(positioningMode === 'free' ? (selectedElement.styles?.top || 0) : (selectedElement.styles?.marginTop || 0)) || 0}
                                                            onChange={e => {
                                                                const val = `${e.target.value}px`;
                                                                if (positioningMode === 'free') applyDirectStyle('top', val);
                                                                else applyDirectStyle('marginTop', val);
                                                            }}
                                                            className="w-full bg-transparent text-white font-mono text-xs outline-none"
                                                        />
                                                        <span className="text-[10px] text-slate-500 font-mono">px</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Dimensions */}
                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">Width & Height</label>
                                                <div className="grid grid-cols-2 gap-2 mb-1.5">
                                                    <div className="flex items-center rounded-xl bg-white/[0.04] border border-white/10 px-2.5 py-1">
                                                        <span className="text-[10px] text-slate-500 font-mono mr-1.5">W</span>
                                                        <input
                                                            type="text"
                                                            value={selectedElement.styles?.width || 'auto'}
                                                            onChange={e => applyDirectStyle('width', e.target.value)}
                                                            placeholder="auto, 100%, 320px"
                                                            className="w-full bg-transparent text-white font-mono text-xs outline-none"
                                                        />
                                                    </div>
                                                    <div className="flex items-center rounded-xl bg-white/[0.04] border border-white/10 px-2.5 py-1">
                                                        <span className="text-[10px] text-slate-500 font-mono mr-1.5">H</span>
                                                        <input
                                                            type="text"
                                                            value={selectedElement.styles?.height || 'auto'}
                                                            onChange={e => applyDirectStyle('height', e.target.value)}
                                                            placeholder="auto, 100%, 80px"
                                                            className="w-full bg-transparent text-white font-mono text-xs outline-none"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    {['auto', '100%', '320px', '480px', 'w-full'].map(w => (
                                                        <button
                                                            key={w}
                                                            onClick={() => applyDirectStyle('width', w === 'w-full' ? '100%' : w)}
                                                            className="flex-1 py-1 rounded-lg bg-white/[0.03] hover:bg-white/10 border border-white/10 text-[10px] font-mono text-slate-300 truncate"
                                                        >
                                                            {w}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Visual Interactive Box Model Diagram */}
                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">Box Model (Margin & Padding)</label>
                                                <div className="relative rounded-xl border border-amber-500/30 bg-amber-500/[0.04] p-3 text-center">
                                                    <span className="absolute top-1 left-2 text-[9px] font-mono font-bold uppercase tracking-widest text-amber-400/70">Margin</span>
                                                    {/* Margin Top */}
                                                    <input
                                                        type="number"
                                                        value={parseInt(selectedElement.styles?.marginTop || 0) || 0}
                                                        onChange={e => applyDirectStyle('marginTop', `${e.target.value}px`)}
                                                        className="w-12 mx-auto text-center bg-white/[0.06] border border-amber-500/30 rounded text-[11px] font-mono text-amber-200 outline-none"
                                                        title="Margin Top"
                                                    />
                                                    <div className="flex items-center justify-between my-2">
                                                        {/* Margin Left */}
                                                        <input
                                                            type="number"
                                                            value={parseInt(selectedElement.styles?.marginLeft || 0) || 0}
                                                            onChange={e => applyDirectStyle('marginLeft', `${e.target.value}px`)}
                                                            className="w-10 text-center bg-white/[0.06] border border-amber-500/30 rounded text-[11px] font-mono text-amber-200 outline-none"
                                                            title="Margin Left"
                                                        />
                                                        {/* Inner Padding Box */}
                                                        <div className="relative flex-1 mx-2 rounded-lg border border-cyan-500/30 bg-cyan-500/[0.06] p-2 text-center">
                                                            <span className="absolute top-0.5 left-1.5 text-[8px] font-mono font-bold uppercase tracking-widest text-cyan-400/70">Padding</span>
                                                            {/* Padding Top */}
                                                            <input
                                                                type="number"
                                                                value={parseInt(selectedElement.styles?.paddingTop || 0) || 0}
                                                                onChange={e => applyDirectStyle('paddingTop', `${e.target.value}px`)}
                                                                className="w-10 mx-auto text-center bg-white/[0.06] border border-cyan-500/30 rounded text-[10px] font-mono text-cyan-200 outline-none"
                                                                title="Padding Top"
                                                            />
                                                            <div className="flex items-center justify-between my-1">
                                                                {/* Padding Left */}
                                                                <input
                                                                    type="number"
                                                                    value={parseInt(selectedElement.styles?.paddingLeft || 0) || 0}
                                                                    onChange={e => applyDirectStyle('paddingLeft', `${e.target.value}px`)}
                                                                    className="w-9 text-center bg-white/[0.06] border border-cyan-500/30 rounded text-[10px] font-mono text-cyan-200 outline-none"
                                                                    title="Padding Left"
                                                                />
                                                                {/* Center Tag / Dimensions */}
                                                                <div className="px-2 py-0.5 rounded bg-white/10 text-[9px] font-mono text-slate-300">
                                                                    {selectedElement.tagName}
                                                                </div>
                                                                {/* Padding Right */}
                                                                <input
                                                                    type="number"
                                                                    value={parseInt(selectedElement.styles?.paddingRight || 0) || 0}
                                                                    onChange={e => applyDirectStyle('paddingRight', `${e.target.value}px`)}
                                                                    className="w-9 text-center bg-white/[0.06] border border-cyan-500/30 rounded text-[10px] font-mono text-cyan-200 outline-none"
                                                                    title="Padding Right"
                                                                />
                                                            </div>
                                                            {/* Padding Bottom */}
                                                            <input
                                                                type="number"
                                                                value={parseInt(selectedElement.styles?.paddingBottom || 0) || 0}
                                                                onChange={e => applyDirectStyle('paddingBottom', `${e.target.value}px`)}
                                                                className="w-10 mx-auto text-center bg-white/[0.06] border border-cyan-500/30 rounded text-[10px] font-mono text-cyan-200 outline-none"
                                                                title="Padding Bottom"
                                                            />
                                                        </div>
                                                        {/* Margin Right */}
                                                        <input
                                                            type="number"
                                                            value={parseInt(selectedElement.styles?.marginRight || 0) || 0}
                                                            onChange={e => applyDirectStyle('marginRight', `${e.target.value}px`)}
                                                            className="w-10 text-center bg-white/[0.06] border border-amber-500/30 rounded text-[11px] font-mono text-amber-200 outline-none"
                                                            title="Margin Right"
                                                        />
                                                    </div>
                                                    {/* Margin Bottom */}
                                                    <input
                                                        type="number"
                                                        value={parseInt(selectedElement.styles?.marginBottom || 0) || 0}
                                                        onChange={e => applyDirectStyle('marginBottom', `${e.target.value}px`)}
                                                        className="w-12 mx-auto text-center bg-white/[0.06] border border-amber-500/30 rounded text-[11px] font-mono text-amber-200 outline-none"
                                                        title="Margin Bottom"
                                                    />
                                                </div>
                                            </div>

                                            {/* Display Mode */}
                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">Display Mode</label>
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

                                            {/* Direction & Wrap */}
                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">Direction & Wrap</label>
                                                <div className="grid grid-cols-4 gap-1">
                                                    <button
                                                        onClick={() => applyTailwindStyle(/^flex-(row|col)/, 'flex-row')}
                                                        className="py-1 text-[10px] rounded-lg bg-white/[0.04] border border-white/10 text-slate-300 hover:text-white hover:bg-white/10"
                                                    >
                                                        Row ➡️
                                                    </button>
                                                    <button
                                                        onClick={() => applyTailwindStyle(/^flex-(row|col)/, 'flex-col')}
                                                        className="py-1 text-[10px] rounded-lg bg-white/[0.04] border border-white/10 text-slate-300 hover:text-white hover:bg-white/10"
                                                    >
                                                        Col ⬇️
                                                    </button>
                                                    <button
                                                        onClick={() => applyTailwindStyle(/^flex-(wrap|nowrap)/, 'flex-wrap')}
                                                        className="py-1 text-[10px] rounded-lg bg-white/[0.04] border border-white/10 text-slate-300 hover:text-white hover:bg-white/10"
                                                    >
                                                        Wrap
                                                    </button>
                                                    <button
                                                        onClick={() => applyTailwindStyle(/^flex-(wrap|nowrap)/, 'flex-nowrap')}
                                                        className="py-1 text-[10px] rounded-lg bg-white/[0.04] border border-white/10 text-slate-300 hover:text-white hover:bg-white/10"
                                                    >
                                                        No-Wrap
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Justify & Align */}
                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">Justify & Align</label>
                                                <div className="grid grid-cols-5 gap-1 mb-1 bg-white/[0.03] p-1 rounded-xl border border-white/10 text-[10px]">
                                                    {['start', 'center', 'end', 'between', 'around'].map(j => (
                                                        <button
                                                            key={j}
                                                            onClick={() => applyTailwindStyle(/^justify-(start|center|between|end|around)/, `justify-${j}`)}
                                                            className="py-1 rounded-lg capitalize text-slate-300 hover:text-white hover:bg-white/10 truncate"
                                                        >
                                                            {j}
                                                        </button>
                                                    ))}
                                                </div>
                                                <div className="grid grid-cols-4 gap-1 bg-white/[0.03] p-1 rounded-xl border border-white/10 text-[10px]">
                                                    {['start', 'center', 'end', 'stretch'].map(a => (
                                                        <button
                                                            key={a}
                                                            onClick={() => applyTailwindStyle(/^items-(start|center|end|stretch)/, `items-${a}`)}
                                                            className="py-1 rounded-lg capitalize text-slate-300 hover:text-white hover:bg-white/10 truncate"
                                                        >
                                                            {a}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Gap Spacing */}
                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">Gap Spacing</label>
                                                <div className="grid grid-cols-6 gap-1">
                                                    {['gap-0', 'gap-2', 'gap-4', 'gap-6', 'gap-8', 'gap-12'].map(g => (
                                                        <button
                                                            key={g}
                                                            onClick={() => applyTailwindStyle(/^gap-/, g)}
                                                            className="py-1 rounded-lg bg-white/[0.04] hover:bg-white/10 border border-white/10 text-[10px] font-mono text-slate-300"
                                                        >
                                                            {g.replace('gap-', '')}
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

                                            {/* Font Size */}
                                            <div>
                                                <div className="flex items-center justify-between mb-1.5">
                                                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Font Size</label>
                                                    <span className="text-[10px] font-mono text-indigo-300">{selectedElement.styles?.fontSize || '16px'}</span>
                                                </div>
                                                <input
                                                    type="range"
                                                    min="10"
                                                    max="80"
                                                    value={parseInt(selectedElement.styles?.fontSize) || 16}
                                                    onChange={e => applyDirectStyle('fontSize', `${e.target.value}px`)}
                                                    className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500 mb-2"
                                                />
                                                <div className="grid grid-cols-5 gap-1">
                                                    {[12, 14, 16, 18, 20, 24, 32, 40, 48, 64].map(size => (
                                                        <button
                                                            key={size}
                                                            onClick={() => applyDirectStyle('fontSize', `${size}px`)}
                                                            className="py-1 rounded-lg bg-white/[0.04] hover:bg-white/10 border border-white/10 text-[10px] font-mono text-slate-300"
                                                        >
                                                            {size}px
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Font Weight */}
                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">Font Weight</label>
                                                <div className="grid grid-cols-4 gap-1 bg-white/[0.03] p-1 rounded-xl border border-white/10">
                                                    {[
                                                        { label: 'Normal', cls: 'font-normal' },
                                                        { label: 'Medium', cls: 'font-medium' },
                                                        { label: 'Semibold', cls: 'font-semibold' },
                                                        { label: 'Bold', cls: 'font-bold' }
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

                                            {/* Text Color */}
                                            <div>
                                                <div className="flex items-center justify-between mb-1.5">
                                                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Text Color</label>
                                                    <input
                                                        type="color"
                                                        value={selectedElement.styles?.color?.startsWith('#') ? selectedElement.styles.color : '#ffffff'}
                                                        onChange={e => applyDirectStyle('color', e.target.value)}
                                                        className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent"
                                                        title="Choose custom color"
                                                    />
                                                </div>
                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                    {[
                                                        { label: 'White', color: '#ffffff' },
                                                        { label: 'Slate', color: '#94a3b8' },
                                                        { label: 'Cyan', color: '#22d3ee' },
                                                        { label: 'Indigo', color: '#818cf8' },
                                                        { label: 'Emerald', color: '#34d399' },
                                                        { label: 'Rose', color: '#fb7185' },
                                                        { label: 'Amber', color: '#fbbf24' }
                                                    ].map(t => (
                                                        <button
                                                            key={t.label}
                                                            onClick={() => applyDirectStyle('color', t.color)}
                                                            style={{ backgroundColor: t.color }}
                                                            title={t.label}
                                                            className="w-6 h-6 rounded-lg hover:scale-110 active:scale-95 transition-all shadow-sm border border-white/20"
                                                        />
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Alignment & Transform */}
                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">Alignment & Transform</label>
                                                <div className="grid grid-cols-4 gap-1 bg-white/[0.04] p-1 rounded-xl border border-white/10 mb-2">
                                                    {['left', 'center', 'right', 'justify'].map(align => (
                                                        <button
                                                            key={align}
                                                            onClick={() => applyTailwindStyle(/^text-(left|center|right|justify)/, `text-${align}`)}
                                                            className="py-1 text-[10px] rounded-lg capitalize font-medium text-slate-300 hover:text-white hover:bg-white/10"
                                                        >
                                                            {align}
                                                        </button>
                                                    ))}
                                                </div>
                                                <div className="grid grid-cols-4 gap-1 bg-white/[0.04] p-1 rounded-xl border border-white/10">
                                                    {[
                                                        { label: 'None', cls: 'normal-case' },
                                                        { label: 'UPPER', cls: 'uppercase' },
                                                        { label: 'lower', cls: 'lowercase' },
                                                        { label: 'Capital', cls: 'capitalize' }
                                                    ].map(tr => (
                                                        <button
                                                            key={tr.label}
                                                            onClick={() => applyTailwindStyle(/^(normal-case|uppercase|lowercase|capitalize)/, tr.cls)}
                                                            className="py-1 text-[10px] rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
                                                        >
                                                            {tr.label}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* 3. APPEARANCE & DESIGN CONTROLS */}
                                    {activeInspectorTab === 'appearance' && (
                                        <div className="space-y-4 text-xs">
                                            {/* Background Color & Gradients */}
                                            <div>
                                                <div className="flex items-center justify-between mb-1.5">
                                                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Background Color</label>
                                                    <input
                                                        type="color"
                                                        value={selectedElement.styles?.backgroundColor?.startsWith('#') ? selectedElement.styles.backgroundColor : '#111827'}
                                                        onChange={e => applyDirectStyle('backgroundColor', e.target.value)}
                                                        className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent"
                                                        title="Choose custom background"
                                                    />
                                                </div>
                                                <div className="flex items-center gap-1.5 flex-wrap mb-2">
                                                    {[
                                                        { label: 'Transparent', color: 'transparent', cls: 'border border-dashed border-white/30' },
                                                        { label: 'Obsidian', color: '#090b14', cls: 'bg-[#090b14] border border-white/20' },
                                                        { label: 'Navy', color: '#0f172a', cls: 'bg-[#0f172a]' },
                                                        { label: 'Indigo', color: '#4f46e5', cls: 'bg-indigo-600' },
                                                        { label: 'Cyan', color: '#06b6d4', cls: 'bg-cyan-500' },
                                                        { label: 'Emerald', color: '#059669', cls: 'bg-emerald-600' },
                                                        { label: 'Rose', color: '#e11d48', cls: 'bg-rose-600' },
                                                        { label: 'Amber', color: '#d97706', cls: 'bg-amber-600' }
                                                    ].map(b => (
                                                        <button
                                                            key={b.label}
                                                            onClick={() => applyDirectStyle('backgroundColor', b.color)}
                                                            title={b.label}
                                                            className={`w-6 h-6 rounded-lg ${b.cls || ''} hover:scale-110 active:scale-95 transition-all shadow-sm`}
                                                            style={b.color.startsWith('#') ? { backgroundColor: b.color } : {}}
                                                        />
                                                    ))}
                                                </div>
                                                <label className="text-[9px] font-mono text-slate-500 mb-1 block">Gradient Presets</label>
                                                <div className="grid grid-cols-2 gap-1.5">
                                                    {[
                                                        { label: 'Cyan → Indigo', cls: 'bg-gradient-to-r from-cyan-500 to-indigo-600' },
                                                        { label: 'Indigo → Pink', cls: 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500' },
                                                        { label: 'Emerald → Cyan', cls: 'bg-gradient-to-r from-emerald-500 to-teal-600' },
                                                        { label: 'Amber → Rose', cls: 'bg-gradient-to-r from-amber-500 to-rose-600' }
                                                    ].map(g => (
                                                        <button
                                                            key={g.label}
                                                            onClick={() => applyTailwindStyle(/^(bg-|from-|to-|via-)/, g.cls)}
                                                            className={`py-1.5 px-2 rounded-lg ${g.cls} text-[10px] font-semibold text-white truncate shadow-sm`}
                                                        >
                                                            {g.label}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Opacity */}
                                            <div>
                                                <div className="flex items-center justify-between mb-1.5">
                                                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Opacity</label>
                                                    <span className="text-[10px] font-mono text-indigo-300">
                                                        {Math.round((parseFloat(selectedElement.styles?.opacity) || 1) * 100)}%
                                                    </span>
                                                </div>
                                                <input
                                                    type="range"
                                                    min="0"
                                                    max="100"
                                                    value={Math.round((parseFloat(selectedElement.styles?.opacity) || 1) * 100)}
                                                    onChange={e => applyDirectStyle('opacity', (parseInt(e.target.value) / 100).toString())}
                                                    className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                                                />
                                            </div>

                                            {/* Border & Corner Radius */}
                                            <div>
                                                <div className="flex items-center justify-between mb-1.5">
                                                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Border Width & Color</label>
                                                    <input
                                                        type="color"
                                                        value="#38bdf8"
                                                        onChange={e => applyDirectStyle('borderColor', e.target.value)}
                                                        className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent"
                                                        title="Border Color"
                                                    />
                                                </div>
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

                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">Corner Radius</label>
                                                <div className="grid grid-cols-4 gap-1 bg-white/[0.03] p-1 rounded-xl border border-white/10">
                                                    {[
                                                        { label: 'Sharp', val: '0px' },
                                                        { label: 'SM', val: '8px' },
                                                        { label: 'LG', val: '16px' },
                                                        { label: 'Pill', val: '9999px' }
                                                    ].map(r => (
                                                        <button
                                                            key={r.label}
                                                            onClick={() => applyDirectStyle('borderRadius', r.val)}
                                                            className="py-1 text-[10px] rounded-lg text-slate-300 hover:text-white hover:bg-white/10 font-mono"
                                                        >
                                                            {r.label}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Shadows & Glows */}
                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">Shadow & Glow</label>
                                                <div className="grid grid-cols-2 gap-1.5 mb-2">
                                                    {[
                                                        { label: 'None', cls: 'shadow-none' },
                                                        { label: 'Elevated 2XL', cls: 'shadow-2xl' },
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

                                                <button
                                                    onClick={() => applyTailwindStyle(/^(backdrop-blur|bg-|border)/, 'backdrop-blur-md bg-white/10 border border-white/20 shadow-xl')}
                                                    className="w-full py-1.5 rounded-xl bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 text-indigo-200 text-[10px] font-semibold hover:from-indigo-500/30 hover:to-purple-500/30 transition-all flex items-center justify-center gap-1.5"
                                                >
                                                    <Sparkles className="w-3 h-3 text-cyan-400" />
                                                    <span>Apply Glassmorphism Card Style</span>
                                                </button>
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
                                                    Object Fit & Aspect Ratio
                                                </label>
                                                <div className="grid grid-cols-2 gap-2 mb-2">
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
                                                <div className="grid grid-cols-4 gap-1">
                                                    {[
                                                        { label: 'Auto', cls: 'aspect-auto' },
                                                        { label: '1:1', cls: 'aspect-square' },
                                                        { label: '16:9', cls: 'aspect-video' },
                                                        { label: '4:5', cls: 'aspect-[4/5]' }
                                                    ].map(ar => (
                                                        <button
                                                            key={ar.label}
                                                            onClick={() => applyTailwindStyle(/^aspect-/, ar.cls)}
                                                            className="py-1 rounded-lg bg-white/[0.04] hover:bg-white/10 border border-white/10 text-[10px] font-mono text-slate-300"
                                                        >
                                                            {ar.label}
                                                        </button>
                                                    ))}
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
                                                    Quick Page Anchors
                                                </label>
                                                <div className="grid grid-cols-3 gap-1.5">
                                                    {['#features', '#pricing', '#about', '#contact', '#testimonials', '#hero'].map(a => (
                                                        <button
                                                            key={a}
                                                            onClick={() => updateSelectedElementAttribute('href', a)}
                                                            className="py-1 rounded-lg bg-white/[0.04] hover:bg-white/10 border border-white/10 text-[10px] font-mono text-cyan-300 truncate"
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

                                    {/* GitHub OAuth Connect Section */}
                                    {!githubConnected ? (
                                        <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 flex flex-col items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                                                <GithubIcon className="w-5 h-5 text-white" />
                                            </div>
                                            <div className="text-center">
                                                <p className="text-xs font-semibold text-white">Connect GitHub Account</p>
                                                <p className="text-[10px] text-slate-400 mt-0.5">One-time OAuth login — no token needed</p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={handleGithubConnect}
                                                disabled={githubConnecting}
                                                className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-slate-700 to-slate-600 hover:from-slate-600 hover:to-slate-500 disabled:opacity-50 transition-all border border-white/10 shadow"
                                            >
                                                {githubConnecting ? (
                                                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                ) : (
                                                    <GithubIcon className="w-3.5 h-3.5" />
                                                )}
                                                <span>{githubConnecting ? 'Connecting...' : 'Connect with GitHub'}</span>
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                                <span className="text-xs font-semibold text-emerald-300">Connected as</span>
                                                <span className="text-xs font-mono text-white">@{githubOAuthUsername}</span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={handleGithubDisconnect}
                                                className="text-[10px] text-slate-400 hover:text-red-400 transition-colors"
                                            >
                                                Disconnect
                                            </button>
                                        </div>
                                    )}

                                    {/* Repo fields — only shown when connected */}
                                    {githubConnected && (<>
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
                                                className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs outline-none focus:border-indigo-500"
                                            />
                                        </div>
                                    </>)}

                                    {githubPushResult && (
                                        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 space-y-1">
                                            <p className="font-semibold">✓ Push successful!</p>
                                            <p className="text-[10px] text-slate-400 font-mono mt-0.5">SHA: {githubPushResult.commitSha?.slice(0, 7)}</p>
                                            <a
                                                href={githubPushResult.repoUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1 text-indigo-400 hover:underline text-[10px]"
                                            >
                                                <span>View on GitHub</span>
                                                <ExternalLink className="w-2.5 h-2.5" />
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
                                            disabled={githubPushing || !githubConnected || !githubRepoName.trim()}
                                            className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-500 to-indigo-600 hover:opacity-95 disabled:opacity-40 transition-all shadow-lg shadow-purple-500/20"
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
                                            <label className="text-xs font-semibold text-slate-300 mb-1 block">Branch (Optional)</label>
                                            <input
                                                type="text"
                                                value={githubBranch}
                                                onChange={e => setGithubBranch(e.target.value)}
                                                placeholder="main"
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

            {/* Save Review & Confirmation Modal */}
            <SaveReviewModal
                isOpen={showSaveReviewModal}
                onClose={() => setShowSaveReviewModal(false)}
                modifiedFiles={modifiedFilesList}
                onConfirmSave={handleConfirmSave}
                onDiscardChanges={handleDiscardChanges}
                isSaving={saving}
            />
        </div>
    );
}
