"""
图片相似度对比工具
支持多种对比算法：感知哈希、SSIM、直方图、ORB特征点
"""

import cv2
import numpy as np
from PIL import Image
import imagehash
from skimage.metrics import structural_similarity as ssim


def compare_phash(img1_path, img2_path):
    """
    感知哈希对比 - 快速判断图片是否相同/近似
    返回: 相似度 0-100 (100表示完全相同)
    """
    hash1 = imagehash.phash(Image.open(img1_path))
    hash2 = imagehash.phash(Image.open(img2_path))
    distance = hash1 - hash2  # 汉明距离，最大64
    similarity = max(0, (64 - distance) / 64 * 100)
    return round(similarity, 2)


def compare_ssim(img1_path, img2_path):
    """
    结构相似性对比 - 评估图片结构是否相似
    返回: 相似度 0-100
    """
    img1 = cv2.imread(img1_path, cv2.IMREAD_GRAYSCALE)
    img2 = cv2.imread(img2_path, cv2.IMREAD_GRAYSCALE)
    
    # 统一尺寸
    h = min(img1.shape[0], img2.shape[0])
    w = min(img1.shape[1], img2.shape[1])
    img1 = cv2.resize(img1, (w, h))
    img2 = cv2.resize(img2, (w, h))
    
    score = ssim(img1, img2)
    return round(score * 100, 2)


def compare_histogram(img1_path, img2_path):
    """
    直方图对比 - 比较颜色分布
    返回: 相似度 0-100
    """
    img1 = cv2.imread(img1_path)
    img2 = cv2.imread(img2_path)
    
    # 转换到HSV色彩空间
    hsv1 = cv2.cvtColor(img1, cv2.COLOR_BGR2HSV)
    hsv2 = cv2.cvtColor(img2, cv2.COLOR_BGR2HSV)
    
    # 计算直方图
    hist1 = cv2.calcHist([hsv1], [0, 1], None, [50, 60], [0, 180, 0, 256])
    hist2 = cv2.calcHist([hsv2], [0, 1], None, [50, 60], [0, 180, 0, 256])
    
    # 归一化
    cv2.normalize(hist1, hist1, 0, 1, cv2.NORM_MINMAX)
    cv2.normalize(hist2, hist2, 0, 1, cv2.NORM_MINMAX)
    
    # 相关性比较
    score = cv2.compareHist(hist1, hist2, cv2.HISTCMP_CORREL)
    return round(max(0, score) * 100, 2)


def compare_orb(img1_path, img2_path):
    """
    ORB特征点匹配 - 检测局部特征相似
    返回: 相似度 0-100
    """
    img1 = cv2.imread(img1_path, cv2.IMREAD_GRAYSCALE)
    img2 = cv2.imread(img2_path, cv2.IMREAD_GRAYSCALE)
    
    orb = cv2.ORB_create(nfeatures=500)
    kp1, des1 = orb.detectAndCompute(img1, None)
    kp2, des2 = orb.detectAndCompute(img2, None)
    
    if des1 is None or des2 is None:
        return 0.0
    
    bf = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True)
    matches = bf.match(des1, des2)
    
    # 计算相似度
    good_matches = [m for m in matches if m.distance < 50]
    similarity = len(good_matches) / max(len(kp1), len(kp2)) * 100
    return round(min(similarity, 100), 2)


def compare_images(img1_path, img2_path, method='all'):
    """
    综合对比两张图片
    
    参数:
        img1_path: 第一张图片路径
        img2_path: 第二张图片路径
        method: 对比方法 ('phash', 'ssim', 'histogram', 'orb', 'all')
    
    返回:
        相似度结果
    """
    results = {}
    
    if method in ('phash', 'all'):
        results['phash'] = compare_phash(img1_path, img2_path)
    
    if method in ('ssim', 'all'):
        results['ssim'] = compare_ssim(img1_path, img2_path)
    
    if method in ('histogram', 'all'):
        results['histogram'] = compare_histogram(img1_path, img2_path)
    
    if method in ('orb', 'all'):
        results['orb'] = compare_orb(img1_path, img2_path)
    
    if method == 'all':
        # 计算综合得分（加权平均）
        weights = {'phash': 0.3, 'ssim': 0.3, 'histogram': 0.2, 'orb': 0.2}
        avg_score = sum(results[k] * weights[k] for k in results)
        results['综合得分'] = round(avg_score, 2)
    
    return results


def is_same_image(img1_path, img2_path, threshold=90):
    """
    快速判断两张图片是否相同
    
    参数:
        threshold: 相似度阈值，默认90表示90%以上认为相同
    
    返回:
        (是否相同, 相似度)
    """
    similarity = compare_phash(img1_path, img2_path)
    return similarity >= threshold, similarity


# ===== 使用示例 =====
if __name__ == '__main__':
    import sys
    
    if len(sys.argv) < 3:
        print("使用方法: python image_compare.py <图片1路径> <图片2路径>")
        print("示例: python image_compare.py image1.jpg image2.jpg")
        sys.exit(1)
    
    img1 = sys.argv[1]
    img2 = sys.argv[2]
    
    print(f"\n对比图片:")
    print(f"  图片1: {img1}")
    print(f"  图片2: {img2}")
    print("\n" + "="*40)
    
    results = compare_images(img1, img2)
    
    print("\n相似度分析结果:")
    print("-" * 40)
    print(f"  感知哈希 (pHash):    {results['phash']}%")
    print(f"  结构相似 (SSIM):     {results['ssim']}%")
    print(f"  直方图对比:          {results['histogram']}%")
    print(f"  特征点匹配 (ORB):    {results['orb']}%")
    print("-" * 40)
    print(f"  【综合得分】:        {results['综合得分']}%")
    print()
    
    # 判断结论
    score = results['综合得分']
    if score >= 95:
        print("结论: ✓ 两张图片基本相同")
    elif score >= 80:
        print("结论: ○ 两张图片高度相似")
    elif score >= 60:
        print("结论: △ 两张图片有一定相似度")
    else:
        print("结论: ✗ 两张图片差异较大")
