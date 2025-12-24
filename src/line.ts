import { Func } from './core/func';
import { MyDisplay } from './core/myDisplay';
import { Tween } from './core/tween';
import { Util } from './libs/util';
import { Val } from './libs/val';

export class Line extends MyDisplay {

  private _total: number = Func.val(50, 48);
  private _allTexts: string = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

  private _showRateA: Val = new Val(0);
  private _showRateB: Val = new Val(0);

  private _isShowed: boolean = false;
  private _isLast: boolean = false;
  private _colorData: {isWhite: boolean, color: string}[] = []; 
  private _randomColor: string[] = [];

  constructor(opt: any, isLast: boolean = false, lineData: Array<{isWhite: boolean, color: string}>) {
    super(opt);
    this._isLast = isLast;
    this._colorData = lineData;
    this._total = lineData.length;

    this._colorData.forEach(item => {
      this._randomColor.push(item.color);
    });

    
    let str = '';
    for (let i = 0; i < this._total; i++) {
      str += '<span>.</span>'
    }
    this.el.innerHTML = str;
  }


  public show(d: number = 0): void {
    const t = 1
    Tween.a(this._showRateA, {
      val: [0, 1]
    }, t, d, Tween.ExpoEaseOut)

    Tween.a(this._showRateB, {
      val: [0, 1]
    }, t, d + t * 0.75, Tween.ExpoEaseInOut, null, null, () => {
      this.hide(2)
    }) 
  }


  public hide(d: number = 0): void {
    const t = 1
    Tween.a(this._showRateA, {
      val: 0
    }, t, d + t * 0.75, Tween.ExpoEaseOut, null, null, () => {
      if(!this._isLast) {
        this.el.innerHTML = '<span>' + this._allTexts.charAt(Util.random(0, this._allTexts.length - 1)) + '</span>';
      }
      this.show(2)
    }) 

    Tween.a(this._showRateB, {
      val: 0
    }, t, d, Tween.ExpoEaseInOut, () => {
      this._isShowed = false;
    }) 
  }


  // 更新
  protected _update(): void {
    super._update();

    const sA = this._showRateA.val;
    const sB = this._showRateB.val;

    if(sA <= 0 || this._isShowed || this._isLast) return

    let str = '';
    const etc = Util.map(sB, 0, 1, 0, this._total);
    const num = Util.map(sA, 0, 1, 0, this._total);
    for (let i = 0; i < num; i++) {
      if(i >= etc) {
        str += '<span>' + this._allTexts.charAt(Util.random(0, this._allTexts.length - 1)) + '</span>'
      } else {
        const color = sB <= 0.9 ? Util.randomArr(this._randomColor) : this._colorData[i].color;
        str += this._colorData[i].isWhite ? '<span>.</span>' : '<span style="color: transparent; background-color: ' + color + ';">' + this._allTexts.charAt(Util.random(0, this._allTexts.length - 1)) + '</span>';
      }
    }

    

    this.el.innerHTML = str;

    

    if(sB >= 1) {
      this._isShowed = true;
    }
  }
}

