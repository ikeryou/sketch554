import { Color } from 'three';
import { Conf } from './core/conf';
import { Line } from './line'
import './style.css'

// 画像を読み込んで2値化し、各行の色情報を取得する関数
async function loadImageAndBinarize(
  imagePath: string, 
  targetWidth: number = 192,
  rowSkip: number = 1,  // 行の間引き（1=すべて、2=2行に1行、3=3行に1行）
  colSkip: number = 1   // 列の間引き（1=すべて、2=2列に1列、3=3列に1列）
): Promise<{isWhite: boolean, color: string}[][]> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      // Canvasを作成して画像を描画
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        reject(new Error('Canvas context not available'));
        return;
      }

      // 画像のアスペクト比を保ちながらリサイズ
      const aspectRatio = img.height / img.width;
      const targetHeight = Math.round(targetWidth * aspectRatio);
      
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      
      // 画像を描画
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
      
      // 画像データを取得
      const imageData = ctx.getImageData(0, 0, targetWidth, targetHeight);
      const data = imageData.data;
      
      // 各行の色情報を格納する配列
      const lineColors: {isWhite: boolean, color: string}[][] = [];
      
      // 各行を処理（間引き）
      for (let y = 0; y < targetHeight; y += rowSkip) {
        const rowColors: {isWhite: boolean, color: string}[] = [];
        
        // 各列を処理（間引き）
        for (let x = 0; x < targetWidth; x += colSkip) {
          const index = (y * targetWidth + x) * 4;
          const r = data[index];
          const g = data[index + 1];
          const b = data[index + 2];
          const a = data[index + 3];
          
          const color = new Color(r / 255, g / 255, b / 255);
          rowColors.push({isWhite: a < 0.1, color: color.getStyle()});
        }
        
        lineColors.push(rowColors as {isWhite: boolean, color: string}[]);
      }
      
      resolve(lineColors);
    };
    
    img.onerror = () => {
      reject(new Error(`Failed to load image: ${imagePath}`));
    };
    
    img.src = imagePath;
  });
}

const wrapper = document.querySelector('.l-wrapper') as HTMLElement;

// 画像を読み込んで処理
async function init() {
  const imagePath = Conf.PATH_IMG + 'b.png'; // 画像のパスを指定（publicフォルダに配置）
  
  try {
    // 画像を読み込んで2値化（間引き処理：行2、列2でデータ量を1/4に削減）
    const lineColors = await loadImageAndBinarize(imagePath, 100, 2, 2);
    console.log(lineColors.length)
    const num = lineColors.length;
    
    // Lineインスタンスを作成
    for (let i = 0; i < num; i++) {
      const el = document.createElement('div');
      el.classList.add('l-line');
      wrapper.appendChild(el);

      const line = new Line({
        el: el,
      }, i == num, lineColors[i]);

      line.show(1 + i * 0.1);
    }
  } catch (error) {
    console.error('画像の読み込みに失敗しました:', error);
  }
}

init();
