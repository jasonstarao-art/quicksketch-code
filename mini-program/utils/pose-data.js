/**
 * 姿势数据 - 支持本地/云端双模式
 *
 * 每个姿势包含：
 * - id: 唯一标识
 * - category: 分类 (male/female/duo/face/hand)
 * - name: 姿势名称
 * - difficulty: 难度 (easy/medium/hard)
 * - image: 图片路径
 * - thumbnail: 缩略图路径
 */

// ============ 云端配置 ============
// 请修改以下配置为你的 GitHub 信息
const CDN_CONFIG = {
  enabled: true,                          // 是否启用云端（false 则使用本地）
  githubUser: 'jasonstarao-art',       // 你的 GitHub 用户名
  repo: 'quicksketch-code',            // 仓库名（代码）
  branch: 'main',                         // 分支名
  path: 'poses'                           // 图片路径
};

// 生成 CDN URL
function getCDNUrl(filename) {
  if (!CDN_CONFIG.enabled) return `/assets/poses/${filename}`;
  return `https://cdn.jsdelivr.net/gh/${CDN_CONFIG.githubUser}/${CDN_CONFIG.repo}@${CDN_CONFIG.branch}/${CDN_CONFIG.path}/${filename}`;
}

// 获取图片 URL（自动判断本地/云端）
function getImageUrl(filename) {
  // 本地模式
  if (!CDN_CONFIG.enabled) {
    return `/assets/poses/${filename}`;
  }
  // 云端模式
  return getCDNUrl(filename);
}

// 姿势数据（使用 ${filename} 占位，由 getImageUrl 替换）
const poseData = {
  male: [
    { id: 'male_01', category: 'male', name: '站立正面', difficulty: 'easy', filename: 'male_01.jpg' },
    { id: 'male_02', category: 'male', name: '站立侧面', difficulty: 'easy', filename: 'male_02.png' },
    { id: 'male_03', category: 'male', name: '行走姿态', difficulty: 'medium', filename: 'male_03.png' },
    { id: 'male_04', category: 'male', name: '坐姿', difficulty: 'medium', filename: 'male_04.png' },
    { id: 'male_05', category: 'male', name: '弯腰', difficulty: 'hard', filename: 'male_05.png' },
    { id: 'male_06', category: 'male', name: '跳跃', difficulty: 'hard', filename: 'male_06.png' },
    { id: 'male_07', category: 'male', name: '伸展', difficulty: 'medium', filename: 'male_07.png' },
    { id: 'male_08', category: 'male', name: '倚靠', difficulty: 'easy', filename: 'male_08.png' }
  ],
  female: [
    { id: 'female_01', category: 'female', name: '站立正面', difficulty: 'easy', filename: 'female_01.png' },
    { id: 'female_02', category: 'female', name: '站立侧面', difficulty: 'easy', filename: 'female_02.jpg' },
    { id: 'female_03', category: 'female', name: '行走姿态', difficulty: 'medium', filename: 'female_03.png' },
    { id: 'female_04', category: 'female', name: '坐姿', difficulty: 'medium', filename: 'female_04.png' },
    { id: 'female_05', category: 'female', name: '转身', difficulty: 'hard', filename: 'female_05.png' },
    { id: 'female_06', category: 'female', name: '举手', difficulty: 'medium', filename: 'female_06.png' },
    { id: 'female_07', category: 'female', name: '倚靠', difficulty: 'easy', filename: 'female_07.png' },
    { id: 'female_08', category: 'female', name: '蹲姿', difficulty: 'hard', filename: 'female_08.png' }
  ],
  duo: [
    { id: 'duo_01', category: 'duo', name: '双人站立', difficulty: 'medium', filename: 'duo_01.png' },
    { id: 'duo_02', category: 'duo', name: '拥抱', difficulty: 'hard', filename: 'duo_02.png' },
    { id: 'duo_03', category: 'duo', name: '牵手', difficulty: 'medium', filename: 'duo_03.png' },
    { id: 'duo_04', category: 'duo', name: '对话姿态', difficulty: 'medium', filename: 'duo_04.png' }
  ],
  face: [
    { id: 'face_01', category: 'face', name: '正面头像', difficulty: 'medium', filename: 'face_01.png' },
    { id: 'face_02', category: 'face', name: '侧面头像', difficulty: 'hard', filename: 'face_02.png' },
    { id: 'face_03', category: 'face', name: '3/4侧面', difficulty: 'medium', filename: 'face_03.png' },
    { id: 'face_04', category: 'face', name: '仰视角度', difficulty: 'hard', filename: 'face_04.png' }
  ],
  hand: [
    { id: 'hand_01', category: 'hand', name: '握拳', difficulty: 'easy', filename: 'hand_01.png' },
    { id: 'hand_02', category: 'hand', name: '张开手掌', difficulty: 'medium', filename: 'hand_02.png' },
    { id: 'hand_03', category: 'hand', name: '点赞手势', difficulty: 'easy', filename: 'hand_03.png' },
    { id: 'hand_04', category: 'hand', name: '握笔姿势', difficulty: 'medium', filename: 'hand_04.png' }
  ]
};

// 处理姿势数据，生成完整的 image URL
function processPoseData() {
  const result = {};
  for (const [category, poses] of Object.entries(poseData)) {
    result[category] = poses.map(pose => ({
      ...pose,
      image: getImageUrl(pose.filename)
    }));
  }
  return result;
}

/**
 * 获取所有姿势
 */
function getAllPoses() {
  const processed = processPoseData();
  const all = [];
  Object.values(processed).forEach(poses => {
    all.push(...poses);
  });
  return all;
}

/**
 * 按分类获取姿势
 */
function getPosesByCategory(category) {
  const processed = processPoseData();
  return processed[category] || [];
}

/**
 * 获取单个姿势
 */
function getPoseById(id) {
  const processed = processPoseData();
  for (const poses of Object.values(processed)) {
    const pose = poses.find(p => p.id === id);
    if (pose) return pose;
  }
  return null;
}

/**
 * 获取随机姿势
 */
function getRandomPose(category = null) {
  if (category) {
    const poses = getPosesByCategory(category);
    if (poses && poses.length > 0) {
      return poses[Math.floor(Math.random() * poses.length)];
    }
  }

  const all = getAllPoses();
  return all[Math.floor(Math.random() * all.length)];
}

/**
 * 获取姿势列表（用于分类选择页）
 */
function getCategoryList() {
  const processed = processPoseData();
  return Object.entries(processed).map(([category, poses]) => ({
    category,
    count: poses.length,
    poses: poses.slice(0, 4).map(p => ({ ...p, image: getImageUrl(p.filename) }))
  }));
}

module.exports = {
  CDN_CONFIG,
  getImageUrl,
  poseData,
  getAllPoses,
  getPosesByCategory,
  getPoseById,
  getRandomPose,
  getCategoryList
};
