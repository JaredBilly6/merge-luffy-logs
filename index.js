const fs = require('fs');
const path = require('path');

/**
 * 合并日志文件的主函数
 */
function mergeLogs() {
  const logsDir = './logs';

  // 检查 logs 目录是否存在
  if (!fs.existsSync(logsDir)) {
    console.error('logs 目录不存在');
    return;
  }

  // 读取 logs 目录下的所有子目录
  const subdirs = fs.readdirSync(logsDir).filter(item => {
    const itemPath = path.join(logsDir, item);
    return fs.statSync(itemPath).isDirectory();
  });

  console.log(`找到 ${subdirs.length} 个子目录`);

  subdirs.forEach(subdir => {
    processSubdirectory(path.join(logsDir, subdir), subdir);
  });
}

/**
 * 处理单个子目录
 * @param {string} subdirPath 子目录路径
 * @param {string} subdirName 子目录名称
 */
function processSubdirectory(subdirPath, subdirName) {
  console.log(`\n处理目录: ${subdirName}`);

  // 从目录名提取日期（格式：log-analyaer-YYYYMMDD）
  const dateMatch = subdirName.match(/(\d{8})/);
  if (!dateMatch) {
    console.log(`跳过目录 ${subdirName}: 无法提取日期`);
    return;
  }

  const dateStr = dateMatch[1];
  const formattedDate = `${dateStr.slice(0, 4)}-${dateStr.slice(4, 6)}-${dateStr.slice(6, 8)}`;

  // 读取子目录下的所有文件
  let files;
  try {
    files = fs.readdirSync(subdirPath);
  } catch (err) {
    console.error(`读取目录 ${subdirPath} 失败:`, err.message);
    return;
  }

  // 过滤文件：排除 .zip 文件和包含 "-all" 的文件
  const validFiles = files.filter(file => {
    return !file.endsWith('.zip') &&
           !file.includes('-all') &&
           fs.statSync(path.join(subdirPath, file)).isFile();
  });

  if (validFiles.length === 0) {
    console.log(`目录 ${subdirName} 中没有有效的日志文件`);
    return;
  }

  console.log(`找到 ${validFiles.length} 个有效的日志文件`);

  // 按文件名排序，确保合并顺序的一致性
  validFiles.sort();

  // 合并文件内容
  const outputFileName = `${formattedDate}-all.txt`;
  const outputFilePath = path.join(subdirPath, outputFileName);

  try {
    mergeFilesToSingle(subdirPath, validFiles, outputFilePath);
    console.log(`✓ 成功合并 ${validFiles.length} 个文件到 ${outputFileName}`);

    // 显示统计信息
    showStatistics(subdirPath, validFiles, outputFilePath);
  } catch (err) {
    console.error(`合并文件失败:`, err.message);
  }
}

/**
 * 将多个文件合并到一个文件中
 * @param {string} basePath 基础路径
 * @param {string[]} files 文件列表
 * @param {string} outputPath 输出文件路径
 */
function mergeFilesToSingle(basePath, files, outputPath) {
  // 创建写入流
  const writeStream = fs.createWriteStream(outputPath);

  let processedFiles = 0;
  let hasError = false;

  files.forEach((file, index) => {
    const filePath = path.join(basePath, file);

    try {
      // 读取文件内容
      const fileContent = fs.readFileSync(filePath, 'utf8');

      // 写入文件内容
      writeStream.write(fileContent);

      // 如果不是最后一个文件，添加换行符分隔
      if (index < files.length - 1) {
        writeStream.write('\n');
      }

      processedFiles++;
    } catch (err) {
      console.error(`读取文件 ${file} 失败:`, err.message);
      hasError = true;
    }
  });

  // 关闭写入流
  writeStream.end();

  if (hasError) {
    throw new Error(`处理过程中发生错误，成功处理 ${processedFiles}/${files.length} 个文件`);
  }
}

/**
 * 获取文件大小的友好显示
 * @param {number} bytes 字节数
 * @returns {string} 格式化的大小
 */
function getFileSize(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// 添加统计信息
function showStatistics(subdirPath, validFiles, outputPath) {
  let totalInputSize = 0;

  validFiles.forEach(file => {
    const filePath = path.join(subdirPath, file);
    try {
      const stats = fs.statSync(filePath);
      totalInputSize += stats.size;
    } catch (err) {
      console.error(`获取文件 ${file} 统计信息失败:`, err.message);
    }
  });

  try {
    const outputStats = fs.statSync(outputPath);
    console.log(`  - 输入文件总大小: ${getFileSize(totalInputSize)}`);
    console.log(`  - 输出文件大小: ${getFileSize(outputStats.size)}`);
  } catch (err) {
    console.error(`获取输出文件统计信息失败:`, err.message);
  }
}

// 运行主函数
if (require.main === module) {
  console.log('开始合并日志文件...');
  console.log('='.repeat(50));

  const startTime = Date.now();
  mergeLogs();
  const endTime = Date.now();

  console.log('='.repeat(50));
  console.log(`合并完成，耗时: ${endTime - startTime}ms`);
}

module.exports = { mergeLogs };