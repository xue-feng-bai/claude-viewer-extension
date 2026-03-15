// popup.js - 弹出窗口逻辑

// 全局变量保存目录句柄
let dirHandle = null;

document.addEventListener('DOMContentLoaded', async () => {
  const selectDirBtn = document.getElementById('selectDirBtn');
  const statusDiv = document.getElementById('status');
  const sessionListDiv = document.getElementById('sessionList');
  const sessionListView = document.getElementById('sessionListView');
  const messageView = document.getElementById('messageView');
  const backBtn = document.getElementById('backBtn');
  const sessionTitle = document.getElementById('sessionTitle');
  const messageListDiv = document.getElementById('messageList');

  // 绑定选择目录按钮事件
  selectDirBtn.addEventListener('click', async () => {
    try {
      statusDiv.textContent = '正在选择目录...';
      statusDiv.className = '';

      // 直接在 popup 中调用 showDirectoryPicker（需要用户手势）
      try {
        dirHandle = await window.showDirectoryPicker({
          mode: 'read',
          startIn: 'documents'
        });
      } catch (err) {
        if (err.name === 'AbortError') {
          statusDiv.textContent = '用户取消了选择';
          statusDiv.className = '';
          return;
        }
        throw err;
      }

      statusDiv.textContent = '目录选择成功！正在加载会话...';
      statusDiv.className = 'success';

      try {
        await loadSessions();
      } catch (error) {
        console.error('加载会话失败:', error);
        statusDiv.textContent = '加载会话失败: ' + error.message;
        statusDiv.className = 'error';
      }
    } catch (error) {
      console.error('选择目录失败:', error);
      statusDiv.textContent = '错误: ' + error.message;
      statusDiv.className = 'error';
    }
  });

  // 绑定返回按钮事件
  backBtn.addEventListener('click', () => {
    const sessionListView = document.getElementById('sessionListView');
    const messageView = document.getElementById('messageView');
    sessionListView.style.display = 'block';
    messageView.style.display = 'none';
  });
});

// 加载并显示会话消息（全局函数）
async function loadSessionMessages(sessionName) {
  try {
    const statusDiv = document.getElementById('status');
    const sessionTitle = document.getElementById('sessionTitle');
    const messageListDiv = document.getElementById('messageList');
    const sessionListView = document.getElementById('sessionListView');
    const messageView = document.getElementById('messageView');

    statusDiv.textContent = '正在加载消息...';
    statusDiv.className = '';

    if (!dirHandle) {
      throw new Error('未选择目录');
    }

    // 在 popup 中直接读取文件
    const messages = await readSessionFromFile(sessionName);

    // 更新标题
    sessionTitle.textContent = sessionName;

    // 显示消息
    messageListDiv.innerHTML = '';

    if (messages.length === 0) {
      messageListDiv.innerHTML = '<div class="empty-state">该会话暂无消息</div>';
    } else {
      messages.forEach(msg => {
        const messageItem = document.createElement('div');
        messageItem.className = 'message-item';

        const roleDiv = document.createElement('div');
        roleDiv.className = `message-role ${msg.role}`;
        roleDiv.textContent = msg.role === 'user' ? '用户' : '助手';

        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        contentDiv.textContent = msg.content;

        const timestampDiv = document.createElement('div');
        timestampDiv.className = 'message-timestamp';
        const date = new Date(msg.timestamp);
        timestampDiv.textContent = date.toLocaleString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false
        });

        messageItem.appendChild(roleDiv);
        messageItem.appendChild(contentDiv);
        messageItem.appendChild(timestampDiv);

        messageListDiv.appendChild(messageItem);
      });
    }

    // 切换到消息视图
    sessionListView.style.display = 'none';
    messageView.style.display = 'block';

    statusDiv.textContent = '';
  } catch (error) {
    console.error('加载消息失败:', error);
    const statusDiv = document.getElementById('status');
    statusDiv.textContent = '加载消息失败: ' + error.message;
    statusDiv.className = 'error';
  }
}

// 列出所有会话（在 popup 中直接执行）
async function listSessions() {
  if (!dirHandle) {
    throw new Error('未选择目录');
  }

  const sessions = [];

  try {
    // 策略 1: 扫描新格式目录
    try {
      const projectsDir = await dirHandle.getDirectoryHandle('projects');
      const userDir = await projectsDir.getDirectoryHandle('-Users-feng');

      for await (const [name, entry] of userDir.entries()) {
        if (entry.kind === 'file' && name.endsWith('.jsonl')) {
          const file = await entry.getFile();
          const messageCount = await countMessagesInFile(entry);
          sessions.push({
            name: name.replace('.jsonl', ''),
            size: file.size,
            modified: file.lastModified,
            messageCount: messageCount
          });
        }
      }
      console.log(`策略 1: 找到 ${sessions.length} 个会话`);
    } catch (e) {
      console.log('策略 1 失败');
    }

    // 策略 2: 扫描旧格式目录
    try {
      const transcriptsDir = await dirHandle.getDirectoryHandle('transcripts');

      for await (const [name, entry] of transcriptsDir.entries()) {
        if (entry.kind === 'file' && name.endsWith('.jsonl')) {
          const file = await entry.getFile();
          const messageCount = await countMessagesInFile(entry);
          sessions.push({
            name: name.replace('.jsonl', ''),
            size: file.size,
            modified: file.lastModified,
            messageCount: messageCount
          });
        }
      }
      console.log(`策略 2: 找到 ${sessions.length} 个会话`);
    } catch (e) {
      console.log('策略 2 失败');
    }

    // 策略 3: 直接扫描当前目录
    if (sessions.length === 0) {
      console.log('尝试策略 3: 直接扫描当前目录');

      for await (const [name, entry] of dirHandle.entries()) {
        if (entry.kind === 'file' && name.endsWith('.jsonl')) {
          const file = await entry.getFile();
          const messageCount = await countMessagesInFile(entry);
          sessions.push({
            name: name.replace('.jsonl', ''),
            size: file.size,
            modified: file.lastModified,
            messageCount: messageCount
          });
        }
      }
      console.log(`策略 3: 找到 ${sessions.length} 个会话`);
    }

    // 按修改时间排序
    sessions.sort((a, b) => b.modified - a.modified);

    return sessions;
  } catch (error) {
    console.error('列出会话失败:', error);
    throw error;
  }
}

// 读取会话消息（在 popup 中直接执行）
async function readSessionFromFile(sessionName) {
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
        // 尝试直接在当前目录查找
        fileHandle = await dirHandle.getFileHandle(`${sessionName}.jsonl`);
      }
    }

    const file = await fileHandle.getFile();
    const text = await file.text();
    const lines = text.split('\n');
    const messages = [];

    for (const line of lines) {
      if (!line.trim()) continue;

      try {
        const data = JSON.parse(line);

        // 提取消息（简化版）
        let role, content, timestamp;

        if (data.message && typeof data.message === 'object') {
          // 新格式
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
        } else if (data.content) {
          // 旧格式
          role = data.type || 'unknown';
          content = data.content || '';

          if (data.timestamp) {
            timestamp = new Date(data.timestamp).getTime();
          }
        }

        // 默认时间戳
        if (!timestamp) {
          timestamp = Date.now();
        }

        // 只添加有效消息
        if ((role === 'user' || role === 'assistant') && content) {
          messages.push({ role, content, timestamp });
        }
      } catch (e) {
        // 跳过无效的 JSON 行
      }
    }

    return messages;
  } catch (error) {
    console.error('读取会话失败:', error);
    throw error;
  }
}

// 快速统计文件中的消息数量
async function countMessagesInFile(fileHandle) {
  try {
    const file = await fileHandle.getFile();

    // 先检查文件大小，如果为空直接返回0
    if (file.size === 0) {
      return 0;
    }

    const text = await file.text();
    const lines = text.split('\n');
    let count = 0;

    for (const line of lines) {
      if (!line.trim()) continue;

      try {
        const data = JSON.parse(line);

        // 跳过非消息类型
        if (data.type === 'file-history-snapshot') {
          continue;
        }

        // 检查是否是有效消息
        let role = data.message?.role || data.type;

        if ((role === 'user' || role === 'assistant') &&
            (data.message?.content || data.content)) {
          count++;
        }
      } catch (e) {
        // 跳过无效行
      }
    }

    return count;
  } catch (error) {
    console.error('统计消息失败:', error);
    return 0;
  }
}

// 检查目录权限
async function checkDirectoryPermission() {
  // 不再需要检查权限，直接让用户选择目录
  return false;
}

// 加载会话列表
async function loadSessions() {
  try {
    const sessions = await listSessions();

    const sessionListDiv = document.getElementById('sessionList');
    const statusDiv = document.getElementById('status');

    if (sessions.length > 0) {
      statusDiv.textContent = `找到 ${sessions.length} 个会话`;
      statusDiv.className = 'success';

      sessionListDiv.innerHTML = '';
      sessions.forEach(session => {
        const item = document.createElement('div');
        item.className = 'session-item';

        const nameDiv = document.createElement('div');
        nameDiv.className = 'session-name';
        nameDiv.textContent = session.name;

        const infoDiv = document.createElement('div');
        infoDiv.className = 'session-info';

        // 格式化文件大小
        const sizeKB = (session.size / 1024).toFixed(1);
        const date = new Date(session.modified);
        const dateStr = date.toLocaleString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false
        });
        infoDiv.textContent = `${session.messageCount} 条消息 · ${dateStr} · ${sizeKB} KB`;

        item.appendChild(nameDiv);
        item.appendChild(infoDiv);

        // 添加点击事件
        item.addEventListener('click', async () => {
          await loadSessionMessages(session.name);
        });

        sessionListDiv.appendChild(item);
      });
    } else {
      sessionListDiv.innerHTML = '<div class="empty-state">未找到会话文件</div>';
      statusDiv.textContent = '未找到会话文件';
      statusDiv.className = 'error';
    }
  } catch (error) {
    console.error('加载会话失败:', error);
    const statusDiv = document.getElementById('status');
    statusDiv.textContent = '加载会话失败: ' + error.message;
    statusDiv.className = 'error';
    throw error;
  }
}


