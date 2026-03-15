/**
 * 消息过滤器 - 消息筛选和搜索
 *
 * 功能：
 * - 关键词搜索
 * - 正则表达式搜索
 * - 日期范围过滤
 * - 角色过滤
 * - 组合过滤器
 */

/**
 * 关键词过滤
 * @param {Array} messages - 消息数组
 * @param {string} keyword - 关键词
 * @param {boolean} [caseSensitive=false] - 是否区分大小写
 * @returns {Array} 过滤后的消息数组
 */
function filterByKeyword(messages, keyword, caseSensitive = false) {
  if (!keyword) {
    return messages;
  }

  const searchKeyword = caseSensitive ? keyword : keyword.toLowerCase();

  return messages.filter(msg => {
    const content = caseSensitive ? msg.content : msg.content.toLowerCase();
    return content.includes(searchKeyword);
  });
}

/**
 * 正则表达式过滤
 * @param {Array} messages - 消息数组
 * @param {string|RegExp} pattern - 正则表达式模式或字符串
 * @param {string} [flags=''] - 正则标志（如 'i', 'g', 'm'）
 * @returns {Array} 过滤后的消息数组
 */
function filterByRegex(messages, pattern, flags = '') {
  if (!pattern) {
    return messages;
  }

  try {
    const regex = typeof pattern === 'string'
      ? new RegExp(pattern, flags)
      : pattern;

    return messages.filter(msg => regex.test(msg.content));
  } catch (error) {
    // 无效的正则表达式，返回原数组
    console.warn('Invalid regex pattern:', error.message);
    return messages;
  }
}

/**
 * 日期范围过滤
 * @param {Array} messages - 消息数组
 * @param {number|Date} start - 开始时间
 * @param {number|Date} end - 结束时间
 * @returns {Array} 过滤后的消息数组
 */
function filterByDateRange(messages, start, end) {
  const startTime = start instanceof Date ? start.getTime() : start;
  const endTime = end instanceof Date ? end.getTime() : end;

  return messages.filter(msg => {
    const msgTime = msg.timestamp;

    // 检查开始时间
    if (startTime && msgTime < startTime) {
      return false;
    }

    // 检查结束时间
    if (endTime && msgTime > endTime) {
      return false;
    }

    return true;
  });
}

/**
 * 角色过滤
 * @param {Array} messages - 消息数组
 * @param {string|Array<string>} roles - 角色或角色数组
 * @returns {Array} 过滤后的消息数组
 */
function filterByRole(messages, roles) {
  if (!roles) {
    return messages;
  }

  const roleSet = Array.isArray(roles) ? new Set(roles) : new Set([roles]);

  return messages.filter(msg => roleSet.has(msg.role));
}

/**
 * 内容长度过滤
 * @param {Array} messages - 消息数组
 * @param {Object} options - 选项
 * @param {number} [options.min] - 最小长度
 * @param {number} [options.max] - 最大长度
 * @returns {Array} 过滤后的消息数组
 */
function filterByLength(messages, options = {}) {
  const { min, max } = options;

  return messages.filter(msg => {
    const length = msg.content.length;

    if (min !== undefined && length < min) {
      return false;
    }

    if (max !== undefined && length > max) {
      return false;
    }

    return true;
  });
}

/**
 * 检查消息是否包含代码块
 * @param {Array} messages - 消息数组
 * @param {boolean} [hasCode=true] - 是否包含代码
 * @returns {Array} 过滤后的消息数组
 */
function filterByCodeBlock(messages, hasCode = true) {
  return messages.filter(msg => {
    const containsCode = msg.content.includes('```');
    return hasCode ? containsCode : !containsCode;
  });
}

/**
 * 高级搜索 - 组合多个过滤条件
 * @param {Array} messages - 消息数组
 * @param {Object} options - 搜索选项
 * @param {string} [options.keyword] - 关键词
 * @param {string|RegExp} [options.regex] - 正则表达式
 * @param {number|Date} [options.startDate] - 开始日期
 * @param {number|Date} [options.endDate] - 结束日期
 * @param {string|Array<string>} [options.role] - 角色
 * @param {number} [options.minLength] - 最小长度
 * @param {number} [options.maxLength] - 最大长度
 * @param {boolean} [options.hasCode] - 是否包含代码
 * @param {boolean} [options.caseSensitive=false] - 关键词是否区分大小写
 * @returns {Array} 过滤后的消息数组
 */
function advancedSearch(messages, options = {}) {
  let filtered = [...messages];

  // 应用关键词过滤
  if (options.keyword) {
    filtered = filterByKeyword(filtered, options.keyword, options.caseSensitive);
  }

  // 应用正则过滤
  if (options.regex) {
    filtered = filterByRegex(filtered, options.regex);
  }

  // 应用日期范围过滤
  if (options.startDate || options.endDate) {
    filtered = filterByDateRange(filtered, options.startDate, options.endDate);
  }

  // 应用角色过滤
  if (options.role) {
    filtered = filterByRole(filtered, options.role);
  }

  // 应用长度过滤
  if (options.minLength !== undefined || options.maxLength !== undefined) {
    filtered = filterByLength(filtered, {
      min: options.minLength,
      max: options.maxLength,
    });
  }

  // 应用代码块过滤
  if (options.hasCode !== undefined) {
    filtered = filterByCodeBlock(filtered, options.hasCode);
  }

  return filtered;
}

/**
 * 组合多个过滤器
 * @param {Array<Function>} filters - 过滤器函数数组
 * @returns {Function} 组合后的过滤器函数
 */
function combineFilters(filters) {
  return function(messages) {
    return filters.reduce((filtered, filter) => filter(filtered), messages);
  };
}

/**
 * 创建自定义过滤器
 * @param {Function} predicate - 谓词函数，接收消息返回布尔值
 * @returns {Function} 过滤器函数
 */
function createFilter(predicate) {
  return function(messages) {
    return messages.filter(msg => {
      try {
        return predicate(msg);
      } catch (error) {
        console.warn('Filter error:', error.message);
        return false;
      }
    });
  };
}

/**
 * 搜索结果高亮
 * @param {string} content - 消息内容
 * @param {string} keyword - 关键词
 * @param {string} [highlightClass='highlight'] - 高亮 CSS 类名
 * @returns {string} 带高亮标记的 HTML
 */
function highlightKeyword(content, keyword, highlightClass = 'highlight') {
  if (!keyword) {
    return content;
  }

  // 转义 HTML 特殊字符
  const escapeHtml = (text) => {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  };

  const escapedContent = escapeHtml(content);
  const escapedKeyword = escapeHtml(keyword);

  // 创建不区分大小写的正则
  const regex = new RegExp(
    `(${escapedKeyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`,
    'gi'
  );

  return escapedContent.replace(regex, `<span class="${highlightClass}">$1</span>`);
}

/**
 * 分页处理
 * @param {Array} messages - 消息数组
 * @param {number} page - 页码（从 1 开始）
 * @param {number} pageSize - 每页大小
 * @returns {Object} 分页结果
 */
function paginate(messages, page = 1, pageSize = 50) {
  const total = messages.length;
  const totalPages = Math.ceil(total / pageSize);
  const currentPage = Math.max(1, Math.min(page, totalPages));

  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;

  return {
    data: messages.slice(startIndex, endIndex),
    pagination: {
      page: currentPage,
      pageSize,
      total,
      totalPages,
      hasNext: currentPage < totalPages,
      hasPrev: currentPage > 1,
    },
  };
}

// ES6 模块导出（浏览器版本）
export {
  filterByKeyword,
  filterByRegex,
  filterByDateRange,
  filterByRole,
  filterByLength,
  filterByCodeBlock,
  advancedSearch,
  combineFilters,
  createFilter,
  highlightKeyword,
  paginate,
};

// 如果使用传统的 script 标签加载，也可以导出到全局
if (typeof window !== 'undefined') {
  window.MessageFilter = {
    filterByKeyword,
    filterByRegex,
    filterByDateRange,
    filterByRole,
    filterByLength,
    filterByCodeBlock,
    advancedSearch,
    combineFilters,
    createFilter,
    highlightKeyword,
    paginate,
  };
}
