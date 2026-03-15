/**
 * 输入验证模块
 *
 * 功能：
 * - 会话 ID 验证
 * - 日期范围验证
 * - 关键词验证（防注入）
 * - 路径验证（防路径遍历）
 * - 自定义错误类
 */

// 简化的 ValidationError 类（浏览器版本）
class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

/**
 * 验证会话 ID 格式
 * @param {string} sessionId - 会话 ID
 * @returns {string} 验证通过的会话 ID
 * @throws {ValidationError} 验证失败
 */
function validateSessionId(sessionId) {
  if (!sessionId || typeof sessionId !== 'string') {
    throw new ValidationError('会话 ID 不能为空', 'sessionId');
  }

  // 去除首尾空格
  sessionId = sessionId.trim();

  if (sessionId.length === 0) {
    throw new ValidationError('会话 ID 不能为空', 'sessionId');
  }

  if (sessionId.length > 200) {
    throw new ValidationError('会话 ID 长度不能超过 200 字符', 'sessionId');
  }

  // 检查格式：UUID 或自定义格式
  const uuidPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
  const customPattern = /^[a-zA-Z0-9_-]+$/;

  if (!uuidPattern.test(sessionId) && !customPattern.test(sessionId)) {
    throw new ValidationError(
      `无效的会话 ID 格式: ${sessionId}`,
      'sessionId'
    );
  }

  return sessionId;
}

/**
 * 验证日期范围
 * @param {string|Date} start - 开始日期
 * @param {string|Date} end - 结束日期
 * @returns {{start: number|null, end: number|null}} 验证通过的时间戳
 * @throws {ValidationError} 验证失败
 */
function validateDateRange(start, end) {
  let startTime = null;
  let endTime = null;

  // 验证开始日期
  if (start) {
    const startDate = typeof start === 'string' ? new Date(start) : start;

    if (isNaN(startDate.getTime())) {
      throw new ValidationError('无效的起始日期格式', 'start');
    }

    startTime = startDate.getTime();

    // 检查日期是否合理（不能是未来时间）
    if (startTime > Date.now()) {
      throw new ValidationError('起始日期不能是未来时间', 'start');
    }
  }

  // 验证结束日期
  if (end) {
    const endDate = typeof end === 'string' ? new Date(end) : end;

    if (isNaN(endDate.getTime())) {
      throw new ValidationError('无效的结束日期格式', 'end');
    }

    endTime = endDate.getTime();
  }

  // 检查日期范围
  if (startTime && endTime && startTime > endTime) {
    throw new ValidationError('起始日期不能晚于结束日期', 'dateRange');
  }

  return { start: startTime, end: endTime };
}

/**
 * 验证关键词
 * @param {string} keyword - 关键词
 * @param {Object} options - 选项
 * @param {number} [options.maxLength=200] - 最大长度
 * @param {boolean} [options.allowRegex=false] - 是否允许正则特殊字符
 * @returns {string} 验证通过的关键词
 * @throws {ValidationError} 验证失败
 */
function validateKeyword(keyword, options = {}) {
  const { maxLength = 200, allowRegex = false } = options;

  if (!keyword || typeof keyword !== 'string') {
    return '';
  }

  // 去除首尾空格
  keyword = keyword.trim();

  if (keyword.length === 0) {
    return '';
  }

  if (keyword.length > maxLength) {
    throw new ValidationError(
      `关键词长度不能超过 ${maxLength} 字符`,
      'keyword'
    );
  }

  // 如果不允许正则，检查是否包含正则特殊字符
  if (!allowRegex) {
    const regexChars = /[.*+?^${}()|[\]\\]/;
    if (regexChars.test(keyword)) {
      throw new ValidationError(
        '关键词包含正则表达式特殊字符。如果要使用正则搜索，请启用正则模式',
        'keyword'
      );
    }
  }

  return keyword;
}

/**
 * 验证正则表达式
 * @param {string} pattern - 正则表达式模式
 * @param {string} [flags=''] - 正则标志
 * @returns {RegExp} 验证通过的正则表达式
 * @throws {ValidationError} 验证失败
 */
function validateRegex(pattern, flags = '') {
  if (!pattern || typeof pattern !== 'string') {
    throw new ValidationError('正则表达式不能为空', 'pattern');
  }

  pattern = pattern.trim();

  if (pattern.length === 0) {
    throw new ValidationError('正则表达式不能为空', 'pattern');
  }

  if (pattern.length > 1000) {
    throw new ValidationError('正则表达式长度不能超过 1000 字符', 'pattern');
  }

  // 验证标志
  const validFlags = /^[gimuy]*$/;
  if (!validFlags.test(flags)) {
    throw new ValidationError(
      `无效的正则标志: ${flags}。有效的标志为: g, i, m, u, y`,
      'flags'
    );
  }

  try {
    return new RegExp(pattern, flags);
  } catch (error) {
    throw new ValidationError(
      `无效的正则表达式: ${error.message}`,
      'pattern'
    );
  }
}

/**
 * 验证文件路径
 * @param {string} filePath - 文件路径
 * @returns {string} 验证通过的路径
 * @throws {ValidationError} 验证失败
 */
function validateFilePath(filePath) {
  if (!filePath || typeof filePath !== 'string') {
    throw new ValidationError('文件路径不能为空', 'filePath');
  }

  // 去除首尾空格
  filePath = filePath.trim();

  if (filePath.length === 0) {
    throw new ValidationError('文件路径不能为空', 'filePath');
  }

  if (filePath.length > 1000) {
    throw new ValidationError('文件路径长度不能超过 1000 字符', 'filePath');
  }

  // 防止路径遍历攻击
  const normalized = filePath.replace(/\.\./g, '');
  if (normalized !== filePath) {
    throw new ValidationError('检测到路径遍历尝试', 'filePath');
  }

  // 检查是否包含非法字符
  const illegalChars = /[<>:"|?*\x00-\x1f]/;
  if (illegalChars.test(filePath)) {
    throw new ValidationError('文件路径包含非法字符', 'filePath');
  }

  return filePath;
}

/**
 * 验证搜索选项
 * @param {Object} options - 搜索选项
 * @returns {Object} 验证和清理后的搜索选项
 * @throws {ValidationError} 验证失败
 */
function validateSearchOptions(options = {}) {
  const validated = {};

  // 验证关键词
  if (options.keyword !== undefined) {
    validated.keyword = validateKeyword(options.keyword, {
      maxLength: 200,
      allowRegex: false,
    });
  }

  // 验证正则表达式
  if (options.regex !== undefined) {
    if (options.regex) {
      validated.regex = validateRegex(
        options.regex,
        options.regexFlags || ''
      );
    }
  }

  // 验证日期范围
  if (options.startDate !== undefined || options.endDate !== undefined) {
    const dateRange = validateDateRange(options.startDate, options.endDate);
    validated.startDate = dateRange.start;
    validated.endDate = dateRange.end;
  }

  // 验证角色
  if (options.role !== undefined) {
    const validRoles = ['user', 'assistant'];
    if (Array.isArray(options.role)) {
      validated.role = options.role.filter(r => validRoles.includes(r));
    } else if (options.role && validRoles.includes(options.role)) {
      validated.role = [options.role];
    }
  }

  // 验证长度限制
  if (options.minLength !== undefined) {
    validated.minLength = Math.max(0, parseInt(options.minLength) || 0);
  }

  if (options.maxLength !== undefined) {
    validated.maxLength = Math.max(validated.minLength || 0, parseInt(options.maxLength) || 0);
  }

  // 验证代码块选项
  if (options.hasCode !== undefined) {
    validated.hasCode = options.hasCode === true;
  }

  return validated;
}

/**
 * 验证分页参数
 * @param {number} page - 页码
 * @param {number} pageSize - 每页大小
 * @param {number} [maxPageSize=1000] - 最大每页大小
 * @returns {Object} 验证后的分页参数
 * @throws {ValidationError} 验证失败
 */
function validatePagination(page, pageSize, maxPageSize = 1000) {
  const validated = {};

  // 验证页码
  if (page !== undefined) {
    validated.page = Math.max(1, parseInt(page) || 1);
  } else {
    validated.page = 1;
  }

  // 验证每页大小
  if (pageSize !== undefined) {
    validated.pageSize = Math.min(
      Math.max(1, parseInt(pageSize) || 10),
      maxPageSize
    );
  } else {
    validated.pageSize = 10;
  }

  return validated;
}

/**
 * 验证导出格式
 * @param {string} format - 导出格式
 * @returns {string} 验证通过的格式
 * @throws {ValidationError} 验证失败
 */
function validateExportFormat(format) {
  const validFormats = ['json', 'markdown', 'csv', 'html'];

  if (!format || typeof format !== 'string') {
    throw new ValidationError('导出格式不能为空', 'format');
  }

  format = format.trim().toLowerCase();

  if (!validFormats.includes(format)) {
    throw new ValidationError(
      `无效的导出格式: ${format}。支持的格式: ${validFormats.join(', ')}`,
      'format'
    );
  }

  return format;
}

/**
 * 批量验证
 * @param {Object} data - 要验证的数据
 * @param {Object} schema - 验证规则
 * @returns {Object} 验证后的数据
 * @throws {ValidationError} 验证失败
 */
function validateBatch(data, schema) {
  const validated = {};

  for (const [key, rule] of Object.entries(schema)) {
    const value = data[key];

    // 检查是否必填
    if (rule.required && (value === undefined || value === null)) {
      throw new ValidationError(`${key} 是必填字段`, key);
    }

    // 如果值不存在且不是必填，跳过
    if (value === undefined || value === null) {
      continue;
    }

    // 应用验证规则
    if (rule.validate) {
      validated[key] = rule.validate(value);
    } else {
      validated[key] = value;
    }
  }

  return validated;
}

// ES6 模块导出（浏览器版本）
export {
  ValidationError,
  validateSessionId,
  validateDateRange,
  validateKeyword,
  validateRegex,
  validateFilePath,
  validateSearchOptions,
  validatePagination,
  validateExportFormat,
  validateBatch,
};

// 如果使用传统的 script 标签加载，也可以导出到全局
if (typeof window !== 'undefined') {
  window.Validation = {
    ValidationError,
    validateSessionId,
    validateDateRange,
    validateKeyword,
    validateRegex,
    validateFilePath,
    validateSearchOptions,
    validatePagination,
    validateExportFormat,
    validateBatch,
  };
}
