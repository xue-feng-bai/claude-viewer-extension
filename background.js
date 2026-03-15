// background.js - Service Worker

// 导入 jsonl-parser 模块
importScripts('./lib/jsonl-parser-browser.js');

let dirHandle = null;

// 扩展安装时恢复权限
chrome.runtime.onInstalled.addListener(async () => {
  console.log('扩展已安装');
  await restorePermission();
});

// 扩展启动时恢复权限
chrome.runtime.onStartup.addListener(async () => {
  console.log('扩展已启动');
  await restorePermission();
});

// 监听来自 popup 的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('收到消息:', request.action);

  (async () => {
    try {
      switch (request.action) {
        case 'ping':
          // 简单的 ping 消息，用于激活 Service Worker
          sendResponse({ pong: true });
          break;

        case 'saveDirectory':
          const saved = await saveDirectory(request.dirHandle);
          sendResponse({ success: saved });
          break;

        case 'checkPermission':
          const hasPermission = await checkPermission();
          sendResponse({ hasPermission });
          break;

        case 'listSessions':
          const sessions = await listSessions();
          sendResponse({ sessions });
          break;

        case 'readSession':
          const messages = await readSession(request.sessionName, request.format);
          sendResponse({ messages });
          break;

        default:
          sendResponse({ error: '未知操作' });
      }
    } catch (error) {
      console.error('处理消息失败:', error);
      sendResponse({ error: error.message });
    }
  })();

  return true; // 异步响应
});

// 保存目录句柄
async function saveDirectory(handle) {
  try {
    dirHandle = handle;

    // FileHandle 无法被序列化存储，只在内存中保存
    // Service Worker 运行期间有效

    console.log('目录句柄已在内存中保存');
    return true;
  } catch (error) {
    console.error('保存目录失败:', error);
    return false;
  }
}

// 恢复权限
async function restorePermission() {
  // FileHandle 无法持久化，每次 Service Worker 启动都需要重新选择
  // 暂时返回 false，让用户重新选择目录
  console.log('Service Worker 已启动，需要重新选择目录');
  return false;
}

// 检查权限
async function checkPermission() {
  return dirHandle !== null;
}

// 列出所有会话
async function listSessions() {
  console.log('开始列出会话...');

  if (!dirHandle) {
    console.error('dirHandle 为 null，无法列出会话');
    throw new Error('未选择目录，请先选择目录');
  }

  const sessions = [];

  try {
    // 策略 1: 检查是否选择了 .claude 根目录（有 projects 子目录）
    console.log('尝试策略 1: 扫描新格式目录 (projects/-Users-feng/)');
    try {
      const projectsDir = await dirHandle.getDirectoryHandle('projects');
      const userDir = await projectsDir.getDirectoryHandle('-Users-feng');

      let count = 0;
      for await (const [name, entry] of userDir.entries()) {
        if (entry.kind === 'file' && name.endsWith('.jsonl')) {
          const file = await entry.getFile();
          sessions.push({
            name: name.replace('.jsonl', ''),
            size: file.size,
            modified: file.lastModified,
            messageCount: 0
          });
          count++;
        }
      }

      console.log(`策略 1 成功: 找到 ${count} 个会话`);
    } catch (e) {
      console.log('策略 1 失败: 不是 .claude 根目录或找不到 projects 目录');
    }

    // 策略 2: 检查是否有 transcripts 子目录（旧格式）
    console.log('尝试策略 2: 扫描旧格式目录 (transcripts/)');
    try {
      const transcriptsDir = await dirHandle.getDirectoryHandle('transcripts');

      let count = 0;
      for await (const [name, entry] of transcriptsDir.entries()) {
        if (entry.kind === 'file' && name.endsWith('.jsonl')) {
          const file = await entry.getFile();
          sessions.push({
            name: name.replace('.jsonl', ''),
            size: file.size,
            modified: file.lastModified,
            messageCount: 0
          });
          count++;
        }
      }

      console.log(`策略 2 成功: 找到 ${count} 个会话，总数: ${sessions.length}`);
    } catch (e) {
      console.log('策略 2 失败: 没有 transcripts 目录');
    }

    // 策略 3: 如果上述都没找到，直接扫描当前目录
    if (sessions.length === 0) {
      console.log('尝试策略 3: 直接扫描当前目录');

      try {
        // 尝试使用 entries() 方法
        let count = 0;
        for await (const [name, entry] of dirHandle.entries()) {
          if (entry.kind === 'file' && name.endsWith('.jsonl')) {
            const file = await entry.getFile();
            sessions.push({
              name: name.replace('.jsonl', ''),
              size: file.size,
              modified: file.lastModified,
              messageCount: 0
            });
            count++;
          }
        }

        console.log(`策略 3 成功: 找到 ${count} 个会话`);
      } catch (e) {
        console.log('策略 3 失败:', e.message);
        // 如果 entries() 也不行，尝试其他方法
        console.log('当前目录可能为空或无访问权限');
      }
    }

    // 按修改时间排序
    sessions.sort((a, b) => b.modified - a.modified);

    console.log(`总共找到 ${sessions.length} 个会话`);
    return sessions;
  } catch (error) {
    console.error('列出会话失败:', error);
    throw error;
  }
}

// 读取会话消息
async function readSession(sessionName, format = 'new') {
  if (!dirHandle) {
    throw new Error('未选择目录');
  }

  try {
    let fileHandle;

    // 尝试在新格式目录中查找
    try {
      const projectsDir = await dirHandle.getDirectoryHandle('projects');
      const userDir = await projectsDir.getDirectoryHandle('-Users-feng');
      fileHandle = await userDir.getFileHandle(`${sessionName}.jsonl`);
    } catch (e) {
      // 新格式目录中未找到，尝试旧格式目录
      try {
        const transcriptsDir = await dirHandle.getDirectoryHandle('transcripts');
        fileHandle = await transcriptsDir.getFileHandle(`${sessionName}.jsonl`);
      } catch (e2) {
        throw new Error(`未找到会话文件: ${sessionName}`);
      }
    }

    // 使用 JsonlParser 解析文件
    const messages = await JsonlParser.parseJsonlFile(fileHandle);

    return messages;
  } catch (error) {
    console.error('读取会话失败:', error);
    throw error;
  }
}
