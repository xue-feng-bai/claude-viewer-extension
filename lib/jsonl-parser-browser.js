/**
 * JSONL 解析器 - 浏览器版本
 *
 * 功能：
 * - 解析 Claude Code 的 JSONL 格式聊天记录
 * - 提取用户和助手的消息
 * - 支持完整解析和流式解析
 * - 处理多种内容格式（字符串、数组）
 * - 跳过非消息类型（如文件快照）
 *
 * 与 Node.js 版本的差异：
 * - 使用 File API 代替 fs 和 readline
 * - 接受 FileHandle 或 File 对象作为输入
 */

// 立即执行函数，将所有函数导出到全局对象（用于 Service Worker）
(function() {
  'use strict';

/**
 * 检测数据格式类型（支持新旧格式）
 * @param {Object} data - JSONL 行的解析数据
 * @returns {string} 'new' | 'old' | 'unknown'
 */
function detectFormat(data) {
  // 新格式：有 message 对象
  if (data.message && typeof data.message === 'object') {
    return 'new';
  }

  // 旧格式：直接有 content 字段
  if (data.content && typeof data.content !== 'undefined') {
    return 'old';
  }

  return 'unknown';
}

/**
 * 从数据行中提取单条消息（支持新旧格式）
 * @param {Object} data - JSONL 行的解析数据
 * @returns {Object|null} 消息对象或 null
 */
function extractMessage(data) {
  // 跳过非消息类型（如文件快照）
  if (data.type === 'file-history-snapshot') {
    return null;
  }

  const format = detectFormat(data);
  let role, content, timestamp;

  if (format === 'new') {
    // 新格式处理
    role = data.message?.role || data.type || 'unknown';

    const msgContent = data.message?.content;

    if (Array.isArray(msgContent)) {
      content = msgContent
        .map(item => {
          if (typeof item === 'string') return item;
          if (item.type === 'text') return item.text;
          if (item.type === 'thinking') return item.thinking;
          return '';
        })
        .filter(text => text)
        .join('\n');
    } else if (typeof msgContent === 'string') {
      content = msgContent;
    } else {
      content = '';
    }

    if (data.timestamp) {
      timestamp = new Date(data.timestamp).getTime();
    }

  } else if (format === 'old') {
    // 旧格式处理
    role = data.type || 'unknown';
    content = data.content || '';

    if (data.timestamp) {
      timestamp = new Date(data.timestamp).getTime();
    }

  } else {
    // 未知格式，尝试兼容处理
    // 提取 role：优先使用顶层 type，其次使用 message.role
    role = data.type || 'unknown';
    if (data.message && data.message.role) {
      role = data.message.role;
    }

    // 提取 content：从 message.content 中获取
    if (data.message && data.message.content) {
      const msgContent = data.message.content;

      // 如果 content 是数组，提取文本内容
      if (Array.isArray(msgContent)) {
        content = msgContent
          .map(item => {
            if (typeof item === 'string') return item;
            if (item.type === 'text') return item.text;
            if (item.type === 'thinking') return item.thinking;
            return '';
          })
          .filter(text => text)
          .join('\n');
      } else if (typeof msgContent === 'string') {
        content = msgContent;
      }
    } else if (data.content) {
      content = data.content;
    }

    // 解析 timestamp
    if (data.timestamp) {
      timestamp = new Date(data.timestamp).getTime();
    }
  }

  // 默认时间戳
  if (!timestamp) {
    timestamp = Date.now();
  }

  return {
    role,
    content,
    timestamp,
  };
}

/**
 * 验证消息是否有效
 * @param {Object} msg - 消息对象
 * @returns {boolean} 是否有效
 */
function isValidMessage(msg) {
  return (
    msg &&
    (msg.role === 'user' || msg.role === 'assistant') &&
    msg.content &&
    msg.content.length > 0
  );
}

/**
 * 完整解析 JSONL 文件（浏览器版本）
 * @param {File|FileHandle} file - File 对象或 FileHandle
 * @returns {Promise<Array>} 消息数组
 */
async function parseJsonlFile(file) {
  const messages = [];

  // 如果是 FileHandle，先获取 File 对象
  const fileObj = file instanceof File ? file : await file.getFile();

  // 读取文件内容
  const text = await fileObj.text();

  // 按行分割
  const lines = text.split('\n');

  for (const line of lines) {
    if (!line.trim()) continue;

    try {
      const data = JSON.parse(line);
      const msg = extractMessage(data);

      if (msg && isValidMessage(msg)) {
        messages.push(msg);
      }
    } catch (e) {
      // 跳过无效的 JSON 行
    }
  }

  return messages;
}

/**
 * 快速获取文件预览（只读取前几行）
 * @param {File|FileHandle} file - File 对象或 FileHandle
 * @param {number} lines - 读取的行数
 * @returns {Promise<Object>} 预览信息
 */
async function getFilePreview(file, lines = 10) {
  let lineCount = 0;
  let messageCount = 0;
  let firstUserMessage = '';

  // 如果是 FileHandle，先获取 File 对象
  const fileObj = file instanceof File ? file : await file.getFile();

  // 读取文件内容
  const text = await fileObj.text();

  // 按行分割
  const textLines = text.split('\n');

  for (const line of textLines) {
    if (!line.trim()) continue;
    lineCount++;

    try {
      const data = JSON.parse(line);
      const msg = extractMessage(data);

      if (msg && isValidMessage(msg)) {
        messageCount++;

        // 保存第一条用户消息作为预览
        if (!firstUserMessage && msg.role === 'user') {
          firstUserMessage = msg.content.substring(0, 100);
        }
      }

      // 只读取指定的行数
      if (lineCount >= lines) {
        break;
      }
    } catch (e) {
      // 跳过无效行
    }
  }

  return {
    messageCount,
    preview: firstUserMessage,
  };
}

/**
 * 统计文件中的消息数量
 * @param {File|FileHandle} file - File 对象或 FileHandle
 * @returns {Promise<number>} 消息数量
 */
async function countMessages(file) {
  let count = 0;

  // 如果是 FileHandle，先获取 File 对象
  const fileObj = file instanceof File ? file : await file.getFile();

  // 读取文件内容
  const text = await fileObj.text();

  // 按行分割
  const lines = text.split('\n');

  for (const line of lines) {
    if (!line.trim()) continue;

    try {
      const data = JSON.parse(line);
      const msg = extractMessage(data);

      if (msg && isValidMessage(msg)) {
        count++;
      }
    } catch (e) {
      // 跳过无效行
    }
  }

  return count;
}

// 导出到全局对象（Service Worker 和传统脚本加载）
const JsonlParser = {
  parseJsonlFile,
  extractMessage,
  isValidMessage,
  getFilePreview,
  countMessages,
  detectFormat,
};

// 如果在浏览器环境中，也导出到 window
if (typeof window !== 'undefined') {
  window.JsonlParser = JsonlParser;
}

// 如果在 Service Worker 环境中，导出到全局 self
if (typeof self !== 'undefined') {
  self.JsonlParser = JsonlParser;
}

})();  // 结束立即执行函数
