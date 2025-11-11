/**
 * 禁止在项目其它地方使用 console 进行打log, 应统一调用此处的方法, 包装一层的意义是打印时统一添加前缀, 以便在 android logcat 中追踪日志
 */
export class Log {
    private readonly maxChunkSize: number = 2000;
    private readonly prefix: string;

    public constructor(tag: string) {
        this.prefix = `gov-ai-opk::${tag}`;
    }

    /**
     * 打印超长字符串, 以便解决log字符过长导致丢失的问题
     * @param preText 前缀(用于辨别日志), 别写太长;
     * @param input 可以任意值, 允许任意长度 (本方法将自动对 非字符串 非数值 类型的数据 进行 JSON.stringify 处理)
     */
    public logText(preText: string, input: any) {
        let txt = this.anyToStr(input);
        let i = 1;
        for (let start = 0; start < txt.length; start = start + this.maxChunkSize) {
            const end = Math.min(start + this.maxChunkSize, txt.length);
            const str = txt.slice(start, end);
            console.log(`${this.prefix}:${preText}[chunk:${this.formatNumber(i)}]${str}`);
            i++;
        }
    }

    public log(...args: any[]) {
        const str = this.arrToStr(args);
        if (str.length > this.maxChunkSize) {
            this.logText(' ', str);
        } else {
            console.log(`${this.prefix}:${str}`);
        }
    }

    private arrToStr(args: any[]) {
        const arr: string[] = [];
        for (let i = 0; i < args.length; i++) {
            arr.push(this.anyToStr(args[i]));
        }
        return arr.join(' ');
    }

    private anyToStr(input: any): string {
        //  'string' | 'number' | 'bigint' | 'boolean' | 'symbol' | 'undefined' | 'object' | 'function'
        const type = typeof input;
        let txt = '';
        if (input === null) {
            txt = 'null';
        } else if (input === undefined) {
            txt = 'undefined';
        } else if (type === 'string') {
            txt = input;
        } else if (['number', 'bigint', 'boolean', 'undefined'].includes(type)) {
            txt = `${input}`;
        } else {
            try {
                txt = JSON.stringify(input);
            } catch (err) {
                console.log(`${this.prefix}:Log:anyToStr:JSON.stringify error `, err);
            }
        }
        return txt;
    }

    private formatNumber(num: number) {
        let str = num.toString();
        let arr = str.split('');
        while (arr.length < 3) {
            arr.unshift('0');
        }
        return arr.join('');
    }
}
